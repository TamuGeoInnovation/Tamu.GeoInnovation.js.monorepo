---
issue: 3890
app: gisday
title: The high school section is gone
testOnDev: |
  | No high school section ([#3890](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3890)) | Not on dev: GIS Day has no dev site yet ([#1525](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1525)). On production after release, on a phone: the menu, then About; and the addresses `/highschool` and `/competitions/highschool` | About lists About, Sponsors and Volunteer, with no High School Portal. Both addresses say "We couldn't find that page." and keep the address as typed. The desktop menu and the Competitions page are unchanged |
---

### The high school section is gone

Houston-area GIS Day is no longer hosted, so the site's high school section has been removed rather than left to go
stale. The phone menu's About no longer offers the High School Portal, and the portal's page and the high school essay
contest's page are deleted. Anyone following an old link to either is told the page was not found, inside the site. The
desktop menu and the Competitions page already left them out, and look as they did.
([#3890](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3890))

|                            | Before                                                                                                                            | After                                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Phone menu, About          | ![The phone menu's About, listing the High School Portal last](../screenshots/3890-gisday-no-high-school/before-header-phone.png) | ![The phone menu's About, with About, Sponsors and Volunteer](../screenshots/3890-gisday-no-high-school/after-header-phone.png) |
| Desktop menu, About        | ![The desktop About menu](../screenshots/3890-gisday-no-high-school/before-header-desktop.png)                                    | ![The desktop About menu, unchanged](../screenshots/3890-gisday-no-high-school/after-header-desktop.png)                        |
| Desktop menu, Competitions | ![The desktop Competitions menu](../screenshots/3890-gisday-no-high-school/before-header-competitions-desktop.png)                | ![The desktop Competitions menu, unchanged](../screenshots/3890-gisday-no-high-school/after-header-competitions-desktop.png)    |
| Competitions page          | ![The Competitions page](../screenshots/3890-gisday-no-high-school/before-competitions-desktop.png)                               | ![The Competitions page, unchanged](../screenshots/3890-gisday-no-high-school/after-competitions-desktop.png)                   |
| Competitions page, phone   | ![The Competitions page on a phone](../screenshots/3890-gisday-no-high-school/before-competitions-phone.png)                      | ![The Competitions page on a phone, unchanged](../screenshots/3890-gisday-no-high-school/after-competitions-phone.png)          |

The images are of a development build with the API stubbed.
