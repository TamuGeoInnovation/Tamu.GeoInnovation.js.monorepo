---
issue: 3969
app: aggiemap
title: The map's coordinates can be shown and copied from the keyboard
testOnDev: |
  | Coordinates by keyboard ([#3969](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3969)) | [The main map](https://dev.aggiemap.tamu.edu/map), on a desktop (a phone has no coordinates box, by design) | Tab to the map and press an arrow key: the latitude and longitude of the map's centre show bottom left, as a click shows the clicked point. Press Tab until the box is outlined, then Enter or Space: it copies, and flashes as a click does. A click on the map still shows the clicked point. The same box is on the TS Events and UES Operations maps |
---

### The map's coordinates can be shown and copied from the keyboard

The box that shows a point's latitude and longitude appeared only after a click on the map, so a visitor without a
mouse could never see it, let alone copy from it. Moving the map with the keyboard, which already lists the buildings in
the middle of the map, now shows the latitude and longitude of the map's centre, and the box is reached by Tab and copied
with Enter or Space, as a click copies. A click still shows the clicked point.
([#3969](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3969))

| Before                                                                                                                         | After                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| ![The main map moved with an arrow key: no coordinates are shown](../screenshots/3969-coordinates-keyboard/before-desktop.png) | ![The same: the centre's latitude and longitude show bottom left](../screenshots/3969-coordinates-keyboard/after-desktop.png) |
| ![On a phone, which shows no coordinates box](../screenshots/3969-coordinates-keyboard/before-phone.png)                       | ![Unchanged on a phone: the box is for larger screens](../screenshots/3969-coordinates-keyboard/after-phone.png)              |
