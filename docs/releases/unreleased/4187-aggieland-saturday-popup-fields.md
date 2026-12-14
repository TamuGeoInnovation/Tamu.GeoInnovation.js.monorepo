---
issue: 4187
title: The Aggieland Saturday popups name the fields their service publishes, so lots and bus stops show their data
testOnDev: |
  | Aggieland Saturday popups ([#4187](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4187)) | [dev.aggiemap.tamu.edu/events/aggieland-saturday/map/d](https://dev.aggiemap.tamu.edu/events/aggieland-saturday/map/d) | Click any parking lot: the title reads **Aggieland Saturday Parking**, not `{attributes.Event} Parking`, and the panel shows **Type**, **Lot Name** and **Notes** - three lines, where it used to show one. Click any bus stop: the title names the stop's side, for example **Aggieland Saturday Bus Stop (West)**, and the panel shows **Stop Name** and **Route Number**. No popup anywhere on the map shows a literal `{attributes....}` |
---

### The Aggieland Saturday popups name the fields their service publishes

Clicking a parking lot on the [Aggieland Saturday map](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4187) gave a popup titled with the raw
template text `{attributes.Event} Parking` and a single line, "Lot Name: WCG". The lot's **Type** ("Paid Parking")
and **Notes** ("$5 Event Parking") were missing. A bus stop was titled
`Aggieland Saturday Bus Stop ({attributes.StopType})`, with no stop name and no route number.

The map's definition named its fields with capital letters - `Event`, `Type`, `Notes`, `StopType`, `StopName`,
`Route` - and the service publishes them in lower case: `event`, `type`, `notes`, `stoptype`, `stopname`,
`route`. Attribute names resolve **case-sensitively**, and a name that resolves to nothing is not an error: the
description line is dropped, and a title keeps its template. So the map had been quietly losing most of each
popup since the file was added in March 2025, and the only visible sign was a title nobody reads as a fault.

Seven references are now lower case. Nothing else about the map changes - same layers, same addresses, same
symbology.

| Before | After |
| --- | --- |
| ![The WCG lot popup titled "{attributes.Event} Parking", with only a Lot Name line](../screenshots/4187-aggieland-saturday-popup-fields/before-lot-popup.png) | ![The same popup titled "Aggieland Saturday Parking", showing Type, Lot Name and Notes](../screenshots/4187-aggieland-saturday-popup-fields/after-lot-popup.png) |
| ![The Kleberg bus stop popup titled "Aggieland Saturday Bus Stop ({attributes.StopType})", with no other lines](../screenshots/4187-aggieland-saturday-popup-fields/before-bus-stop-popup.png) | ![The same popup titled "Aggieland Saturday Bus Stop (West)", showing Stop Name Kleberg and Route Number 12](../screenshots/4187-aggieland-saturday-popup-fields/after-bus-stop-popup.png) |

**No other map is affected.** `big-event.definitions.ts` carries the same six capitalised names, but they are
commented out and inert.

**It is not a casing rule, and a check that assumed one would be wrong.** Capitalised field names are correct on
plenty of maps: `ev-chargers` reads `EV_Network` and `Ch_Level`, the parking maps read `LotName`,
`sustainable-transportation` reads `Bike_Sta_Name`. Only the service decides whether a name is right. So the new
check, `popup-template-fields.spec.ts`, asks the service: every `{attributes.X}` a popup template names must be a
field that layer publishes. It failed on all three of this map's templated layers before the fix and passes after.
Widening it to every map is [#4188](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4188).
