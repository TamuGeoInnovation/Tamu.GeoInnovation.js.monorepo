import { LayerSource } from '@tamu-gisc/common/types';
// import { getDefaultGisHost } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import esri = __esri;
import { EventPopups } from '../modules/popups/popups';

/**
 * Football gameday transportation map.
 *
 * Every mode reads from its own public hosted service, each pre-filtered and re-symbolized by
 * Transportation Services to exactly what that mode's map should show. The shared, client-filtered
 * `TSFootball_Cache`/`TSFootball_view` services and the Marcomm `Lots_view` service are no longer used.
 *
 * The vehicle modes come as a pair of direction-split views (`*_entry` / `*_exit`). A mode does not
 * have to use every sublayer its pair publishes - Pay/AVP deliberately omits its entry arrows - so the
 * interface below lets a mode leave a sublayer out.
 *
 * The builder asks for the mode in up to three steps: a transportation type, then - for Personal
 * Vehicle only - which parking/arrival option within it, then Entry or Exit for the modes that publish
 * both. "Personal Vehicle" is purely a grouping in the builder; it has no layers of its own.
 *
 * Three consequences of the per-mode services shape the code below:
 *
 * 1. **No client-side filtering.** Each view bakes in its own definition expression (the route
 *    layers, for example, publish as `Type = 'Vehicle' And Pre_Post = 'Pre-Game'`), so the layer
 *    sources carry no `expression` conversions - selecting a mode only toggles visibility.
 * 2. **The service renderer is the mode.** The lot polygons are the same 118 features in every
 *    vehicle-mode view; what differs is the authored renderer, which highlights that mode's lots and
 *    collapses the rest into a grey "Other Lots" category. The gameday parking points likewise carry
 *    per-mode categories with embedded icon `imageData`. Those renderers are used as-authored -
 *    overriding them would erase the distinction between modes.
 * 3. **Two exceptions still need overriding.** The route layers publish as flat 15px solid green
 *    lines (the "green blob"), and the Street/Grass Areas layers publish solid fills where the
 *    portal items carry hatch fills. Both are re-symbolized below.
 *
 * Field names on these views are lowercase and case-sensitive in SQL where-clauses.
 */
// Re-enable the environment-specific host when the development GIS host publishes all football layers.
// const gisHost = getDefaultGisHost();
// const HOSTED_ROOT = `https://${gisHost}/arcgis/rest/services/Hosted`;
// Written out here rather than built by a shared helper (#4073): a line with an arrowhead where it ends,
// so a route shows its direction of travel. Every route in every definition is drawn this way, and each
// definition now states its own - #4067, a map's file is the record of what that map is.
const HOSTED_ROOT = 'https://gis.tamu.edu/arcgis/rest/services/Hosted';

/**
 * Sublayer indices shared by the four "vehicle" mode services (Pay/AVP, ParkMobile, 12th Man,
 * Presale). Each publishes the same sublayers at the same indices - the entry services carry Entry
 * Routes (1) and the exit services Exit Routes (2), while Gameday Parking, Street/Grass Areas and
 * Football Parking Lots are identical copies in both. The shared three are therefore sourced once
 * from the entry service and shown for both directions rather than duplicated per direction.
 */
const VEHICLE_LAYER_INDEX = {
  GAMEDAY_PARKING: 0,
  ENTRY_ROUTES: 1,
  EXIT_ROUTES: 2,
  STREET_GRASS: 3,
  LOTS: 4
} as const;

/**
 * Declaration order here IS the top-to-bottom map draw order. `EventService` reads this enum,
 * reverses it, then adds each layer with `map.add()` (no index), so ArcGIS appends bottom→top - the
 * FIRST entry ends up drawn on top, the LAST at the bottom. Only one mode's layers are ever visible
 * at a time, so the ordering that matters is within each mode: points first, then lines, then the
 * polygons that must stay underneath them.
 */
export enum FOOTBALL_PARKING_LAYERS {
  // --- Pay Upon Arrival / Any Valid Texas A&M Permit ---
  // No entry routes: `Pay_AVP_entry` publishes them at index 1, but the decision was made to leave
  // the entry arrows off this mode's map, so the layer is never created.
  FP_PAY_AVP_GAMEDAY_PARKING = 'football-pay-avp-gameday-parking',
  FP_PAY_AVP_EXIT_ROUTES = 'football-pay-avp-exit-routes',
  FP_PAY_AVP_STREET_GRASS_AREAS = 'football-pay-avp-street-grass-areas',
  FP_PAY_AVP_PARKING_LOTS = 'football-pay-avp-parking-lots',

  // --- ParkMobile Prepay ---
  FP_PARKMOBILE_GAMEDAY_PARKING = 'football-parkmobile-gameday-parking',
  FP_PARKMOBILE_ENTRY_ROUTES = 'football-parkmobile-entry-routes',
  FP_PARKMOBILE_EXIT_ROUTES = 'football-parkmobile-exit-routes',
  FP_PARKMOBILE_STREET_GRASS_AREAS = 'football-parkmobile-street-grass-areas',
  FP_PARKMOBILE_PARKING_LOTS = 'football-parkmobile-parking-lots',

