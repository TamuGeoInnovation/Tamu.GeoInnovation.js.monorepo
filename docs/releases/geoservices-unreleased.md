# Geoservices, unreleased

**Geoservices's changes collect here until Geoservices is next released.** This is `geoservices-angular`, the Geoservices web front end. It is released on its own path, not
with AggieMap or GIS Day, so its changes do not belong in their notes. The file was started on 24 November 2026 for the first change
that needed it ([#2058](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2058)); each change adds its own
entry file to [`unreleased/`](unreleased/README.md) with `app: geoservices` in its front matter, and
`node scripts/collate-release-notes.mjs --write` gathers them here.

**What is deployed is not recorded here.** Where Geoservices runs is part of the infrastructure inventory
([#1517](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1517)).

---

## Summary

### Geoservices' XML answers with status 200 succeed instead of being reported as errors

`geoprocessing-core` read an XML answer's status code with a pattern that took the whole match rather than the code. So every XML
answer, a 200 included, came out as "NaN" and was thrown as an error. CodeQL flagged the same pattern because a crafted input
could make it run for seconds (3.3 s on the test input). The code is now read by position, in linear time, and **XML answers that
should succeed now do.** Anything that called these endpoints and expected the old error will get a result instead.
([#3780](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3780), part of [#3776](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3776))

### A signed-out visitor to the internal pages is told to sign in

Opening Geoservices' internal pages without a session gave you the account page's shell and nothing else: the menu
down the left, the Details tab, and a contact form with every field empty. No error, no explanation, and nothing to
tell you that signing in was what you needed. The pages were asking the legacy API for your account, the API was
answering that you have no session, and the page said none of that.

They now say it. The menu is hidden as well, because every item on it — Account, Credits, Databases — reads the same
API with the same session and has nothing to show without one. The notice names the legacy site and links it, because
that is where a Geoservices session is established; there is no sign-in page in this application. It also covers the
case where you were signed in a moment ago and your session has since ended, which is the one a redirect would have
handled worst: it would have taken you off the page you were reading without saying why.
([#3919](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3919))

| Before                                                                                         | After                                                                                          |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| ![The account form with every field empty](../screenshots/3919-internal-signed-out/before.jpg) | ![Sign in to see your account, with a link](../screenshots/3919-internal-signed-out/after.jpg) |

### Geoservices' XML answers with status 200 succeed instead of being reported as errors

`geoprocessing-core` read an XML answer's status code with a pattern that took the whole match rather than the code. So every XML
answer, a 200 included, came out as "NaN" and was thrown as an error. CodeQL flagged the same pattern because a crafted input
could make it run for seconds (3.3 s on the test input). The code is now read by position, in linear time, and **XML answers that
should succeed now do.** Anything that called these endpoints and expected the old error will get a result instead.
([#3780](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3780), part of [#3776](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3776))

### A signed-out visitor to the internal pages is told to sign in

Opening Geoservices' internal pages without a session gave you the account page's shell and nothing else: the menu
down the left, the Details tab, and a contact form with every field empty. No error, no explanation, and nothing to
tell you that signing in was what you needed. The pages were asking the legacy API for your account, the API was
answering that you have no session, and the page said none of that.

They now say it. The menu is hidden as well, because every item on it — Account, Credits, Databases — reads the same
API with the same session and has nothing to show without one. The notice names the legacy site and links it, because
that is where a Geoservices session is established; there is no sign-in page in this application. It also covers the
case where you were signed in a moment ago and your session has since ended, which is the one a redirect would have
handled worst: it would have taken you off the page you were reading without saying why.
([#3919](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3919))

| Before                                                                                         | After                                                                                          |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| ![The account form with every field empty](../screenshots/3919-internal-signed-out/before.jpg) | ![Sign in to see your account, with a link](../screenshots/3919-internal-signed-out/after.jpg) |

### Geoservices' clickable controls work from the keyboard

Eight of Geoservices' controls were a span, a div, a paragraph or a link with no address that only a mouse could use: the revival
modal's and banner's dismiss, the summary blurb's close and "here", Reset, "See all fields", "Deselect All" and the pricing call to action.
Tab now reaches each of them, and Enter or Space does what a click does, the way the shared menu tiles' back button already works. The
seven template accessibility rules that would have caught them are switched back on for Geoservices, so a new one fails the lint.

| Before | After |
| --- | --- |
| ![Before: the banner's dismiss cannot be reached by Tab](../screenshots/2058-template-a11y-rules/banner-before.png) | ![After: the banner's dismiss has keyboard focus](../screenshots/2058-template-a11y-rules/banner-after.png) |

## What to check, and where


| Change | Open this on dev | Look for |
| --- | --- | --- |
| Geoservices: XML answers ([#3780](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3780)) | Not checkable on dev by a page: it is in `geoprocessing-core`'s response parsing, which `geoservices-nest` uses. Call any geoprocessing endpoint that answers in XML, against the build this ships in | A status-200 XML answer is returned as a result, not thrown as an error with a NaN status code. Covered by `geoprocessing-core`'s tests |
| Geoservices: the internal pages when signed out ([#3919](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3919)) | [geoservices-dev.geoservices.tamu.edu/internal/account](https://geoservices-dev.geoservices.tamu.edu/internal/account), in a private window so there is no session | Instead of the account form with every field empty, the page says "Sign in to see your account", explains that these pages need a session, and links the legacy site. The menu down the left is hidden too. Signed in, the pages are exactly as before: menu, Account, Credits, Databases. Watch the first second of a signed-in load — no sign-in notice should flash before the pages appear |
| Geoservices: XML answers ([#3780](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3780)) | Not checkable on dev by a page: it is in `geoprocessing-core`'s response parsing, which `geoservices-nest` uses. Call any geoprocessing endpoint that answers in XML, against the build this ships in | A status-200 XML answer is returned as a result, not thrown as an error with a NaN status code. Covered by `geoprocessing-core`'s tests |
| Geoservices: the internal pages when signed out ([#3919](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3919)) | [geoservices-dev.geoservices.tamu.edu/internal/account](https://geoservices-dev.geoservices.tamu.edu/internal/account), in a private window so there is no session | Instead of the account form with every field empty, the page says "Sign in to see your account", explains that these pages need a session, and links the legacy site. The menu down the left is hidden too. Signed in, the pages are exactly as before: menu, Account, Credits, Databases. Watch the first second of a signed-in load — no sign-in notice should flash before the pages appear |
| Geoservices: keyboard controls ([#2058](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2058)) | Wherever Geoservices' front end is served (or locally, `nx serve geoservices-angular`): the banner, an interactive service page's summary and fields, the pricing page | Tab reaches the banner's dismiss, the summary's close and "here", Reset, "See all fields", "Deselect All" and the pricing call to action; each shows focus, and Enter (or Space) does what a click does |

---
