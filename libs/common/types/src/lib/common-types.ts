import esri = __esri;

/**
 * Basic representation of a geographic point with longitude (x) and latitude(y) values
 *
 * @export
 */
export interface Point {
  latitude: number;
  longitude: number;
}

//
// Base Symbol Typings
//
type CIMSymbol = { type: 'cim' } & esri.CIMSymbolProperties;

type SimpleFillSymbol = { type: 'simple-fill' } & esri.SimpleFillSymbolProperties;

type PictureFillSymbol = { type: 'picture-fill' } & esri.PictureFillSymbolProperties;

type SimpleLineSymbol = { type: 'simple-line' } & esri.SimpleLineSymbolProperties;

type SimpleMarkerSymbol = { type: 'simple-marker' } & esri.SimpleMarkerSymbolProperties;

type PictureMarkerSymbol = { type: 'picture-marker' } & esri.PictureMarkerSymbolProperties;

type Point3DSymbol = { type: 'point-3d' } & esri.PointSymbol3DProperties;

type Line3DSymbol = { type: 'line-3d' } & esri.LineSymbol3DProperties;

type Polygon3DSymbol = { type: 'polygon-3d' } & esri.PolygonSymbol3DProperties;

type Mesh3DSymbol = { type: 'mesh-3d' } & esri.MeshSymbol3DProperties;

type Label3DSymbol = { type: 'label-3d' } & esri.LabelSymbol3DProperties;

type TextSymbol = { type: 'text' } & esri.TextSymbolProperties;

type WebStyleSymbol = { type: 'web-style' } & esri.WebStyleSymbolProperties;

//
// Autocasting Symbol Typings
//
interface FillSymbolAutoCastOptions {
  symbol: (SimpleFillSymbol & esri.SimpleFillSymbolProperties) | (PictureFillSymbol & esri.PictureFillSymbolProperties);
}

interface LineSymbolAutoCastOptions {
  symbol: SimpleLineSymbol & esri.SimpleLineSymbolProperties;
}

interface MarkerSymbolAutoCastOptions {
  symbol:
    (SimpleMarkerSymbol & esri.SimpleMarkerSymbolProperties) | (PictureMarkerSymbol & esri.PictureMarkerSymbolProperties);
}

interface Symbol3DAutoCastOptions {
  symbol:
    | (Point3DSymbol & esri.PointSymbol3DProperties)
    | (Line3DSymbol & esri.LineSymbol3DProperties)
    | (Polygon3DSymbol & esri.PolygonSymbol3DProperties)
    | (Mesh3DSymbol & esri.MeshSymbol3DProperties)
    | (Label3DSymbol & esri.LabelSymbol3DProperties);
}

interface TextSymbolAutoCastOptions {
  symbol: TextSymbol & esri.TextSymbolProperties;
}

interface WebStyleSymbolAutoCastOptions {
  symbol: WebStyleSymbol & esri.WebStyleSymbolProperties;
}

// A renderer's CIM symbol, as the others are wrapped. The union named the bare symbol, so a simple renderer with a
// CIM symbol could not be declared without a cast (#2532).
interface CIMSymbolAutoCastOptions {
  symbol: CIMSymbol;
}

type AutoCastSymbols =
  | CIMSymbolAutoCastOptions
  | FillSymbolAutoCastOptions
  | LineSymbolAutoCastOptions
  | MarkerSymbolAutoCastOptions
  | Symbol3DAutoCastOptions
  | TextSymbolAutoCastOptions
  | WebStyleSymbolAutoCastOptions;

//
// Renderer Typings
//

/**
 * Auto-castable class break renderer interface inheriting most of the Esri Class Break Renderer properties except some which
 * are overwritten where they support auto-casting.
 */
type ClassBreakRendererNativeOptions = Omit<esri.ClassBreaksRendererProperties, 'backgroundFillSymbol'> & {
  type: 'class-breaks';
  backgroundFillSymbol?: SimpleFillSymbol | PictureFillSymbol | Polygon3DSymbol;
};

