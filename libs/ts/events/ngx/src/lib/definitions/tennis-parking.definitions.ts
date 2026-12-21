import { LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum TENNIS_PARKING_LAYERS {
  PARKING_LOTS = 'tennis-parking-lots'
}

const eventUrl = Connections.tennisParkingUrl;

export const TennisParkingDefinitions = {
  PARKING: {
    id: TENNIS_PARKING_LAYERS.PARKING_LOTS,
    layerId: TENNIS_PARKING_LAYERS.PARKING_LOTS,
    name: 'Tennis Event Parking Lots',
    url: `${eventUrl}/1`
  }
};

/**
 * Tennis's layers (#2143, #2606).
 *
 * The GIS team republished this map as a hosted view holding the event lots alone - production's "Tennis
 * Symbols" layer is gone - and production serves that view today: measured on 30 November 2026, the service
 * holds the one layer, `0=Tennis Event Parking Lots`.
 *
 * **This is the map's only source.** Until #2606 a second list sat above it, holding the lots at the old
 * index 1, and this list was derived from it by filtering. Nothing sent that list:
 * each layer was built with a fresh `native` block, so the old index never reached a request. With
 * one layer left there is nothing for an index table to hold, so the index is written here.
 *
 * `eventUrl` resolves to the right host, because `tsgisHost` in `connections.ts` does.
 */
export const TennisParkingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: TennisParkingDefinitions.PARKING.id,
    url: `${eventUrl}/0`,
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

export const TennisParkingConfiguration: EventConfiguration = {
  id: 'tennis-parking',
  name: 'Tennis',
  applicationName: 'Tennis Parking',
  shortApplicationName: 'Tennis Parking',
  introductionText: 'Parking and transportation information for Texas A&M tennis events.',
  eventDates: [
    '2027-01-17',
    '2027-01-18',
    '2027-01-23',
    '2027-01-24',
    '2027-01-29',
    '2027-02-21',
    '2027-02-24',
    '2027-02-28',
    '2027-03-05',
    '2027-03-07',
    '2027-03-11',
    '2027-03-18',
    '2027-03-20',
    '2027-03-25',
    '2027-03-27',
    '2027-04-04',
    '2027-04-11',
    '2027-04-16',
    '2027-04-18'
  ],
  // The map is for both teams' home matches, published on two pages (#2050).
  scheduleUrl: ['https://12thman.com/sports/mens-tennis/schedule', 'https://12thman.com/sports/womens-tennis/schedule'],
  zoom: 15,
  basemap: 'campus-light',
  mapCenter: [-96.34454, 30.60338]
};

export const TennisParkingOptions: SpecialEventOptions = [];

export const TennisParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: TennisParkingConfiguration,
  options: TennisParkingOptions,
  // One schema everywhere (#2453). The athletics services are being republished so that production
  // carries what development already does, and the old production columns are abandoned - so the
  // two-schema fork this map carried is gone and every environment reads these sources. The array the
  // old production sources lived in went with #2606: nothing sent it, and its indexes and filters had
  // stopped matching any service.
  sources: TennisParkingLayerSources,
  references: TENNIS_PARKING_LAYERS,
  discover: {
    id: TennisParkingConfiguration.id,
    name: TennisParkingConfiguration.name,
    description: 'Parking and transportation information for Texas A&M tennis events.',
    source: 'internal',
    type: 'parking',
    mapType: 'athletics',
    keywords: ['tennis', 'parking']
  }
};
