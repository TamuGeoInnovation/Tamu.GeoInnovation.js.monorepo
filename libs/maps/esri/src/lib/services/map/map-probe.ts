import esri = __esri;

// Type-only: `map.service.ts` imports `registerMapProbe` from here, so a value import would create
// a runtime cycle between the two modules.
import type { MapServiceInstance } from './map.service';
import { publishesDefaultSymbology, symbologySourceOf } from './portal-symbology';
import { countFeatures as countLayerFeatures } from '@tamu-gisc/common/utils/database';

/**
 * Read-only view of one layer's health, as reported to automated tests.
 *
 * `featureCount` is the signal that matters: a layer can be `loaded` with no `error` and still be
 * serving nothing, which is what happens when someone unpublishes a service or changes a
 * definition expression upstream. Counting features is the only way to tell that apart from a
 * healthy layer.
 */
export interface MapLayerProbe {
  id: string;
  title: string;
  type: string;
  visible: boolean;
  loaded: boolean;

  /** `loadError` message, or `null` when the layer loaded cleanly. */
  error: string | null;

  /**
   * Feature count for layers that can be queried, or `null` for layer types that have no such
   * concept (tile and image layers). `null` means "not applicable", never "zero" -- tests must not
   * conflate the two.
   *
   * It does not mean "the count failed" either. Read it with `featureCountError`.
   */
  featureCount: number | null;

  /**
   * Why the count could not be taken, or `null` when there was nothing to report.
   *
   * `featureCount` used to say `null` both for a layer that has no such concept and for one whose
   * count query threw, so the two were indistinguishable to every caller -- including the smoke
   * suite, which annotated both as "n/a" and passed. On 22 October 2026 the accessible entrances
   * service failed about half the queries the map made; the map drew a third short, every count came
   * back `null`, and nothing went red (#2080).
   *
   * So a failed count is now reported as itself. A layer that cannot be counted is a layer that may
   * be drawing short, which is a different thing from a tile layer having no features to count.
   */
  featureCountError: string | null;

  /**
   * For a graphics layer, how many graphics it holds, by each graphic's `attributes.type` (`untyped`
   * when it has none); `null` for every other layer type. A graphics layer has no features to count,
   * so this is how a test sees what it has drawn: the bus routes layer, for one, tags its route lines
   * `route` and its stops `waypoints` (#1174).
   */
  graphicTypes: Record<string, number> | null;

  /**
   * The layer's spatial reference wkid, reported for diagnostics. `null` where it has none.
   *
   * **Do not compare this to the view's.** The same reference has more than one number: Web Mercator
   * is `wkid` 102100 and `latestWkid` 3857, and a view and a layer may each report a different one of
   * the pair. Comparing them as numbers reports every healthy map as broken - observed, not
   * hypothetical. Use `drawable`, which asks Esri.
   */
  spatialReference: number | null;

  /**
   * Whether this layer can actually draw in the view it is in.
   *
   * `true` for anything Esri will reproject on demand, which is most layer types. For a tiled or
   * vector tiled layer it is the answer to the only question that matters: Esri never reprojects
   * those, so one in a view of another spatial reference loads cleanly, reports no error, and paints
   * nothing. `null` when there is no view to compare against.
   *
   * Decided by `SpatialReference.equals`, which knows 102100 and 3857 are the same reference.
   */
  drawable: boolean | null;

  /**
   * Where the layer's symbology comes from (#1578): `own`, `portal` or `service` as the map service
   * recorded it, or `default` when it draws ArcGIS's default symbol because neither its definition nor
   * its source supplies one - a GeoJSON or CSV layer with no renderer, or a feature layer whose service
   * publishes no drawing info or only `RedSphere.png`. `null` for layers that have no renderer.
   *
   * `default` is what Dining and AggiePrint were for two days on production (#1576).
   */
  symbology: 'own' | 'portal' | 'service' | 'default' | null;

  /**
   * The layer's name as its service publishes it (`sourceJSON.name`), read once the layer has loaded; `null` for a
   * layer that has not loaded or has no service to name it (GeoJSON, graphics, groups) (#2731).
   *
   * `title` is what the map shows, and comparing it with this is how a check tells a layer named by its service from
   * one whose definition overrides the name. Read it with `loaded`: a layer that never loaded has no name from its
   * service, and if its definition gives no title, ArcGIS shows one made from the service's address instead - "Muster
   * view" for `Muster_view`. That reads exactly like a naming fault and is a load failure.
   */
  serviceName: string | null;

