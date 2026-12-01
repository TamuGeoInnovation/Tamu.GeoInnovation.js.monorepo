import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the Houston Space Institute satellite-campus map. `BASEMAP` is the visual vector-tile
 * basemap. `PROPERTY` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on a building would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum HOUSTON_SPACE_INSTITUTE_LAYERS {
  // The map adds these in reverse, so the first draws on top: the construction over the tiles (#2532).
  CONSTRUCTION = 'houston-space-institute-construction-layer',
  BASEMAP = 'houston-space-institute-basemap-layer',
  PROPERTY = 'houston-space-institute-property-layer'
}

export const HoustonSpaceInstituteLayerSources: LayerSource[] = [
  // First, so it draws on top of the tiles. Not essential: essential layers are made at start-up in no fixed order.
  {
    type: 'feature',
    id: HOUSTON_SPACE_INSTITUTE_LAYERS.CONSTRUCTION,
    title: 'Construction',
    url: `${Connections.houstonSpaceInstituteFeatureServerUrl}/5`,
    listMode: 'hide',
    visible: true,
    native: {
      popupEnabled: false,
      labelsVisible: false,
      legendEnabled: false,
      renderer: {
        type: 'simple',
        symbol: {
          type: 'cim',
          data: {
            type: 'CIMSymbolReference',
            symbol: {
              type: 'CIMPolygonSymbol',
              symbolLayers: [
                { type: 'CIMSolidStroke', enable: true, width: 1, color: [0, 0, 0, 255] },
                {
                  type: 'CIMHatchFill',
                  enable: true,
                  rotation: 0,
                  separation: 12,
                  lineSymbol: {
                    type: 'CIMLineSymbol',
                    symbolLayers: [{ type: 'CIMSolidStroke', enable: true, width: 1.5, color: [230, 152, 0, 153] }]
                  }
                },
                {
                  type: 'CIMHatchFill',
                  enable: true,
                  rotation: 90,
                  separation: 12,
                  lineSymbol: {
                    type: 'CIMLineSymbol',
                    symbolLayers: [{ type: 'CIMSolidStroke', enable: true, width: 1.5, color: [230, 152, 0, 153] }]
                  }
                }
              ]
            }
          }
        }
      }
    }
  },
  {
    type: 'vector-tile',
    id: HOUSTON_SPACE_INSTITUTE_LAYERS.BASEMAP,
    title: 'Houston Space Institute Basemap',
    url: Connections.houstonSpaceInstituteBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true,
    hiddenStyleLayers: ['GIS.FCOR.HSI_Construction/1', 'GIS.FCOR.HSI_Construction/0']
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: HOUSTON_SPACE_INSTITUTE_LAYERS.PROPERTY,
    title: 'Property',
    url: `${Connections.houstonSpaceInstituteFeatureServerUrl}/4`,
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

export const HoustonSpaceInstituteTs: AggiemapCustomMapConfiguration = {
  configuration: {
    id: 'houston-space-institute',
    name: 'Houston Space Institute',
    applicationName: 'Aggie Map - Houston Space Institute',
    shortApplicationName: 'Houston Space Institute',
    introductionText: 'Map of the Texas A&M University Houston Space Institute campus.',
    eventDates: [],
    // Centred on the campus's one building, Texas A&M University Space Institute (B500), from its own
    // `longitude`/`latitude` fields. Layer `4` holds exactly that one feature, so the extent centre and
    // the building agree here - unlike Fort Worth Law School, where they do not.
    mapCenter: [-95.100068, 29.556426],
    // 17 rather than 18: the building is 244 m across, so at 18 it fills the view and the map opens on
    // a featureless rectangle. At 17 the whole campus parcel is in frame, with its parking and Cow
    // Bayou - looked at, not calculated.
    zoom: 17,
    hideLayerToggle: true,
    // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
    // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
    sidebarTabs: ['features', 'settings'],
    buildingPopup: {
      layerId: HOUSTON_SPACE_INSTITUTE_LAYERS.PROPERTY,
      title: ['bldgname', 'bldgabbr'],
      number: 'number',
      abbreviation: 'bldgabbr',
      address: { street: 'address', city: 'city', zip: 'zip', state: 'TX' }
    },
    /**
     * Property search source for the Houston Space Institute campus, backed by the `FeatureServer` companion to the
     * vector-tile basemap (layer `4`, "GIS.FCOR.HSI_Structure").
     *
     * The companion publishes six base-data layers rather than one property layer, and none of them is named
     * "Buildings". `/4` is the one to use: its 18 fields are identical to Fort Worth Law School's building
     * layer - `bldgname`, `bldgabbr`, `number`, `address`, `city`, `zip` and the rest - which is what settles
     * it rather than the name. The other five are streets, walls, sidewalk, parking lots and construction;
     * the vector tile basemap already draws them, so the map does not request them.
     */
    searchSources: [
      {
        source: 'houston-space-institute-property',
        // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
        // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
        // accepts when it is opened.
        urlQueryParam: 'bldg',
        urlQueryParamAliases: ['abbrv'],
        name: 'Property',
        url: `${Connections.houstonSpaceInstituteFeatureServerUrl}/4`,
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
  sources: HoustonSpaceInstituteLayerSources,
  references: HOUSTON_SPACE_INSTITUTE_LAYERS,
  type: 'general-map',
  discover: {
    id: 'houston-space-institute',
    name: 'Houston Space Institute',
    description: 'Map of the Texas A&M University Houston Space Institute campus.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development (#2473): every satellite campus is live. The general map search
    // still excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/houston-space-institute.jpg'
  }
};