/**
 * Auto-castable dot density renderer interface inheriting most of the Esri Dot Density Renderer properties except some which
 * are overwritten where they support auto-casting.
 */
type DotDensityRendererNativeOptions = Omit<esri.DotDensityRendererProperties, 'visualVariables'> & {
  type: 'dot-density';
  visualVariables?: esri.VisualVariableProperties[];
};

/**
 * Auto-castable heatmanp renderer options, inheriting Esri's Heatmap Renderer properties.
 */
type HeatmapRendererNativeOptions = esri.HeatmapRendererProperties & { type: 'heatmap' };
/**
 * Auto-castable simple renderer interface inheriting most of the Esri Simple Renderer properties except some which
 * are overwritten where they support auto-casting.
 */
type SimpleRendererNativeOptions = Omit<esri.SimpleRendererProperties, 'symbol'> & {
  type: 'simple';
} & AutoCastSymbols;

/**
 * Auto-castable unique value interface inheriting most of the Esri Unique Value Renderer properties except some which are overwritten
 * where they support auto-casting.
 */
type UniqueValueRendererNativeOptions = Omit<
  esri.UniqueValueRendererProperties,
  'backgroundFillSymbol' | 'uniqueValueInfos'
> & {
  type: 'unique-value';
  backgroundFillSymbol?: SimpleFillSymbol | PictureFillSymbol | Polygon3DSymbol;
  // ArcGIS 4.31's typings give a unique value's symbol as the abstract `SymbolProperties`, which has no `type`,
  // so a symbol to be autocast from its `type` did not compile (#1845).
  uniqueValueInfos?: (Omit<esri.UniqueValueInfoProperties, 'symbol'> & {
    symbol?:
      | esri.SymbolProperties
      | SimpleFillSymbol
      | PictureFillSymbol
      | SimpleLineSymbol
      | SimpleMarkerSymbol
      | PictureMarkerSymbol
      | TextSymbol
      | Point3DSymbol
      | Line3DSymbol
      | Polygon3DSymbol
      | Mesh3DSymbol
      | Label3DSymbol
      | WebStyleSymbol;
  })[];
};

type RendererAutoCastNativeOptions =
  | ClassBreakRendererNativeOptions
  | DotDensityRendererNativeOptions
  | SimpleRendererNativeOptions
  | HeatmapRendererNativeOptions
  | UniqueValueRendererNativeOptions;

export interface IRemoteLayerService {
  /**
   * URL for the layer service
   *
   * If the service contains multiple layers, point to the sub layer that will be added. For example:
   *
   * `http://source.com/to/layer/0`
   */
  url: string;
}

//
// Layer Source Type Typings
//

export interface FeatureLayerSourceProperties extends IRemoteLayerService {
  type: 'feature';

  native?: Omit<esri.FeatureLayerProperties, 'renderer' | 'labelingInfo'> & {
    labelingInfo?: ({ symbol?: TextSymbol | Label3DSymbol } & Omit<esri.LabelClassProperties, 'symbol'>)[];
    renderer?: RendererAutoCastNativeOptions;
  };
}

export interface SceneLayerSourceProperties extends IRemoteLayerService {
  type: 'scene';

  native?: Omit<esri.SceneLayerProperties, 'renderer'> & { renderer?: RendererAutoCastNativeOptions };
}

export interface GeoJSONLayerSourceProperties extends IRemoteLayerService {
  type: 'geojson';

  native?: Omit<esri.GeoJSONLayerProperties, 'renderer'> & { renderer?: RendererAutoCastNativeOptions };
}

export interface MapImageLayerSourceProperties extends IRemoteLayerService {
  type: 'map-image';

  native?: esri.MapImageLayerProperties;
}

/**
 * Represents a vector tile basemap layer, such as a custom `VectorTileServer` service used as the
 * basemap for a satellite-campus map (Galveston, McAllen, DC, etc.), where the layer's own tile
 * schema and style are defined server-side rather than composed of individually stylable features.
 */
export interface VectorTileLayerSourceProperties extends IRemoteLayerService {
  type: 'vector-tile';

