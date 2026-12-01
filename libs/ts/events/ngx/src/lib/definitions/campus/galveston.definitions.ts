import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration, EventConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the Galveston satellite-campus map. `BASEMAP` is the visual vector-tile
 * basemap. `BUILDINGS` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on a building would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum GALVESTON_LAYERS {
  BASEMAP = 'galveston-basemap-layer',
  BUILDINGS = 'galveston-buildings-layer'
}

export const GalvestonLayerSources: LayerSource[] = [
  {
    type: 'vector-tile',
    id: GALVESTON_LAYERS.BASEMAP,
    title: 'Galveston Basemap',
    url: Connections.galvestonBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: GALVESTON_LAYERS.BUILDINGS,
    title: 'Buildings',
    url: `${Connections.galvestonFeatureServerUrl}/0`,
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

export const GalvestonConfiguration: EventConfiguration = {
  id: 'galveston',
  name: 'Galveston',
  applicationName: 'Galveston Campus',
  shortApplicationName: 'Galveston',
  introductionText: 'Map of the Texas A&M University at Galveston campus.',
  eventDates: [],
  // Center/zoom derived from the campus building layer's full extent (GalvBase FeatureServer).
  mapCenter: [-94.818414, 29.316658],
  zoom: 16,
  hideLayerToggle: true,
  // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
  // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
  sidebarTabs: ['features', 'settings'],
  buildingPopup: {
    layerId: GALVESTON_LAYERS.BUILDINGS,
    title: ['name', 'bldgname', 'bldgabbrev', 'abbrev'],
    number: 'number',
    abbreviation: 'bldgabbrev',
    address: { street: 'address', city: 'city', zip: 'zip', state: 'TX' }
  },
  /**
   * Building search source for the Galveston campus, backed by the `FeatureServer` companion to the
   * vector-tile basemap (same base path, layer `0`, "University Structures").
   */
  searchSources: [
    {
      source: 'galveston-building',
      // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
      // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
      // accepts when it is opened.
      urlQueryParam: 'bldg',
      urlQueryParamAliases: ['abbrv'],
      name: 'Building',
      url: `${Connections.galvestonFeatureServerUrl}/0`,
      queryParams: {
        f: 'json',
        resultRecordCount: 5,
        outFields: '*',
        outSR: 4326,
        returnGeometry: true,
        spatialRel: 'esriSpatialRelIntersects',
        where: {
          keys: ['bldgname', 'bldgabbrev', 'number'],
          operators: ['LIKE', 'LIKE', 'LIKE'],
          wildcards: ['includes', 'includes', 'includes'],
          transformations: ['UPPER', 'UPPER', 'UPPER']
        },
        scoringWhere: {
          keys: ['bldgname', 'bldgabbrev'],
          operators: ['LIKE', 'LIKE'],
          wildcards: ['startsWith', 'startsWith'],
          transformations: ['UPPER', 'UPPER']
        }
      },
      scoringKeys: ['attributes.bldgabbrev', 'attributes.number', 'attributes.bldgname'],
      featuresLocation: 'features',
      displayTemplate: '{attributes.bldgname} ({attributes.number})',
      popupComponent: EventPopups.CampusBuildingPopupComponent,
      searchActive: true
    }
  ]
  // TODO: set `brandingIconUrl` to an official Texas A&M University at Galveston logo once one is
  // sourced. Until then, the sidebar falls back to the default TAMU branding block.
};

export const GalvestonTs: AggiemapCustomMapConfiguration = {
  configuration: GalvestonConfiguration,
  options: [],
  sources: GalvestonLayerSources,
  references: GALVESTON_LAYERS,
  type: 'general-map',
  discover: {
    id: 'galveston',
    name: 'Galveston',
    description: 'Map of the Texas A&M University at Galveston campus.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development (#2473): every satellite campus is live. The general map search
    // still excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/galveston.jpg'
  }
};
