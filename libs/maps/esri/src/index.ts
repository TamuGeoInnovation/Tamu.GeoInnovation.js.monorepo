// The ArcGIS runtime version this workspace runs (#1219, #1844).
export * from './lib/esri-runtime';

export * from './lib/popup-reference';
export * from './lib/highlights';
export * from './lib/geographic';

// Reads ArcGIS objects changed in place into a signal, for OnPush templates (#1673).
export * from './lib/arcgis-signal';

// A map view's events as an observable, in place of the fromEventPattern wrapper written by hand (#3493).
export * from './lib/view-event';

// A reactiveUtils.watch as an observable, the observable half of arcgisSignal (#3592).
export * from './lib/watch-as-observable';

export * from './lib/services/module-provider/module-provider.service';

export * from './lib/services/map/map.service';
export * from './lib/services/map/map-probe';
export * from './lib/services/map/portal-symbology';
export * from './lib/services/map/picture-marker-size';
export * from './lib/services/map/minimum-marker-size';

// The one place a basemap's base layer is built from its definition (#2477, #2536).
export * from './lib/services/map/basemap-layers';

// The construction hatch every campus basemap draws, in place of the one its tiles lost (#2459, #2532).
export * from './lib/services/map/construction-hatch';

export * from './lib/services/layer-sources/layer-sources.service';
export * from './lib/components/esri-map/esri-map.component';

// Our compass, placed in a map's slot beside Esri's zoom and locate (#1853, #1949).
export * from './lib/components/map-compass/map-compass.component';

// A polygon drawn, seen and changed on a map, its corners in and out as latitudes and longitudes (#3078).
export * from './lib/components/polygon-editor/polygon-editor.component';
