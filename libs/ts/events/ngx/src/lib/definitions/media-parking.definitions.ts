import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';

export enum MEDIA_PARKING_LAYERS {
  MEDIA_PARKING_LOTS = 'media-parking-lots'
}
const eventUrl = Connections.mediaParkingUrl;

export const MediaParkingDefinitions = {
  MEDIA_PARKING_LOTS: {
    id: MEDIA_PARKING_LAYERS.MEDIA_PARKING_LOTS,
    layerId: MEDIA_PARKING_LAYERS.MEDIA_PARKING_LOTS,
    name: 'Media Parking Lots',
    url: `${eventUrl}/0`
  }
};

export const MediaParkingColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: MediaParkingDefinitions.MEDIA_PARKING_LOTS.id,
    url: MediaParkingDefinitions.MEDIA_PARKING_LOTS.url,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownPopupComponent,
    // The lot's type ("Surface", "Garage") is composed into the description, under its permit notes; resolved into a key
    // of its own it was never shown (#3808). The template comes last: each entry reads only the ones resolved before it.
    popupDataResolutionStrategy: 'cumulative',
    popupData: {
      name: {
        field: 'GIS.TS.ParkingLots.Name',
        collapsed: true
      },
      notes: {
        field: 'GIS.TS.Lot_Notes.AVPN',
        collapsed: true
      },
      lotType: {
        field: 'GIS.TS.ParkingLots.LotType',
        collapsed: true
      },
      description: `{attributes.notes}\nLot type: {attributes.lotType}`
    },
    native: {
      outFields: ['*']
    }
  }
];

export const MediaParkingConfiguration: EventConfiguration = {
  id: 'media-parking',
  name: 'Media Parking',
  applicationName: 'Media Parking Map',
  shortApplicationName: 'Media Parking',
  introductionText: 'Parking lot information for media permits.',
  eventDates: [],
  mapCenter: [-96.34731, 30.60543],
  basemap: 'campus-light',
  zoom: 16
};

export const MediaParkingOptions: SpecialEventOptions = [];

export const MediaParkingTs: AggiemapCustomMapConfiguration = {
  configuration: MediaParkingConfiguration,
  options: MediaParkingOptions,
  sources: MediaParkingColdLayerSources,
  references: MEDIA_PARKING_LAYERS,
  type: 'general-map',
  discover: {
    id: MediaParkingConfiguration.id,
    name: MediaParkingConfiguration.name,
    description: 'Parking lot information for media permits.',
    source: 'internal',
    type: 'parking',
    parkingCategory: 'business',
    keywords: ['media', 'parking', 'permit']
  }
};
