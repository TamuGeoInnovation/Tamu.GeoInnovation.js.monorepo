---
issue: 3961
app: gisday
title: A sponsor's or presenter's page that does not exist says so
testOnDev: |
  | Missing sponsor and presenter pages ([#3961](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3961)) | Not on dev: GIS Day has no dev site yet ([#1525](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1525)). On production after release: `/sponsors/details/` and `/presenters/details/` followed by a made-up guid | Each shows "Sorry, We couldn't find that page." with the address left as typed, as a session that does not exist already does; a real sponsor's and presenter's pages are unchanged |
---

### A sponsor's or presenter's page that does not exist says so

A link to a sponsor or a presenter that is no longer there, or never was, opened a page with nothing in it: the sponsor
page an empty body under the header, the presenter page only its search box. Each now shows the site's own
"We couldn't find that page." with the address left as it was, as a session's page already did. The three pages share
one way of doing it. ([#3961](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3961))

|                    | Before                                                                                                                                                                | After                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sponsor, desktop   | ![A sponsor page for a made-up guid, with nothing between the header and the footer](../screenshots/3961-gisday-detail-not-found/before-sponsor-desktop.png)          | ![The same address showing "Sorry, We couldn't find that page."](../screenshots/3961-gisday-detail-not-found/after-sponsor-desktop.png)            |
| Sponsor, phone     | ![A sponsor page for a made-up guid on a phone, with nothing between the header and the footer](../screenshots/3961-gisday-detail-not-found/before-sponsor-phone.png) | ![The same address on a phone showing "Sorry, We couldn't find that page."](../screenshots/3961-gisday-detail-not-found/after-sponsor-phone.png)   |
| Presenter, desktop | ![A presenter page for a made-up guid, showing only the presenter search](../screenshots/3961-gisday-detail-not-found/before-presenter-desktop.png)                   | ![The same address showing "Sorry, We couldn't find that page."](../screenshots/3961-gisday-detail-not-found/after-presenter-desktop.png)          |
| Presenter, phone   | ![A presenter page for a made-up guid on a phone, showing only the presenter search](../screenshots/3961-gisday-detail-not-found/before-presenter-phone.png)          | ![The same address on a phone showing "Sorry, We couldn't find that page."](../screenshots/3961-gisday-detail-not-found/after-presenter-phone.png) |

Both columns are development builds served with an API that answers 404 for the made-up guid, as the API does once
[#3952](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3952) is released: "before" is the front end without this change, "after" with it.
