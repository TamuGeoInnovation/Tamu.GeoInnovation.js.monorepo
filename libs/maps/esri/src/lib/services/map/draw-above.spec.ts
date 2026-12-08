import { keepDeclaredLayersAbove } from './draw-above';

import esri = __esri;

/**
 * A layer declared with `drawAbove` stays above the one it names, whatever order the map's layers
 * finish loading in (#4105).
 *
 * The main parking map's RNS Spaces labels came back from its service correctly rotated and
 * deconflicted, and were invisible: as a map image layer its labels are part of the image the server
 * draws, so they sit wherever the layer sits, and the opaque Parking Lots fill was drawn over them.
 * The map image layer is the cheapest of the seven to make, so it settled first and was put at the
 * bottom of the group every time.
 */

/** The parts of a map this uses: its layers, which announce additions as Esri's collection does, and `add` and `reorder`. */
function fakeMap(ids: string[], rules: Map<string, string>) {
  const items: esri.Layer[] = ids.map((id) => ({ id }) as esri.Layer);
  const listeners: Array<(event: { added: esri.Layer[]; removed: esri.Layer[]; moved: esri.Layer[] }) => void> = [];
  const announce = (added: esri.Layer[], moved: esri.Layer[]) => listeners.forEach((l) => l({ added, removed: [], moved }));

  const map = {
    layers: {
      get length() {
        return items.length;
      },
      find: (test: (layer: esri.Layer) => boolean) => items.find(test),
      indexOf: (layer: esri.Layer) => items.indexOf(layer),
      forEach: (fn: (layer: esri.Layer) => void) => items.forEach(fn),
      on: (_name: string, listener: (typeof listeners)[number]) => {
        listeners.push(listener);
        return { remove: () => undefined };
      }
    },
    add: (id: string, index?: number) => {
      const layer = { id } as esri.Layer;
      items.splice(index ?? items.length, 0, layer);
      announce([layer], []);
    },
    reorder: (layer: esri.Layer, index: number) => {
      items.splice(items.indexOf(layer), 1);
      items.splice(index, 0, layer);
      announce([], [layer]);
    },
    order: () => items.map((layer) => layer.id)
  };

  keepDeclaredLayersAbove(map as unknown as esri.Map, rules);

  return map;
}

describe('keeping a declared layer above another', () => {
  it('lifts a layer that settled first above the one it names', () => {
    const rules = new Map([['rns-spaces', 'parking-lots']]);
    const map = fakeMap(['buildings', 'rns-spaces'], rules);

    map.add('parking-lots');
    map.add('line-paint');

    expect(map.order()).toEqual(['buildings', 'parking-lots', 'rns-spaces', 'line-paint']);
  });

  it('leaves a layer that is already above the one it names where it is', () => {
    const rules = new Map([['rns-spaces', 'parking-lots']]);
    const map = fakeMap(['parking-lots', 'rns-spaces', 'line-paint'], rules);

    map.add('campus-stops');

    expect(map.order()).toEqual(['parking-lots', 'rns-spaces', 'line-paint', 'campus-stops']);
  });

  it('does nothing while the layer it names is not on the map, and acts when it arrives', () => {
    const rules = new Map([['rns-spaces', 'parking-lots']]);
    const map = fakeMap(['rns-spaces'], rules);

    map.add('line-paint');
    expect(map.order()).toEqual(['rns-spaces', 'line-paint']);

    map.add('parking-lots');
    expect(map.order()).toEqual(['line-paint', 'parking-lots', 'rns-spaces']);
  });

  it('ignores a rule naming a layer that never arrives, rather than throwing', () => {
    const rules = new Map([['rns-spaces', 'a-layer-this-map-does-not-have']]);
    const map = fakeMap(['rns-spaces'], rules);

    map.add('parking-lots');

    expect(map.order()).toEqual(['rns-spaces', 'parking-lots']);
  });

  it('reads the rules on every change, so a source processed later is honoured', () => {
    const rules = new Map<string, string>();
    const map = fakeMap(['rns-spaces', 'parking-lots'], rules);

    rules.set('rns-spaces', 'parking-lots');
    map.add('line-paint');

    expect(map.order()).toEqual(['parking-lots', 'rns-spaces', 'line-paint']);
  });
});
