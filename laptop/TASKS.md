# laptop: current tasks

## Batch b13 (aggiemap: College Station in Campus Maps, then Aggieland Saturday 2027; 21 December 2026, from `work (aggiemap)`) (High)

**Two issues, two branches, two pull requests, in this order.** Both are small and self-contained. Do b13-1
first and open its pull request before starting b13-2, so a problem with one does not hold the other.

From the 19 December meeting.

---

### b13-1: [#4218](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4218) - Campus Maps does not list College Station

All Maps -> Campus Maps lists the ten satellite campuses and **not the main campus**, so a visitor there has
no way to reach College Station. `all-maps.component.ts` builds that list from applications whose `type` is
`satellite-campus`, and the main map is not one.

**Wanted: College Station first**, ahead of the satellites, which keep their alphabetical order. First rather
than alphabetical because it is the campus most visitors want; between Fort Worth Law and DC / Bush School it
would be buried.

- `libs/aggiemap/ngx/discover/src/lib/components/all-maps/all-maps.component.ts`
- **`all-maps.campus-order.spec.ts` currently asserts plain alphabetical order (#2494).** It is the regression
  test for this change: update it to assert "College Station first, then alphabetical". Prove it fails against
  the unchanged component first.

Branch `feat/4218-college-station-in-campus-maps`. Visible change, so before and after captures of the Campus
Maps list, into `docs/screenshots/4218-college-station-in-campus-maps/`, plus a release-notes entry.

Title: `feat(aggiemap-ngx-discover): Campus Maps lists College Station first`.

---

### b13-2: [#4223](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4223) - Aggieland Saturday 2027 date and notice

Two fields in `AggielandSaturdayConfiguration`, both declared by the map for itself:

1. `eventDates: ['2027-02-27']` - today the only date is `2026-02-28`, so the map opens with "This event has
   passed".
2. A `notice` (`MapNotice`) saying the map is being updated and to check back.
   **[#4213](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4213) carries the exact
   wording and `sessionKey` - copy them from there, do not invent wording.**

`map.component.ts` only shows a `notice` when the event has not passed, so change 1 must land with it.

**Close #4223, never #4213.** #4213 is deliberately open: it also asks for the notice to be *removed* once the
2027 data is final. A closing keyword anywhere in the body closes what it names, so make sure only 4223 is
named after one.

**`apps/aggiemap-angular/src/events.ics` carries `aggieland-saturday-20260228`.** Check whether it is generated
from `eventDates`; if not, it needs the 2027 date too. **It is one of the repository's only two CRLF files and
must stay CRLF** - an iCalendar line ends in CRLF by definition (#4107). Check the bytes before committing.

Branch `feat/4223-aggieland-saturday-2027`. Visible change: captures of the map without the "event has passed"
toast and with the notice open, into `docs/screenshots/4223-aggieland-saturday-2027/`, plus a release-notes entry.

Title: `feat(ts-events-ngx): Aggieland Saturday carries its 2027 date and a map-updates notice`.

---

### Both

- `scripts/pre-pr-check.sh <branch> '<title>' .pr-body.md <projects> --closes <issue>`, and open only when it
  exits 0. Its last line goes in the body.
- Images committed to the branch **before** the pull request is opened, and the latest `origin/development`
  merged in, so CI runs once.
- Open **ready, not drafts**. Delete `.pr-body.md` and remove each worktree once its pull request is open.

### Then

Report in `laptop/reports/2026-12-21-1.md` and say "work report ready: <file>". Do only this batch; anything
else you find becomes a GitHub issue and a line in the report.