  /**
   * Whether the layer belongs to the basemap rather than to the map (#2731). A basemap's layers are declared with the
   * basemap, not in a map's definition, and are given ids at runtime, so checks keyed on a map's layer ids leave them
   * out.
   */
  basemap: boolean;
}

export interface MapProbeSnapshot {
  /** Every layer has settled -- see `MapProbe.ready`. */
  ready: boolean;

  /**
   * The Esri view's own ready state, reported for diagnostics only.
   *
   * Deliberately not what `ready` means. A view only becomes ready once it is attached to a sized,
   * visible container, so it stays false in a hidden or zero-height pane even when every layer has
   * loaded perfectly -- an observed case, not a hypothetical. Gating tests on it would turn a
   * rendering concern into spurious layer failures.
   */
  viewReady: boolean;

  /**
   * The view's spatial reference wkid, or `null` before a view exists.
   *
   * Paired with each layer's, this is how a test sees a map that loads everything and draws nothing.
   * A tiled or vector tiled basemap in a view of another spatial reference is invisible: Esri cannot
   * reproject it, so the canvas stays empty while every layer reports loaded with no error. Every
   * event and parking map failed exactly that way and the suite passed them (#1240, #1241).
   */
  spatialReference: number | null;

  layers: MapLayerProbe[];
}

export interface MapFraming {
  zoom: number;
  center: [number, number];
}

export interface MapProbe {
  /**
   * Whether the view is still drawing.
   *
   * `MapView.updating` is true while the view is fetching or painting. It is a different question
   * from `ready`, and a later one: measured against a local build, layers settle around six seconds
   * in and drawing finishes around twenty. Anything that captures the canvas - a screenshot, a pixel
   * assertion - has to wait for this, or it records a half-drawn map.
   *
   * Observed to flip exactly twice per load and settle, across repeated runs and different maps, so
   * it is safe to poll rather than something that thrashes.
   */
  readonly drawing: boolean;

  /**
   * Whether a map is registered and all of its layers have finished loading, successfully or not.
   * Also waits, briefly, until `framing` can be read: see there.
   *
   * This is the signal tests poll before taking a snapshot: it means "layer state is now worth
   * reading", which is exactly what the layer assertions need. Esri takes tens of seconds to get
   * here on a cold load.
   */
  readonly ready: boolean;

  /**
   * Where the view is looking: its zoom and its WGS 84 `[longitude, latitude]` center, or `null`
   * before a view exists.
   *
   * In any spatial reference. Esri fills in a point's `longitude` and `latitude` only for geographic
   * and Web Mercator references; dev's main map, on the Texas Centric vector tile basemap (wkid
   * 32139), reported `[null, null]`. Such a center is projected with Esri's projection engine, which
   * is synchronous once loaded but loads asynchronously. So the first read of a view in another
   * reference starts loading it and reports `null`, and `ready` stays false until it has loaded:
   * after `ready`, a map with a view always has a framing. The basemap gallery has usually loaded
   * the engine already, since a view needs it to change spatial reference at all.
   *
   * How a test sees that a map opened where it was meant to. An event map framed by its builder
   * choice opened at the default zoom once ArcGIS 4.27 started dropping a `goTo` made before the
   * view was ready - silently, with every layer loaded and drawn (#1379).
   */
  readonly framing: MapFraming | null;

  /** Resolves layer health. Queries feature counts, so it performs network requests. */
  snapshot(): Promise<MapProbeSnapshot>;

  /**
   * Each layer's renderer as ArcGIS JSON, keyed by layer id, as the layer is drawing it now: its own,
   * its portal item's or its service's. `null` for a layer with no renderer. For the symbology
   * inventory in `docs/layer-symbology.md` (#1578), so it records what is actually drawn rather than
   * what a definition file appears to say.
   */
  renderers(): Record<string, unknown>;
}

/**
 * Global name the probe is installed under. Deliberately prefixed and awkward: it is a test seam,
 * not an API, and nothing in the applications should read it.
 */
