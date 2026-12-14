---
issue: 4167
title: The Micromobility map is the first quick link, so it is reachable from any Maps page
testOnDev: |
  | Micromobility in the Quick Links block ([#4167](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4167)) | [dev.aggiemap.tamu.edu/all-maps](https://dev.aggiemap.tamu.edu/all-maps) | **Micromobility** is the first entry in the Quick Links block, ahead of Campus Main Parking, and opens the Micromobility map. The same block, in the same order, is at the foot of every All Maps category page, for example [Parking & Transportation](https://dev.aggiemap.tamu.edu/all-maps/parking-transportation) |
---

### The Micromobility map is the first quick link, so it is reachable from any Maps page

The Micromobility map shows where scooters and bikes may ride on campus. It has been on production since
[#2864](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2864), and in practice nobody could find it: reaching it meant opening All Maps, then the
**Parking & Transportation** tile, then reading the Transportation section above the parking columns - three
pages deep, behind a tile whose caption begins with "Parking". ([#4167](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4167))

It is now the **first entry in the Quick Links block**, ahead of Campus Main Parking. That block is the one
listing that names individual maps on the page a visitor is already looking at, and it renders on All Maps and
on every category page, so the map is one click from anywhere in the Maps section.

The six parking maps each move down one place and are otherwise unchanged. Nothing else about the Micromobility
map changes: same address, same layers, same section on the Parking & Transportation page.

| Before | After |
| --- | --- |
| ![The Quick Links block listing six parking maps, beginning with Campus Main Parking](../screenshots/4167-micromobility-quick-link/before-quick-links.png) | ![The same block with Micromobility first, ahead of Campus Main Parking](../screenshots/4167-micromobility-quick-link/after-quick-links.png) |

Two further pieces of the same request are open and not in this release: the map's own All Maps icon
([#4168](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4168)), and asking Transportation Services to add it to the maps dropdown on their own homepage
([#4169](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4169)).
