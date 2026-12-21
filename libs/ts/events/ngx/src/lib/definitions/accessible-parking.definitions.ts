import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum ACCESSIBLE_PARKING_LAYERS {
  ACCESSIBLE_PARKING_SPACE = 'Accessible Parking Space'
}

const eventUrl = Connections.accessibleParkingUrl;

export const AccessibleParkingDefinitions = {
  ACCESSIBLE_PARKING_SPACE: {
    id: ACCESSIBLE_PARKING_LAYERS.ACCESSIBLE_PARKING_SPACE,
    layerId: ACCESSIBLE_PARKING_LAYERS.ACCESSIBLE_PARKING_SPACE,
    name: 'Accessible Parking Space',
    url: `${eventUrl}/0`
  }
};

export const AccessibleParkingColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: AccessibleParkingDefinitions.ACCESSIBLE_PARKING_SPACE.id,
    url: AccessibleParkingDefinitions.ACCESSIBLE_PARKING_SPACE.url,
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*'],
      // The service holds every parking space on campus, about 45,000, and its symbology draws only
      // these two types; the rest were loaded and never drawn, which left the map drawing for minutes
      // on ArcGIS 5.1 (#1897). Same spaces drawn, and only those loaded. Remove it if the service is
      // republished with accessible spaces only. `parking-spaces.spec.ts` in the smoke suite fails if
      // the symbology starts drawing a type this leaves out.
      definitionExpression: `spc_type IN ('H/C', 'Visitor H/C')`
    }
  }
];

export const AccessibleParkingConfiguration: EventConfiguration = {
  id: 'accessible-parking',
  name: 'Accessible Parking',
  applicationName: 'Accessible Parking Map',
  shortApplicationName: 'Accessible Parking',
  mapCenter: [-96.34731, 30.60543],
  basemap: 'campus-light',
  eventDates: [],
  zoom: 15
};

export const AccessibleParkingOptions: SpecialEventOptions = [];

export const AccessibleParkingTs: AggiemapCustomMapConfiguration = {
  configuration: AccessibleParkingConfiguration,
  options: AccessibleParkingOptions,
  sources: AccessibleParkingColdLayerSources,
  references: ACCESSIBLE_PARKING_LAYERS,
  type: 'general-map',
  discover: {
    id: AccessibleParkingConfiguration.id,
    name: AccessibleParkingConfiguration.name,
    description: 'Accessible parking spaces.',
    source: 'internal',
    type: 'parking',
    parkingCategory: 'general',
    showInQuickLinks: true,
    quickLinkOrder: 4,
    keywords: ['accessible', 'parking', 'handicap', 'ada']
  }
};
