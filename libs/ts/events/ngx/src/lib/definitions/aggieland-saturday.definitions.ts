import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import { EventPopups } from '../modules/popups/popups';

export enum AGGIELAND_SATURDAY_LAYERS {
  BUS_STOPS = 'aggieland-saturday-bus-stops',
  BUS_ROUTES = 'aggieland-saturday-bus-routes',
  SPECIAL_POIS = 'aggieland-saturday-special-pois',
  PARKING = 'aggieland-saturday-parking'
}

const eventUrl = Connections.aggielandSaturdayUrl;

export const AggielandSaturdayEventDefinitions = {
  EVENT_BUS_STOPS: {
    id: AGGIELAND_SATURDAY_LAYERS.BUS_STOPS,
    layerId: AGGIELAND_SATURDAY_LAYERS.BUS_STOPS,
    name: 'Bus Stops',
    url: `${eventUrl}/0`
  },
  EVENT_BUS_ROUTES: {
    id: AGGIELAND_SATURDAY_LAYERS.BUS_ROUTES,
    layerId: AGGIELAND_SATURDAY_LAYERS.BUS_ROUTES,
    name: 'Bus Routes',
    url: `${eventUrl}/1`
  },
  EVENT_SPECIAL_POIS: {
    id: AGGIELAND_SATURDAY_LAYERS.SPECIAL_POIS,
    layerId: AGGIELAND_SATURDAY_LAYERS.SPECIAL_POIS,
    name: 'Special Points of Interest',
    url: `${eventUrl}/2`
  },
  EVENT_PARKING: {
    id: AGGIELAND_SATURDAY_LAYERS.PARKING,
    layerId: AGGIELAND_SATURDAY_LAYERS.PARKING,
    name: 'Aggieland Saturday Parking',
    url: `${eventUrl}/3`
  }
};

export const AggielandSaturdayEventColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: AggielandSaturdayEventDefinitions.EVENT_PARKING.id,
    url: AggielandSaturdayEventDefinitions.EVENT_PARKING.url,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: '{attributes.event} Parking',
      description: 'Type: {attributes.type}\nLot Name: {attributes.name}\nNotes: {attributes.notes}'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: AggielandSaturdayEventDefinitions.EVENT_BUS_STOPS.id,
    url: AggielandSaturdayEventDefinitions.EVENT_BUS_STOPS.url,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: {
      name: 'Aggieland Saturday Bus Stop ({attributes.stoptype})',
      description: 'Stop Name: {attributes.stopname}\nRoute Number: {attributes.route}'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: AggielandSaturdayEventDefinitions.EVENT_BUS_ROUTES.id,
    url: AggielandSaturdayEventDefinitions.EVENT_BUS_ROUTES.url,
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: AggielandSaturdayEventDefinitions.EVENT_SPECIAL_POIS.id,
    url: AggielandSaturdayEventDefinitions.EVENT_SPECIAL_POIS.url,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: {
      name: 'Aggieland Saturday Points of Interest',
      description: 'Type: {attributes.type}'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  }
];

export const AggielandSaturdayConfiguration: EventConfiguration = {
  id: 'aggieland-saturday',
  name: 'Aggieland Saturday',
  applicationName: 'Aggieland Saturday Transportation Map',
  shortApplicationName: 'Aggieland Saturday',
  introductionText: 'Transportation, parking, and bus route information for Aggieland Saturday.',
  // Aggieland Saturday 2027 (#4223, #4213). The 2026 date had passed, so the map opened with "This event has passed"
  // and could not show the notice below.
  eventDates: ['2027-02-27'],
  // Temporary, in #4213's words: the 2027 parking, shuttle routes and stops are being updated. #4213 stays open to ask
  // for this to be removed once that data is final.
  notice: {
    title: 'Map updates in progress',
    message:
      "Aggieland Saturday 2027 is Saturday, February 27, 2027. We are updating the parking, shuttle routes and stops on this map for this year's event.",
    details: ['Check back closer to the date for the latest information.'],
    acknowledgeText: 'Got it',
    sessionKey: 'aggieland-saturday-2027-updating'
  },
  mapCenter: [-96.339, 30.611],
  basemap: 'campus-light',
  zoom: 14
};

export const AggielandSaturdayOptions: SpecialEventOptions = [];

export const AggielandSaturdayEventTs: AggiemapCustomMapConfiguration = {
  configuration: AggielandSaturdayConfiguration,
  options: AggielandSaturdayOptions,
  sources: AggielandSaturdayEventColdLayerSources,
  references: AGGIELAND_SATURDAY_LAYERS,
  type: 'special-event',
  discover: {
    id: AggielandSaturdayConfiguration.id,
    name: AggielandSaturdayConfiguration.name,
    description: 'Transportation and parking information for Aggieland Saturday.',
    source: 'internal',
    type: 'event',
    columnKey: 'spring',
    keywords: ['aggieland', 'saturday', 'parking', 'bus', 'transportation']
  }
};
