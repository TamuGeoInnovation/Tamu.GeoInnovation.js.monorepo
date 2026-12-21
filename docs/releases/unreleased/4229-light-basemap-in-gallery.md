---
issue: 4229
title: The light campus basemap is a choice in the basemap gallery
testOnDev: |
  | Light campus basemap in the gallery ([#4229](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4229)) | [dev.aggiemap.tamu.edu/map/d/settings](https://dev.aggiemap.tamu.edu/map/d/settings) | "Aggieland light" is listed second, under Aggieland. Choosing it draws the lighter campus basemap with buildings under construction still hatched. The map still opens on Aggieland. The same entry appears on an event map, e.g. [Aggieland Saturday](https://dev.aggiemap.tamu.edu/events/aggieland-saturday/map/d), where it is the basemap the map opens on and is marked as the one showing |
---

### The light campus basemap is a choice in the basemap gallery

[#4214](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4214) asked for two things: that
the parking and event maps open on the new light campus basemap, and that it join the list of basemaps a visitor can
choose. Only the first was built. Sixty-nine map definitions opened on it and nothing offered it, so a visitor who
switched to another basemap could not switch back, and the maps that keep Aggieland - the main map among them - could
not reach it at all.
([#4229](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4229))

It is offered on both environments, because both services are published. Aggieland stays first, so every map opens on
the basemap it opened on before.

| Before | After |
| --- | --- |
| ![The basemap gallery listing Aggieland and the three raster versions, with no light basemap](../screenshots/4229-light-basemap-in-gallery/before-gallery-without-light.png) | ![The same gallery with "Aggieland light" listed second, under Aggieland](../screenshots/4229-light-basemap-in-gallery/after-gallery-with-light.png) |

The "before" image is dev, and the "after" image a local build of this change, served from `localhost` so that it
shows the same development-only entries as dev rather than production's shorter list.
