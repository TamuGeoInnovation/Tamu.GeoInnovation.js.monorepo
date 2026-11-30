---
issue: 2081
app: aggiemap
title: Points of Interest can be seen on the main map
testOnDev: |
  | Points of Interest's size ([#2081](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2081)) | [The main map](https://dev.aggiemap.tamu.edu/map) | Turn on Points of Interest in the Layers list, with Accessible Building Entrances also on, and zoom to the middle of campus: the magenta circles are about two-thirds the size of the entrance markers and easy to pick out, where they were specks. Same colour and black outline as before, and the legend shows the same circle |
---

### Points of Interest can be seen on the main map

The main map's 45 Points of Interest were drawn as circles 4 points across, the size their service publishes,
and nearly disappeared beside the accessible-entrance markers on the same map. They are now drawn at 8 points, with the
service's own colour and outline, until the service publishes a size that can be seen
([#2081](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2081), asked of the GIS team in
[#3995](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3995)).

| Before                                                                                                                     | After                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| ![Points of Interest as 4-point specks among the entrance markers](../screenshots/2081-poi-symbol-size/before-desktop.png) | ![The same view with Points of Interest at 8 points](../screenshots/2081-poi-symbol-size/after-desktop.png) |

The size was chosen from five, side by side:

![Points of Interest at 4, 8, 10, 12 and 14 points over the same part of campus](../screenshots/2081-poi-symbol-size/sizes-compared.png)
