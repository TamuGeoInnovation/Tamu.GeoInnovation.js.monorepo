---
issue: 3972
app: aggiemap
title: A chosen search result's details open below the search box
testOnDev: |
  | Search box with a result open ([#3972](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3972)) | [The main map](https://dev.aggiemap.tamu.edu/map), on a desktop | Search for Evans Library and choose it. Its details open below the search box, which stays in view: its ✕ empties it, and a new search's results open over the details and can be chosen. Choosing a tab still closes the details, and clicking a building with the panel closed still opens it. On a phone nothing changes |
---

### A chosen search result's details open below the search box

On a desktop, choosing a search result opened its details over the whole side panel, the search box included, so its ✕
could not be reached and the next search began with closing the details. The details now open below the search box,
which stays usable: its ✕ clears it, and a new search's results open over the details. The phone, which shows details
as a sheet at the bottom of the map, is unchanged.
([#3972](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3972))

| | Before | After |
| --- | --- | --- |
| Desktop | ![Evans Library's details covering the whole side panel, search box included](../screenshots/3972-popup-covers-search/before-desktop.png) | ![Evans Library's details below the search box, which shows the search and its clear button](../screenshots/3972-popup-covers-search/after-desktop.png) |
| Phone | ![Evans Library chosen on a phone, details at the bottom](../screenshots/3972-popup-covers-search/before-phone.png) | ![The same on a phone, unchanged](../screenshots/3972-popup-covers-search/after-phone.png) |