  native?: esri.VectorTileLayerProperties;

  /** Style layers to turn off once the style loads, by id (#2459). */
  hiddenStyleLayers?: string[];
}

export interface CSVLayerSourceProperties extends IRemoteLayerService {
  type: 'csv';

  native?: Omit<esri.CSVLayerProperties, 'renderer'> & { renderer?: RendererAutoCastNativeOptions };
}

export interface GraphicLayerSourceProperties {
  type: 'graphics';

  /**
   * Graphics used in the creation of the layer
   */
  graphics?: esri.Graphic[];
  native?: esri.GraphicsLayerProperties;
}

export interface GroupLayerSourceProperties {
  type: 'group';

  /**
   * Collection of layer sources that will be casted into their respective layer types and added to the
   * group layer construction.
   */
  sources?: LayerSource[];

  /**
   * Show the group in the layer list as a heading only: no visibility toggle of its own, with each
   * child toggled independently. The group layer is kept visible so its children can draw.
   */
  listHeading?: boolean;

  /**
   * Native group layer properties.
   */
  native?: esri.GroupLayerProperties;
}

interface PortalMapServerLayerSourceProperties {
  type: 'map-server';

  /**
   * Portal service base URL. The schema for the service will be pulled and all layers contained in the definition
   * will be loaded.
   *
   * Example: https://service.domain/arcgis/rest/services/Folder/Folder/MapServer
   */
  url: string;

  native?: {
    /**
     * Default group layer properties appended to all group layers found in the service.
     */
    defaultGroupLayerProperties?: esri.GroupLayerProperties;

    /**
     * Default feature layer properties appended to all feature layers found in the service.
     */
    defaultFeatureLayerProperties?: esri.FeatureLayerProperties & { popupComponent?: unknown };
  };
}

/**
 * Represents an statically unknown layer source type. The casted layer type will be determined by
 * the API since this layer source is resolved using `Layer.fromArcGISServerUrl`.
 */
interface UnknownLayerSourceProperties {
  type: 'unknown';

  /**
   * Portal service base URL. The schema for the service will be pulled and all layers contained in the definition
   * will be loaded.
   *
   * Example: https://service.domain/arcgis/rest/services/Folder/Folder/MapServer
   */
  url: string;

  native?: { [key: string]: boolean | number | string };
}

export type LayerSourceType =
  | FeatureLayerSourceProperties
  | SceneLayerSourceProperties
  | GeoJSONLayerSourceProperties
  | CSVLayerSourceProperties
  | GraphicLayerSourceProperties
  | GroupLayerSourceProperties
  | MapImageLayerSourceProperties
  | VectorTileLayerSourceProperties
  | PortalMapServerLayerSourceProperties
  | UnknownLayerSourceProperties;

/**
 * Describes the properties for each layer source used by a layer factory to add layers to the map as required.
 */
