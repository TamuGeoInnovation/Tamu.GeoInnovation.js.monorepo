---
issue: 4154
title: Legend rows no longer vanish at random on the parking maps
testOnDev: |
  | Legend rows are kept by their ids ([#4154](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4154)) | [dev.aggiemap.tamu.edu/parking/permit-select-freshman](https://dev.aggiemap.tamu.edu/parking/permit-select-freshman) | The legend shows a red Resident Student Priority row and a blue Freshman Student Selectable row under their headings, on every reload. The fault it fixes is random on production, so dev cannot show it failing |
---

### Legend rows no longer vanish at random on the parking maps

The legend keeps a row only if the layer has features for it, and it asked the server for a count.
Transportation's production services answer that count with a wrong 0 about one time in seven
([#4147](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4147)), so on a given load a parking map's legend could show a heading with no symbol under it.
It now asks for the features' ids and counts them, which the server gets right every time.
([#4154](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4154))

The images are from a local build with every count answered 0, as the server does one time in seven; the
fault itself is random, so it cannot be photographed on demand.

| Before | After |
| --- | --- |
| ![Freshman Selectable Parking with every count answered 0: both legend headings, no rows](../screenshots/4154-legend-count-by-ids/before.png) | ![The same, with the fix: each heading keeps its row and symbol](../screenshots/4154-legend-count-by-ids/after.png) |
