---
issue: 4214
title: The parking and event maps open on the new light campus basemap
testOnDev: |
  | The light campus basemap on the parking and event maps ([#4214](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4214)) | [Visitor Parking](https://dev.aggiemap.tamu.edu/transportation/visitor-parking), [Muster](https://dev.aggiemap.tamu.edu/events/muster), and any other parking or event map; [the main map](https://dev.aggiemap.tamu.edu/map) for comparison | In a private window, each parking and event map opens on the light campus basemap (pale green campus, gray roads), not Topographic, with the buildings under construction hatched as on the main map. The main map still opens on Aggieland. Tailgating keeps its own basemap. Each map now opens one level closer than it did on Topographic: check the lots you expect are still in view |
---

### The parking and event maps open on the new light campus basemap

The GIS team published a lighter version of the campus basemap for the parking and event maps, in the style of
Esri's World Topographic map: a pale green campus, gray roads, light gray walks and building shadows. Every parking
and event map now opens on it, whichever basemap the visitor last chose, and the buildings under construction are
hatched on it as they are on the main map. A link that names a basemap still opens on that one.
([#4214](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4214))

- **The main map keeps Aggieland**, and so do the satellite campus maps, the kiosks and the construction map.
- **Football Tailgating** and the tailgating kiosk keep the basemap they already open on.
- **Each map opens one level closer than it did**, at the same zoom as the main map: the campus basemaps number their
  levels one below Esri's own. On Visitor Parking that leaves the NSG garage out of the first view.

| Before (Topographic)                                                                           | After (light campus basemap)                                                                 |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| ![Visitor Parking before](../screenshots/4214-light-campus-basemap/visitor-parking-before.png) | ![Visitor Parking after](../screenshots/4214-light-campus-basemap/visitor-parking-after.png) |
| ![Muster before](../screenshots/4214-light-campus-basemap/muster-before.png)                   | ![Muster after](../screenshots/4214-light-campus-basemap/muster-after.png)                   |
