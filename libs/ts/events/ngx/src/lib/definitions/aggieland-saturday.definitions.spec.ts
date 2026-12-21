import { eventHasPassed } from '@tamu-gisc/common/utils/date';

import { AggielandSaturdayConfiguration } from './aggieland-saturday.definitions';

/**
 * Aggieland Saturday 2027 (#4223, which implements #4213).
 *
 * The map's only date was 28 February 2026, so it opened with "This event has passed", and a map whose event has
 * passed shows no `notice` at all (`map.component.ts`). The 2027 date and the map-updates notice land together for
 * that reason: the notice cannot appear without the date.
 *
 * The notice is temporary. #4213 stays open to ask for it to be removed once the 2027 data is final; this spec goes
 * with it then.
 */
describe('Aggieland Saturday 2027 (#4223)', () => {
  it('is on Saturday 27 February 2027', () => {
    expect(AggielandSaturdayConfiguration.eventDates).toEqual(['2027-02-27']);
  });

  it('has not passed on the day this was written, and has the day after the event', () => {
    // Fixed days, so the test does not change its answer as time goes by. The map waits one day after the last date.
    expect(eventHasPassed(AggielandSaturdayConfiguration.eventDates, new Date(2026, 11, 21).getTime(), 1)).toBe(false);
    expect(eventHasPassed(AggielandSaturdayConfiguration.eventDates, new Date(2027, 2, 2).getTime(), 1)).toBe(true);
  });

  it('tells visitors the map is being updated, in the words #4213 asks for', () => {
    expect(AggielandSaturdayConfiguration.notice).toEqual({
      title: 'Map updates in progress',
      message:
        "Aggieland Saturday 2027 is Saturday, February 27, 2027. We are updating the parking, shuttle routes and stops on this map for this year's event.",
      details: ['Check back closer to the date for the latest information.'],
      acknowledgeText: 'Got it',
      sessionKey: 'aggieland-saturday-2027-updating'
    });
  });
});
