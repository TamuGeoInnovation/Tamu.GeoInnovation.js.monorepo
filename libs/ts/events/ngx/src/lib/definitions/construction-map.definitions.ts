import { LayerSource } from '@tamu-gisc/common/types';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum CONSTRUCTION_MAP_LAYERS {
  CURRENT_CONSTRUCTION_AREA = 'current-construction-area',
  PLANNED_CONSTRUCTION_AREA = 'planned-construction-area',
  CONSTRUCTION_POPUP = 'construction-map-popup',
  PLANNED_CONSTRUCTION_POPUP = 'planned-construction-map-popup'
}

/**
 * eventUrl (Hosted/TSConstruction_Hosted/FeatureServer)
 *   Sublayer 0 (current) and sublayer 1 (planned). Both sublayers use a
 *   `esriSFSDiagonalCross` fill (a style natively supported by the ArcGIS JS API's
 *   SimpleFillSymbol), so the two visible FeatureLayers render the cross-hatched fills
 *   directly from the service's own renderer - no proxy MapImageLayer is needed, and
 *   toggling each FeatureLayer's visibility (TOC or legend) directly controls what's drawn.
 *   This hosted service replaces the previous TS_Events/TSConstruction MapServer, whose
 *   queries stopped returning geometry (confirmed via direct REST query testing) even
 *   though attribute data still resolved - nothing would draw on the map as a result.
 *   Both sublayers expose a lowercase field schema (objectid, name, number, startdate,
 *   enddate, owner, description, notes, link, contactname, contactinfo - sublayer 1 adds
 *   utilitytype), so both current and planned popups can be sourced directly from this
 *   service. The legacy FCOR/Construction_2018/MapServer popup workaround is no longer
 *   needed since this service's sublayer 0 already exposes a description field.
 */
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';
import { EventPopups } from '../modules/popups/popups';

// Read from production on every environment until the hosted view is published on the development server (#2653).
const eventUrl = Connections.constructionUrl.replace(/\/0$/, '');

/**
 * 'cumulative' lets the popup service resolve each entry sequentially, writing each resolved
 * value back into `attributes` so later template strings like `{attributes.projectName}` can
 * reference the aliased values.
 */
const popupDataResolutionStrategy: NonNullable<LayerSource['popupDataResolutionStrategy']> = 'cumulative';

/**
 * A construction project's fields, under the names the popups' text reads them by. Tailgating shows the
 * same projects and reads them through this too (#2602), so a renamed field is changed here once.
 * Resolve them with the 'cumulative' strategy, so the text after them can read the dates formatted.
 */
export const CONSTRUCTION_PROJECT_FIELDS = {
  projectName: { field: 'name', collapsed: true },
  projectNumber: { field: 'number', collapsed: true },
  projectDescription: { field: 'description', collapsed: true },
  startDate: { field: 'startdate', collapsed: true, format: 'date' },
  endDate: { field: 'enddate', collapsed: true, format: 'date' },
  owner: { field: 'owner', collapsed: true }
} satisfies NonNullable<LayerSource['popupData']>;

const plannedConstructionPopupData: NonNullable<LayerSource['popupData']> = {
  ...CONSTRUCTION_PROJECT_FIELDS,

  name: '{attributes.projectName}',
  description:
    `<strong>Project Name:</strong> {attributes.projectName}<br>` +
    `<strong>Project No:</strong> {attributes.projectNumber}<br>` +
    `<strong>Start Date:</strong> {attributes.startDate}<br>` +
    `<strong>End Date:</strong> {attributes.endDate}<br><br>` +
    `<hr>` +
    `<strong>Note:</strong> {attributes.owner}`
};

const constructionPopupData: NonNullable<LayerSource['popupData']> = {
  ...CONSTRUCTION_PROJECT_FIELDS,

  name: '{attributes.projectName}',
  description:
    `<strong>Project Name:</strong> {attributes.projectName}<br>` +
    `<strong>Project No:</strong> {attributes.projectNumber}<br>` +
    `<strong>Project Description:</strong> {attributes.projectDescription}<br><br>` +
    `<strong>Start Date:</strong> {attributes.startDate}<br>` +
    `<strong>End Date:</strong> {attributes.endDate}<br><br>` +
    `<hr>` +
    `<strong>Note:</strong> {attributes.owner}`
};

