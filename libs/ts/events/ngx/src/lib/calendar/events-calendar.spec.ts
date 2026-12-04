/**
 * @vitest-environment-options {"url": "https://aggiemap.tamu.edu/"}
 */
import { icsProblems } from '@tamu-gisc/common/utils/date';

import { EventDefinitions } from '../definitions/all.definitions';
import { AggiemapCustomMapConfiguration, EventConfiguration } from '../interfaces/special-event.interface';
import { eventsCalendar, eventsCalendarEntries } from './events-calendar';

/**
 * The events calendar feed, `/events.ics` (#4107).
 *
 * The file the app serves is `apps/aggiemap-angular/src/events.ics`, which the build copies to the site's root. It is
 * this generator's output, committed: the definitions cannot be loaded outside a test (the smoke suite's
 * `global-setup.ts` says why), so the last test writes the feed from every definition and compares it with that file,
 * as `declared-layers.spec.ts` does for the smoke suite's snapshot. A definition that changes its dates fails this test
 * until the file is rewritten with `nx test ts-events-ngx -u`, so CI fails a build whose feed is out of date.
 */
describe('events calendar', () => {
  const map = (
    configuration: Partial<EventConfiguration>,
    root: Partial<AggiemapCustomMapConfiguration> = {}
  ): AggiemapCustomMapConfiguration =>
    ({
      type: 'special-event',
      options: null,
      references: null,
      sources: null,
      configuration: {
        id: 'test-event',
        name: 'Test Event',
        applicationName: 'Test Event Map',
        shortApplicationName: 'Test',
        eventDates: [],
        ...configuration
      },
      discover: { id: 'test-event', name: 'Test Event', description: 'A test.', source: 'internal', type: 'event' },
      ...root
    }) as AggiemapCustomMapConfiguration;

  const dates = (definitions: AggiemapCustomMapConfiguration[]) =>
    eventsCalendarEntries(definitions).map(({ start, end }) => (end ? `${start}..${end}` : String(start)));

  it('lists separate occasions as one entry per date, by default', () => {
    const games = map({ id: 'games', eventDates: ['2027-02-21', '2027-02-19', '2027-02-20'] });

    expect(dates([games])).toEqual(['2027-02-19', '2027-02-20', '2027-02-21']);
  });

  it('lists one occasion as one entry from its first date to its last', () => {
    const commencement = map({
      id: 'commencement',
      eventDatesAre: 'one-occasion',
      eventDates: ['2026-05-06', '2026-05-07', '2026-05-08', '2026-05-09']
    });
    const text = eventsCalendar([commencement]);

    expect(dates([commencement])).toEqual(['2026-05-06..2026-05-09']);
    expect(text).toContain('DTSTART;VALUE=DATE:20260506\r\nDTEND;VALUE=DATE:20260510\r\n');
    expect(icsProblems(text)).toEqual([]);
  });

  it('lists an event with one date as one all-day entry, whichever it declares', () => {
    for (const eventDatesAre of ['separate-occasions', 'one-occasion'] as const) {
      expect(dates([map({ eventDatesAre, eventDates: ['2026-04-21'] })])).toEqual(['2026-04-21']);
    }
  });

  it('leaves out a map with no dates, and still writes a valid file', () => {
    const text = eventsCalendar([map({ eventDates: [] })]);

    expect(text).not.toContain('BEGIN:VEVENT');
    expect(icsProblems(text)).toEqual([]);
  });

  it('leaves out development-only, retired and unlisted maps', () => {
    const dated = { eventDates: ['2026-12-04'] };
    const discover = (extra: object) =>
      ({ id: 'x', name: 'X', description: 'X', source: 'internal', type: 'event', ...extra }) as never;

    expect(
      eventsCalendarEntries([
        map({ ...dated, id: 'dev-only' }, { developmentOnly: '#2713' }),
        map({ ...dated, id: 'retired' }, { discover: discover({ status: 'retired' }) }),
        map({ ...dated, id: 'link-only' }, { discover: discover({ visible: false }) })
      ])
    ).toEqual([]);
  });

  it('links each entry to its map on production, under the address its kind of map has', () => {
    const [entry] = eventsCalendarEntries([
      map(
        { id: 'baseball-parking', eventDates: ['2027-02-19'], scheduleUrl: 'https://12thman.com/' },
        { discover: { id: 'b', name: 'B', description: 'Parking.', source: 'internal', type: 'parking' } as never }
      )
    ]);

    expect(entry.url).toBe('https://aggiemap.tamu.edu/parking/baseball-parking');
    expect(entry.uid).toBe('baseball-parking-20270219@aggiemap.tamu.edu');
    expect(entry.description).toContain('Schedule: https://12thman.com/');
  });

  it('writes a moment as a timed entry rather than dropping its time', () => {
    const text = eventsCalendar([map({ eventDates: ['2026-10-02T19:00:00-05:00'] })]);

    expect(text).toContain('DTSTART:20261003T000000Z\r\n');
    expect(icsProblems(text)).toEqual([]);
  });

  it('fails on a definition it cannot list correctly, rather than leave the event out', () => {
    expect(() => eventsCalendar([map({ eventDatesAre: 'one-occasion', eventDates: ['2026-05-06', '2026-05-08'] })])).toThrow(
      /not consecutive days/
    );
    expect(() => eventsCalendar([map({ eventDates: ['2026-05-06', '2026-05-06'] })])).toThrow(/twice/);
    expect(() => eventsCalendar([map({ eventDates: ['2026-02-30'] })])).toThrow(/not a date/);
    expect(() => eventsCalendar([map({ eventDates: ['6 May 2026'] })])).toThrow(/says its zone/);
    expect(() => eventsCalendar([map({ eventDates: ['2026-05-06'] }, { discover: null })])).toThrow(/cannot link/);
  });

  it('is the committed feed, written from every definition', async () => {
    const text = eventsCalendar(EventDefinitions);

    expect(icsProblems(text)).toEqual([]);
    await expect(text).toMatchFileSnapshot('../../../../../../../apps/aggiemap-angular/src/events.ics');
  });
});
