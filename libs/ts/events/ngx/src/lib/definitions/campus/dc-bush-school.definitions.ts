import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { LayerSource } from '@tamu-gisc/common/types';

import { AggiemapCustomMapConfiguration, EventConfiguration } from '../../interfaces/special-event.interface';
import { EventPopups } from '../../modules/popups/popups';

/**
 * Layer ids used by the DC/Bush School satellite-campus map. `BASEMAP` is the visual vector-tile
 * basemap. `PROPERTY` is a near-invisible, click-queryable `FeatureLayer` overlay backed by the
 * companion `FeatureServer` -- vector-tile layers aren't queryable via `view.hitTest()`, so without
 * this overlay clicking on the property would not show a popup (search-selected results still work
 * since those bypass `hitTest()` entirely).
 */
export enum DC_BUSH_SCHOOL_LAYERS {
  BASEMAP = 'dc-bush-school-basemap-layer',
  PROPERTY = 'dc-bush-school-property-layer'
}

export const DCBushSchoolLayerSources: LayerSource[] = [
  {
    type: 'vector-tile',
    id: DC_BUSH_SCHOOL_LAYERS.BASEMAP,
    title: 'DC / Bush School Basemap',
    url: Connections.dcBushSchoolBasemapUrl,
    listMode: 'hide',
    visible: true,
    essential: true
  },
  // For clicking, not for seeing: a near-invisible fill, no legend entry, and no labels, since the basemap already labels
  // the buildings and the service's own labelling is not ours to show (#1283).
  {
    type: 'feature',
    id: DC_BUSH_SCHOOL_LAYERS.PROPERTY,
    title: 'Property',
    url: `${Connections.dcBushSchoolFeatureServerUrl}/0`,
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

export const DCBushSchoolConfiguration: EventConfiguration = {
  id: 'dc-bush-school',
  name: 'DC / Bush School',
  applicationName: 'Washington DC Campus',
  shortApplicationName: 'DC / Bush School',
  introductionText: 'Map of the Texas A&M Bush School of Government & Public Service campus in Washington, D.C.',
  eventDates: [],
  // Center/zoom derived from the campus property layer's full extent (DCBush FeatureServer).
  mapCenter: [-77.037605, 38.903422],
  zoom: 19,
  hideLayerToggle: true,
  // The gear too (#1250): with no Settings tab a campus map's basemap could not be changed. Its gallery offers only
  // the world basemaps, since College Station's draw nothing here (`BASEMAP_GALLERY_OPTIONS`).
  sidebarTabs: ['features', 'settings'],
  buildingPopup: {
    layerId: DC_BUSH_SCHOOL_LAYERS.PROPERTY,
    title: ['bldgname', 'bldgabbr'],
    number: 'number',
    abbreviation: 'bldgabbr',
    address: { street: 'address', city: 'city', zip: 'zip', state: 'DC' }
  },
  /**
   * Property search source for the DC / Bush School campus, backed by the `FeatureServer` companion
   * to the vector-tile basemap (same base path, layer `0`, "Bush-DC Buildings"). Since the services
   * were republished as `Hosted/DCBush` (#1110) the layer carries the same building fields as
   * Galveston/McAllen, except that the abbreviation field is `bldgabbr`, not `bldgabbrev`.
   */
  // The DC layer has no `name` field, and its abbreviation field is `bldgabbr`.
  searchSources: [
    {
      source: 'dc-bush-school-property',
      // `?bldg=1234`, and `?abbrv=XYZ` for a building with no number (#1481). The popup's copy link reads these same two
      // names, so one declaration decides what a shared link says and what `EventService.selectFeatureByConfiguredParam`
      // accepts when it is opened.
      urlQueryParam: 'bldg',
      urlQueryParamAliases: ['abbrv'],
      name: 'Property',
      url: `${Connections.dcBushSchoolFeatureServerUrl}/0`,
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
  // TODO: set `brandingIconUrl` to an official Bush School of Government & Public Service (D.C.
  // campus) logo once one is sourced. Until then, the sidebar falls back to the default TAMU
  // branding block.
};

export const DCBushSchoolTs: AggiemapCustomMapConfiguration = {
  configuration: DCBushSchoolConfiguration,
  options: [],
  sources: DCBushSchoolLayerSources,
  references: DC_BUSH_SCHOOL_LAYERS,
  type: 'general-map',
  discover: {
    id: 'dc-bush-school',
    name: 'DC / Bush School',
    description: 'Map of the Texas A&M University at Washington, DC campus.',
    source: 'internal',
    type: 'satellite-campus',
    mapType: 'satellite-campus',
    // Listed on production as well as development (#2473): every satellite campus is live. The general map search
    // still excludes them all on both environments (#1482), which is deliberate.
    thumbnail: './assets/images/campus/dc-bush-school.jpg'
  }
};