export const ConstructionMapDefinitions = {
  CURRENT_CONSTRUCTION_AREA: {
    id: CONSTRUCTION_MAP_LAYERS.CURRENT_CONSTRUCTION_AREA,
    name: 'Current Construction Area',
    url: `${eventUrl}/0`
  },
  PLANNED_CONSTRUCTION_AREA: {
    id: CONSTRUCTION_MAP_LAYERS.PLANNED_CONSTRUCTION_AREA,
    name: 'Planned Construction Area',
    url: `${eventUrl}/1`
  },
  CONSTRUCTION_POPUP: {
    id: CONSTRUCTION_MAP_LAYERS.CONSTRUCTION_POPUP,
    name: 'Construction Area',
    url: `${eventUrl}/0`
  },
  PLANNED_CONSTRUCTION_POPUP: {
    id: CONSTRUCTION_MAP_LAYERS.PLANNED_CONSTRUCTION_POPUP,
    name: 'Planned Construction Area Popup',
    url: `${eventUrl}/1`
  }
};

/**
 * Layer architecture:
 *
 *   Two visible FeatureLayers render the cross-hatched construction-area fills directly
 *   using the service's own `esriSFSDiagonalCross` renderer, and drive the legend swatches.
 *   Because these are the actual on-screen layers (not a proxy), toggling them via the TOC
 *   or legend directly shows/hides the rendered areas.
 *
 *   Two more invisible FeatureLayers (opacity 0) sit above them purely to intercept popup
 *   clicks. They are added last so they end up at the top of the layers collection - ESRI's
 *   Map.add() clamps high `layerIndex` values to the current collection size, so relying on
 *   `layerIndex` alone is not enough to guarantee a layer ends up on top. Order of insertion
 *   is what determines the final z-position.
 *
 *   Current construction uses the legacy 2018 service for its popup layer because
 *   it is the only source that exposes the Description field.
 */
export const ConstructionMapColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: ConstructionMapDefinitions.PLANNED_CONSTRUCTION_AREA.id,
    title: ConstructionMapDefinitions.PLANNED_CONSTRUCTION_AREA.name,
    url: ConstructionMapDefinitions.PLANNED_CONSTRUCTION_AREA.url,
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: ConstructionMapDefinitions.CURRENT_CONSTRUCTION_AREA.id,
    title: ConstructionMapDefinitions.CURRENT_CONSTRUCTION_AREA.name,
    url: ConstructionMapDefinitions.CURRENT_CONSTRUCTION_AREA.url,
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: ConstructionMapDefinitions.CONSTRUCTION_POPUP.id,
    title: ConstructionMapDefinitions.CONSTRUCTION_POPUP.name,
    url: ConstructionMapDefinitions.CONSTRUCTION_POPUP.url,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: constructionPopupData,
    popupDataResolutionStrategy,
    visible: true,
    listMode: 'hide',
    native: {
      opacity: 0,
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: ConstructionMapDefinitions.PLANNED_CONSTRUCTION_POPUP.id,
    title: ConstructionMapDefinitions.PLANNED_CONSTRUCTION_POPUP.name,
    url: ConstructionMapDefinitions.PLANNED_CONSTRUCTION_POPUP.url,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: plannedConstructionPopupData,
    popupDataResolutionStrategy,
    visible: true,
    listMode: 'hide',
    native: {
      opacity: 0,
      outFields: ['*']
    }
  }
];

export const ConstructionMapConfiguration: EventConfiguration = {
  id: 'construction-map',
  name: 'Construction Map',
  applicationName: 'Construction Map',
  shortApplicationName: 'Construction Map',
  introductionText: 'Current and planned campus construction projects.',
  eventDates: [],
  // #3962: the centre of the planned construction area and its popup layer, as production answered them on
  // 29 November 2026, then moved east by half the side panel's width, so it sits in the middle of the part of a desktop's map the panel leaves clear. Before, neither was wholly in view.
  // The map's layers together reach well past campus (7296 by 3071 pixels at 16), so these two are the ones framed;
  // the zoom is kept.
  mapCenter: [-96.33793, 30.61346],
  zoom: 16
};

export const ConstructionMapOptions: SpecialEventOptions = [];

export const ConstructionMapTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: ConstructionMapConfiguration,
  options: ConstructionMapOptions,
  sources: ConstructionMapColdLayerSources,
  references: CONSTRUCTION_MAP_LAYERS,
  discover: {
    id: ConstructionMapConfiguration.id,
    name: ConstructionMapConfiguration.name,
    description: 'Current and planned campus construction projects.',
    source: 'internal',
    type: 'operations',
    mapType: 'operations',
    keywords: ['construction', 'planned', 'current', 'operations', 'projects']
  }
};
