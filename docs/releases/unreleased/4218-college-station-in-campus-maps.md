---
issue: 4218
title: Campus Maps lists College Station first
testOnDev: |
  | College Station leads Campus Maps ([#4218](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4218)) | [dev.aggiemap.tamu.edu/all-maps/campus](https://dev.aggiemap.tamu.edu/all-maps/campus), and the Campus Maps section of [dev.aggiemap.tamu.edu/all-maps](https://dev.aggiemap.tamu.edu/all-maps) | Both lists start with College Station, with its picture, ahead of the ten other campuses in alphabetical order. Its tile opens the main map at `/map`, and its copy field shows that address |
---

### Campus Maps lists College Station first

The Campus Maps lists - the page at `/all-maps/campus` and the section on All Maps - held only the ten campuses outside
College Station, so a visitor looking there for the main campus could not find it. College Station is now listed first,
with its own picture, and opens the main map. The other campuses keep their alphabetical order.
([#4218](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4218))

| Before | After |
| --- | --- |
| ![The Campus Maps page with ten campuses and no College Station](../screenshots/4218-college-station-in-campus-maps/campus-maps-page-before.png) | ![The Campus Maps page with College Station first](../screenshots/4218-college-station-in-campus-maps/campus-maps-page-after.png) |
| ![The Campus Maps section of All Maps, starting at DC / Bush School](../screenshots/4218-college-station-in-campus-maps/all-maps-campus-section-before.png) | ![The Campus Maps section of All Maps, starting at College Station](../screenshots/4218-college-station-in-campus-maps/all-maps-campus-section-after.png) |

The "before" images are dev, and the "after" images a local build of this change.
