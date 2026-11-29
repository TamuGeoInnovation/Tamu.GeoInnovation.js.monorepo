---
issue: 3986
app: aggiemap
title: The keyboard viewfinder names every building, never showing a template
testOnDev: |
  | The viewfinder's building names ([#3986](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3986)) | [The main map](https://dev.aggiemap.tamu.edu/map), on a desktop (phones have no viewfinder) | Tab to the map and press an arrow key: the numbered list of buildings in the middle of the map shows a name, or "Building" and a number for a building with no name, such as "Building T011". Nothing reads `{attributes.bldgname}`. The same list is on the TS Events and UES Operations maps |
---

### The keyboard viewfinder names every building, never showing a template

Moving the map with the keyboard lists the buildings in the middle of the map, to be chosen by number. About half the
campus's buildings have no name in the campus data, and the list showed those as `{attributes.bldgname}`. They are now
listed by their building number, as their popup is headed, and the list never shows a template.
([#3986](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3986))

| Before                                                                                                                             | After                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| ![The viewfinder list with five buildings shown as {attributes.bldgname}](../screenshots/3986-viewfinder-names/before-desktop.png) | ![The same five listed as Building T011, T012, T039, T040 and T041](../screenshots/3986-viewfinder-names/after-desktop.png) |
