import { queryPopupLayersAtClick } from './click-query';

import esri = __esri;

/**
 * Which layers a click asks directly when the hit test found nothing with a popup (#2707, #4171).
 *
 * The function had no test of its own until #4171, which is how its premise went unchecked: that once every layer
 * view has drawn all of its features, an empty hit test is the truth. A feature layer view reports itself drawn and
 * complete about three seconds before its graphics can be hit-tested, and in that window a click on a building on
 * production did nothing at all - no popup, no request, no error.
 */

type FakeLayerView = {
  layer: unknown;
  suspended: boolean;
  updating: boolean;
  hasAllFeaturesInView?: boolean;
};

const feature = (name: string) => ({ attributes: { name } }) as unknown as esri.Graphic;

/**
 * A popup layer that answers one feature, and counts how many times it was asked. `queryFeatures` rejecting stands
 * for a service that fails under the click.
 */
const popupLayer = (id: string, { fails = false }: { fails?: boolean } = {}) => {
  const layer = {
    id,
    visible: true,
    popupComponent: {},
    geometryType: 'polygon',
    asked: 0,
    queryFeatures(): Promise<{ features: esri.Graphic[] }> {
      layer.asked += 1;

      return fails ? Promise.reject(new Error('service said no')) : Promise.resolve({ features: [feature(id)] });
    }
  };

  return layer;
};

/** A layer with no `popupComponent`: never asked, however the view and its layer view are doing. */
const plainLayer = (id: string) => {
  const layer = {
    id,
    visible: true,
    geometryType: 'polygon',
    asked: 0,
    queryFeatures: () => {
      layer.asked += 1;

      return Promise.resolve({ features: [feature(id)] });
    }
  };

  return layer;
};

const view = (
  layers: Array<{ id: string }>,
  layerViews: FakeLayerView[],
  { updating = false, type = '2d' }: { updating?: boolean; type?: string } = {}
) =>
  ({
    type,
    updating,
    resolution: 1,
    allLayerViews: { toArray: () => layerViews },
    map: { allLayers: { toArray: () => layers } }
  }) as unknown as esri.MapView;

const point = { x: 0, y: 0 } as unknown as esri.Point;

const names = (graphics: esri.Graphic[]) => graphics.map((graphic) => graphic.attributes.name);

describe('the layers a click asks when the hit test found nothing (#2707)', () => {
  it('asks a layer whose layer view is still drawing', async () => {
    const buildings = popupLayer('buildings');
    const drawing = view([buildings], [{ layer: buildings, suspended: false, updating: true }]);

    expect(names(await queryPopupLayersAtClick(drawing, point))).toEqual(['buildings']);
  });

  it('asks a layer that drew without every feature in view, because a tile query failed (#2785)', async () => {
    const buildings = popupLayer('buildings');
    const missing = view(
      [buildings],
      [{ layer: buildings, suspended: false, updating: false, hasAllFeaturesInView: false }]
    );

    expect(names(await queryPopupLayersAtClick(missing, point))).toEqual(['buildings']);
  });

  it('asks nothing once the map has finished drawing, so a click on bare ground makes no request', async () => {
    const buildings = popupLayer('buildings');
    const settled = view([buildings], [{ layer: buildings, suspended: false, updating: false, hasAllFeaturesInView: true }]);

    expect(await queryPopupLayersAtClick(settled, point)).toEqual([]);
    expect(buildings.asked).toBe(0);
  });

  it('never asks a suspended layer view, or a layer with no popup', async () => {
    const buildings = popupLayer('buildings');
    const plain = plainLayer('basemap-overlay');
    const suspended = view(
      [buildings, plain],
      [
        { layer: buildings, suspended: true, updating: true },
        { layer: plain, suspended: false, updating: true }
      ]
    );

    expect(await queryPopupLayersAtClick(suspended, point)).toEqual([]);
    expect(buildings.asked).toBe(0);
    expect(plain.asked).toBe(0);
  });

  it('asks every drawn layer as well with `drawn`, which is what the trip planner needs (#2723)', async () => {
    const buildings = popupLayer('buildings');
    const natureRx = popupLayer('nature-rx');
    const settled = view(
      [buildings, natureRx],
      [
        { layer: buildings, suspended: false, updating: false, hasAllFeaturesInView: true },
        { layer: natureRx, suspended: false, updating: false, hasAllFeaturesInView: true }
      ]
    );

    // Top-most first, as a hit test answers.
    expect(names(await queryPopupLayersAtClick(settled, point, { drawn: true }))).toEqual(['nature-rx', 'buildings']);
  });

  it("keeps the other layers' features when one layer's query fails", async () => {
    const buildings = popupLayer('buildings');
    const broken = popupLayer('broken', { fails: true });
    const drawing = view(
      [buildings, broken],
      [
        { layer: buildings, suspended: false, updating: true },
        { layer: broken, suspended: false, updating: true }
      ]
    );

    expect(names(await queryPopupLayersAtClick(drawing, point))).toEqual(['buildings']);
  });
});

/**
 * The fault Tad reported on 9 December 2026 (#4171): on a fresh load of production, clicking a building did nothing
 * for the first several seconds. Measured at a fixed point over a building, sampled every 400 ms:
 *
 * ```
 *  2125 ms  viewUpdating=true   hitTestFindsPopupLayer=false   layer view drawing -> asked
 *  3332 ms  viewUpdating=true   hitTestFindsPopupLayer=false   layer view settled -> asked nothing   <-- lost click
 *  6196 ms  viewUpdating=true   hitTestFindsPopupLayer=true    hit test works again
 *  7076 ms  viewUpdating=false  hitTestFindsPopupLayer=true
 * ```
 *
 * The layer view says it has drawn every feature in view while the hit test still cannot see one of them. The view's
 * own `updating` is true across the whole window and goes false only after the hit test recovers, so it is the signal
 * that says "the map is still settling, an empty hit test is not the truth".
 */
describe('a layer view that says it has drawn, while the map is still settling (#4171)', () => {
  const stillSettling = () => {
    const buildings = popupLayer('buildings');

    return {
      buildings,
      view: view([buildings], [{ layer: buildings, suspended: false, updating: false, hasAllFeaturesInView: true }], {
        updating: true
      })
    };
  };

  it('asks the layer, so the click is not thrown away', async () => {
    const { view: settling } = stillSettling();

    expect(names(await queryPopupLayersAtClick(settling, point))).toEqual(['buildings']);
  });

  it('asks it exactly once, not once per layer view', async () => {
    const { buildings, view: settling } = stillSettling();

    await queryPopupLayersAtClick(settling, point);

    expect(buildings.asked).toBe(1);
  });

  it('still asks nothing when the view has settled too, so the guard keeps doing its job', async () => {
    const buildings = popupLayer('buildings');
    const settled = view(
      [buildings],
      [{ layer: buildings, suspended: false, updating: false, hasAllFeaturesInView: true }],
      { updating: false }
    );

    expect(await queryPopupLayersAtClick(settled, point)).toEqual([]);
    expect(buildings.asked).toBe(0);
  });

  it('does not override a suspended layer view: a hidden layer is not asked while the map settles', async () => {
    const buildings = popupLayer('buildings');
    const settling = view([buildings], [{ layer: buildings, suspended: true, updating: false }], { updating: true });

    expect(await queryPopupLayersAtClick(settling, point)).toEqual([]);
    expect(buildings.asked).toBe(0);
  });
});
