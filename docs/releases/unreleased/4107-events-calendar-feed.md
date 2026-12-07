---
issue: 4107
title: AggieMap's events as a calendar feed other applications can subscribe to
testOnDev: |
  | The events calendar feed ([#4107](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4107)) | [dev.aggiemap.tamu.edu/events.ics](https://dev.aggiemap.tamu.edu/events.ics) | The file downloads, or opens in a calendar application, as *AggieMap events*. Spring Commencement is one entry over 6-9 May; baseball is one entry per game. Every entry links to its map **on production**, also on dev, and NCAA Volleyball, which is development-only, is not in it |
---

### AggieMap's events as a calendar feed other applications can subscribe to

Every event with a map on AggieMap is now in one calendar file, **`https://aggiemap.tamu.edu/events.ics`**, which a
calendar application (Outlook, Google Calendar, Apple Calendar) or another web application can subscribe to. Each entry
links to that event's map, and to its schedule where the map has one. Other TAMU web applications asked for this on 4
December so they could pull the events AggieMap has maps for rather than read them off a page.
([#4107](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4107))

- **Entries are all-day, without a time.** The maps record the dates of an event, not its times, so a 7 PM kickoff
  shows on its day with no time. If a map's dates ever gain a time, its entries become timed ones.
- **An event over several days is one entry when it is one occasion**, as commencement and Ring Day are, and one entry
  per date when the dates are separate occasions, as a season's games are. Each map says which.
- **Past events stay in the feed**, and retired maps and maps not yet on production are not in it.
- **The same file is served on dev and production**, so on dev its links go to production.

To subscribe: in Outlook, _Add calendar_ > _Subscribe from web_; in Google Calendar, _Other calendars_ > _From URL_; in
Apple Calendar, _File_ > _New Calendar Subscription_. Then paste the address above.

Nothing on any page changes, so this has no before/after images.
