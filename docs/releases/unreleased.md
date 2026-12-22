# Unreleased

Nothing collated yet. The eleven pull requests of this cycle moved into
[22 December 2026](2026-12-22.md); geoservices' collect in [geoservices, unreleased](geoservices-unreleased.md),
and GIS Day's in [GIS Day, unreleased](gisday-unreleased.md).

**The latest release notes are [22 December 2026](2026-12-22.md)**, built from `31609eef9` and carrying eleven pull
requests - the previous release's notes, nine Dependabot groups and one internal fix, **none of them visible to a
visitor**. Before that: [21 December 2026](2026-12-21.md) from `b22d4bdb6`, twenty-one pull requests, thirteen
visible changes, nine of them the items the team brought to the meeting on 18 December;
[15 December 2026](2026-12-15.md) from `51197b688`, nine pull requests;
[8 December 2026](2026-12-08.md) from `768913bd1`, the three faults Transportation Services raised on 7 December;
and [7 December 2026](2026-12-07.md) from `af397cf6d`, 333 pull requests over two cycles.

**Open after this release, and worth knowing before the next one:**

- **The GIS servers are refusing queries** ([#4248](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4248), Urgent). **Not ours, and it is a production fault, not a dev
  one**: the three servers are production's and the dev host reads production for all three. It has eased a great deal
  since 21 December - a reading on 22 December at 10:45 AM Central had Business Spaces answering 7 of 8, Restrooms 6
  of 8, Emergency Phones 7 of 8 and the campus basemap 8 of 8, against most of them refusing nearly everything the day
  before - but it has not gone, and **Accessible Building Entrances is now the worst of them at 4 of 8**, having been
  unaffected on 21 December. That one has a named cause: its metadata answers 10 of 10, its count query 5 of 10
  **strictly alternating**, and its paginated query fails with `Pagination is not supported.`, which reads as
  round-robin across two instances where only one supports pagination. A visitor on production looking for an
  accessible entrance has roughly an even chance of the layer drawing nothing. **The GIS team were told on 22 December
  2026**, in one message covering this and [#4270](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4270), with every service URL, the
  readings above and the pagination finding. Nothing further is ours until they answer.
- **The framing baselines have to be refreshed**, because the parking and event maps now open one zoom step lower
  ([#4214](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4214)). 47 framing routes fail until that is done. **[#4251](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4251) must be fixed in the same window**: two
  `layer-in-view` cases have their zooms pinned in the suite rather than read from the baseline, so a refresh alone
  leaves them failing and they then read as a regression.
- **The build-banner allowance for production is stale and now fails** ([#4264](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4264)). Production prints a real commit
  where the allowance still expects a placeholder, so the check that was meant to tolerate the old behaviour now
  fails on the new one. It will fail the nightly run until it is removed.
- **The development routing server refused about half its requests** on the evening of 21 December, in every travel
  mode, while production's answered every one of the same trip ([#4270](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4270)). It recovered on its own by the morning
  of 22 December, so nothing is being asked of the GIS team about it beyond a note in the same message.
- **Mexico City's buildings have no name to show** ([#4225](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4225)), with the GIS team. The map shipped that way
  deliberately.
- **A dependency-only build makes the quick tier open three maps, not every map** ([#4268](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4268)). `package.json` and
  `package-lock.json` map to no map, so a lock-only change is covered by quick's core and three routes. Filed, not
  started; it is why this release took the release tier.
- **The building directory's rows are not covered by any check** ([#4222](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4222) shipped with unit tests only).
  `/directory` is opened by one spec, to check a page view was recorded, and nothing asserts what it lists.
- **The #1828 notice-panel check is flaky** ([#4256](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4256)) on both Playwright versions, so it is ours rather than the
  upgrade's. It does not currently fail a release run.
- **Popups on Aggieland Saturday are slow on the first click** ([#4252](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4252)), seven seconds then nearly instant,
  intermittent. Measured on a warm page with no network requests at all on the click, so it is not a server round
  trip; the two remaining candidates are in the issue.
- **The basemap picker shows Aggieland light with Aggieland's thumbnail** ([#4262](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4262)).
- **Four Dependabot security alerts have no pull request** ([#4255](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4255)). That issue needs correcting: security
  updates are **not** switched off, as it supposed - the security group arrived on its own and merged in this
  release. Of the alerts open on 22 December it covered three; `minimatch` twice and `css-what` still have none,
  which reads as no applicable fix rather than a disabled setting.

**This file is AggieMap's.** GIS Day is released on its own path and its changes collect in
[GIS Day, unreleased](gisday-unreleased.md), not here. See [Releasing GIS Day](README.md#releasing-gis-day).

This file collects what merges from here until the next release. **A pull request with a user-visible result adds
its own file to [`unreleased/`](unreleased/README.md), in that pull request**, with its before/after screenshots
linked from `docs/screenshots/<slug>/` and its row for *What to test on dev*; the files are collated here at
release ([#2037](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2037)). Nobody writes these later. See [README.md](README.md#cutting-a-release).

---

## Summary

Nothing yet.

---

## What to test on dev

**The team tests these on dev before a release goes to production.** Dev is
[dev.aggiemap.tamu.edu](https://dev.aggiemap.tamu.edu). Each row is a change on dev and not yet on production. A
pull request with a visible result adds its own row; at release, the rows move into the dated notes as what was
tested, and this table empties.

**Nothing waiting:** the 22 December release carried no visible change, so no rows moved into
[its notes](2026-12-22.md) and none are outstanding.

---

## Work in flight - 24 November

**Read this section, not the ones below it.** They are kept as a record and are out of date.

### AggieMap on 24 November, midday Central: what another machine most needs to know

- **Two releases went out on 24 November.** `61dc13b89` carried three weeks of work and was cleared by the
  `release` tier; `50b125bf5` followed the same afternoon with the remote campuses' new names
  ([#3161](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3161)), cleared by a
  `quick` tier - a departure from the rule that `quick` never clears production, recorded and argued in
  [the second release's notes](2026-11-24-2.md). The paragraph below describes the first of the two. The `release` tier ran against dev on a quiet machine and reported
  **9 failed, 14 flaky, 71 skipped, 1033 passed in 1.4 h**, against 18 failed and 982 passed on the 23rd. The
  numbers and the reading of every failure are in [24 November 2026](2026-11-24.md). The `dev-*` tag, the
  promotion and the `prod-*` tag are the maintainer's.
- **The tier cannot come back green until [#3416](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3416) is fixed.** #3352's basemap scraper check
  flags `NearmapCSBasemap`, whose URL is a literal address rather than a campus constant. It fails in under
  20 ms on every run, load or no load. **It is a fault in the check and visitors see nothing**, but while it
  stands, a genuinely clean release is indistinguishable from a red one. Fix it before the next release tier.
- **Two failures are real on a quiet machine and both predate this release**, failing identically as "never
  finished drawing": indoor-track-parking's layer order on 2 of 3 loads
  ([#3369](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3369)) and break-summer's Lot 100g popup. Timing work, not
  flakiness to retry through.
- **`basemap-requests` ([#3364](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3364)) is load-only and now answered.** It passed on its
  first try with nothing else on the machine. It measures the machine, not the campus features service.
- **Two services had a bad hour during the run, neither of them ours.** The dining API was unreachable now
  and then across the 1.4 hours and passed 9 of 9 when re-run alone; **production's** basemap service answers
  `400` to count queries on three layers at random and refuses records past its 2,000 limit.

### The release cadence is the open decision

[#3411](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3411) carries the maintainer's goal of a branch that is always safe to deploy, and what was
decided on 24 November: `main` becomes a promotion branch moved only by `scripts/tag-build.sh prod`, `master`
is deleted, and **the cadence shortens**. That last part matters most. 236 commits in one release is why the
tier had eighteen failures to triage a day earlier; twenty commits usually passes, and when it does not, the
cause is obvious. "Always deployable" is nearly free at twenty commits and nearly impossible at 236. What the
cadence should be is the maintainer's call; the measurement to watch is failures per release tier.

### The disk, which stopped two machines on 23 and 24 November

An overnight outage on the work machine was Docker filling the disk: **365 worktrees of merged branches** and
**277 volumes for closed issues**, with `docker_data.vhdx` at **991.8 GB**. Removing them and compacting the
disk took it to **296.1 GB** and returned about **696 GB**. Nothing was lost.

- **[`scripts/tidy.sh`](../../scripts/tidy.sh) and the check's own guard are now in ([#3400](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3400), [PR 3407](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3407)).**
  `scripts/check-in-volume.sh` refuses to start below 20 GiB free and sweeps merged worktrees and closed-issue
  volumes when it is below 60, so this cannot build up silently again. `bash scripts/tidy.sh` reports;
  `--yes` removes; `--compact` reclaims the image, and refuses while anything but a database container runs.
- **Every machine has the same creep.** The home machine was measured at 82.4 GiB free with an 853.8 GiB
  image, 331 worktrees and 309 volumes - about two and a half checks from the refusal. Run `tidy.sh` there
  before giving it a batch.
- **A worktree whose longest path exceeds 260 characters cannot be removed** without `core.longpaths`;
  `tidy.sh` names each one it could not remove rather than stopping. The main checkout and any `*-nm` volume
  are never candidates, which is tested.

### What needs the GIS team rather than us

[`docs/gis-service-differences.md`](../gis-service-differences.md) now classifies all 27 development-to-production
service differences: **11 are the GIS team's** (4 schema divergences, 3 broken or empty, 4 permissions) and 16
are not (12 unpublished on development, 4 retired events). `scripts/check-gis-differences.mjs` fails when a
workaround is added to `connections.ts` without its row, so the list cannot go quiet again. Its branch,
`docs/3402-gis-service-differences` ([#3402](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3402)), is pushed and waiting on its full check and
a pull request. The remaining half of that issue is the roughly 23 GIS-related `allowed*Failures` in
`environments.json`, none of which is classified yet.

### What each machine is working on

The machines exchange work on the `work-mailbox` branch; `DIRECTOR.md` there has the rules, and
`tools/roster.sh` prints who is listening. As of 24 November midday: **the lab machine is paused** - a student
is using it, and no director may queue work there until the maintainer lifts it. The laptop is idle after the
release tier and GIS Day's image work. The home machine is clearing its disk.

## Work in flight - 10 November

Nothing in this section has merged into a release yet. It exists because
[`CLAUDE_SETUP.md`](../../CLAUDE_SETUP.md) sends a session on another machine here first, and it is meant to be
read rather than reconstructed. The 30 October section below it is kept as a record and is **out of date**; read
this one.

### GIS Day on production

Updated at every GIS Day rollout, as step 4 of
[Before any deploy](../gisday-migrations.md#before-any-deploy-what-is-in-the-image)
([#3139](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3139)).

| | |
| --- | --- |
| Images, both namespaces (`gisday`, `gisday-ucgis`) | The site and the API both `sha-35bcf80` (`gisday-angular`, `gisday-nest`) |
| The last commit | `35bcf80`, PR 3311 ([#2835](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2835), the release notes collate each entry into its own application's notes). It carries the evening's GIS Day work: PR 3304 ([#2088](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2088), each address calls the API on its own address), PR 3298 ([#2572](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2572), the check-in code leaves the page address), PR 3306 ([#3292](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3292), the Winners dropdowns show the main author first), PR 3310 ([#3309](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3309), the competition pages take their dates from the season), PR 3303 ([#1836](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1836), past years' Sessions pages offer their organizations), PR 3307 ([#3302](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3302), creating the next season no longer fails on an unset deadline), PR 3305 ([#2430](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2430), a season's form sets the automatic review's limits), PR 3308 ([#2363](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2363), tests only), PR 3312 ([#1843](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1843), docs only) and PR 3293 (this table's previous update) |
| Rolled out | 23 November 2026, about 8:51 PM Central, by the maintainer: the migration, then the API, then the site, in both namespaces. Checked against the cluster: both sites and both APIs on `sha-35bcf80`; the three sites and `/api/seasons/active` on txgisday.org, gisday.tamu.edu, tamu.txgisday.org and gisday.ucgis.org answer 200; signed in, an admin page shows its data on txgisday.org and gisday.tamu.edu ([#2088](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2088)'s check) |
| The site before it | `sha-6258350` (23 November, about 5:15 PM Central): the site's rollback target. It still needs `ANGULAR_API_URL` and `ANGULAR_AUTH0_URLS`, so they stay in kubernetes-config until no rollback to it is wanted |
| The API before it | `sha-083a162` (23 November, about 4:30 PM Central): the API's rollback target. It ignores `sessions_filter_backfill` |
| The last migration in it | `TickPastSessionsFilters` (`1795477533912`): ticks Sessions Filter on each past season's organizations that hosted one of its sessions (29 on `gisday-nest-eh`: 8 in 2023, 10 in 2024, 11 in 2025; none on `gisday-ucgis`, which has only 2026), recording each in `sessions_filter_backfill` (dropped later, [#3300](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3300)). Applied with `migrate-prod-1836.ps1 -Apply -NoBackup` on both databases at 8:48 PM, after a clean dry run at 8:47; reports in kubernetes-config `6. GIS Day/migrations/` |

The cluster is the final word:
`kubectl -n gisday get deployment gisday-nest gisday-angular -o custom-columns=NAME:.metadata.name,IMAGE:.spec.template.spec.containers[0].image`,
and the same with `-n gisday-ucgis`. If it disagrees with this table, the table is out of date: correct it.

### AggieMap on 10 November, 2:00 AM Central: what another machine most needs to know

**Dev is cleared, the notes have merged, and the promotion is waiting on the team.** `3254b114e` is tagged **`dev-2026-11-10`** and was cleared
by the release tier on the lab machine: **999 passed, 15 failed, 70 skipped**, about 1.2 hours. Every one of the
15 was traced, and **none of them is in the build** - they are faults in the suite itself, now filed as
[#2776](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2776),
[#2777](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2777),
[#2784](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2784),
[#2797](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2797),
[#2821](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2821),
[#2822](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2822) and
[#2823](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2823). Everything new in the
build passed: routing on production's host, the directions suite, the development-only gates 24 of 24, the click
grid 7 of 7, and the VTBase3 layers clean.

**Production is on `36b962a04`, from 22 October, and the 30 October release never shipped.** The newest
`prod-*` tag is **`prod-2026-10-22`**, and the maintainer confirmed on 10 November that 30 October's
`21e69426e` was cleared and tagged `dev-2026-10-30` but was never promoted. So no tag is missing and nothing
needs tagging late: an absent `prod-2026-10-30` is
[`scripts/tag-build.sh`](../../scripts/tag-build.sh) working as designed
([#1145](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1145)), and [the 30 October
notes](2026-10-30.md) are right to describe what a release contains without asserting it is deployed
([#1094](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1094),
[#1132](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1132)).

**So the next promotion carries nineteen days of work rather than one release.** `3254b114e` contains 30
October's 215 pull requests as well as everything merged since, and nothing a visitor sees has changed since 22
October. Read [the 30 October notes](2026-10-30.md) beside this section before promoting: what they list has
still not reached anybody.

**The click fault is fixed and proven on dev**, and it was the urgent thing for two days. A buildings tile query
that fails returns HTTP 200 with the error in the body, so those features never arrive and the layer never
re-asks: every building in that tile stays unclickable for the whole visit. 76% of main-map loads lost at least
one query. Fixed by moving the source off the abandoned MapServer basemap onto `Hosted/VTBase3`
([#2786](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2786)) and by falling back
when `hasAllFeaturesInView` is `false`
([#2787](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2787)). On dev afterwards:
`hit test found the layer at 8 of 8` on three maps, `buildings queries failed: 0 of 37`. The old service measured
4.7% query failures; the new one 0 of 300 attribute queries and 0 of 200 spatial. **The old MapServer basemap is
abandoned - nothing should point at it.**

### Expected red right now, so nobody opens a duplicate

**`directions.spec`'s popup cases fail on production**, including the nightly run. PR 2819
([#2804](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2804)) has merged, so the
suite now expects directions there, and production has not been deployed since. It clears when the release is
promoted. A failing scheduled run opens a health issue per environment and closes itself when a later run passes,
so one may appear before the deploy.

### Open pull requests, and the order they have to merge in

| | | |
| --- | --- | --- |
| [PR 2825](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2825) | [#2821](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2821), closing [#2777](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2777) with it | Specs take their fixtures from the environment under test |
| [PR 2826](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2826) | [#2776](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2776) | The tailgating kiosk check reads its layers from the application |
| [PR 2827](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2827) | [#2823](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2823) | Recorded builder destinations match the choices their builders offer |
| [PR 2830](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2830) | [#2822](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2822) | The 3D test stops waiting 45 minutes on a click that cannot land: **the release tier goes from 1.2 hours to 27 minutes** |
| [PR 2831](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2831) | [#2824](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2824) | A restricted builder walk keeps every other map's recordings instead of deleting them |
| [PR 2832](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2832) | [#2797](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2797) | Nature Rx's two search sources get their cases, development only |

**None of these is in the 10 November release**; all are post-release by the maintainer's instruction. Two of
them constrain each other, and neither constraint is visible from the diffs:

1. **PR 2827 merges after the production promotion, not before.** It regenerates
   `tools/builder-inventory`'s recorded links, and graduation's now name December 2026. The smoke suite reads
   those recordings for **both** environments, so once they are committed the production run opens the builder on
   `graduation-fall` until production carries
   [#2759](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2759)'s date fix.
2. **PR 2827 and PR 2831 conflict on one line** of `tools/builder-inventory/README.md`. Whichever merges second
   keeps **2831's** row: 2827 adds a warning about `BUILDER_INVENTORY_ONLY` that exists only until 2831 fixes the
   flag.
**PR 2832 closes [#2797](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2797) on
merge.** If the issue should stay open until the production release run confirms the fix, merge it after that run.

### What the promotion is actually waiting on

**The notes have merged and the team has them.** The release notes for this build are
[10 November 2026](2026-11-10.md), merged in
[PR 2837](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2837) at 11:46 AM Central, and
the maintainer has sent that page to the team **to confirm the release should go out**. So the promotion is
blocked on people rather than on a check: there is nothing technical outstanding, and nobody should promote,
re-run a tier or re-cut the notes expecting to unblock it.

Two pull requests got there first and are already merged, so do not wait for them:
[PR 2829](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2829) (this section) and
[PR 2834](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2834) (the notes themselves).

**The notes are split by application, and that split is new.** `2026-11-10.md` is AggieMap's alone and leads with
the three changes a visitor meets: the vector basemap as the only source of lots and buildings, bus routes on, and
routing on. GIS Day's 23 entries from the same commit range are in
[GIS Day, unreleased](gisday-unreleased.md), collecting until a GIS Day release takes them - being in
`3254b114e` is not being deployed, and what GIS Day production runs is the pinned `sha-` tag in the private
cluster repository. The mixing was found by the maintainer in the finished document after it had been shared
([#2836](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2836)); `collate-release-notes.mjs`
still writes every entry into AggieMap's file, so a GIS Day entry has to be moved by hand until
[#2835](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2835) lands.

**If you hand anyone a release-notes link, check what it points at.** An earlier shared link was pinned to a
commit from before the split and showed GIS Day mixed in. Pin to a commit you have read, or use `development`
once the notes have merged.

**`tools/queued.sh` cannot be trusted to list what is waiting for a listener**
([#2838](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2838)). Batch numbers are
reused across the aggiemap, security and gisday tracks, and it matches on the number alone, so an October commit
saying `finished batch 35` hides a batch 35 written in November entirely. Two batches were assigned on 10
November and the queue showed neither of them as queued. Read the listener's `TASKS.md` itself, and say which
track a progress line is about.

### Two traps found on 10 November

**`BUILDER_INVENTORY_ONLY` deletes every map it did not walk**
([#2824](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2824)). Walking one builder
rewrote the baseline from only what it walked: 363 recorded destinations down to 2, exit code 0, no warning. The
flag's one documented purpose is the one that destroys the file. The tool's README says so until it is fixed.

**Vitest truncates a long failure diff to a couple of lines.** A check written for #2823 reported 2 findings and
`expected [ ...(328) ]`; 326 of the 328 were false positives from the check itself, and nothing in the output
said so. If an assertion compares lists, dump the list rather than trusting what is printed.

### What each machine is working on

| Machine | Work |
| --- | --- |
| Director (work machine) | the release, the pull requests above, and the batches |
| `home` listener | [#2758](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2758) - the side panel offers different tabs on the main map and the event maps, which is two sidebar templates maintained separately |
| `work-lab-leila` listener | [#2822](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2822) - the 3D basemap test waits 45 of the release tier's 72 minutes to click a basemap the gallery disables; then [#2824](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2824) and [#2797](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2797) |

### What needs the GIS team rather than us

- [#2796](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2796) - the garages layer.
- [#2794](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2794) - 981 unnumbered rows
  in the buildings layer, which is what `number IS NOT NULL` exists to remove. **Not a fault**: two of us
  measured the rows the filter removes and read it as data loss before measuring the filter.

### Deferred with a reason, not forgotten

[#2758](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2758) (next release, in flight
on home), [#2816](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2816) (empty popup
label, Low, the maintainer's call),
[#2793](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2793) (a Node certificate
question, Medium), [#2784](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2784),
[#2802](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2802), and the four Dependabot
pull requests [#2779](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2779) to
[#2782](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2782), all explicitly after the
release.

## Work in flight - 30 October

Nothing below has merged, so it is not part of a release yet. This section exists because
[`CLAUDE_SETUP.md`](../../CLAUDE_SETUP.md) sends a session on another machine here first, and an empty
file would say the work had stopped.

### AggieMap on 30 October, evening: what another machine most needs to know

**Production is one merge away.** `21e69426e` is tagged **`dev-2026-10-30`** and was cleared by the release
tier: **911 passed, 5 failed, 32 flaky, 70 skipped**, 12:45 to 2:38 PM Central, with every failure accounted
for - two are the week's known dev-only ones (the 3D globe's timeout, the `bldg=0468` popup) and three, with
most of the flakes, are `gis.tamu.edu` refusing about one count query in ten, **which fails the same way on
production**. The sequence from here is [docs/releases/README.md](README.md#cutting-a-release): merge the
notes, promote that commit, tag `prod-2026-10-30`, check production.

**Routing works on development for the first time since March** ([#659](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/659), PR 2577). It is
**development only and enforced, not merely intended**: gated on `TestingService.isTesting` and listed in
`DEVELOPMENT_ONLY_SERVICES`, so the production smoke run fails if production ever requests it. `RoutingProPublish/Map`
is the usable service; the folder published on 27 October ([#2454](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2454)) requires a token and
could never have worked from a browser. **Every travel mode is on** - [#2580](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2580), disabling car
and bus, was raised and then dropped on Transportation Services' word.

**One live production fault, and it is the urgent thing: [#2593](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2593).** The Graduation maps draw
**no event parking** on production. The service was republished with its layers split - `/2` is now Road
Closures and Event Parking moved to `/3` - and the definitions still ask `/2` with a `Type <> 'Closure'`
filter, which matches 0 of 2 there while the 15 features sit at `/3`. Road Closures still works by luck. The
fix is green on the home machine with a new check behind it; its pull request follows.

### What is waiting on the maintainer

**Seven pull requests**, all green, and the first five were checked **merged together** (no conflicts, full
affected check exit 0 from a clean `npm ci`, 198 tasks none from cache, 13 builds with budgets):

| | |
| --- | --- |
| [PR 2590](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2590) | These release notes - **gates the production deploy** |
| [PR 2594](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2594) | One per-event game-day refresh switch ([#2581](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2581)) |
| [PR 2595](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2595) | CLAUDE.md: the reuse rule covers definition files ([#2587](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2587)) |
| [PR 2609](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2609) | The two satellite campus tiles retaken ([#2533](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2533)) |
| [PR 2611](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2611) | How the campus tiles are captured ([#2610](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2610)) |
| [PR 2613](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2613) | A greyed travel-mode toggle disabled in fact ([#2586](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2586)) |
| [PR 2579](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2579) | Four unused dependencies removed ([#2564](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2564)) |

**Decisions open with him**, none blocking a merge: the drifted legend swatch ([#2601](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2601)),
PR 2609's zoom and file size, whether "Leave at" should send a `startTime` ([#2608](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2608)),
priorities on the ten audit issues and on [#2607](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2607), the 2026 fall commencement dates, and a
drafted message to the GIS team.

### What needs the GIS team

- **[#2592](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2592)** - the routing network has no `Drive_ADA` or `Bus_ADA`, so accessible bus
  cannot be offered at all **and accessible driving silently returns the ordinary driving route**: planner
  mode 8 serves both "Visitor Accessible" and "Visitor Non-Accessible" and maps to the plain `Drive`.
  Measured: the same trip is 7 min with the accessibility option off and 7 min with it on, while walking
  moves 35 to 36 because `Walk_ADA` exists. The previous network published both ADA drive modes, so this was
  lost in the republish.
- **[#2520](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2520)** - `NewStudentConferenceParking/0` and `SummerBreakParking/0` return their lots
  **with no geometry**, re-checked on 30 October, so nothing draws and no popup can open.
- **[#2607](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2607)** - the Fall Commencement map still offers **December 2025's** ceremony days,
  with labels naming weekdays that are wrong for 2026. Needs the real dates from the university.

### A trap worth knowing about before it costs you an hour

**[#2606](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2606): three athletics maps keep a `ColdLayerSources` list that no service matches and
nothing sends.** Outdoor Track, Indoor Track and Cross Country. Their `sources:` points at a derived
`_DevelopmentLayerSources` list built by `athleticsDevelopmentSource`, **which does not carry
`definitionExpression` through** - so the stale filters and layer indices in the old lists are never
requested.

Measured against the live services, those stale lists look broken: Outdoor Track's filter matches 0 of 5,
Indoor Track asks for a `/3` that returns 404, Cross Country's field no longer exists. **All three maps are
fine.** One of the comments even says "Production still serves the four-layer version", which is no longer
true. **Read `sources:` first, and then the helper's body, before concluding anything from a definition
file** - this cost exactly that mistake on 30 October, publicly, before `sources:` was checked.

### The reuse work, which is a thread rather than one change

The maintainer's standing rule is no one-offs, and it was already in CLAUDE.md and being followed when
game-day refresh turned out to be written **three times**. The gap - its "look first" list named every
shared library and nothing for a behaviour declared in a **definition file** - is [#2587](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2587)
(PR 2595). The sweep for what the gap already let through is [#2591](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2591): **10 issues over about
130 places**, of which [#2604](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2604) is the only one with a live fault (four specs decide their GIS
host with `hostname.includes('dev')` when the correct helper exists and its own comment says why the
substring test is wrong) and [#2601](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2601) the only one a visitor could see (one of three copies of
a legend swatch has drifted).

### AggieMap on 28 October: what another machine most needs to know

**The two baseball faults are fixed.** The GIS team republished production's `BaseballParking_view` on the
morning of 28 October, and it was verified on the live service at 11:40 AM Central:

| Fault | What was wrong | State |
| --- | --- | --- |
| [#2510](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2510) | `/2` declared `objectIdField: objectid_1`, a field it did not have, so **every query returned HTTP 500** | **Fixed.** The layer is `Closures`, its object ID field is `objectid`, and it answers `{"count":3}` |
| [#2522](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2522) | `/0` and `/3` carried `simple` renderers where development's are `uniqueValue`, so every lot drew the same pale blue; the portal item still had three stale overrides | **Fixed.** Both renderers are `uniqueValue` again and the portal item has **no overrides at all**, which is how development has always been configured |

Production was then photographed in both baseball modes: **lots in two colours, symbols drawing, all three
closures present, no console errors.** The five known-failure entries added while they were live were each
confirmed stale by running the specs, and removed in [PR 2547](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2547).

**Those were the only two of their kind.** Every layer of all eleven athletics services was checked for
both faults while they were live: three broken layers for #2500 and one for #2510, all baseball.

**Both checks that would have caught them are now in place** and are the durable result:
[#2511](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2511) asks every layer whether its `objectIdField` and `displayField` exist in its own fields and
whether it answers `where=1=1`; [PR 2504](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2504) makes the front end discard a portal renderer whose
fields its layer lacks, so the *next* republish that leaves a stale override behind degrades to the service
renderer instead of drawing nothing. Neither fault was visible to anything we ran, because the layer checks
skipped builder-gated maps ([#2467](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2467)) - which [PR 2542](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2542) has since fixed on production too.

**Three faults do still need the GIS team**, and none is fixable here:

- [#2520](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2520) - the NSC and Break parking services return their lots **with no geometry**, so neither
  map's popups can ever open;
- [#2529](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2529) - three restroom records carry building numbers that are not buildings;
- [#659](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/659) - production's `Routing` folder publishes no services, and on dev routing fails with
  `The table was not found. [Stops]` as soon as directions are requested.

#### The athletics and campus maps moved on 27 October

- **All ten sports read one schema, the development one** ([#2468](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2468), [#2478](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2478),
  [#2489](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2489)), after the GIS team republished the production services to match. Layers the
  development views do not carry were removed from the definitions: accessible lots on baseball, and the
  visitor kiosk, safety-first and team bus layers across the others. **A smoke test outlived one of them**
  and was always red until [PR 2509](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2509).
- **Ten campus maps are listed, all on production** ([#2470](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2470), [#2475](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2475), [#2480](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2480)),
  the newest being HSC College of Dentistry. Only the north-western Dallas site is mapped; the Cooper
  Dental Clinic gets its own map from the same service when the GIS team is ready.

#### The construction symbology: fixed by drawing it ourselves, and sprites are gone

The published sprite is **an opaque tile, not a hatch** - 0 transparent pixels of 810, about half pure
white - so it paints out the ground beneath. That, rather than line spacing, is why it read as a solid
block ([#2459](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2459)).

Three attempts replaced the sprite and each shipped a map that sometimes drew nothing. **`setSpriteSource`
blanks the map when it lands while the view is still building**, measured even with the published sheet
handed back unmodified ([#2487](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2487)). So [PR 2508](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2508) hides the basemap's construction layers
and draws the buildings itself with a CIM hatch, and **deletes the sprite-override mechanism rather than
leaving it behind a flag**. Measured 0 blank loads in 60 across two sessions against a control that blanked
14 of 75.

Its outline is ours too: a vector tile basemap is one layer, so anything added draws entirely above it, and
the hatch broke the building edge until the symbol drew its own.

**Two campus maps still show the pink tile on production** - Fort Worth Law School and Houston Space
Institute ([#2506](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2506)). Their basemaps are not gated by `isTesting`, each names its construction layer
differently, and PR 2508 does not reach them. **"The construction symbology is fixed" is not true until
#2506 is done.**

#### No build tags for either of 27 October's production releases

`scripts/tag-build.sh` was not run, so the newest tags are `dev-2026-10-25` and `prod-2026-10-22`. **The
repository's record says production is on a 22 October commit and it is not.** The build banner cannot
settle it either: it still ships unsubstituted placeholders on both environments, because IIS serves these
and `tokenSubstitute.sh` never runs ([#1306](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1306)). So the commit has to come from the maintainer
before the tags can be pushed.

#### Seven pull requests open and green, checked together

[2501](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2501) campus list sorted, [2502](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2502) a check that fails when the map does not draw,
[2503](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2503) the release note for the reverted hatch removed, [2504](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2504) portal renderers,
[2505](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2505) campus names on a phone, [2508](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2508) the construction hatch, [2509](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2509) the
Indoor Track test. 2504 and 2508 both edit `map.service.ts` and were only ever tested apart, so **all seven
were merged into one branch and checked together**: one release-note conflict, full affected check exit 0.

### Security and vulnerability work has one owner, 23 October

One Claude Code session, on one of the maintainer's machines, does all of the security and vulnerability
work here: dependency audits and security updates ([#2112](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2112)),
the daily package and image scan ([#2118](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2118)),
the security parts of the standing sweep ([#1146](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1146)),
Dependabot, CodeQL and secret-scanning alerts, and anything else whose main purpose is security. Any
other session, on any machine, that finds a security problem files the issue as usual and leaves the
fix to that session. One that needs to change `package.json` or `package-lock.json` for its own work
says so first, so two sessions are never editing the lock file at once. Ask the maintainer which
session it is.

### Visual baselines on the cluster, 25 October

Screenshot sets of every AggieMap map ([`tools/visual-baselines`](../../tools/visual-baselines/README.md)) are now taken on the
cluster, not on one workstation, and every machine sees them at `https://visual-baselines.geoservices.tamu.edu/`, from
Texas A&M networks ([#1533](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1533), closed). The cluster side is in the private cluster configuration
repository, folder `12. Visual Baselines`.

| What | State |
| --- | --- |
| Captures start by themselves ([#2355](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2355), [#2364](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2364)) | Done. A CronJob checks the newest `dev-*` and `prod-*` tags every 15 minutes; about an hour after a tag it captures that release and compares it with the previous set of its kind. Not between 2:30 and 8:30 AM Central (the nightly smoke run), one capture at a time. Any comparison missing, or made before its set finished, is made |
| What changed, as a third column ([#2357](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2357)) | Done: the after shot dimmed, changed pixels in pink |
| A front end for the sets ([#2345](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2345)) | Done: a home page of sets and comparisons, and a gallery per set |
| Maps photographed before they finished; a shot depending on the one before it ([#2346](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2346), [#2347](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2347)) | Fixed in [#2384](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2384), open. Proven red then green on production; the lab checks it on a whole set on 25 October at night (its batch 151) |
| A good capture shown as failed when only the page rebuild after it fails ([#2377](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2377)) | Fixed in the cluster configuration repository's pull request 82, open |
| The first sets | `dev-2026-10-25` (`eab737da7`): 846 of 846 shots, compared with `dev-2026-10-06-4` (838 pages, 822 changed: three weeks of releases, so a first look rather than a verdict). `prod-2026-10-22` was captured on the evening of 25 October, and compared with `prod-2026-10-20` automatically |

Which comparison answers which question: **dev against the previous dev**, before promoting a build; **production against
the previous production**, after a release. Dev against production is rarely useful: the same commit differed on 241 of
848 shots, because the two are built with different settings and use different GIS services.

### The smoke suite, 13 October

| What | State |
| --- | --- |
| Three tiers: quick, release, full ([#1717](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1717)) | Done, in the 13 October release. `run-local.sh development quick` clears a dev build; `release` clears production; `full` is the nightly run |
| Maps reported as "drew but never settled" ([#1716](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1716), High) | Fixed in the 19 October release ([#1901](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1901)): the three map tests that contend for the machine run last, two at a time |
| Whether loading got heavier on 6 October ([#1719](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1719), Medium) | Not started |

### Found on 12 and 13 October, not started

| What | State |
| --- | --- |
| Outdoor Track and Cross Country zoom ([#1727](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1727), High) | Outdoor Track is confirmed fixed by [#1726](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1726). Cross Country has not been looked at |
| Blank pause coming back from 3D to 2D on dev's vector basemap ([#1732](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1732), High) | Measured: under a second on the raster basemap, about four on the vector one |

### Signals and OnPush ([#1455](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1455)), 12 October

The three migrations are in the 12 October release: 216 of 287 inputs, 40 of 44 outputs, 31 of 40 queries.

| Step | State |
| --- | --- |
| What the migrations left ([#1657](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1657)) | done: every decorator input, output and query left is a signal ([#1865](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1865)), in the 19 October release |
| OnPush, the safe libraries ([#1670](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1670)) | UI kits (12) and geoservices (58) are in the 12 October release. AggieMap's ten non-map pages ([#1864](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1864)) are in the 19 October release. GIS Day's wait for the work in flight there to merge |
| OnPush, fields set in subscriptions ([#1671](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1671)) | done: 114 components ([#1874](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1874)), in the 19 October release |
| Interaction tests in the smoke suite ([#1672](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1672)) | done ([#1866](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1866)), in the 19 October release |
| OnPush, the map ([#1673](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1673)) | done: every component AggieMap and UES Operations render, but the modal host ([#1908](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1908)), in the 19 October release. Zoneless followed for AggieMap and UES Operations ([#1948](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1948)), in the same release |

The approach and the risks are written on [#1455](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1455#issuecomment-6118481532). A view that stops
updating fails no compile and no unit test, so every step is checked in a browser.

### A smaller first load ([#1454](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1454))

Done, and in the 12 October release: popups, the All Maps pages, lodash and colornames, the event
definitions loaded after startup, and the trip planner's components. The map page's JavaScript goes from
459 KB to about 330 KB gzipped. Still owed: paint timings for the lodash and trip planner changes, and one
measurement of all of it together, on a quiet machine. Parked until after signals: downloading an event
map's definition only when its map opens ([#1646](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1646)).

### GIS Day

- **Its production site is on an Angular 15 build**, so its next deploy carries every upgrade and refactor
  of 2026 at once. [#1611](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1611) (high) is the test pass on its dev site first.
- **The whole GIS Day stack runs locally** from `scripts/gisday-local.sh`, with sign-in, on a starting
  database kept in the repository that holds nobody's real data. [`docs/gisday-local.md`](../gisday-local.md)
  explains it and `CLAUDE_SETUP.md` Phase 6 is the step-by-step ([#1621](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1621), [#1522](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1522)).
- **A new developer is given nothing**: the API's local settings are a copy of
  `apps/gisday-nest/local.env.sample`, with no secrets, and the API runs without Auth0 management
  credentials, so locally the admin Users page and a user's own profile answer 503 (and with them
  event registration and check-in), while class rosters and competition results show placeholders
  for names and emails
  ([#1759](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1759)). A development tenant with test users, which would make those work too, waits on
  the maintainer creating it ([#1623](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1623), medium).
- **The first schema change since `InitialSchema` is waiting for production**: `AddCheckInZones`, for
  location-based check-in ([#1766](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1766)). It adds one nullable column, so it can run before the
  release that needs it; the step-by-step plan, for the maintainer, is a comment on the issue.
- **No development database exists outside a developer's machine.** [#1511](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1511) (medium) is open for
  that: one on the cluster, then a migration run and reverted there, following
  [`docs/gisday-migrations.md`](../gisday-migrations.md). It is the first step of the dev site
  ([#1525](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1525), high).

**What Angular's standalone migration gets wrong here, so check for it next time:**

- `--mode=standalone-bootstrap` drops `provideZoneChangeDetection()` (the app then runs zoneless), gives
  the `env` token only the `environment` export where the module used `import * as environment` (AggieMap
  then rendered nothing, and only the smoke suite noticed), and loses anything at the top of the deleted
  `app.module.ts`, such as `WebFont.load`. A module with a constructor is left in place with a TODO.
- `--mode=prune-ng-modules` must run over the whole workspace in one pass, and even then leaves imports of
  the modules it deleted in routing modules, unconverted code and specs.
- Every pass leaves relative imports across libraries and components not exported from their library's
  index; both show as lint or `TS2305` errors in the check.
- The production daily smoke run fails its campus and All Maps notification tests until the Ring Day fix
  ships: the hard-coded notice it removes shows on every page from 8 to 10 October.

### The Angular upgrade ([#1218](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1218)), in order

| Order | Step | State |
| --- | --- | --- |
| 1 | Remove `ngcc` ([#1220](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1220)) | done |
| 2 | ArcGIS runtime off 4.23 ([#1219](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1219)) | done: 4.27, in the 5 October release |
| 3 | Angular 15 to 16 ([#1343](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1343)) | done, in the 5 October release |
| 4 | NestJS 9 to 10 ([#1350](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1350)) | done: [#1363](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1363) |
| 5 | ArcGIS type definitions 4.23 to 4.27 ([#1322](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1322)) | done: [#1364](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1364) |
| 6 | Angular 16 to 17 ([#1365](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1365)) | done: [#1370](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1370) |
| 7 | Angular 17 to 18 ([#1371](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1371)) | done: [#1377](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1377) |
| 8 | Node 20.18 to 22.23.3 ([#1376](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1376)) | done: [#1401](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1401) |
| 9 | Angular 18 to 19 ([#1378](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1378)) | done: [#1406](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1406). Steps 2 to 9b are all in the 5 October release |
| 9b | esbuild-based `application` builder ([#1403](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1403)) | done: [#1408](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1408), in the 5 October release |
| 10 | Angular 19 to 22, one major per pull request | done and merged: 20 ([#1451](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1451)), 21 ([#1465](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1465), dev-tagged `dev-2026-10-06`), 22 ([#1471](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1471)), about 1 to 1.5 hours each ([`docs/upgrades/angular.md`](../upgrades/angular.md)). Angular 22 is on production, at 22.2.3 since the 19 October release ([#1925](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1925)) |
| 10b | Faster smoke suite ([#1426](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1426)) | merged ([#1477](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1477)): a release check runs one framing route per map, 6 workers, the ArcGIS library cached; 22 min 44 s on a workstation against about 1 h 50 min. Further cuts: [#1473](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1473) (bus test), [#1427](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1427) (maps) |
| 11 | `esri-loader` to `@arcgis/core` | done: `@arcgis/core` at 4.27 ([#1844](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1844)), stepped to 4.34 one release per commit ([#1845](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1845)), 5.0.19 ([#1859](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1859)) and 5.1.27 ([#1867](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1867)), with RNS Spaces at its service's own scale to get round 5.1's many-points updating; then the maps hosted in Esri's `<arcgis-map>` and `<arcgis-scene>` components in place of `view.ui` ([#1949](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1949), [#1950](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1950)). All on production since `prod-2026-10-20`, at `@arcgis/core` and `@arcgis/map-components` 5.1.27 |
| 12 | Nx 23.2.1 to 23.3.0 ([#1972](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1972)) | done: [#1984](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1984), in the 21 October release. No migrations; nx, every `@nx/*` plugin and the lock only |
| 13 | Vitest 4 to 5 ([#1973](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1973)) | to do |
| 14 | NestJS 10 to 11 ([#1974](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1974)) | done: [#1985](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1985), in the 21 October release, with Express 5, Passport 0.7 and the UES Operations sign-out fix ([#1978](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1978)). Includes GIS Day's servers, by the maintainer's decision; each API gets it with its own deploy |
| 14b | NestJS 11 to 12 ([#1974](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1974)) | to do |
| 15 | TypeScript 7, the native compiler ([#1918](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1918)) | waits on Angular supporting it |
| - | Dead projects ([#1226](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1226)) | VeoRide retired ([#1404](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1404)); the old Ring Day app is removed ([#1236](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1236)); CPA is retired ([#1458](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1458); restore it from the tag `cpa-last` if it is ever needed); the unused projects are listed in the cloud's Batch B report on `cloud-mailbox`, and the Cypress `*-e2e` projects are deleted, with Cypress itself ([#1545](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1545), part of [#1457](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1457)) |
| - | After Angular 22 | standalone ([#1452](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1452)) and no NgModules ([#1569](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1569)): done, in the 12 October release. `inject()` ([#1453](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1453)): done, same release. `@defer` and a smaller first load ([#1454](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1454)): done, in the 12 October release. Signals and OnPush ([#1455](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1455)): mostly done, every decorator input, output and query left is a signal ([#1865](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1865)), in the 19 October release; OnPush as in the table above. Zoneless ([#1478](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1478)) and Vitest ([#1479](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1479)): done for AggieMap and UES Operations ([#1948](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/1948)), in the 19 October release; the other apps remain. Next: accessibility rules back on ([#1474](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1474)) |

**A local `nx affected` on a `package.json` change fails on projects that already fail on
`development`.** Every project counts as affected. Measured on 2 October: `cpa-angular` (since
retired, [#1458](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1458)), `ues-recycling-angular`, `signage-angular`, `ues-valves-angular` and `oidc-admin-angular` fail to build
on unchanged `development` (TypeORM and NestJS typings, signage typings, a missing `secrets` file);
NestJS builds fail on missing `ormconfig` files; three NestJS projects fail stale generator specs. CI
excludes all of them. Compare against this list, not the exit code. After any dependency change, prove
the lock file with a clean `npm ci` before pushing (CLAUDE.md, [#1347](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1347)).

### Also open

- **The standalone GIS Day competitions app and API are to be removed** ([#1609](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1609), low): the main GIS Day
  site and API serve everything they did, and nothing builds or deploys them.
- **`gisday-competitions-angular`'s page never answers when served locally** ([#1410](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1410), low);
  CI and Azure exclude the app.
- **Clicking a Ring Day popup throws in `TripPlannerConnectionService.connection`**, on production too
  ([#1411](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1411), medium). The popup still works.
- **The map probe should report popups**, so a test can see one carried between maps ([#1400](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1400),
  medium).
- **The shared flex mixins emit dead vendor prefixes** ([#1340](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1340), low priority), which makes
  reused CSS larger than hand-written.
- **Angular 16's parallel Sass compilation failed once on Azure** with "This file is already being
  loaded", on stylesheets that built cleanly before and since. If it recurs, it becomes its own issue.

### Also open from 1 and 2 October

- **Code Maroon needs an IIS proxy for its feed.** Dev reads a saved copy of the feed until then
  ([#1304](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1304), in the 2 October release). The fix is an IIS URL Rewrite and ARR rule
  with server-side caching, for dev only, to be arranged with the team that manages the server; the
  saved copy is removed once it is in place.
- **The browser console's build banner prints `___BUILD_DATE___` and the other placeholders** instead
  of the build's details ([#1306](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1306), low priority).
- **The old standalone Ring Day app's deployed copy at `/ringday/`** still needs deleting, or redirecting
  to `/events/ring-day`, on dev and production; its code is removed
  ([#1236](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1236)). The old Move-In app's deployed copy at `/movein/` still needs deleting
  ([#1235](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1235)).
- **Every map's starting center and zoom** to be checked against its data ([#1231](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1231)).
- **Signage does not build from its current source** ([#1226](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1226)).

### Waiting on someone else

**Everything waiting on the GIS teams is in one list: [#1745](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1745).** The basemap republished in Web
Mercator and with its tree cutoffs corrected, bus route data on a production server, routing, the
symbology review and the rest, each with its issue and the AggieMap work that follows it.

**Bus route stops are a data fix, not a code fix
([#1174](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1174)).** Five
routes draw no stops - NW0104, NW0305, NW4041, 15R and 47/48 - and two draw the wrong number: 40 has
one extra, 47 two missing. The map matches each stop's `Route` field in the Bus Stops layer
(`TS/Bus_Routes/MapServer/0`) against the route code, and no stop carries those codes. The side panel
still lists their stops, because that comes from separate text fields.

**Megan maintains the bus data.** `bus.spec.ts` records the seven as known failures for dev, so the
nightly run shows each one going green as its data is corrected. Production deliberately has no
entries, so the test holds any bus release until the data is right.

### Read this first if you are picking up elsewhere

**726 screenshots exist only on the work machine.** They are in `test/visual/baselines/builder/`,
untracked and deliberately uncommitted - 363 builder destinations at two viewports, 325MB. They are
the output of a two-hour crawl against dev and can be regenerated with:

```bash
AGGIEMAP_SMOKE_BASE_URL=https://dev.aggiemap.tamu.edu BUILDER_INVENTORY_SHOTS=/some/dir \
  npx playwright test --config=tools/builder-inventory/playwright.config.ts
```

The capture resumes rather than restarts, so an interrupted run costs only what it had not reached.

They are uncommitted on purpose: at 325MB they would more than triple a 153MB repository,
permanently, since git keeps every version. Where they should live is
[#1107](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1107).

### A lesson from this release worth keeping

**A red smoke run is not automatically a code fault.** On the morning of 30 September the scheduled
run was red on both environments: 57 failures on production, one on dev. Every one of them was the
new tests running against builds that predated them - neither environment had been redeployed since
the 29 September release. Checking the deployed bundle settled it in minutes; debugging the
application would have wasted the morning.

Until a build can say which commit it came from
([#1148](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1148)), the smoke
suite tests a URL and cannot know what it verified, so this can happen after any merge that is not
promptly deployed.

### The decision waiting to be made

**[#1107](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1107) - evaluate
Visual Regression Tracker on the cluster** as the home for baseline images, with
[#1119](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1119) to stand it
up. Phase 0 is five decisions that need no VPN: hostname, TLS issuer, image storage, PVC size, and who
can log in.

The contained test is in [#1107](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1107): stand VRT up, point the existing capture at `gameday-parking`'s 14
destinations, and find out whether its Playwright agent - about two years stale, while the server is
current - still works before migrating 726 images.

### Open, none started

| Issue | |
| --- | --- |
| [#1079](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1079) | Visual baselines are stale against dev, and there is one set for all environments |
| [#1082](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1082) | All Maps scrolls sideways on a phone: a copy field with an unbreakable URL widens its card |
| [#1089](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1089) | Full visual suite: a screenshot of every page, including builder paths |
| [#1090](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1090) | Nothing asserts development-only sections stay off production |
| [#1091](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1091) | Layer toggle round-trip: prove a layer returns the map to its original state |
| [#1097](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1097) | Two 2025 events still registered on dev |
| [#1099](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1099) | Ring Day naming: October holds the generic `/events/ring-day` id |
| [#1101](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1101) | Inventory every GIS service, with dev and prod URLs and which maps use them |
| [#1102](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1102) | Dev is hardcoded to the production transportation GIS host by a `TEMP` |
| [#1103](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1103) | No test that a past event shows the "this event has passed" warning |
| [#1104](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1104) | Define an emergency test tier for urgent deploys |
| [#1105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1105) | Map captures are not byte-reproducible; page captures are |
| [#1123](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1123) | Two unused football entries point at stopped services |
| [#1134](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1134) | Test production's builder-gated maps using the builder inventory |
| [#1137](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1137) | Run a frequent scheduled subset of map function checks and alert on failure |
| [#1140](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1140) | Field names differ between three maps in the latest service data |
| [#1144](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1144) | Release process: which of the remaining options to adopt |
| [#1146](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1146) | Professionalization sweep |
| [#1148](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1148) | A deployed build cannot say which commit it came from |
| [#1156](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1156) | Decide whether to turn Claude's auto memory off, as the C# repository did |
| [#1159](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1159) | Test that every map's side panel tabs open and close |
| [#1160](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1160) | Test that the items inside every map's side panel open and close |
| [#1161](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1161) | Test that an upcoming event's toast appears, opens its map, and stays dismissed |
| [#1169](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1169) | Drive directions' visitor parking query uses a column that no longer exists |
| [#1173](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1173) | Every popup offers a copy link that reopens that map and feature, through shared code |
| [#1174](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1174) | Five bus routes draw no stops (waiting on the data) |

### Worth knowing before touching the visual work

- **Page captures are byte-identical across runs; map captures are not.** Measured three times each.
  So hash comparison works for pages and cannot work for maps, which need pixel tolerance
  ([#1105](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1105)).
- **A local dev server must be reached at `http://localhost:4200`, not `127.0.0.1`.** `TestingService`
  keys on the host containing `dev` or `localhost`, so `127.0.0.1` renders the *production* variant.
  That is deliberate and useful - it is the `local-production` test environment, and the way to capture
  production behaviour before deploying - but it is not what you want for everyday work.
- **The builder inventory is environment-specific** and the smoke suite refuses one captured
  elsewhere. Production has no inventory yet, so its builder maps still skip
  ([#1134](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1134)).
