import { LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum SWIMMING_PARKING_LAYERS {
  ACCESSIBLE_PARKING = 'swimming-parking-accessible-parking',
  PARKING_LOTS = 'swimming-parking-lots'
}

const eventUrl = Connections.swimmingParkingUrl;

export const SwimmingParkingDefinitions = {
  ACCESSIBLE_PARKING: {
    id: SWIMMING_PARKING_LAYERS.ACCESSIBLE_PARKING,
    layerId: SWIMMING_PARKING_LAYERS.ACCESSIBLE_PARKING,
    name: 'Accessible Parking Spaces',
    url: `${eventUrl}/1`
  },
  PARKING: {
    id: SWIMMING_PARKING_LAYERS.PARKING_LOTS,
    layerId: SWIMMING_PARKING_LAYERS.PARKING_LOTS,
    name: 'Swimming Event Parking Lots',
    url: `${eventUrl}/2`
  }
};

/**
 * Swimming's layers (#2143, #2606).
 *
 * The GIS team republished this map as a hosted view with **two** layers, having removed the visitor kiosk and
 * the crosswalk ("Safety First") layers and renamed the accessible one, and production serves that view today:
 * measured on 30 November 2026, the service holds `0=Accessible Parking Spaces` and `1=Swimming Event Parking Lots`.
 *
 * **These are the map's only sources.** Until #2606 a second list sat above this one, holding the four-layer
 * version's indexes and `definitionExpression`s, and this list was derived from it by filtering. Nothing sent
 * that list: each layer was built with a fresh `native` block, so the old filters and indexes never
 * reached a request - while the comment here claimed the two lists shared "popups, definition expressions and
 * draw order". Measured against production, the old indexes read as broken, which is how working maps came to
 * look faulty.
 *
 * The index below is the one place a layer number lives. `eventUrl` resolves to the right host, because
 * `tsgisHost` in `connections.ts` does.
 */
const swimmingParkingLayerIndex: Record<string, number> = {
  [SwimmingParkingDefinitions.ACCESSIBLE_PARKING.id]: 0,
  [SwimmingParkingDefinitions.PARKING.id]: 1
};

export const SwimmingParkingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: SwimmingParkingDefinitions.ACCESSIBLE_PARKING.id,
    url: `${eventUrl}/${swimmingParkingLayerIndex[SwimmingParkingDefinitions.ACCESSIBLE_PARKING.id]}`,
    // #2492: drawn in each icon's own shape, which the service declares square; goes when it declares the right size.
    legend: { preserveAspectRatio: true },
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.name',
      description: 'attributes.description'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: SwimmingParkingDefinitions.PARKING.id,
    url: `${eventUrl}/${swimmingParkingLayerIndex[SwimmingParkingDefinitions.PARKING.id]}`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.name',
      description: 'attributes.description'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  }
];

export const SwimmingParkingConfiguration: EventConfiguration = {
  id: 'swimming-parking',
  name: 'Swimming',
  applicationName: 'Swimming Parking',
  shortApplicationName: 'Swimming Parking',
  introductionText: 'Parking and transportation information for Texas A&M swimming events.',
  eventDates: ['2026-09-25', '2026-10-10', '2027-01-08', '2027-01-09', '2027-01-23'],
  scheduleUrl: 'https://12thman.com/sports/swimdive/schedule',
  zoom: 16,
  basemap: 'campus-light',
  mapCenter: [-96.34454, 30.60338]
};

export const SwimmingParkingOptions: SpecialEventOptions = [];

export const SwimmingParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: SwimmingParkingConfiguration,
  options: SwimmingParkingOptions,
  // One schema everywhere (#2453). The athletics services are being republished so that production
  // carries what development already does, and the old production columns are abandoned - so the
  // two-schema fork this map carried is gone and every environment reads these sources. The array the
  // old production sources lived in went with #2606: nothing sent it, and its indexes and filters had
  // stopped matching any service.
  sources: SwimmingParkingLayerSources,
  references: SWIMMING_PARKING_LAYERS,
  discover: {
    id: SwimmingParkingConfiguration.id,
    name: SwimmingParkingConfiguration.name,
    description: 'Parking and transportation information for Texas A&M swimming events.',
    source: 'internal',
    type: 'parking',
    mapType: 'athletics',
    keywords: ['swimming', 'parking', 'visitor', 'accessible', 'crosswalk']
  }
};
