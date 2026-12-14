import type { Mock } from 'vitest';
import * as projectOperator from '@arcgis/core/geometry/operators/projectOperator.js';

import { MAP_PROBE_GLOBAL, MapProbeSnapshot, registerMapProbe } from './map-probe';

// Esri's project operator, which the probe loads only for a view in a projected reference. Mocked, so the
// test neither loads @arcgis/core's ES modules nor depends on the engine's WebAssembly.
const mockWGS84 = { wkid: 4326 };
vi.mock('@arcgis/core/geometry/operators/projectOperator.js', () => ({ load: vi.fn(), execute: vi.fn() }));
vi.mock('@arcgis/core/geometry/SpatialReference.js', () => ({ __esModule: true, default: { WGS84: mockWGS84 } }));

/**
 * The smoke suite cannot import this module -- doing so pulls the Angular dependency graph into the
 * Playwright process -- so it hardcodes the global's name instead.
 *
 * This pins the constant to that literal. If it is renamed here, this fails and names the file that
 * has to be changed with it, rather than leaving every map in the scheduled prod run red with a
 * "never reached ready state" timeout.
 */
describe('map probe', () => {
  it('keeps the global name the smoke suite hardcodes', () => {
    // Duplicated in test/smoke/aggiemap/map-probe.ts, once for the smoke suite (#2603) -- change both together.
    expect(MAP_PROBE_GLOBAL).toBe('__tamuGiscMapProbe');
  });

  describe('registerMapProbe', () => {
    /** Stands in for an `EsriMapService` instance; only its identity matters. */
    const owner = {};

    const layersOf = (count: number) =>
      Array.from({ length: count }, (_, i) => ({
        id: `l${i}`,
        title: `L${i}`,
        type: 'feature',
        visible: true,
        loaded: true
      }));

    /** A map whose layers have all loaded, so only the settling window governs readiness. */
    const instanceWithLayers = (count: number) =>
      ({
        map: { allLayers: { toArray: () => layersOf(count) } },
        view: { ready: true }
      }) as unknown as Parameters<typeof registerMapProbe>[0];

    afterEach(() => {
      delete (window as unknown as Record<string, unknown>)[MAP_PROBE_GLOBAL];
    });

    it('installs the global on first registration', () => {
      expect((window as unknown as Record<string, unknown>)[MAP_PROBE_GLOBAL]).toBeUndefined();

      registerMapProbe(undefined, owner);

      expect((window as unknown as Record<string, unknown>)[MAP_PROBE_GLOBAL]).toBeDefined();
    });

    it('reports not ready when no map is registered', async () => {
      registerMapProbe(undefined, owner);

      const probe = (window as unknown as Record<string, { ready: boolean; snapshot: () => Promise<unknown> }>)[
        MAP_PROBE_GLOBAL
      ];

      expect(probe.ready).toBe(false);
      await expect(probe.snapshot()).resolves.toEqual({
        ready: false,
        viewReady: false,
        spatialReference: null,
        layers: []
      });
    });

    /**
     * A layer whose count query fails is not the same as a layer that has no count (#2080).
     *
     * Both used to be reported as `featureCount: null`, so nothing downstream could tell them apart.
     * On 22 October 2026 the accessible entrances service failed about half the queries the map made:
     * the map drew a third of its markers short, every count came back `null`, and the smoke suite
     * annotated it as "n/a" and passed. The maintainer found it by looking at the map.
     */
    it('reports a failed feature count as itself, not as "no count" (#2080)', async () => {
      registerMapProbe(
        {
          map: {
            allLayers: {
              toArray: () => [
                {
                  id: 'accessible-entrances-layer',
                  title: 'Accessible Building Entrances',
                  type: 'feature',
                  visible: true,
                  loaded: true,
                  queryObjectIds: () => Promise.reject(new Error('Failed to execute query.'))
                },
                {
                  id: 'buildings',
                  title: 'Buildings',
                  type: 'feature',
                  visible: true,
                  loaded: true,
                  queryObjectIds: () => Promise.resolve(Array.from({ length: 1003 }, (_, i) => i + 1))
                },
                // A tile layer has no features to count. This is the case that must stay `null` on
                // both fields, or the suite would start failing every healthy basemap.
                { id: 'base-map', title: 'Base Map', type: 'tile', visible: true, loaded: true }
              ]
            }
          },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0],
        owner
      );

      const probe = (
        window as unknown as Record<
          string,
          {
            snapshot: () => Promise<{
              layers: { id: string; featureCount: number | null; featureCountError: string | null }[];
            }>;
          }
        >
      )[MAP_PROBE_GLOBAL];
      const layers = (await probe.snapshot()).layers;
      const of = (id: string) => layers.find((layer) => layer.id === id);

      expect(of('accessible-entrances-layer')).toMatchObject({
        featureCount: null,
        featureCountError: 'Failed to execute query.'
      });

      expect(of('buildings')).toMatchObject({ featureCount: 1003, featureCountError: null });

      // Not applicable, and it must not look like a failure.
      expect(of('base-map')).toMatchObject({ featureCount: null, featureCountError: null });
    });

    /**
     * Retiree Parking's lots on production, 8 December 2026: a count said 0 seven times in thirty while its 44 ids came
     * back every time, so the smoke suite read a healthy layer as one with no data (#4147).
     */
    it("counts a layer's features by its ids, not by a count that can come back 0", async () => {
      registerMapProbe(
        {
          map: {
            allLayers: {
              toArray: () => [
                {
                  id: 'retiree-parking',
                  title: 'Retiree Parking',
                  type: 'feature',
                  visible: true,
                  loaded: true,
                  queryFeatureCount: () => Promise.resolve(0),
                  queryObjectIds: () => Promise.resolve(Array.from({ length: 44 }, (_, i) => i + 1))
                }
              ]
            }
          },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0],
        owner
      );

      const probe = (
        window as unknown as Record<
          string,
          { snapshot: () => Promise<{ layers: { id: string; featureCount: number | null }[] }> }
        >
      )[MAP_PROBE_GLOBAL];

      expect((await probe.snapshot()).layers.find((layer) => layer.id === 'retiree-parking')?.featureCount).toBe(44);
    });

    /**
     * Family Friendly Restroom and Emergency Phone (`FCOR/MapInfo_20190529/MapServer/1` and `/4`) on 14 December 2026:
     * neither publishes an `objectIdField`, so every ids query is refused, while a count answers 116 and 242. A layer
     * that does publish one keeps its ids error, which is a fault to report (#2510, #4147).
     */
    it('counts a layer with no objectIdField by its count, and still reports one that has ids to give and will not', async () => {
      const refused = () => Promise.reject(new Error('Unable to complete operation.'));

      registerMapProbe(
        {
          map: {
            allLayers: {
              toArray: () => [
                {
                  id: 'restrooms',
                  title: 'Family Friendly Restroom',
                  type: 'feature',
                  visible: true,
                  loaded: true,
                  objectIdField: null,
                  queryFeatureCount: () => Promise.resolve(116),
                  queryObjectIds: refused
                },
                {
                  id: 'lots',
                  title: 'Parking Lots',
                  type: 'feature',
                  visible: true,
                  loaded: true,
                  objectIdField: 'OBJECTID',
                  queryFeatureCount: () => Promise.resolve(12),
                  queryObjectIds: refused
                }
              ]
            }
          },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0],
        owner
      );

      const probe = (
        window as unknown as Record<
          string,
          {
            snapshot: () => Promise<{
              layers: { id: string; featureCount: number | null; featureCountError: string | null }[];
            }>;
          }
        >
      )[MAP_PROBE_GLOBAL];
      const layers = (await probe.snapshot()).layers;
      const of = (id: string) => layers.find((layer) => layer.id === id);

      expect(of('restrooms')).toMatchObject({ featureCount: 116, featureCountError: null });
      expect(of('lots')).toMatchObject({ featureCount: null, featureCountError: 'Unable to complete operation.' });
    });

    it("reports a graphics layer's graphics by type, and null for other layers (#1174)", async () => {
      registerMapProbe(
        {
          map: {
            allLayers: {
              toArray: () => [
                {
                  id: 'bus-route-layer',
                  title: 'Bus Routes',
                  type: 'graphics',
                  visible: true,
                  loaded: true,
                  graphics: {
                    toArray: () => [
                      { attributes: { type: 'route' } },
                      { attributes: { type: 'waypoints' } },
                      { attributes: { type: 'waypoints' } },
                      { attributes: {} }
                    ]
                  }
                },
                { id: 'buildings', title: 'Buildings', type: 'feature', visible: true, loaded: true }
              ]
            }
          },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0],
        owner
      );

      const probe = (
        window as unknown as Record<string, { snapshot: () => Promise<{ layers: { id: string; graphicTypes: unknown }[] }> }>
      )[MAP_PROBE_GLOBAL];
      const layers = (await probe.snapshot()).layers;

      expect(layers.find((layer) => layer.id === 'bus-route-layer')?.graphicTypes).toEqual({
        route: 1,
        waypoints: 2,
        untyped: 1
      });
      expect(layers.find((layer) => layer.id === 'buildings')?.graphicTypes).toBeNull();
    });

    /**
     * The name a layer's service publishes, beside the title the map shows (#2731).
     *
     * A layer change was reverted on 8 November 2026 because layers read "Muster view" and "SoccerParking view" -
     * names made from their services' addresses - and were taken to be named wrongly. They had never loaded. So the
     * name is reported only for a loaded layer: a layer that did not load has none, which is how a check tells the
     * two apart.
     */
    it("reports a loaded layer's name from its service, and null where there is none (#2731)", async () => {
      // A basemap's own layer, declared with the basemap and given an id at runtime.
      const basemapOverlay = {
        id: '1a1bd590b9f-layer-1',
        title: 'Buildings under construction',
        type: 'feature',
        visible: true,
        loaded: true,
        sourceJSON: { name: 'University Building' },
        queryObjectIds: () => Promise.resolve(Array.from({ length: 8 }, (_, i) => i + 1))
      };

      registerMapProbe(
        {
          map: {
            allLayers: {
              toArray: () => [
                {
                  id: 'soccer-parking-lots',
                  title: 'Soccer Event Parking Lots',
                  type: 'feature',
                  visible: true,
                  loaded: true,
                  sourceJSON: { name: 'Soccer Event Parking Lots' },
                  queryObjectIds: () => Promise.resolve(Array.from({ length: 9 }, (_, i) => i + 1))
                },
                {
                  id: 'muster-parking',
                  title: 'Muster view',
                  type: 'feature',
                  visible: true,
                  loaded: false,
                  loadError: { message: 'Failed to fetch' },
                  sourceJSON: { name: 'stale' }
                },
                { id: 'bus-route-layer', title: 'Bus Routes', type: 'graphics', visible: true, loaded: true },
                basemapOverlay
              ]
            },
            basemap: { baseLayers: { toArray: () => [basemapOverlay] }, referenceLayers: { toArray: () => [] } }
          },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0],
        owner
      );

      const probe = (
        window as unknown as Record<
          string,
          { snapshot: () => Promise<{ layers: { id: string; serviceName: string | null; basemap: boolean }[] }> }
        >
      )[MAP_PROBE_GLOBAL];
      const layers = (await probe.snapshot()).layers;
      const of = (id: string) => layers.find((layer) => layer.id === id)?.serviceName;

      expect(of('soccer-parking-lots')).toBe('Soccer Event Parking Lots');
      // Never loaded, so whatever it holds is not the service's answer.
      expect(of('muster-parking')).toBeNull();
      // Nothing behind it to name it.
      expect(of('bus-route-layer')).toBeNull();

      expect(layers.filter((layer) => layer.basemap).map((layer) => layer.id)).toEqual(['1a1bd590b9f-layer-1']);
    });

    /**
     * A basemap that loads cleanly and draws nothing (#1240, #1241).
     *
     * Esri never reprojects a tiled or vector tiled layer, so one whose spatial reference differs
     * from the view's is invisible while reporting itself perfectly healthy. `drawable` is the only
     * signal that separates the two, and it must be decided by `SpatialReference.equals` rather than
     * by comparing wkids: **the same reference has more than one number.** Web Mercator is 102100 as
     * `wkid` and 3857 as `latestWkid`, and a view and a layer may each report a different one of the
     * pair -- a first attempt at this check compared the numbers and reported every healthy map on
     * the site as broken.
     */
    it('reports whether a tiled layer can draw in the view it is in (#1240)', async () => {
      // Stands in for Esri's own SpatialReference.equals, which treats the two numberings as equal.
      const reference = (wkid: number) => ({
        wkid,
        equals: (other: { wkid: number }) =>
          new Set([wkid, other.wkid]).size === 1 || [wkid, other.wkid].every((w) => w === 102100 || w === 3857)
      });

      registerMapProbe(
        {
          map: {
            allLayers: {
              toArray: () => [
                // The same reference, reported by its other number. Must not be called undrawable.
                {
                  id: 'esri-base',
                  title: 'World Topo',
                  type: 'vector-tile',
                  visible: true,
                  loaded: true,
                  spatialReference: reference(3857)
                },
                // A genuinely different reference, which cannot be reprojected into the view.
                {
                  id: 'campus-base',
                  title: 'Base Map',
                  type: 'vector-tile',
                  visible: true,
                  loaded: true,
                  spatialReference: reference(32139)
                },
                // Feature data is reprojected on request, so it is always drawable.
                {
                  id: 'buildings',
                  title: 'Buildings',
                  type: 'feature',
                  visible: true,
                  loaded: true,
                  spatialReference: reference(32139)
                }
              ]
            }
          },
          view: { ready: true, spatialReference: reference(102100) }
        } as unknown as Parameters<typeof registerMapProbe>[0],
        owner
      );

      const probe = (
        window as unknown as Record<
          string,
          { snapshot: () => Promise<{ layers: { id: string; drawable: boolean | null }[] }> }
        >
      )[MAP_PROBE_GLOBAL];
      const layers = (await probe.snapshot()).layers;

      expect(layers.find((layer) => layer.id === 'esri-base')?.drawable).toBe(true);
      expect(layers.find((layer) => layer.id === 'campus-base')?.drawable).toBe(false);
      expect(layers.find((layer) => layer.id === 'buildings')?.drawable).toBe(true);
    });

    /**
     * Layers arrive in batches -- basemap first, operational layers after -- so the probe requires
     * the layer count to hold steady before calling the map settled. Without it a fast poller
     * snapshots a one-layer map and reports a healthy map as empty.
     */
    it('is not ready until the layer count has held steady', () => {
      const nowSpy = vi.spyOn(Date, 'now');

      try {
        nowSpy.mockReturnValue(10_000);
        registerMapProbe(instanceWithLayers(1), owner);

        const probe = (window as unknown as Record<string, { ready: boolean }>)[MAP_PROBE_GLOBAL];

        // First observation only establishes the window.
        expect(probe.ready).toBe(false);

        // Still inside it.
        nowSpy.mockReturnValue(11_000);
        expect(probe.ready).toBe(false);

        nowSpy.mockReturnValue(12_000);
        expect(probe.ready).toBe(true);
      } finally {
        nowSpy.mockRestore();
      }
    });

    it('goes back to not ready when more layers are added', () => {
      const nowSpy = vi.spyOn(Date, 'now');

      try {
        // One mutable instance, as in the real thing: layers are added to the map that is already
        // registered, so the count change has to be noticed by the probe rather than by
        // re-registration.
        let count = 1;
        const instance = {
          map: { allLayers: { toArray: () => layersOf(count) } },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0];

        nowSpy.mockReturnValue(10_000);
        registerMapProbe(instance, owner);

        const probe = (window as unknown as Record<string, { ready: boolean }>)[MAP_PROBE_GLOBAL];

        expect(probe.ready).toBe(false);
        nowSpy.mockReturnValue(12_000);
        expect(probe.ready).toBe(true);

        // A second batch lands on the same map: the window restarts rather than reporting a
        // half-built map as ready.
        count = 5;
        expect(probe.ready).toBe(false);

        nowSpy.mockReturnValue(14_000);
        expect(probe.ready).toBe(true);
      } finally {
        nowSpy.mockRestore();
      }
    });

    /**
     * A layer that fails to load is settled: the map is ready, and the snapshot names the failure (#1267). A failed layer
     * that held `ready` back would turn every tolerated failure in `environments.json` into a timeout somewhere else,
     * reported as a map that never loaded rather than as the layer that did not.
     */
    it('is ready with a layer that failed to load, and reports that layer', async () => {
      const nowSpy = vi.spyOn(Date, 'now');

      try {
        const failed = {
          id: 'missing',
          title: 'Missing',
          type: 'feature',
          visible: true,
          loaded: false,
          loadStatus: 'failed',
          loadError: new Error('Service not found')
        };
        const instance = {
          map: { allLayers: { toArray: () => [...layersOf(1), failed] } },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0];

        nowSpy.mockReturnValue(10_000);
        registerMapProbe(instance, owner);

        const probe = (window as unknown as Record<string, { ready: boolean; snapshot(): Promise<MapProbeSnapshot> }>)[
          MAP_PROBE_GLOBAL
        ];

        expect(probe.ready).toBe(false);
        nowSpy.mockReturnValue(12_000);
        expect(probe.ready).toBe(true);

        const snapshot = await probe.snapshot();

        expect(snapshot.layers.find((layer) => layer.id === 'missing')?.error).toBe('Service not found');
      } finally {
        nowSpy.mockRestore();
      }
    });

    /**
     * A layer still loading is not settled, however long it takes: `ready` means every layer has loaded or failed, so
     * a layer that never does either holds it back, and the snapshot of a map that never became ready says which.
     */
    it('is not ready while a layer is still loading', () => {
      const nowSpy = vi.spyOn(Date, 'now');

      try {
        const loading = { id: 'slow', title: 'Slow', type: 'feature', visible: true, loaded: false, loadStatus: 'loading' };
        const instance = {
          map: { allLayers: { toArray: () => [...layersOf(1), loading] } },
          view: { ready: true }
        } as unknown as Parameters<typeof registerMapProbe>[0];

        nowSpy.mockReturnValue(10_000);
        registerMapProbe(instance, owner);

        const probe = (window as unknown as Record<string, { ready: boolean }>)[MAP_PROBE_GLOBAL];

        // The first read opens the settling window; fifty seconds later the layer is still loading.
        expect(probe.ready).toBe(false);
        nowSpy.mockReturnValue(60_000);
        expect(probe.ready).toBe(false);
      } finally {
        nowSpy.mockRestore();
      }
    });

    /**
     * `EsriMapService` is `providedIn: 'root'` but several map components provide their own
     * instance, and the store is a `BehaviorSubject` seeded with `undefined` -- so every additional
     * instance emits `undefined` the moment it subscribes. Without the owner check that emission
     * wipes a live map and the probe reports not-ready for the rest of the page's life.
     */
    it('does not let a different owner clear a registered map', () => {
      const nowSpy = vi.spyOn(Date, 'now');

      try {
        nowSpy.mockReturnValue(10_000);
        registerMapProbe(instanceWithLayers(2), owner);

        const probe = (window as unknown as Record<string, { ready: boolean }>)[MAP_PROBE_GLOBAL];

        // The first read only establishes the settling window; readiness cannot be true yet.
        expect(probe.ready).toBe(false);

        nowSpy.mockReturnValue(12_000);
        expect(probe.ready).toBe(true);

        registerMapProbe(undefined, {});

        expect(probe.ready).toBe(true);

        registerMapProbe(undefined, owner);

        expect(probe.ready).toBe(false);
      } finally {
        nowSpy.mockRestore();
      }
    });

    it("reports the view's zoom and center, and null before a view exists (#1379)", () => {
      registerMapProbe(
        {
          map: { allLayers: { toArray: () => [] } },
          view: { ready: true, zoom: 18, center: { longitude: -96.3354, latitude: 30.6095 } }
        } as unknown as Parameters<typeof registerMapProbe>[0],
        owner
      );

      const probe = (window as unknown as Record<string, { framing: unknown }>)[MAP_PROBE_GLOBAL];

      expect(probe.framing).toEqual({ zoom: 18, center: [-96.3354, 30.6095] });

      registerMapProbe(undefined, owner);

      expect(probe.framing).toBeNull();
    });

    it('projects a center in a projected reference to WGS 84, and is not ready until it can (#1380)', async () => {
      // Dev's main map is in Texas Centric (wkid 32139), where Esri leaves longitude and latitude null.
      const center = { x: 1082345.89, y: 3111767.64, longitude: null, latitude: null };
      const project = vi.fn(() => ({ x: -96.34467, y: 30.61306 }));

      (projectOperator.load as Mock).mockResolvedValue(undefined);
      (projectOperator.execute as Mock).mockImplementation(project);

      const nowSpy = vi.spyOn(Date, 'now');

      try {
        nowSpy.mockReturnValue(10_000);
        registerMapProbe(
          {
            map: { allLayers: { toArray: () => [{ id: 'l0', title: 'L0', type: 'feature', visible: true, loaded: true }] } },
            view: { ready: true, zoom: 16, center }
          } as unknown as Parameters<typeof registerMapProbe>[0],
          owner
        );

        const probe = (window as unknown as Record<string, { framing: unknown; ready: boolean }>)[MAP_PROBE_GLOBAL];

        expect(probe.framing).toBeNull();

        // Layers settled, but the engine is still loading, so not ready yet.
        expect(probe.ready).toBe(false);
        nowSpy.mockReturnValue(12_000);
        expect(probe.ready).toBe(false);

        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(probe.framing).toEqual({ zoom: 16, center: [-96.34467, 30.61306] });
        expect(project).toHaveBeenCalledWith(center, mockWGS84);
        expect(probe.ready).toBe(true);
        expect(projectOperator.load).toHaveBeenCalledTimes(1);
      } finally {
        nowSpy.mockRestore();
        registerMapProbe(undefined, owner);
      }
    });
  });
});
