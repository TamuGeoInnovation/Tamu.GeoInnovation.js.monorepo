import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import { EventPopups } from '../modules/popups/popups';

type FeatureNative = Extract<LayerSource, { type: 'feature' }>['native'];

export enum FAMILY_WEEKEND_LAYERS {
  FRIDAY_PARKING_LOTS = 'family-weekend-friday-parking-lots',
  SATURDAY_PARKING_LOTS = 'family-weekend-saturday-parking-lots',
  SUNDAY_PARKING_LOTS = 'family-weekend-sunday-parking-lots'
}

const eventUrl = Connections.familyWeekendUrl;

export const FamilyWeekendDefinitions = {
  FRIDAY_PARKING_LOTS: {
    id: FAMILY_WEEKEND_LAYERS.FRIDAY_PARKING_LOTS,
    layerId: FAMILY_WEEKEND_LAYERS.FRIDAY_PARKING_LOTS,
    name: 'Friday Parking Lots',
    url: `${eventUrl}/0`
  },
  SATURDAY_PARKING_LOTS: {
    id: FAMILY_WEEKEND_LAYERS.SATURDAY_PARKING_LOTS,
    layerId: FAMILY_WEEKEND_LAYERS.SATURDAY_PARKING_LOTS,
    name: 'Saturday Parking Lots',
    url: `${eventUrl}/1`
  },
  SUNDAY_PARKING_LOTS: {
    id: FAMILY_WEEKEND_LAYERS.SUNDAY_PARKING_LOTS,
    layerId: FAMILY_WEEKEND_LAYERS.SUNDAY_PARKING_LOTS,
    name: 'Sunday Parking Lots',
    url: `${eventUrl}/2`
  }
};

export const FamilyWeekendColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: FamilyWeekendDefinitions.FRIDAY_PARKING_LOTS.id,
    url: FamilyWeekendDefinitions.FRIDAY_PARKING_LOTS.url,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    visible: false,
    listMode: 'show',
    native: {
      outFields: ['*']
    }
  },
  {
    type: 'feature',
    id: FamilyWeekendDefinitions.SATURDAY_PARKING_LOTS.id,
    url: FamilyWeekendDefinitions.SATURDAY_PARKING_LOTS.url,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    visible: false,
    listMode: 'show',
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  },
  {
    type: 'feature',
    id: FamilyWeekendDefinitions.SUNDAY_PARKING_LOTS.id,
    url: FamilyWeekendDefinitions.SUNDAY_PARKING_LOTS.url,
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    visible: false,
    listMode: 'show',
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  }
];

const FAMILY_WEEKEND_DATES = [
  {
    eventDate: '2026-04-10',
    value: '2026-04-10T05:00:00.000Z',
    label: 'Friday, April 10th',
    layerId: FAMILY_WEEKEND_LAYERS.FRIDAY_PARKING_LOTS
  },
  {
    eventDate: '2026-04-11',
    value: '2026-04-11T05:00:00.000Z',
    label: 'Saturday, April 11th',
    layerId: FAMILY_WEEKEND_LAYERS.SATURDAY_PARKING_LOTS
  },
  {
    eventDate: '2026-04-12',
    value: '2026-04-12T05:00:00.000Z',
    label: 'Sunday, April 12th',
    layerId: FAMILY_WEEKEND_LAYERS.SUNDAY_PARKING_LOTS
  }
] as const;

/**
 * A date whose lots the map's own centre cuts off opens on them instead (#3962). Friday's lots, centred on as
 * production answered them on 29 November 2026, ran off a phone's map at the map's centre; at this one they are in
 * view at both widths, at the same zoom. Saturday and Sunday keep the map's centre.
 */
const FAMILY_WEEKEND_VIEWS: Partial<Record<string, { center: [number, number]; zoom: number }>> = {
  '2026-04-10T05:00:00.000Z': { center: [-96.34023, 30.61016], zoom: 16 }
};

export const FamilyWeekendConfiguration: EventConfiguration = {
  id: 'family-weekend-2026',
  name: 'Family Weekend',
  applicationName: 'Family Weekend Transportation Map',
  shortApplicationName: 'Family Weekend Map',
  introductionText: 'Get the best parking information for',
  eventDates: FAMILY_WEEKEND_DATES.map(({ eventDate }) => eventDate),
  scheduleUrl: 'https://familyweekend.tamu.edu/',
  mapCenter: [-96.3405, 30.61114],
  zoom: 16
};

export const FamilyWeekendOptions: SpecialEventOptions = [
  {
    value: 'date',
    description:
      'To best provide you with the most accurate parking information, please select the day you plan to attend Family Weekend.',
    shortDescription: 'Event Day',
    label: 'Event Day',
    choices: FAMILY_WEEKEND_DATES.map(({ value, label }) => ({ value, label, mapView: FAMILY_WEEKEND_VIEWS[value] })),
    effects: {
      layers: FAMILY_WEEKEND_DATES.map(({ layerId, value }) => ({
        layerId,
        conversions: [{ input: value, propOverrides: { visible: true } }]
      }))
    }
  }
];

export const FamilyWeekendTs: AggiemapCustomMapConfiguration = {
  configuration: FamilyWeekendConfiguration,
  options: FamilyWeekendOptions,
  sources: FamilyWeekendColdLayerSources,
  references: FAMILY_WEEKEND_LAYERS,
  type: 'special-event',
  discover: {
    id: FamilyWeekendConfiguration.id,
    name: FamilyWeekendConfiguration.name,
    description: 'Transportation and parking information for Family Weekend.',
    source: 'internal',
    type: 'event',
    columnKey: 'spring',
    keywords: ['family', 'weekend', 'parking', 'shuttles', 'transportation']
  }
};
