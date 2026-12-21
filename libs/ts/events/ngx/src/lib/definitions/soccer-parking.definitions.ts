import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import { EventPopups } from '../modules/popups/popups';

export enum SOCCER_PARKING_LAYERS {
  ACCESSIBLE_PARKING = 'soccer-parking-accessible-parking',
  PARKING_LOTS = 'soccer-parking-lots'
}

const eventUrl = Connections.soccerParkingUrl;

export const SoccerParkingDefinitions = {
  PARKING: {
    id: SOCCER_PARKING_LAYERS.PARKING_LOTS,
    layerId: SOCCER_PARKING_LAYERS.PARKING_LOTS,
    name: 'Soccer Event Parking Lots',
    url: `${eventUrl}/2`
  },
  ACCESSIBLE_PARKING: {
    id: SOCCER_PARKING_LAYERS.ACCESSIBLE_PARKING,
    layerId: SOCCER_PARKING_LAYERS.ACCESSIBLE_PARKING,
    name: 'Accessible Parking Spaces',
    url: `${eventUrl}/1`
  }
};

/**
 * Soccer's layers (#2143, #2606).
 *
 * The GIS team republished this map as a hosted view with **two** layers - Accessible Parking Spaces and the
 * event lots - having removed the visitor kiosk and the crosswalk ("Safety First") layers, and production
 * serves that view today.
 *
 * **These are the map's only sources.** A second list sat above this one until #2606, holding the four-layer
 * version's indexes and `definitionExpression`s. Nothing sent it: `sources:` points here, and these entries are
 * written out rather than derived, so the old list reached no request at all. It read as broken when measured
 * against production, which is the only thing it ever did.
 *
 * The indexes below are the view's own. `eventUrl` resolves to the right host, because `tsgisHost` in
 * `connections.ts` does.
 */
export const SoccerParkingLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: SoccerParkingDefinitions.ACCESSIBLE_PARKING.id,
    url: `${eventUrl}/0`,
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
    id: SoccerParkingDefinitions.PARKING.id,
    url: `${eventUrl}/1`,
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

export const SoccerParkingConfiguration: EventConfiguration = {
  id: 'soccer-parking',
  name: 'Soccer',
  applicationName: 'Soccer Parking',
  shortApplicationName: 'Soccer Parking',
  introductionText: 'Parking and transportation information for Texas A&M soccer events.',
  eventDates: [
    '2026-08-05',
    '2026-08-22',
    '2026-08-27',
    '2026-09-03',
    '2026-09-06',
    '2026-09-24',
    '2026-09-27',
    '2026-10-15',
    '2026-10-18',
    '2026-11-01'
  ],
  // Raised on the main map through the week before each match and on the day, as Baseball's is (#1437).
  toast: {
    id: 'soccer-parking-notification',
    title: 'Soccer Parking Map Available',
    message: 'Heading to a soccer match? Click me to open the Soccer Parking Map for event and accessible parking.',
    imgUrl: './assets/images/icons/sports/Soccer.png',
    imgAltText: 'Soccer Icon',
    acknowledge: true,
    action: {
      type: 'internal',
      value: '/events/soccer-parking'
    }
  },
  scheduleUrl: 'https://12thman.com/sports/soccer/schedule',
  // Centred on the event lots' own extent (#1501), as the Soccer Event Parking Lots layer answers it on production
  // (27 November 2026: -96.34548 to -96.33988, 30.60385 to 30.60802). The centre was Outdoor Track Parking's, 250 metres
  // south-west, which ran the lots off a phone's map. At 15 (1:9,028) they are about 260 by 230 pixels, clear of a 375 pixel phone;
  // at 16 they would not be. `layer-in-view.spec.ts` checks this on a desktop and a phone.
  zoom: 15,
  basemap: 'campus-light',
  mapCenter: [-96.34268, 30.60593]
};

export const SoccerParkingOptions: SpecialEventOptions = [];

const SoccerParkingLayerReferences: Record<string, string> = {
  ACCESSIBLE_PARKING: SOCCER_PARKING_LAYERS.ACCESSIBLE_PARKING,
  PARKING_LOTS: SOCCER_PARKING_LAYERS.PARKING_LOTS
};

export const SoccerParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: SoccerParkingConfiguration,
  options: SoccerParkingOptions,
  // One schema everywhere (#2453). The athletics services are being republished so that production
  // carries what development already does, and the old production columns are abandoned - so the
  // two-schema fork this map carried is gone and every environment reads these sources. The array the
  // old production sources lived in went with #2606: nothing sent it, and its indexes and filters had
  // stopped matching any service.
  sources: SoccerParkingLayerSources,
  references: SoccerParkingLayerReferences,
  discover: {
    id: SoccerParkingConfiguration.id,
    name: SoccerParkingConfiguration.name,
    description: 'Parking and transportation information for Texas A&M soccer events.',
    source: 'internal',
    type: 'parking',
    mapType: 'athletics',
    keywords: ['soccer', 'parking', 'visitor', 'accessible', 'crosswalk']
  }
};
