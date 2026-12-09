---
issue: 4171
title: A click on a map that is still drawing opens its popup, instead of being thrown away
testOnDev: |
  | Clicking a building straight after the map loads ([#4171](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4171)) | [dev.aggiemap.tamu.edu/map/d](https://dev.aggiemap.tamu.edu/map/d) | Hard-reload the page (Ctrl+F5) and click a building as soon as one is drawn, without waiting. Its popup opens. Repeat a few times, clicking earlier each time: no click should do nothing. Then click bare ground - the popup closes, as before |
---

### A click on a map that is still drawing opens its popup, instead of being thrown away

Tad Fifer reported that clicking a building did nothing on a fresh load of the map: the first clicks hardly ever worked, and later clicks sometimes did. Reproduced on production, with no console error, no failed request and nothing in the network log - the click was being discarded in silence.
([#4171](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4171))

A click asks `view.hitTest` what is under it. When nothing under the click opens a popup, the map asks the layers themselves, because an empty hit test can just mean the layer has not drawn there yet (#2718). That fallback only asked a layer whose layer view was still being made, still drawing, or had drawn without every feature in view - on the premise that once every layer view has drawn all of its features, an empty hit test is the truth.

**It is not.** A feature layer view reports `updating: false` and `hasAllFeaturesInView: true` about three seconds before its graphics can be hit-tested. In that window the hit test found nothing, the fallback asked nothing, and the click was lost. Measured on production on 9 December 2026, at a fixed point over a building, sampled every 400 ms:

```
 2125 ms  viewUpdating=true   hitTestFindsPopupLayer=false   layer view drawing -> fallback asked
 3332 ms  viewUpdating=true   hitTestFindsPopupLayer=false   fallback asked nothing   <-- click thrown away
 6196 ms  viewUpdating=true   hitTestFindsPopupLayer=true    hit test works again
 7076 ms  viewUpdating=false  hitTestFindsPopupLayer=true
```

The view's own `updating` is true across the whole window and goes false only after the hit test recovers, so it is now read as well: while the map is still settling, an empty hit test is never taken as the truth. Once the map has finished drawing nothing changes - a click on bare ground still asks no layer, which is what that guard exists for.

**It was never the joined field names** (#4143, #4153), and never the production GIS servers. Checked on production: on the main map no layer that opens a popup has a qualified `definitionExpression`, every one asks for `*`, and the buildings layer publishes no joined field names at all. All 17 layers load with no error, and the same click works seconds later against the same services. It is a race, which is why an environment where you happen to click late looks healthy.

**Why no check caught it, and what is being done about it.** Both popup checks in the smoke suite wait for the map to finish drawing before their first click - they poll until the probe reports `drawing: false`, which is the view's own `updating`. The fault exists only while that is true, so the suite waits it out and then tests. It is structurally blind to this, on every map and in every tier, and no timeout or retry changes that. A check that clicks while the map is still settling is [#4172](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4172).

`queryPopupLayersAtClick` had no test of its own, which is how the premise went unchecked for a month. It has one now: ten cases covering the fault and every behaviour the guard already had, proven to fail against the unfixed condition first.
