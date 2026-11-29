---
issue: 3968
app: aggiemap
title: The search box's clear button works from the keyboard
testOnDev: |
  | Clearing the search by keyboard ([#3968](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3968)) | [The main map](https://dev.aggiemap.tamu.edu/map), on a desktop | Search for a building and choose it, close its popup, then from the search box press Tab: focus lands on the ✕, outlined, and Enter or Space empties the box. A click on the ✕ still empties it. The same button is in the trip planner's stops, and on TS Events and UES Operations |
---

### The search box's clear button works from the keyboard

The ✕ that empties the search box, once a result is chosen, could only be pressed with a mouse: Tab went straight past it.
It is now a button, reached by Tab from the box and pressed with Enter or Space, and still clears with a click. The same
search box is used by the trip planner's stops and by the TS Events and UES Operations maps, which get the same button.
([#3968](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3968))

| Before                                                                                                                                               | After                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| ![Tab from the search box skips the clear button and lands on the first layer](../screenshots/3968-search-icons-keyboard/before-tab-from-search.png) | ![Tab from the search box lands on the clear button, outlined](../screenshots/3968-search-icons-keyboard/after-tab-from-search.png) |

Both are development builds run locally: "before" without this change, "after" with it.
