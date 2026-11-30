import { expect, HEAVY, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { PROBE_GLOBAL } from './map-probe';

/**
 * The main map's 3D buildings stand on the ground (#555).
 *
 * The 3D Buildings scene layer was placed with `absolute-height` and one offset of -107 m for every building. Its models
 * carry their real ground elevation, 85.7 to 111.5 m across campus, and the scene's ground is flat, so the one offset
 * sank most buildings and buried some to the roof: Entomology Research Lab 0815's base was 4.6 m underground, and the
 * building showed as a flat slab that flickered against its footprint. The layer now places each building's base on the
 * ground.
 *
 * A flicker cannot be asserted on, but where a building is placed can: its layer view's extent says how low and how high
 * the building is drawn, in the scene's own heights. So for Entomology Research Lab, and for buildings that were drawn
 * correctly before, the lowest point drawn must be on the ground under it.
 */

const MAP = '/map/d';
const TOGGLE = 'tamu-gisc-perspective-toggle';
const LAYER = 'three-d-buildings-scene-layer';

/** How far a base may be from the ground and still be standing on it, in metres. */
const ON_THE_GROUND_WITHIN_M = 0.5;

/** By building number, as the scene layer's `BldNum` has it, with where to look from. */
const BUILDINGS = [
  { number: '0815', name: 'Entomology Research Lab', longitude: -96.3509678, latitude: 30.6145006 },
  { number: '0462', name: 'Academic Building', longitude: -96.3407628, latitude: 30.6157753 },
  { number: '0446', name: 'Rudder Tower', longitude: -96.339969, latitude: 30.6132472 },
  { number: '0468', name: 'Evans Library', longitude: -96.3390219, latitude: 30.6165992 }
];

test('3D buildings stand on the ground, not below it', HEAVY, async ({ page }) => {
  test.setTimeout(600_000);

  await blockAnalytics(page);
  await page.goto(MAP);
  await page.waitForFunction(
    (name) => {
      const probe = (window as unknown as Record<string, { ready?: boolean; drawing?: boolean }>)[name];

      return probe?.ready === true && probe.drawing === false;
    },
    PROBE_GLOBAL,
    { timeout: 180_000 }
  );

  await page.locator(TOGGLE).first().click();
  await expect(page.locator(TOGGLE).first()).toHaveText('3D', { timeout: 60_000 });

  const placed: string[] = [];

  for (const building of BUILDINGS) {
    const reading = await page.evaluate(
      async ({ building, layerId }) => {
        type Extent = { zmin?: number; zmax?: number };
        type Scene = {
          ready: boolean;
          updating: boolean;
          goTo: (target: unknown, options?: unknown) => Promise<void>;
          whenLayerView: (layer: unknown) => Promise<{
            updating: boolean;
            createQuery: () => Record<string, unknown>;
            queryExtent: (query: unknown) => Promise<{ count: number; extent: Extent | null }>;
          }>;
          map: {
            allLayers: { find: (test: (l: { id: string }) => boolean) => { elevationInfo?: { mode?: string } } };
            ground: { layers: { length: number }; queryElevation: (point: unknown) => Promise<{ geometry: { z: number } }> };
          };
        };

        // The toggle reads 3D before the scene has its layers, so both are waited for.
        const until = Date.now() + 120_000;
        let scene: Scene | undefined;
        let layer: ReturnType<Scene['map']['allLayers']['find']> | undefined;

        while (Date.now() < until && !layer) {
          scene = (document.querySelector('arcgis-scene') as unknown as { view?: Scene } | null)?.view;
          layer = scene?.ready ? scene.map.allLayers.find((l) => l.id === layerId) : undefined;

          if (!layer) {
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
        }

        if (!scene?.ready) {
          return { error: 'the map never became a 3D scene' };
        }

        if (!layer) {
          return { error: `the scene never had ${layerId}` };
        }

        const at = {
          type: 'point',
          longitude: building.longitude,
          latitude: building.latitude,
          spatialReference: { wkid: 4326 }
        };

        // A camera 110 m south of the building and 75 m up, looking at it. In Web Mercator, which the scene is in: a
        // target of a longitude and latitude with a zoom leaves this scene where it is.
        const x = (building.longitude * 20037508.34) / 180;
        const y = ((Math.log(Math.tan(((90 + building.latitude) * Math.PI) / 360)) / (Math.PI / 180)) * 20037508.34) / 180;

        await scene.goTo(
          {
            position: { type: 'point', x, y: y - 110, z: 75, spatialReference: { wkid: 102100 } },
            heading: 0,
            tilt: 55
          },
          { animate: false }
        );

        // The layer view holds only what is in view, and starts loading it a moment after the camera moves, so it is asked
        // until the building is there and the scene has finished updating.
        const view = await scene.whenLayerView(layer);
        const deadline = Date.now() + 120_000;
        let count = 0;
        let extent: Extent | null = null;

        while (Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 1_000));

          const query = view.createQuery();

          query.where = `BldNum = '${building.number}'`;
          ({ count, extent } = await view.queryExtent(query));

          if (count > 0 && !scene.updating && !view.updating) {
            break;
          }
        }
        // The scene's ground has no elevation layer today, so it is flat at 0 m and cannot be asked; with one, it is asked.
        const ground = scene.map.ground.layers.length > 0 ? (await scene.map.ground.queryElevation(at)).geometry.z : 0;

        return {
          mode: layer.elevationInfo?.mode ?? null,
          count,
          zmin: extent?.zmin ?? null,
          zmax: extent?.zmax ?? null,
          ground
        };
      },
      { building, layerId: LAYER }
    );

    expect(reading.error, reading.error).toBeUndefined();
    expect(reading.count, `${building.name} (${building.number}) is not drawn by ${LAYER}`).toBeGreaterThan(0);

    placed.push(
      `${building.name}: base ${reading.zmin?.toFixed(2)} m, top ${reading.zmax?.toFixed(2)} m, ground ${reading.ground?.toFixed(2)} m (${reading.mode})`
    );

    expect(
      Math.abs((reading.zmin ?? Number.NaN) - (reading.ground ?? Number.NaN)),
      `${building.name} (${building.number}) is drawn with its base at ${reading.zmin} m, and the ground under it is at ` +
        `${reading.ground} m: it is ${(reading.zmin ?? 0) < (reading.ground ?? 0) ? 'sunk into' : 'floating above'} the ground ` +
        `(${LAYER} is placed ${reading.mode}). #555: the layer places each building's base on the ground.`
    ).toBeLessThanOrEqual(ON_THE_GROUND_WITHIN_M);
  }

  test.info().annotations.push({ type: 'placed', description: placed.join('; ') });
});
