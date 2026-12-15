---
issue: 4179
title: Picking a search result works again on the parking and event maps
testOnDev: |
  | A picked search result shows on the parking and event maps ([#4179](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4179)) | [dev.aggiemap.tamu.edu/parking/ts-main-parking](https://dev.aggiemap.tamu.edu/parking/ts-main-parking) | Type `Evans` in Find Building or Parking and click Evans Library (0468.1): the map zooms to it, highlights it and opens its details. Try one event map too, such as Visitor Parking |
---

### Picking a search result works again on the parking and event maps

On Main Campus Parking, Visitor, Accessible, EV Chargers, Aggie Family Parade and every other parking and event map,
typing a building into Find Building or Parking and clicking a result did nothing. The main map was not affected.
These maps keep their own copy of the map service, and since 25 November ([#3607](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3607))
the code that shows a picked result had been using the main map's, which has no map on these pages. It now uses the
page's own. ([#4179](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4179))

| Before                                                                                                                                                                                        | After                                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Main Campus Parking after clicking Evans Library (0468.1): the result fills the search box and the map does not move](../screenshots/4179-parking-map-search-result/before-after-click.png) | ![The same, fixed: Evans Library highlighted, the map zoomed to it and its details open](../screenshots/4179-parking-map-search-result/after-after-click.png) |