export type LayerSource = LayerSourceType & {
  /**
   * Unique value used to reference a particular layer source.
   *
   * Value will also be used as the internal layer id.
   */
  id: string;

  /**
   * Display value used for UI representation.
   *
   * Optional: left out, the layer shows the name its service publishes, which is the name its
   * owner chose. Set it only where the service cannot supply a usable name - see docs/map-layers.md.
   */
  title?: string;

  /**
   * Determines whether the layer will be listed by the layer component.
   *
   * Defaults to `'show'`
   */
  listMode?: 'show' | 'hide';

  /**
   * Short text the layer list shows after the layer's title, such as an event's date.
   */
  listNote?: string;

  /**
   * Why a development build reads this layer from production: the development server cannot serve it to a browser.
   * The layer list marks the layer with it. Set by aggiemap's `markReadFromProduction`, from the same list its
   * connections pin by, and only on a development build - never by hand (#2744).
   */
  readFromProduction?: string;

  /**
   * Determines whether the layer will be loaded on application load.
   *
   * A layer can be listed as "show" but not load on init. This will enable layer lazy-loading,
   * meaning layers will only load when requested.
   *
   * Defaults to `true`
   *
   * @deprecated Property has no function since implementation of esri's LayerListViewModel.
   *
   * Prefer the use of the `visible` property to control the initial visibility of the layer.
   * Do note that layer visibility still ads the layer to the map, but it will not be rendered until the layer is visible.
   * There is no support for lazy loading layers at the moment.
   */
  loadOnInit?: boolean;

  /**
   * Current visible state for a layer.
   *
   * Will default to true;
   */
  visible?: boolean;

  /**
   * Determines whether this layer is essential and should always be added to the map,
   * regardless of specific layer requests or filtering.
   *
   * Essential layers are typically foundational layers like base buildings, roads,
   * or other infrastructure that provide necessary context for the map.
   *
   * If layer visibility is set to `false`, it will be overridden in favor of `true`
   *
   * Defaults to `false`
   */
  essential?: boolean;

  /**
   * Template that is shows when a feature from this layer is selected.
   *
   * If a template is not provided, a popup will not be shown.
   */
  popupTemplate?: esri.PopupTemplateProperties;

  popupComponent?: unknown;

  /**
   * Object with dot notation keys that will be used to populate the popup template.
   *
   * If the feature selected contains the same keys, they will be overwritten in favor of the defined popupData.
   */
  popupData?: Record<
    string,
    | string
    | {
        /**
         * Key used to reference the value in the feature attributes.
         */
        field: string;

        /**
         * Describes if the `field` is a flat property or a nested property.
         *
         * Some objects carry key paths with dot (.) delimiters but are not part of a nested object and should be treated as flat properties.
         *
         * Example: "GIS.TS.SpEv_Lot_Notes.WBasketballN" as a fully qualified key in the attributes object.
         */
        collapsed?: boolean;

        /**
         * Formats the resolved value before it is written back into `attributes`.
         *
         * `date` renders an epoch-millisecond value as a long date. ArcGIS returns
         * `esriFieldTypeDate` fields as epoch milliseconds, so without this a template
         * expression substitutes the raw number instead of a readable date.
         */
        format?: 'date';
      }
  >;

  /**
   * Controls how popupData entries are resolved.
   *
   * `independent` resolves each entry only against the feature's original attributes.
   * `cumulative` also allows later entries to reference popupData values resolved earlier in the same object.
   *
   * Defaults to `independent`.
   */
  popupDataResolutionStrategy?: 'independent' | 'cumulative';

  /**
   * Legend items that are shown disabled in the legend as the layer visibility is on/off
   *
   * @deprecated Legend items are now rendered through the legend view model
   */
  legendItems?: LegendItem[];

  /**
   * If provided, will add layer to map with index. This allows layer ordering to prevent occlusion or
   * modify layer overlap.
   */
  layerIndex?: number;

  /**
   * If provided, keeps this layer drawn above the layer with this id, whatever order the two finish
   * loading in.
   *
   * `layerIndex` cannot do this. A map's layers are added one at a time as each is made, so the order
   * they end up in is the order their promises settle, and `Map.add()` clamps an index to the
   * collection's current length - a layer that settles first goes to the bottom of the group however
   * high an index it asks for (#1805, #4105).
   *
   * Needed when a layer's labels have to sit above a filled layer. A feature layer's labels are drawn
   * in the view's own label pass, above everything, so it can sit anywhere; a map image layer's labels
   * are part of the image the server draws, so they obey layer order like any other pixels.
   */
  drawAbove?: string;

  /**
   * String used to categorize layers in like groups.
   *
   * @deprecated Categorization is now done through group layers
   */
  category?: string;

  /**
   * Optional auth info used to register with the ArcGIS JS API's Identity Manager for accessing
   * protected resources.
   */
  auth?: LayerSourceAuthInfo;

  /**
   * Optional opt-in override that controls how the layer's icons are rendered in the legend.
   *
   * Without this property, the legend keeps its existing default behavior (the ArcGIS-generated
   * preview is used as-is). Set this when the service-provided icon swatch is visually inconsistent
   * (for example, stretched non-square picture markers) and the layer needs targeted control over
   * its legend icons.
   */
  legend?: LayerLegendOverride;

  /**
   * Draws every feature the layer selects with the symbol its service gives the class with this label,
   * in place of the service's renderer, which is otherwise used as published.
   *
   * An override (docs/map-layers.md), for a service whose renderer's values have gone stale against its
   * data, so that it draws nothing the layer holds (#1992). It keeps the owner's symbol and drops only
   * the stale test; the layer's definition expression decides what is drawn. Say beside it which values
   * are stale. A class the service no longer has leaves the layer as the service draws it.
   */
  symbolFromServiceClass?: string;

  /**
   * Draws every point marker the layer's renderer has at least this many points across, keeping everything else about
   * it - colour, outline, shape, classes - as the portal item or the service publishes it.
   *
   * An override (docs/map-layers.md), for a service whose marker is too small to see (#2081). A marker already this
   * size or larger is left alone, so it stops doing anything once the service publishes one that can be seen. Say
   * beside it what the service publishes and the issue asking for it to be fixed.
   */
  minimumMarkerSize?: number;
};

