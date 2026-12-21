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

export enum HS_GRADUATION_LAYERS {
  ARRIVAL_GROUP = 'hs-graduation-arrival-group',
  ACCESSIBLE_BUS_PARKING = 'hs-graduation-accessible-bus-parking',
  ARRIVAL_ROUTES = 'hs-graduation-arrival-routes',
  ARRIVAL_PARKING = 'hs-graduation-arrival-parking',
  DEPARTURE_GROUP = 'hs-graduation-departure-group',
  DEPARTURE_ROUTES = 'hs-graduation-departure-routes',
  TRAFFIC_ADVISORIES = 'hs-graduation-traffic-advisories',
  DEPARTURE_PARKING = 'hs-graduation-departure-parking'
}

// Written out here rather than built by a shared helper (#4073): a line with an arrowhead where it ends,
// so a route shows its direction of travel. Every route in every definition is drawn this way, and each
// definition now states its own - #4067, a map's file is the record of what that map is.
const eventUrl = Connections.hsGraduationUrl;

const HsGraduationEventDefinitions = {
  ARRIVAL_GROUP: {
    id: HS_GRADUATION_LAYERS.ARRIVAL_GROUP,
    name: 'Arrival',
    url: `${eventUrl}/0`
  },
  ACCESSIBLE_BUS_PARKING: {
    id: HS_GRADUATION_LAYERS.ACCESSIBLE_BUS_PARKING,
    name: 'Accessible/Bus Parking',
    url: `${eventUrl}/1`
  },
  ARRIVAL_ROUTES: {
    id: HS_GRADUATION_LAYERS.ARRIVAL_ROUTES,
    name: 'Arrival Recommended Routes',
    url: `${eventUrl}/2`
  },
  ARRIVAL_PARKING: {
    id: HS_GRADUATION_LAYERS.ARRIVAL_PARKING,
    name: 'High School Graduation Parking',
    url: `${eventUrl}/3`
  },
  DEPARTURE_GROUP: {
    id: HS_GRADUATION_LAYERS.DEPARTURE_GROUP,
    name: 'Departure',
    url: `${eventUrl}/4`
  },
  DEPARTURE_ROUTES: {
    id: HS_GRADUATION_LAYERS.DEPARTURE_ROUTES,
    name: 'Departure Recommended Routes',
    url: `${eventUrl}/5`
  },
  TRAFFIC_ADVISORIES: {
    id: HS_GRADUATION_LAYERS.TRAFFIC_ADVISORIES,
    name: 'Departure Traffic Advisories',
    url: `${eventUrl}/6`
  },
  DEPARTURE_PARKING: {
    id: HS_GRADUATION_LAYERS.DEPARTURE_PARKING,
    name: 'Parking/Closures',
    url: `${eventUrl}/7`
  }
};

const HsGraduationLayerReferences: Record<string, string> = {
  ARRIVAL_GROUP: HS_GRADUATION_LAYERS.ARRIVAL_GROUP,
  DEPARTURE_GROUP: HS_GRADUATION_LAYERS.DEPARTURE_GROUP
};

