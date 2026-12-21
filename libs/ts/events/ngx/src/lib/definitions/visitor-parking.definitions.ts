import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import { EventPopups } from '../modules/popups/popups';

export enum VISITOR_PARKING_LAYERS {
  VISITOR_KIOSKS = 'Visitor Kiosks',
  VISITOR_PARKING_LOTS = 'Visitor Parking Lots'
}

const eventUrl = Connections.visitorParkingUrl;

export const VisitorParkingDefinitions = {
  VISITOR_KIOSKS: {
    id: VISITOR_PARKING_LAYERS.VISITOR_KIOSKS,
    layerId: VISITOR_PARKING_LAYERS.VISITOR_KIOSKS,
    name: 'Visitor Kiosks',
    url: `${eventUrl}/0`
  },
  VISITOR_PARKING_LOTS: {
    id: VISITOR_PARKING_LAYERS.VISITOR_PARKING_LOTS,
    layerId: VISITOR_PARKING_LAYERS.VISITOR_PARKING_LOTS,
    name: 'Visitor Parking Lots',
    url: `${eventUrl}/1`
  }
};

export const VisitorParkingColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: VisitorParkingDefinitions.VISITOR_KIOSKS.id,
    url: VisitorParkingDefinitions.VISITOR_KIOSKS.url,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    visible: true,
    native: {
      outFields: ['*']
    }
  },

  {
    type: 'feature',
    id: VisitorParkingDefinitions.VISITOR_PARKING_LOTS.id,
    url: VisitorParkingDefinitions.VISITOR_PARKING_LOTS.url,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: {
      name: {
        field: 'GIS.TS.ParkingLots.LotName',
        collapsed: true
      },
      description: {
        field: 'GIS.TS.Lot_Notes.VisitorN',
        collapsed: true
      }
    },
    native: {
      outFields: ['*']
    }
  }
];

export const VisitorParkingConfiguration: EventConfiguration = {
  id: 'visitor-parking',
  name: 'Visitor Parking',
  applicationName: 'Visitor Parking Map',
  shortApplicationName: 'Visitor Parking Map',
  introductionText: 'Parking Map for Visitors',
  eventDates: [],
  mapCenter: [-96.33771, 30.62143],
  basemap: 'campus-light',
  zoom: 16
};

export const VisitorParkingOptions: SpecialEventOptions = [];

export const VisitorParkingTs: AggiemapCustomMapConfiguration = {
  configuration: VisitorParkingConfiguration,
  options: VisitorParkingOptions,
  sources: VisitorParkingColdLayerSources,
  references: VISITOR_PARKING_LAYERS,
  type: 'general-map',
  discover: {
    id: VisitorParkingConfiguration.id,
    name: VisitorParkingConfiguration.name,
    description: 'Parking information for visitors.',
    source: 'internal',
    type: 'parking',
    parkingCategory: 'general',
    showInQuickLinks: true,
    quickLinkOrder: 3,
    keywords: ['visitor', 'parking', 'kiosk', 'hourly']
  }
};
