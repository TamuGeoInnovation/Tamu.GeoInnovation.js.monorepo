---
issue: 4133
title: On a phone, tapping a stop on the trip screen opens its search instead of dropping the trip
testOnDev: |
  | Tapping a stop on the phone trip screen keeps the trip ([#4133](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4133)) | [dev.aggiemap.tamu.edu/map/m?bldg=0446](https://dev.aggiemap.tamu.edu/map/m?bldg=0446), on a phone or at phone width | Tap **Directions To Here** in Rudder Tower's popup, then tap the empty start box: the address becomes `…/map/m/search/0` and the stop's search opens. Choose a building such as Memorial Student Center, and the trip screen comes back with it as the start, Rudder Tower as the destination, and the walk drawn. (Choosing *Current Location* there is a separate bug, [#4136](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4136).) Before, the address became `…/map/m` and the trip was gone |
---

### On a phone, tapping a stop on the trip screen opens its search instead of dropping the trip

On a phone, tapping either box on the trip screen, such as the empty start after **Directions To Here**, was meant
to open the search for that stop. Instead it sent the visitor back to the plain map and threw the trip away, so there
was no way to choose where to start from. The link behind the boxes was written in 2019 for how the phone screens
were laid out then, and it now pointed one level too high. It points at the stop's search again.
([#4133](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4133))

| Before | After |
| --- | --- |
| ![The trip screen after Directions To Here, with an empty start](../screenshots/4133-phone-trip-stop-search/before-production-trip.png) | ![The same trip screen on the fixed build](../screenshots/4133-phone-trip-stop-search/after-local-trip.png) |
| ![After tapping the start: the plain map, the trip gone](../screenshots/4133-phone-trip-stop-search/before-production-start-tapped.png) | ![After tapping the start: the search for the first stop](../screenshots/4133-phone-trip-stop-search/after-local-start-tapped.png) |
| There was no way to reach this | ![Memorial Student Center chosen as the start: the walk to Rudder Tower drawn](../screenshots/4133-phone-trip-stop-search/after-local-start-chosen.png) |
