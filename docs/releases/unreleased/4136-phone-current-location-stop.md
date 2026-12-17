---
issue: 4136
title: On a phone, Current Location can be chosen as a trip stop
testOnDev: |
  | Current Location as a trip stop on a phone ([#4136](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4136)) | [dev.aggiemap.tamu.edu/map/m?bldg=0446](https://dev.aggiemap.tamu.edu/map/m?bldg=0446), on a phone with location allowed | Tap **Directions To Here**, tap the empty start box, and choose **Current Location**: the start reads "Current Location" and the walk from where you are to Rudder Tower is drawn. Before, the start stayed empty and nothing was drawn. Tapping the start box only opens its search once [#4133](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4133) is on dev as well |
---

### On a phone, Current Location can be chosen as a trip stop

On a phone, choosing **Current Location** in a trip stop's search came back to the trip screen with that stop still
empty, and no route, even with location allowed. The phone built its stop from the search result's attributes and
shape, which a location does not have, so the stop had no coordinates and was quietly left out. It is now built the
way the desktop builds one, which reads a location's latitude and longitude, so the walk from where the visitor is
gets drawn.
([#4136](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4136))

| Before | After |
| --- | --- |
| ![Current Location chosen as the start: the start is still empty and nothing is drawn](../screenshots/4136-phone-current-location-stop/before-production-after-location.png) | ![Current Location chosen as the start: the walk from where the visitor is to Rudder Tower is drawn](../screenshots/4136-phone-current-location-stop/after-local-after-location.png) |
