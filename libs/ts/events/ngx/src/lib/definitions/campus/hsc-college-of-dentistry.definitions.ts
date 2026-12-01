import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the two HSC Dallas satellite-campus maps. `BASEMAP` is the visual vector-tile
 * basemap. `PROPERTY` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on a building would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum HSC_COLLEGE_OF_DENTISTRY_LAYERS {
  BASEMAP = 'hsc-college-of-dentistry-basemap-layer',
  PROPERTY = 'hsc-college-of-dentistry-property-layer'
}

export const HscCollegeOfDentistryLayerSources: LayerSource[] = [
  {
    type: 'vector-tile',
    id: HSC_COLLEGE_OF_DENTISTRY_LAYERS.BASEMAP,
    title: 'HSC College of Dentistry Basemap',
    url: Connections.hscDallasBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: HSC_COLLEGE_OF_DENTISTRY_LAYERS.PROPERTY,
    title: 'Property',
    url: `${Connections.hscDallasFeatureServerUrl}/4`,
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
      labelsVisible: false,
      definitionExpression: "zip = '75246'"
    }
  }
];

/**
 * The HSC College of Dentistry, from the published `Hosted/HSCD` service (#2476).
 *
 * That service holds six buildings in two places about 4 km apart, under a basemap whose extent is about
 * 60 km wide. **Only the north-western site is a map for now** - the five buildings round the College of
 * Dentistry - which is what the GIS team asked for on 27 October: the south-eastern one, Dr. M.C. Cooper
 * Dental Clinic, comes later as its own map from this same service.
 *
 * So the map is told apart from the rest of the service by what it shows of the `/4 Structures` layer: it
 * opens on its own site and searches only its own buildings, and the basemap draws the whole published
 * area underneath, which is expected.
 *
 * The split is on `zip` rather than on building numbers: the postcode is what actually distinguishes the
 * two sites, and it stays true when a building is added to either.
 *
 * The maps' display names are not settled between "Medicine" and "Dentistry" (every northwest building
 * is the College of Dentistry; the southeast one is a dental clinic).
 *
 * Its building layer, `/4 Structures` (plural, and not the index the other campuses use), has the same fields as
 * Houston Space Institute's; the postcode keeps both the overlay and the search to this site.
 */
export const HscCollegeOfDentistryTs: AggiemapCustomMapConfiguration = {
  configuration: {
    id: 'hsc-college-of-dentistry',
    name: 'HSC College of Dentistry',
    applicationName: 'Aggie Map - HSC College of Dentistry',
    shortApplicationName: 'HSC College of Dentistry',
    introductionText: 'Map of the Texas A&M University HSC College of Dentistry campus.',
    eventDates: [],
    // The middle of the five buildings round the College of Dentistry. They span about 600 m, so at 17 all five are in frame
    // with the map's sidebar open; at 16 they are a cluster of small shapes in the lower right.
    mapCenter: [-96.78215, 32.789],
    // 18 rather than 17 (#2488): 17 fits all five buildings but leaves them small in a wide view of
    // downtown Dallas, which reads as the wrong place rather than as the campus.
    zoom: 18,
    hideLayerToggle: true,
    // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
    // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
    sidebarTabs: ['features', 'settings'],
    buildingPopup: {
      layerId: HSC_COLLEGE_OF_DENTISTRY_LAYERS.PROPERTY,
      title: ['bldgname', 'bldgabbr'],
      number: 'number',
      abbreviation: 'bldgabbr',
      address: { street: 'address', city: 'city', zip: 'zip', state: 'TX' }
    },
    searchSources: [
      {
        source: 'hsc-college-of-dentistry-property',
        // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
        // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
        // accepts when it is opened.
        urlQueryParam: 'bldg',
        urlQueryParamAliases: ['abbrv'],
        name: 'Property',
        url: `${Connections.hscDallasFeatureServerUrl}/4`,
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
          },
          fixedWhere: "zip = '75246'"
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
  sources: HscCollegeOfDentistryLayerSources,
  references: HSC_COLLEGE_OF_DENTISTRY_LAYERS,
  type: 'general-map',
  discover: {
    id: 'hsc-college-of-dentistry',
    name: 'HSC College of Dentistry',
    description: 'Map of the Texas A&M University HSC College of Dentistry campus.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development (#2473): every satellite campus is live. The general map search
    // still excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/hsc-college-of-dentistry.jpg'
  }
};
