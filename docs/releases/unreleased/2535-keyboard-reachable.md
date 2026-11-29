---
issue: 2535
app: aggiemap
title: The main map's tabs and 2D/3D switch work from the keyboard
testOnDev: |
  | The main map by keyboard ([#2535](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2535)) | [The main map](https://dev.aggiemap.tamu.edu/map), on a desktop, without the mouse | Tab to the Directions, Bus Routes and Settings tabs: Enter and Space each open them, as a click does. Tab on from "All Maps": the "2D" switch now takes focus, with a ring, and Enter or Space switches the map to 3D |
---

### The main map's tabs and 2D/3D switch work from the keyboard

On the main map, the Directions, Bus Routes and Settings tabs took focus and were announced as buttons, but only a
mouse click opened them: Enter and Space did nothing. The 2D/3D switch could not be reached with Tab at all. So a visitor
without a mouse could not plan a route, see the buses, change the basemap or go to 3D. All four now work with Enter and
Space, and the switch takes focus, shows it, and says what it switches to. ([#2535](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2535))

| Before                                                                                                                                               | After                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| ![Tabbing on from All Maps skips the 2D switch and lands on the Features tab](../screenshots/2535-keyboard-reachable/before-next-after-all-maps.png) | ![Tabbing on from All Maps lands on the 2D switch, outlined](../screenshots/2535-keyboard-reachable/after-next-after-all-maps.png) |

Both are development builds run locally: "before" without this change, "after" with it.