  // --- 12th Man ---
  FP_12TH_MAN_GAMEDAY_PARKING = 'football-12th-man-gameday-parking',
  FP_12TH_MAN_ENTRY_ROUTES = 'football-12th-man-entry-routes',
  FP_12TH_MAN_EXIT_ROUTES = 'football-12th-man-exit-routes',
  FP_12TH_MAN_STREET_GRASS_AREAS = 'football-12th-man-street-grass-areas',
  FP_12TH_MAN_PARKING_LOTS = 'football-12th-man-parking-lots',

  // --- Presale Season Parking ---
  FP_PRESALE_GAMEDAY_PARKING = 'football-presale-gameday-parking',
  FP_PRESALE_ENTRY_ROUTES = 'football-presale-entry-routes',
  FP_PRESALE_EXIT_ROUTES = 'football-presale-exit-routes',
  FP_PRESALE_STREET_GRASS_AREAS = 'football-presale-street-grass-areas',
  FP_PRESALE_PARKING_LOTS = 'football-presale-parking-lots',

  // --- Rideshare ---
  FP_RIDESHARE_LOCATIONS = 'football-rideshare-locations',

  // --- Shuttle ---
  FP_SHUTTLE_STOPS = 'football-shuttle-stops',
  FP_SHUTTLE_ROUTES = 'football-shuttle-routes',

  // --- RV ---
  FP_RV_GAMEDAY_PARKING = 'football-rv-gameday-parking',
  FP_RV_RNS_SPACES = 'football-rv-rns-spaces',
  FP_RV_STRIPES = 'football-rv-stripes',
  FP_RV_STREET_GRASS_AREAS = 'football-rv-street-grass-areas',
  FP_RV_PARKING_LOTS = 'football-rv-parking-lots',

  // --- Micromobility ---
  // In the order the services publish them, which is the order Transportation asked for (#996).
  FP_MICROMOBILITY_PARKING = 'football-micromobility-parking',
  FP_MICROMOBILITY_ENTRY_ROUTES = 'football-micromobility-entry-routes',
  FP_MICROMOBILITY_EXIT_ROUTES = 'football-micromobility-exit-routes',
  FP_BIKE_DISMOUNT_ZONES = 'football-bike-dismount-zones',
  FP_BIKE_VEO_GEOFENCE = 'football-bike-veo-geofence',

  // --- Pedestrian ---
  FP_PEDESTRIAN_EXIT_ROUTES = 'football-pedestrian-exit-routes'
}

/**
 * The user-selectable transportation modes (the first builder step), in the order they are shown.
 * `PERSONAL_VEHICLE` opens the {@link VehicleType} step rather than turning on layers of its own.
 */
enum TransportType {
  PERSONAL_VEHICLE = 'personal-vehicle',
  SHUTTLE = 'shuttle',
  RV = 'rv',
  MICROMOBILITY = 'micromobility',
  PEDESTRIAN = 'pedestrian'
}

/**
 * The Personal Vehicle sub-choice (the second, conditional builder step) - how the driver is paying
 * for or being dropped off at their spot. Only shown when Personal Vehicle is the selected mode.
 */
enum VehicleType {
  PAY_AVP = 'pay-avp',
  PARKMOBILE = 'parkmobile',
  TWELFTH_MAN = '12th-man',
  PRESALE = 'presale',
  RIDESHARE = 'rideshare'
}

/**
 * The Entry/Exit sub-choice (the last, conditional builder step). Only shown for the modes that
 * publish a separate arrival and departure service.
 */
enum Direction {
  ENTRY = 'entry',
  EXIT = 'exit'
}

enum FootballBuilderOptions {
  TRANSPORT_TYPE = 'transport-type',
  VEHICLE_TYPE = 'vehicle-type',
  DIRECTION = 'direction'
}

/**
 * Shared prop overrides. `native.visible`/`native.listMode` are authoritative because the layer factory
 * spreads `native` last (see EventService), so effects always drive visibility through `native`.
 */
const SHOW: Partial<LayerSource> = { native: { visible: true, listMode: 'show' } };
const HIDE: Partial<LayerSource> = { native: { visible: false, listMode: 'hide' } };

type FeatureNative = Extract<LayerSource, { type: 'feature' }>['native'];
type FeatureNativeProps = NonNullable<FeatureNative>;
type FeatureRenderer = NonNullable<FeatureNativeProps['renderer']>;
type FeatureLabelingInfo = NonNullable<FeatureNativeProps['labelingInfo']>;

/**
 * Base `native` props every layer starts from: loaded but hidden until a mode turns it on. The cast
 * keeps the renderer/labelingInfo overrides assignable - spreading a shared object loses the
 * contextual typing an inline literal would get from `LayerSource`'s discriminated union.
 */
const hiddenNative = (overrides: Partial<FeatureNativeProps> = {}): FeatureNativeProps =>
  ({
    outFields: ['*'],
    visible: false,
    listMode: 'hide',
    ...overrides
  }) as unknown as FeatureNativeProps;

