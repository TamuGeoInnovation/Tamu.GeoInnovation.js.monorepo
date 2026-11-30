---
issue: 2068
app: aggiemap
title: A map whose event is over opens normally, with a notice that says so
testOnDev: |
  | A past event map ([#2068](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2068)) | [dev.aggiemap.tamu.edu/events/muster](https://dev.aggiemap.tamu.edu/events/muster), on a desktop and on a phone | No dialog over the map. A notice in the corner says "This event has passed"; it pauses while the pointer is on it, closes with its ✕, and goes by itself after a few seconds. The map pans and zooms, and the layers, search and legend work while the notice shows |
  | The 150th Anniversary maps are retired ([#2068](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2068)) | [dev.aggiemap.tamu.edu/events/150th-kickoff](https://dev.aggiemap.tamu.edu/events/150th-kickoff), [/events/kickoff-at-kyle](https://dev.aggiemap.tamu.edu/events/kickoff-at-kyle) and [/events/spirit-of-150-week](https://dev.aggiemap.tamu.edu/events/spirit-of-150-week) | Each opens the page saying the event has ended, not a map. None of the three is listed on All Maps or on the 150th Anniversary page |
---

### A map whose event is over opens normally, with a notice that says so

Sixteen event maps whose dates have all passed met every visitor with a "This event has passed" dialog over the map,
which had to be cleared before the map could be used. They now open normally. A notice in the corner says the event has
passed, the same kind of notice the maps already show for an event coming up: it can be closed, and it goes by itself
after a few seconds. The map behind it works throughout.

The three 150th Anniversary maps (the Opening Ceremony, Kickoff at Kyle and Spirit of 150 Week) are retired, since the
anniversary is over. A link to one opens the page saying the event has ended, as other retired event maps do.

The twelve campus event maps among the sixteen still show last year's dates until their organisers send this year's
([#2039](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2039)), but they are no longer a
dead end.
([#2068](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2068))

| Before                                                                                                   | After                                                                                                              |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| ![Muster, desktop: the dialog over the map](../screenshots/2068-past-event-notice/before-desktop.png)    | ![Muster, desktop: the map, with the notice in the corner](../screenshots/2068-past-event-notice/after-desktop.png) |
| ![Muster, phone: the dialog over the map](../screenshots/2068-past-event-notice/before-phone.png)        | ![Muster, phone: the map, with the notice](../screenshots/2068-past-event-notice/after-phone.png)                   |
