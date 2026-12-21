import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the Soltis Center, Costa Rica satellite-campus map. `BASEMAP` is the visual vector-tile
 * basemap. `BUILDINGS` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on a building would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum SOLTIS_CENTER_LAYERS {
  BASEMAP = 'soltis-center-basemap-layer',
  BUILDINGS = 'soltis-center-buildings-layer'
}

export const SoltisCenterLayerSources: LayerSource[] = [
  {
    type: 'vector-tile',
    id: SOLTIS_CENTER_LAYERS.BASEMAP,
    title: 'Soltis Center Basemap',
    url: Connections.soltisCenterBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: SOLTIS_CENTER_LAYERS.BUILDINGS,
    title: 'Buildings',
    url: `${Connections.soltisCenterFeatureServerUrl}/0`,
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

export const SoltisCenterTs: AggiemapCustomMapConfiguration = {
  configuration: {
    id: 'soltis-center',
    name: 'Soltis Center, Costa Rica',
    applicationName: 'Aggie Map - Soltis Center, Costa Rica',
    shortApplicationName: 'Soltis Center',
    introductionText: 'Map of the Texas A&M University Soltis Center for Research and Education in San Ramón, Costa Rica.',
    eventDates: [],
    // The centre of the building layer's own extent (`Hosted/CORI/FeatureServer/0`, read 21 December 2026). Its eleven
    // buildings span about 180 by 60 m, so 18 shows them all with the forest round them (#4220).
    mapCenter: [-84.61778, 10.383321],
    zoom: 18,
    hideLayerToggle: true,
    // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
    // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
    sidebarTabs: ['features', 'settings'],
    buildingPopup: {
      layerId: SOLTIS_CENTER_LAYERS.BUILDINGS,
      title: ['bldgname', 'bldgabbr'],
      number: 'number',
      abbreviation: 'bldgabbr',
      // No layer carries a state or country, so it is the value itself. `address` here holds the province.
      address: { street: 'address', city: 'city', zip: 'zip', state: 'Costa Rica' }
    },
    /**
     * Building search source for the Soltis Center, backed by the `FeatureServer` companion to the vector-tile
     * basemap (layer `0`, "Buildings").
     *
     * Its fields were read from the service on 21 December 2026: `bldgname` is filled on all eleven records, and
     * `number` and `bldgabbr` only on the two research buildings (CR01, CR02). The eight cabins and the pavilion have
     * a name and nothing else to search by (#4220).
     */
    searchSources: [
      {
        source: 'soltis-center-building',
        // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
        // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
        // accepts when it is opened.
        urlQueryParam: 'bldg',
        urlQueryParamAliases: ['abbrv'],
        name: 'Building',
        url: `${Connections.soltisCenterFeatureServerUrl}/0`,
        queryParams: {
          f: 'json',
          resultRecordCount: 5,
          outFields: '*',
          outSR: 4326,
          returnGeometry: true,
          spatialRel: 'esriSpatialRelIntersects',
          where: {
            keys: ['bldgname', 'bldgabbr', 'number'],
            operators: ['LIKE', 'LIKE', 'LIKE'],
            wildcards: ['includes', 'includes', 'includes'],
            transformations: ['UPPER', 'UPPER', 'UPPER']
          },
          scoringWhere: {
            keys: ['bldgname', 'bldgabbr'],
            operators: ['LIKE', 'LIKE'],
            wildcards: ['startsWith', 'startsWith'],
            transformations: ['UPPER', 'UPPER']
          }
        },
        scoringKeys: ['attributes.bldgabbr', 'attributes.number', 'attributes.bldgname'],
        featuresLocation: 'features',
        displayTemplate: '{attributes.bldgname} ({attributes.number})',
        popupComponent: EventPopups.CampusBuildingPopupComponent,
        searchActive: true
      }
    ]
  },
  options: [],
  sources: SoltisCenterLayerSources,
  references: SOLTIS_CENTER_LAYERS,
  type: 'general-map',
  discover: {
    id: 'soltis-center',
    name: 'Soltis Center, Costa Rica',
    description: 'Map of the Texas A&M University Soltis Center for Research and Education in Costa Rica.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development, as every satellite campus is (#2473). The general map search still
    // excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/soltis-center.jpg'
  }
};