export const MAP_PROBE_GLOBAL = '__tamuGiscMapProbe';

/**
 * The most recently registered map instance.
 *
 * Module-level rather than an Angular service on purpose. `EsriMapService` is `providedIn: 'root'`
 * but several map components override it with their own component-scoped instance (the events map
 * among them), so a root-injected probe service would attach to an instance the page is not using
 * and report an empty map forever. Registering from inside the service sidesteps injector scope
 * entirely.
 *
 * A page with two concurrent map views would report only the last one registered. No application
 * does that today; if one ever does, this needs to become a keyed collection.
 */
let current: MapServiceInstance | undefined;

/** The service instance that registered `current`, so only it can clear the registration. */
let currentOwner: unknown;

/**
 * Called by `EsriMapService` whenever its store emits, including with `undefined` on destroy.
 *
 * `owner` is the calling service instance. It matters because the store is a `BehaviorSubject`
 * seeded with `undefined`, so every new service instance emits `undefined` the moment it subscribes
 * -- and there can be several. A root instance constructed after the events map's component-scoped
 * one would otherwise wipe a live registration on construction, leaving the probe reporting
 * not-ready for the rest of the page's life. Only the owner of the current registration may clear
 * it.
 *
 * Installs the global on first call rather than at module load, so a bundle that never creates a
 * map never grows a global.
 */
export function registerMapProbe(instance: MapServiceInstance | undefined, owner: unknown): void {
  if (instance !== undefined) {
    if (instance !== current) {
      resetSettlingWindow();
    }

    current = instance;
    currentOwner = owner;
  } else if (owner === currentOwner) {
    current = undefined;
    currentOwner = undefined;
    resetSettlingWindow();
  }

  if (typeof window === 'undefined') {
    return;
  }

  const target = window as unknown as Record<string, MapProbe>;

  if (target[MAP_PROBE_GLOBAL] === undefined) {
    target[MAP_PROBE_GLOBAL] = {
      get ready(): boolean {
        return probeReady();
      },
      get drawing(): boolean {
        // True only when a view exists and says it is updating. With no view there is nothing being
        // drawn, which is reported as "not drawing" rather than as unknown - a caller waiting for
        // drawing to finish should not wait forever on a page that has no map.
        return (current?.view as unknown as { updating?: boolean })?.updating === true;
      },
      get framing(): MapFraming | null {
        return framing();
      },
      snapshot: takeSnapshot,
      renderers: readRenderers
    };
  }
}

/** Esri's project operator once loaded, and the reference it projects to; see `MapProbe.framing`. */
let projection: { operator: esri.projectOperator; geographic: esri.SpatialReference } | undefined;
let projectionRequested = false;

function framing(): MapFraming | null {
  const view = current?.view as esri.MapView | undefined;
  const center = view?.center;

  if (!view || !center) {
    return null;
  }

  if (typeof center.longitude === 'number' && typeof center.latitude === 'number') {
    return { zoom: view.zoom, center: [center.longitude, center.latitude] };
  }

  if (!projection) {
    requestProjection();

    return null;
  }

  const geographic = projection.operator.execute(center, projection.geographic) as esri.Point;

  return { zoom: view.zoom, center: [geographic.x, geographic.y] };
}

function requestProjection(): void {
  if (projectionRequested) {
    return;
  }

  projectionRequested = true;

  Promise.all([
    import('@arcgis/core/geometry/operators/projectOperator.js'),
    import('@arcgis/core/geometry/SpatialReference.js')
  ])
    .then(async ([operator, { default: SpatialReference }]) => {
      await operator.load();
      projection = { operator, geographic: SpatialReference.WGS84 };
    })
    .catch(() => {
      // Asked again on the next read.
      projectionRequested = false;
    });
}

/** Layers settled, and `framing` readable if there is a view to frame. */
function probeReady(): boolean {
  return layersSettled() && (!current?.view?.center || framing() !== null);
}

/**
 * `allLayers` rather than `layers`, so layers nested inside group layers are included. A group's
 * children are where most of the event maps' actual data lives.
 */
function registeredLayers(): esri.Layer[] {
  return current?.map ? current.map.allLayers.toArray() : [];
}

