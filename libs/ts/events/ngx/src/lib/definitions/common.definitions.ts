/**
 * What is left here holds no map's own values (#4073). Every symbol, legend, popup and layer property that
 * belonged to a particular map now lives in that map's own file: a definition is the record of what its map
 * is, so a field it does not state is a field a definition UI cannot offer (#4067).
 *
 * These three stay because they hold nothing of any map's. Each takes what the map gives it and transforms it.
 *
 * What the deleted helpers knew is in `docs/map-layers.md`: why the athletics icons are drawn in their own
 * shape and when that override goes, and that the athletics maps read a marker feed rather than production's
 * columns.
 */

/** An SVG as a data URI, for a legend swatch drawn in the definition. */
export const toSvgDataUri = (svg: string): string => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

/** One period of an annual event, as a builder offers it: its choice's value and the days it covers, in order. */
export interface EventPeriod {
  value: string;
  dates: ReadonlyArray<string>;
}

/**
 * A date-window filter for each period of an annual event: a feature shows for a period when its own start and end
 * dates overlap the period's first to last day. The three Ring Day maps each wrote this themselves, under three names
 * (#2599).
 */
export function periodDateConversions(periods: ReadonlyArray<EventPeriod>, startField: string, endField: string) {
  return periods.map(({ value, dates }) => ({
    input: value,
    expression: `${startField} <= date'${dates[dates.length - 1]}' AND ${endField} >= date'${dates[0]}'`
  }));
}
