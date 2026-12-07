---
issue: 4111
app: aggiemap
title: On a phone, the back link reads "‹ Back" instead of garbled characters
testOnDev: |
  | The phone back link’s label ([#4111](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4111)) | [All Maps](https://dev.aggiemap.tamu.edu/all-maps), on a phone or a window narrower than 769 px | The link above the title reads `‹ Back`. It read `â€¹Â Back` before. The same on the five section pages, where the link itself is new ([#4113](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4113)) |
---

### On a phone, the back link reads "‹ Back"

At phone width the trail of links at the top of a map listing is replaced by a single back link. Its label was shipped reading `â€¹Â Back`. ([#4111](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4111))

The two characters it is meant to show - a single left angle quote and a non-breaking space - had been written into the stylesheet already double-encoded, so the browser drew faithfully what the file said. Nothing was wrong with the code around it, which is why it survived: the label is drawn by the stylesheet rather than written in the page, so it does not appear in the page’s text, in a search, or in what a screen reader announces - that reads the link’s destination instead, deliberately.

| Before | After |
| --- | --- |
| ![The back link on All Maps at phone width, reading garbled characters](../screenshots/4111-back-link-label/before-phone.png) | ![The same link reading a left angle quote and Back](../screenshots/4111-back-link-label/after-phone.png) |