/**
 * How long the layer count must hold steady before the map counts as settled.
 *
 * Layers are added to the map in batches, not all at once: the basemap arrives first and the
 * operational layers follow. Without this wait, a caller that polls quickly sees a one-layer map
 * whose only layer has loaded, concludes the map is ready, and snapshots before the real layers
 * exist -- reporting a healthy map as empty.
 */
const LAYER_COUNT_STABLE_MS = 2_000;

let lastLayerCount = -1;
let lastLayerCountChangeAt = 0;

/** Discards the stability window, so a newly registered map is not judged on the previous one's. */
function resetSettlingWindow(): void {
  lastLayerCount = -1;
  lastLayerCountChangeAt = 0;
}

/**
 * A map is registered, its layer count has held steady, and every layer has stopped loading --
 * whether it succeeded or failed. A failed layer still counts as settled: the snapshot reports it as
 * an error, which is a result, not a reason to keep waiting.
 *
 * Depends on being called repeatedly, since the stability window is measured across calls. Callers
 * poll this, which is what makes that sound.
 */
function layersSettled(): boolean {
  const layers = registeredLayers();
  const now = Date.now();

  if (layers.length !== lastLayerCount) {
    lastLayerCount = layers.length;
    lastLayerCountChangeAt = now;

    return false;
  }

  if (layers.length === 0) {
    return false;
  }

  if (!layers.every((layer) => layer.loaded === true || readLoadError(layer) !== null)) {
    return false;
  }

  return now - lastLayerCountChangeAt >= LAYER_COUNT_STABLE_MS;
}

async function takeSnapshot(): Promise<MapProbeSnapshot> {
  const layers = registeredLayers();

  if (current === undefined || layers.length === 0) {
    return { ready: false, viewReady: false, spatialReference: null, layers: [] };
  }

  return {
    ready: probeReady(),
    viewReady: current.view?.ready === true,
    spatialReference: readSpatialReference(current.view),
    layers: await Promise.all(layers.map(probeLayer))
  };
}

async function probeLayer(layer: esri.Layer): Promise<MapLayerProbe> {
  const base: MapLayerProbe = {
    id: layer.id,
    title: layer.title ?? '',
    type: layer.type,
    visible: layer.visible,
    loaded: layer.loaded === true,
    error: readLoadError(layer),
    featureCount: null,
    featureCountError: null,
    graphicTypes: countGraphicTypes(layer),
    spatialReference: readSpatialReference(layer),
    drawable: isDrawable(layer),
    symbology: readSymbology(layer),
    serviceName: readServiceName(layer),
    basemap: isBasemapLayer(layer)
  };

  // A layer that failed to load cannot be queried, and asking would replace a useful load error
  // with a less useful query error.
  if (base.error !== null || !base.loaded) {
    return base;
  }

  const counted = await countFeatures(layer);

  return { ...base, featureCount: counted.count, featureCountError: counted.error };
}

/** See `MapProbe.renderers`. */
function readRenderers(): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  for (const layer of registeredLayers()) {
    const renderer = (layer as unknown as { renderer?: { toJSON?: () => unknown } }).renderer;

    out[layer.id] = renderer?.toJSON ? renderer.toJSON() : null;
  }

  return out;
}

/** See `MapLayerProbe.basemap`. */
function isBasemapLayer(layer: esri.Layer): boolean {
  const basemap = current?.map?.basemap;

  return basemap ? [...basemap.baseLayers.toArray(), ...basemap.referenceLayers.toArray()].includes(layer) : false;
}

/** See `MapLayerProbe.serviceName`. */
function readServiceName(layer: esri.Layer): string | null {
  const name = layer.loaded ? (layer as unknown as { sourceJSON?: { name?: unknown } }).sourceJSON?.name : undefined;

  return typeof name === 'string' ? name : null;
}

/** See `MapLayerProbe.symbology`. Read after the layer has loaded, so `sourceJSON` is there. */
function readSymbology(layer: esri.Layer): MapLayerProbe['symbology'] {
  const source = symbologySourceOf(layer);

  if (source === undefined) {
    return null;
  }

  if (source === 'none') {
    return 'default';
  }

  if (source === 'service' && publishesDefaultSymbology((layer as unknown as { sourceJSON?: unknown }).sourceJSON)) {
    return 'default';
  }

  return source;
}

