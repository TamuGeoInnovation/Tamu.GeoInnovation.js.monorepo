import { LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum CROSS_COUNTRY_PARKING_LAYERS {
  CROSS_COUNTRY_AREA = 'cross-country-parking-area',
  PARKING_LOTS = 'cross-country-parking-lots'
}

const eventUrl = Connections.crossCountryParkingUrl;

export const CrossCountryParkingDefinitions = {
  CROSS_COUNTRY_AREA: {
    id: CROSS_COUNTRY_PARKING_LAYERS.CROSS_COUNTRY_AREA,
    layerId: CROSS_COUNTRY_PARKING_LAYERS.CROSS_COUNTRY_AREA,
    name: 'Cross Country Area',
    url: `${eventUrl}/0`
  },
  PARKING: {
    id: CROSS_COUNTRY_PARKING_LAYERS.PARKING_LOTS,
    layerId: CROSS_COUNTRY_PARKING_LAYERS.PARKING_LOTS,
    name: 'Cross Country Event Parking Lots',
    url: `${eventUrl}/1`
  }
};

export const CrossCountryParkingConfiguration: EventConfiguration = {
  id: 'cross-country-parking',
  name: 'Cross Country',
  applicationName: 'Cross Country Parking',
  shortApplicationName: 'Cross Country Parking',
  introductionText: 'Parking and transportation information for Texas A&M cross country events.',
  eventDates: [],
  scheduleUrl: 'https://12thman.com/sports/cross-country/schedule',
  // Centred on the parking lots' own extent (#3907), as the Cross Country Parking Lots layer answers it on production
  // (28 November 2026: -96.36881 to -96.36454, 30.61503 to 30.62398). The centre was 380 metres south-west of it, so the
  // lots ran off the top of a desktop's map and the right of a phone's. At 16 they are about 200 by 485 pixels, clear of
  // both. `layer-in-view.spec.ts` checks this on a desktop and a phone.
  zoom: 16,
  basemap: 'campus-light',
  mapCenter: [-96.36668, 30.61951]
};

export const CrossCountryParkingOptions: SpecialEventOptions = [];

/**
 * Cross country on the development server (#2209). Same indexes as production; the lots layer's
 * `trackxc = 'EventParking'` becomes `type`, which is what the new schema carries.
 */
export const CrossCountryParkingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: CrossCountryParkingDefinitions.CROSS_COUNTRY_AREA.id,
    url: CrossCountryParkingDefinitions.CROSS_COUNTRY_AREA.url,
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
    id: CrossCountryParkingDefinitions.PARKING.id,
    url: CrossCountryParkingDefinitions.PARKING.url,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'attributes.name',
      description: 'attributes.description'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*'],
      definitionExpression: "type = 'Event Parking'"
    }
  }
];

export const CrossCountryParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: CrossCountryParkingConfiguration,
  options: CrossCountryParkingOptions,
  // One schema everywhere (#2453). The athletics services are being republished so that production
  // carries what development already does, and the old production columns are abandoned - so the
  // two-schema fork this map carried is gone and every environment reads these sources. The array the
  // old production sources lived in went with #2606: nothing sent it, and its indexes and filters had
  // stopped matching any service.
  sources: CrossCountryParkingLayerSources,
  references: CROSS_COUNTRY_PARKING_LAYERS,
  discover: {
    id: CrossCountryParkingConfiguration.id,
    name: CrossCountryParkingConfiguration.name,
    description: 'Parking and transportation information for Texas A&M cross country events.',
    source: 'internal',
    type: 'parking',
    mapType: 'athletics',
    keywords: ['cross country', 'parking']
  }
};
