import { LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum SOFTBALL_PARKING_LAYERS {
  ACCESSIBLE_PARKING = 'softball-parking-accessible-parking',
  PARKING_LOTS = 'softball-parking-lots'
}

const eventUrl = Connections.softballParkingUrl;

export const SoftballParkingDefinitions = {
  ACCESSIBLE_PARKING: {
    id: SOFTBALL_PARKING_LAYERS.ACCESSIBLE_PARKING,
    layerId: SOFTBALL_PARKING_LAYERS.ACCESSIBLE_PARKING,
    name: 'Accessible Parking Spaces',
    url: `${eventUrl}/1`
  },
  PARKING: {
    id: SOFTBALL_PARKING_LAYERS.PARKING_LOTS,
    layerId: SOFTBALL_PARKING_LAYERS.PARKING_LOTS,
    name: 'Softball Event Parking Lots',
    url: `${eventUrl}/2`
  }
};

/**
 * Softball's layers (#2143, #2606).
 *
 * The GIS team republished this map as a hosted view with **two** layers, having removed the visitor kiosk and
 * the crosswalk ("Safety First") layers and renamed the accessible one, and production serves that view today:
 * measured on 30 November 2026, the service holds `0=Accessible Parking Spaces` and `1=Softball Event Parking Lots`.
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
const softballParkingLayerIndex: Record<string, number> = {
  [SoftballParkingDefinitions.ACCESSIBLE_PARKING.id]: 0,
  [SoftballParkingDefinitions.PARKING.id]: 1
};

export const SoftballParkingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: SoftballParkingDefinitions.ACCESSIBLE_PARKING.id,
    url: `${eventUrl}/${softballParkingLayerIndex[SoftballParkingDefinitions.ACCESSIBLE_PARKING.id]}`,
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
    id: SoftballParkingDefinitions.PARKING.id,
    url: `${eventUrl}/${softballParkingLayerIndex[SoftballParkingDefinitions.PARKING.id]}`,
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

export const SoftballParkingConfiguration: EventConfiguration = {
  id: 'softball-parking',
  name: 'Softball',
  applicationName: 'Softball Parking',
  shortApplicationName: 'Softball Parking',
  introductionText: 'Parking and transportation information for Texas A&M softball games.',
  eventDates: [
    '2026-10-22',
    '2026-10-30',
    '2026-11-04',
    '2026-11-06',
    '2027-03-12',
    '2027-03-13',
    '2027-03-14',
    '2027-04-02',
    '2027-04-03',
    '2027-04-04',
    '2027-04-23',
    '2027-04-24',
    '2027-04-25',
    '2027-05-06',
    '2027-05-07',
    '2027-05-08'
  ],
  scheduleUrl: 'https://12thman.com/sports/softball/schedule',
  zoom: 16,
  basemap: 'campus-light',
  mapCenter: [-96.34454, 30.60338]
};

export const SoftballParkingOptions: SpecialEventOptions = [];

export const SoftballParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: SoftballParkingConfiguration,
  options: SoftballParkingOptions,
  // One schema everywhere (#2453). The athletics services are being republished so that production
  // carries what development already does, and the old production columns are abandoned - so the
  // two-schema fork this map carried is gone and every environment reads these sources. The array the
  // old production sources lived in went with #2606: nothing sent it, and its indexes and filters had
  // stopped matching any service.
  sources: SoftballParkingLayerSources,
  references: SOFTBALL_PARKING_LAYERS,
  discover: {
    id: SoftballParkingConfiguration.id,
    name: SoftballParkingConfiguration.name,
    description: 'Parking and transportation information for Texas A&M softball events.',
    source: 'internal',
    type: 'parking',
    mapType: 'athletics',
    keywords: ['softball', 'parking', 'visitor', 'accessible', 'crosswalk']
  }
};
