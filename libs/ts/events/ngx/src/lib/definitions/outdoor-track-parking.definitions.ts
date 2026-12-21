import { LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum OUTDOOR_TRACK_PARKING_LAYERS {
  ACCESSIBLE_PARKING = 'outdoor-track-parking-accessible-parking',
  PARKING_LOTS = 'outdoor-track-parking-lots'
}

const eventUrl = Connections.outdoorTrackParkingUrl;

export const OutdoorTrackParkingDefinitions = {
  ACCESSIBLE_PARKING: {
    id: OUTDOOR_TRACK_PARKING_LAYERS.ACCESSIBLE_PARKING,
    layerId: OUTDOOR_TRACK_PARKING_LAYERS.ACCESSIBLE_PARKING,
    name: 'Accessible Parking Spaces',
    url: `${eventUrl}/1`
  },
  PARKING: {
    id: OUTDOOR_TRACK_PARKING_LAYERS.PARKING_LOTS,
    layerId: OUTDOOR_TRACK_PARKING_LAYERS.PARKING_LOTS,
    name: 'Outdoor Track Event Parking Lots',
    url: `${eventUrl}/2`
  }
};

/**
 * Outdoor Track's layers (#2143, #2606).
 *
 * The GIS team republished this map as a hosted view with **two** layers, having removed the visitor kiosk and
 * the crosswalk ("Safety First") layers and renamed the accessible one, and production serves that view today.
 *
 * **These are the map's only sources.** Until #2606 a second list sat above this one, holding the four-layer
 * version's indexes and `definitionExpression`s, and this list was derived from it by filtering. Nothing sent
 * that list: each layer was built with a fresh `native` block, so the old filters and indexes never
 * reached a request - while the comment here claimed the two lists shared "popups, definition expressions and
 * draw order". Measured against production, the old filters read as broken, which is how three maps came to
 * look faulty when they were not.
 *
 * The index below is the one place a layer number lives. `eventUrl` resolves to the right host, because
 * `tsgisHost` in `connections.ts` does.
 */
const outdoorTrackParkingLayerIndex: Record<string, number> = {
  [OutdoorTrackParkingDefinitions.ACCESSIBLE_PARKING.id]: 0,
  [OutdoorTrackParkingDefinitions.PARKING.id]: 1
};

export const OutdoorTrackParkingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: OutdoorTrackParkingDefinitions.ACCESSIBLE_PARKING.id,
    url: `${eventUrl}/${outdoorTrackParkingLayerIndex[OutdoorTrackParkingDefinitions.ACCESSIBLE_PARKING.id]}`,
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
    id: OutdoorTrackParkingDefinitions.PARKING.id,
    url: `${eventUrl}/${outdoorTrackParkingLayerIndex[OutdoorTrackParkingDefinitions.PARKING.id]}`,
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

export const OutdoorTrackParkingConfiguration: EventConfiguration = {
  id: 'outdoor-track-parking',
  name: 'Outdoor Track',
  applicationName: 'Outdoor Track Parking',
  shortApplicationName: 'Outdoor Track Parking',
  introductionText: 'Parking and transportation information for Texas A&M outdoor track events.',
  eventDates: [],
  scheduleUrl: 'https://12thman.com/sports/track-and-field/schedule',
  zoom: 16,
  basemap: 'campus-light',
  mapCenter: [-96.34454, 30.60338]
};

export const OutdoorTrackParkingOptions: SpecialEventOptions = [];

export const OutdoorTrackParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: OutdoorTrackParkingConfiguration,
  options: OutdoorTrackParkingOptions,
  // One schema everywhere (#2453). The athletics services are being republished so that production
  // carries what development already does, and the old production columns are abandoned - so the
  // two-schema fork this map carried is gone and every environment reads these sources. The array the
  // old production sources lived in went with #2606: nothing sent it, and its indexes and filters had
  // stopped matching any service.
  sources: OutdoorTrackParkingLayerSources,
  references: OUTDOOR_TRACK_PARKING_LAYERS,
  discover: {
    id: OutdoorTrackParkingConfiguration.id,
    name: OutdoorTrackParkingConfiguration.name,
    description: 'Parking and transportation information for Texas A&M outdoor track events.',
    source: 'internal',
    type: 'parking',
    mapType: 'athletics',
    keywords: ['outdoor track', 'parking', 'visitor', 'accessible', 'crosswalk']
  }
};