/**
 * A wkid from anything carrying a spatial reference - a view, or a layer with its own tiling scheme.
 *
 * Prefers `latestWkid`, which is what a service reports for a reference that has been renumbered:
 * Web Mercator answers 102100 as `wkid` and 3857 as `latestWkid`, and comparing the two forms of the
 * same reference as though they differed would report every healthy map as broken.
 */
function readSpatialReference(source: unknown): number | null {
  const reference = (source as { spatialReference?: { wkid?: number; latestWkid?: number } })?.spatialReference;

  return reference?.latestWkid ?? reference?.wkid ?? null;
}

/**
 * Whether a layer can draw in the current view.
 *
 * Only tiled and vector tiled layers can fail this: everything else is reprojected on request. The
 * comparison is Esri's own `equals`, never a wkid comparison - see `MapLayerProbe.spatialReference`.
 */
function isDrawable(layer: esri.Layer): boolean | null {
  const view = current?.view as unknown as { spatialReference?: { equals?: (other: unknown) => boolean } };

  if (!view?.spatialReference) {
    return null;
  }

  if (layer.type !== 'tile' && layer.type !== 'vector-tile') {
    return true;
  }

  const layerReference = (layer as unknown as { spatialReference?: unknown }).spatialReference;

  // A tiled layer that has not reported a spatial reference cannot be judged, and guessing would
  // either hide a real failure or invent one.
  if (!layerReference) {
    return null;
  }

  return view.spatialReference.equals?.(layerReference) ?? null;
}

function countGraphicTypes(layer: esri.Layer): Record<string, number> | null {
  if (layer.type !== 'graphics') {
    return null;
  }

  const counts: Record<string, number> = {};

  for (const graphic of (layer as esri.GraphicsLayer).graphics?.toArray() ?? []) {
    const type = typeof graphic.attributes?.type === 'string' ? graphic.attributes.type : 'untyped';

    counts[type] = (counts[type] ?? 0) + 1;
  }

  return counts;
}

function readLoadError(layer: esri.Layer): string | null {
  const error = (layer as unknown as { loadError?: Error }).loadError;

  // `||` rather than `??`: an Error with an empty message would otherwise be reported as the empty
  // string, which reads as a failure with no explanation.
  return error ? error.message || String(error) : null;
}

/**
 * Counts features for layer types that support it.
 *
 * Deliberately queries the whole layer rather than the current extent. An extent-scoped count would
 * depend on viewport size and the camera position at the moment the snapshot was taken, which is
 * exactly the kind of incidental variation that makes a scheduled suite flaky.
 */
async function countFeatures(layer: esri.Layer): Promise<{ count: number | null; error: string | null }> {
  // By ids, not `queryFeatureCount`: that sends `returnCountOnly`, which some of Transportation's production services
  // answer with a wrong 0 about one time in seven, and the smoke suite read that as a layer with no data (#4147). A
  // layer that publishes no `objectIdField` has no ids to give, and is counted instead; the shared helper decides.
  const queryable = layer as unknown as {
    objectIdField?: string | null;
    queryObjectIds?: () => Promise<number[] | null>;
    queryFeatureCount?: () => Promise<number>;
  };

  if (typeof queryable.queryObjectIds !== 'function') {
    return { count: null, error: null };
  }

  const queryObjectIds = queryable.queryObjectIds.bind(queryable);
  let idsError: { error: { message: string } } | null = null;

  const answer = (await countLayerFeatures(
    async (params) => {
      try {
        if (params['returnCountOnly'] !== 'true') {
          return { objectIds: await queryObjectIds() };
        }

        // A layer that cannot be counted either keeps the ids query's own error.
        return typeof queryable.queryFeatureCount === 'function' ? { count: await queryable.queryFeatureCount() } : idsError;
      } catch (error) {
        const failure = { error: { message: String((error as Error)?.message ?? error) } };

        idsError ??= failure;

        return failure;
      }
    },
    async () => queryable.objectIdField
  )) as { count?: number; error?: { message: string } };

  // Still not reported as `error`, which stays reserved for load failures: the layer did load. But
  // it is reported, rather than becoming an indistinguishable `null` -- see `featureCountError`.
  return typeof answer.count === 'number'
    ? { count: answer.count, error: null }
    : { count: null, error: answer.error?.message ?? 'no count' };
}
