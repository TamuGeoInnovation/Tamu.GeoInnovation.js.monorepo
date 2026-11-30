---
issue: 2492
app: aggiemap
title: The accessible-parking icons on six athletics maps are no longer squashed
testOnDev: |
  | Athletics icons in their own shape ([#2492](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2492)) | [Softball](https://dev.aggiemap.tamu.edu/parking/softball-parking), [Soccer](https://dev.aggiemap.tamu.edu/parking/soccer-parking), [Swimming](https://dev.aggiemap.tamu.edu/parking/swimming-parking), [Volleyball](https://dev.aggiemap.tamu.edu/parking/volleyball-parking), [Outdoor Track](https://dev.aggiemap.tamu.edu/parking/outdoor-track-parking) and [Women's Basketball](https://dev.aggiemap.tamu.edu/events/womens-basketball), on a desktop and on a phone | The accessible-parking pins are taller than wide, as the image is, on the map and in the legend: no longer squeezed into a square. They are the same height as before. Baseball, Indoor Track and Men's Basketball looked right already and are unchanged |
---

### The accessible-parking icons on six athletics maps are no longer squashed

The accessible-parking pin on the Softball, Soccer, Swimming, Volleyball, Outdoor Track and Women's Basketball maps was
squeezed into a square, about a fifth narrower than its picture. The athletics services declare a square size for an
image that is taller than wide; the maps now keep the icon's height and draw it in its picture's own shape. The services
are being reported to the GIS team, and this stops once they declare the right size.
([#2492](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2492))

| Before                                                                                                                                         | After                                                                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| ![Softball Parking: the accessible-parking pins squeezed square](../screenshots/2492-athletics-icon-ratio/before-softball-parking-desktop.png) | ![The same pins in their own taller shape](../screenshots/2492-athletics-icon-ratio/after-softball-parking-desktop.png) |
| ![Softball Parking on a phone, before](../screenshots/2492-athletics-icon-ratio/before-softball-parking-phone.png)                             | ![On a phone, after](../screenshots/2492-athletics-icon-ratio/after-softball-parking-phone.png)                         |
| ![Women's Basketball, before](../screenshots/2492-athletics-icon-ratio/before-womens-basketball-desktop.png)                                   | ![Women's Basketball, after](../screenshots/2492-athletics-icon-ratio/after-womens-basketball-desktop.png)              |

The other four maps' images, at both widths, are in `docs/screenshots/2492-athletics-icon-ratio/`.
