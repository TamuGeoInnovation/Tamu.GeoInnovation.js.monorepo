import { LayerSource } from '@tamu-gisc/common/types';
import { Connections } from '@tamu-gisc/aggiemap/ngx/common';

import { Popups } from '@tamu-gisc/aggiemap/ngx/popups';
import {
  AggiemapCustomMapConfiguration,
  EventConfiguration,
  SpecialEventOptions
} from '../interfaces/special-event.interface';

import esri = __esri;

import { EventPopups } from '../modules/popups/popups';

export enum TS_MAIN_PARKING_LAYERS {
  ROUTE_STOP_START_POINTS = 'Route Stop/Start Points',
  CAMPUS_STOPS = 'Campus Stops',
  CONSTRUCTION = 'Construction',
  VISITOR_KIOSKS = 'Visitor Kiosks',
  LINE_PAINT = 'Line Paint',
  PARKING_LOTS = 'Parking Lots',
  RNS_SPACES = 'RNS Spaces'
}

const eventUrl = Connections.tsMainUrl;

export const TsMainParkingDefinitions = {
  ROUTE_STOP_START_POINTS: {
    id: TS_MAIN_PARKING_LAYERS.ROUTE_STOP_START_POINTS,
    layerId: TS_MAIN_PARKING_LAYERS.ROUTE_STOP_START_POINTS,
    name: 'Route Stop/Start Points',
    url: `${eventUrl}/1`
  },
  CAMPUS_STOPS: {
    id: TS_MAIN_PARKING_LAYERS.CAMPUS_STOPS,
    layerId: TS_MAIN_PARKING_LAYERS.CAMPUS_STOPS,
    name: 'Campus Stops',
    url: `${eventUrl}/2`
  },
  CONSTRUCTION: {
    id: TS_MAIN_PARKING_LAYERS.CONSTRUCTION,
    layerId: TS_MAIN_PARKING_LAYERS.CONSTRUCTION,
    name: 'Construction',
    url: Connections.constructionUrl
  },
  VISITOR_KIOSKS: {
    id: TS_MAIN_PARKING_LAYERS.VISITOR_KIOSKS,
    layerId: TS_MAIN_PARKING_LAYERS.VISITOR_KIOSKS,
    name: 'Visitor Kiosks',
    url: `${eventUrl}/4`
  },
  LINE_PAINT: {
    id: TS_MAIN_PARKING_LAYERS.LINE_PAINT,
    layerId: TS_MAIN_PARKING_LAYERS.LINE_PAINT,
    name: 'Line Paint',
    url: `${eventUrl}/5`
  },
  PARKING_LOTS: {
    id: TS_MAIN_PARKING_LAYERS.PARKING_LOTS,
    layerId: TS_MAIN_PARKING_LAYERS.PARKING_LOTS,
    name: 'Parking Lots',
    url: Connections.tsParkingLotsUrl
  },
  RNS_SPACES: {
    id: TS_MAIN_PARKING_LAYERS.RNS_SPACES,
    layerId: TS_MAIN_PARKING_LAYERS.RNS_SPACES,
    name: 'RNS Spaces',
    url: `${eventUrl}/7`
  }
};

type FeatureNative = Extract<LayerSource, { type: 'feature' }>['native'];

