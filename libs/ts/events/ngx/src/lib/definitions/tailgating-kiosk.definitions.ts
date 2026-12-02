import { LayerSource } from '@tamu-gisc/common/types';
import { SearchSource } from '@tamu-gisc/ui-kits/ngx/search';
import { Connections, buildingsClickLayerNative } from '@tamu-gisc/aggiemap/ngx/common';
import { Popups } from '@tamu-gisc/aggiemap/ngx/popups';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';

import esri = __esri;

/**
 * The Football Tailgating kiosk (#1975): the tailgating map with no sidebar, for embedding or a fixed
 * screen, as the Dining kiosk is for dining (#1392).
 *
 * It draws every layer the Football Tailgating map draws on opening - zones, tents, zone numbers, restrooms
 * and the construction that affects tailgating - with the symbology their services publish, plus the
 * buildings, which the tailgating map shows by default from the main map. As a kiosk it loads none of the
 * main map's layers, so these and the basemap are all it draws.
 *
 * The tailgating layers come first, so they keep the drawing order the tailgating map gives them, with
 * the buildings beneath them (the event service adds references in reverse order).
 *
 * **Every value below is declared here** (#4071). This file read the tailgating map and the dining map
 * before: it took the tailgating map's layer ids, its whole source list, its configuration and its link
 * sources, and the buildings layer from dining. A map's definition is the record of what that map is, so a
 * field it does not state is a field a definition UI cannot offer (#4067). The cost is that this file and
 * `tailgating.definitions.ts` must now be changed together when the tailgating map changes.
 */
// The five layer properties every event layer sets, declared here rather than spread from a shared object
// (#4073): a map's definition states its own values, so a definition UI can read the field list off the
// definitions themselves (#4067).
const TAILGATING_KIOSK_LAYER_IDS = {
  ZONE_NUMBERS: 'tailgating-zone-numbers',
  RESTROOMS: 'tailgating-restrooms',
  TENTS: 'tailgating-tents',
  SIMPSON_TENTS: 'tailgating-simpson-tents',
  AGGIE_PARK: 'tailgating-aggie-park',
  WEST_CAMPUS: 'tailgating-west-campus',
  CONSTRUCTION: 'tailgating-construction'
} as const;

export const TAILGATING_KIOSK_LAYERS = {
  ...TAILGATING_KIOSK_LAYER_IDS,
  BUILDINGS: 'buildings-layer'
} as const;

const TAILGATE_ZONES_URL =
  'https://services1.arcgis.com/qr14biwnHA6Vis6l/arcgis/rest/services/TAMU_Tailgate_Zones/FeatureServer';
/**
 * Sublayer indices in `TAILGATE_ZONES_URL`, which follow the layer order in the ArcGIS Pro map it is
 * published from. Reordering that map and overwriting the web layer moves them, so update these too.
 */
const TAILGATE_ZONES_LAYER_INDEX = {
  ZONE_NUMBERS: 0,
  TENTS: 1,
  SIMPSON_TENTS: 2,
  WEST_CAMPUS: 3,
  AGGIE_PARK: 4,
  RESTROOMS: 5
} as const;
/**
 * A tent's popup offers "Directions To Here" (#2639), which, like every directions button, is shown only
 * where development-only features are on (#1003). The walking network has only paths, so a trip ends on the
 * nearest one and the trip planner draws the last stretch across the lawn to the tent.
 */
const tentPopupData: LayerSource['popupData'] = {
  name: 'Tent {attributes.tent_id}',
  description: 'attributes.lawn'
};
/**
 * Transportation Services' live construction areas (the same source as the Construction map),
 * filtered to the projects that affect tailgating. Matched by project number rather than objectid,
 * which stays stable when Transportation Services edits a project. Add a number here to show
 * another project.
 */