/**
 * Route arrow colors, keyed by travel type, for the route layers that still publish a flat solid
 * green line regardless of mode.
 *
 * The micromobility routes no longer need one: `FBike_entry/1` and `FBike_exit/2` publish their own
 * purple line, so both draw what the service says and a change made in ArcGIS reaches the map without
 * a release (#996). The vehicle and pedestrian routes are the remaining overrides; removing those is
 * part of the audit in #1028.
 */
const ROUTE_COLORS = {
  vehicle: 'rgb(38, 115, 0)',
  pedestrian: 'rgb(0, 92, 230)'
};

/** Renderer for a route layer whose features are all a single travel type. */
const routeRenderer = (color: string) =>
  ({
    type: 'simple',
    symbol: {
      type: 'simple-line',
      color: color,
      width: 3,
      marker: { type: 'line-marker', style: 'arrow', color: color, placement: 'end' }
    }
  }) as unknown as FeatureRenderer;

const createCimHatchPolygonSymbol = (
  outlineColor: number[],
  outlineWidth: number,
  hatches: Array<{
    color: number[];
    width: number;
    rotation: number;
    separation: number;
    offsetX?: number;
    offsetY?: number;
    colorLocked?: boolean;
  }>
) => ({
  type: 'cim',
  data: {
    type: 'CIMSymbolReference',
    symbol: {
      type: 'CIMPolygonSymbol',
      angleAlignment: 'Map',
      symbolLayers: [
        {
          type: 'CIMSolidStroke',
          enable: true,
          color: outlineColor,
          width: outlineWidth
        },
        ...hatches.map((hatch) => ({
          type: 'CIMHatchFill',
          enable: true,
          colorLocked: hatch.colorLocked,
          rotation: hatch.rotation,
          separation: hatch.separation,
          offsetX: hatch.offsetX,
          offsetY: hatch.offsetY,
          lineSymbol: {
            type: 'CIMLineSymbol',
            symbolLayers: [
              {
                type: 'CIMSolidStroke',
                enable: true,
                color: hatch.color,
                width: hatch.width
              }
            ]
          }
        }))
      ]
    }
  }
});

const streetClosureHatchSymbol = createCimHatchPolygonSymbol([230, 0, 0, 255], 0.4, [
  {
    color: [230, 0, 0, 255],
    width: 1.2,
    rotation: -30,
    separation: 5,
    offsetX: -0.45,
    offsetY: -0.7794228634059949
  },
  {
    color: [230, 152, 0, 255],
    width: 1.2,
    rotation: 30,
    separation: 5,
    colorLocked: true
  }
]);

const reservedTailgateHatchSymbol = createCimHatchPolygonSymbol([122, 142, 245, 255], 2, [
  { color: [122, 142, 245, 255], width: 0.5, rotation: 135, separation: 5 },
  { color: [122, 142, 245, 255], width: 0.5, rotation: 45, separation: 5 }
]);

const permitRequiredHatchSymbol = createCimHatchPolygonSymbol([230, 152, 0, 255], 1, [
  { color: [255, 170, 0, 255], width: 1, rotation: 135, separation: 6 },
  { color: [255, 170, 0, 255], width: 1, rotation: 45, separation: 6 }
]);

/**
 * Street/Grass Areas renderer. The FeatureServer metadata publishes these three categories as solid
 * fills, while the portal items carry the authored hatch renderer shown in Map Viewer. Reproduce
 * those item-level overrides here. Every mode's copy of the layer carries the same three categories,
 * so one renderer serves them all.
 */
const streetGrassRenderer = {
  type: 'unique-value',
  field: 'type',
  uniqueValueInfos: [
    { value: 'AreaClosed', label: 'Street Closures', symbol: streetClosureHatchSymbol },
    { value: 'Permit Required', label: 'Permit Required', symbol: permitRequiredHatchSymbol },
    { value: 'Tailgate', label: 'Reserved Tailgate', symbol: reservedTailgateHatchSymbol }
  ]
} as unknown as FeatureRenderer;

/** White-on-black-halo label text shared by every parking-lot labeling rule. */
const lotLabelSymbol: esri.TextSymbolProperties & { type: 'text' } = {
  type: 'text',
  color: [255, 255, 255, 255],
  haloColor: [0, 0, 0, 255],
  haloSize: 1,
  font: {
    family: 'Arial',
    size: 10,
    style: 'normal',
    weight: 'bold'
  }
};

/** White-on-black-halo label text for RV space numbers - smaller than the lot labels since the RNS
 * points are densely packed. */
const rvSpaceLabelSymbol: esri.TextSymbolProperties & { type: 'text' } = {
  type: 'text',
  color: [255, 255, 255, 255],
  haloColor: [0, 0, 0, 255],
  haloSize: 1,
  font: {
    family: 'Arial',
    size: 8,
    style: 'normal',
    weight: 'bold'
  }
};

/**
 * RNS (reserved numbered space) labels. The view publishes no labeling of its own, so the reserved
 * spaces' numbers (`rv_spcnum`) are labeled here. Spaces without a number (e.g. unreserved/open areas)
 * are left unlabeled.
 */
