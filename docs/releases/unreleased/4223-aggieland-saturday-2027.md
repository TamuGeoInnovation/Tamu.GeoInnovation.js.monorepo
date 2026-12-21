---
issue: 4223
title: Aggieland Saturday carries its 2027 date and a map-updates notice
testOnDev: |
  | Aggieland Saturday 2027 ([#4223](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4223)) | [dev.aggiemap.tamu.edu/events/aggieland-saturday/map/d](https://dev.aggiemap.tamu.edu/events/aggieland-saturday/map/d) | No "This event has passed" toast. A "Map updates in progress" notice opens over the map, once per browser session, and "Got it" closes it. Aggieland Saturday is still listed under Spring on All Maps, and [`/events.ics`](https://dev.aggiemap.tamu.edu/events.ics) lists it on 27 February 2027 |
---

### Aggieland Saturday carries its 2027 date and a map-updates notice

The Aggieland Saturday map still carried 2026's date, so it opened by saying the event had passed. It now carries
Saturday, 27 February 2027, and tells visitors that its parking, shuttle routes and stops are being updated for this
year's event and to check back closer to the date. The events calendar feed lists the 2027 date.
([#4223](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4223))

The notice is temporary: it comes out once the 2027 data is final, which
[#4213](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4213) stays open to ask for.

| Before | After |
| --- | --- |
| ![The Aggieland Saturday map opening with "This event has passed"](../screenshots/4223-aggieland-saturday-2027/before.png) | ![The Aggieland Saturday map opening with the "Map updates in progress" notice](../screenshots/4223-aggieland-saturday-2027/after.png) |

The "before" image is dev, and the "after" image a local build of this change.
