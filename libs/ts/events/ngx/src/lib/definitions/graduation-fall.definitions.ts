import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';
import esri = __esri;
import { EventPopups } from '../modules/popups/popups';

type FeatureNative = Extract<LayerSource, { type: 'feature' }>['native'];

// Drawn in this order, top first (docs/map-layers.md, "Drawing order"), as the map has drawn them: the road closures
// on top, and the lots at the bottom, whose fill would cover the rest (#2061).
enum GRADUATION_LAYERS {
  GRADUATION_ROAD_CLOSURES = 'graduation-road-closed',
  GRADUATION_ACCESSIBLE_PARKING = 'graduation-accessible-parking',
  GRADUATION_TRAFFIC_FLOW = 'graduation-traffic-flow',
  GRADUATION_EVENT_PARKING_LOTS = 'graduation-event-parking-lots'
}

// Republished on 28 October 2026 with the closures split out of the lots (#2530): 0 Accessible Parking, 1 Traffic
// Flow, 2 Road Closures, 3 Event Parking, on both environments.
const eventUrl = Connections.graduationParkingUrl;

const graduationParkingLabelingInfo = [
  {
    labelExpressionInfo: {
      expression: '$feature.name'
    },
    maxScale: 0,
    minScale: 0,
    useCodedValues: true,
    symbol: {
      type: 'text',
      color: [0, 0, 0, 255],
      haloColor: [255, 255, 255, 255],
      haloSize: 1.5,
      font: {
        family: 'Open Sans Semibold',
        size: 10,
        weight: 'bold'
      }
    }
  }
] as unknown as esri.LabelClassProperties[];

const GraduationColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: GRADUATION_LAYERS.GRADUATION_ACCESSIBLE_PARKING,
    url: `${eventUrl}/0`,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: {
      name: '{attributes.name}',
      description: '{attributes.description}'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  },
  {
    type: 'feature',
    id: GRADUATION_LAYERS.GRADUATION_TRAFFIC_FLOW,
    url: `${eventUrl}/1`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: '{attributes.name}',
      description: '{attributes.description}'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  },
  {
    type: 'feature',
    id: GRADUATION_LAYERS.GRADUATION_EVENT_PARKING_LOTS,
    url: `${eventUrl}/3`,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: {
      name: '{attributes.name}',
      description: '{attributes.description}'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*'],
      // The Event Parking layer (3) also holds the two road closures that layer 2 draws - Olsen Blvd and Reed Arena Loop,
      // with the same object ids and shapes - on both hosts: 15 features, 2 of them `type = 'Closure'`, measured on
      // 8 November 2026 (#2764). Without this filter every graduation map would draw them as parking as well. This
      // comment used to say development's view held none, and to remove the filter once production matched it; whether
      // that was ever true is unrecorded, and development holds them now, so the hosts agreeing is no reason to remove it.
      // Remove it only when the service stops storing them twice: when
      // `GraduationParking_view/FeatureServer/3/query?where=type='Closure'&returnCountOnly=true` answers 0 on both hosts.
      definitionExpression: `Type <> 'Closure'`,
      labelingInfo: graduationParkingLabelingInfo
    } as unknown as FeatureNative
  },
  {
    type: 'feature',
    id: GRADUATION_LAYERS.GRADUATION_ROAD_CLOSURES,
    url: `${eventUrl}/2`,
    popupComponent: EventPopups.MarkdownPopupComponent,
    popupData: {
      name: 'Road Closed',
      description: '{attributes.description}'
    },
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  }
];

// Fall 2026, from the registrar's own schedule (#2754):
// graduation.tamu.edu/ceremony-information/schedule/index.html
//
// The host moved: the aggie.tamu.edu path this used to cite is retired, and so was the link every
// commencement map showed visitors (#3278). Aggie One Stop answers both with its Page Not Found.
//
// These were left on December 2025 for eleven months. Nothing caught it: the labels carry no year,
// and 17 December really was a Wednesday in 2025, so the builder read as correct. The dates are
// configuration rather than a service, so the map went on loading and drawing and the smoke suite
// went on passing.
//
// December is Central Standard Time, so each value is 06:00Z, not May's 05:00Z (#2759).
const GRADUATION_DATES = [
  { eventDate: '2026-12-11', value: '2026-12-11T06:00:00.000Z', label: 'Friday, December 11th' },
  { eventDate: '2026-12-12', value: '2026-12-12T06:00:00.000Z', label: 'Saturday, December 12th' }
] as const;

export const GraduationConfiguration: EventConfiguration = {
  id: 'graduation-fall',
  name: 'Fall Commencement Ceremony',
  applicationName: 'Fall Commencement Transportation Map',
  shortApplicationName: 'Fall Commencement Map',
  introductionText: 'Get the best transportation and parking information for the fall commencement ceremonies.',
  eventDates: GRADUATION_DATES.map(({ eventDate }) => eventDate),
  eventDatesAre: 'one-occasion',
  scheduleUrl: 'https://graduation.tamu.edu/ceremony-information/index.html',
  mapCenter: [-96.34458, 30.60629],
  basemap: 'campus-light',
  zoom: 16
};

export const GraduationOptions: SpecialEventOptions = [
  {
    value: 'date',
    description:
      'Please select the day of your commencement or commissioning ceremony to provide the most accurate transportation and parking information.',
    shortDescription: 'Event Day',
    label: 'Event Day',
    choices: GRADUATION_DATES.map(({ value, label }) => ({ value, label })),
    effects: {
      layers: [
        {
          layerId: GRADUATION_LAYERS.GRADUATION_EVENT_PARKING_LOTS,
          conversions: GRADUATION_DATES.map(({ value }) => ({
            input: value,
            propOverrides: {
              visible: true
            }
          }))
        }
      ]
    }
  }
];

export const GraduationFallEventTs: AggiemapCustomMapConfiguration = {
  type: 'special-event',
  configuration: GraduationConfiguration,
  options: GraduationOptions,
  sources: GraduationColdLayerSources,
  references: GRADUATION_LAYERS,
  discover: {
    id: GraduationConfiguration.id,
    name: GraduationConfiguration.name,
    description: 'Transportation and parking information for fall graduation ceremonies.',
    source: 'internal',
    type: 'event',
    columnKey: 'fall',
    keywords: ['graduation', 'commencement', 'parking', 'transportation']
  }
};