const rvSpaceLabelingInfo = [
  {
    labelExpressionInfo: { expression: '$feature.rv_spcnum' },
    labelPlacement: 'center-center',
    useCodedValues: true,
    symbol: rvSpaceLabelSymbol,
    minScale: 4514,
    maxScale: 0,
    where: "rv_spcnum IS NOT NULL AND TRIM(rv_spcnum) <> ''"
  }
] as unknown as FeatureLabelingInfo;

/**
 * Lot labels. The views publish no labeling of their own, so the rules are supplied here: 12th Man
 * lots show their parking pass letter on a second line, priced lots append the price, and everything
 * else shows just the lot name. `price` is a dedicated field on these views (e.g. `$25`).
 */
const lotLabelingInfo = [
  {
    labelExpressionInfo: {
      expression: '$feature.name + TextFormatting.NewLine + $feature.twelfthman'
    },
    labelPlacement: 'always-horizontal',
    useCodedValues: true,
    symbol: lotLabelSymbol,
    minScale: 9500,
    maxScale: 0,
    where: "twelfthman IS NOT NULL AND TRIM(twelfthman) <> ''"
  },
  {
    labelExpressionInfo: {
      expression: "$feature.name + ' - ' + $feature.price"
    },
    labelPlacement: 'always-horizontal',
    useCodedValues: true,
    symbol: lotLabelSymbol,
    minScale: 9500,
    maxScale: 0,
    where: "(twelfthman IS NULL OR TRIM(twelfthman) = '') AND price IS NOT NULL AND TRIM(price) <> ''"
  },
  {
    labelExpression: '[name]',
    labelPlacement: 'always-horizontal',
    useCodedValues: true,
    symbol: lotLabelSymbol,
    minScale: 9500,
    maxScale: 0,
    where: "(twelfthman IS NULL OR TRIM(twelfthman) = '') AND (price IS NULL OR TRIM(price) = '')"
  }
] as unknown as FeatureLabelingInfo;

/**
 * `native` for every Football Parking Lots layer (the four vehicle modes and RV). They refresh on game day through
 * the event's `gameDayRefresh`.
 */
const lotsNative = (): FeatureNativeProps => hiddenNative({ labelingInfo: lotLabelingInfo });

/**
 * The gameday/micromobility/rideshare picture markers are pin-shaped (natural ~60x73, 0.82 ratio) but
 * the service renderer forces them into a 25x25 square, which stretches them wide on the map AND in
 * the legend swatch. Re-render both at a matching ~0.82 ratio. `EsriMapService` applies these
 * width/height hints to the on-map picture markers too (`applyLegendOverrideToLayerSymbols`), so a
 * single override de-stretches the icons and the legend swatches without re-embedding the images.
 */
const PIN_LEGEND: LayerSource['legend'] = {
  mode: 'renderer-symbol',
  preserveAspectRatio: true,
  fit: 'contain',
  width: 25,
  height: 30
};

/**
 * A "vehicle" mode: one of the four Personal Vehicle options published as a matched pair of entry/exit
 * services sharing the same five-sublayer shape. (Rideshare, the fifth Personal Vehicle option, is a
 * single-layer service and is defined inline below.)
 *
 * `layers.entryRoutes` is optional: omitting it drops the entry route layer for that mode entirely -
 * it is neither created nor wired into the direction step, even though the service still publishes it.
 */
interface VehicleMode {
  vehicle: VehicleType;
  entryUrl: string;
  exitUrl: string;
  layers: {
    gamedayParking: FOOTBALL_PARKING_LAYERS;
    entryRoutes?: FOOTBALL_PARKING_LAYERS;
    exitRoutes: FOOTBALL_PARKING_LAYERS;
    streetGrass: FOOTBALL_PARKING_LAYERS;
    lots: FOOTBALL_PARKING_LAYERS;
  };
}

