import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import esri = __esri;
import { EventPopups } from '../modules/popups/popups';

export enum BREAK_SUMMER_LAYERS {
  BREAK_SUMMER_DRAW = 'break-summer-parking-lots-draw',
  BREAK_SUMMER_LOTS = 'Break-Summer Parking Lots'
}

const eventUrl = Connections.breakSummerParkingUrl;

export const BreakSummerDefinitions = {
  BREAK_SUMMER_LOTS: {
    id: BREAK_SUMMER_LAYERS.BREAK_SUMMER_LOTS,
    layerId: BREAK_SUMMER_LAYERS.BREAK_SUMMER_LOTS,
    name: 'Break-Summer Parking Lots',
    url: `${eventUrl}/0`
  }
};

type FeatureNative = Extract<LayerSource, { type: 'feature' }>['native'];
export const BreakSummerColdLayerSources: LayerSource[] = [
  {
    type: 'map-image',
    id: BREAK_SUMMER_LAYERS.BREAK_SUMMER_DRAW,
    title: 'Break-Summer Parking Lots',
    url: eventUrl,
    visible: true,
    listMode: 'hide',
    native: {
      sublayers: [
        {
          id: 0,
          title: 'Break-Summer Parking Lots',
          visible: true,
          popupEnabled: false
        } as unknown as esri.SublayerProperties
      ]
    } as unknown as esri.MapImageLayerProperties
  },
  {
    type: 'feature',
    id: BreakSummerDefinitions.BREAK_SUMMER_LOTS.id,
    url: BreakSummerDefinitions.BREAK_SUMMER_LOTS.url,
    visible: true,
    listMode: 'show',

    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: {
        field: 'GIS.TS.ParkingLots.Name',
        collapsed: true
      },
      description: {
        field: 'GIS.TS.Lot_Notes.BreakN',
        collapsed: true
      }
    },

    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  }
];

/**
 * The dates in `sidebarInfo` are Transportation Services' own published break and summer dates, and are
 * theirs to change: they are not derived from anything and no service carries them. They were a year stale
 * from September 2026 until #4103, when customer service reps asked for them more than once.
 *
 * `break-summer.definitions.spec.ts` fails if the list leaves the academic year these cover, so the next
 * time they go stale a test says so rather than a visitor.
 */
export const BreakSummerConfiguration: EventConfiguration = {
  id: 'break-summer',
  name: 'Break / Summer',
  applicationName: 'Break / Summer Transportation Map',
  shortApplicationName: 'Break / Summer Map',
  mapCenter: [-96.34731, 30.60543],
  eventDates: [],
  zoom: 16,
  basemap: 'campus-light',
  defaultLayerOverrides: {
    'surface-lots-layer': {
      popupComponent: null
    }
  },
  sidebarInfo: {
    sections: [
      {
        heading: 'Break Parking',
        subheading: '(night permits valid all day)',
        items: [
          'Sept. 7, 2026 – Labor Day',
          'Nov. 26 – 27, 2026 – Thanksgiving Break',
          'Dec. 14, 2026 – Jan. 18, 2027 – Winter Break',
          'Jan. 18, 2027 – MLK',
          'Mar. 15 – 19, 2027 – Spring Break',
          'May 12 – 31, 2027',
          'Aug. 16 – 27, 2027'
        ]
      },
      {
        heading: 'Summer Parking',
        subheading: '(night permits NOT valid during the day)',
        items: ['June 1, 2027 – Aug. 15, 2027']
      }
    ]
  }
};

export const BreakSummerOptions: SpecialEventOptions = [];

export const BreakSummerParkingTs: AggiemapCustomMapConfiguration = {
  configuration: BreakSummerConfiguration,
  options: BreakSummerOptions,
  sources: BreakSummerColdLayerSources,
  type: 'special-event',
  references: BREAK_SUMMER_LAYERS,

  discover: {
    id: BreakSummerConfiguration.id,
    name: BreakSummerConfiguration.name,
    description: 'Parking lot authorization information for Break and Summer.',
    source: 'internal',
    type: 'parking',
    parkingCategory: 'permit',
    mapType: 'parking',
    showInQuickLinks: true,
    quickLinkOrder: 7,
    keywords: ['break', 'summer', 'parking', 'permit']
  }
};
