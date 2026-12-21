import { LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum VOLLEYBALL_PARKING_LAYERS {
  ACCESSIBLE_PARKING = 'volleyball-parking-accessible-parking',
  PARKING_LOTS = 'volleyball-parking-lots'
}

const eventUrl = Connections.volleyballParkingUrl;

export const VolleyballParkingDefinitions = {
  ACCESSIBLE_PARKING: {
    id: VOLLEYBALL_PARKING_LAYERS.ACCESSIBLE_PARKING,
    layerId: VOLLEYBALL_PARKING_LAYERS.ACCESSIBLE_PARKING,
    name: 'Accessible Parking Spaces',
    url: `${eventUrl}/1`
  },
  PARKING: {
    id: VOLLEYBALL_PARKING_LAYERS.PARKING_LOTS,
    layerId: VOLLEYBALL_PARKING_LAYERS.PARKING_LOTS,
    name: 'Volleyball Event Parking Lots',
    url: `${eventUrl}/2`
  }
};

/**
 * Volleyball's layers (#2143, #2606).
 *
 * The GIS team republished this map as a hosted view with **two** layers, having removed the visitor kiosk and
 * the crosswalk ("Safety First") layers and renamed the accessible one, and production serves that view today:
 * measured on 30 November 2026, the service holds `0=Accessible Parking Spaces` and `1=Volleyball Event Parking Lots`.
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
const volleyballParkingLayerIndex: Record<string, number> = {
  [VolleyballParkingDefinitions.ACCESSIBLE_PARKING.id]: 0,
  [VolleyballParkingDefinitions.PARKING.id]: 1
};

export const VolleyballParkingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: VolleyballParkingDefinitions.ACCESSIBLE_PARKING.id,
    url: `${eventUrl}/${volleyballParkingLayerIndex[VolleyballParkingDefinitions.ACCESSIBLE_PARKING.id]}`,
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
    id: VolleyballParkingDefinitions.PARKING.id,
    url: `${eventUrl}/${volleyballParkingLayerIndex[VolleyballParkingDefinitions.PARKING.id]}`,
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

export const VolleyballParkingConfiguration: EventConfiguration = {
  id: 'volleyball-parking',
  name: 'Volleyball',
  applicationName: 'Volleyball Parking',
  shortApplicationName: 'Volleyball Parking',
  introductionText: 'Parking and transportation information for Texas A&M volleyball events.',
  eventDates: [
    '2026-08-11',
    '2026-08-28',
    '2026-08-29',
    '2026-09-11',
    '2026-09-15',
    '2026-09-22',
    '2026-09-27',
    '2026-10-02',
    '2026-10-04',
    '2026-10-16',
    '2026-10-18',
    '2026-10-30',
    '2026-11-13',
    '2026-11-15'
  ],
  scheduleUrl: 'https://12thman.com/sports/volleyball/schedule',
  zoom: 16,
  basemap: 'campus-light',
  mapCenter: [-96.34454, 30.60338]
};

export const VolleyballParkingOptions: SpecialEventOptions = [];

const VolleyballParkingLayerReferences: Record<string, string> = {
  ACCESSIBLE_PARKING: VOLLEYBALL_PARKING_LAYERS.ACCESSIBLE_PARKING,
  PARKING_LOTS: VOLLEYBALL_PARKING_LAYERS.PARKING_LOTS
};

export const VolleyballParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: VolleyballParkingConfiguration,
  options: VolleyballParkingOptions,
  // One schema everywhere (#2453). The athletics services are being republished so that production
  // carries what development already does, and the old production columns are abandoned - so the
  // two-schema fork this map carried is gone and every environment reads these sources. The array the
  // old production sources lived in went with #2606: nothing sent it, and its indexes and filters had
  // stopped matching any service.
  sources: VolleyballParkingLayerSources,
  references: VolleyballParkingLayerReferences,
  discover: {
    id: VolleyballParkingConfiguration.id,
    name: VolleyballParkingConfiguration.name,
    description: 'Parking and transportation information for Texas A&M volleyball events.',
    source: 'internal',
    type: 'parking',
    mapType: 'athletics',
    keywords: ['volleyball', 'parking', 'visitor', 'accessible', 'crosswalk']
  }
};
