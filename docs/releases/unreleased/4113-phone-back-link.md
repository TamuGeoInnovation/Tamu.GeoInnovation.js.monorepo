---
issue: 4113
app: aggiemap
title: On a phone, the map listings have a way back again
testOnDev: |
  | The phone back link on the map listings ([#4113](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4113)) | [Parking & Transportation](https://dev.aggiemap.tamu.edu/all-maps/parking), on a phone or a window narrower than 769 px | A back link sits above the page's dotted line and goes to All Maps. The same on Athletics Events, Campus Events, Operations and 150th Anniversary. On a wide screen the full trail shows instead, as before. The link reads `‹ Back`, which is [#4111](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4111), released with this |
---

### On a phone, the map listings have a way back again

On a phone, the pages that list one kind of map - Parking & Transportation, Athletics Events, Campus Events, Operations
and the 150th Anniversary - had no back link: the trail is shown as a single back link at that width, and on these pages
a rule meant for wide screens hid it. They now have one, leading back to All Maps.
([#4113](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4113))

| Before                                                                                                         | After                                                                                                  |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| ![Parking & Transportation on a phone with no back link](../screenshots/4113-phone-back-link/before-phone.png) | ![The same page with a back link above the title](../screenshots/4113-phone-back-link/after-phone.png) |
