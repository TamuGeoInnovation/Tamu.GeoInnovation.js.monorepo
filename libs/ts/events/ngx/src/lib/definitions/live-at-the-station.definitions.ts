import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';

export enum LIVE_AT_THE_STATION_LAYERS {
  PARKING = 'live-at-the-station-parking'
}

const eventUrl = Connections.liveAtTheStationUrl;

const LiveAtTheStationEventDefinitions = {
  LIVE_AT_THE_STATION_PARKING: {
    id: LIVE_AT_THE_STATION_LAYERS.PARKING,
    layerId: LIVE_AT_THE_STATION_LAYERS.PARKING,
    name: 'Live at the Station Parking',
    url: `${eventUrl}/0`
  }
};

export const LiveAtTheStationColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: LiveAtTheStationEventDefinitions.LIVE_AT_THE_STATION_PARKING.id,
    title: LiveAtTheStationEventDefinitions.LIVE_AT_THE_STATION_PARKING.name,
    url: LiveAtTheStationEventDefinitions.LIVE_AT_THE_STATION_PARKING.url,
    // Deliberately the popup without directions. The routing service behind "Directions To Here"
    // is unpublished (gis.it.tamu.edu/arcgis/rest/services/Routing returns no services) and is
    // being rewritten with no ETA, so the directions variant would ship a button that cannot
    // work. The share/copy field is preserved either way. See #1003.
    popupComponent: EventPopups.MarkdownPopupComponent,
    // The service's lots carry `name` (e.g. "Lot 62", "WCG") and `description` (e.g.
    // "$30 Paid Parking/Any Valid Texas A&M Permit"), matching the popup's expected bindings.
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

export const LiveAtTheStationConfiguration: EventConfiguration = {
  id: 'live-at-the-station',
  name: 'Live at the Station',
  applicationName: 'Live at the Station Transportation Map',
  shortApplicationName: 'Live at the Station Map',
  introductionText: 'Get the best transportation and logistics information for Live at the Station.',
  eventDates: ['2026-11-07'],
  // Centre and zoom derived from the service extent (WGS84): x -96.34978 to -96.33616,
  // y 30.60427 to 30.61259 -- roughly 1.3km across.
  mapCenter: [-96.34297, 30.60843],
  zoom: 14,
  basemap: 'campus-light',
  toast: {
    id: 'live-at-the-station-notification',
    title: 'Live at the Station Transportation Map Available',
    message:
      'Attending Live at the Station? Click me to open the Live at the Station Transportation Map to get the best logistics and transportation information!',
    imgUrl: './assets/images/icons/musical.png',
    imgAltText: 'Live at the Station Icon',
    acknowledge: true,
    action: {
      type: 'internal',
      value: '/events/live-at-the-station'
    }
  }
};

export const LiveAtTheStationOptions: SpecialEventOptions = [];

export const LiveAtTheStationTs: AggiemapCustomMapConfiguration = {
  configuration: LiveAtTheStationConfiguration,
  options: LiveAtTheStationOptions,
  sources: LiveAtTheStationColdLayerSources,
  references: LIVE_AT_THE_STATION_LAYERS,
  type: 'special-event',
  discover: {
    id: LiveAtTheStationConfiguration.id,
    name: LiveAtTheStationConfiguration.name,
    description: 'Transportation and logistics information for Live at the Station.',
    source: 'internal',
    // Unlike most one-off event maps, this was left visible: `getUpcomingApplications()` reads
    // `getVisibleInternalDiscoverApplications()`, so a hidden map never reaches the Upcoming Events
    // list on All Maps. #993 asks for this event to be listed there.
    visible: true,
    type: 'event',
    // The event was cancelled before it happened (#1995), so this retires while its date is still in
    // the future - unlike every other retired map here, which retired after its event was over.
    // Retiring rather than deleting keeps the definition readable if the concert is rescheduled.
    status: 'retired',
    // Listed on Campus Events and on the 150th Anniversary page. Both, not either:
    // these are campus events that also belong to the anniversary set.
    mapTypes: ['campus', '150'],
    columnKey: 'fall',
    keywords: ['live at the station', 'concert', 'station', 'parking', 'transportation']
  }
};
