import { FeatureLayerSourceProperties, LayerLegendOverride, LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import { EventPopups } from '../modules/popups/popups';
import { toSvgDataUri } from './common.definitions';

// Flat display map (no builder/sessions). The published service is four feature layers, drawn
// points-on-top: Points of Interest (0), Routes (1), Road Closures (2), Parking (3).
export enum GAMES_OF_TEXAS_LAYERS {
  POINTS_OF_INTEREST = 'games-of-texas-points-of-interest',
  ROUTES = 'games-of-texas-routes',
  ROAD_CLOSURES = 'games-of-texas-road-closures',
  PARKING = 'games-of-texas-parking'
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
// The markdown popup, declared here rather than built by a shared helper (#4073): the component itself is
// shared - one file in ../modules/popups - and this map points at it. What the map now states is that it
// uses that popup and which fields fill it, so a definition UI can offer the choice (#4067).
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

const gamesOfTexasUrl = Connections.gamesOfTexasUrl;

// Routes are directional. Render each type as an arrow-tipped line so the direction of travel reads
// on the map. Colors match the publishedgreen = preferred route.
const routesNative: NonNullable<FeatureLayerSourceProperties['native']> = {
  outFields: ['*']
};

// Order matters: later entries draw on top. Parking (polygons) sit at the bottom, Road Closures and
// Routes above them, Points of Interest on top.
export const GamesOfTexasColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: GAMES_OF_TEXAS_LAYERS.PARKING,
    title: 'Parking',
    url: `${gamesOfTexasUrl}/3`,
    visible: true,
    listMode: 'show',
    ...{
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: { name: { field: 'name' }, description: { field: 'description' } }
    },
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: GAMES_OF_TEXAS_LAYERS.ROAD_CLOSURES,
    title: 'Road Closures',
    url: `${gamesOfTexasUrl}/2`,
    visible: true,
    listMode: 'show',
    ...{
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: { name: { field: 'name' }, description: { field: 'description' } }
    },
    // A red hatch, which ArcGIS draws no legend swatch for.
    legend: RED_HATCH_LEGEND,
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: GAMES_OF_TEXAS_LAYERS.ROUTES,
    title: 'Routes',
    url: `${gamesOfTexasUrl}/1`,
    visible: true,
    listMode: 'show',
    ...{
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: { name: { field: 'name' }, description: { field: 'description' } }
    },
    native: routesNative
  },
  {
    type: 'feature',
    id: GAMES_OF_TEXAS_LAYERS.POINTS_OF_INTEREST,
    title: 'Points of Interest',
    url: `${gamesOfTexasUrl}/0`,
    visible: true,
    listMode: 'show',
    ...{
      popupComponent: EventPopups.MarkdownPopupComponent,
      popupData: { name: { field: 'edited' }, description: { field: 'description' } }
    },
    // The published picture-marker icons are pin-shaped (~0.8 ratio) but the renderer forces them
    // into a 25x25 square, which stretches them. Re-render the legend swatches at a matching 0.8
    // ratio (24x30) to remove the distortion.
    legend: {
      mode: 'renderer-symbol',
      preserveAspectRatio: true,
      fit: 'contain',
      width: 24,
      height: 30
    },
    native: {
      outFields: ['*']
    }
  }
];

export const GamesOfTexasConfiguration: EventConfiguration = {
  id: 'games-of-texas',
  name: 'Games of Texas',
  applicationName: 'Games of Texas Parking & Transportation Map',
  shortApplicationName: 'Games of Texas Map',
  introductionText: 'Parking, routes, and points of interest for the Games of Texas.',
  eventDates: ['2026-07-30', '2026-08-02'],
  mapCenter: [-96.34464, 30.60475],
  zoom: 15,
  basemap: 'campus-light',
  legendAllowVisibilityToggle: true
};

export const GamesOfTexasOptions: SpecialEventOptions = [];

// Draw order is driven by the order of keys here (first key = topmost). Points of Interest on top,
// Parking at the bottom - matching the published map.
const GamesOfTexasLayerReferences: Record<string, string> = {
  POINTS_OF_INTEREST: GAMES_OF_TEXAS_LAYERS.POINTS_OF_INTEREST,
  ROUTES: GAMES_OF_TEXAS_LAYERS.ROUTES,
  ROAD_CLOSURES: GAMES_OF_TEXAS_LAYERS.ROAD_CLOSURES,
  PARKING: GAMES_OF_TEXAS_LAYERS.PARKING
};

export const GamesOfTexasTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: GamesOfTexasConfiguration,
  options: GamesOfTexasOptions,
  sources: GamesOfTexasColdLayerSources,
  references: GamesOfTexasLayerReferences,
  discover: {
    id: GamesOfTexasConfiguration.id,
    name: GamesOfTexasConfiguration.name,
    description: 'Parking, routes, and points of interest for the Games of Texas.',
    source: 'internal',
    type: 'event',
    mapType: 'campus',
    columnKey: 'summer',
    keywords: ['games of texas', 'parking', 'transportation', 'routes', 'event']
  }
};