const CONSTRUCTION_URL = Connections.constructionUrl;
const TAILGATING_CONSTRUCTION_PROJECTS = [
  '02-3420', // Aplin Center, north of the West Campus Garage
  '02-3434' // SUP 1 Expansion Project, by Lot 74
];
const constructionPopupData: NonNullable<LayerSource['popupData']> = {
  // Declared here rather than taken from the construction map (#4071): a map's definition states its own
  // values. These are the construction service's own project fields, the same six the construction map shows.
  projectName: { field: 'name', collapsed: true },
  projectNumber: { field: 'number', collapsed: true },
  projectDescription: { field: 'description', collapsed: true },
  startDate: { field: 'startdate', collapsed: true, format: 'date' },
  endDate: { field: 'enddate', collapsed: true, format: 'date' },
  owner: { field: 'owner', collapsed: true },

  name: '{attributes.projectName}',
  description: `<strong>Start Date:</strong> {attributes.startDate}<br><strong>End Date:</strong> {attributes.endDate}`
};
const zonePopupData: LayerSource['popupData'] = {
  name: 'attributes.name',
  description: 'attributes.type'
};

const tentLayerProps = {
  outFields: ['*'],
  elevationInfo: { mode: 'relative-to-ground', offset: 1 } as esri.ElevationInfoProperties,
  popupEnabled: false
};

const TailgatingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: TAILGATING_KIOSK_LAYER_IDS.WEST_CAMPUS,
    title: 'West Campus Tailgating',
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.WEST_CAMPUS}`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: zonePopupData,
    listMode: 'show',
    visible: true,
    native: {
      outFields: ['*'],
      minScale: 100000,
      maxScale: 0,
      elevationInfo: { mode: 'relative-to-ground', offset: 1 } as esri.ElevationInfoProperties,
      popupEnabled: false
    }
  },
  {
    type: 'feature',
    id: TAILGATING_KIOSK_LAYER_IDS.AGGIE_PARK,
    title: 'Aggie Park Tailgating',
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.AGGIE_PARK}`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: zonePopupData,
    listMode: 'show',
    visible: true,
    native: {
      outFields: ['*'],
      minScale: 100000,
      maxScale: 0,
      elevationInfo: { mode: 'relative-to-ground', offset: 1 } as esri.ElevationInfoProperties,
      popupEnabled: false
    }
  },
  {
    type: 'feature',
    id: TAILGATING_KIOSK_LAYER_IDS.CONSTRUCTION,
    title: 'Construction',
    url: CONSTRUCTION_URL,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: constructionPopupData,
    // Lets later template strings read the aliased date fields resolved above them.
    popupDataResolutionStrategy: 'cumulative',
    listMode: 'show',
    visible: true,
    native: {
      outFields: ['*'],
      definitionExpression: `number IN (${TAILGATING_CONSTRUCTION_PROJECTS.map((n) => `'${n}'`).join(', ')})`
    }
  } as unknown as LayerSource,
  {
    type: 'feature',
    id: TAILGATING_KIOSK_LAYER_IDS.SIMPSON_TENTS,
    title: 'Simpson Drill Field Tents',
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.SIMPSON_TENTS}`,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: tentPopupData,
    listMode: 'show',
    visible: true,
    native: {
      ...tentLayerProps
    }
  } as unknown as LayerSource,
  {
    type: 'feature',
    id: TAILGATING_KIOSK_LAYER_IDS.TENTS,
    title: 'Aggie Park Tents',
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.TENTS}`,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: tentPopupData,
    listMode: 'show',
    visible: true,
    native: {
      ...tentLayerProps
    }
  } as unknown as LayerSource,
  {
    // Game-day restrooms, drawn in ArcGIS Pro with the tents and zones. The popup reads `name` and `description`,
    // and offers "Directions To Here" where directions are on. Their visible range comes from the service.
    type: 'feature',
    id: TAILGATING_KIOSK_LAYER_IDS.RESTROOMS,
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.RESTROOMS}`,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    listMode: 'show',
    visible: true,
    native: {
      ...tentLayerProps
    }
  } as unknown as LayerSource,
  {
    type: 'feature',
    id: TAILGATING_KIOSK_LAYER_IDS.ZONE_NUMBERS,
    title: 'Zone Numbers',
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.ZONE_NUMBERS}`,
    listMode: 'show',
    visible: true,
    native: {
      outFields: ['*'],
      minScale: 100000,
      maxScale: 0,
      elevationInfo: { mode: 'relative-to-ground', offset: 1 } as esri.ElevationInfoProperties,
      popupEnabled: false,
      // The circles explain themselves; a legend entry for them would only repeat the Layers list.
      legendEnabled: false
    }
  } as unknown as LayerSource
];

