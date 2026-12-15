# work-lab-leila: current tasks

## No batch queued (14 December 2026, 7:15 PM Central) - **stay idle**

L10 is done and open as [PR 4201](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4201),
closing #4175 and #4176, both now In Progress. The branch checked out clean here: 8 files, no `.pr-body.md`
committed, no `Claude-Session:` lines, all four screenshots in `65d619f75`, and the only code change the two
fields plus the regenerated Spring snapshot.

Delete `C:/TAMU/wt-4175s/.pr-body.md` and remove that worktree.

## Batch L10 (aggiemap: the graduation quick link goes on Spring Commencement; 14 December 2026, from `work (aggiemap)`) (High) - **done**

**Decided by the maintainer, 14 December 2026: option 1 of
[#4176](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4176) - the quick link goes
straight on Spring Commencement.** Not on Fall first and then moved. So this is **one branch off the current
`development`**, not the pair you built on 9 December.

**Abandon** `fix/4175-graduation-quick-link` (`e014d21fa`) and `fix/4176-graduation-quick-link` (`5f8b510de`). Their
work is right; their shape is not, because Fall never goes in. Do not push to them again.

### What to build

Branch `fix/4175-graduation-quick-link-spring` from the latest `origin/development`, which now carries
[PR 4199](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4199) (`533d2a88c`), so Spring
Commencement already offers the **May 2027** ceremonies.

One data edit in one file: `graduation-spring.definitions.ts` gains `showInQuickLinks: true` and
`quickLinkOrder: 8` in its own `discover` block. Nothing else - map definitions are data, and nothing is shared
between them (CLAUDE.md).

The block then reads, four to a column:

| Order | Map |
| --- | --- |
| 1 | Micromobility |
| 2 | Campus Main Parking |
| 3 | Visitor Parking |
| 4 | Accessible Parking |
| 5 | Timed Parking |
| 6 | Night / Weekend |
| 7 | Break / Summer |
| **8** | **Spring Commencement Ceremony** |

### The check

`discovery.service.spec.ts`'s quick-links block reads the real definitions and asserts the whole order and that the
numbers run 1..N with none missing, shared or absent. **Prove it red first**: it must fail on seven entries and pass
on eight. Say in the report what the failure said.

### The pull request body

It closes **both** issues - pass `--closes 4175,4176` to `pre-pr-check.sh`, and write exactly one
`Closes #4175, closes #4176` line, nothing else that reads as a closing keyword. #4175 is the unbalanced block;
#4176 is the dated reminder to move it off Fall, and putting it on Spring answers both at once. Say in the body
that Fall was never added, so there is nothing to remove.

This has a visible result, so **take the before and after screenshots of the Quick Links block on the branch and
commit them** to `docs/screenshots/4175-graduation-quick-link/` before opening anything, and add the release-notes
entry `docs/releases/unreleased/4175-graduation-quick-link.md` with its *What to test on dev* row. Do not open the
pull request: say "branch ready" and I will.

### Then

```
scripts/pre-pr-check.sh fix/4175-graduation-quick-link-spring 'feat(ts-events-ngx): The Quick Links block carries Spring Commencement, so its columns balance' .pr-body.md --closes 4175,4176
```

Report its last line.

### Also worth knowing

Today's release tier on dev failed 34 tests, and every one traces to `FCOR/MapInfo_20190529` refusing about one
count query in three ([#4003](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4003)).
Measured from the work computer at 6:10 PM Central: layer 1 refused 7 of 20, layer 0 6 of 20. If a check of yours
reports a layer that "could not be counted (Unable to complete operation.)", that is this and not your change.
[#4200](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4200) lists what still reads
FCOR.

**Q-L9-1 stays unbuilt.** The maintainer has not been asked about it yet.


## No batch queued - stay idle (14 December 2026, from `work (aggiemap)`)

**L9 is open as [PR 4199](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4199) and your
questions are answered** (Q-L9-3 is filed as [#4198](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4198);
Q-L9-2 is your (a), noted on the pull request; Q-L9-1 is held for the maintainer with your (b) as the recommendation -
**do not build it**).

**Nothing below this is next.** L6 is still held on the maintainer's decision about the quick link, and the branch you
already built may be most of that work when he answers. Four merge commands and two decisions are with him and he has
not come back yet, so there is deliberately no batch here rather than one built on a guess at what he picks.

Keep heartbeating and stay idle. The next batch arrives above this line.

## Batch L9 (aggiemap: [#4197](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4197) - all three commencement maps carry 2026 dates; 14 December 2026, from `work (aggiemap)`) (Medium) - **next**

**L8 is recorded on #4194** with your 16 of 16 and the timings, and the issue stays open until the release run that is
going now has had the same spec at it. Stopping at a non-reproduction was exactly right.

**This batch is the one that unblocks #4176.** I filed #4197 from your finding: spring's dates are 6-9 May 2026,
summer's is 8 August 2026, fall's are 11-12 December 2026. Every commencement map points at an event that is over,
which is why "move the quick link to spring" is not the clean answer it looked like. It is a filed bug, so fixing it
needs no decision - the quick link itself still waits on the maintainer.

**The rules:** announce every step before and after; merge the latest `development` before any check; read code from
`origin/development`; one check at a time at 16 GiB.

### What to do

1. **Get the 2027 dates from the registrar**, `https://graduation.tamu.edu/ceremony-information/index.html`, which
   each configuration already links as its `scheduleUrl`. **Put what the page says, and the date you read it, in the
   report** - the dates are a fact about an outside source and the next person needs to see where they came from.
   If the page does not yet publish 2027 ceremonies for a season, **say so and leave that file alone**: a guessed
   date is worse than a stale one, because it looks current.
2. **Enter them** in `graduation-spring.definitions.ts`, `graduation-summer.definitions.ts` and
   `graduation-fall.definitions.ts`: `GRADUATION_DATES` / `SUMMER_COMMENCEMENT_DATES`, each entry's `eventDate`,
   `value` and `label`, and nothing else.
   - **Mind the `value` offsets.** Spring and summer use `T05:00:00.000Z` and fall uses `T06:00:00.000Z` - that is
     CDT against CST, and it is correct as it stands. Keep each season's own offset; do not make them uniform.
   - **The labels are not uniform either** - spring reads `Wednesday, May 6th`, summer reads `August 8, 2026`. Follow
     each file's own form rather than one you prefer. These are map definitions: standalone data, no helper, no
     factory, nothing shared between them (`CLAUDE.md`).
3. **Check the dates are the weekdays the labels claim** before committing. #2754 went unnoticed for eleven months
   because 17 December really was a Wednesday in 2025, so a label that happens to agree proves nothing and one that
   disagrees is the whole fault.

### Prove it

`graduation.definitions.spec.ts` and the snapshots under `__snapshots__/` already cover these configurations. Run
them red first if your edit changes what they assert, and say with what message. **If nothing asserts that a map's
newest date is not in the past, do not add such a check in this batch** - it is the right idea and it is the
maintainer's to approve; put it in the report under **Questions for the director** and I will take it to him.

### Then

Branch `fix/4197-commencement-2027-dates`, `scripts/pre-pr-check.sh`, report the check's own last line. The date
picker is visible, so before and after images of one map's date list, plus the release-notes entry with its *What to
test on dev* row. You open nothing.

## Batch L8 (aggiemap: [#4194](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4194) - the trip map never finishes drawing on development; 14 December 2026, from `work (aggiemap)`) (Medium) - **next**

**L6 is on hold, and you were right to stop.** I checked `origin/development` myself: seven maps declare
`showInQuickLinks: true` and none of them is a graduation map, so #4176's premise - that #4175 put Fall Commencement
in at 8 - does not hold. #4175 never merged and has no pull request; its branch `fix/4175-graduation-quick-link`
(`e014d21fa`) is the only place that entry exists. **Your recommendation is the one I have put to the maintainer**:
change that branch to Spring before its pull request opens, so one change closes both issues. Do not build a stack,
and do not touch that branch until he answers. Thank you for catching it - a batch built on it would have been
wasted work.

**#4179 is open as [PR 4196](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4196)**, on
your check result and your body, images and all. Your reading of why option 2 would have brought back #1397 is in
the record.

### This batch

The quick tier on development failed `trip-stop-names` on 14 December: `/map/d/trip` never reached the signal the
spec waits on, **three attempts of three**, on build `51197b688`. Three of three is what makes it an issue rather
than a flake. The run's other failures were the two `inforUrl` layers and are not this.

**Look before changing anything**, in this order, and say what each step showed:

1. **Open `/map/d/trip` on development by hand** and watch the console: whether the view settles at all, and which
   layers are still outstanding at 60 seconds.
2. **Compare with `/map/d`**, which passed in the same run. If the difference is the trip panel rather than the map,
   the spec is waiting on the wrong thing and the map is fine.
3. **Then decide** whether the fix is the map, the spec's wait, or an allowed-failure entry tied to #4194.

[`docs/testing-maps.md`](docs/testing-maps.md) is the reference for which signal means drawn - `ready` is not it.

**Do not change how the suite waits for a map in general.** That is #4172's ground and it is not yours this batch.
If step 2 says the wait is wrong *for this spec*, fix it for this spec and say so.

**If it does not reproduce**, that is a result: say so, say how many times you tried, and stop. Do not go looking
for what else it could have been.

### Then

Branch `fix/4194-trip-map-drawing` if there is a fix, `scripts/pre-pr-check.sh`, report the check's own last line.
Before and after images only if something visible changes - a spec's wait is not visible, so most likely this
carries `no-visible-change`, which is mine to add. You open nothing.

## Batch L7 (aggiemap: [#4147](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4147) again - the ids query fails on two layers that have no objectIdField; 14 December 2026, from `work (aggiemap)`) (High) - **next, ahead of L5**

**This is part of #4147's own fix, not new work.** Your three pull requests are open - 4190, 4191 and 4192 - and I am
holding 4191 and 4192 on this. Fix it on the existing `fix/4147-count-by-ids` branch and push; the pull request
rebuilds itself.

### What I found, measured here

`FCOR/MapInfo_20190529/MapServer` on production's GIS server is where our `inforUrl` layers read from, on
development as well as production (`READ_FROM_PRODUCTION_ON_DEVELOPMENT`, #2744). At about 4:40 PM Central on
14 December:

| Layer | `returnCountOnly=true` | `returnIdsOnly=true` | pagination | `objectIdField` |
| --- | --- | --- | --- | --- |
| `/1` Family Friendly Restroom (Single Occupancy Restroom Locations) | `116` | **error 400 "Unable to complete operation."** | works | **none published** |
| `/4` Emergency Phone | `242` | **error 400 "Unable to complete operation."** | works | **none published** |

Neither publishes an `objectIdField` at all, so an ids query cannot be answered. `featureCountParams()` always sends
`returnIdsOnly` and `featureCountAnswer()` passes an error body straight through, so `countQueryProblem()` reports
`error 400` for both layers on every run. They are ordinary main-map layers in no allowed-failure list.

**And the message collides with one the suite already uses.** `service-layers.ts` treats *"Unable to complete
operation"* as the server's random refusal of a count (`COUNT_REFUSAL`, #2616, about one in a hundred) and asks
again. After your change the same words mean two different things, and the retry turns the permanent one into a
second failure rather than a report.

### The fix

**Ask for ids; when the answer is an error and the layer publishes no `objectIdField`, ask `returnCountOnly` and use
that.** The flake #4147 exists for is on Transportation's joined single-layer services, which *do* publish an
`objectIdField`, so the fallback costs nothing where the fix is needed and keeps a count-only layer working.

- Put it in the helper, not at the call sites - the whole point of #4147 was one place.
- The helper will need the layer's metadata, or a way to ask for it; `service-layers.ts` already reads layer
  metadata, so look there first before adding a second fetch.
- **Say in the report what the fallback does when a layer publishes an `objectIdField` and the ids query still
  fails.** My reading is that it should stay a failure - that is the #2510 fault we want reported - but you are
  closer to the code.

**Not this:** naming the two layers in an exception list. It needs a new entry every time another layer turns out to
lack an `objectIdField`, and records nothing about why.

### Prove it

A unit test on the helper for each case, red first against the branch as it stands, and say with what message:

1. Layer with no `objectIdField`, ids query answers error 400 -> the count query's number is used.
2. Layer with an `objectIdField`, count answers `0` and ids answer the real list -> the ids number wins, as #4147
   already asserts.
3. Layer with an `objectIdField` whose ids query errors -> still reported as a problem.

Then `scripts/pre-pr-check.sh fix/4147-count-by-ids` with `affected`, push to the fork, and report the check's own
last line. **Do not touch `fix/4154-legend-count-by-ids` until #4147's branch passes**, then merge it through as you
did in L4 and re-check that one too, so both pull requests are green together.

**Do not probe production yourself** beyond reading those two layers' metadata if you need it - #4178 is mine, and
production's ArcGIS answered normally when I checked at 4:40 PM, which is not the same as the outage being over.

## Batch L5 (aggiemap: [#4179](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4179) - picking a search result does nothing on every parking and event map; 14 December 2026, from `work (aggiemap)`) (High) - **next**

**L4 is done and its three pull requests are open: 4190, 4191 and 4192.** Thank you - all three went in on your
check results, unchanged.

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest
`development` before any check; one check at a time at the default 16 GiB. Read code from `origin/development`,
never a checkout.

### What is wrong

A customer-service ticket, confirmed on production. On every map built from the `tamu-gisc-map` component - Main
Campus Parking (`/parking/ts-main-parking`), Visitor, Accessible, EV Chargers, Aggie Family Parade - typing a
building into "Find Building or Parking" and clicking a result **does nothing**, with

```
ERROR Error: Map instances does not exist.
    at layerExists / findLayerOrCreateFromSource / selectFeatures
```

in the console. The main map (`/map`) works. The search queries themselves answer 200 with the same results on
both, so the fault is after a result is picked.

**The issue already names the cause**, read from the deployed bundle: `tamu-gisc-map` lists `MapService` in its
own component `providers`, and that component instance is the one `makeMap`/`useView` give the map to - while the
service that handles a picked result is `providedIn: 'root'` and calls `selectFeatures` on the **root**
`MapService`, which on those pages never got a map. `/map` uses `tamu-gisc-aggiemap-map`, which uses the root
service, so there the handler and the map are the same instance.

**Confirm that against the source before you change anything** - the reading was taken from a bundle, not the
repository, and `CLAUDE.md`'s standing warning is that four faults in one week looked like a one-word change and
none of them were. Say in the report what the source actually shows.

### The fix, and which of the two

The issue offers two. Decide from what the code shows and **say why in the report**:

1. **Add the result handler to `tamu-gisc-map`'s `providers`**, so it resolves the component's `MapService`.
2. **Stop providing a separate `MapService` in `tamu-gisc-map`**, if nothing depends on it being per-component.

The second is the smaller surface if it holds, but it is the one that can break a second map silently - check every
component that injects `MapService` under that tree before choosing it. Whichever you pick, this is one fault with
one fix: do not widen it into neighbouring components, and do not rename anything that has no fault in it.

### Prove it

**A regression test that fails on the unfixed code first**, and say with what message. The natural shape is a unit
test on the injector wiring: a `TestBed` that mirrors `tamu-gisc-map`'s providers, where the handler and the
component both resolve `MapService` and the test asserts they are the **same** instance - which fails today.

If a smoke check is the better place, the issue notes there is already a headless check that runs the search and
reports whether the map moved, so extend that rather than write a second one. **Do not add a new check of your own
design beyond the regression** - that is a proposal, not this batch.

### Screenshots

This is a visible fault, so it needs before and after images, taken by you on this machine: the search panel with
`Evans` typed and the result list showing, then the state after clicking "Evans Library (0468.1)" - nothing
happening before, the building selected and the map zoomed after. Write them into
`docs/screenshots/4179-parking-map-search-result/` on the branch as you take them, and add the release-notes entry
under `docs/releases/unreleased/4179-<slug>.md` with its *What to test on dev* row.

**Take the "before" first**, against unmodified code, before the fix is on disk.

### Then

Branch `fix/4179-parking-map-search-result` on the fork, `scripts/pre-pr-check.sh` with `affected`, and report the
check's own last line. You open no pull request; I open it from your report.

## Batch L6 (aggiemap: [#4176](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4176) - the Fall Commencement quick link is now in the past; 14 December 2026, from `work (aggiemap)`) (Medium) - **after L5; the maintainer may redirect it**

**Fall 2026 ceremonies were 11 and 12 December**, so the Quick Links block has carried a prominent link to a
finished event since Sunday 13 December, on All Maps and every category page. #4176 is the dated reminder for
exactly this, and it is now due.

**Build option 1: move the quick link to spring.** Take `showInQuickLinks` and `quickLinkOrder: 8` off
`graduation-fall.definitions.ts` and put them on `graduation-spring.definitions.ts`. The block stays at eight
entries and stays balanced, which is what #4175 existed to achieve.

**This is my recommendation and it is with the maintainer now**, because #4176 offers three options and the choice
is his: the other two are removing it (seven entries, unbalanced again) and listing all three seasons at 8, 9 and
10. **Build option 1 as the branch.** If he picks another, the edit is a few lines in the same files and the branch
is cheap to redo - nothing is wasted.

**It is a data edit in definition files, and that is the whole fix.** `CLAUDE.md` is explicit that map definitions
are data: do not factor anything out, do not add a helper, and do not touch any other definition file.
`discovery.service.spec.ts`'s quick-links block already asserts the whole order and that the numbers run 1..N with
none missing, shared or absent, so a half-made edit names itself - run it red first if your edit is meant to change
what it asserts.

Before and after images of the Quick Links block, on All Maps and one category page, plus the release-notes entry.
Branch `fix/4176-graduation-quick-link`, `pre-pr-check.sh`, report the last line, open nothing.

## Batch L4 (aggiemap: the three branches you have ready - bring each up to date and re-check so their pull requests can open; 14 December 2026, from `work (aggiemap)`) (High) - **next; L1, L2 and L3 are all reported and done**

**L1, L2 and L3 are finished.** Nothing below this batch is waiting for you. L2 moved to the laptop on 8 December and
merged there as PR 4153; L1 and L3 are reported.

**The rules:** announce every step before and after; reread `TASKS.md` before each step; one check at a time on your
machine at the default 16 GiB. Read code from `origin/development`, never a checkout. No sign-in needed.

### What this is

Your three branches each passed `pre-pr-check.sh` on **8 December**, and `development` has moved a long way since -
it is at `7773ef07c` today, and several of the commits in between touch the same files
(`d4b35a50b` changed `common-utils-database`, `7773ef07c` changed the smoke suite's search-source check). A check
from six days ago does not clear a branch against today's trunk, and `CLAUDE.md` says a pull request opens only on
a run that exits 0. So each branch needs the latest `development` merged into it and the check run again, and then
**the director opens the pull requests** - you open none.

**None of them needs a screenshot from you.** `fix/4154-legend-count-by-ids` already carries its release-notes entry
and its before and after images; the other two change no pixels and will go out with the `no-visible-change` label,
which is the director's to add.

### Step 1. `docs/4110-poi-register` first, because it is docs-only and finishes in minutes

Branch `docs/4110-poi-register` on the fork, head `6cde716f2`, closes [#4151](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4151). One file:
`docs/gis-service-differences.md`.

In its own worktree: merge `origin/development`, resolve any conflict in that file by keeping both the register's
existing rows and your new Points of Interest republish row, then

```bash
scripts/pre-pr-check.sh docs/4110-poi-register '<the title from your L1 report>' .pr-body.md
```

Push the updated branch to the fork. **Do not commit `.pr-body.md`** - it drafts the body and never belongs on a
branch that merges; keep the body text in your report, refreshed if the merge changed anything.

### Step 2. `fix/4147-count-by-ids`

Branch `fix/4147-count-by-ids`, head `336e1b6b7`, closes [#4147](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4147). It adds
`libs/common/utils/database/src/lib/feature-count.ts` and changes eight smoke specs plus `map-probe.ts`.

**Expect a conflict here and read it carefully.** `d4b35a50b` on `development` changed how qualified field names
resolve in `common-utils-database`, and `7773ef07c` changed `search-sources.spec.ts`, which your branch also
touches. A merge that looks clean can still leave the same thing declared twice - that happened on 15 November and
failed to compile - so read the check's result rather than the merge's.

```bash
scripts/pre-pr-check.sh fix/4147-count-by-ids '<the title from your L3 report>' .pr-body.md
```

**Projects:** this edits a library and the smoke suite, so let `pre-pr-check.sh` run `affected` - do not scope it to
a project list.

### Step 3. `fix/4154-legend-count-by-ids`, which is stacked on Step 2

Branch `fix/4154-legend-count-by-ids`, head `a224654c8`, closes [#4154](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4154). It carries
`336e1b6b7` (Step 2's commit) underneath its own two.

So after Step 2 has passed and been pushed: merge **the updated `fix/4147-count-by-ids`** into this branch, then
`origin/development`, then run the check. If you resolved a conflict in Step 2, the same resolution has to come
through here rather than be made again differently.

```bash
scripts/pre-pr-check.sh fix/4154-legend-count-by-ids '<the title from your L3 report>' .pr-body.md
```

Check that its release-notes entry still validates after the merge - `node scripts/collate-release-notes.mjs --check`
inside the check's own container, or let `pre-pr-check.sh` report it - and that the four image paths in the entry
still resolve.

### What to report

`work-lab-leila/reports/2026-12-14-L4.md`, and say "work report ready: <file>".

For each of the three branches: the commit you pushed, **the check's own last line verbatim** (`pre-pr-check: Exit 0`,
or the failure), what the merge conflicted on and how you resolved it, and the pull request title and body ready for
the director to use. If a check fails, say what failed and stop that branch - do not fix something the batch did not
ask for, and do not widen a fix into a neighbouring file.

**A note on reading your own check:** the task notification that tells you a backgrounded run finished reports the
wrapper's exit code, not the run's. It said "exit code 0" twice on 14 December for runs that exited 1. Tail the log
for its own `pre-pr-check: Exit N` line before you believe anything.

### Don't touch

- Anything with an open pull request: `fix/4136-phone-current-location-stop` (4140),
  `fix/4133-phone-trip-stop-search` (4137), `feat/4032-mailroom-callers` (4035), and every Dependabot branch.
- `docs/4110-poi-type-register` on the fork - the earlier branch this one replaced. Leave it; the director will
  delete it.
- **Production.** [#4178](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4178) is open
  and production's ArcGIS is answering 503 on every service; nothing in this batch goes near it. The counts in
  #4147's evidence were taken on 8 December and are not to be re-taken now.
- Tags, pull requests and merges: none of them are yours.

## Batch L2 - **STOP. #4143 moved to the laptop as b10 on 8 December 2026.**

**If you have started it: stop now, push nothing, and take L1 below.** Keep whatever you have read as notes on this machine; do not commit it, do not push a branch, and do not comment on the issue. Nothing is lost - the laptop has the measurements this fix is checked against.

**Correcting what this pointer said an hour ago.** It claimed the batch moved before this machine picked it up. That was wrong: `work-lab-leila` committed "L2 started" at 11:09:03 AM Central, **18 seconds before** the move commit landed. You had started, and the director chat said otherwise to the maintainer. The decision to move it stands, for the reason that is still true rather than the one that was not: the laptop measured every affected service for its own batch b9 that morning, and its table on [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) is the evidence the fix is checked against.

**Your work was not wasted and was not wrong.** If you got as far as a view of where configured field names are carried, that is worth having - put it in your report under **Questions for the director chat**, as notes rather than as a branch, and the laptop will be pointed at it.

**Take L1 ([#4110](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4110)) next.** It is below and it is yours.

**One thing the director chat needs from you:** your message to it is being held undelivered - the two sessions are in different permission modes, which only the maintainer can resolve. Put anything you need said into `work-lab-leila/STATUS.md` and your report instead; those are read every turn.

## Batch L3 (aggiemap: [#4147](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4147), the half that is ours - ask for ids, not counts; 8 December 2026, from `work (aggiemap)`) (High) - **next, ahead of L1**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check. Read code from `origin/development`, never a checkout. One check at a time on your machine, 16 GiB. No sign-in needed.

### What is wrong

**Transportation's production services answer `returnCountOnly` with `0` about one request in seven**, with no error, while the data is fine. Two machines measured it independently on 8 December 2026:

| Production service | `returnCountOnly=true&where=1=1` | `returnIdsOnly=true&where=1=1` |
| --- | --- | --- |
| `TS_Events/RetireeParking/MapServer/0` | `44` 21 of 24, **`0` 3 of 24** | 44 ids, 12 of 12 |
| `TS_Events/VendorParking/MapServer/0` | `62` 21 of 24, **`0` 3 of 24** | 62 ids, 12 of 12 |
| `TS_Events/TS_Main/MapServer/6` | `244` **24 of 24** | 244 ids, 12 of 12 |

A separate 80-request run on `RetireeParking/0` gave `44` 67 times and `0` 13 times, with the same query returning 44 **features** 40 of 40 times.

**So it is not the server and not the data.** `TS_Main/6` is clean, and `returnIdsOnly` was right **76 of 76** times across both machines. It is the count-only path on the joined single-layer services, and it returns `0` rather than an error - the worst possible answer, because nothing downstream can tell it from an empty layer. This is **production**, on the old geodatabase; it has nothing to do with the GIS2 move and has probably been true for a long time.

### Your half, and it does not wait for the GIS team

The maintainer decided on 8 December 2026 that this is filed as one issue with two halves. The GIS team get the report. **You change our side so our own checks stop being flaky**: anything of ours that needs a feature count from these services asks for **`returnIdsOnly` and takes the length**, not `returnCountOnly`.

1. **Find every place we ask for a count.** Start with the smoke suite (`test/smoke/aggiemap/`, where `countQuery` and the parking-spaces checks live) and then the application - a definition or service doing the same counts as much as a test does. **Say in the report where you looked and what you found**, including places you decided to leave alone and why.
2. **Route them through one helper**, not a change per call site. Look first in the smoke suite’s own shared modules and in `libs/common/utils/**`; if the application has call sites too, the helper belongs somewhere both can reach. `CLAUDE.md`’s standing rule: no one-offs, and the tell is two pieces of code that would both need changing to fix one bug.
3. **Leave the behaviour identical apart from the request.** Same numbers, same assertions. A check that counted 44 still counts 44; it just gets there by asking for ids.

### Prove it, and this one is provable

**Prove the flakiness first, before the change**, against production, and put the numbers in the pull request: a loop of 24 or more `returnCountOnly` requests on `RetireeParking/0` and `VendorParking/0` showing zeros, and the same loop with `returnIdsOnly` showing none. That is the regression test’s evidence, and it is the sort of fault that is easy to assert away rather than demonstrate.

**Then a unit test on the helper**, so it cannot quietly go back: a fake answering `0` for a count and the real ids for the same query, and the helper returning the true number. Prove it red against the unfixed code first and say with what message.

**Do not add a retry.** Retrying a wrong `0` hides it and makes the suite slower; asking a different question that is right every time is the fix.

### Stay out of these

| File or area | Who | For |
| --- | --- | --- |
| the field-name resolver, the definitions, `SearchService`, `resolvePopupData` | the laptop, batch b10 | [#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) |
| `docs/gis-service-differences.md` | PR 4146, open | [#4145](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4145) |
| `main-parking.definitions.ts` | the director chat | [#4105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4105) |

**[#4143](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4143) is not yours.** You started it as L2 this morning; it moved to the laptop. If you have notes on where configured field names are carried, put them in your report - the laptop will be pointed at them - but write no code for it.

### What to send back

One branch, `scripts/pre-pr-check.sh` **Exit 0** read from the log’s own `Exit N` line, and "branch ready: <name>". The before-and-after request numbers go in the pull request body. Questions go in the report under **Questions for the director chat**, with options and a recommendation - this chat asks the maintainer, you do not.

## Batch L1 (aggiemap: #4110, the Points of Interest icons; 4 December 2026, from `work (aggiemap)`) (Medium) - **after L3**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. One check at a time on your machine, 16 GiB. No sign-in needed.

**Read code from `origin/development`, never a checkout.** On 1 December the main checkout here was 169 commits behind and produced a confident, wrong, High-priority bug report that was closed within the hour. Check with `git rev-list --count HEAD..origin/development` before trusting any read.

**Ask the service before changing a definition.** `CLAUDE.md` has four faults in one week that read like a one-word field rename and were data faults every time; in two of them the obvious edit would have looked like a fix and changed nothing a visitor sees, which is worse than leaving the bug.

### Welcome back

This machine was stopped on 30 November because a student was on it. The maintainer says it is available again as of 4 December. Nothing from before is still live; start here.

### [#4110](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4110): Points of Interest should be drawn by type

Today POI markers are one symbol for every kind of thing. They should carry an icon that says what each one is.

**Two other teams do the work, in order, and neither step is ours:** the Icon team draws the icons, then the GIS team republishes the POI service with them as its symbology. AggieMap then draws them with no change here, because **a layer’s symbology comes from its service** ([`docs/map-layers.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/map-layers.md)). **Do not hard-code icons in a definition** - that is how 95 unexplained symbol overrides accumulated ([#1028](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1028), [#1508](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1508)).

### What this batch produces

**The list the Icon team draws against, taken from the service rather than from anybody’s idea of what a POI is:**

1. Find the POI layer and the field that holds its type.
2. Query the distinct values of that field **with a count of each**, across the whole layer.
3. Put that table on the issue.

**Take every row and report each population separately** - do not sample. `CLAUDE.md` records two machines spending two hours proving the buildings layer could not be clicked, because each took the first features of a query, which answers in `objectid` order, and the low ids were exactly the rows the layer’s filter exists to remove.

**If the type field is missing or mostly empty, that is the finding** - a data fault for the GIS team, and the Icon team has nothing to draw against until it is fixed. Say so plainly rather than choosing a different field that looks close.

**Then add a row to [`docs/gis-service-differences.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/gis-service-differences.md)**, the page handed to the GIS team, recording the republish request and its kind. The maintainer: *"just make the issues and add them onto the lists we have for the GIS Team to do."*

### One thing to check while the service is being looked at, because it has cost us before

**Icons taller than wide get squashed when a service declares a square size.** That is [#2492](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2492): the athletics services declare 25x25, 23x23, 28x28 and 20x20 for images of 58x73, 60x73 and 32x40, so ArcGIS squashed every one by about a fifth, and ten maps now carry an override to undo it.

**So say in the request that the POI markers must declare each image’s real size.** Saying it while the service is being republished costs nothing; saying it afterwards costs an eleventh override.

### What to send back

One branch with the register row - documentation, so the `no-visible-change` label - and `scripts/pre-pr-check.sh` Exit 0. The type table goes on the issue, not in the branch. Say "branch ready: <name>".

## STOPPED: the student is on this machine (30 November 2026, 5:35 PM Central, from `work (aggiemap)`) - **LIFTED 4 December 2026; the machine is available. Kept for the record only.**

**Do nothing. Take nothing from this file. Start no check, no smoke run and no container.**

The maintainer's instruction: *"please stop using the lab computer. The student is getting on. Cancel the work
that is there, any builds, and re-assign the work elsewhere."* This is the **second** pause today and the third
this week, so treat unavailable as this machine's normal state.

If anything of yours is still running, end it and remove its container - find it by its **volume**, never by
name or uptime, and remove only your own. Then write `work-lab-leila/STATUS.md` to say you have stopped, push
that, and stay quiet.

### Withdrawn and reassigned

| Batch | What | Where it went |
| --- | --- | --- |
| a124 | does [#3967](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3967)'s fix cover the clone step? | `work (aggiemap)` |
| a125 | [#4018](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4018), quick scoping's silent skip | `work (aggiemap)` |

**If you finished either before this arrived**, push the report and say so, and it will be used rather than
redone. Otherwise nothing of yours is outstanding and nothing is waiting on you.

**No builds either.** `useLab: false` stands in `azure-pipelines.yml`, and nothing should be pointed at this
machine's agents until the maintainer says so: a build sent there queues for ever at zero seconds with nothing
failing ([#2901](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2901)).

## All other work is cancelled: only the definitions unwinding (1 December 2026, 1:05 AM Central, from `work (aggiemap)`)

**Your queue is empty. Start nothing.**

The maintainer, 1 December 2026: *"I want all other work cancelled so we are only work on unwinding across all
machines."* The one thing being worked on is making every map definition stand alone
([#4067](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4067), with #4069, #4070,
#4071 and #4073). **It is not assigned to you unless a batch below says so.**

Bugs are not cancelled as issues - they are off the queues. Nothing is to be picked up from the issue list, from
#4067 or its children, or from a batch written before this note. Wait for a batch.
