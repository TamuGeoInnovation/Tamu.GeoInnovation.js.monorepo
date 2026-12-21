import { FeatureLayerSourceProperties, LayerLegendOverride, LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';
import { toSvgDataUri } from './common.definitions';

export enum BEEF_CATTLE_LAYERS {
  ZONES = 'beef-cattle-zones',
  NO_PARKING_ZONES = 'beef-cattle-no-parking-zones',
  ROUTES = 'beef-cattle-routes',
  ALERT = 'beef-cattle-alert'
}

/**
 * The legend swatch for this layer's red backward-diagonal hatch fill (`esriSFSBackwardDiagonal`, #e60000),
 * which ArcGIS emits no legend swatch for. The on-map fill stays the service's.
 *
 * Declared here rather than shared (#4073): a map's definition states its own values. It was shared by this
 * map, Fire School's and Games of Texas' road closures (#2601) - and before that each carried its own copy,
 * one of which had drifted to a heavier stroke, which is the risk the sharing was meant to remove. Keep the
 * three in step by hand, or #4067's definition UI will.
 */
const RED_HATCH_LEGEND: LayerLegendOverride = {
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

const beefCattleUrl = Connections.beefCattleUrl;

// Routes are directional, so each is rendered with an arrowhead at the end of the line to show the
// direction of travel. The published service distinguishes two route destinations on the `edited`
// field - keep both colors (green = routes to the Outside Exhibits, blue = routes to the
// Loading/Unloading Zones). The symbol field is an AutoCastSymbols intersection, so the whole native
// object is cast rather than the individual symbols.
const routesNative = {
  outFields: ['*']
} as unknown as NonNullable<FeatureLayerSourceProperties['native']>;

// The published Alert symbol is a 32x40 (0.8 ratio) pin forced into a 25x25 square, which stretches
// it. Re-render the picture marker at a matching 0.8 ratio (24x30), pulling the image from the
// service's image endpoint by hash. Overriding the on-map renderer is required to de-stretch the
// symbol on the map, or a `legend` override alone only resizes the legend swatch.
const alertNative = {
  outFields: ['*']
} as unknown as NonNullable<FeatureLayerSourceProperties['native']>;

export const BeefCattleColdLayerSources: LayerSource[] = [
  // NOTE: this array's order does not determine z-order - map draw order is driven by the order of
  // `BeefCattleLayerReferences` below (see the comment there).
  {
    type: 'feature',
    id: BEEF_CATTLE_LAYERS.ZONES,
    title: 'Zones',
    url: `${beefCattleUrl}/2`,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: { field: 'Type' },
      description: { field: 'description' }
    },
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: BEEF_CATTLE_LAYERS.NO_PARKING_ZONES,
    title: 'No Parking Zones',
    url: `${beefCattleUrl}/3`,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'No Parking',
      description: { field: 'description' }
    },
    // A red hatch, which ArcGIS draws no legend swatch for.
    legend: RED_HATCH_LEGEND,
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: BEEF_CATTLE_LAYERS.ROUTES,
    title: 'Routes',
    url: `${beefCattleUrl}/1`,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: { field: 'name' },
      description: { field: 'description' }
    },
    native: routesNative
  },
  {
    type: 'feature',
    id: BEEF_CATTLE_LAYERS.ALERT,
    title: 'Alert',
    url: `${beefCattleUrl}/0`,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'Alert',
      description: { field: 'description' }
    },
    legend: {
      mode: 'renderer-symbol',
      preserveAspectRatio: true,
      fit: 'contain',
      width: 24,
      height: 30
    },
    native: alertNative
  }
];

export const BeefCattleConfiguration: EventConfiguration = {
  id: 'beef-cattle-vendor',
  name: 'Beef Cattle Vendor Load In',
  applicationName: 'Beef Cattle Vendor Load In Map',
  shortApplicationName: 'Beef Cattle Vendor Load In',
  introductionText: 'Routes, loading/unloading zones, and parking restrictions for the Beef Cattle Vendor Load In.',
  eventDates: ['2026-08-02', '2026-08-05'],
  mapCenter: [-96.34092, 30.61332],
  zoom: 16,
  basemap: 'campus-light',
  legendAllowVisibilityToggle: true
};

export const BeefCattleOptions: SpecialEventOptions = [];

// The order of this reference map drives the map draw order (NOT the order of the sources array
// above): EventService reverses this list and adds each layer with `map.add()`, so the FIRST entry
// here is added last and ends up on TOP. Alert sits above everything, Routes just below it, then the
// polygon layers beneath both.
const BeefCattleLayerReferences: Record<string, string> = {
  ALERT: BEEF_CATTLE_LAYERS.ALERT,
  ROUTES: BEEF_CATTLE_LAYERS.ROUTES,
  NO_PARKING_ZONES: BEEF_CATTLE_LAYERS.NO_PARKING_ZONES,
  ZONES: BEEF_CATTLE_LAYERS.ZONES
};

export const BeefCattleTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: BeefCattleConfiguration,
  options: BeefCattleOptions,
  sources: BeefCattleColdLayerSources,
  references: BeefCattleLayerReferences,
  discover: {
    id: BeefCattleConfiguration.id,
    name: BeefCattleConfiguration.name,
    description: 'Routes, loading/unloading zones, and parking restrictions for the Beef Cattle Vendor Load In.',
    source: 'internal',
    type: 'event',
    mapType: 'campus',
    columnKey: 'summer',
    keywords: ['beef cattle', 'beef cattle vendor', 'vendor load in', 'vendor', 'loading', 'unloading', 'routes']
  }
};