export const TsMainParkingColdLayerSources: LayerSource[] = [
  {
    type: 'feature',
    id: TsMainParkingDefinitions.ROUTE_STOP_START_POINTS.id,
    url: TsMainParkingDefinitions.ROUTE_STOP_START_POINTS.url,
    visible: true,
    listMode: 'show',
    native: {
      outFields: ['*'],
      labelsVisible: false
    } as unknown as FeatureNative
  },
  {
    type: 'feature',
    id: TsMainParkingDefinitions.CAMPUS_STOPS.id,
    url: TsMainParkingDefinitions.CAMPUS_STOPS.url,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    popupData: {
      name: {
        field: 'StopName',
        collapsed: true
      },
      description: 'Route: {attributes.Route}'
    },
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  },

  {
    type: 'feature',
    id: TsMainParkingDefinitions.CONSTRUCTION.id,
    title: TsMainParkingDefinitions.CONSTRUCTION.name,
    url: TsMainParkingDefinitions.CONSTRUCTION.url,
    visible: true,
    listMode: 'show',
    popupComponent: Popups.ConstructionPopupComponent,
    native: {
      outFields: ['*']
      // Override the hosted service's own per-owner unique-value renderer so this map
      // keeps showing a single, undifferentiated orange/red hatch for all construction.
    } as unknown as FeatureNative
  },

  {
    type: 'feature',
    id: TsMainParkingDefinitions.VISITOR_KIOSKS.id,
    url: TsMainParkingDefinitions.VISITOR_KIOSKS.url,
    visible: true,
    listMode: 'show',
    popupComponent: EventPopups.MarkdownWDirectionsPopupComponent,
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  },

  {
    type: 'feature',
    id: TsMainParkingDefinitions.PARKING_LOTS.id,
    url: TsMainParkingDefinitions.PARKING_LOTS.url,
    visible: true,
    listMode: 'show',

    popupComponent: EventPopups.MarkdownPopupComponent,
    popupDataResolutionStrategy: 'cumulative',
    popupData: {
      lotName: { field: 'GIS.TS.ParkingLots.Name', collapsed: true },

      total: { field: 'GIS.TS.SPC_PNT_CNT.Total', collapsed: true },
      loading: { field: 'GIS.TS.SPC_PNT_CNT.Loading', collapsed: true },
      regular: { field: 'GIS.TS.SPC_PNT_CNT.Reg', collapsed: true },
      reserved: { field: 'GIS.TS.SPC_PNT_CNT.RNS', collapsed: true },
      other: { field: 'GIS.TS.SPC_PNT_CNT.Other', collapsed: true },
      accessible: { field: 'GIS.TS.SPC_PNT_CNT.DVS', collapsed: true },
      motorcycle: { field: 'GIS.TS.SPC_PNT_CNT.M_C', collapsed: true },
      timed: { field: 'GIS.TS.SPC_PNT_CNT.Timed', collapsed: true },
      service: { field: 'GIS.TS.SPC_PNT_CNT.Serv', collapsed: true },
      ub: { field: 'GIS.TS.SPC_PNT_CNT.UB', collapsed: true },
      visitor: { field: 'GIS.TS.SPC_PNT_CNT.Visitor', collapsed: true },
      visitorHc: { field: 'GIS.TS.SPC_PNT_CNT.Visitor_H_C', collapsed: true },
      rv: { field: 'GIS.TS.SPC_PNT_CNT.RV', collapsed: true },

      notes: { field: 'GIS.TS.Lot_Data.Lot_Notes', collapsed: true },

      name: '{attributes.lotName}',
      description:
        `Lot Name: {attributes.lotName}\n` +
        `Total Number of Parking: {attributes.total}\n\n` +
        `Number of Loading: {attributes.loading}\n` +
        `Number of Reg (Regular): {attributes.regular}\n` +
        `Number of RNS (Reserved): {attributes.reserved}\n` +
        `Number of Other: {attributes.other}\n` +
        `Number of Accessible: {attributes.accessible}\n` +
        `Number of M/C (Motorcycle): {attributes.motorcycle}\n` +
        `Number of Timed: {attributes.timed}\n` +
        `Number of Serv (Service): {attributes.service}\n` +
        `Number of UB: {attributes.ub}\n` +
        `Number of Visitor: {attributes.visitor}\n` +
        `Number of Visitor H/C: {attributes.visitorHc}\n` +
        `Number of RV: {attributes.rv}\n\n` +
        `---\n\n` +
        `Notes: {attributes.notes}`
    },

    native: {
      outFields: ['*'],
      popupEnabled: true
    } as unknown as FeatureNative
  },

  {
    type: 'feature',
    id: TsMainParkingDefinitions.LINE_PAINT.id,
    url: TsMainParkingDefinitions.LINE_PAINT.url,
    visible: true,
    listMode: 'hide',
    native: {
      outFields: ['*']
    } as unknown as FeatureNative
  },

  // RNS Spaces is drawn by the service, not by a FeatureLayer, so its labels are the ones Transportation
  // Services maintain in ArcGIS Pro (#4105).
  //
  // The layer was a FeatureLayer carrying 268 lines of hand-written `labelingInfo`, and every one of its
  // faults followed from that. A label symbol has one `angle`, so the classes picked between four fixed
  // angles on `Rotation < 180` instead of using each stall’s own rotation; `deconflictionStrategy:
  // 'none' was set on most of them, so the labels overlapped; the catch-all classes labelled any feature
  // with a space number populated, which includes about 1,060 garage spaces drawn on top of one another,
  // because there was no `Spc_Type2 <> 'Garage'` filter; and several designations the service labels
  // - visitor numbers, 30 minute, University Business, Police, RV - had no class at all.
  //
  // None of that could be fixed by editing the classes, because the service’s labels are Maplex labels
  // with Python label expressions: the REST layer returns `labelingInfo: null`, so a FeatureLayer has
  // nothing to inherit and the only way to draw them was to re-write them. A MapImageLayer asks the server
  // to draw the layer, which draws its labels too - rotated per stall, deconflicted, and filtered to the
  // designations the service labels. Verified against the service’s own `export` at lot 104 before the
  // change (the images are on the pull request).
  //
  // Two things follow from it that are worth knowing rather than rediscovering:
  //
  // - **Label changes Transportation make in Pro now appear when they republish**, with no change here.
  //   That is the point of it; a hard-coded symbol with no reason beside it is indistinguishable from an
  //   oversight, which is how 95 of them accumulated (#1028, #1508). See `docs/map-layers.md`.
  // - **The ~45,000-point FeatureLayer is gone from this map.** It had no `minScale`, so the view held
  //   every point at every scale. On ArcGIS 5.1 a FeatureLayer view over about 30,000 features never stops
  //   `updating` (#1867, #909), which is why the main map keeps its own copy off. A MapImageLayer holds no
  //   features at all.
  //
  // The scale gate comes from the service as well: layer 7 declares `minScale: 1200`, so the server draws
  // nothing above 1:1200 and the hand-written `minScale` on each label class is not needed either.
  //
  // Nothing queries or opens a popup on this layer - it had no `popupComponent` - so there is no
  // FeatureLayer kept alongside for that, as Break-Summer and NSC keep one. If one is ever needed, it goes
  // back with `labelsVisible: false` and a `minScale`, never with labels of its own.
  {
    type: 'map-image',
    id: TsMainParkingDefinitions.RNS_SPACES.id,
    title: TsMainParkingDefinitions.RNS_SPACES.name,
    url: eventUrl,
    visible: true,
    listMode: 'show',
    // A map image layer's labels are part of the image the server draws, so they sit wherever the layer
    // sits. A feature layer's are drawn in the view's own label pass, above everything, which is why the
    // hand-written ones showed from the bottom of the group. Without this the service's labels came back
    // correct and were invisible underneath the opaque Parking Lots fill. `layerIndex` cannot do it: the
    // map image layer is the cheapest of the seven to make, so it settles first and `Map.add()` clamps
    // its index to the bottom of the group every time (#1805, #4105).
    drawAbove: TsMainParkingDefinitions.PARKING_LOTS.id,
    native: {
      sublayers: [
        {
          id: 7,
          title: TsMainParkingDefinitions.RNS_SPACES.name,
          visible: true,
          popupEnabled: false,
          listMode: 'hide'
        } as unknown as esri.SublayerProperties
      ]
    } as unknown as esri.MapImageLayerProperties
  }
];

export const TsMainParkingConfiguration: EventConfiguration = {
  id: 'ts-main-parking',
  name: 'Campus Main Parking',
  applicationName: 'Campus Main Parking',
  shortApplicationName: 'Main Parking',
  mapCenter: [-96.34731, 30.60543],
  basemap: 'campus-light',
  eventDates: [],
  zoom: 15
};

export const TsMainParkingOptions: SpecialEventOptions = [];

export const TsMainParkingTs: AggiemapCustomMapConfiguration = {
  type: 'general-map',
  configuration: TsMainParkingConfiguration,
  options: TsMainParkingOptions,
  sources: TsMainParkingColdLayerSources,
  references: TS_MAIN_PARKING_LAYERS,
  discover: {
    id: TsMainParkingConfiguration.id,
    name: TsMainParkingConfiguration.name,
    description: 'Main parking map with lot information.',
    source: 'internal',
    type: 'parking',
    showInQuickLinks: true,
    quickLinkOrder: 2,
    keywords: ['main', 'parking', 'map', 'lots', 'construction', 'bus', 'kiosk', 'rns', 'line paint']
  }
};
