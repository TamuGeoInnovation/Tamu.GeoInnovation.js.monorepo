import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';

export enum SERVICE_LOADING_LAYERS {
  SERVICE_SPACES = 'service-parking-spaces',
  SERVICE_LOTS = 'service-parking-lots'
}
const eventUrl = Connections.loadingZonesUrl;

export const ServiceLoadingDefinitions = {
  SERVICE_SPACES: {
    id: SERVICE_LOADING_LAYERS.SERVICE_SPACES,
    layerId: SERVICE_LOADING_LAYERS.SERVICE_SPACES,
    name: 'Service Parking Spaces',
    url: `${eventUrl}/0`
  },
  SERVICE_LOTS: {
    id: SERVICE_LOADING_LAYERS.SERVICE_LOTS,
    layerId: SERVICE_LOADING_LAYERS.SERVICE_LOTS,
    name: 'Service Parking Lots',
    url: `${eventUrl}/1`
  }
};

export const ServiceLoadingColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: ServiceLoadingDefinitions.SERVICE_SPACES.id,
    url: ServiceLoadingDefinitions.SERVICE_SPACES.url,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownPopupComponent,
    // The markdown popup reads only `name` and `description`, so the space's id, RNS number and level are composed into
    // its description, after its type; resolved into keys of their own they were never shown (#3808). A row whose field
    // is blank is left out. The templates come last: each entry reads only the ones resolved before it.
    popupDataResolutionStrategy: 'cumulative',
    popupData: {
      spaceType: {
        field: 'Spc_Type',
        collapsed: true
      },
      spaceId: {
        field: 'Spc_ID_Num',
        collapsed: true
      },
      rns: {
        field: 'RNS_Num',
        collapsed: true
      },
      garageLevel: {
        field: 'Garage_Lvl',
        collapsed: true
      },
      name: '{attributes.LotName}',
      description: `{attributes.spaceType}\nSpace: {attributes.spaceId}\nRNS number: {attributes.rns}\nLevel: {attributes.garageLevel}`
    },
    native: {
      outFields: ['*'],
      // The service holds every parking space on campus, 44,980, and its symbology draws only service and loading
      // spaces (427 on 26 November); the rest were loaded and never drawn, and the map took 104 to 162 s to finish
      // drawing (#3824, as #1897 found on two other maps). Same spaces drawn, and only those loaded.
      // `parking-spaces.spec.ts` in the smoke suite fails if the symbology starts drawing a type this leaves out.
      definitionExpression: `Spc_Type IN ('Loading', 'Serv')`
    }
  },
  {
    type: 'feature',
    id: ServiceLoadingDefinitions.SERVICE_LOTS.id,
    url: ServiceLoadingDefinitions.SERVICE_LOTS.url,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: {
        field: 'GIS.TS.ParkingLots.Name',
        collapsed: true
      },
      description: {
        field: 'GIS.TS.Lot_Notes.ServiceN',
        collapsed: true
      }
    },
    native: {
      outFields: ['*']
    }
  }
];

export const ServiceLoadingConfiguration: EventConfiguration = {
  id: 'service-loading',
  name: 'Service and Loading Zone Parking',
  applicationName: 'Service and Loading Zone Parking Map',
  shortApplicationName: 'Service & Loading',
  mapCenter: [-96.34731, 30.60543],
  basemap: 'campus-light',
  eventDates: [],
  zoom: 15
};

export const ServiceLoadingOptions: SpecialEventOptions = [];

export const ServiceLoadingTs: AggiemapCustomMapConfiguration = {
  configuration: ServiceLoadingConfiguration,
  options: ServiceLoadingOptions,
  sources: ServiceLoadingColdLayerSources,
  references: SERVICE_LOADING_LAYERS,
  type: 'general-map',
  discover: {
    id: ServiceLoadingConfiguration.id,
    name: ServiceLoadingConfiguration.name,
    description: 'Service and loading zone parking layers.',
    source: 'internal',
    type: 'parking',
    parkingCategory: 'business',
    keywords: ['service', 'loading', 'loading zone', 'parking']
  }
};