const TailgatingKioskLinkSources: SearchSource[] = [
  {
    source: 'tailgating-zone',
    name: 'Tailgating Zones',
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.AGGIE_PARK}`,
    queryParams: { where: { keys: ['zone_ID'], operators: ['='] } },
    featuresLocation: 'features',
    displayTemplate: '{attributes.name}',
    searchActive: false,
    urlQueryParam: 'zone',
    urlQueryParamAliases: ['Zone']
  },
  {
    source: 'tailgating-tent',
    name: 'Tailgating Tents',
    url: `${TAILGATE_ZONES_URL}/${TAILGATE_ZONES_LAYER_INDEX.TENTS}`,
    queryParams: { where: { keys: ['tent_id'], operators: ['='] } },
    featuresLocation: 'features',
    displayTemplate: 'Tent {attributes.tent_id}',
    searchActive: false,
    urlQueryParam: 'tent',
    urlQueryParamAliases: ['Tent']
  }
] as SearchSource[];

/**
 * The buildings every kiosk map draws, as the main map draws them by default. A kiosk loads none of the
 * main map's layers, so each kiosk adds this one itself: the Dining kiosk and the Football Tailgating
 * kiosk (#1975) both do.
 *
 * Not `essential`: an essential layer is made at start-up, as soon as it loads, so its place among the kiosk's own
 * layers depended on timing. Each kiosk's `references` place it instead, below what the kiosk is for (#2552).
 */
const KioskBuildingsLayerSource: LayerSource = {
  type: 'feature',
  id: 'buildings-layer',
  title: 'Buildings',
  url: Connections.buildingsUrl,
  popupComponent: Popups.BuildingPopupComponent,
  listMode: 'hide',
  visible: true,
  // Drawn and filtered as the main map's Buildings layer is; `buildingsClickLayerNative` says why (#2707).
  native: buildingsClickLayerNative
};

export const TailgatingKioskConfiguration: EventConfiguration = {
  id: 'football-tailgating',
  name: 'Football Tailgating',
  applicationName: 'Aggie Map - Football Tailgating',
  shortApplicationName: 'Tailgating',
  introductionText: 'Tailgating zones and tents at Aggie Park and West Campus.',
  // No dates, and so no "Football season is over" window and no game-day toast: nobody at a kiosk
  // screen can dismiss one, and kiosk routes raise no notifications anyway.
  eventDates: [],
  // The tailgating map's opening view and basemap, declared here rather than read from it (#4071).
  mapCenter: [-96.3415, 30.6082],
  zoom: 16,
  basemap: 'campus-raster',
  // `?tent=` and `?zone=` links, as on the tailgating map. Its search sources are left out: a kiosk has no search.
  searchSources: TailgatingKioskLinkSources,
  hideSidebar: true
};

export const TailgatingKioskOptions: SpecialEventOptions = [];

export const TailgatingKioskTs: AggiemapCustomMapConfiguration = {
  configuration: TailgatingKioskConfiguration,
  options: TailgatingKioskOptions,
  sources: [...TailgatingLayerSources, KioskBuildingsLayerSource],
  references: TAILGATING_KIOSK_LAYERS,
  type: 'general-map',
  discover: {
    id: TailgatingKioskConfiguration.id,
    name: TailgatingKioskConfiguration.name,
    description:
      'Preset Football Tailgating map with no sidebar/search UI, for embedding elsewhere or a fixed screen. Takes ?tent= and ?zone= links.',
    source: 'internal',
    type: 'kiosk',
    mapType: 'kiosk'
  }
};
