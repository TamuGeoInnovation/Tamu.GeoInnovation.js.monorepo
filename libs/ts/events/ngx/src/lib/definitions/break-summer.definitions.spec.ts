// The definitions, their popups and the settings service import one another. Loading the service first is the
// order the application loads them in; starting from a definition finds a popup's base class still undefined.
import '../services/settings/event-settings.service';

import { BreakSummerConfiguration } from './break-summer.definitions';

/**
 * The Break / Summer map's dates are Transportation Services' own, written into the definition because no service
 * carries them (#4103). That makes them the one thing on this map that goes wrong silently: nothing fetches them,
 * nothing validates them, and a year-old list renders exactly as well as a current one. They were stale from
 * September 2026 until customer service reps asked twice.
 *
 * So the first test here is the one that matters: the years named in the sidebar must be the academic year the map
 * covers. It fails on a list left over from last year for the reason it is wrong, rather than because a string
 * changed. When Transportation publish the next year, both this and the list below are updated together - which is
 * the point, because that edit is where somebody reads the dates again.
 */
describe('Break / Summer parking dates (#4103)', () => {
  const sections = BreakSummerConfiguration.sidebarInfo?.sections ?? [];
  const items = sections.flatMap((section) => section.items ?? []);

  const ACADEMIC_YEARS = [2026, 2027];

  it('names only the academic year the map covers, so a list left over from last year fails here', () => {
    const years = [...new Set(items.flatMap((item) => [...item.matchAll(/\b(20\d{2})\b/g)].map((m) => Number(m[1]))))];

    expect(years.length).toBeGreaterThan(0);
    expect(years.sort()).toEqual(ACADEMIC_YEARS);
  });

  it('every item carries a year, so none can be read as the wrong one', () => {
    expect(items.filter((item) => !/\b20\d{2}\b/.test(item))).toEqual([]);
  });

  it("lists Transportation's published break dates", () => {
    const section = sections.find((s) => s.heading === 'Break Parking');

    expect(section?.subheading).toBe('(night permits valid all day)');
    expect(section?.items).toEqual([
      'Sept. 7, 2026 – Labor Day',
      'Nov. 26 – 27, 2026 – Thanksgiving Break',
      'Dec. 14, 2026 – Jan. 18, 2027 – Winter Break',
      'Jan. 18, 2027 – MLK',
      'Mar. 15 – 19, 2027 – Spring Break',
      'May 12 – 31, 2027',
      'Aug. 16 – 27, 2027'
    ]);
  });

  it("lists Transportation's published summer dates, which night permits do not cover by day", () => {
    const section = sections.find((s) => s.heading === 'Summer Parking');

    expect(section?.subheading).toBe('(night permits NOT valid during the day)');
    expect(section?.items).toEqual(['June 1, 2027 – Aug. 15, 2027']);
  });
});
