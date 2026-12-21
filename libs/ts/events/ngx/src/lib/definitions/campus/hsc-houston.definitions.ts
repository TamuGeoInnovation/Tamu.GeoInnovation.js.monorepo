import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the HSC Houston satellite-campus map. `BASEMAP` is the visual vector-tile
 * basemap. `PROPERTY` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on a building would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum HSC_HOUSTON_LAYERS {
  BASEMAP = 'hsc-houston-basemap-layer',
  PROPERTY = 'hsc-houston-property-layer'
}

export const HscHoustonLayerSources: LayerSource[] = [
  {
    type: 'vector-tile',
    id: HSC_HOUSTON_LAYERS.BASEMAP,
    title: 'HSC Houston Basemap',
    url: Connections.hscHoustonBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: HSC_HOUSTON_LAYERS.PROPERTY,
    title: 'Property',
    url: `${Connections.hscHoustonFeatureServerUrl}/2`,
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

export const HscHoustonTs: AggiemapCustomMapConfiguration = {
  configuration: {
    id: 'hsc-houston',
    name: 'HSC Houston',
    applicationName: 'Aggie Map - HSC Houston',
    shortApplicationName: 'HSC Houston',
    introductionText: 'Map of the Texas A&M University Health Science Center Houston campus in the Texas Medical Center.',
    eventDates: [],
    // The centre of the building layer's own extent (`Hosted/HSCH/FeatureServer/2`, read 21 December 2026). Its five
    // buildings span about 0.9 by 1 km of the Texas Medical Center, from the Alkek building in the west to the Life
    // Tower and the Horizon Garage on Main Street, so 16 shows all of them (#4220).
    mapCenter: [-95.403669, 29.708428],
    zoom: 16,
    hideLayerToggle: true,
    // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
    // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
    sidebarTabs: ['features', 'settings'],
    buildingPopup: {
      layerId: HSC_HOUSTON_LAYERS.PROPERTY,
      title: ['bldgname', 'bldgabbr'],
      number: 'number',
      abbreviation: 'bldgabbr',
      address: { street: 'address', city: 'city', zip: 'zip', state: 'TX' }
    },
    /**
     * Property search source for the HSC Houston campus, backed by the `FeatureServer` companion to the vector-tile
     * basemap (layer `2`, "Structure").
     *
     * Layer `2`, not `0`: this service publishes seven layers (`0` Fence, `1` Tree, `2` Structure, `3` Walls,
     * `4` ParkingLots, `5` Sidewalk, `6` Parcels), and the buildings are `Structure`. Its fields were read from the
     * service on 21 December 2026, not assumed from another campus: `bldgname`, `bldgabbr`, `number`, `address`,
     * `city` and `zip` are each filled on all five records (#4220).
     */
    searchSources: [
      {
        source: 'hsc-houston-property',
        // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
        // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
        // accepts when it is opened.
        urlQueryParam: 'bldg',
        urlQueryParamAliases: ['abbrv'],
        name: 'Property',
        url: `${Connections.hscHoustonFeatureServerUrl}/2`,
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
  sources: HscHoustonLayerSources,
  references: HSC_HOUSTON_LAYERS,
  type: 'general-map',
  discover: {
    id: 'hsc-houston',
    name: 'HSC Houston',
    description: 'Map of the Texas A&M University Health Science Center Houston campus.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development, as every satellite campus is (#2473). The general map search still
    // excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/hsc-houston.jpg'
  }
};
