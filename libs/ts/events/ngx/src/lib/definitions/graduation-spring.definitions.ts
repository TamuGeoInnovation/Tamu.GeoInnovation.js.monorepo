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

// May is Central Daylight Time, so each value is 05:00Z, not December's 06:00Z (#2759).
//
// Spring 2027, from the registrar's schedule (graduation.tamu.edu/ceremony-information/schedule/) as read on 14 December
// 2026: "May 12-15, 2027", times "TBD", Reed Arena, for both the bachelor's and the graduate ceremonies. One choice per
// day of that range, Wednesday to Saturday, as 2026's were (#4197).
const GRADUATION_DATES = [
  { eventDate: '2027-05-12', value: '2027-05-12T05:00:00.000Z', label: 'Wednesday, May 12th' },
  { eventDate: '2027-05-13', value: '2027-05-13T05:00:00.000Z', label: 'Thursday, May 13th' },
  { eventDate: '2027-05-14', value: '2027-05-14T05:00:00.000Z', label: 'Friday, May 14th' },
  { eventDate: '2027-05-15', value: '2027-05-15T05:00:00.000Z', label: 'Saturday, May 15th' }
] as const;

export const GraduationConfiguration: EventConfiguration = {
  id: 'graduation-spring',
  name: 'Spring Commencement Ceremony',
  applicationName: 'Spring Commencement Transportation Map',
  shortApplicationName: 'Spring Commencement Map',
  introductionText: 'Get the best transportation and parking information for the spring commencement ceremonies.',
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
            propOverrides: { visible: true }
          }))
        }
      ]
    }
  }
];

export const GraduationSpringEventTs: AggiemapCustomMapConfiguration = {
  type: 'special-event',
  configuration: GraduationConfiguration,
  options: GraduationOptions,
  sources: GraduationColdLayerSources,
  references: GRADUATION_LAYERS,
  discover: {
    id: GraduationConfiguration.id,
    name: GraduationConfiguration.name,
    description: 'Transportation and parking information for spring graduation ceremonies.',
    source: 'internal',
    type: 'event',
    columnKey: 'spring',
    keywords: ['graduation', 'commencement', 'parking', 'transportation'],

    // Eighth in the Quick Links block, which renders in two columns filling row by row, so eight is four to a column
    // (#4175). Spring rather than Fall because Fall 2026's ceremonies, 11 and 12 December, had passed by the time it
    // was decided, and this is the next university ceremony (#4176).
    //
    // THIS ONE IS SEASONAL, AND IT IS THE ONLY SEASONAL ENTRY IN THAT BLOCK. Once `GRADUATION_DATES` above have passed
    // it is a prominent link, on All Maps and on every category page, to an event that has happened, and nothing in the
    // repository notices a commencement date passing (#2754). Move it to the next ceremony after the spring ones.
    showInQuickLinks: true,
    quickLinkOrder: 8
  }
};