const VEHICLE_MODES: VehicleMode[] = [
  {
    // No `entryRoutes`: `Pay_AVP_entry` publishes them at index 1, but the entry arrows are left off
    // this mode's map by decision, so the entry map is gameday parking, street/grass areas and lots.
    vehicle: VehicleType.PAY_AVP,
    entryUrl: `${HOSTED_ROOT}/Pay_AVP_entry/FeatureServer`,
    exitUrl: `${HOSTED_ROOT}/Pay_AVP_2_exit/FeatureServer`,
    layers: {
      gamedayParking: FOOTBALL_PARKING_LAYERS.FP_PAY_AVP_GAMEDAY_PARKING,
      exitRoutes: FOOTBALL_PARKING_LAYERS.FP_PAY_AVP_EXIT_ROUTES,
      streetGrass: FOOTBALL_PARKING_LAYERS.FP_PAY_AVP_STREET_GRASS_AREAS,
      lots: FOOTBALL_PARKING_LAYERS.FP_PAY_AVP_PARKING_LOTS
    }
  },
  {
    vehicle: VehicleType.PARKMOBILE,
    entryUrl: `${HOSTED_ROOT}/PM_entry/FeatureServer`,
    exitUrl: `${HOSTED_ROOT}/PM_exit/FeatureServer`,
    layers: {
      gamedayParking: FOOTBALL_PARKING_LAYERS.FP_PARKMOBILE_GAMEDAY_PARKING,
      entryRoutes: FOOTBALL_PARKING_LAYERS.FP_PARKMOBILE_ENTRY_ROUTES,
      exitRoutes: FOOTBALL_PARKING_LAYERS.FP_PARKMOBILE_EXIT_ROUTES,
      streetGrass: FOOTBALL_PARKING_LAYERS.FP_PARKMOBILE_STREET_GRASS_AREAS,
      lots: FOOTBALL_PARKING_LAYERS.FP_PARKMOBILE_PARKING_LOTS
    }
  },
  {
    vehicle: VehicleType.TWELFTH_MAN,
    entryUrl: `${HOSTED_ROOT}/12thMan_entry/FeatureServer`,
    exitUrl: `${HOSTED_ROOT}/12thMan_exit/FeatureServer`,
    layers: {
      gamedayParking: FOOTBALL_PARKING_LAYERS.FP_12TH_MAN_GAMEDAY_PARKING,
      entryRoutes: FOOTBALL_PARKING_LAYERS.FP_12TH_MAN_ENTRY_ROUTES,
      exitRoutes: FOOTBALL_PARKING_LAYERS.FP_12TH_MAN_EXIT_ROUTES,
      streetGrass: FOOTBALL_PARKING_LAYERS.FP_12TH_MAN_STREET_GRASS_AREAS,
      lots: FOOTBALL_PARKING_LAYERS.FP_12TH_MAN_PARKING_LOTS
    }
  },
  {
    vehicle: VehicleType.PRESALE,
    entryUrl: `${HOSTED_ROOT}/Presale_entry/FeatureServer`,
    exitUrl: `${HOSTED_ROOT}/Presale_2_exit/FeatureServer`,
    layers: {
      gamedayParking: FOOTBALL_PARKING_LAYERS.FP_PRESALE_GAMEDAY_PARKING,
      entryRoutes: FOOTBALL_PARKING_LAYERS.FP_PRESALE_ENTRY_ROUTES,
      exitRoutes: FOOTBALL_PARKING_LAYERS.FP_PRESALE_EXIT_ROUTES,
      streetGrass: FOOTBALL_PARKING_LAYERS.FP_PRESALE_STREET_GRASS_AREAS,
      lots: FOOTBALL_PARKING_LAYERS.FP_PRESALE_PARKING_LOTS
    }
  }
];

/**
 * Builds the layer sources for a vehicle mode. The three non-route layers come from `entryUrl` because
 * every service publishes identical copies of them. Modes without an `entryRoutes` layer id get four
 * sources instead of five.
 */
const vehicleModeSources = (mode: VehicleMode): LayerSource[] => {
  const entryRouteSources: LayerSource[] = mode.layers.entryRoutes
    ? [
        {
          type: 'feature',
          id: mode.layers.entryRoutes,
          title: 'Entry Routes',
          url: `${mode.entryUrl}/${VEHICLE_LAYER_INDEX.ENTRY_ROUTES}`,
          popupComponent: EventPopups.MarkdownPopupComponent,
          popupData: {
            name: 'attributes.location',
            description: 'attributes.description'
          },
          native: hiddenNative({ renderer: routeRenderer(ROUTE_COLORS.vehicle) })
        }
      ]
    : [];

  return [
    {
      type: 'feature',
      id: mode.layers.gamedayParking,
      title: 'Gameday Parking',
      url: `${mode.entryUrl}/${VEHICLE_LAYER_INDEX.GAMEDAY_PARKING}`,
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: {
        name: 'attributes.notes',
        description: 'attributes.notes_1'
      },
      legend: PIN_LEGEND,
      native: hiddenNative()
    },
    ...entryRouteSources,
    {
      type: 'feature',
      id: mode.layers.exitRoutes,
      title: 'Exit Routes',
      url: `${mode.exitUrl}/${VEHICLE_LAYER_INDEX.EXIT_ROUTES}`,
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: {
        name: 'attributes.location',
        description: 'attributes.description'
      },
      native: hiddenNative({ renderer: routeRenderer(ROUTE_COLORS.vehicle) })
    },
    {
      type: 'feature',
      id: mode.layers.streetGrass,
      title: 'Street Grass Areas (Click for details)',
      url: `${mode.entryUrl}/${VEHICLE_LAYER_INDEX.STREET_GRASS}`,
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: {
        name: 'attributes.name',
        description: 'attributes.anote'
      },
      native: hiddenNative({ renderer: streetGrassRenderer })
    },
    {
      type: 'feature',
      id: mode.layers.lots,
      title: 'Football Parking Lots',
      url: `${mode.entryUrl}/${VEHICLE_LAYER_INDEX.LOTS}`,
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: {
        name: 'attributes.lotname',
        description: 'attributes.note'
      },
      native: lotsNative()
    }
  ];
};

