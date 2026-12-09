import esri = __esri;

/**
 * How far from a click, in screen pixels, a point or line feature still counts as under it. A hit test
 * reaches a marker by its symbol; a query has only the geometry, so it is given this much room instead.
 */
export const CLICK_TOLERANCE_PIXELS = 8;

/**
 * The features under a click, from the layers a hit test cannot see into yet (#2707).
 *
 * `view.hitTest` finds only what a layer view has already drawn. Until the buildings layer view holds the
 * graphics under the point, which on a fresh load is well after the page looks ready, it answers with
 * nothing and the click opened no popup: 0 of 20 clicks on dev once the framing had settled. The trip
 * planner never had the fault because it asked the buildings layer itself; this does the same for the popup,
 * and the trip planner now asks through it too (#2723).
 *
 * Only layers that open a popup are asked, top-most first as a hit test answers, and only those whose
 * layer view is still being made, is still drawing, or has drawn without every feature in view: once every
 * one has drawn all of them, an empty hit test is the truth, so a click on bare ground on a drawn map asks
 * nothing. A layer whose query fails is left out rather than losing the others' features.
 *
 * **Drawn is not complete** (#2785). A service can answer a tile query with an error in a 200 response, and
 * the layer view then draws without that tile's features and does not ask again: settled, and missing a square
 * of buildings for the rest of the visit, so the hit test there finds nothing. `hasAllFeaturesInView` is false
 * when "some queries failed to execute" (ArcGIS 4.29 and later), and stays false, so such a layer is asked on
 * every click, the whole layer once per click. Measured on production on 9 November 2026, it named exactly the
 * layers that had lost a tile on 10 loads of 10. In 2D only: in a scene the same property is also false when the
 * scene has thinned a layer's features, which is not a lost query, and would make every click ask every layer.
 *
 * **`drawn: true` asks the drawn layers too** (#2723): every visible layer that opens a popup, whatever its layer view
 * has drawn. The trip planner names a stop after the feature clicked, so it needs that feature on every click, not only
 * where a hit test could not have found it. It asked the buildings layer alone, so a click on a Nature Rx marker set a
 * stop named by its coordinates.
 *
 * **A layer view says it has drawn before its graphics can be hit-tested** (#4171), so its own state is not enough to
 * decide that an empty hit test is the truth. Measured on production on 9 December 2026, at a fixed point over a
 * building, sampled every 400 ms:
 *
 * ```
 *  2125 ms  viewUpdating=true   hitTestFindsPopupLayer=false   layer view drawing -> asked
 *  3332 ms  viewUpdating=true   hitTestFindsPopupLayer=false   layer view settled -> asked nothing   <-- lost click
 *  6196 ms  viewUpdating=true   hitTestFindsPopupLayer=true    hit test works again
 *  7076 ms  viewUpdating=false  hitTestFindsPopupLayer=true
 * ```
 *
 * For about three seconds the buildings layer view reported `updating: false` and `hasAllFeaturesInView: true` while
 * the hit test still could not see the building under the click, and the click was thrown away in silence: no popup,
 * no request, no error. That is the whole of the fault Tad reported - "first clicks hardly ever work, later clicks
 * sometimes work" is people clicking inside that window. So the **view's own `updating`** is read as well: while the
 * map is still settling an empty hit test is never taken as the truth. It is true across the whole window and goes
 * false only after the hit test recovers, and once the map has finished drawing it costs nothing - a click on bare
 * ground still asks no layer, which is what this guard exists for.
 */
export async function queryPopupLayersAtClick(
  view: esri.MapView | esri.SceneView,
  point: esri.Point,
  { drawn = false }: { drawn?: boolean } = {}
): Promise<esri.Graphic[]> {
  const layerViews = view.allLayerViews.toArray();
  const layers = (view.map?.allLayers.toArray() ?? [])
    .filter(
      (layer) => (layer as PopupLayer).popupComponent && typeof (layer as esri.FeatureLayer).queryFeatures === 'function'
    )
    .filter((layer) => {
      const layerView = layerViews.find((candidate) => candidate.layer === layer);

      if (!layerView) {
        return layer.visible;
      }

      return !layerView.suspended && (drawn || view.updating || layerView.updating || isMissingFeatures(view, layerView));
    })
    .reverse() as esri.FeatureLayer[];

  const answers = await Promise.all(
    layers.map((layer) => {
      const byDistance = layer.geometryType !== 'polygon' && view.resolution > 0;

      return layer
        .queryFeatures({
          geometry: point,
          spatialRelationship: 'intersects',
          ...(byDistance ? { distance: view.resolution * CLICK_TOLERANCE_PIXELS, units: 'meters' as const } : {}),
          outFields: ['*'],
          returnGeometry: true
        })
        .then((result) => result.features.map((feature) => Object.assign(feature, { layer: feature.layer ?? layer })))
        .catch(() => [] as esri.Graphic[]);
    })
  );

  return answers.flat();
}

/**
 * Whether a 2D feature layer view has drawn without some of the features in view, because a query for them failed.
 * Only `false` counts: a layer view with no such property (a graphics layer's, say) is not taken to be missing anything.
 */
function isMissingFeatures(view: esri.MapView | esri.SceneView, layerView: esri.LayerView): boolean {
  return view.type === '2d' && (layerView as esri.FeatureLayerView).hasAllFeaturesInView === false;
}

/** A layer that opens a popup: a definition's `popupComponent`, put on the layer when it is made. */
type PopupLayer = esri.Layer & { popupComponent?: unknown };
