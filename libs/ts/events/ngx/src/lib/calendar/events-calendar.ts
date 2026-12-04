import { CalendarEntry, icsCalendar, icsProblems } from '@tamu-gisc/common/utils/date';

import { AggiemapCustomMapConfiguration } from '../interfaces/special-event.interface';
import { mapSegment } from '../guards/map-address/map-address.guard';

/**
 * The events calendar feed, `/events.ics`: every dated event map, as one file other applications subscribe to (#4107).
 *
 * The maintainer's decisions, 4 December 2026: **one static file in the app**, not an endpoint; **each map declares its
 * own grouping** (`eventDatesAre`), never worked out from the dates; **one feed with every event**; **production
 * addresses**, and **development-only maps not in it at all**; **past dates kept**, so the file is the same whatever
 * day it is written.
 *
 * One build serves dev and production, so the file is the same on both. That is why it uses production's address, and
 * why a `developmentOnly` map is left out of the file rather than unlinked: a file shipped to production that names a
 * development-only map has put it on production (`CLAUDE.md`, "Before changing code").
 *
 * Left out too, as the listings leave them out: a retired map (its event is over and its page is not listed) and a map
 * with `visible: false` (reached by link only). A map with no dates has nothing to put on a calendar.
 */
export const EVENTS_CALENDAR_ADDRESS = 'https://aggiemap.tamu.edu';

/**
 * Fixed, so the same definitions always write the same file. It is every entry's `DTSTAMP`, which clients do not
 * show; a subscriber sees a change because an entry's dates or text changed, not because of this.
 */
const STAMP = Date.UTC(2026, 11, 4);

const DAY = 24 * 60 * 60 * 1000;

/** The feed, as `events.ics` holds it. Throws on a definition it cannot list correctly, which fails the build's tests. */
export function eventsCalendar(definitions: readonly AggiemapCustomMapConfiguration[]): string {
  const text = icsCalendar({
    productId: '-//Texas A&M GeoInnovation Service Center//AggieMap events//EN',
    name: 'AggieMap events',
    description: `Events with a map on AggieMap. Each entry links to its map. ${EVENTS_CALENDAR_ADDRESS}/events.ics`,
    stamp: STAMP,
    entries: eventsCalendarEntries(definitions)
  });

  const problems = icsProblems(text);

  if (problems.length) {
    throw new Error(`The events calendar would not be read by a strict client:\n${problems.join('\n')}`);
  }

  return text;
}

/** The entries, in date order. */
export function eventsCalendarEntries(definitions: readonly AggiemapCustomMapConfiguration[]): CalendarEntry[] {
  return definitions
    .filter(inFeed)
    .flatMap(entriesFor)
    .sort((a, b) => order(a.start) - order(b.start) || a.uid.localeCompare(b.uid));
}

function inFeed(definition: AggiemapCustomMapConfiguration): boolean {
  return Boolean(
    definition.configuration?.eventDates?.length &&
    !definition.developmentOnly &&
    definition.discover?.status !== 'retired' &&
    definition.discover?.visible !== false
  );
}

function entriesFor(definition: AggiemapCustomMapConfiguration): CalendarEntry[] {
  const configuration = definition.configuration as NonNullable<AggiemapCustomMapConfiguration['configuration']>;
  const { id, eventDates } = configuration;

  if (!definition.discover) {
    throw new Error(`${id} has dates but no discover metadata, so the calendar cannot link to its map`);
  }

  const url = `${EVENTS_CALENDAR_ADDRESS}/${mapSegment(definition.discover)}/${id}`;
  const schedules = [configuration.scheduleUrl ?? []].flat();
  const description = [
    `${configuration.applicationName}: ${url}`,
    definition.discover.description,
    ...schedules.map((schedule) => `Schedule: ${schedule}`)
  ].join('\n');

  const dates = [...eventDates].sort((a, b) => order(a) - order(b));
  const duplicate = dates.find((date, index) => index > 0 && order(date) === order(dates[index - 1]));

  if (duplicate !== undefined) {
    throw new Error(`${id} lists ${String(duplicate)} twice`);
  }

  const entry = (start: string | Date | number, end?: string | Date | number): CalendarEntry => ({
    uid: `${id}-${dayKey(start)}@aggiemap.tamu.edu`,
    summary: configuration.name,
    start,
    ...(end !== undefined ? { end } : {}),
    description,
    url
  });

  if (configuration.eventDatesAre === 'one-occasion') {
    const gap = dates.findIndex((date, index) => index > 0 && order(date) - order(dates[index - 1]) !== DAY);

    if (gap > 0) {
      throw new Error(
        `${id} is one occasion, but ${String(dates[gap - 1])} and ${String(dates[gap])} are not consecutive days. ` +
          `Dates with a gap are separate occasions: declare that, or correct the dates.`
      );
    }

    return [entry(dates[0], dates.length > 1 ? dates[dates.length - 1] : undefined)];
  }

  return dates.map((date) => entry(date));
}

/** A date's place in order: a `YYYY-MM-DD` as UTC midnight, a moment as itself. */
function order(date: string | Date | number): number {
  if (date instanceof Date) {
    return date.getTime();
  }

  if (typeof date === 'number') {
    return date;
  }

  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : Date.parse(date);
}

/** `20260506`, for a stable UID: the same date always gives the same entry. */
function dayKey(date: string | Date | number): string {
  return new Date(order(date))
    .toISOString()
    .slice(0, 19)
    .replace(/[-:]/g, '')
    .replace(/T000000$/, '');
}
