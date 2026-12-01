---
issue: 4036
app: aggiemap
title: The map answers clicks beside the help button
testOnDev: |
  | Clicks beside the help button ([#4036](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4036)) | [Fish Camp, session G](https://dev.aggiemap.tamu.edu/events/fish-camp/map/d?fish-camp-session=session-g), on a desktop | Click anywhere on the map, so the coordinates show in the bottom-left corner. Then click the map just right of the help button, above the coordinates: the coordinates change, and a building or lot there opens. Before, nothing happened. The help button still opens its list, and clicking the coordinates still copies them |
---

### The map answers clicks beside the help button

After any click on a map, the corner that holds the help button and the coordinates covered more of the map than it drew,
and a click on the empty part did nothing: a building or parking lot there could not be selected for the rest of the
visit. Those clicks now reach the map. Desktop only; a phone has neither control in that corner.
([#4036](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4036))

The dashed outline marks the corner's bounds and was added for these images only. Each shows the map after a click beside
the help button.

| Before: the click is ignored                                                                                       | After: the coordinates follow the click                                                                         |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| ![The corner's outline over the map, the coordinates unchanged](../screenshots/4036-corner-box/before-desktop.png) | ![The same corner, the coordinates those of the second click](../screenshots/4036-corner-box/after-desktop.png) |
