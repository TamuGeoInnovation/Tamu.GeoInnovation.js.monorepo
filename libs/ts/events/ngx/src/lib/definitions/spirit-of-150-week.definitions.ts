import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import { EventPopups } from '../modules/popups/popups';

export enum SPIRIT_OF_150_WEEK_LAYERS {
  CAKE_ICE_CREAM = 'spirit-of-150-week-cake-ice-cream'
}

const eventUrl = Connections.spiritOf150WeekUrl;

export const SpiritOf150WeekDefinitions = {
  CAKE_ICE_CREAM: {
    id: SPIRIT_OF_150_WEEK_LAYERS.CAKE_ICE_CREAM,
    layerId: SPIRIT_OF_150_WEEK_LAYERS.CAKE_ICE_CREAM,
    name: 'Cake & Ice Cream Locations',
    url: `${eventUrl}/0`
  }
};

export const SpiritOf150WeekLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: SpiritOf150WeekDefinitions.CAKE_ICE_CREAM.id,
    url: SpiritOf150WeekDefinitions.CAKE_ICE_CREAM.url,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: '{attributes.name}',
      description: `{attributes.description}`
    },
    visible: true,
    listMode: 'show',
    legend: {
      mode: 'renderer-symbol',
      preserveAspectRatio: true,
      fit: 'contain',
      width: 24,
      height: 30
    },
    native: {
      outFields: ['*']
    }
  } as unknown as LayerSource
];

export const SpiritOf150WeekConfiguration: EventConfiguration = {
  id: 'spirit-of-150-week',
  name: '150 Cake & Ice Cream',
  applicationName: '150 Cake & Ice Cream Map',
  shortApplicationName: '150 Cake & Ice Cream',
  eventDates: ['2026-10-05'],
  // The anniversary's events share its icon in their notices (EVENT_SERIES_ICONS), as Kickoff at Kyle's does.
  series: '150th',
  zoom: 14,
  basemap: 'campus-light',
  mapCenter: [-96.34683, 30.61039],
  // Raised on the main map through the week before the event and on the day (#1437).
  toast: {
    id: 'spirit-of-150-week-notification',
    title: '150 Cake & Ice Cream Map Available',
    message:
      'Celebrating with cake and ice cream? Click me to open the 150 Cake & Ice Cream Map to find every location on campus.',
    acknowledge: true,
    action: {
      type: 'internal',
      value: '/events/spirit-of-150-week'
    }
  }
};

export const SpiritOf150WeekOptions: SpecialEventOptions = [];

export const SpiritOf150WeekTs: AggiemapCustomMapConfiguration = {
  configuration: SpiritOf150WeekConfiguration,
  options: SpiritOf150WeekOptions,
  sources: SpiritOf150WeekLayerSources,
  references: SPIRIT_OF_150_WEEK_LAYERS,
  type: 'special-event',
  discover: {
    id: SpiritOf150WeekConfiguration.id,
    name: SpiritOf150WeekConfiguration.name,
    description: 'Cake and ice cream locations across campus on 5 October.',
    source: 'internal',
    type: 'event',
    // The 150th anniversary is over and will not come back (Spirit of 150 Week, 5 October 2026), so its map is retired (#2068):
    // its address opens the ended page, and it is listed nowhere. Retired rather than deleted, so an old link
    // still explains itself.
    status: 'retired',
    // Listed on Campus Events and on the 150th Anniversary page. Both, not either:
    // these are campus events that also belong to the anniversary set.
    mapTypes: ['campus', '150'],
    columnKey: 'fall',
    // 'spirit' and 'week' are kept deliberately: the event was announced under the old name,
    // so anyone searching for it that way should still find it (#1142).
    keywords: ['cake', 'ice cream', '150', 'spirit', 'week', 'celebration']
  }
};
