import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration, EventConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the McAllen satellite-campus map. `BASEMAP` is the visual vector-tile basemap.
 * `BUILDINGS` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the companion
 * `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without this
 * overlay clicking on a building would not show a popup (search-selected results still work since
 * those bypass `hitTest()` entirely).
 */
export enum MCALLEN_LAYERS {
  BASEMAP = 'mcallen-basemap-layer',
  BUILDINGS = 'mcallen-buildings-layer'
}

export const McAllenLayerSources: LayerSource[] = [
  {
    type: 'vector-tile',
    id: MCALLEN_LAYERS.BASEMAP,
    title: 'McAllen Basemap',
    url: Connections.mcallenBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: MCALLEN_LAYERS.BUILDINGS,
    title: 'Buildings',
    url: `${Connections.mcallenFeatureServerUrl}/2`,
    popupComponent: EventPopups.CampusBuildingPopupComponent,
    listMode: 'hide',
    visible: true,
    essential: true,
    native: {
      outFields: ['*'],
      minScale: 100000,
      maxScale: 0,
      elevationInfo: { mode: 'relative-to-ground', offset: 1 },
      popupEnabled: false,
      legendEnabled: false,
      labelsVisible: false
    }
  }
];

export const McAllenConfiguration: EventConfiguration = {
  id: 'mcallen',
  name: 'McAllen',
  applicationName: 'McAllen Campus',
  shortApplicationName: 'McAllen',
  introductionText: 'Map of the Texas A&M Higher Education Center at McAllen campus.',
  eventDates: [],
  // Center/zoom derived from the campus building layer's full extent (HigherEd FeatureServer, layer 2).
  mapCenter: [-98.263057, 26.344692],
  zoom: 18,
  hideLayerToggle: true,
  // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
  // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
  sidebarTabs: ['features', 'settings'],
  // The McAllen layer has no address fields.
  buildingPopup: {
    layerId: MCALLEN_LAYERS.BUILDINGS,
    title: ['name', 'abbrev'],
    number: 'number',
    abbreviation: 'abbrev'
  },
  /**
   * Building search source for the McAllen Higher Ed campus, backed by the `FeatureServer` companion
   * to the vector-tile basemap (same base path, layer `2`, "McAllen Higher Ed Structures").
   */
  searchSources: [
    {
      source: 'mcallen-building',
      // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
      // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
      // accepts when it is opened.
      urlQueryParam: 'bldg',
      urlQueryParamAliases: ['abbrv'],
      name: 'Building',
      url: `${Connections.mcallenFeatureServerUrl}/2`,
      queryParams: {
        f: 'json',
        resultRecordCount: 5,
        outFields: '*',
        outSR: 4326,
        returnGeometry: true,
        spatialRel: 'esriSpatialRelIntersects',
        where: {
          keys: ['name', 'abbrev', 'number'],
          operators: ['LIKE', 'LIKE', 'LIKE'],
          wildcards: ['includes', 'includes', 'includes'],
          transformations: ['UPPER', 'UPPER', 'UPPER']
        },
        scoringWhere: {
          keys: ['name', 'abbrev'],
          operators: ['LIKE', 'LIKE'],
          wildcards: ['startsWith', 'startsWith'],
          transformations: ['UPPER', 'UPPER']
        }
      },
      scoringKeys: ['attributes.abbrev', 'attributes.number', 'attributes.name'],
      featuresLocation: 'features',
      displayTemplate: '{attributes.name} ({attributes.number})',
      popupComponent: EventPopups.CampusBuildingPopupComponent,
      searchActive: true
    }
  ]
  // TODO: set `brandingIconUrl` to an official Texas A&M Higher Education Center at McAllen logo
  // once one is sourced. Until then, the sidebar falls back to the default TAMU branding block.
};

export const McAllenTs: AggiemapCustomMapConfiguration = {
  configuration: McAllenConfiguration,
  options: [],
  sources: McAllenLayerSources,
  references: MCALLEN_LAYERS,
  type: 'general-map',
  discover: {
    id: 'mcallen',
    name: 'McAllen',
    description: 'Map of the Texas A&M University at McAllen campus.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development (#2473): every satellite campus is live. The general map search
    // still excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/mcallen.jpg'
  }
};