export const FootballParkingColdLayerSources: LayerSource[] = [
  ...VEHICLE_MODES.flatMap(vehicleModeSources),

  // --- Rideshare ---
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_RIDESHARE_LOCATIONS,
    title: 'Rideshare Locations',
    url: `${HOSTED_ROOT}/RS_view/FeatureServer/0`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.notes',
      description: 'attributes.notes_1'
    },
    legend: PIN_LEGEND,
    native: hiddenNative()
  },

  // --- Shuttle ---
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_SHUTTLE_STOPS,
    title: 'Campus Shuttle Stops',
    url: `${HOSTED_ROOT}/Football_Shuttle_View/FeatureServer/5`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: '{attributes.stopname}',
      description: 'For route: {attributes.routename}'
    },
    native: hiddenNative()
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_SHUTTLE_ROUTES,
    title: 'Shuttle Routes',
    url: `${HOSTED_ROOT}/Football_Shuttle_View/FeatureServer/6`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: '{attributes.routename} ({attributes.routenum})'
    },
    native: hiddenNative()
  },

  // --- RV ---
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_RV_GAMEDAY_PARKING,
    title: 'Gameday Parking',
    url: `${HOSTED_ROOT}/RV_view/FeatureServer/0`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.notes',
      description: 'attributes.notes_1'
    },
    legend: PIN_LEGEND,
    native: hiddenNative()
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_RV_RNS_SPACES,
    title: 'RNS Spaces',
    url: `${HOSTED_ROOT}/RV_view/FeatureServer/2`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.rv_spcnum',
      description: 'attributes.spc_type'
    },
    native: hiddenNative({ labelingInfo: rvSpaceLabelingInfo })
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_RV_STRIPES,
    title: 'Stripes',
    url: `${HOSTED_ROOT}/RV_view/FeatureServer/1`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.use_',
      description: 'attributes.location'
    },
    native: hiddenNative()
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_RV_STREET_GRASS_AREAS,
    title: 'Street Grass Areas (Click for details)',
    url: `${HOSTED_ROOT}/RV_view/FeatureServer/3`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.name',
      description: 'attributes.anote'
    },
    native: hiddenNative({ renderer: streetGrassRenderer })
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_RV_PARKING_LOTS,
    title: 'Football Parking Lots',
    url: `${HOSTED_ROOT}/RV_view/FeatureServer/4`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.lotname',
      description: 'attributes.note'
    },
    native: lotsNative()
  },

  // --- Micromobility ---
  // Declared in the order the services publish them - Parking Area, Entry Routes, Exit Routes,
  // Dismount Zones, Veo Geofence - because that is the order Transportation asked for and the order
  // the layer list reads in (#996).
  //
  // The parking, dismount and geofence layers are identical copies in the entry and exit services, so
  // they are sourced from the entry service and shown for both directions. Entry Routes exist only on
  // the entry service and Exit Routes only on the exit service.
  //
  // Bike Lanes used to sit here, withheld because `FBike_entry` published no layer by that name
  // (#1036). Transportation has since confirmed the bike lane markings were removed from the service
  // deliberately, so there is nothing to restore and the placeholder is gone.
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_PARKING,
    title: 'Micromobility Parking Area',
    url: `${HOSTED_ROOT}/FBike_entry/FeatureServer/0`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.type',
      description: 'attributes.br_notes'
    },
    legend: PIN_LEGEND,
    native: hiddenNative()
  },
  {
    // The entry map had no route layer at all: the service grew `Entry Routes` and nothing here read
    // it, so arriving cyclists were shown parking and dismount zones and no way to reach them (#996).
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_ENTRY_ROUTES,
    title: 'Entry Routes',
    url: `${HOSTED_ROOT}/FBike_entry/FeatureServer/1`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.location',
      description: 'attributes.description'
    },
    native: hiddenNative()
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_EXIT_ROUTES,
    title: 'Exit Routes',
    url: `${HOSTED_ROOT}/FBike_exit/FeatureServer/2`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.location',
      description: 'attributes.description'
    },
    native: hiddenNative()
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_BIKE_DISMOUNT_ZONES,
    title: 'Bike Dismount Zones',
    url: `${HOSTED_ROOT}/FBike_entry/FeatureServer/3`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.name',
      description: 'attributes.bike_notes'
    },
    native: hiddenNative()
  },
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_BIKE_VEO_GEOFENCE,
    title: 'Bike Veo Geofence',
    url: `${HOSTED_ROOT}/FBike_entry/FeatureServer/4`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.name',
      description: 'attributes.type'
    },
    native: hiddenNative()
  },

  // --- Pedestrian ---
  // The service publishes two layers named "Exit Routes": sublayer 3 is scoped to
  // `type = 'Pedestrian'`, while sublayer 4 is an unfiltered copy carrying Cyclist and Vehicle routes
  // as well. Sublayer 3 is the pedestrian map.
  {
    type: 'feature',
    id: FOOTBALL_PARKING_LAYERS.FP_PEDESTRIAN_EXIT_ROUTES,
    title: 'Exit Routes',
    url: `${HOSTED_ROOT}/Football_Pedestrian_Exit/FeatureServer/3`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.location',
      description: 'attributes.description'
    },
    native: hiddenNative({ renderer: routeRenderer(ROUTE_COLORS.pedestrian) })
  }
];

