---
issue: 1600
title: A returning visitor stops re-downloading files that cannot have changed
testOnDev: |
  | A hashed file is sent with a year's caching, and `index.html` with none ([#1600](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1600)) | [dev.aggiemap.tamu.edu](https://dev.aggiemap.tamu.edu) | In the browser's network panel, reload the main map: the hashed `.js` and `.css` files answer with `Cache-Control: public, max-age=31536000, immutable`, `index.html` with `no-cache`, and a second reload serves the hashed files from cache rather than asking about them. **The site must answer at all** - a `web.config` IIS rejects takes the whole site down, so if the page errors, this is why |
---

### A returning visitor stops re-downloading files that cannot have changed

AggieMap's JavaScript and CSS carry a content hash in their names, so a file at a given name can never
change its contents - `main-ALWI4YUM.js` is that build's bundle and nothing else, for ever. They were
served with **no `Cache-Control` header at all**, so a returning visitor's browser had to ask the server
about every one of them on every visit before it could draw anything. Measured on production on
30 November 2026: the main bundle and the stylesheet both came back with only an `ETag` and a
`Last-Modified`, and nothing saying they could be kept.

They are now sent with a year's caching, and `index.html` with `no-cache`, so a new release is still
picked up the moment it is deployed.

Nothing looks different; a second visit simply asks for less.
([#1600](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1600))

**Half of #1600 is not in this change and is still open.** IIS sends the *first* request for a file
uncompressed until it has been asked for twice within ten seconds, which cost one measured production
load 1,585 KB instead of 465 KB. The setting that fixes it is locked at the server, so it is a command a
maintainer runs on each server rather than anything this repository can carry.
