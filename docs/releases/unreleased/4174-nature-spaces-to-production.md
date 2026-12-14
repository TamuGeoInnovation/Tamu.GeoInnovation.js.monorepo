---
issue: 4174
title: Nature Spaces is on the main map on production
testOnDev: |
  | Nature Spaces on the main map ([#4174](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4174)) | [dev.aggiemap.tamu.edu/map/d](https://dev.aggiemap.tamu.edu/map/d) | Open **Layers** and turn on **Nature Spaces**: 36 spaces draw. Click one for its popup and photographs. Search "Hensel" and pick Hensel Park from **Nature Spaces**. Open [?naturerx=4](https://dev.aggiemap.tamu.edu/map/d?naturerx=4) - it opens Hensel Park. This is how production now behaves too; dev has looked like this since 3 November |
---

### Nature Spaces is on the main map on production

The Nature Rx layer - **Nature Spaces** on the site - has been on the main map on development since [#2630](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2630) and deliberately kept out of production builds since [#2673](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2673) on 6 November, because the feature was not finished. The GIS team have confirmed the photographs are good enough, and it is released.
([#4174](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4174))

A visitor on production now gets a **Nature Spaces** entry in Layers, off until they turn it on; the 36 spaces with their popups and photo carousels; search by space name and by key word; `?naturerx=` shared links; and a trip-planner stop named after the space when they click a marker ([#2723](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2723)).

Nothing about the layer itself changes. The service was always production's own and public, and a development build has always read it, so what was gated was readiness rather than availability - the layer and its two search sources were simply left out of a production bundle. This takes that gate off, and takes the layer out of the smoke suite's development-only list in the same change, so production requesting the service stops being a failure and starts being checked like any other layer.

**One known fault ships with it.** Searching by **amenity** does not work - "hammocks" finds none of the four spaces that have them ([#2632](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2632), open). Searching by space name works. The layer was released on the maintainer's instruction with that outstanding.

**No layer is held back from production now**, for the first time: `DEVELOPMENT_ONLY_LAYER_SOURCES` is empty. The mechanism is kept and still cross-checked against the smoke suite, so the next layer that is not ready is one entry away.
