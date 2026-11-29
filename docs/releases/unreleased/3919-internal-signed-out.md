---
issue: 3919
app: geoservices
title: A signed-out visitor to the internal pages is told to sign in
testOnDev: |
  | Geoservices: the internal pages when signed out ([#3919](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3919)) | [geoservices-dev.geoservices.tamu.edu/internal/account](https://geoservices-dev.geoservices.tamu.edu/internal/account), in a private window so there is no session | Instead of the account form with every field empty, the page says "Sign in to see your account", explains that these pages need a session, and links the legacy site. The menu down the left is hidden too. Signed in, the pages are exactly as before: menu, Account, Credits, Databases. Watch the first second of a signed-in load — no sign-in notice should flash before the pages appear |
---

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