/**
 * Per-layer legend icon override applied by the legend component when present on a `LayerSource`.
 *
 * Designed as an opt-in escape hatch so existing legends remain unchanged. When provided, the
 * legend component uses the chosen `mode` to resolve the icon source and applies the supplied
 * sizing/fit hints to the rendered `<img>`.
 */
export interface LayerLegendOverride {
  /**
   * Source used to resolve the legend icon for this layer.
   *
   * - `'arcgis'` (default): use the ArcGIS-generated legend preview/source unchanged.
   * - `'renderer-symbol'`: pull the icon URL directly from the layer's renderer (picture-marker
   *   symbols on simple/unique-value renderers). Falls back to `'arcgis'` when no URL is available.
   * - `'custom-src'`: use the explicit URL provided in `src`.
   */
  mode?: 'arcgis' | 'renderer-symbol' | 'custom-src';

  /**
   * Explicit image URL or data URI for the legend icon. Required when `mode === 'custom-src'`.
   */
  src?: string;

  /**
   * Preserve the icon's aspect ratio when scaling. Convenience flag equivalent to `fit: 'contain'`. With no `width` or
   * `height`, the layer's picture markers on the map also keep their declared height and take their width from their
   * own image, so a marker declared square for a taller image is not squashed (#2492).
   */
  preserveAspectRatio?: boolean;

  /**
   * CSS `object-fit` value applied to the rendered icon. Use `'contain'` to avoid stretching.
   */
  fit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';

  /**
   * Rendered icon width in pixels.
   */
  width?: number;

  /**
   * Rendered icon height in pixels.
   */
  height?: number;

  /**
   * When `true`, the legend shows this layer's full renderer legend (all unique-value categories)
   * even while the layer carries a `definitionExpression` that filters the features drawn on the map.
   *
   * By default the legend honors the definition expression (see the legend component's
   * `respectDefinitionExpression`) and hides categories with no matching features - correct for
   * layers whose legend should mirror what's drawn. Opt in here for a layer that should always
   * present its complete color key as a reference (e.g. parking-lot categories that are filtered
   * to one type per mode but should still explain every color).
   */
  ignoreDefinitionExpression?: boolean;
}

interface LayerSourceAuthInfo {
  /**
   * OAuthInfo for the layer source
   */
  info: esri.OAuthInfoProperties;

  /**
   * Indicates if the map service will attempt to fetch credentials immediately.
   *
   * The cases where this is necessary is unknown at the moment, but some layer services
   * do not trigger the OAuth flow automatically and enabling this will kick start that process.
   */
  forceCredentialFetch?: boolean;

  /**
   * The reasons are unknown at the moment but the identity service cannot find token service endpoint in some instances
   * and in those cases this property can be used to manually assert that URL.
   */
  overrideCredentialUrl?: string;
}

export interface LegendItem {
  /**
   * Unique legend item identifier
   */
  id: string;

  /**
   * Legend display name
  
   */
  title: string;

  /**
   * HTTP string or encoded data string
   */
  src: string;
}
