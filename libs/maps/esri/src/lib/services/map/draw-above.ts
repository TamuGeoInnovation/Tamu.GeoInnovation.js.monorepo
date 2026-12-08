import esri = __esri;

/**
 * Keeps a layer drawn above another one, whatever order the two finish loading in (#4105).
 *
 * A map's layers are added one at a time, as each one is made, so the order they end up in is the
 * order their promises settle rather than the order they were asked for. `layerIndex` cannot fix
 * that: `Map.add()` clamps an index to the collection's current length, so a layer that settles
 * first is put at the bottom of the group however high an index it asks for, and every layer that
 * settles later is appended above it. The same race is why the selection highlight needs
 * `keepSelectionLayerOnTop` (#1805, #1849).
 *
 * It matters whenever a layer's labels have to sit above a filled layer. A feature layer's labels
 * are drawn in the view's own label pass, above every layer, so a feature layer could sit anywhere.
 * A map image layer's labels are part of the image the server draws, so they obey layer order like
 * any other pixels: the main parking map's RNS Spaces labels came back from its service correct and
 * were hidden underneath the opaque Parking Lots fill.
 *
 * Declared on the layer source as `drawAbove: '<the other layer's id>'`. Rules are enforced whenever
 * a layer is added, so a rule may name a layer that is not on the map yet, or never arrives.
 *
 * @param map The map to watch.
 * @param rules Layer id to the id of the layer it must stay above. Read on every change, so the
 *   caller may keep adding to it as sources are processed.
 */
export function keepDeclaredLayersAbove(map: esri.Map, rules: Map<string, string>): IHandle {
  const apply = () => {
    rules.forEach((aboveLayerId, layerId) => {
      const layer = map.layers.find((candidate) => candidate.id === layerId);
      const above = map.layers.find((candidate) => candidate.id === aboveLayerId);

      if (!layer || !above) {
        return;
      }

      const target = map.layers.indexOf(above);

      if (map.layers.indexOf(layer) < target) {
        map.reorder(layer, target);
      }
    });
  };

  const handle = map.layers.on('change', (event) => {
    if (event.added.length === 0) {
      return;
    }

    apply();
  });

  apply();

  return handle;
}
