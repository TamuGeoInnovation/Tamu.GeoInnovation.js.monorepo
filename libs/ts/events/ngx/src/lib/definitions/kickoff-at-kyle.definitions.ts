import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import { EventPopups } from '../modules/popups/popups';

export enum KICKOFF_AT_KYLE_LAYERS {
  PARKING = 'kickoff-at-kyle-parking'
}

const eventUrl = Connections.kickoffAtKyleUrl;

const KickoffAtKyleEventDefinitions = {
  KICKOFF_AT_KYLE_PARKING: {
    id: KICKOFF_AT_KYLE_LAYERS.PARKING,
    layerId: KICKOFF_AT_KYLE_LAYERS.PARKING,
    name: 'Kickoff at Kyle Parking',
    url: `${eventUrl}/0`
  }
};

export const KickoffAtKyleColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: KickoffAtKyleEventDefinitions.KICKOFF_AT_KYLE_PARKING.id,
    title: KickoffAtKyleEventDefinitions.KICKOFF_AT_KYLE_PARKING.name,
    url: KickoffAtKyleEventDefinitions.KICKOFF_AT_KYLE_PARKING.url,
    // Deliberately the popup without directions. The routing service backing "Directions To Here"
    // is unpublished (gis.it.tamu.edu/arcgis/rest/services/Routing returns no services) and is
    // being rewritten with no ETA, so the directions variant would ship a button that cannot work.
    // See #1003, which covers hiding the directions UI everywhere else.
    popupComponent: EventPopups.MarkdownPopupComponent,
    // Lots carry `name` (lot numbers such as "97", "100a") and `description` ("Free Event Parking",
    // "Reserved Event Parking").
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

export const KickoffAtKyleConfiguration: EventConfiguration = {
  id: 'kickoff-at-kyle',
  name: 'Kickoff at Kyle',
  applicationName: 'Kickoff at Kyle Transportation Map',
  shortApplicationName: 'Kickoff at Kyle Map',
  introductionText: 'Get the best transportation and logistics information for Kickoff at Kyle.',
  eventDates: ['2026-10-02'],
  series: '150th',
  // Centre derived from the service extent (WGS84): x -96.34988..-96.33725,
  // y 30.60111..30.61305 -- roughly 1.2km across. Zoom set one level tighter than that extent
  // would suggest, so the lots fill the view rather than sitting small in the middle.
  // #3907: then moved east by half the side panel's width, so the lots sit in the middle of the part of a desktop's map
  // the panel leaves clear; centred on the extent alone they ran under the panel. At 16 they are about 588 by 647
  // pixels, larger than a phone's map. `layer-in-view.spec.ts` checks the desktop.
  mapCenter: [-96.3397, 30.60708],
  zoom: 16,
  basemap: 'campus-light',
  toast: {
    id: 'kickoff-at-kyle-notification',
    title: 'Kickoff at Kyle Transportation Map Available',
    message:
      'Attending Kickoff at Kyle? Click me to open the Kickoff at Kyle Transportation Map to get the best logistics and transportation information!',
    acknowledge: true,
    action: {
      type: 'internal',
      value: '/events/kickoff-at-kyle'
    }
  }
};

export const KickoffAtKyleOptions: SpecialEventOptions = [];

export const KickoffAtKyleTs: AggiemapCustomMapConfiguration = {
  configuration: KickoffAtKyleConfiguration,
  options: KickoffAtKyleOptions,
  sources: KickoffAtKyleColdLayerSources,
  references: KICKOFF_AT_KYLE_LAYERS,
  type: 'special-event',
  discover: {
    id: KickoffAtKyleConfiguration.id,
    name: KickoffAtKyleConfiguration.name,
    description: 'Transportation and parking information for Kickoff at Kyle.',
    source: 'internal',
    // Visible so the map reaches the All Maps search and Upcoming Events list. Note the sibling
    // 150th Opening Ceremony map, which shares this date, is deliberately hidden until the event is
    // announced -- if the same applies here, set this to false.
    visible: true,
    type: 'event',
    // The 150th anniversary is over and will not come back (Kickoff at Kyle, 2 October 2026), so its map is retired (#2068):
    // its address opens the ended page, and it is listed nowhere. Retired rather than deleted, so an old link
    // still explains itself.
    status: 'retired',
    // Listed on Campus Events and on the 150th Anniversary page. Both, not either:
    // these are campus events that also belong to the anniversary set.
    mapTypes: ['campus', '150'],
    columnKey: 'fall',
    keywords: ['kickoff', 'kyle', 'kyle field', 'parking', 'transportation', '150', '150th']
  }
};
