import { LayerSource } from '@tamu-gisc/common/types';

import { EventPopups } from '../modules/popups/popups';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

export enum WOMENS_BASKETBALL_LAYERS {
  ACCESSIBLE_PARKING = 'womens-basketball-accessible-parking',
  PARKING_LOTS = 'womens-basketball-parking-lots'
}

/**
 * The map's new version, published so far only on the development GIS server (#2001): Accessible Parking
 * Spaces and Women's Basketball Event Parking Lots, and nothing else. Transportation Services dropped the
 * hourly visitor parking kiosks and the Safety First crosswalks from it. Titles, symbols and order are the
 * service's own.
 *
 * Drawn everywhere as of #2465: the production services are being republished to match, so these are the
 * map's only sources and the hourly visitor parking kiosks and Safety First crosswalks go with the old
 * ones.
 */
// The hosted view is reached through the ordinary connection, which `tsgisHost` resolves to the
// development host; Accessible Parking Spaces is 0 and the event lots are 1 on both.
const parkingUrl = Connections.womensBasketballUrl;

export const WomensBasketballLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: WOMENS_BASKETBALL_LAYERS.ACCESSIBLE_PARKING,
    url: `${parkingUrl}/0`,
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
    id: WOMENS_BASKETBALL_LAYERS.PARKING_LOTS,
    url: `${parkingUrl}/1`,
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

export const WomensBasketball_Configuration: EventConfiguration = {
  id: 'womens-basketball',
  name: "Women's Basketball",
  applicationName: "Women's Basketball Parking",
  shortApplicationName: "Women's Basketball Parking",
  eventDates: [
    '2026-11-02',
    '2026-11-05',
    '2026-11-07',
    '2026-11-16',
    '2026-11-18',
    '2026-11-21',
    '2026-12-06',
    '2026-12-15',
    '2026-12-17',
    '2026-12-22',
    '2026-12-31',
    '2027-01-10',
    '2027-01-21',
    '2027-01-28',
    '2027-01-31',
    '2027-02-07',
    '2027-02-22',
    '2027-02-25'
  ],
  scheduleUrl: 'https://12thman.com/sports/womens-basketball/schedule',
  zoom: 16,
  basemap: 'campus-light',
  // #3907: the centre of the map's own layers, the parking lots among them, as production answered them on
  // 28 November 2026. The men's basketball centre it shared ran the lots off the left of a phone's map. At 16 the layers
  // are about 269 by 272 pixels, so they fit a phone's map and a desktop's. `layer-in-view.spec.ts` checks both.
  mapCenter: [-96.3465, 30.60562],
  // Off because Megan, who looks after this map's service and asked for the men's refresh (#2558), asked on 30 October
  // 2026 that the Women's Basketball map not refresh (#2581). Her reason was not passed on with the request: ask her
  // before switching it on. The layers are listed so that switching it on is the whole change.
  gameDayRefresh: {
    enabled: false,
    layers: [WOMENS_BASKETBALL_LAYERS.ACCESSIBLE_PARKING, WOMENS_BASKETBALL_LAYERS.PARKING_LOTS]
  }
};

export const WomensBasketball_Options: SpecialEventOptions = [];

export const WomensBasketball_Ts: AggiemapCustomMapConfiguration = {
  type: 'special-event',
  configuration: WomensBasketball_Configuration,
  options: WomensBasketball_Options,
  // One schema everywhere (#2453, #2465). The athletics services are being republished so that
  // production carries what development already does, and the old production columns are abandoned.
  // This was the last of the ten sports still forked.
  sources: WomensBasketballLayerSources,
  references: WOMENS_BASKETBALL_LAYERS,
  discover: {
    id: WomensBasketball_Configuration.id,
    name: WomensBasketball_Configuration.name,
    description: "Transportation and parking information for Women's Basketball events.",
    source: 'internal',
    type: 'event',
    mapType: 'athletics',
    keywords: ['bike', 'womens-basketball', 'cycling', 'parking', 'transportation']
  }
};