export const HsGraduationColdLayerSources: LayerSource[] = [
  {
    type: 'group',
    id: HsGraduationEventDefinitions.ARRIVAL_GROUP.id,
    title: HsGraduationEventDefinitions.ARRIVAL_GROUP.name,
    visible: true,
    listMode: 'show',
    sources: [
      {
        type: 'feature',
        id: HsGraduationEventDefinitions.ARRIVAL_PARKING.id,
        title: HsGraduationEventDefinitions.ARRIVAL_PARKING.name,
        url: HsGraduationEventDefinitions.ARRIVAL_PARKING.url,
        popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
        popupData: {
          name: { field: 'Type' },
          description: { field: 'description' }
        },
        visible: true,
        listMode: 'show',
        native: {
          outFields: ['*']
        }
      },
      {
        type: 'feature',
        id: HsGraduationEventDefinitions.ARRIVAL_ROUTES.id,
        title: HsGraduationEventDefinitions.ARRIVAL_ROUTES.name,
        url: HsGraduationEventDefinitions.ARRIVAL_ROUTES.url,
        popupComponent: EventPopups.MarkdownPopupComponent,
        popupData: {
          name: { field: 'name' },
          description: { field: 'description' }
        },
        visible: true,
        listMode: 'show',
        native: {
          outFields: ['*'],
          // The MapServer and its portal item publish no arrow symbol (the service flattens it to a plain
          // 15-pt line); remove when the service is republished as a hosted view with the arrows (#1803).
          renderer: {
            type: 'unique-value',
            field: 'name',
            uniqueValueInfos: [
              {
                value: 'Fast Route',
                label: 'Fast Route',
                symbol: {
                  type: 'simple-line',
                  color: 'rgb(56, 168, 0)',
                  width: 2,
                  marker: { type: 'line-marker', style: 'arrow', color: 'rgb(56, 168, 0)', placement: 'end' }
                }
              },
              {
                value: 'Expect Delays',
                label: 'Expect Delays',
                symbol: {
                  type: 'simple-line',
                  color: 'rgb(230, 0, 0)',
                  width: 2,
                  marker: { type: 'line-marker', style: 'arrow', color: 'rgb(230, 0, 0)', placement: 'end' }
                }
              }
            ]
          } as unknown as esri.UniqueValueRendererProperties
        } as unknown as FeatureNative
      },
      {
        type: 'feature',
        id: HsGraduationEventDefinitions.ACCESSIBLE_BUS_PARKING.id,
        title: HsGraduationEventDefinitions.ACCESSIBLE_BUS_PARKING.name,
        url: HsGraduationEventDefinitions.ACCESSIBLE_BUS_PARKING.url,
        popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
        popupData: {
          name: { field: 'name' },
          description: { field: 'description' }
        },
        visible: true,
        listMode: 'show',
        native: {
          outFields: ['*']
        }
      }
    ],
    native: {
      listMode: 'hide-children'
    }
  },
  {
    type: 'group',
    id: HsGraduationEventDefinitions.DEPARTURE_GROUP.id,
    title: HsGraduationEventDefinitions.DEPARTURE_GROUP.name,
    visible: true,
    listMode: 'show',
    sources: [
      {
        type: 'feature',
        id: HsGraduationEventDefinitions.DEPARTURE_PARKING.id,
        title: HsGraduationEventDefinitions.DEPARTURE_PARKING.name,
        url: HsGraduationEventDefinitions.DEPARTURE_PARKING.url,
        popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
        popupData: {
          name: { field: 'Type' },
          description: { field: 'description' }
        },
        visible: true,
        listMode: 'show',
        native: {
          outFields: ['*']
        }
      },
      {
        type: 'feature',
        id: HsGraduationEventDefinitions.TRAFFIC_ADVISORIES.id,
        title: HsGraduationEventDefinitions.TRAFFIC_ADVISORIES.name,
        url: HsGraduationEventDefinitions.TRAFFIC_ADVISORIES.url,
        popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
        popupData: {
          name: { field: 'name' },
          description: { field: 'description' }
        },
        visible: true,
        listMode: 'show',
        native: {
          outFields: ['*']
        }
      },
      {
        type: 'feature',
        id: HsGraduationEventDefinitions.DEPARTURE_ROUTES.id,
        title: HsGraduationEventDefinitions.DEPARTURE_ROUTES.name,
        url: HsGraduationEventDefinitions.DEPARTURE_ROUTES.url,
        popupComponent: EventPopups.MarkdownPopupComponent,
        popupData: {
          name: { field: 'Notes' },
          description: { field: 'description' }
        },
        visible: true,
        listMode: 'show',
        native: {
          outFields: ['*'],
          // The MapServer and its portal item publish no arrow symbol (the service flattens it to a plain
          // 15-pt line); remove when the service is republished as a hosted view with the arrows (#1803).
          renderer: {
            type: 'unique-value',
            field: 'name',
            uniqueValueInfos: [
              {
                value: 'Departing - Recommended Route',
                label: 'Departing - Recommended Route',
                symbol: {
                  type: 'simple-line',
                  color: 'rgb(56, 168, 0)',
                  width: 2,
                  marker: { type: 'line-marker', style: 'arrow', color: 'rgb(56, 168, 0)', placement: 'end' }
                }
              }
            ]
          } as unknown as esri.UniqueValueRendererProperties
        } as unknown as FeatureNative
      }
    ],
    native: {
      listMode: 'hide-children'
    }
  }
];

export const HsGraduationConfiguration: EventConfiguration = {
  id: 'hs-graduation-2026',
  name: 'High School Graduation',
  applicationName: 'High School Graduation Transportation Map',
  shortApplicationName: 'High School Graduation Map',
  introductionText: 'Get the best transportation and parking information for the high school graduation ceremonies.',
  eventDates: ['2026-05-22', '2026-05-23'],
  eventDatesAre: 'one-occasion',
  // Centred on the traffic advisories and the parking together (#3907), as the layers answer them on production
  // (28 November 2026: advisories -96.34849 to -96.34436, 30.597 to 30.60859; arrival and departure parking -96.34992 to
  // -96.33981, 30.60007 to 30.60992). The centre was the parking's, so the advisories ran 140 pixels off the bottom of a
  // desktop's map; centred on the advisories alone, the parking ran off its top. Together they are about 470 by 700
  // pixels at 15 (1:9,028), clear of a desktop's map. A phone's is too short for both at this zoom, as it was before.
  // `layer-in-view.spec.ts` checks both on a desktop.
  mapCenter: [-96.34487, 30.60346],
  zoom: 15,
  basemap: 'campus-light',
  legendAllowVisibilityToggle: true
};

export const HsGraduationOptions: SpecialEventOptions = [];

export const HsGraduationTs: AggiemapCustomMapConfiguration = {
  type: 'special-event',
  configuration: HsGraduationConfiguration,
  sources: HsGraduationColdLayerSources,
  options: HsGraduationOptions,
  references: HsGraduationLayerReferences,
  discover: {
    id: HsGraduationConfiguration.id,
    name: HsGraduationConfiguration.name,
    description: 'Transportation and parking information for high school graduation ceremonies.',
    source: 'internal',
    type: 'event',
    columnKey: 'spring',
    keywords: ['high school', 'graduation', 'parking', 'transportation']
  }
};