export const FootballParkingConfiguration: EventConfiguration = {
  id: 'gameday-parking',
  name: 'Football',
  applicationName: 'Football Transportation',
  shortApplicationName: 'Football',
  introductionText: 'Get the best transportation and parking information for game days.',
  // 2026 home schedule (7 home dates at Kyle Field), per the SEC-released schedule:
  // 9/5 Missouri State, 9/12 Arizona State, 9/19 Kentucky, 10/3 Arkansas, 10/17 The Citadel,
  // 11/14 Tennessee, 11/27 Texas (Black Friday). https://12thman.com/news/2025/12/11/2026-texas-am-football-schedule-announced
  eventDates: ['2026-09-05', '2026-09-12', '2026-09-19', '2026-10-03', '2026-10-17', '2026-11-14', '2026-11-27'],
  scheduleUrl: 'https://12thman.com/sports/football/schedule',
  mapCenter: [-96.34344, 30.61011],
  zoom: 16,
  basemap: 'campus-light',
  // Staff change a lot's class during game day, to Lot Closed for example, by editing the service, so the lots of every
  // vehicle mode and RV poll it (#1587). Nothing else on the map does.
  gameDayRefresh: {
    enabled: true,
    layers: [...VEHICLE_MODES.map((mode) => mode.layers.lots), FOOTBALL_PARKING_LAYERS.FP_RV_PARKING_LOTS]
  },
  defaultLayerOverrides: {
    'construction_zone-layer': {
      visible: false
    }
  },
  toast: {
    id: 'gameday-parking-notification',
    title: 'Football Transportation Map Available',
    message:
      'Attending the game? Click me to open the Football Transportation Map to get the best parking and transportation options for game day!',
    imgUrl: './assets/images/icons/sports/Football.png',
    imgAltText: 'Football Icon',
    acknowledge: true,
    action: {
      type: 'internal',
      value: '/events/gameday-parking'
    }
  }
};

/** Turns every layer belonging to a vehicle mode on when that Personal Vehicle option is selected. */
const vehicleModeVehicleTypeEffects = (mode: VehicleMode) =>
  Object.values(mode.layers)
    .filter((layerId): layerId is FOOTBALL_PARKING_LAYERS => layerId !== undefined)
    .map((layerId) => ({
      layerId,
      conversions: [{ input: mode.vehicle, propOverrides: SHOW }]
    }));

/**
 * Hides the off-direction route layer for a vehicle mode. Both directions come on with the mode, so
 * the direction step only has to switch one off; the sublayers are already scoped to their phase, so
 * no expression is needed. These conversions are inert for the modes that never turn them on.
 *
 * A mode with no entry route layer contributes only the exit-side conversion - there is nothing to
 * hide when the entry map has no arrows.
 */
const vehicleModeDirectionEffects = (mode: VehicleMode) => {
  const entryRoutes = mode.layers.entryRoutes;

  return [
    ...(entryRoutes
      ? [
          {
            layerId: entryRoutes,
            conversions: [{ input: Direction.EXIT, propOverrides: HIDE }]
          }
        ]
      : []),
    {
      layerId: mode.layers.exitRoutes,
      conversions: [{ input: Direction.ENTRY, propOverrides: HIDE }]
    }
  ];
};

