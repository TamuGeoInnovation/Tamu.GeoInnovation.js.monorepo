import { LayerLegendOverride, LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';

import esri = __esri;

/** An SVG as a data URI, for a legend swatch drawn in the definition. */
export const toSvgDataUri = (svg: string): string => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

/**
 * The legend swatch for a red backward-diagonal hatch fill (`esriSFSBackwardDiagonal`, #e60000), which
 * ArcGIS emits no legend swatch for. The on-map fill stays the service's. Beef Cattle's No Parking Zones and
 * the Road Closures of Fire School and Games of Texas use it (#2601); each carried its own copy, and Games of
 * Texas's had drifted to a heavier stroke.
 */
export const RED_HATCH_LEGEND: LayerLegendOverride = {
  mode: 'custom-src',
  src: toSvgDataUri(
    "<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'>" +
      "<defs><pattern id='p' width='5' height='5' patternUnits='userSpaceOnUse' patternTransform='rotate(45)'>" +
      "<line x1='0' y1='0' x2='0' y2='5' stroke='#e60000' stroke-width='1.2'/></pattern></defs>" +
      "<rect x='0.5' y='0.5' width='21' height='21' fill='url(#p)' stroke='#e60000' stroke-width='1'/></svg>"
  ),
  width: 22,
  height: 22
};

export type ArrowLineSymbol = { type: 'simple-line' } & esri.SimpleLineSymbolProperties;

/**
 * A line with an arrowhead where it ends, so a route shows its direction of travel. Every route drawn in a
 * definition is made with this (#2601).
 */
export function arrowLineSymbol(options: {
  color: esri.SimpleLineSymbolProperties['color'];
  width: number;
  style?: esri.SimpleLineSymbolProperties['style'];
}): ArrowLineSymbol {
  const { color, width, style } = options;

  return {
    type: 'simple-line',
    color,
    width,
    ...(style ? { style } : {}),
    marker: { type: 'line-marker', style: 'arrow', color, placement: 'end' }
  };
}

export const commonSymbols = {
  GREEN_ARROW: arrowLineSymbol({ color: 'rgb(56, 168, 0)', width: 2 }),
  RED_ARROW: arrowLineSymbol({ color: 'rgb(230, 0, 0)', width: 2 })
};

/**
 * One layer of an athletics map as the **development** GIS server publishes it (#2209).
 *
 * The development views are the schema going forward: the GIS team confirmed on 26 October 2026 that
 * production's services will be republished to match them. They differ from production's in two ways
 * that every athletics definition has to account for, so the accounting lives here once rather than
 * nine times over.
 *
 * **Each view already holds one sport.** `SoccerParking_view` carries only `event = 'Soccer'`, and so
 * on. Production's per-sport filters - `baseball IN ('AnyValid','SeasonPass')`, `trackxc =
 * 'EventParking'`, `wbasketball IS NOT NULL`, `event = '<Sport>'` - have nothing left to select and no
 * column to read, so they are dropped rather than translated. Where production splits one service
 * layer into two map layers, `type` carries that distinction instead: pass `onlyType`.
 *
 * **The attributes are a marker feed**: `name`, `description`, `type`, and `event` on the layers that
 * carry it. Production's `lotname` and `<sport>n` do not exist here. A popup that reads them comes up
 * empty while the layer still draws, which is why feature-count checks passed maps whose popups were
 * blank - `map-layers.spec.ts` counts features and cannot see an empty popup.
 *
 * Women's Basketball was written this way by hand in #2176 and is the only athletics map whose
 * development popups have ever worked; this generalises it.
 *
 * **`popupData` is merged over the default**, so a layer whose popup reads other fields of the same feed
 * names only what differs (#2597): Men's Basketball's closures are titled by `type` and described by
 * `event`. There is no `native` override because no layer needs one yet, and no `refreshInterval`, because
 * game-day refresh is the event's `gameDayRefresh` switch (#2581).
 */
/**
 * A symbology override, and why (#2492). The athletics services' picture markers declare a square size - 25 x 25,
 * 23 x 23, 28 x 28, 20 x 20 - for images that are taller than wide (58 x 73, 60 x 73, 32 x 40), so ArcGIS squashed every
 * icon by about a fifth. Read from each service's `drawingInfo` on 29 November 2026, on both GIS servers, and reported to
 * the GIS team. Each marker keeps its declared height and takes its width from its own image (`preserveAspectRatio` with
 * no size, in `EsriMapService`), so nothing is hard-coded and an icon does not grow.
 *
 * **It goes when the services declare the right size**: then the width each already has is the one this would give, and
 * `picture-marker-ratio.spec.ts` passes without it. Baseball, Indoor Track and Men's Basketball do not need it: their
 * icons are drawn from their portal items, whose CIM markers already keep each image's ratio.
 */
export const ATHLETICS_ICONS_IN_THEIR_SHAPE: LayerLegendOverride = { preserveAspectRatio: true };

export function athleticsDevelopmentSource(source: {
  id: string;
  url: string;
  title?: string;
  /** The `type` value this layer shows, where production split one service layer into two. */
  onlyType?: string;
  /** Popup entries that differ from the feed's `name` and `description`, merged over them. */
  popupData?: LayerSource['popupData'];
  /** A layer of picture-marker icons, which the service declares square: drawn in each image's shape (#2492). */
  icons?: boolean;
}): LayerSource {
  return {
    type: 'feature',
    id: source.id,
    url: source.url,
    ...(source.title === undefined ? {} : { title: source.title }),
    ...(source.icons ? { legend: ATHLETICS_ICONS_IN_THEIR_SHAPE } : {}),
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.name',
      description: 'attributes.description',
      ...source.popupData
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*'],
      ...(source.onlyType === undefined ? {} : { definitionExpression: `type = '${source.onlyType}'` })
    }
  } as unknown as LayerSource;
}

/** A popup entry by field name, or by a field reference with its options. */
type PopupField = string | { field: string; collapsed?: boolean };

/**
 * The markdown popup most event layers show: a title and a description, each read from a field of the
 * feature. A string names the field; an object passes the reference as it is, such as `collapsed` for a
 * field name with dots in it. Fish Camp, T-Camp, Games of Texas, Move-In and Vendor Parking each built
 * this themselves, under five names (#2602).
 */
export function markdownPopup(name: PopupField, description: PopupField) {
  const entry = (f: PopupField) => (typeof f === 'string' ? { field: f } : f);

  return {
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: { name: entry(name), description: entry(description) }
  };
}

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
