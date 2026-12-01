import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the Fort Worth Law School satellite-campus map. `BASEMAP` is the visual vector-tile
 * basemap. `PROPERTY` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on a building would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum FORT_WORTH_LAW_LAYERS {
  // The map adds these in reverse, so the first draws on top: the construction over the tiles (#2532).
  CONSTRUCTION = 'fort-worth-law-construction-layer',
  BASEMAP = 'fort-worth-law-basemap-layer',
  PROPERTY = 'fort-worth-law-property-layer'
}

export const FortWorthLawLayerSources: LayerSource[] = [
  // First, so it draws on top of the tiles. Not essential: essential layers are made at start-up in no fixed order.
  {
    type: 'feature',
    id: FORT_WORTH_LAW_LAYERS.CONSTRUCTION,
    title: 'Construction',
    url: `${Connections.fortWorthLawFeatureServerUrl}/1`,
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
    id: FORT_WORTH_LAW_LAYERS.BASEMAP,
    title: 'Fort Worth Law School Basemap',
    url: Connections.fortWorthLawBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true,
    hiddenStyleLayers: ['Construction/1', 'Construction/0']
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: FORT_WORTH_LAW_LAYERS.PROPERTY,
    title: 'Property',
    url: `${Connections.fortWorthLawFeatureServerUrl}/0`,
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

export const FortWorthLawTs: AggiemapCustomMapConfiguration = {
  configuration: {
    id: 'fort-worth-law',
    name: 'Fort Worth Law School',
    applicationName: 'Aggie Map - Fort Worth Law School',
    shortApplicationName: 'Fort Worth Law School',
    introductionText: 'Map of the Texas A&M University School of Law campus in Fort Worth.',
    eventDates: [],
    // Centred on the three TAMU buildings - the Law School (LAWS), the Law & Education building (FWLE)
    // and Research & Innovation A (RIB-A) - which sit together around 3800-3901 on the east side.
    // Deliberately NOT the layer's published extent centre, which is about a kilometre north-west of
    // them: the layer's fourth feature is "Tarrant County" (DS04) at -97.3353, 32.7551, and it stretches
    // the extent across 1310 m. A map opened on that centre shows downtown Fort Worth with the campus at
    // the edge of the frame.
    mapCenter: [-97.324918, 32.748586],
    zoom: 17,
    hideLayerToggle: true,
    // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
    // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
    sidebarTabs: ['features', 'settings'],
    buildingPopup: {
      layerId: FORT_WORTH_LAW_LAYERS.PROPERTY,
      title: ['bldgname', 'bldgabbr'],
      number: 'number',
      abbreviation: 'bldgabbr',
      address: { street: 'address', city: 'city', zip: 'zip', state: 'TX' }
    },
    /**
     * Property search source for the Fort Worth Law School campus, backed by the `FeatureServer` companion to the
     * vector-tile basemap (layer `0`, "Law School Buildings").
     *
     * The layer carries the same building fields as the other satellite campuses - `bldgname`, `bldgabbr`,
     * `number`, `address`, `city`, `zip` - so the search and popup are declared the same way they are there.
     */
    searchSources: [
      {
        source: 'fort-worth-law-property',
        // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
        // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
        // accepts when it is opened.
        urlQueryParam: 'bldg',
        urlQueryParamAliases: ['abbrv'],
        name: 'Property',
        url: `${Connections.fortWorthLawFeatureServerUrl}/0`,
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
  sources: FortWorthLawLayerSources,
  references: FORT_WORTH_LAW_LAYERS,
  type: 'general-map',
  discover: {
    id: 'fort-worth-law',
    name: 'Fort Worth Law School',
    description: 'Map of the Texas A&M University School of Law campus in Fort Worth.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development (#2473): every satellite campus is live. The general map search
    // still excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/fort-worth-law.jpg'
  }
};