export const FootballParkingOptions: SpecialEventOptions = [
  {
    value: FootballBuilderOptions.TRANSPORT_TYPE,
    label: 'Transportation Type',
    description:
      'To provide you with the most relevant and accurate transportation and parking information, please select your mode of transportation on game day. This will help us tailor the map and information to your needs.',
    shortDescription: 'Transportation Type',
    choices: [
      {
        value: TransportType.PERSONAL_VEHICLE,
        label: 'Personal Vehicle'
      },
      {
        value: TransportType.SHUTTLE,
        label: 'Shuttle'
      },
      {
        value: TransportType.RV,
        label: 'RV'
      },
      {
        value: TransportType.MICROMOBILITY,
        label: 'Micromobility',
        // #3962: centred on the micromobility parking and the bike dismount zones together, as production answered
        // them on 29 November 2026. At the map's own centre the parking ran off both widths' maps; here both layers
        // are in view on a desktop and a phone, for entry and exit alike, at the same zoom. The other modes keep the
        // map's centre; `layer-in-view.spec.ts` checks the pedestrian one.
        mapView: { center: [-96.34166, 30.61489], zoom: 16 }
      },
      {
        value: TransportType.PEDESTRIAN,
        label: 'Pedestrian'
      }
    ],
    effects: {
      layers: [
        // Personal Vehicle turns on no layers of its own - the Vehicle Type step that follows it does.
        // Shuttle
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_SHUTTLE_STOPS,
          conversions: [{ input: TransportType.SHUTTLE, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_SHUTTLE_ROUTES,
          conversions: [{ input: TransportType.SHUTTLE, propOverrides: SHOW }]
        },
        // RV
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_RV_GAMEDAY_PARKING,
          conversions: [{ input: TransportType.RV, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_RV_RNS_SPACES,
          conversions: [{ input: TransportType.RV, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_RV_STRIPES,
          conversions: [{ input: TransportType.RV, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_RV_STREET_GRASS_AREAS,
          conversions: [{ input: TransportType.RV, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_RV_PARKING_LOTS,
          conversions: [{ input: TransportType.RV, propOverrides: SHOW }]
        },
        // Micromobility
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_PARKING,
          conversions: [{ input: TransportType.MICROMOBILITY, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_ENTRY_ROUTES,
          conversions: [{ input: TransportType.MICROMOBILITY, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_EXIT_ROUTES,
          conversions: [{ input: TransportType.MICROMOBILITY, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_BIKE_DISMOUNT_ZONES,
          conversions: [{ input: TransportType.MICROMOBILITY, propOverrides: SHOW }]
        },
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_BIKE_VEO_GEOFENCE,
          conversions: [{ input: TransportType.MICROMOBILITY, propOverrides: SHOW }]
        },
        // Pedestrian - departure only, so no direction step.
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_PEDESTRIAN_EXIT_ROUTES,
          conversions: [{ input: TransportType.PEDESTRIAN, propOverrides: SHOW }]
        }
      ]
    }
  },
  {
    value: FootballBuilderOptions.VEHICLE_TYPE,
    label: 'Parking Option',
    description:
      'How are you paying for parking, or being dropped off, on game day? Each option has its own lots, entry and exit routes.',
    shortDescription: 'Parking Option',
    // Only drivers see this step; every other mode goes straight from the transportation type to its map.
    visibleWhen: {
      setting: FootballBuilderOptions.TRANSPORT_TYPE,
      equalsAnyOf: [TransportType.PERSONAL_VEHICLE]
    },
    choices: [
      {
        value: VehicleType.PAY_AVP,
        label: 'Pay Upon Arrival/Any Valid Texas A&M Permit'
      },
      {
        value: VehicleType.PARKMOBILE,
        label: 'ParkMobile Prepay'
      },
      {
        value: VehicleType.TWELFTH_MAN,
        label: '12th Man'
      },
      {
        value: VehicleType.PRESALE,
        label: 'Presale Season Parking'
      },
      {
        value: VehicleType.RIDESHARE,
        label: 'Rideshare'
      }
    ],
    effects: {
      layers: [
        ...VEHICLE_MODES.flatMap(vehicleModeVehicleTypeEffects),

        // Rideshare - drop-off/pick-up locations only, so no direction step.
        {
          layerId: FOOTBALL_PARKING_LAYERS.FP_RIDESHARE_LOCATIONS,
          conversions: [{ input: VehicleType.RIDESHARE, propOverrides: SHOW }]
        }
      ]
    }
  },
  {
    value: FootballBuilderOptions.DIRECTION,
    label: 'Direction',
    description:
      'Are you arriving at the game (Entry) or leaving afterward (Exit)? Choose one to see the routes tailored to your trip.',
    shortDescription: 'Direction',
    uiType: 'binary',
    // Only the modes that publish a separate arrival and departure service ask for a direction. The
    // parking-option conditions can only match while the Personal Vehicle branch is active, because a
    // condition on a hidden step's setting never matches.
    visibleWhen: [
      {
        setting: FootballBuilderOptions.TRANSPORT_TYPE,
        equalsAnyOf: [TransportType.MICROMOBILITY]
      },
      {
        setting: FootballBuilderOptions.VEHICLE_TYPE,
        equalsAnyOf: [VehicleType.PAY_AVP, VehicleType.PARKMOBILE, VehicleType.TWELFTH_MAN, VehicleType.PRESALE]
      }
    ],
    choices: [
      {
        value: Direction.ENTRY,
        label: 'Entry'
      },
      {
        value: Direction.EXIT,
        label: 'Exit'
      }
    ],
    effects: {
      layers: [
        ...VEHICLE_MODES.flatMap(vehicleModeDirectionEffects),

        {
          // Micromobility entry routes come from the entry service; hide them on the exit map.
          layerId: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_ENTRY_ROUTES,
          conversions: [{ input: Direction.EXIT, propOverrides: HIDE }]
        },
        {
          // Micromobility exit routes come from the exit service; hide them on the entry map.
          layerId: FOOTBALL_PARKING_LAYERS.FP_MICROMOBILITY_EXIT_ROUTES,
          conversions: [{ input: Direction.ENTRY, propOverrides: HIDE }]
        }
      ]
    }
  }
];

export const FootballParkingEvent: AggiemapCustomMapConfiguration = {
  configuration: FootballParkingConfiguration,
  options: FootballParkingOptions,
  sources: FootballParkingColdLayerSources,
  references: FOOTBALL_PARKING_LAYERS,
  type: 'special-event',
  discover: {
    id: FootballParkingConfiguration.id,
    name: FootballParkingConfiguration.name,
    description: 'Transportation and parking information for football game days.',
    source: 'internal',
    type: 'event',
    mapType: 'athletics',
    keywords: [
      'football',
      'gameday',
      'parking',
      'shuttles',
      'transportation',
      'bike',
      'micromobility',
      'pedestrian',
      '12th man',
      'rv',
      'rideshare',
      'parkmobile',
      'presale',
      'pay upon arrival',
      'avp'
    ]
  }
};
