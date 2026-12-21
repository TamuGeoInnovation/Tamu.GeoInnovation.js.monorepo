import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the Global Engagement, Mexico City satellite-campus map. `BASEMAP` is the visual vector-tile
 * basemap. `BUILDINGS` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on the building would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum MEXICO_CITY_LAYERS {
  BASEMAP = 'mexico-city-basemap-layer',
  BUILDINGS = 'mexico-city-buildings-layer'
}

export const MexicoCityLayerSources: LayerSource[] = [
  {
    type: 'vector-tile',
    id: MEXICO_CITY_LAYERS.BASEMAP,
    title: 'Mexico City Basemap',
    url: Connections.mexicoCityBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: MEXICO_CITY_LAYERS.BUILDINGS,
    title: 'Buildings',
    url: `${Connections.mexicoCityFeatureServerUrl}/0`,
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

export const MexicoCityTs: AggiemapCustomMapConfiguration = {
  configuration: {
    id: 'mexico-city',
    name: 'Global Engagement, Mexico City',
    applicationName: 'Aggie Map - Global Engagement, Mexico City',
    shortApplicationName: 'Mexico City',
    introductionText: 'Map of the Texas A&M University Global Engagement center in Mexico City.',
    eventDates: [],
    // Centred on the one building, from its own `longitude`/`latitude` fields (`Hosted/MXC/FeatureServer/0`, read
    // 21 December 2026). It is about 18 by 24 m, so 19, as DC / Bush School's one building is (#4220).
    mapCenter: [-99.148602, 19.341132],
    zoom: 19,
    hideLayerToggle: true,
    // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
    // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
    sidebarTabs: ['features', 'settings'],
    buildingPopup: {
      layerId: MEXICO_CITY_LAYERS.BUILDINGS,
      // The same fields as every other campus. On 21 December 2026 the layer's one record had `address`, `city` and
      // `zip` and left `bldgname`, `bldgabbr` and `number` empty, so the popup has an address and no name until the GIS
      // team fill them. That is a data fault, reported rather than worked around (CLAUDE.md, #4225).
      title: ['bldgname', 'bldgabbr'],
      number: 'number',
      abbreviation: 'bldgabbr',
      // No layer carries a state or country, so it is the value itself.
      address: { street: 'address', city: 'city', zip: 'zip', state: 'Mexico' }
    },
    /**
     * Building search source for Mexico City, backed by the `FeatureServer` companion to the vector-tile basemap
     * (layer `0`, "Buildings"), with the same fields as the other campuses.
     */
    searchSources: [
      {
        source: 'mexico-city-building',
        // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
        // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
        // accepts when it is opened.
        urlQueryParam: 'bldg',
        urlQueryParamAliases: ['abbrv'],
        name: 'Building',
        url: `${Connections.mexicoCityFeatureServerUrl}/0`,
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
  sources: MexicoCityLayerSources,
  references: MEXICO_CITY_LAYERS,
  type: 'general-map',
  discover: {
    id: 'mexico-city',
    name: 'Global Engagement, Mexico City',
    description: 'Map of the Texas A&M University Global Engagement center in Mexico City.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development, as every satellite campus is (#2473). The general map search still
    // excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/mexico-city.jpg'
  }
};
