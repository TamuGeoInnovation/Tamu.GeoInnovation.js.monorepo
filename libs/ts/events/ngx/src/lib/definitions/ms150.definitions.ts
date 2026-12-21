import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';

export enum MS150_LAYERS {
  AVP_PARKING = 'ms150-avp-parking',
  PARKING_LOTS = 'ms150-parking-lots',
  ROUTE = 'ms150-route'
}

const eventUrl = Connections.ms150Url;

export const MS150Definitions = {
  AVP_PARKING: {
    id: MS150_LAYERS.AVP_PARKING,
    layerId: MS150_LAYERS.AVP_PARKING,
    name: 'Parking for any valid Texas A&M permit',
    url: `${eventUrl}/0`
  },
  PARKING: {
    id: MS150_LAYERS.PARKING_LOTS,
    layerId: MS150_LAYERS.PARKING_LOTS,
    name: 'MS150 Parking',
    url: `${eventUrl}/1`
  },
  ROUTE: {
    id: MS150_LAYERS.ROUTE,
    layerId: MS150_LAYERS.ROUTE,
    name: 'MS150 Route',
    url: `${eventUrl}/2`
  }
};

export const MS150ColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: MS150Definitions.AVP_PARKING.id,
    url: MS150Definitions.AVP_PARKING.url,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: '{attributes.name}',
      description: `{attributes.description}`
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: MS150Definitions.PARKING.id,
    url: MS150Definitions.PARKING.url,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: '{attributes.name}',
      description: `{attributes.description}`
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },

  {
    type: 'feature',
    id: MS150Definitions.ROUTE.id,
    url: MS150Definitions.ROUTE.url,
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  }
];

export const MS150Configuration: EventConfiguration = {
  id: 'ms150',
  name: 'Bike MS 150',
  applicationName: 'Bike MS 150 Parking Map',
  shortApplicationName: 'Bike MS 150 Map',
  eventDates: ['2026-04-26'],
  zoom: 15,
  basemap: 'campus-light',
  // #3907: the centre of the map's own layers (parking, accessible parking and the route), as production answered them
  // on 28 November 2026, moved east by half the side panel's width, so it sits in the middle of the part of a desktop's map the panel leaves clear. Before, the lots ran under the panel on a desktop
  // and the accessible parking off a phone's map. At 16 the layers together are about 779 by 565 pixels: all in a
  // desktop's clear map, and the accessible parking in a phone's. `layer-in-view.spec.ts` checks both.
  mapCenter: [-96.34065, 30.61054]
};

export const MS150Options: SpecialEventOptions = [];

export const MS150Ts: AggiemapCustomMapConfiguration = {
  configuration: MS150Configuration,
  options: MS150Options,
  sources: MS150ColdLayerSources,
  references: MS150_LAYERS,
  type: 'special-event',
  discover: {
    id: MS150Configuration.id,
    name: MS150Configuration.name,
    description: 'Transportation and parking information for Bike MS 150.',
    source: 'internal',
    type: 'event',
    columnKey: 'spring',
    keywords: ['bike', 'ms150', 'cycling', 'parking', 'transportation']
  }
};
