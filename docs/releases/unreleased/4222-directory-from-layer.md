---
issue: 4222
title: The building directory is built from the map's own buildings, so every row opens one
testOnDev: |
  | The building directory lists only buildings the map has ([#4222](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4222)) | [dev.aggiemap.tamu.edu/directory](https://dev.aggiemap.tamu.edu/directory) | Type `Engineering Activities`: Bldg A and Bldg B are listed and Bldg C is not, because the map has no Bldg C. Click any row and the map opens on that building. The 4H Conference Center dormitories and other RELLIS and Bryan addresses are gone |
---

### The building directory is built from the map's own buildings, so every row opens one

The Building Directory came from a file committed alongside the site, a facilities inventory of 1,777 rows, and
**932 of them named a building the map does not have**: clicking those rows opened the map on nothing. The inventory
covers the whole system, so it listed the 4H Conference Center dormitories, Bryan and Houston CIS space and addresses
out at RELLIS beside the College Station campus, with no way to tell which was which.

It now reads the buildings layer the main map itself draws, so a row exists only if the building does, and every name,
number and abbreviation is the one the map holds. 966 buildings are listed. Nothing has to be regenerated or committed
when a building is added, renamed or taken down - the directory says what the map says, the same day.
([#4222](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4222))

Buildings the layer carries with no name are not listed: 1,021 of its 1,987 structures have none, and a row showing a
number alone helps nobody find anything. That is a question for the GIS team rather than one this page can answer.

| Before                                                                                                                                                              | After                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![The directory listing 3400 S Texas and seven 4H Conference Center rows, none of which are on the map](../screenshots/4222-directory-from-layer/before-list.png) | ![The same page listing Academic Building, Adams Band Hall and Adriance Lab, each of which the map has](../screenshots/4222-directory-from-layer/after-list.png) |
