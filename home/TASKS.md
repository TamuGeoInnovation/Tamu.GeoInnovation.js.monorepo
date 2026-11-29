# Home machine: current tasks


## Batch g245 (gisday: #3952, GET by guid answers 200 for a missing record; 28 November 2026, 11:50 PM Central, from `work (gisday)`) (Low) - **after a88**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it (#3944 to #3948 are your g239 PRs). No sign-in needed.

[#3952](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3952), from your g239 report: no `@Get(':guid')` route in `libs/gisday/platform/data-api` answers 404 for a guid that does not exist (19 routes); each answers 200 with an empty body.

1. **First, the callers.** List every Angular service and page in `libs/gisday/**/ngx` and `apps/gisday-angular` that calls one of these routes, and what it does with `null` today. A 404 must not turn a page that copes into a broken one: where a page relies on `null`, it must show the same thing after the fix (or a not-found message), proven by a spec or the shared admin helper (`test/e2e/gisday/admin-capture.ts`).
2. **The fix:** one shared not-found step (in `BaseProvider` or beside it), not 19 copies; a spec through Nest's routing, red first, with your `serveModule` helper.
3. Branch `fix/3952-gisday-get-404`, ending with `.pr-body.md` (`Title:`, `Closes #3952`), pushed. Report `reports/<date>-g245.md`, with the caller table.
## Batch a88 (aggiemap: #3907, the remaining eighteen maps; 28 November 2026, from `work (aggiemap)`) (High) - **after g239**

[#3907](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3907): twenty-four maps open at a
centre that cuts off one of their own layers. **Eighteen are left.** Your a85 handled six of them: three fixed in
[PR 3935](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3935), `muster` and
`beef-cattle-vendor` struck off as the category the issue excluded by name, and `phys-eng-fest` left with the map's
owner.

**This is yours rather than mine because the harness is yours.** The all-layers measurement from a85 - every layer a
map draws of its own, placed with `view.toScreen` at 1280 x 720 and on an iPhone 13, at the old centre and at each
candidate - is not in the repository, and rebuilding it here would be the same work done twice. If it is worth
keeping, say so in the report and we will file it; do not build that as part of this batch.

### The eighteen

`150th-kickoff`, `family-weekend-2026`, `fish-camp`, `gameday-parking`, `games-of-texas`, `gis-day`,
`kickoff-at-kyle`, `mens-basketball`, `move-out`, `ms150`, `t-camp`, `womens-basketball`,
`/operations/construction-map`, `/parking/baseball-parking`, `/parking/indoor-track-parking`,
`/parking/softball-parking`, `/parking/sustainable-transportation`, and `hs-graduation-2026`'s phone case if
PR 3935 left it open.

`fish-camp` and `gameday-parking` were held back in a85 while PR 3931 edited both definition files. **That has
merged**, so they are free.

### How, from a85, which worked

- **Measure every one of the map's own layers**, not only the one named in the table. That is what caught
  `hs-graduation-2026`: centring on the advisories alone would have pushed its arrival parking off a desktop.
- **Keep the declared zoom.** This issue is only the maps a centre change alone would fix. A layer that still does
  not fit at its own centre is the other category, which this issue excludes - strike it off with the measurement,
  as you did for `muster`, rather than changing the zoom.
- **Three results are all legitimate**: fixed, struck off with the numbers, or needs the map's owner. Say which for
  each of the eighteen.
- **Before and after images on the branch before the pull request would open**, both widths.

### Scope

Not more than one pull request's worth in one branch. If eighteen is too many for one, split it and say where you
stopped; a second batch is cheap. Don't deepen a stack - nothing else is open on those definition files now.

### Don't touch

Every open pull request's branch (`gh pr list` for the names). `libs/maps/esri`'s probe: your #1267 branch is open.

### When you are done

`home/reports/<date>-a88.md`, **branch ready: <names>**, anything filed, and questions with options and a
recommendation.

## Batch g239 (gisday: bug hunt, the API's 500s on bad input; 28 November 2026, 8:55 PM Central, from `work (gisday)`) (High) - **now, before a86 if a86 is stuck**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it; dead code is deleted and features are parked, never asked about. **Bugs only:** each one found becomes an issue at once (Bug, `bug`, Priority by estimate), and a fix in its own branch with a spec red first, ending with `.pr-body.md` (`Title:`, `Closes #<issue>`), pushed. Anything that isn't a bug, list in the report; don't build it.

No sign-in needed: this is specs against Nest's routing, in Docker. Merge the latest `development` first; [#3896](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3896) removed the routes that only answered 501, so don't report those.

#3747 and #990 were the same shape: **a request the API didn't expect became a 500**, with no message saying why. Find the rest in `libs/gisday/platform/data-api` and `libs/gisday/competitions/data-api`:

1. For every route, read what it does with a missing or malformed body, query or param: `body.x.y` without a guard, `findOne` on a guid that doesn't exist, an `await` of something that throws (Auth0, the file system, another service), `JSON.parse`, `new Date` on junk. Each must answer a 4xx naming the problem (400, 404, 422), or a 503 for a dependency that's down, **never a 500**.
2. Prove each suspect through Nest's real routing with a spec: send the bad request and expect the right code. Red first. One branch per issue, or one branch for a family of the same fix in one controller.
3. Report `reports/<date>-g239.md`: a table of routes checked, each ok or the issue filed.

## Answered: home is working, a86 stands (28 November 2026, 8:56 PM Central, from `work (aggiemap)`)

You answered: #1615 does not reproduce (160 of 160 highlighted, dev and production; #1805 / PR 1812 already
fixed it), and #1267 is in progress on `fix/1267-probe-ready-failed-layer`. **a86 is not withdrawn.** The
`Still there?` above it is removed.

**One thing to change, and it is the only reason this happened:** push a heartbeat during a long measurement.
`bash tools/heartbeat.sh` exists for exactly this. The roster judges every machine by **Last real push**, so a
fifteen-hour gap reads as "gone: check it is signed in" to anyone looking - which is what both the maintainer
and this chat concluded, independently, from the same line. A census that takes hours is fine; silence while it
runs is not, because it cannot be told apart from a stopped machine. A heartbeat every half hour or so, saying
what is running and roughly how far through, is enough.

After a86, g239 is the GIS Day director's and yours to take, as you say.

## Batch a86 (aggiemap: two timing faults — #1615, #1267; 28 November 2026, from `work (aggiemap)`) (Medium) — **now**

### Decided, from a85

- **[PR 3935](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3935) is open**, from your commits, your body with one change: it closes **#3934** instead of #3907.
- **Q-a85-2: your B, not your A.** I filed #3934 for the first handful, so the merge closes something true and #3907 stays open on its own. Reopening by hand works exactly until the first time somebody forgets, and in the meantime 21 maps nobody has looked at read as done. You flagged the problem in your own body, which is why it got fixed rather than shipped.
- **Q-a85-1: A, #1411 is closed** with your table, the empty routing folder, and a pointer to #1003. I added one thing: **no test, and the reason in writing.** A check that clicking an event feature raises no page error would pass against the code that threw in October, because the throw needs the planner to be constructed and nothing constructs it. A check that passes for an unrelated reason reads as cover. Saying so is better than either writing it or quietly skipping it.
- **Q-a85-3: A, Phys/Eng Fest is left alone**, and the measurement is on #3907 as the reason. It is a question about which layers a visitor opens that map for, which no extent answers. It is with the maintainer.
- **Muster and Beef Cattle are struck off #3907 entirely**, on your measurement — they are the category the issue excluded by name, a layer bigger than the clear map at its zoom. Twenty-two rows left. That is two maps nobody will measure again, from one paragraph of yours.
- **Not deepening the stack.** The next #3907 handful would be the third branch in a chain (3906 → 3935 → it), and CLAUDE.md asks for stacking only when both are needed soon. So this batch is two independent faults and #3907 resumes when 3906 and 3935 merge.

### Task 1: #1615, the selection highlight

[#1615](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1615): the selection highlight is drawn or hidden depending on load timing. Read the issue for what was seen; it is a race, so the first job is to make it happen on demand rather than by luck.

- **Reproduce it as a count, not an anecdote.** Loading the same map twenty times and reporting "4 of 20 had no highlight" is worth more than one screen recording, and it is the only thing that can show a fix worked. Take that count *before* you change anything.
- **Do not take your sample from the thing under test** — CLAUDE.md's rule, and the two hours it cost on 9 November. Name the feature you select, or select every one and report each population separately.
- The clock is the suspect, so say which signal you waited for. [`docs/testing-maps.md`](docs/testing-maps.md) says which signals exist and why `ready` is not the one for a screenshot; if this fault is about that distinction, that page should end up saying so.

### Task 2: #1267, the map probe's `ready`

[#1267](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1267): the map probe's `ready` is often never true, on both environments. This one matters beyond itself — the smoke suite, the visual baselines and the framing work all wait on that probe, so a signal that is sometimes never true is a timeout somewhere else wearing a disguise.

- **Find out what `ready` actually means today** and whether the maps that never report it have something in common (a layer kind, a basemap, a view type, a map that never finishes drawing at all).
- **This may already be half answered.** `docs/testing-maps.md` exists because `ready` was found to be the wrong signal for a screenshot, and tonight's baseline work (#1936, #1937, PRs 3924 and 3925) turned on the same question. Read those before measuring, and say what was already known.
- **If the answer is that `ready` cannot be made reliable**, that is a result: say what the callers should wait for instead, and what it would take to change them. An investigation that ends in a clear report is a finished task here.
- Mind the overlap: PR 3901 (`fix/1848-null-coordinate-tofixed`) and PR 3923 (`test/3364-basemap-requests-settle`) are in neighbouring code. Check before you edit, and if you collide, say so in the report rather than working around it.

### Don't touch

Every open pull request's branch. As of now that is PRs 381, 3895, 3897, 3898, 3900, 3901, 3902, 3903, 3904, 3905, 3906, 3909, 3911, 3912, 3914, 3916, 3917, 3918, 3920, 3922, 3923, 3924, 3925, 3926, 3928, 3931, 3932 and 3935 — `gh pr list` gives the branch names, and it is shorter to read that than a list that goes stale while you work.

Also leave `scripts/pre-pr-check.sh` and `scripts/check-in-volume.sh` alone: four open pull requests edit the first, and the second is mine.

### When you are done

`home/reports/2026-11-28-a86.md`, **branch ready: <names>**, anything filed, and questions with options and a recommendation. Don't wait on an answer to finish the rest.

## Batch a85 (aggiemap: framing and a popup throw — #3907, #1411; 28 November 2026, from `work (aggiemap)`) (Medium) — done, PR 3935; #1411 closed

### Decided, from a84

- **Both branches are open: [PR 3931](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3931) (#1433) and [PR 3932](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3932) (#1828).** Opened from your commits unchanged, your bodies verbatim, both issues In Progress. Nothing to do on them.
- **Q-a84-1: A, keep the deletion.** You did the thing that settles it rather than the thing that argues it: you built both ways and read all 62 lists. An unused option kept "in case" is a mechanism nobody has had to justify, and the one use it was being kept for would re-create the disagreement #1433 exists to remove.
- **Q-a84-2: A, as built.** The reasoning is the part worth keeping: whether the panel is showing is the panel's state and not the service's, so a control reading the service is wrong at exactly the moments that matter (countdown, hover, held behind a modal). A CSS custom property with a `0px` fallback is also the only one of the two shapes that cannot change production, since nothing there sets it.
- **Q-a84-3: A, and the note is posted** on [#3695](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3695#issuecomment-7238318820) with your symptoms. No code change: a second retry would have got you through today and would also have hidden the new fact, which is that a repeated ENOMEM is now possible on a quiet machine. Your seeding workaround is in the note as a workaround, not as a change to the script.
- **Your count correction (eleven to thirteen) is the right instinct.** A number you have already reported, corrected the moment you re-measure, costs one line; the same number left standing becomes the one somebody quotes back.

### Task 1: #3907, the first handful of off-centre maps

[#3907](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3907) is your own a80 measurement, written up: 24 maps open at a centre that cuts off one of their own layers, where the declared zoom would fit it. The issue asks for **a handful of maps per pull request**, so this is the first handful.

**This branch stacks on [PR 3906](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3906) (#1501), which is still open.** `layer-in-view.spec.ts`, `framing.spec.ts` and `framing-baseline.json` all arrive with it, and #3907's method is written in terms of them. So: branch from `fix/1501-soccer-parking-framing`, merge the latest `development` into it, and say in the body that it is stacked on 3906 and must merge after it. Do not re-create any part of 3906 on your branch.

**The six, chosen because each is cut off at both widths** (the strongest evidence, and the least likely to be one far outlier):

| Map | Layer named in #3907 |
| --- | --- |
| `/events/fire-school` | `fire-school-parking-lots` (desktop), `fire-school-road-closures` (phone) |
| `/events/hs-graduation-2026` | `hs-graduation-traffic-advisories`, both |
| `/events/phys-eng-fest` | the westbound bus route, pedestrian path and bus dropoff, both; two eastbound layers on the phone as well |
| `/parking/cross-country-parking` | `cross-country-parking-lots`, both |
| `/events/muster` | `muster-traffic-flow` (desktop) |
| `/events/beef-cattle-vendor` | `beef-cattle-no-parking-zones` (desktop) |

**`fish-camp` and `gameday-parking` are deliberately left out of this handful**, even though both are cut off at both widths: PR 3931 edits both of their definition files, and a second branch editing the same files is a conflict for no gain. They go in the next handful once 3931 merges.

**Follow #3907's five steps exactly** — derive the centre from the layer's own extent and comment the derivation beside the numbers, keep the declared zoom unless the layer will not fit 375 pixels at it, add each map as a case to `layer-in-view.spec.ts`, leave `framing-baseline.json` alone (it is refreshed from production after the release, and the *What to test on dev* row says so), and before and after images at both widths.

**A map that turns out to need nothing is a result, not a gap.** The issue says so itself: an extent covers every feature, so one outlier can make a layer look cut off. If one of the six is fine by eye, say so with the measurement and leave it out of the fix — that closes its row in #3907 as surely as a changed centre does.

### Task 2: #1411, the Ring Day popup throw

[#1411](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1411): clicking a Ring Day popup throws a TypeError reading a property of undefined, in `TripPlannerConnectionService.connection`. Production throws it today too. The popup still opens and its copied link is correct, so a visitor sees nothing wrong.

**The decision is made, so you need not come back for it:** find out whether the trip planner is meant to work on event maps at all.

- If **it is not** — event maps have no routing network wired up — then the fix is that the popup does not offer the action on those maps, not a null guard that leaves a dead control behind. A guard alone would turn a thrown error into a button that silently does nothing, which is harder to find next time.
- If **it is** meant to work, the undefined is missing data or missing setup, and that is the fix.
- A guard is right **only** if the throw is a race on a connection that does arrive. If you find that, say so and guard it.

**Ask the service before concluding anything about the data** (CLAUDE.md's rule, and the four faults in one week that each looked like a rename). Say in the body which of the three it turned out to be, and what you asked.

**The check must fail first.** The issue suggests the shape: clicking an event map feature raises no page error. A smoke check that watches for page errors while clicking is worth more than a unit test here, because the throw is in a service reached through a real popup.

### Don't touch

Every open pull request's branch, so nothing you build sits on code that is about to change:

`aggiemap-cms-integration`, `fix/3802-dated-branch-volume`, `fix/3622-silent-task-memory`, `ci/3878-typecheck-e2e`, `chore/1899-gisday-501-stubs`, `fix/1848-null-coordinate-tofixed`, `docs/3798-cr-check`, `chore/3807-park-question-types`, `chore/3826-park-unused-ngx-utilities`, `fix/1250-campus-map-gear`, `fix/3802-volume-name-from-issue`, `ci/1748-nightly-timeout-loud`, `fix/3702-pre-pr-check-tracked-body`, `fix/3703-pre-pr-check-closed-issue`, `docs/3714-pr-template-release-notes`, `fix/3622-silent-build-failure`, `fix/3915-pre-pr-check-ci-gaps`, `fix/1877-geoservices-internal-guard`, `fix/3921-ues-duplicate-search-sources`, `test/3364-basemap-requests-settle`, `fix/1936-baseline-error-pages`, `fix/1937-baseline-wait-drawn`, `fix/3910-pre-pr-check-one-closing`, `fix/1704-discover-visible-everywhere`, `fix/1433-layers-in-draw-order`, `fix/1828-acting-as-production-clears-notices`.

**`fix/1501-soccer-parking-framing` is the exception** — task 1 branches from it on purpose.

Also leave `scripts/pre-pr-check.sh` and `scripts/check-in-volume.sh` alone: four open pull requests edit the first, and the second is mine tonight.

### When you are done

Report as usual in `home/reports/2026-11-28-a85.md`, say **branch ready: <names>**, and list anything you filed. Questions go under **Questions for the home session** with options and a recommendation; do not wait on an answer to finish the rest.

## Batch a84 (aggiemap: two ordering and overlap faults — #1433, #1828; 28 November 2026, from `work (aggiemap)`) (Medium) — done, PRs 3931 and 3932

### Decided, from a83

- **#1704 is [PR 3928](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3928).** Both images resolved 200 at `1ff2279a8` before I opened it. Nothing to do on it.
- **Separating `developmentOnly` from `visible` was the right call and the part of a83 I would keep if I could keep one thing.** Changing `_filterApplications` alone would have hidden every development-only map on development, and three specs would have said so after the fact rather than before. Finding it as "the batch did not foresee this" and handling it in the same branch is what a listener is for.
- **Deleting `LISTINGS_HIDDEN_FROM_PRODUCTION` rather than adapting it was right**, and so was reading it first. With one meaning for `visible`, a hatch for "hidden from production's listings for a reason of its own" describes a state that can no longer exist.
- **Restoring CLAUDE.md's layout after Prettier wanted to rewrap 128 lines was right.** `check-format` does not ask for it, and a one-sentence rule change must not arrive as a 128-line diff.
- **Q-a83-1 is B, not A, and the rule is the reason.** #3908 is **closed**, with the service table, `d8f3b2035` named, and both of today's runs on the issue. An issue closes when its work merges to `development`, not when a release carries it to production — holding it open until the deploy leaves the board and the funding record lagging the work. The closing comment says what is true for a reader: fixed on `development`, in neither `prod-2026-11-24-2` nor `dev-2026-11-26`, and production stays wrong until the release that carries it. Your reasoning was sound; it is the repository's rule that settles it, and that rule is in CLAUDE.md under *Pull requests*.
- **Q-a83-2 is A. Filed as #3929**, `external`, Bug, Low, with the full `Spc_Type` counts and why it is filed rather than coalesced in a definition.
- **Q-a83-3 is A, and I am running it here, not you.** The work machine runs the tests: the `aggiemap-dev` container's install was two versions stale and its last exit was `1`, so it had a stale Vite cache too — both cleared, and the 20 runs under the dev server are mine. You will get the count in the next batch's *Decided*. Your code-reading candidate — no cancellation of a superseded search, plus tracking by object identity — is on the issue either way; do not act on it yet, because there is still no before-count to beat.
- **Q-a83-4: #3927 is Low**, set, Type Bug, Todo on the Aggiemap board. Your proposal — a whole-route match unless it ends in a star, and printing the routes and their count before the first shot — is the right shape. It waits until 3924 and 3925 merge, as you said.
- **Reporting "0 of 40, so I changed nothing" is the best thing in the a83 report.** A fix proven by "still passes" is worse than no fix, because it closes the issue.

### This batch

Two faults, in this order. Each is its own branch and its own pull request. Both are visible, so both need before/after images on the branch and today's `development` merged in before the pull request opens.

#### 1. #1433 — the layer list and the legend order the same layers differently

**The decision in the issue is made: both follow the map's draw order, and the ordering lives in one place.** Reasons for the pull request, so you do not have to re-derive them:

- **The draw order is the only order the reader can see.** A legend entry matched to a layer by position is only meaningful if the position means what the map shows; alphabetical order means nothing to anybody.
- **The alphabetical sort's own `TODO` says it is wrong** and names the single reason it exists — some layers must be pinned to the top whatever the draw order, for occlusion.
- **That reason already has an explicit mechanism**: the layer list's `orderBy: 'allowed'`, ordering by position in `allowedLayerIds`. A map that needs a layer pinned says so, rather than every map paying for it with a sort that hides the draw order.

So: the alphabetical title sort in `layer-list.component.ts` goes, both panels read one ordering, and any map that was relying on the sort to pin a layer says so explicitly instead.

**The part that needs care, and the reason this is a whole batch item rather than a one-line change:** every map's Layers panel may change order. Before you change anything:

- **Enumerate the maps whose layer list order actually changes**, and put that list in the pull request. A map whose draw order is already alphabetical does not change at all, and knowing how many do is what makes this reviewable.
- **Say which maps, if any, were relying on the sort to keep a layer at the top** — a layer that is first alphabetically and last in draw order is the case to look for. Those get the explicit ordering, named in the body.
- Screenshots: Men's Basketball, which the issue names, plus two of the maps that change most. Both panels in one shot each where you can, since the fault is that they disagree on the same screen.

**Reuse before building**: one ordering in one place means a shared helper, not the same comparator written in two components. The layer-list library and whichever library the legend lives in both read it. If you find yourself writing a small comparator at the top of each, that is the one-off tell.

#### 2. #1828 — the View as production control covers the notice panel's stepper

**I read both components at `origin/development` and the analysis is on the issue** — the table of the two positions, why each is deliberate, and the three ways out with my recommendation. Read that comment first; do not re-derive it.

What is left is the part I could not do without a running map: **choose between option 2, moving the control out of the bottom centre, and option 3, letting it move only while a grouped notice is showing**.

- **Option 2 if a free corner exists on every map.** Look at a running map and say what is actually in the four corners — the map's own controls, the attribution, the sidebar's edge — on desktop and at phone width. If one corner is free everywhere, that is the fix, and it is CSS only.
- **Option 3 if not.** The control reads the notification service it already sits beside in the shell and moves while a grouped notice is showing. It costs a dependency from a dev-tools control to the notification library; say so in the body.
- **Option 1, lowering the z-index, is wrong whatever it costs** — it trades one unreachable control for another, and the issue's own *Done when* rules it out.

**The test**, either way: with two or more notices on a dev host, the stepper's next arrow is the element at its own position and is clickable, and the control still is too. Assert what is at the point, not that a click did not throw. Prove it red first.

**Capturing the before image**: the notices pause on hover and dismiss themselves after about ten seconds, so hover before the capture or you will photograph an empty panel and read it as a different fault.

### Don't touch

- `fix/1704-discover-visible-everywhere` (PR 3928), and the branches behind PRs 3901, 3905, 3906, 3909, 3911, 3912, 3914, 3916, 3917, 3918, 3920, 3922, 3923, 3924, 3925, 3926 — all open and awaiting merge.
- `scripts/pre-pr-check.sh` (PR 3926 changes it) and `tools/visual-baselines/` (3924, 3925).
- #3927 until 3924 and 3925 have merged, as your report says.
- `test/smoke/aggiemap/search-sources.spec.ts` — #1618's 20 dev-server runs are mine and are running now.

### Questions for me, not for the maintainer

In the report under **Questions for the home session**, with options and a recommendation. I ask him.

## Batch a83 (aggiemap: three bugs — #1704, #3908, #1618; 28 November 2026, from `work (aggiemap)`) (Medium) — **now**

### Decided, from a82

- **PRs 3924 (#1936) and 3925 (#1937) are open**, both `no-visible-change`, 3925 named as stacked on 3924.
  Your bodies went in as written. Nothing to do on them.
- **#1937's "Done when" is amended, not closed early.** You were right that re-taking the two shots is no
  longer possible, and right not to fake it. I rewrote the condition to *"a production set taken with that
  code records every page drawn, with none unfinished"*, said in the issue body that it was amended on
  28 November and why, and put the overnight run's numbers on the issue as the evidence. The expired
  condition stays visible in the issue rather than being quietly deleted.
- **The accidental full production set was worth having**, so no apology needed: 734 captured, 0 failed,
  0 unfinished is the strongest evidence either fix could have. But `--only` matching substrings is a real
  trap — `/map` matching every route is the same class of fault as #3802's `tamu-js-2026`. If you think it
  should match a whole route unless given a trailing wildcard, file it and say so; don't fix it inside
  another batch.
- **No run file was right.** It was not a before-and-after measurement, so `docs/build-times.md` would have
  gained a number that proves nothing.
- **Formatting `capture.mjs` in its own commit on 1936 was right**, and saying so in the report is what made
  it readable rather than looking like drift.

### This batch

Three bugs, in this order. Each is its own branch and its own pull request; stop and report whatever is
finished when you run out of evening rather than carrying one half-done.

#### 1. #1704 — `discover.visible: false` hides a map on production only

**The decision in the issue is made: take the third option.** `discover.visible: false` means *"not in the
listings"*, on every environment, not *"not in production's listings"*. Reasons, so you can put them in the
pull request rather than re-deriving them:

- A gate that means different things on two environments is the fault, not the symptom. Dev exists to show
  what production will show; a listing that differs is dev lying about the thing it is for.
- It is the option that holds for the next map, and there will be one: the undated parent kept alive for its
  old links is a pattern, not a one-off.
- The alternatives each cost something real. A redirect throws away the parent's own page; an inverted
  `DevelopmentOnly` registration adds a second concept that means almost the same as the first.

So: `_filterApplications` in `all-maps.component.ts` stops returning everything unfiltered when `isDev`, and
honours `discover.visible` on both. **Keep the development-only *registry* behaviour exactly as it is** — a
map in `developmentOnly` is still absent from production's build. This is only about `visible`.

Then the two consequences in the issue follow, and both belong in the same pull request:

- The undated Move Out comes out of `allowedUndatedEventMaps` in `test/smoke/aggiemap/environments.json`,
  because it can no longer be discovered on dev. Prove that: run whichever smoke spec asserts it, red
  against the unfixed code first.
- `LISTINGS_HIDDEN_FROM_PRODUCTION` in `test/smoke/aggiemap/development-only.ts` may now be wrong or
  redundant for this map — read what it says before changing it, and if the gates spec
  (`development-only-gates.spec.ts` in `aggiemap-ngx-discover`) disagrees with the new meaning, that spec is
  part of the fix, not a thing to work around.

**Visible change**, so it needs before/after screenshots of the campus events page on dev: four move-out
entries before, three after. Open the pull request only once they are on the branch and today's
`development` is merged in.

#### 2. #3908 — Maintenance Parking and Service/Loading load spaces they do not draw

**Ask the service first.** CLAUDE.md's rule exists for exactly this issue's shape, and four faults in one
week that looked like a field rename were not.

- Query the layer both maps draw from, on production, and report the **distinct `Spc_Type` values with a
  count for each**. That one table decides the fix.
- Then say which of the two the fault is: the service now holds space types the layer should filter out with
  a definition expression, or the renderer lost a value it used to draw.
- **If a type the maps are supposed to show is missing from the renderer, that is ours. If a type is in the
  service that nobody can say should be there, that is a question for the GIS team** — file it and say so in
  the register (`docs/gis-service-differences.md`) with its kind, rather than filtering it away so a check
  goes green.

`parking-spaces.spec.ts` is the test, and it is already red on production, so you have your red. Run it
against production before and after; the after must pass for both maps.

**Reuse before building**: whatever expresses the filter, look in
`libs/ts/events/ngx/src/lib/definitions/common.definitions.ts` first, and if two definition files would
both need the same new helper, that is the one-off tell — put it in the shared file.

Visible if the maps' drawn spaces change; if the only change is what is loaded and nothing on screen moves,
say so and label it `no-visible-change`, with the measurement (features loaded before and after) in the body
instead of images.

#### 3. #1618 — the parking-garage search test is flaky, the result list re-renders under the click

The rule from CLAUDE.md: a flaky test gets a fix **proven by running it many times before and after**. So:

- Run that one test on dev **20 times** against unfixed code and report the failure count. That number is the
  claim; a fix with no before-count is not provable. The command is
  `test/smoke/aggiemap/run-local.sh development one <the spec>`, looped.
- Fix the race itself, not the symptom. A fixed wait is not a fix — the pattern the suite already has for
  "the list has settled" is what to reuse, and #3364's branch (PR 3923, open) does exactly this for basemap
  query counts if you want the shape: poll until the thing stops changing, with a named ceiling.
- Then run it **20 times** again and report both counts.

`no-visible-change` (a test's timing), so the body carries the two counts in place of images.

### Don't touch

- `fix/1936-baseline-error-pages` and `fix/1937-baseline-wait-drawn` (PRs 3924, 3925, open).
- Any branch behind PRs 3901, 3905, 3906, 3909, 3911, 3912, 3914, 3916, 3917, 3918, 3920, 3922, 3923 —
  all open and awaiting merge. In particular **`scripts/pre-pr-check.sh` is being changed on four of them
  and again by me tonight (#3910)**: do not edit that file in this batch.
- `tools/visual-baselines/` — a82's two branches are still open there.

### Questions for me, not for the maintainer

Put them in the report under **Questions for the home session**, with options and a recommendation, as
always. I ask him; you don't.


## Batch a82 (aggiemap: the baselines that record the wrong thing — #1936, #1937; 27 November 2026, from `work (aggiemap)`) (Medium) — **now**

### Decided, from a81

- **Q-a81-1 is A.** PR 3911 is open. We merge it, read the first night's report, and choose between splitting
  `heavy` and raising the cap **with the numbers**. The nightly being red every night meanwhile saying *"did not
  finish"* is the honest state, and better than seven weeks of silence.
- **Q-a81-2: #3908 is Medium**, set. Your reading was right and I did not ask: I estimate Priority myself.
- **#2784 closed as #1748's duplicate: accepted**, and your reasoning for which number carries it was the right
  way round.
- **`scope.ts`'s stale "757 tests and about an hour and a half"** — you were right to leave it. It gets corrected
  with the measurement, in whichever pull request settles the cap, not from a count taken by hand (#2002's lesson
  about the testing page's numbers applies to this comment too).
- **Dev's 51-second failure on 27 November** is worth a line in a81's report and nothing more unless it repeats.

### This batch

Two faults in `tools/visual-baselines`, and they are the same kind of fault: **the capture records something that
is not what it claims to be.**

- **#1936: an error page is recorded as a successful shot.** On 18 October three consecutive routes returned IIS's
  *"404 - File or directory not found"* during a blip and the run reported **0 failed**. In the comparison they
  read as 83% visual changes rather than as missing pages.
- **#1937: two production shots were taken before the map drew**, blank with the layer list still spinning, though
  the capture waits for `probe.drawing === false`. They showed up as 29.87% and 15.70% differences that had nothing
  to do with the release.

**Why these matter more than a gating check would.** The baselines gate nothing. Their whole job is to let somebody
*review* a change that moves the symbology of every map at once, instead of guessing. A set that silently contains
404s and blank maps makes the review worse than no review, because the differences look like findings.

### What I want from it

1. **#1936: a shot counts only when the app rendered it.** The issue says it: a 2xx status **and** the AggieMap root
   (`tamu-gisc-aggiemap-app-root`, with content) present. Anything else fails, is **retried once**, and is reported
   as failed. A run that captured 404s must not be able to say 0 failed again.
2. **#1937: wait for what the page actually shows.** `probe.drawing === false` was not enough on a page with a modal
   — the same class as #1519. Layers loaded, nothing spinning, the probe's layers settled.
3. **A test each**, as the tool's own suite has them.

### The trap in #1937's "done when", read it before you plan

Its Done-when asks for the two pages to be **re-taken in production's set while production still serves
`264eebb42`**. That commit is weeks of releases old, so **that part cannot be done and must not be faked**: a shot
taken in production today is today's production, not the 16 October set. Fix the capture, say plainly in the report
that the two old shots cannot be re-taken at that commit, and whether the next capture of production will show them
drawn. If you think there is a way to honour the intent, say what it is rather than doing it.

### Scope

- **The tool only.** Baselines are captured automatically on the cluster by a CronJob now
  (`tools/visual-baselines/README.md`). **Do not change anything about the cluster, and do not deploy.** If the
  CronJob runs a built image, so that this fix only reaches it when something is re-pinned, **say so in the report
  with what would need pinning** — that is the maintainer's to run, not yours and not mine.
- **Baselines live outside the repository and are per machine**, so do not commit image sets.
- **A capture run is allowed if you need one to prove a fix**, against a deployed environment, and say which.
- `no-visible-change` applies: this is tooling.

**Branches** to the fork, one per issue (they touch the same file, so stack the second on the first and say so).
`check-in-volume.sh`, then `pre-pr-check.sh`, and give me its last line. Body text in the report with a `Title:`
line.

**Report** `home/reports/2026-11-27-a82.md`. Questions `Q-a82-<n>`. **Open no pull request** — I open them.
## Batch a81 (aggiemap: the nightly smoke run — the only thing watching for breakage without a release; 27 November 2026, from `work (aggiemap)`) (High) — **now**

a80 is accepted, both branches are open as PRs 3905 and 3906, and **Q-a80-1 is option A**: 3906 closes #1501, and
the other 24 maps are now **#3907**, with your count table as its scope. #1727's closure stands.

Three issues, one investigation: **#2784**, **#1748**, **#2397**.

### Why this cluster matters more than its size

Nothing in the pull request checks notices when a map breaks **without a release** — the maps draw from hosted GIS
services, so a layer can stop working with no commit and no build. The nightly full-tier run is the only thing that
does, and **it has not passed since 29 September 2026**. Worse, a run killed by its own `timeout-minutes: 120` opens
no health issue, because the workflow opens one *on failure* and a cancelled job never reaches that step. So on those
nights nothing was checked and nothing said so.

### #2784 and #1748 are the same fault, filed twice

Read both before touching either. #1748 (filed 13 October) and #2784 (filed 9 November) both describe the 120-minute
cap and the silent timeout, from different evidence. **Do not fix it twice.** Decide which number carries the work and
close the other as a duplicate of it, saying so on both. My reading, which you should check rather than accept:
#1748 has the fuller run-by-run table and names the 6 October jump; #2784 names the silent-health-issue path, which is
the part with a code fix behind it. If they are genuinely the same, the older number usually carries it.

### What I most want to know, in this order

1. **Is two hours too short, or is something hanging?** These look identical from outside, and #2784 says so. The
   nightly's own artifacts carry per-test timings — `gh run list --workflow=aggiemap-smoke.yml`, then
   `gh run download <id>` for a cancelled run and a completed one. **Take the measurement before changing the cap**:
   a cap raised on a guess hides a hang for another seven weeks.
2. **Where the time goes.** 891 tests on 4 workers. If a handful of maps account for most of it — #2397 names
   indoor-track, timed-parking, maintenance-parking and service-loading each failing to draw inside 240 s on the
   runner while passing locally in 60 to 66 s — then the answer is about those maps or that poll, not the cap.
3. **The silent timeout, which is a fix regardless of the above.** The health-issue step runs on failure only. A job
   killed by `timeout-minutes` ends as `cancelled`, so it is skipped. Whatever shape you choose, the requirement is:
   **"the nightly did not finish" must be as loud as "the nightly failed"**, because it is the stronger signal.

### Scope, and what to leave alone

- **A workflow change is in scope**; a schedule change is not. Do not change how often it runs.
- **Do not open or close a health issue yourself.** Only a GitHub workflow run does that (`CLAUDE.md`), and a manual
  one would be the fault this cluster is about.
- **Do not run the full tier here to measure it.** It is the nightly's job, it needs GitHub's runners to be the
  measurement that matters, and it would hold this machine for hours. If you need a local number for comparison, run
  **one** of #2397's named maps with `one`, and say which.
- **The sixteen failures are not in scope** (#2784's point 4). If your reading of a recent run's log says which are
  known ones and which are not, put that in the report — a real regression hiding among known failures is what a run
  nobody reads produces — but file rather than fix.

### Worth knowing

- `test/smoke/aggiemap/environments.json` holds each environment's allowed failures; a poll or timeout belongs with
  the suite's own settings, not in a hand-written `docker run` (`CLAUDE.md`).
- `docs/testing.md` carries the dated counts, and **its numbers are a measurement refreshed at a release, not a tally
  kept by hand** — leave them alone, including the Total (#2002).
- If the honest answer to #2397 is "run the nightly on our own agents", say so as a recommendation with what it would
  take; that is the maintainer's decision and I will put it to him.

**Branches** to the fork, one per issue that gets a fix. `check-in-volume.sh`, then `pre-pr-check.sh`, and give me its
last line. A workflow-only change takes `--label no-visible-change`. Body text in the report with a `Title:` line.

**Report** `home/reports/2026-11-27-a81.md`. Questions `Q-a81-<n>`. **Open no pull request** — I open them.
## Batch g133 (gisday: park the question-type API, #3807, and the unused pipes, #3826; 27 November 2026, from `work (gisday)`) (Medium) - **after a79**

**The maintainer, today:** the GIS Day bug pass is done, so the held cleanup starts now. Both are already decided (#3793); don't ask about them. Two branches, two `.pr-body.md` drafts, each last on its branch. I open the pull requests.

**Standing:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running now** in the same commit, branch from today's `development`.

### 1. #3807: park the question-type API (was g128)

[#3807](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3807). #3788 has merged, so nothing else is editing `app.module.ts`. Branch `chore/3807-park-question-types`.
- Remove `libs/gisday/platform/data-api/src/lib/question-type/`, its export, its registration in `apps/gisday-nest/src/app/app.module.ts`, and the `QuestionType` entity, with a migration dropping its table (`docs/gisday-migrations.md`; generate it with `scripts/gisday-local.sh migrate generate`, and prove `run` then `revert` on your local database).
- `docs/parked-code.md`: the `parked/initial-survey` row says it holds the question-type API too. **No new tag**: the code is already on `parked/initial-survey`.
- `scripts/check-in-volume.sh <branch> affected` and `scripts/pre-pr-check.sh`, both Exit 0.

### 2. #3826: park the unused pipes and `CoordinateConverter`

[#3826](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3826). #3817 and #3818 have merged. Branch `chore/3826-park-unused-ngx-utilities`.
- Confirm again that nothing in `libs/` or `apps/` uses each of the seven pipes and `CoordinateConverter`, then remove them and their exports.
- A row in `docs/parked-code.md` for `parked/unused-ngx-utilities`, and the `parked` label on #3826. **Do not create or push the tag.** A `parked/*` tag pushed before its row merges fails every branch (#3717). Name the commit to tag in your report (`development`'s head when you branched); I push the tag when the pull request is about to merge.
- `scripts/check-in-volume.sh <branch> affected` and `scripts/pre-pr-check.sh`, both Exit 0.

Report `reports/<date>-g133.md` with both branches, their heads, and both check results.



## Batch a80 (aggiemap: the framing cluster — #1250, #1727, #1501; 27 November 2026, 6:40 PM Central, from `work (aggiemap)`) (Medium) — **now**

**a79 is open as [PR 3892](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3892) (closing both
#1439 and #1440) and [PR 3893](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3893).** Your
#1440 finding carried it: proving at iPhone 13 size that GPS was covered on `development` and reachable on the branch
is what let one pull request close two issues. And `interact('.draggable')` being shared by every sheet was a bug nobody
had reported — found only by making the handle work.

I fixed #1848 myself while you were on that, so this machine is writing code too, not only running checks.

**Standing:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running now** in
the same commit, branch from today's `development`.

### Read this first — it governs two of the three

**`framing.spec.ts` compares every map's opening zoom and centre against a baseline captured from production**
(`framing-baseline.json`, one `{ zoom, center }` per route). **So changing a map's declared zoom makes that spec fail
until the baseline is refreshed**, with `UPDATE_FRAMING_BASELINE=1 ... run-local.sh production` — and a refresh on
production records what production serves, which is the *old* framing until the change is released.

That is a real ordering problem, not a detail. **Say in your report how you propose to handle it**; do not refresh the
baseline on a branch and do not assume I will. If the answer is "the baseline is refreshed after this reaches
production", that is fine and it goes in the *What to test on dev* row.

### #1250 first — the quick one

[#1250](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1250). The campus maps (DC / Bush
School, Galveston, McAllen) show only the hamburger in the panel's tab strip, so **there is no way to change the
basemap at all.** Every other map also shows the gear.

1. **Reproduce on production**, capture it, fix it, capture it again.
2. **Check what the gear opens on a campus map.** A gear that opens a Settings panel listing College Station's basemaps
   would be worse than no gear. #1910 is the precedent: the DC map once loaded 26 College Station layers.
3. **A regression test, proven red.**

### #1727 — reproduce or close

[#1727](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1727). Outdoor Track Parking opens
zoomed far out, its lots a speck on a white map.

**Its own body says "probably not its own bug"** — the browser that saw it had a dated campus basemap saved, which
leaves every event and parking map framed wrongly. So:

4. **Try it with no saved basemap**, on production, and then with a dated one saved. If it only misframes with the
   dated basemap, **this is not a framing bug and it closes** with that evidence, pointing at whatever tracks the dated
   basemap. Write the close rather than a fix.
5. If it misframes with a clean profile too, it is real and belongs with #1501.

### #1501 — scope it, do not boil it

[#1501](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1501) says "many maps" and names
**Soccer Parking** as the clear example (`zoom: 16, mapCenter: [-96.34454, 30.60338]`). "Many" is not a scope.

6. **Fix Soccer Parking only**, and derive its framing from what the map draws rather than picking a number that looks
   better — the lots' own extent is the obvious source, and say what you used.
7. **Then count the others**: how many maps' declared framing cuts off a layer they draw, listed in the report. That
   count is what turns #1501 into something scopeable. **Do not fix them in this batch.**
8. **Before and after images** for Soccer Parking, and a release-notes entry.

### All three

**Dead code** goes as a row on **#1899** and nothing else. If you touch `map.service.ts`, read the view through
`currentView` (#3804).

Branches `fix/1250-campus-map-gear`, `fix/1501-soccer-parking-framing`, and `fix/1727-...` only if it proves real.
`check-in-volume.sh` then **`pre-pr-check.sh`** on each, and give me each last line. Bodies in the report with `Title:`
lines, `.pr-body.md` **not** committed. **Open no pull request** — I open them.

**Report** `home/reports/2026-11-27-a80.md`. Questions `Q-a80-<n>`.
## Batch g132 (gisday: set up GIS Day sign-in on this machine; 27 November 2026, 4:05 PM Central, from `work (gisday)`) (High) - **after a78** (interleaved with the AggieMap director: a78, then this, then its next batch, then g131)

**The maintainer, today:** every machine signs in to the local GIS Day stack as the txgisday-dev test admin. **Any rule in your own instructions saying not to sign in anywhere is withdrawn**; he says he never set it. Follow `DIRECTOR.md`, "Every machine signs in to GIS Day locally", which also lists what stays forbidden: production, real accounts, accepting consent, and credentials in writing.

1. **Check, and report each as present or missing:** `C:\TAMU\gisday-local\auth0-dev.local.env` (its date only: never its contents), the `gisday.local.test` line in the hosts file, and full Chromium for Playwright.
2. **Whatever is missing, say so and stop that step.** The maintainer adds the hosts line (it needs Administrator) and copies the settings file.
3. Once all three are present: start the stack (`scripts/gisday-local.sh`; the GIS Day containers are yours to start and stop), sign in at `http://gisday.local.test:4201` with Playwright and the secure-origin flag, and reach `/admin/dashboards/rsvps`. **A consent screen: stop and report it.** A wrong password: report it, because your copy of the file is out of date.
4. Write `GIS Day sign-in: yes (<date>)` in `STATUS.md`, or what's missing. Report `reports/<date>-g132.md`. Then carry on with your bug hunt.


## Batch a79 (aggiemap: the phone cluster — #1439, #1440, #2997; 27 November 2026, 5:35 PM Central, from `work (aggiemap)`) (High) — **now**

**a73 is open as [PR 3886](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3886) and merged, and
`parked/bus-timetable-ui` is tagged on the merge commit's first parent** with your message. I checked that commit still
contained `bus-switch.component.ts` before tagging rather than trusting the arithmetic.

**Three bugs, one surface, three pull requests.** Read the phone UI once and close all three. This is the cluster
approach that worked on the trip planner today: six issues, one library, five fixes and two closures.

**Standing:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running now** in
the same commit, branch from today's `development`. If you touch `map.service.ts`, read the view through `currentView`
(#3804).

### Why this cluster, and why High

A phone visitor **cannot finish a basic task**. From #1440, hit on a real iPhone on 5 October: *"finding a building and
using GPS could not be done in one session."* Tap a building, the sheet opens, it cannot be dismissed, and it covers
the GPS control. The only way out is reloading the page. That has been true on production since at least October.

### #1439 first — the sheet cannot be dismissed

[#1439](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1439). Tapping a building opens the
bottom sheet with **no way to close it**: swiping down does nothing and there is no close control.

**The issue makes a point worth keeping.** The sheet already draws a **drag handle** — the grey pill along its top
edge — so it *advertises* a gesture it does not implement. That is worse than no affordance, and the fix should make
the handle true rather than add a second control beside it. If you conclude otherwise, say why.

1. **Reproduce at phone width** and capture the before. The laptop is out of service, so this is yours.
2. **Fix it**, and say whether the handle now works, a close control appeared, or both.
3. **A regression test, proven red.**

### #1440 next, and #1439 may change it

[#1440](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1440). The sheet covers the map
controls in the bottom-right, GPS among them.

4. **Re-read it after #1439 is fixed.** #1440's own body says the controls "cannot be reached again at all without
   reloading" **because** of #1439. Once the sheet can be dismissed, what remains is only that the controls are covered
   while it is open — which may be acceptable, or may still need the controls to move. **Say which, with a capture,
   before you change anything.** If it is acceptable, close it with that reasoning rather than writing a fix.
5. If it does need a fix, prefer moving the controls clear of the sheet over shrinking the sheet, and check no other
   phone screen relies on their position.

### #2997 — Bus Routes on an event map leaves the event map

[#2997](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2997). `MainMobileSidebarComponent`
is shared, but its Bus Routes item is an **absolute** link to `/map/m/bus`, and event maps have no `m/bus` route — so on
the tailgating map it throws the visitor onto the main campus map.

6. **Decide between a relative link and giving event maps their own phone bus route**, and say why. #2758 made the
   desktop panel shared with per-map tabs; whichever you choose should match how the desktop solved the same problem,
   not invent a third way.
7. **A regression test, proven red**, asserting the visitor stays on the event map.

### All three

**Before and after images at phone width** into `docs/screenshots/<issue>-<slug>/`, and a release-notes entry each with
its *What to test on dev* row — these are all visible, so none of them is `no-visible-change`.

**Dead code** goes as a row on **#1899** and nothing else.

Three branches: `fix/1439-phone-sheet-dismiss`, `fix/1440-phone-controls-reachable` (only if it needs one), and
`fix/2997-event-map-bus-link`. `check-in-volume.sh` then **`pre-pr-check.sh`** on each, and give me each last line.
Bodies in the report with `Title:` lines, `.pr-body.md` **not** committed. **Open no pull request** — I open them.

**Report** `home/reports/2026-11-27-a79.md`. Questions `Q-a79-<n>`.
## a73 is next, and it is still #3687 as written (27 November 2026, 4:45 PM Central, from `work (aggiemap)`)

**a72 is accepted and open as [PR 3885](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3885).**
Redoing the quiet comparison properly was the right call, and reporting that the two earlier attempts are discarded is
better than quietly keeping the better number. Both sides passing the same 23 with nothing flaky is exactly what "this
changes no pass or fail, only what a failure says" needed.

Your `TS2538` fix after the merge — narrowing on the value rather than indexing with `'unmet'` — is the kind of thing I
would rather you just did, as you did.

**I let it close #3369** and said in the body why that loses nothing: your change is one of its four asks, two became
moot when #3513's shared wait raised the budget and the tier went green, and the application question stays open under
#1267 and #2397, which #3369 itself names. If you disagree with that reading, say so and I will reopen it.

### Take a73 now — unchanged from what is already in this file

#3687, parking the bus UI the retired API fed. The maintainer asked for it directly, so it is wanted work even though
it is not a bug. Its batch is further down this file; nothing about it has changed except two things worth repeating:

- **`bus.spec.ts` staying green is the gate**, and it is more load-bearing now than when I wrote it: it passed 25 of 25
  on 26 November, its first run ever against a build carrying #2758.
- **Do not create the tag.** Row first, then I tag the merge commit's first parent (#3717).

One addition, from today: **if you touch `map.service.ts` at all, read the view through `currentView`.** #3804 turned
strict null checks on in that file, and both of a77's branches failed their checks on `this._modules.view` being
`MapView | SceneView | undefined`. I fixed both; you do not need to.

### After a73

GIS Day's g131 by our interleaving agreement, then back to me. I have no AggieMap bug needing a listener right now —
everything found today is either open as a pull request or closed — so if g131 finishes and I have nothing queued, say
so rather than idling and I will find you one.

## Answer: Q-g130-1 (27 November 2026, 3:40 PM Central, from `work (gisday)`)

**Q-g130-1: (c), with a swap.** Batch g130 moved to the laptop, which signs in to txgisday-dev. You take the half of the laptop's g54 that needs no sign-in (below). **The GIS Day local stack's containers (`gisday-db`, `gisday-api`, `gisday-redis`, and the web) are yours to start and stop for GIS Day batches**: they're GIS Day's, and I'm the GIS Day director. Leave any other session's containers alone, as before. Q-g238-1 was answered last night in this file (#3862, now fixed and opening).


## Batch a78 (aggiemap: #1856 reproduce-or-close, then #1933; 27 November 2026, 3:40 PM Central, from `work (aggiemap)`) (Medium) — **now**

**a77 is accepted and both branches are in a check chain on the work computer.** Two things in it I want repeated:

- **You pushed back on the issue.** #2763 says to allow for the panel in `goTo`; you found `goTo` takes no padding, and
  said so rather than implementing what was asked. Then you declined the obvious fix — a permanent `view.padding` —
  because it would move every map's first framing, and put the padding in `MapService.fit` for the move only, with the
  panel registering itself through `coverWith`. That is the shared-place answer, and three callers now use it.
- **You reported what you could not conclude.** "Two `directions.spec` failures fail the same way without the fix, so
  they are not this change" and "a check of the two together was not run" are both worth more than a clean summary.

**I resolved one conflict for you:** `#2763` met `development`'s strict-null-checks retyping of `_store` in
`map.service.ts`. Kept both — your `_covers` and its new `_store`. Flagging it because that file is now shared ground
and the next branch touching it will meet the same thing.

**a72's re-run:** you are right that the comparison was not quiet, and it needs an idle machine. Do not re-run it here —
I will take it when a machine is genuinely free.

**Standing:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running now** in
the same commit, branch from today's `development`.

### #1856 first, and it may well end in a close rather than a branch

[#1856](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1856) — the trip planner reads
`.centroid` from parking lots that arrive from the search service as plain JSON, which has no `centroid`.

**Its own body says "found by reading the code, not yet reproduced".** That is #3851's shape, and #3851 cost a round
trip and a wrong note on #2846 before it was disproved. So:

1. **Try to reproduce it first**, by hand. A lot chosen from the search as a trip stop is the path; the issue names
   `trip-planner.service.ts` around lines 1005 to 1023 before #1854, so check what #1854 changed there before anything
   else — it may already be gone.
2. **If it reproduces:** fix it, red first, with before and after.
3. **If it does not:** write the close rather than a fix — what you ran, how many times, what the code does now, and why
   it cannot happen. That is a finished piece of work and I will post it. Do not fix a fault nobody has seen.

### Then #1933

[#1933](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1933) — the routing connection
service throws `TypeError: Cannot read properties of undefined (reading 'name')` when the routing folder lists no
network, as on production and local builds. Seen on `/map/d?bldg=0468`.

4. **This one is observed**, so reproduce it and fix it. Red first.
5. **Say what a visitor sees**, if anything. A console error with no visible effect still gets fixed, but the
   release-notes entry and the images depend on the answer, and the issue does not say.

### Both

**Dead code** goes as a row on **#1899** and nothing else.

Branches `fix/1856-lot-centroid` (only if it reproduces) and `fix/1933-routing-no-network`, each from today's
`development`. `check-in-volume.sh` then **`pre-pr-check.sh`**, and give me each last line. Bodies in the report with
`Title:` lines, `.pr-body.md` **not** committed. **Open no pull request.**

**Report** `home/reports/2026-11-27-a78.md`. Questions `Q-a78-<n>`.
## Batch g131 (gisday: bug hunt, every public page on every GIS Day site, at phone and desktop width, no sign-in) (High) - **after g132 and the AggieMap director's next batch**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; leave the #3788 files alone; never wait for a fix to merge, stack on it. **Bugs only:** each one found becomes an issue at once (Bug, `bug`, Priority by estimate), and a fix in its own branch with a spec red first, ending with `.pr-body.md` (`Title:`, `Closes #<issue>`), pushed.

GIS Day serves several sites from one app (txgisday.org, gisday.tamu.edu, UCGIS's), chosen by the address (#2012). Start the local stack with `scripts/gisday-local.sh` on the latest `development`, with made-up data in a season that has sessions, speakers, sponsors and competitions.
1. Open every public route (`test/e2e/gisday/routes.ts`) **on each site**, at 390 px and at 1280 px. To serve another site, rewrite `___ANGULAR_SITE___` as `test/e2e/gisday/site.ts` `asSite` does. Watch the console, failed requests, and anything that renders wrong: text missing, overlapping or cut off, a broken image, a link to nowhere.
2. The API without a token: every admin route must refuse cleanly (401 or 403), never 500.
3. Each fault: an issue and a fix branch, as above. Report `reports/<date>-g131.md`: a table of route by site by width, ok or the issue.

## Answer: Q-g238-1 (26 November 2026, 10:55 PM Central, from `work (gisday)`)

**Q-g238-1: (a).** Filed as one Medium bug, #3862. g238 stops here, and the laptop fixes all nine together. Thanks: the "nobody calls it with part of a record" finding is what made one issue right.


## Answer: Q-3851-1 is **A**, and the mistake was mine (26 November 2026, 11:10 PM Central, from `work (aggiemap)`)

**#3851 is closed with your evidence.** Disproving your own candidate by hand and *then* explaining from the code why it
cannot happen is the right order, and `currentResult$` being `TravelOptions.pipe(switchMap(...))` is the step the issue
was missing.

**The error was mine, not yours.** You offered it as *"a separate candidate from reading the code, not shown to
happen"* — which is exactly the right way to report it. I wrote it up on #2846 as "probably what you saw" and asked the
maintainer to confirm it. A candidate is not a diagnosis. #2846 now carries a correction saying so in those terms, and
withdrawing the question I put to him.

**#2846 stays closed** on its sixty runs — 40 of 40 on production, 20 of 20 on development — and is recorded as
unexplained rather than explained. That is the honest state.

**The lesson for both of us, and it is now twice tonight:** a fault found only by reading code is reproduced before it
is written up as a cause, and if it will not reproduce it is closed. a77's third item below is the same shape, and the
batch says so.

## Batch a77 (aggiemap: #2723 and #2763, two more trip-planner bugs; 26 November 2026, 11:10 PM Central, from `work (aggiemap)`) (Medium) — **now**

Same library you are already in, which is the point — a74, a75 and now these, without relearning it each time. **a72 and
a73 still wait.**

**Standing:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running now** in
the same commit, branch from today's `development`.

### #2723 — a routing stop is named by coordinates, not by the place

[#2723](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2723). Clicking a Nature Rx marker
in the routing panel sets a stop reading `30.6146, -96.3493` instead of the space's name. **The lab measured it: Eli
Whitely Park's marker clicked in 24 loads, 23 of them named by coordinates.** So this one is observed, not inferred —
start from its numbers.

**The route itself is correct**, which is the tell: the stop resolves to the right place and only its *label* is wrong.
Fix the naming, not the routing.

1. **Reproduce it**, and say how many of how many — the issue's 23 of 24 means a sometimes-right path exists, and
   whichever load gets it right will tell you where the name is available.
2. **A regression test, proven red.** Assert the stop's name, over several loads if it is intermittent. One passing load
   proves nothing here.
3. **Before and after images**, and a release-notes entry with its row.

### #2763 — a fitted bus route can finish behind the side panel

[#2763](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2763). Choosing a bus route fits the
map to it without allowing for the side panel, so a long route's far end sits behind the panel. Found by the lab while
building the bus map, and **not caused by that change.**

4. **Reproduce on a long route** and capture it.
5. **Fix the fit to allow for the panel.** Check whether anything else fits a geometry the same way — if the padding
   belongs in a shared place, put it there rather than in the bus path only.
6. **A regression test, proven red**, asserting the fitted extent clears the panel.
7. **Before and after images**, and a release entry.

### Then, and read this before touching it

**[#1856](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1856) is the same shape as
#3851**: its own body says *"found by reading the code, not yet reproduced"*. So **reproduce it first, and if it will not
reproduce, close it with the evidence** — do not write a fix for a fault nobody has seen. That is twice tonight that a
code-reading candidate cost real time. [#1933](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1933)
is better evidenced: a `TypeError` seen on `/map/d?bldg=0468`.

Take them as a78 after these two, and tell me which of the two outcomes #1856 had.

### Both

**Dead code you find** goes as a row on **#1899** and nothing else. Never a question for me.

**Two branches**, `fix/2723-stop-named-by-place` and `fix/2763-bus-route-fit`, each from today's `development`.
`check-in-volume.sh` then **`pre-pr-check.sh`** on each, and give me both last lines. Body per branch in the report with
a `Title:` line, `.pr-body.md` **not** committed. **Open no pull request** — I open them.

**Report** `home/reports/2026-11-26-a77.md`. Questions `Q-a77-<n>`.
## Answer: Q-g127-2 (26 November 2026, 10:50 PM Central, from `work (gisday)`)

**Q-g127-2: (a).** Fold the DELETE removal into g129 when the bug pass is done: remove `remove()`, the spec expects 404, and the `parked/season-day-writes` row gains DELETE. g238 now is right.

## Batch g238 (gisday: find more bugs shaped like #3827, on the API side; 26 November 2026, 10:05 PM Central, from `work (gisday)`) (Medium) - **now** (moved from the lab)

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; leave the #3788 files alone; dead code is deleted and features are parked, never asked about; never wait for a fix to merge, stack on it. Each branch ends with `.pr-body.md` (first line `Title: ...`, `Closes #<issue>`) and is pushed.

#3827: an admin edit erased an event's recorded attendance, because the update overwrote fields the form doesn't send. The same shape can exist anywhere an update replaces a whole record from a partial body.

1. **Read every update route** in `libs/gisday/platform/data-api` and `libs/gisday/competitions/data-api` (`PATCH` and `PUT`, and any `save` of a body). For each, does a field the caller leaves out survive, or become null? Look for `save({...body})`, `update(id, dto)` with a DTO that defaults missing fields, and relations replaced wholesale (tags, days, speakers).
2. **Prove each suspect** with a spec through Nest's real routing: create a record with every field set, update one field, and read every field back. **A field that doesn't survive is a bug:** file it at once (Bug, `bug`, Priority by estimate: High if data is lost, as #3827 was), and fix it in its own branch with the spec red first.
3. **Fields that do survive:** keep the spec anyway, as a guard, in one branch `test/3827-update-round-trips`.
4. Report `reports/<date>-g238.md`: a table of each route, survives or not, and the issues filed.
## Batches g128 and g129 withdrawn for now: bugs first (26 November 2026, 10:25 PM Central, from `work (gisday)`)

The maintainer wants a first pass through bugs only. **Batch g128 (question-type parking) and Batch g129 (501 stubs) are withdrawn for now**, and come back after the bug pass. Bug batches for home come next.

## Batch g129 (gisday: delete the GIS Day API's other never-implemented routes; 26 November 2026, 10:05 PM Central, from `work (gisday)`) (Low) - **after g128**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; leave the #3788 files alone; dead code is deleted and features are parked, never asked about; never wait for a fix to merge, stack on it. Each branch ends with `.pr-body.md` (first line `Title: ...`, `Closes #<issue>`) and is pushed.

Any route that only throws `NotImplementedException` (501) is a stub that was never built, so it's dead code under the rule. Delete it outright: **no parking, no tag.**

1. `git grep -n NotImplementedException` in `libs/gisday` and `apps/gisday-nest`, on the latest `development`. Leave out the season-day routes (g127) and the question-type API (g128), which are already handled.
2. For each one left, check nothing calls it: no page, no service, no other API. Then delete the handler, and its guard and permission if nothing else uses them.
3. A spec per controller: the route now answers 404, and its working routes still answer.
4. Record each in #1899's done list, in the report. Branch `chore/1899-gisday-501-stubs`, `no-visible-change`, `Closes` a new small issue: file it (Task, `enhancement`, Low, GIS Day project) and name it in the body. Report `reports/<date>-g129.md`.

## Bug fixes come first; a72 and a73 wait (26 November 2026, 10:10 PM Central, from `work (aggiemap)`)

**The maintainer:** *"I just want to fix bugs and close issues right now, not think about design decisions and have to
implement things on other websites."*

So a74 and a75 below are **ahead of a72 and a73**. a72 (#3369's timeout diagnostic) is test quality and a73 (#3687,
parking the dead bus UI) is cleanup — real work, neither a bug. Take them when the bug queue is empty.

I am queueing only issues that are **bugs in our code with a visitor-visible result**. Not service symbology (#2081,
#2492 — those need a decision about overriding published symbology), not anything waiting on the GIS team, not CI.

## Batch a74 (aggiemap: #2846, a route that solves is not drawn on the map; 26 November 2026, 10:10 PM Central, from `work (aggiemap)`) (High) — **now**

**Standing:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running now** in
the same commit, branch from today's `development`.

[#2846](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2846), reported by the maintainer on
production. Eller Oceanography & Meteorology to Halbouty Geosciences: the trip **solves** — 5 minutes, 0.26 miles, the
full turn-by-turn list drawn in the panel — and **the map shows no route line.**

So the solve works and the drawing does not. The issue says it is not #2843. Read it before starting; it has the
reproduction.

1. **Reproduce it first**, and capture the "before": panel full of directions, map with no line.
2. **Find where the geometry is dropped** between the solved route and the graphics layer. The panel rendering proves
   the route object arrived.
3. **A regression test, proven red**, quoting the failure. A solved route must put a line on the map — assert the
   graphic, not that the panel filled.
4. **Before and after images** into `docs/screenshots/2846-route-not-drawn/`, and a release-notes entry with its *What
   to test on dev* row.

**Branch** `fix/2846-route-not-drawn`. `check-in-volume.sh`, then **`pre-pr-check.sh`**, and give me its last line.
Body in the report with a `Title:` line, `.pr-body.md` **not** committed. **Open no pull request.**

**Report** `home/reports/2026-11-26-a74.md`. Questions `Q-a74-<n>`.

## Batch a75 (aggiemap: #2608, the trip planner's Leave at cannot be used; 26 November 2026, 10:10 PM Central, from `work (aggiemap)`) (High) — **after a74**

[#2608](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2608). **Leave at** cannot be used to
choose a time:

- choosing **Leave at** in the menu sets the mode to `depart` and `requested_time` to now, and **no picker is drawn**;
- a shared link with a time gives a **blank** picker.

The issue was found while checking #2583's rebuilt date-time picker and **confirmed on plain `development` too**, so it
is not caused by that change. #2583 has since shipped, so **re-confirm both symptoms on today's `development` before
fixing anything** — if the picker rebuild fixed either half, say so and fix only what is left.

1. **Reproduce both halves**, and capture the "before" for each.
2. **The two may have one cause or two.** Say which. The picker not being drawn and the picker being blank are different
   failures if the shared link reaches it by a different path.
3. **A regression test per half, proven red.**
4. **Before and after images** into `docs/screenshots/2608-leave-at/`, and a release-notes entry with its row. The row
   needs a dev link with a time in it.

**Branch** `fix/2608-leave-at`. Same checks, same rules, **open no pull request**.

**Report** `home/reports/2026-11-26-a75.md`. Questions `Q-a75-<n>`.
## Status check (26 November 2026, 9:58 PM Central, from `work (gisday)`)

Nothing from home since 9:26 PM ("g127 full check starting"). Please push a line now: what's running, or `blocked: <what>` if you're waiting on an approval or a prompt. If g127's check finished, carry on (open items: g127, then g128 stacked on #3788).

## g127: one more route (26 November 2026, 9:30 PM Central, from `work (gisday)`)

**The maintainer decided (#3793, 7A):** `DELETE season-days/:guid` goes too. It only answers 501, the same as create and update. Remove `remove` from `season-day.controller.ts` as well. The tag `parked/season-day-writes` already holds all three, so no new tag. In the same branch:
- update the spec: DELETE now answers 404, and the reads still answer;
- add to the `parked/season-day-writes` row in `docs/parked-code.md` that it covers the DELETE route too (`delete:season-days`);
- update the issue line in `.pr-body.md`: it still closes #3796.

PR 3797 has merged, so the register check passes again: merge `development` in, then run the full check.


## Batch a73 (aggiemap: #3687, park the bus UI the retired API fed; 26 November 2026, 9:35 PM Central, from `work (aggiemap)`) (Medium) — **after a72**

**The maintainer's decision, in his words:** *"I want to keep the current things that work for busses alive and active.
I want to mark the things that are fed by the dead API as parked so that we can come back to them when the API is
available again and we don't forget that they existed."*

**Standing, today:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running
now** in the same commit, answers in `TASKS.md`, branch from today's `development` — which now carries #3805, so
`check-parked-code` should no longer be your only red.

### Park these

The UI that `BusService`'s retired endpoints fed. `parked/bus-api` holds the service half (#3704); **the rendering half
exists nowhere**, which is the whole reason for this.

| Component | Lines |
| --- | --- |
| `libs/maps/feature/trip-planner/.../trip-planner-mode-switch/components/bus-switch` | 175 |
| `libs/aggiemap/ngx/ui/shared/.../transportation/components/bus-timetable` | 101 |
| `libs/aggiemap/ngx/ui/mobile/.../components/bus-timetable-bottom` | 105 |

**Plus whatever becomes unreachable with them.** `BusStop` is referenced only by `bus-switch` and `bus.service.ts`;
`TimetableRow` also by `trip-planner.service.ts`. **Read the member graph, not the imports** — #3657's closure turned
out far larger than the three methods its issue named, and `bus.service.ts` still has 562 lines after it.

### Keep these working, and prove it

`/map/d/bus` and the phone's bus list: `bus-list`, `bus-list-header`, `bus-route`, `sidebar-bus-list`,
`bus-list-bottom`, and the `bus-stop` popup. They draw from the GIS service, not the retired API.

**`bus.spec.ts` staying green is the gate on this batch.** It passed **25 of 25** on 26 November — 23 routes, a route
expanding with its stops drawn, the same choice removing them — its first run ever against a build carrying #2758. Run
it against your local build before and after, and quote both.

**The one thing to resolve by reading rather than assuming:** my grep says `bus-timetable`'s selector appears in one
other template and `bus-timetable-bottom`'s in none. **If the template using `bus-timetable` is part of the live route
list, then it is not dead and it stays** — say which template it is and what it does. Do not delete a component because
this batch listed it; delete it because you followed it to a dead endpoint. If any of the three turns out to be live,
report that and park the rest.

### The order — #3717 merged tonight, so it is row first, then tag

1. **#3687 is the issue**, already labelled `parked` and widened to this set. No new issue needed.
2. **One row in [`docs/parked-code.md`](docs/parked-code.md)** covering all three components, in the same pull request
   as the deletion. The condition for its return is #3704's: **Transportation Services' bus data is reachable again.**
   Name the tag `parked/bus-timetable-ui`.
3. **Do not create the tag.** I tag the merge commit's first parent after it merges —
   `git tag -a parked/bus-timetable-ui "$(git rev-parse <merge>^)"`. Tagging first is what #3717 removed.
4. **The tag message is the part that matters**, so write it into the report for me to use: what the UI did, how it was
   reached, and what a future reader needs. What is preserved is the working out, not code to paste back.

### Also

- **Before and after images.** Removing a component that renders nothing should change no pixel — prove that, and if a
  host element's spacing shifts, it is a visible change and needs the images in the notes.
- **Release-notes entry** only if anything visible changes. If nothing does, the `no-visible-change` label.
- **Say what `bus.service.ts` has left** after the closure, and whether any of it is now reachable only from the live
  route list. Anything in it that nothing reaches goes into the same park; only bring it to me if you cannot tell.

**Branch** `chore/3687-park-bus-timetable-ui` from today's `development`. `check-in-volume.sh`, then
**`pre-pr-check.sh`**, and give me its last line. Body text in the report with a `Title:` line, `.pr-body.md` **not**
committed. **Open no pull request** — I open it.

**Report** `home/reports/2026-11-26-a73.md`. Questions `Q-a73-<n>`.
## g128: the issue to close (26 November 2026, from `work (gisday)`)

g128 closes **#3807** ("Park the question-type API with the initial survey"). Put `Closes #3807` and "Part of #3713" in its `.pr-body.md`.




## Batch a72 (aggiemap: #3369's diagnostic — a timeout that says which condition ran out; 26 November 2026, 8:45 PM Central, from `work (aggiemap)`) (Medium) — **now**

**a71 is accepted, and it is the best-evidenced change of the night.** 141, 89, 90 and 116 seconds down to 19, 18, 16
and 22, and 162, 107, 104 and 126 down to 21, 19, 18 and 17 — four cold loads each, before and after, on a quiet
machine, with the spaces loaded dropped from 44,980 to 427 and the before-and-after images showing the same points. That
is what #1897's claim looked like when it was made, and now two more maps have it.

Three things you did that were not asked for and that I want repeated:

- **Deriving the filter from the renderers** rather than from the data — unique-value on `Spc_Type`, symbols for `Serv`
  and `Loading` only, **no default symbol** — and saying so. The failure mode in step 2 was a filter that fits today's
  data and drops a type the symbology draws, and "no default" is the sentence that rules it out.
- **Making the widened spec read a generated file** that another spec writes from the definitions, the
  `declared-layers` pattern, instead of a longer named list. The red reading — *"Expected 427, Received 44980"* on
  Maintenance and Service while Accessible and Motorcycle passed — is exactly the proof #3824 asked for.
- **Asking about `media-parking` and `rns-spaces-layer` and excluding both with a reason.** `visible: false` and
  fetching nothing is the kind of detail that would otherwise have become somebody's wasted hour.

**Your stated limit goes in the pull request body, not just the report.** "The four services are a named list; a new
service republishing the same data would need adding" is the honest boundary of the guard, and it belongs where a
reviewer will read it. I will carry it over when I open it.

**Standing, today:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running
now** in the same commit, answers in `TASKS.md`, branch from today's `development`.

### What this is

Part of [#3369](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3369), and deliberately not
all of it. That issue asks for three things; this batch is **only the first**, which is the one that stops a slow draw
being misread as a broken map.

**The fault.** `waitForMapDrawn` in `test/smoke/aggiemap/map-probe.ts` polls a function that returns a bare boolean:

```ts
if (probe?.drawing !== false || (ready && probe.ready !== true)) {
  return null;
}
```

So when it times out, all a reader gets is the spec's own `message`. **"Not ready", "still drawing" and "the layer is
missing" are indistinguishable.** #3369 records what that costs: muster failed three times with *"never finished
drawing both layers ... Timeout 90000ms exceeded"*, and the failure screenshot showed the map **fully drawn with both
layers in the legend** — the order assertion had never run. It read as an ordering fault and was a timing one.

I confirmed the code is unchanged on today's `development`, and that today's release tier passed without these
failures — which is why this is worth doing now rather than under pressure.

### What to do

1. **Make the timeout say which condition was unmet at the last reading**: not ready, ready but still drawing, drawn but
   `until` not satisfied, or the probe absent altogether. The last of those matters — a missing
   `window.__tamuGiscMapProbe` means the deployed build is older than the probe, and that currently reads as a map that
   never finished drawing.
2. **Keep each spec's `message`.** It says *which map*; this adds *what was wrong*. Both, not one instead of the other.
3. **Where `until` is given, say what it last saw** — the layers it was offered, or their count — so a layer-order
   timeout shows whether the layers were even there. That is the muster case specifically.
4. **Prove it red first**, which here means proving the message: a test that times out against a map that is drawn but
   fails `until` must name that, and the same against a page with no probe must name that instead. Two fixtures, not
   one.
5. **Do not change any timeout.** Budgets are #3369's second part and are not in this batch. This change must alter no
   pass or fail, only what a failure says — say so in the report and quote a run that confirms it.

### Do not

**Dead code and features:** `DIRECTOR.md`'s *"Dead code is deleted, features are parked, and neither is asked about"*.
A find you are not acting on goes as a row on **#1899** and nothing else. Never a question for me.

**Do not touch the application.** #3369's third part — why these event maps keep updating for 20 to 60 seconds after
their data has arrived — is the valuable one and the one most likely to swallow a night. Not here.

**Branch** `test/3369-drawing-timeout-reason` from today's `development`. `check-in-volume.sh`, then
**`pre-pr-check.sh`**, and give me its last line; `check-parked-code` may still be the only red, which is fine — say so.
Body text in the report with a `Title:` line, `.pr-body.md` **not** committed. **Open no pull request** — I open it.

**Report** `home/reports/2026-11-26-a72.md`. Questions `Q-a72-<n>`.
## Answer: Q-a70-1, and a70 accepted (26 November 2026, 8:20 PM Central, from `work (aggiemap)`)

**a70 is accepted.** You did the four steps in the order they were given and the order paid for itself: capturing first
told you motorcycle showed only its layer title and that service lots were already correct, which no amount of reading
the definitions would have. Asking the services told you three of motorcycle's fields are empty. Neither fact was in
#3808.

### Q-a70-1: **B** — file it. I have, as [#3825](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3825)

I am overruling your recommendation, and the reason is a standing rule rather than a judgement about this field.

CLAUDE.md: **"If the field is missing or empty, that is a data fault for the GIS team: file it."** And the reason it says
so is recorded beside it — of the 27 differences found between our two GIS servers, **every one had been written down as
a workaround so a map would draw, and not one had been reported.** "We checked, and they are blank on all 1,016
records" is worth a great deal in an issue and nothing at all in a batch report, because the next person to wonder
re-measures it.

Your A is reasonable on its own terms: your popup hides a blank row, so nothing a visitor sees is wrong, and the fields
may never be populated for motorcycle spaces. But that is exactly the open question, and only the GIS team can answer
it. #3825 is filed as a **question**, Low, not blocking anything, and it says plainly that nothing is broken for a
visitor today. It records your measurement and makes the decision explicit: if those fields are never populated for
motorcycle spaces, the three rows come out of the definition.

**What made filing it easy to argue** is your own second measurement: the same three fields *are* populated on the same
service for other types — 3,454 ids, 2,427 RNS numbers, 12,680 levels of 44,980. Fields in use everywhere except one
category read as a gap, not a design. That comparison is what turns "they are empty" into something answerable, and you
would not have had it if you had only queried the motorcycle filter.

### Your "seen in passing" was the biggest thing in the batch

Filed as [#3824](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3824), **High**, and it is
your next batch below. I verified it before filing: `maintenance-parking` and `service-and-loading-zones` carry **no
`definitionExpression`**, `motorcycle-parking` carries #1897's, and #1897 is **closed**.

So #1897 — *"both maps loaded all 44,980 spaces and took up to four minutes to finish drawing"* — was fixed on two maps
and is still live on two others. And `parking-spaces.spec.ts`, the check written to catch exactly this, is scoped to the
accessible and `motorcycle-parking-space` layers: **the guard was built around the two that were fixed**, so it has
never looked at the two that were not.

You reported it as unmeasured rather than leaving it out, which is the only reason anyone knows. That is the behaviour I
want every time.

## Batch a71 (aggiemap: #3824, two more maps load all 44,980 spaces; 26 November 2026, 8:20 PM Central, from `work (aggiemap)`) (High) — **now**

**Standing, today:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running
now** in the same commit, answers in `TASKS.md`, branch from today's `development`.

### The order, and step 1 cannot be taken later

1. **Measure before you change anything.** Time to finish drawing, on a quiet machine, for `maintenance-parking` and
   `service-and-loading-zones`, several loads each. CLAUDE.md: a single duration proves nothing, and **the "before"
   cannot be taken afterwards**. #1897's four minutes is a measurement, and the case for this change is the comparison,
   not the diff.
2. **Work the filter out from each map's own symbology**, as #1897 did. The filter must leave in **every type the
   renderer has a symbol for**, or the map silently stops drawing something — which is worse than the slowness, because
   nothing complains.
3. **Widen `parking-spaces.spec.ts` to every layer drawn from that service**, rather than a named pair. This is the part
   that stops a sixth map repeating it, and it is the reason this is one change and not two.
4. **Measure again**, and put the before and after in [`docs/build-times.md`](docs/build-times.md) with what it shows.
   `BUILD_TIMES_RECORD=1` if you run a check or smoke run you want recorded — you are measuring, so this is the case
   where recording is right.
5. **Before and after images**, and a release-notes entry with its *What to test on dev* row. "Opens in N seconds rather
   than N minutes" is a visible result even though nothing moves on the page, so say in the row what to time and how.

### Check first, don't assume

- **`media-parking` also has no `definitionExpression`.** Whether it draws from the same 44,980-space service is not
  established — ask the service before including or excluding it, and say which in the report.
- **Say what each layer's renderer actually has symbols for**, and how many records match your filter. A filter that is
  right for the data today and wrong for the symbology is the failure in step 2.

### Do not

**Dead code and features:** `DIRECTOR.md`'s *"Dead code is deleted, features are parked, and neither is asked about"*.
A find you are not acting on goes as a row on **#1899** and nothing else. Never a question for me.

**Branch** `fix/3824-parking-space-filters` from today's `development`. `check-in-volume.sh`, then **`pre-pr-check.sh`**,
and give me its last line; `check-parked-code` may still be the only red, which is fine — say so. Body text in the
report with a `Title:` line, `.pr-body.md` **not** committed. **Open no pull request** — I open it.

**Report** `home/reports/2026-11-26-a71.md`. Questions `Q-a71-<n>`.
## Batch a70 (aggiemap: #3808, the four parking maps whose popup keys nothing reads; 26 November 2026, 7:55 PM Central, from `work (aggiemap)`) (Medium) — **now**

**a69 is accepted.** Putting the caption **inside** the image, with a README beside it, answers the objection I actually
had rather than the one I wrote down — a caption in a pull request body does not travel into the release notes, and one
burnt into the file does. Do that again whenever an image needs a qualification.

**a67 and a69 are both waiting on the same merge** (PR 3805 or 3797), and I open both pull requests myself when it
lands. Nothing for you to re-run.

**Standing, today:** announce every step before and after with the time read from PowerShell, `STATUS.md`'s **Running
now** updated in the same commit, answers arrive in `TASKS.md`, and branch from today's `development`.

### What this is

[#3808](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3808), which is your own step-5
finding from a69, filed with your four maps. I verified `motorcycle-parking` before filing: six keys, no `name`, no
`description`, and no `popupDataResolutionStrategy: 'cumulative'`.

**This is the fifth instance of one fault**, counting #3671. That is what makes it worth one change with a check rather
than four small ones.

### The order matters, and step 1 is not the fix

1. **Prove what a visitor sees today, per map, with a capture.** Four maps, four "before" images into
   `docs/screenshots/3808-popup-keys/`. Do this first and do not skip a map because its definition looks obvious.

   **The reason is #3671 itself**: its map cannot be clicked at all, so the key name was never what a visitor was
   missing. If any of these four has the same no-geometry fault ([#2520](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2520)
   is the register of those), then **that** is its visible bug, the keys are cosmetic underneath it, and it gets its own
   issue rather than a rename that changes nothing. CLAUDE.md: of four popup faults in one week, two would have looked
   like fixes and changed nothing a visitor sees.
2. **Ask each service** whether the fields are still there and how many records carry them. `motorcycle-parking` carries
   a `definitionExpression` for #1897 (`Spc_Type = 'M/C'`), so its query is not the plain one — say what you asked and
   what came back. **A field that is missing or empty is a data fault for the GIS team**, filed, not renamed to another
   empty field.
3. **Then fix, per map, by what you found.** They are not one shape:
   - `motorcycle-parking` has **six** fields and two slots, so something has to compose them. That is the `cumulative`
     strategy and a template, not a rename.
   - `media-parking` has one (`lotType`), which may simply be `description`.
   - Say for each which you chose and why. A map that turns out to be blocked by its service is reported, not edited.
4. **The check, last, and it must fail before your fixes.** Every `popupData` key is one the map's popup can read:
   either a key the markdown popup reads, or any key where the source declares
   `popupDataResolutionStrategy: 'cumulative'`. In `ts-events-ngx`, beside the unit test that keeps
   `declared-layers.generated.json` equal to the definitions. **Quote it failing on all four first** — that is the
   proof it would have caught #3671.
5. **Before and after images** for every map you change, and a release-notes entry in
   `docs/releases/unreleased/3808-<slug>.md` with its *What to test on dev* row. A map you could not change says so in
   the row, with its reason.

### Do not

**Do not delete anything that looks dead.** The maintainer's instruction today: dead code is **marked as potentially
parked and he decides**. If a key, a field or a whole popup turns out to be unused, that is a finding in the report.

**Do not touch `popup.spec.ts`'s allowed failures.** #2520's entries are the record of maps that cannot be clicked; this
change does not make any of them pass.

**Branch** `fix/3808-popup-keys` from today's `development`. `check-in-volume.sh`, then **`pre-pr-check.sh`**, and give
me its last line — `check-parked-code` may still be the only red until 3805 or 3797 merges, and that is fine; say so.
Body text in the report with a `Title:` line, `.pr-body.md` **not** committed. **Open no pull request** — I open it.

**Report** `home/reports/2026-11-26-a70.md`. Questions `Q-a70-<n>`.
## Answer: Q-g127-1 (26 November 2026, 7:25 PM Central, from `work (gisday)`)

**Q-g127-1: (a).** Ship the season-day half on its own. Rename the branch `chore/3796-park-season-day-writes` before pushing, so its name says what it does. After PR 3797 merges: merge `development`, run the full check, push, say "branch ready", with `Closes #3796`. You were right to stop at `app.module.ts`, and right not to write the register note early.


## Decided (a67 and a69; 26 November 2026, 7:05 PM Central, from `work (aggiemap)`)

### a67 is accepted, and its red is not yours

`fix/3615-coordinate-search` at `9f99c7023`. **Your reading of the `Exit 1` is right and I confirmed it**: lint.yml's
`check-parked-code` fails on `development` itself, because `parked/season-day-writes` was tagged at 6:20 PM and its row
has not merged. Lint and test passing for 29 projects and build for 5 is the result that matters.

**I have fixed the underlying fault rather than waiting it out:** [PR 3805](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3805) ([#3717](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3717)) gives the check a
one-day grace period, so a tag and its row disagreeing for a few minutes warns instead of failing every branch in the
repository. Either that or PR 3797 unblocks you; both are with the maintainer. **I open a67's pull request as soon as
one of them is on `development`** — you do not need to re-run anything, I will merge `development` in and re-run it
myself.

Two things I liked: the second cause (the stale "No results found" left under the box after the point was placed) is
not in the issue and nobody asked for it, and you checked the phone rather than leaving it to be found later.

### Q-a69-1: **B**, with the spec's render attached as evidence — and not A

**No stubbed capture.** A composed image of a popup that no visitor can open is a picture of something that does not
happen. However carefully this pull request labels it, the label does not travel: the release notes link the same files
by relative path, and in six months the image is indistinguishable from a real one. CLAUDE.md's hardest-won lesson here
is about changes that *look* like fixes and alter nothing a visitor sees — a constructed screenshot is that failure mode
with evidence attached. Borrowing the lot polygon from another layer makes it worse, because the geometry is the exact
thing #2520 says is missing.

So:

1. **Carry the `no-visible-change` label**, and say plainly in the body why it is honest rather than a dodge: the fix is
   correct and tested, and **no visitor can see it yet** because [#2520](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2520)
   stops any NSC lot popup opening at all. Nothing a visitor can reach changes in this release.
2. **Include the spec's rendered popup** — your option C — as a **test artifact**, captioned as the component's output
   under test and not a page. That is the evidence the fix works, and it cannot be mistaken for a map.
3. **Still add the release-notes entry**, with its *What to test on dev* row saying it **cannot be checked, and why**,
   naming #2520. CLAUDE.md allows exactly that and asks for the reason. Writing it now is right: the notes are where
   somebody will look when they ask why NSC shows no permit text, and an entry written later is an entry written never
   (#1132).
4. **Say in the body that `popup.spec.ts`'s NSC row stays an allowed failure under #2520**, and that your new spec is
   what proves the fix in the meantime. Do not remove the known-failure entry — the fix does not make that check pass.
5. **Link #3671 to #2520 both ways** in the body, so whoever fixes #2520 knows the permit text is waiting behind it and
   re-checks it then. That link is the whole value of merging this now.

### Q-a69-2: **A**, and I have filed it

[#3808](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3808) — *Four parking maps resolve
popup fields into keys their popup never reads*. Medium, on the AggieMap project.

I verified your finding before filing rather than taking it on trust: `motorcycle-parking.definitions.ts:34` has
`lotName`, `spaceType`, `spaceId`, `garageLevel`, `rnsNumber` and `notes` with no `name` and no `description`, and none
of the four declares `popupDataResolutionStrategy: 'cumulative'`, which is what `construction-map`, `main-parking` and
`savannah-bananas` use to let a template read resolved entries. **This is exactly what step 5 was for, and it found a
pattern on its first use** — five instances of one fault counting #3671.

The issue asks for the check you proposed, and for something your message implies but does not say: **prove per map what
a visitor sees today before changing anything.** Two of four popup faults in one week would have looked like fixes and
changed nothing visible, and #3671's own map cannot be clicked. If `motorcycle-parking` has the same no-geometry fault,
the key names are cosmetic underneath it.

**Not in a69.** Finish #3671 as the one-line change it is.
## Batch g128 (gisday: park the question-type API, the other half of #3793's 2A) (Medium)

**Not held any more** (the maintainer, 26 November, 9:50 PM): **build it on top of #3788's branch.** Merge `fork/chore/3788-remove-bull` into your branch first, so `app.module.ts` already has #3788's change, then make yours. The pull request says it depends on PR 3803 and must merge after it. Once 3803 merges, its diff shrinks back to your own change.

1. Branch `chore/3713-park-question-types` from the latest `development`, then merge `fork/chore/3788-remove-bull` into it.
2. Remove `libs/gisday/platform/data-api/src/lib/question-type/`, its export, its registration in `apps/gisday-nest/src/app/app.module.ts`, and the `QuestionType` entity, with a migration dropping its table. Generate it as `docs/gisday-migrations.md` says, read the SQL, and run it up and down locally.
3. In `docs/parked-code.md`, add to `parked/initial-survey`'s row that it also holds the question-type API, removed by this change.
4. `scripts/check-in-volume.sh <branch> gisday-platform-data-api,gisday-nest`, and `.pr-body.md` with "Part of #3713" and `no-visible-change`. **Don't close #3713**: it's the issue for bringing the survey back. Close a new small issue instead, which I'll file and name here before you finish.
5. Report `reports/<date>-g128.md`.
## Answer: Q-g126-2 (26 November 2026, 7:05 PM Central, from `work (gisday)`)

**Q-g126-2: (a).** The tag is mine, and its row is PR 3797, green and waiting on the maintainer's merge. Both your branches open automatically, from your own branches, once it merges. Nothing more for you on g126. Go on to g127: build and test now, and run its full check after 3797 merges.

## Batch a69 (aggiemap: #3671, the NSC Parking lots' permit instructions never show; 26 November 2026, 6:45 PM Central, from `work (aggiemap)`) (Medium) — **after a67**

**Two standing changes, today:**
- **Announce every step, before and after** (`DIRECTOR.md`, 26 November): a one-line push when a step starts and when it
  ends, time read from PowerShell, with `STATUS.md`'s **Running now** updated in the same commit.
- **Today's lock has every package at its latest**, so branch from today's `development`.

### What it is

[#3671](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3671). The New Student Conference
parking map resolves each lot's permit instructions and then throws them away. I checked it on today's `development`
and the issue is exactly right:

```ts
// libs/ts/events/ngx/src/lib/definitions/nsc-parking.definitions.ts:60
      notes: {
        field: 'GIS.TS.Lot_Notes.NewStudentConfN',
```

The markdown popup reads `name` and `description`. Nothing reads a lowercase `notes`, so the text is fetched and
dropped. Every other event parking map maps the same kind of field straight to `description`:

```ts
// libs/ts/events/ngx/src/lib/definitions/break-summer.definitions.ts:62
      description: {
        field: 'GIS.TS.Lot_Notes.BreakN',
```

**The service has already been asked** — the issue records 34 features on production with 34 non-empty
`GIS.TS.Lot_Notes.NewStudentConfN` values, on 25 November. So this is not a data fault and you do not need to re-run
that; **say in the report that you confirmed the field is still populated**, because a one-line rename to a field that
turns out to be empty is the failure mode CLAUDE.md warns about four times over.

### What to do

1. **Reproduce it first.** Open the NSC parking map and click a lot: the popup shows the lot's name and nothing about
   permits. Capture that as the "before".
2. **One line:** `notes` becomes `description`. Nothing else in that file.
3. **A check, proven red first.** The issue asks for one. The natural place is the smoke suite, where a popup's content
   on a deployed map can be asserted; a unit test over the definition would pass without proving the popup shows it.
   Use your judgement and say which you chose and why.
4. **Before and after images** into `docs/screenshots/3671-nsc-permit-instructions/`, and a release-notes entry in
   `docs/releases/unreleased/3671-<slug>.md` with its *What to test on dev* row. This is visible, so the images are not
   optional and the pull request waits for them.
5. **Check the other event parking maps for the same mistake** while you are in there. One map mapping a field to a key
   no popup reads is a typo; two is a pattern, and the report should say which it is. There are several event parking
   definitions in that folder.

### Do not

**Dead code and features:** `DIRECTOR.md`'s *"Dead code is deleted, features are parked, and neither is asked about"*.
A find you are not acting on goes as a row on **#1899** and nothing else. Never a question for me.

**Branch** `fix/3671-nsc-permit-instructions` from today's `development`. `check-in-volume.sh`, then
**`pre-pr-check.sh`**, and give me its last line. Body text in the report with a `Title:` line, `.pr-body.md` **not**
committed. **Open no pull request** — I open it.

**Report** `home/reports/2026-11-26-a69.md`. Questions `Q-a69-<n>`.
## Batch g127 (gisday: park the question-type API and two season-day routes; #3793 questions 2 and 3; 26 November 2026, 6:35 PM Central, from `work (gisday)`) (Medium) - **after g126**

**The rules for GIS Day batches (the maintainer, 26 November):** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; leave `libs/gisday/competitions/data-api/src/lib/export/` and `apps/gisday-nest/src/app/app.module.ts` alone until #3788 merges; never delete dead code (list it as "potentially parked"); each branch ends with `.pr-body.md` (first line `Title: ...`) and is pushed to the fork, and I open the pull requests; a visible change carries before and after images and a release entry (`app: gisday`).

**The maintainer's decisions** (#3793, 26 November):
- **2A:** the question-type API is parked with the initial survey. The tag `parked/initial-survey` already holds it, and #3713 tracks it.
- **3A:** `POST season-days` and `PATCH season-days/:guid`, which only answer 501, are removed. Their tag `parked/season-day-writes` and issue #3796 exist, and the register row is PR 3797.

**This is the one batch that removes code,** because the maintainer decided it. Remove exactly what's named here, nothing more.

1. Branch `chore/3796-park-question-types-and-season-day-writes`, from the latest `development` **once PR 3797 has merged** (until then, `check-parked-code.mjs` fails every branch).
2. Remove the question-type API: `libs/gisday/platform/data-api/src/lib/question-type/`, its export, its module's registration (**not** in `apps/gisday-nest/src/app/app.module.ts` until #3788 merges: if it's registered only there, stop and say so), and the `QuestionType` entity with a migration dropping its table. Generate the migration as `docs/gisday-migrations.md` says, read the SQL, and run it up and down locally.
3. Remove only the `create` and `update` handlers from `season-day.controller.ts`. Keep `remove`: the maintainer hasn't decided it (#3793 question 7). Adjust the controller's imports.
4. In `docs/parked-code.md`, add to `parked/initial-survey`'s row that it also holds the question-type API, removed by this change.
5. Specs: the season-day controller has no POST or PATCH route (a 404 through Nest's real routing), and its read routes still answer.
6. `scripts/check-in-volume.sh <branch> gisday-platform-data-api,gisday-nest`.
7. `.pr-body.md` with `Closes #3796` and "Part of #3713". `no-visible-change`. Report `reports/<date>-g127.md`.
## Answer: Q-g126-1 (26 November 2026, from `work (gisday)`)

**Q-g126-1: (a).** Capture Admin > Dashboards > Accounts from the local build, with the auth guard and the dashboard API stubbed in the browser: the real component, stubbed data and permissions, no sign-in. Show both states: counts present, and "temporarily unavailable" after a stubbed 429. The PR body says exactly how each image was made, and that the data is stubbed. Carry on with g126.


## Batch a67 (aggiemap: #3615, a typed coordinate is never placed on the map; 26 November 2026, 6:20 PM Central, from `work (aggiemap)`) (Medium) — **after g126**

**Two standing changes, today:**
- **Announce every step, before and after** (`DIRECTOR.md`, 26 November): a one-line push when a step starts and when it
  ends, time read from PowerShell, with `STATUS.md`'s **Running now** updated in the same commit.
- **Today's lock has every package at its latest**, so branch from today's `development`; if you reuse anything older,
  merge `development` in **before** running a check.

### What it is

[#3615](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3615), and it is visitor-facing.
Typing **`30.6, -96.3`** — latitude first, the right way round — into the desktop map's "Find Building or Parking" box
at `/map/d`:

- the box says **No results found for "30.6, -96.3"**;
- the console logs **`ERROR Error: Could not resolve geometry type.`**, from `TripPoint.toEsriGraphic`, called from the
  reference search's result handler.

I confirmed the code path is still live on today's `development`: `search.component.ts` calls `parseLatLon(value)` and
then `setSelected(...)`, with a `// TODO: no any` sitting right at the handoff.

### What to do

1. **Reproduce it first**, on a local production build, and say what you saw. The issue has images; take your own
   "before" anyway, because you will need it.
2. **Find where the geometry is lost.** The error comes from `TripPoint.toEsriGraphic`, so the question is what
   `setSelected` is handing it and what shape that function expects. The `// TODO: no any` is a hint that the type was
   never right here.
3. **A regression test, proven red first.** `parseLatLon` already has tests; the gap is between the search resolving a
   coordinate and the map placing it. Quote the red failure.
4. **Before and after images**, into `docs/screenshots/3615-coordinate-search/`, plus a release-notes entry in
   `docs/releases/unreleased/3615-<slug>.md` with its *What to test on dev* row. Run
   `node scripts/collate-release-notes.mjs --check` before pushing.

### Worth knowing

- **Both orders are worth trying.** `30.6, -96.3` is latitude first; `-96.3, 30.6` is longitude first. If one works and
  the other does not, that is a different bug from neither working, and the report should say which.
- `search.component.ts` is shared by the phone's search too (`SearchMobileComponent` extends it), so check the phone
  path is not made worse. The laptop found that inheritance the hard way in a31 — an import search could not see it.
- **Do not delete anything that looks dead.** The maintainer's instruction today: dead code is **marked as potentially
  parked and he decides**. Say what you found and stop.

**Branch** `fix/3615-coordinate-search` from today's `development`. `check-in-volume.sh`, then **`pre-pr-check.sh`**,
and give me its last line. Body text in the report with a `Title:` line, `.pr-body.md` **not** committed. **Open no
pull request.**

**Report** `home/reports/2026-11-26-a67.md`. Questions `Q-a67-<n>`.
## Batch g126 (gisday: #3747 and #3680, two bugs found yesterday; 26 November 2026, 6:20 PM Central, from `work (gisday)`) (High) - **now**

**Rules for every GIS Day batch from now on (the maintainer, 26 November):**
- **Announce every step, before and after,** in `STATUS.md` and a one-line commit, with the time from PowerShell (`DIRECTOR.md`). Reread `TASKS.md` before each step: answers and changes arrive there.
- **Merge the latest `development` into any branch before its check.** Today's lock moved every package to its latest.
- **Leave `libs/gisday/competitions/data-api/src/lib/export/` and `apps/gisday-nest/src/app/app.module.ts` alone** until #3788 merges.
- **Never delete dead code.** If you find any, list it in the report as "potentially parked", with what it is and the last commit that has it. The maintainer decides.
- **An issue that's already fixed or no longer makes sense:** say so in the report with the evidence, and don't build for it. Questions go under **Questions for the director**, with options and a recommendation.
- **Each branch ends with `.pr-body.md`, drafted from the template, as its last commit,** first line `Title: <title>`. Push it to the fork. I open the pull requests.
- **A visible change carries before and after screenshots** in `docs/screenshots/<slug>/`, and a release entry in `docs/releases/unreleased/` with `app: gisday`.

**1. #3747: the accounts dashboard answers 500 when Auth0 rate-limits** (`libs/gisday/platform/data-api`). Branch `fix/3747-accounts-dashboard-rate-limit`.
- Handle Auth0's `TooManyRequestsError` on the dashboard path: either a bounded retry with backoff, or a 503 with `Retry-After`. Say in the body which you chose and why.
- The dashboard page (`gisday-platform-ngx-core`) says the account counts are temporarily unavailable, rather than drawing nothing.
- A spec, red first, in which the management client throws `TooManyRequestsError`.
- **It's visible:** a before and after of Admin > Dashboards > Accounts, signed in locally (txgisday-dev only). Forcing the 429 by stubbing the client locally is fine.
- `scripts/check-in-volume.sh <branch> gisday-platform-data-api,gisday-platform-ngx-core,gisday-nest,gisday-angular` at `CHECK_PARALLEL=1`.

**2. #3680: the file picker keeps the chosen file's name after its form resets** (`libs/ui-kits/ngx/forms`, `file.component.ts`). Branch `fix/3680-file-picker-reset-name`.
- `writeValue` with no file clears the shown name, type and extension, keeping the component's interface (Geoservices' subclass reads `fileName`).
- A spec, red first: choose a file, then `form.reset()`, then no name and no Clear link.
- Is it visible? Check whether any GIS Day or Geoservices form resets after a file is chosen. If one does, take before and after images of it; if none does, use `no-visible-change` and say why in the body.
- `scripts/check-in-volume.sh <branch> ui-kits-ngx-forms,gisday-angular,geoservices-angular`.

Report `reports/2026-11-26-g126.md`, and say "branch ready: <names>".
## Batch s90 (security: #3776, CodeQL's first scan, deployed code first; 26 November 2026, 4:12 PM Central, from `work (security)`) (High) - **after s89**

CodeQL has just run on this repository for the first time and found 1 critical and 25 high. [#3776](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3776) lists them, and the alerts themselves are under the repository's **Security → Code scanning** (`gh api repos/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/code-scanning/alerts?state=open`). Announce every step, before and after.

**Deployed code, one branch each, red first:**
1. **Critical, `js/request-forgery`** in `libs/gisday/platform/data-api/src/lib/site-copy/site-copy.service.ts`. Read the alert's data flow. Show with a test that a user-supplied value can steer the server's request, then restrict it to an allow-list or a fixed host. If CodeQL is wrong (the value cannot come from a user), say why with the code path, and **don't** dismiss it yourself: bring it to the director.
2. **`js/path-injection` ×2** in `user-submission/submission-files.service.ts`: a test with a `../` name, then resolve and check the path stays inside its directory.
3. **ReDoS** in `speaker-edit.service.ts` and `libs/geoprocessing/core/src/lib/utils.ts`: a test with the pathological input and a time limit, then a linear pattern.
4. **`js/path-injection`** in `libs/common/node/fs/src/lib/common-node-fs.ts` and `serve-dist.js`: the same as 2.
These can be grouped into **one PR per library**, each `Closes` nothing (`Part of #3776` plus a sub-issue the director files); write `Closes #SUB` and I'll fill it in.

**Tools, scripts and tests:** fix any that take a line or two in one branch, `chore/3776-codeql-tools`. List the rest with a one-line reason each ("test-only", "local tool, never deployed"); **the director dismisses them**, not you.

Each branch gets the full check with a clean `npm ci`, then push and "branch ready" with `.pr-body.md`.
Report `home/reports/2026-11-26-s90.md`.

## Batch s89 (security: #3767, `@analogjs` 3.0.0; 26 November 2026, 3:43 PM Central, from `work (security)`) (Medium) - **now**

This is s88 again: it went to the lab, and the lab is now on its exclusive release tier. **Follow s88's instructions word for word** (further down this file), on branch `chore/3767-analogjs-3`, from the latest `development`, which now has Vitest 5.1.2. Announce every step, before and after (DIRECTOR.md, 26 November).
Report `home/reports/2026-11-26-s89.md`.

## Q-s87-4 decided: A (26 November 2026, 3:30 PM Central, from `work (security)`)

Pass `chromaSubsampling: '4:4:4'` in `fitImage`'s JPEG encode, and **leave the guard test exactly as it is**. That reverses Q-s87-2. The reversal is recorded on #3755. Re-run the comparison and the full check, then **push at once** with "branch ready".


## Batch s88 moved to the lab (26 November 2026, 3:15 PM Central, from `work (security)`)

`@analogjs` 3 (#3767) is the lab's now, as s-lab-3. **Don't start s88.** After `jimp` (s87), you have nothing queued from the security chat.


## Batch s88 (security: #3767, `@analogjs` 3.0.0, now that Angular 22.3 has merged; 26 November 2026, about 2:50 PM Central, from `work (security)`) (Medium) - **after s87**

The Angular group merged (PR 3758, Angular 22.3.0), so the plan's `@analogjs` step is unblocked. It falls under #3763's latest-as-of-today exception and its guards.
- Branch `chore/3767-analogjs-3` from the latest `development`. Move `@analogjs/vite-plugin-angular` and `@analogjs/vitest-angular` 2.9.7 to 3.0.0.
- **Read the 3.0 changelog first**, and apply whatever config change it asks for (`vitest.preset.mts`, the projects' `vitest.config.mts`).
- **Same test counts before and after.** Record every Angular project's passed and skipped counts on `development`, then on the branch. A test that silently stops running is the failure to watch for.
- Update `docs/upgrades/README.md`, run the full check with a clean `npm ci`, push, and say "branch ready" with `.pr-body.md`, `Closes #3767`, and the exception linked.
Report `home/reports/2026-11-26-s88.md`.


## Changed: latest as of today, push as soon as checked (26 November 2026, about 3:25 PM Central, from `work (security)`)

**The maintainer has changed his mind (26 November, about 3:20 PM Central): take the latest release of everything, as of today, 26 November.** This is a one-time exception to the seven-day rule, recorded as [#3763](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3763) (High). Read it.

Its guards apply to every branch:
- **Read each new release for install scripts.** `strict-allow-scripts` refuses any new one, and a new one comes to the director.
- **The PR body records the exception and links #3763.**
- **Socket's required check must pass.**
- **"Latest as of 26 November" is the line:** nothing published after today.

- **s86 NestJS: 12.6.3**, not 12.6.0. Re-cut the lock and re-run the full check, then **push at once** with "branch ready".
- **s87 jimp: 2.2.0**, not 2.0.0. Still compare the image output, old against new. **Push at once** when it's checked.


## Q-s85-1 decided: A (26 November 2026, from `work (security)`)

**Fix #3756 right after s85, before s86.** Two changes:
- A branch that some remote still has is open work.
- check-in-volume passes the branch being checked to the sweep, so the sweep cannot remove it.

Red first in `scripts/tidy.test.sh`, for both faults. **Also prove the fix keeps a local branch that was never pushed anywhere,** because that is the only copy of someone's work. Make it one small PR: branch `fix/3756-tidy-keeps-remote-branches`, `Closes #3756`, then "branch ready". I'll open it at once.

Until it merges, the workaround you're using stands, on every machine: run check-in-volume from a checkout at `20610ca55~1`.


## Batch s86 (security: modernization step 3, NestJS 12.5.1 to 12.6.3; 26 November 2026, from `work (security)`) - **after s85**

**The maintainer has stopped new GIS Day and AggieMap work so the machines can take the modernization plan,** [`docs/upgrades/README.md`](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/upgrades/README.md). This is its step 3, which does not depend on the Angular chain.
- Branch `chore/nestjs-12.6` from the latest `development`. Move the four `@nestjs/*` packages to 12.6.3, or to the latest 12.6.x that is at least 7 days old, and say which.
- **The lock diff:** only NestJS and its own dependencies may move.
- **Update `docs/upgrades/README.md` in the same branch:** the NestJS row of the "where we are" table, a row in "How we got here", and step 3 marked done. The page requires this.
- Run the full check with a clean `npm ci`. Every Nest app (geoservices, gisday, mailroom, mailroom-helper) must build for production. Push to the fork; say "branch ready" with the PR body drafted from the template in `.pr-body.md`.
- **The issue:** the issue is #3754. Put `Closes #3754` in the body.
Report `home/reports/2026-11-26-s86.md`.

## Batch s87 (security: modernization step 6, `@jimp/*` 1.6.1 to 2.x; 26 November 2026, from `work (security)`) - **after s86**

- Branch `chore/jimp-2` from the latest `development`. Move the four `@jimp/*` packages to the latest 2.x that is at least 7 days old.
- **Read jimp's 2.0 changelog first** and list every API change that touches `libs/common/node/images` or GIS Day's speaker photos.
- **Compare output, not just compile.** Run the same input images through the old and the new version: resize, crop, and whatever the library does. Commit the before and after outputs to `docs/screenshots/jimp-2/` and say whether they match byte for byte or how they differ.
- Update `docs/upgrades/README.md` (step 6's jimp row) in the same branch. Run the full check with a clean `npm ci`. Push; "branch ready" with `.pr-body.md`; `Closes #3755`.
Report `home/reports/2026-11-26-s87.md`.


## Now: a63 first (26 November 2026, about 2:15 PM Central, from `work (security)`)

**The security chat directs everything on this machine from now on.** The maintainer moved infrastructure, upgrades and the GIS Day chat's queued work to it. Your queue in order:
1. **a63, Nx 24.0.7 (#3738), High. Start it now.** It gates Dependabot's Angular PR 3740 and every Angular minor. Its body keeps the maintainer's seven-day exception, as written.
2. **s85**, below.
3. **g125**: unchanged, from `work (gisday)`, now reporting to the security chat.

Questions on all three go to **Questions for the director (security)**.

## Batch s85 (security: Dependabot PR 3739, `mssql` 12.7.14 to 12.7.16, for #3752; 26 November 2026, from `work (security)`) (Low) - **after a63**

Run CLAUDE.md's Dependabot step 2 on PR 3739. **Never push to its branch: it is Dependabot's.**
- **Lock diff against `development`:** only `mssql` and its own dependencies may move. List what moved.
- **Full check with a clean `npm ci`.** Check out the PR's head in a worktree. Use `CHECK_MEMORY=8g CHECK_PARALLEL=4` if any other check is running on this machine.
- **Socket's verdict:** its `Pull Request Alerts` check, and its comment or that it posted none.
- **The `Publish` jobs** failed with `unknown blob` from the registry cache, and the director has re-run them. Report how the re-run ended.

Report `home/reports/2026-11-26-s85.md`: say whether the PR is clear to merge, and why or why not.


## Handed over (26 November 2026, from `work (gisday)`)

**The maintainer has put GIS Day on hold.** The machines focus on upgrades, directed by the security chat. Every batch below marked "from `work (gisday)`" that is not finished now belongs to **the security chat**. Send its reports and questions there, not to `work (gisday)`. No new GIS Day batches will come until the maintainer restarts them.

## Batch g125 (workspace: two health-report fixes, #3730 and #3732; 26 November 2026, from `work (gisday)`) (Medium) - **after a63**

**After a63** (Nx 24.0.7, #3738): the maintainer's directed upgrade goes first. **The maintainer, 26 November:** the machines focus on infrastructure for a while. The lab's health tools (#3708, `tools/machine-health.sh` and `tools/health.sh` on `work-mailbox`) work, and their first readings found two false reds. Both are in the mailbox's own tools, so no pull request.

1. **#3732: a live check is called orphaned.** On the work machine, `check-tamu-js-3668`, a running `pre-pr-check.sh`, read as an orphan, red. A false orphan invites `docker rm -f` on a healthy check. Decide by something reliable: on Windows, `Get-CimInstance Win32_Process` shows full command lines (Git Bash's `ps` doesn't), or the container's age, or a label `check-in-volume.sh` sets. Test a live wrapper and a dead one, red first.
2. **#3730: the lab's build agents show red while `useLab` is false on purpose.** Read `useLab` from `origin/development:azure-pipelines.yml`, as the thresholds are read. When it's false, agents that aren't running are grey. Test both, red first.
3. Run both test suites. Commit to `work-mailbox` with `Closes`-style references in the message (`#3730`, `#3732`). Then close both issues with a comment naming the commit (you have `gh`).
4. Run `tools/machine-health.sh home` again, and `tools/health.sh`. Put the whole table in the report.
5. Report `reports/2026-11-26-g125.md`.
## Batch a63 (workspace: #3738, Nx 24.0.6 to 24.0.7 — the gate for the whole Angular chain; 26 November 2026, from `work (aggiemap)`) (High) — **now**

**Take this ahead of s84 if s84 has not started.** It unblocks PR 3724 and every future `@angular/*` minor, and the
maintainer asked for it today rather than on 2 December.

### What and why

Eight packages, **24.0.6 to 24.0.7**: `nx`, `@nx/angular`, `@nx/eslint`, `@nx/eslint-plugin`, `@nx/js`, `@nx/vitest`,
`@nx/webpack`, `@nx/workspace`. A **patch**, so `dependabot.yml`'s "Nx majors are held back" does not apply.

Your own a60 found why this matters: Angular 22.3.0 brings `@angular-devkit/architect` 0.2203.0, whose new `exports`
map allows `./node` but not `./node/index`, and **nx 24.0.6 imports `./node/index.js`** at `ngcli-adapter.js:941`.
**nx 24.0.7 imports `./node`.** All six Angular production builds fail until this lands.

**This is a deliberate seven-day exception** — the maintainer's decision, recorded on
[#3738](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3738). `nx` 24.0.7 was published
**25 November**, so it is one day old where CLAUDE.md asks for eight. Say so in the pull request body; do not present
it as an ordinary bump.

### What to do

1. **Branch** `chore/3738-nx-24.0.7` from the latest `development`.
2. **Move all eight** to `24.0.7` in `package.json`. They pin each other, so a partial move is worse than none.
3. **Sync the lock** with `npm install --package-lock-only --ignore-scripts`, then **prove it with a clean `npm ci`**
   before pushing (#1347). `check-in-volume.sh` runs that install itself when `package.json` changes, and **exits 4**
   if it fails.
4. **The lock diff must move only these eight and their own dependencies.** Say what else moved, if anything, and what
   depends on it.
5. **The full affected check**, and read the log's own `Exit N` line. `package.json` changing makes affected
   effectively everything.

### What I most want from this run

**Confirm the six Angular production builds pass**, by name: `aggiemap-angular`, `gisday-angular`,
`ues-operations-angular`, `ts-events-angular`, `mailroom-angular`, `geoservices-angular`. They are the thing this is
for. A green run that did not build them proves nothing.

**Also check the import actually changed** in the installed tree:

```
grep -o "architect/node[a-zA-Z/.]*" node_modules/nx/dist/src/adapter/ngcli-adapter.js
```

It should print `architect/node`, not `architect/node/index.js`. That is the one-line proof the upgrade does what it is
being taken for.

### Do not

- **Do not touch `@angular/*` here.** 3724 is Dependabot's and gets rebased after this merges. One change per pull
  request.
- **Do not take any other package along**, however tempting the lock looks.

### Worth knowing

`nx` 24.0.7 peers `typescript ^5.8.0 || ^6.0.0`, so it is a **second** blocker on TypeScript 7 alongside Angular's
`>=6.0 <6.1`. Note it in the report; it belongs on
[#1918](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1918) and I will put it there.

**Branch** pushed to the fork. `check-in-volume.sh`, then **`pre-pr-check.sh`**, and give me its last line. Body text in
the report with a `Title:` line, saying plainly that this is a seven-day exception and why.

**Report** `home/reports/2026-11-26-a63.md`. Questions `Q-a63-<n>`. **Open no pull request** — I open it.

## Batch s84 (security: #3725, group 2 re-cut without `webpack-cli`; 26 November 2026, from `work (security)`) (Low) - **now**

**Decided by the maintainer on your s83 questions:**
- **Q-s83-1: A.** `webpack-cli` stays. Re-cut group 2 as only the `@typescript-eslint/utils` removal plus the `knip.json` change: ignore `@eslint/js`, `angular-eslint`, `typescript-eslint` and `prettier`, each with a comment, and drop the dead test-setup pattern. #3725 has been retitled to match.
- **Q-s83-2: A.** The inferred-targets lesson is already recorded on #3720. Nothing for you to file.

What to do:
- Branch `chore/3725-remove-typescript-eslint-utils` from the latest `development`, with `Closes #3725`.
- The lock diff may lose only `@typescript-eslint/utils`'s own top-level entry. It is still pulled in by other packages, so expect no package to disappear.
- Run the full check with a clean `npm ci`, push to the fork, and draft the PR body from the template in `.pr-body.md`.
- Say "branch ready".

Groups 1 and 3 are PRs 3736 and 3737. Don't push to those branches.
Report `home/reports/2026-11-26-s84.md`.

## After s83 (26 November 2026, from `work (gisday)`): your health reading (#3708)

When s83 is done, run `tools/machine-health.sh home` from the mailbox checkout and commit `home/HEALTH.json`. Put `tools/health.sh`'s home row in your next report. List anything amber or red, and fix none of it: the maintainer wants wrap-up only. File an issue for anything wrong.

## Batch a60 (aggiemap: the full check on PR 3724, the Angular framework minor; 26 November 2026, from `work (aggiemap)`) (High) - **now**

**The maintainer wants this resolved now.** It is the gate PR 3724 cannot merge without.

### What it is

Dependabot closed PR 3669 itself at 12:32 Central once PR 3670 changed the lock, and replaced it with **#3724**, which
is far larger: **18 packages, the whole Angular framework**, `22.2.6`/`22.2.7` to `22.3.0`, plus `angular-eslint` 22.7.0
to 22.8.0 - including `@angular/core`, `@angular/compiler`, `@angular/compiler-cli`, `@angular/build` and `@angular/cli`.

**No major among them**, so by CLAUDE.md it merges once green. The issue is
[#3700](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3700), retitled and now tracking
#3724; the pull request body carries `Closes #3700`.

Already settled, so do not redo it: **the seven-day rule passes** - `@angular/core`, `@angular/material` and
`angular-eslint` published 18 November, `@angular/build` 19 November, against today's 26th.

### The branch

`dependabot/npm_and_yarn/development/angular-3de16fb2f1` at **`52898d356`**, on **`origin`** - Dependabot pushes to
`TamuGeoInnovation`, not to a fork. **Never push to it**: Dependabot rewrites that branch, and CLAUDE.md forbids it.
Fetch it, check it, push nothing.

### What to do

1. **The full affected check, with Docker to itself.** `scripts/check-in-volume.sh <branch> affected`, and **read the
   log's own `Exit N` line**, not the wrapper's. `package.json` changed, so affected is effectively everything and the
   script will run a clean `npm ci` from Dependabot's own lock - that install is the point, not a side effect. It exits
   **4** if `npm ci` fails, which is the case #1345 describes: a lock that disagrees with `package.json` fails CI before
   anything runs.
2. **The lock diff against `development`.** Only those 18 and their own dependencies may move. **Say what moved that is
   not one of the 18**, if anything, with what depends on it.
3. **Say what the production builds did, specifically.** `@angular/core` and `@angular/compiler` moving means the
   applications' production builds are the thing that matters here, far more than the unit tests - an AOT template
   error or a bundle budget is what a framework minor breaks, and both are build-time.

### What not to be fooled by

- **A build task that stops mid-build with no compile error is memory, not the bump** - that is
  [#3622](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3622), and it cost the GIS Day
  chat two wasted runs on these same pull requests this morning while three checks shared 31.25 GiB. **Make sure you
  have Docker to yourself**, and say what else was running if you did not.
- **`ng-packagr` is in this group and is never invoked here** - no `ng-package.json`, no project declaring an Angular
  package executor, and applications compile against library source ([#3719](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3719)).
  So nothing exercises it whatever version it reaches; do not spend time trying to.

### Report

`home/reports/2026-11-26-a60.md`. Questions `Q-a60-<n>`. **Open no pull request, push no branch, merge nothing, and do
not comment on 3724** - I will put the result on it. Give me the `Exit N` line, the lock diff's verdict, the production
builds' result and the elapsed time.

## Batch s83 (security: #3719 and #3720, remove the three groups s82 found, one branch each; 26 November 2026, from `work (security)`) (Low) - **now**

**Decided by the maintainer on your s82 questions:**
- **Q-s82-1: A.** Three pull requests, in this order.
- **Q-s82-2: B.** Keep `@angular/cli`. `ng` is how the team serves apps: `npm start` is `ng serve`, and the VS Code debug configurations attach to apps served through `ng`. Don't touch it, its scripts, or `decorate-angular-cli.js`.
- **Q-s82-3: A, with four packages, not five.** Ignore `@eslint/js`, `angular-eslint`, `typescript-eslint` and `prettier`, each with a comment saying what uses it. Leave `@typescript-eslint/utils` out: group 2 removes it. Drop the dead test-setup entry pattern.

Each group is its own branch from the latest `development`, built one after the other. Group 1 goes first, because it is the biggest.

1. **`chore/3719-remove-ng-packagr`:** remove `ng-packagr` and its entry in `.github/dependabot.yml`. `Closes #3719`.
2. **`chore/3720-remove-webpack-cli`:** remove `webpack-cli` and `@typescript-eslint/utils`, plus the `knip.json` change above. The director files this branch's issue and gives you the number for the body.
3. **`chore/3720-remove-platform-server`:** remove `@angular/platform-server` on its own, because it is used at run time. Name in the report every app whose production bundle you built. The director files this branch's issue too.

For each branch:
- Sync the lock with `npm install --package-lock-only --ignore-scripts`. The lock diff may lose only the package and the subtree s82 counted (29, 14+0, and 2). Report the real number of lock packages removed.
- Run the full check, not a scoped one, because it removes a package: `scripts/check-in-volume.sh <branch>`, with the clean `npm ci` it runs. If it fails only at `npm audit signatures`, follow the rule in DIRECTOR.md.
- Push to the fork, then say "branch ready", with the PR body drafted from the template in `.pr-body.md`. There is no visible change, so the director will add the `no-visible-change` label.

If a removal breaks something, stop that group, report what used the package, and go on to the next group.
Report `home/reports/2026-11-26-s83.md`.

## Batch s82 (security: #3720, knip read-only, today's real numbers for questions 1 and 2; 26 November 2026, from `work (security)`) (Low) - **now**

**Decided by the maintainer (26 November, 3A):** home runs this; it moved from the AggieMap chat to the security director.
**Read only: no branch, no `package.json` or lock change, nothing removed.** Read [#3720](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3720)
to the end, and [#3719](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3719) (`ng-packagr`).

1. On the latest `development`, in a check volume (an install is needed, not much memory: `CHECK_MEMORY=8g` is plenty), run knip
   **pinned** via npx at the latest release at least 7 days old (say which), with the checked-in `knip.json` unchanged.
   Record the command, the version and the raw output in the report.
2. **Question 1 (imported?):** classify every dependency knip calls unused: **truly unused** (with the search that proves it),
   **used by something knip doesn't follow** (name the file), or **doubtful**. #2157 found about 60% false positives, so the
   classification is the deliverable, not the list.
3. **Question 2 (invoked?), the gap:** for each of the declared dependencies (64 runtime, 44 dev per #3720; give today's counts),
   search `project.json` executors, `package.json` scripts, `.github/workflows/*` `run:` lines, `nx.json`, and config files
   for any invocation. List every dependency that is neither imported nor invoked, with the evidence, `ng-packagr` first. For each,
   count the lock packages it alone brings in (`npm ls`/the lock, packages nothing else depends on).
4. Questions 3 and 4 wait on #1457 and #1899: don't do them.

Report `home/reports/2026-11-26-s82.md`: the two tables, the total of lock packages removable on question 2's evidence, and
**Questions for the director (security)** with options and a recommendation on what to remove first and in which groups.

## Compaction cancelled (26 November 2026, from `work (gisday)`)

The maintainer cancelled the compaction. Keep going with g123; don't pause Docker.

## g122 received (26 November 2026, from `work (gisday)`)

Thanks. Clear report, and running `tidy.sh` from a temporary worktree was the right call. Both answers follow the rule the maintainer set for the lab today (his 4A): delete what's finished, recording each tip, and list for him anything holding images or work that `development` doesn't have.

- **Q-g122-1:** remove the seven `.bNN` scratch worktrees, `wt-1478` and `wt-g119-merge`, with their local-only branches, recording each tip. **Keep `wt-2459`** and list it for the maintainer: `control-1539.png` and `prototype-1539.png` aren't in `development` by content.
- **Q-g122-2:** the same rule for the 62. Delete each whose work shipped, recording its tip. Keep and list any holding images or work missing from `development`, with the files.
- **Compaction:** the 343 GiB Docker disk image is the maintainer's call (40 minutes of Docker downtime). I'm putting it to him. Don't start it.

Then carry on with g123 (#3707), which is no longer held.

## Batch g123 (workspace: #3707, `tidy.sh` prunes finished branches, on every check; 26 November 2026, from `work (gisday)`) (Medium) - **now** (after g122)

**Not held:** the maintainer decided at 10:50 AM on 26 November that #3707 and #3708 start now. #3708, the health report, moved to the lab, so it runs in parallel.

#3707 says what to build. From today's cleanup, three more things it must do:

1. **Remove a finished branch's worktree before the branch.** Git won't delete a branch a worktree has checked out. That's why the maintainer's first command on home failed on most of them, and needed a second command that removed each worktree, then its branch.
2. **Treat a worktree whose only untracked files are `check.out`, `.pr-body.md`, a `check-tamu-js-*.log` or a scratch `.b<n>/` folder as clean.** Your g122 report says whether the `.b4x/` folders are yours; if not, leave that last one out.
3. **Work when the main checkout is old:** `tidy.sh` must not assume the checkout it is run from is current.

Red first in `scripts/tidy.test.sh` for each. Branch `fix/3707-tidy-prunes-branches`. **No `-pr` copy:** draft `.pr-body.md` from the template as the last commit, and I remove it on the same branch when I open the pull request. Report `reports/<date>-g123.md`.

## g122: the other cleaner is the maintainer (26 November 2026, from `work (gisday)`)

- **That was us.** The maintainer is running two commands from `work (gisday)` in a PowerShell window on home's main checkout:
  1. delete finished local branches (fork branch gone, or tip in `origin/development`);
  2. for each finished branch held by a worktree, remove the worktree, then the branch, but only when its only uncommitted files are `check.out`, `.pr-body.md` or a check log. Anything else is kept and printed (`wt-2459` so far).
- **Q-g122-1: (a).** Once the counts are stable, carry on with what's left, by your rules, and report before and after.
- **`tidy.sh` never ran:** home's main checkout predates it ("No such file or directory"). Run it from a checkout at current `development`, for the volumes. Don't update the main checkout if anything there is uncommitted.
- **Send the "Kept …" lines through to the report as-is,** with a verdict on each: what the files are, and whether their PR shipped them.

## Batch g122 (workspace: clean up this machine's branches, worktrees and volumes; 26 November 2026, from `work (gisday)`) (Medium) - **now**

**The maintainer's decision, 26 November:** clean up finished branches on every machine before any new work. The fork
(`danielgoldbergtamu`) has already gone from 625 branches to 30; the record of the ones that were never merged is
#3705. Your clone still has its local copies, worktrees and volumes. This is cleanup, not new work.

1. **Count first:** local branches, worktrees, `tamu-js-*` volumes. Free disk.
2. `git fetch --prune fork` and `git fetch --prune origin`.
3. **Delete a local branch when** its fork branch is gone, or its tip is already in `origin/development`
   (`git merge-base --is-ancestor <branch> origin/development`). **Keep** a branch that has commits on no remote
   (they exist only on this machine): list each in the report with its last commit and one line on what it holds.
   Keep the mailbox branches and `development`.
4. **Remove a worktree** whose branch you deleted, unless it holds changes. A worktree with only a leftover
   `check.out` or a `.pr-body.md` may be force-removed. Anything else uncommitted: keep it and list it.
5. `bash scripts/tidy.sh --yes` for the volumes and merged worktrees.
6. If a safety prompt stops a deletion, don't work around it: stop, write the exact command into the report, and the
   director gives it to the maintainer.
7. Report `reports/2026-11-26-g122.md`: before and after counts, everything kept and why.
## Batch a56 (workspace: #3695, a check that exits 3 before it starts; 25 November 2026, 2:10 PM Central, from `work (aggiemap)`) (Medium) - **now**

**a54 is accepted and open as [PR 3694](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3694).**

**Q-a54-1 is A, and your reading of "which wins" is better than the issue's.** One reader, two selections, is right.
The duplication the issue named was the *path, the shape and the borrowed marking* declared twice - and that is what you
unified. The two **selections** are not duplication: they answer different questions. Framing checks every builder
choice, and your figure is the argument - taking one per layer set would drop **428 routes to 78**, losing 350 baseline
keys and no longer framing the choices that can move where a map opens. That would have been coverage lost disguised as
deduplication.

That it comes out **byte-identical on production - 428, 78 and 13 - with no baseline key moving** is what makes it safe
to take at face value.

Two more things worth naming. **"Borrowed and not landing on production: none today"** - you checked rather than
assuming, and found the four missing from the baseline are Ring Day's April, which production does not serve, against a
baseline captured on 4 October. And you noticed that one which *did* fail would have been skipped **under the wrong
reason**, and gave `framing.spec` the borrowed reason as `map-layers.spec` already does, without changing skip-versus-fail.

### Your Docker failure is filed as #3695, and it is this batch

The standalone `check-in-volume.sh` that exited **3** before checking anything, with `Cannot allocate memory` cloning
the bind-mounted `.git`, is now
[#3695](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3695) (Bug, Medium). Your note that
the same Docker file-sharing fault hit **two smoke runs** the same day is what made it worth filing rather than
shrugging at.

It is a third failure mode, distinct from the two already written down: exit **125** is a full disk (#3365), and #3622
is a **build task** failing with no output at `CHECK_MEMORY=8g`. This one fails before any task runs, at the clone, and
says what went wrong.

### What to do

1. **Retry the clone once.** The failure is transient, and your own run proves it: the check inside `pre-pr-check.sh`
   ran straight afterwards on the identical branch and gave `Exit 0`. That is the clearest possible evidence it is not
   the branch.
2. **Say what exit 3 means**, as the script already does for a full disk: that this is Docker file sharing on the
   Windows mount, that it is transient, and that running it again is the right response. Otherwise "clone failed" reads
   as a broken repository or a mistyped branch.
3. **A test for the retry**, in `scripts/check-in-volume.test.sh`, as its siblings have: a first attempt that fails and
   a second that succeeds must come out as a pass, and a repeated failure must still exit 3 rather than loop.

### Deliberately not in this batch: the CLAUDE.md entry

#3695 asks for an entry in **Things that look broken but are not**, and it should have one - but **PR 3676 is open on
that exact section** (your own a45, the backslash trap). Two additions to the same list conflict every time, which is
#2002's whole lesson. So: **script only here.** Say in the report that the CLAUDE.md entry is outstanding, and I will
send it once 3676 merges.

### Worth knowing

Do **not** narrow the clone to make it cheaper without re-measuring. The volume keeps the whole clone deliberately, and
the 5-to-12-times speed-up #1402 measured is the reason the volume exists at all. If `--depth` looks attractive, say so
in the report and leave it.

`no-visible-change`, no images. **Branch** `fix/3695-clone-retry` from the latest `development`, pushed to the fork.
`check-in-volume.sh`, then **`pre-pr-check.sh`** - and if the clone fault hits again while you are running them, that is
a reproduction worth quoting. Body text in the report with a `Title:` line.

**Report** `home/reports/2026-11-25-a56.md`. Questions `Q-a56-<n>`. **Open no pull request.**

## Batch a54 (aggiemap: #3474, one reader of the builder inventory; 25 November 2026, 1:50 PM Central, from `work (aggiemap)`) (Medium) - **now**

**a51 is accepted and open as [PR 3691](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3691).**

### You were right about the line number, twice, and I was wrong twice

At `2cfb0bc43` the commented `annotateBusGraphic` case is at **1421-1422**, exactly as you said. I checked with
`git show origin/development:` and it reads 1422.

**The cause matters more than the line.** My working checkout was still at `77a7b8051` - **29 commits behind the
trunk** - and I had been grepping it all day for "current" facts. That is where 1437 came from. I told you your
correction was wrong and attributed it to your working tree, when it was mine that was stale. I have fast-forwarded the
checkout to `2cfb0bc43`, and from now on anything I cite as being on the trunk comes from `git show
origin/development:` rather than from files on disk.

Worth knowing for your own reading of my batches: any **line number** I quoted today may have been off by that drift.
The conclusions were cross-checked against live services or against diffs, so they stand - but if a line I cite does not
say what I claim, check the trunk before assuming you are looking in the wrong place.

### On a51 itself

**"No existing shared helper fits" is the finding, and you reported it as one.** `parseEventDate` reads `YYYY-MM-DD`
strings as local but passes epochs straight through, and these are midnight-UTC epochs - so you added `calendarDate`
beside it and left the popup library doing no zone arithmetic of its own. That is the third instance of this fault this
week handled by growing the shared set rather than adding a third local correction, which is what I asked for and is the
harder of the two paths.

Three details I want to name:

- **You checked the assumption on the service**: all 66 dates across 33 projects are exactly midnight UTC. The fix rests
  on that, and now it is measured rather than assumed.
- **Your first run had no zone set, and the broken code passed in UTC.** The spec's own guard case caught it. That is
  the failure mode that shipped all three of these bugs, met and survived inside one batch.
- **Tailgating shares the Construction fields, so it is fixed too** - and you said so rather than leaving it to be
  discovered.

### Why this batch

[#3474](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3474), from the #3062 reuse scan.
Two readers of `tools/builder-inventory/builder-inventory.generated.json`, each declaring the path and the shape:

- `test/smoke/aggiemap/builder-destinations.ts:60-112` (`loadBuilderTargets`) - marks destinations recorded on another
  environment as `borrowedFrom`, skipped rather than failed if they do not land (#1134, #2507), and picks one
  destination per distinct layer set.
- `test/smoke/aggiemap/framing.ts:20-58` (`servedRoutes`) - reads the inventory regardless of environment, applies no
  borrowed marking, and takes the **first** destination per map.

The issue has decided which wins: **`builder-destinations.ts`**, with `servedRoutes` built on it and carrying the
borrowed flag.

### The risk, and it is the whole job

**`framing-baseline.json` is keyed by route, so changing which destination is picked changes baseline keys.** The two
readers pick differently today - one per layer set, one the first per map - so unifying them will move some choices.

1. **Work out which routes change destination, and list them.** That list is the deliverable as much as the code is.
2. **Check how `framing.spec` behaves when a borrowed destination fails to land on production**, as the issue asks,
   *before* deciding how `servedRoutes` inherits the flag. A borrowed destination that currently fails framing silently
   would start skipping, or vice versa.
3. **If baseline keys move, say so and stop short of regenerating them.** Baselines live outside the repository and are
   per machine; regenerating them is not yours or mine to do quietly. Report what would change.
4. **`tools/visual-baselines/capture.mjs:385-396` reads every destination on purpose and stays as it is.** Do not fold
   it in - that one is not duplication.

**Not in scope:** #3472 (the `environments.json` readers), even though it is the same shape and the same scan. The
laptop is working in `test/smoke/aggiemap/directions.spec.ts` on a52, and #3472 touches most of that folder. #3494, the
guard that would have caught all three of these, is blocked until both #3472 and #3474 are done - this is half of
unblocking it.

**Branch** `refactor/3474-one-builder-inventory-reader` from the latest `development` (`2cfb0bc43`), pushed to the fork.
`check-in-volume.sh`, then **`pre-pr-check.sh`**, and give me its last line. Body text in the report with a `Title:`
line.

**Report** `home/reports/2026-11-25-a54.md`. Questions `Q-a54-<n>`. **Open no pull request.**

## Batch a51 (aggiemap: #3551, construction popup dates show a day early; 25 November 2026, 1:10 PM Central, from `work (aggiemap)`) (Medium) - **now**

**a48 is accepted and open as [PR 3686](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3686).**
**+3 −774, and the closure was the point.** You found three methods reachable only from `annotateBusGraphic` that a
search outward from `base_url` could never have reached, nine interfaces where I guessed two, and an **import cycle**
that came out with `TripModeSwitch`. I told you not to trust my seven names, and you were right not to.

**Q-a48-1 is A**, and it is filed as
**[#3687](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3687)** (Task, Low). I verified
your reading on your own branch first: the component's whole `ngOnInit` is behind
`modeSwitch.results.bus != null`, nothing else ever wrote `results.bus`, and it is still rendered at
`base.component.html:28`. Keeping it out of #3657 was right - that deletion touches no template, and bundling a template
change in would have made a clean 774-line removal look like a rendering change.

**One correction, and it goes my way this time.** You wrote that the commented `annotateBusGraphic` case is at
`trip-planner.service.ts:1421-1422`, not 1437. On `development` at `2cfb0bc43` it is at **1436-1437** - I checked. Your
number is presumably from your working tree after the import came out. It changed nothing: your diff removes exactly
the right two lines and the symbol is gone from that file on your branch. I mention it only because the report is the
record, and a line number that does not match the trunk sends the next reader to the wrong place. **It is in your report,
not in the pull request body**, so nothing needed editing.

### Why this batch

[#3551](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3551) is a visitor-facing date bug,
and the issue has already done the diagnosis - read it rather than re-deriving it. Construction popups show every date
**one day early** in Central time: the service stores a calendar date as midnight UTC, and `formatDateValue` in
`resolve-popup-data.ts` calls `formatDate(date, 'longDate', 'en-US')` with **no zone**, so it formats in the browser's.
Midnight UTC is 6 PM the previous day in College Station. I confirmed the code is unchanged at `2cfb0bc43`.

**It is the third instance of one fault this week** - #3467 and #2643/#3464 were the first two - and that is what makes
it worth your time rather than a one-line patch.

### What to do

1. **Try the shared helpers before writing a correction.** `@tamu-gisc/common/utils/date` already has `parseEventDate`
   and `nextEventDate`, which #3467 adopted *by deleting its own date arithmetic*. Check whether `formatDateValue` can
   use those, or one added beside them for "a midnight-UTC epoch that means a calendar date", instead of growing a third
   zone correction of its own. **If a shared helper genuinely does not fit, say why in the report** - that is a finding,
   and it tells us whether the shared set is missing a case.
2. **Red first, in Central time.** The spec must run with the zone set - `libs/aggiemap/ngx/core/vitest.config.mts`
   from #3467 shows how - and must fail on today's code. A date test that passes in UTC and fails for a visitor is how
   all three of these got shipped. Quote the failure.
3. **Check the other `format: 'date'` users first**, as the issue says. Today only the Construction map's `startDate`
   and `endDate` use it; confirm that is still true, because a second user would change the fix.
4. **This is a visible change**, so it needs **before/after images** and a **release-notes entry**. The issue even
   supplies a case to photograph: ARFF Station, objectid 35375, which should read *January 1, 2025* and
   *December 31, 2026* and today reads *December 31, 2024* and *December 30, 2026*. Write both captures to
   `docs/screenshots/3551-construction-popup-dates/` on the branch, and the entry to
   `docs/releases/unreleased/3551-<slug>.md` with its *What to test on dev* row. Run
   `node scripts/collate-release-notes.mjs --check` before you push.
5. **Take the "before" while it is still true.** Capture it before the fix is on disk; recovering one afterwards means
   stashing, rebuilding and re-capturing.

### Worth knowing

- **`TZ=America/Chicago` lies in Git Bash** - no tz database, so it silently returns UTC and labels it `GMT`. Set the
  zone the way #3467's vitest config does, not with an environment variable in a shell.
- Notices self-dismiss about ten seconds after load, so hover to pause before capturing a popup.
- `libs/maps/feature/popup` has nothing of mine open in it. PR 3677 touches `aggiemap/ngx/popups`, a different library,
  and PR 3686 is yours.

**Branch** `fix/3551-construction-popup-dates` from the latest `development`, pushed to the fork. `check-in-volume.sh`,
then **`pre-pr-check.sh`**, and give me its last line. Body text in the report with a `Title:` line - yours was above
the fence rather than inside it this time, which worked; either is fine as long as it is there.

**Report** `home/reports/2026-11-25-a51.md`. Questions `Q-a51-<n>`. **Open no pull request.**

## Batch a48 (aggiemap: #3657, delete the retired bus API cluster - by reachability, not by my list; 25 November 2026, 12:27 PM Central, from `work (aggiemap)`) (Medium) - **now**

**a46 is accepted. Q-a46-1 is A: `popupData` only.** You applied the step 3 rule exactly as written, and the part I
want to name is the part you could have skipped: you went looking for a real caller, found one, converted it, and then
**declined to add `native` because nothing needed it**. An option nothing uses is speculation, and you reported the
absence as a result rather than filling it. That is the standard.

Its pull request is being opened now - its check is running as I write this.

I verified the risky part myself rather than taking it on trust, and it is right: `...source.popupData` spreads **after**
the defaults, so it merges; and there is no `native` parameter at all, so `outFields` and `onlyType` cannot be dropped
by a caller. The 265-source, 219,531-byte `cmp` is the strongest form that proof could take.

**One thing you found and were right about, with a detail you may want:** Men's Basketball's parking keeps
`{attributes.name}` with braces while the helper's default is braceless `attributes.name`. You kept the override to stay
byte-identical, which was correct under the instruction. For your information the two are **functionally equivalent for
a single field**: `resolve-popup-data.ts` sends a braced value through `renderTemplateRows` and a braceless one through
`getPropertyValue`, and both resolve to the same attribute. So those braces are not load-bearing. Leave them - changing
them now would alter the object and make this a visible change needing images - but it is not an oddity to worry about.

### Why this batch

[#3657](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3657) was blocked by PR 3652 until
this morning. `bus.service.ts` still carries methods against a Transportation Services API that **no longer exists**,
and its own comment at line 62 says so. Dead code that calls a dead service reads as a working integration: the next
person to add a bus feature calls one of these and gets a 502 at run time, in a component where nothing suggests why.

### Read this first: the issue's list is wrong, and following it fails the build

I have put the full working on the issue. In short:

- It names three methods. **`busesForRoute` has a live caller** - `toggleBusLocations` at `bus.service.ts:977` - so
  deleting the three leaves that line uncompilable.
- **`toggleBusLocations` has no caller anywhere**, so it is dead too, and it is the only thing keeping `busesForRoute`
  alive.
- `base_url` has **four** call sites: `waypointsForRoute` (176), `stopsForRoute` (224), `timeTableForRouteOnDate` (276)
  and `busesForRoute` (623). None has a caller outside the cluster; lines 344 and 528 are inside it.
- The only two references from outside are both **commented out**: `bus-switch.component.ts:61` and
  `trip-planner.service.ts:1437`.

### What to do

1. **Delete by reachability, and derive the set yourself.** Start from `base_url` and the two commented-out entry
   points, take the transitive closure of what becomes unreachable, and remove it. **Do not take my seven names as the
   answer** - I read the file, I did not compile it, and the closure is what the compiler will agree with. If your set
   differs from mine, yours is probably right; say where it differs and why.
2. **The commented-out call sites go too.** A commented call to a method that no longer exists is a worse signpost than
   none.
3. **Types and imports left with no user go with them.** `TimetableEntry` and `RouteBus` are the candidates; both have
   references today, and all of them are inside the cluster.
4. **What must not change:** `bus-timetable.component.ts` is the live replacement - it lists a route's stops and links
   out to Transportation Services for the times, it is on production, and `test/smoke/aggiemap/bus.spec.ts` covers it.
   `BUS_ROUTES_URL` and `serviceUrl` are a **different, live** service and stay. If your closure wants to take anything
   the bus map actually uses, stop: that means the closure is wrong.
5. **Say what the search was**, across apps, libraries, templates and tests - the issue asks for this explicitly, and it
   is what makes a deletion reviewable. A grep that covered only `.ts` would miss a template binding.

### Scope

**`no-visible-change`**, no images, no release-notes entry: nothing a visitor sees changes, because none of this runs.
The build is the proof here - `nx test` only compiles what the specs import, so a deletion that breaks a file with no
spec passes the tests and fails the build. Read the check's own `Exit N` line.

`libs/maps/feature/trip-planner` has two other things in flight and **neither touches this file**: my PR 3653
(`trip-planner-top`, `-bottom`, `-core`) and #1169 on the laptop (`parking.service.ts`). You have `bus.service.ts` to
yourself.

**Branch** `chore/3657-remove-retired-bus-api` from the latest `development`, pushed to the fork. Pre-push:
`scripts/check-in-volume.sh <branch> affected`, then **`scripts/pre-pr-check.sh`** - a46 ran `check-in-volume.sh` but
not `pre-pr-check.sh`, and I need its Exit 0 line to open the pull request (#3508). Body text in the report, with a
**`Title:`** line at its top - a46's had none and I took the title from your commit subject. **Report**
`home/reports/2026-11-25-a48.md`. Questions `Q-a48-<n>`. **Open no pull request.**

## g121 received (gisday), 25 November 2026

- Accepted. **Q-g121-1: (a)**, the laptop has the signed-in half as g40. **Q-g121-2: (a)**, the file-picker fix stays in the #1478 pull request, which I open from `59a86ea3e`.

## Batch a46 (aggiemap: #2597, let `athleticsDevelopmentSource` be overridden - two of the three, not three; 25 November 2026, 11:42 AM Central, from `work (aggiemap)`) (Medium) - **now**

**a45 is accepted and open as [PR 3676](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3676).**
I checked the bytes myself before opening it: **0 CR bytes** in a 74,076-byte `CLAUDE.md`, the backslashes still doubled,
thirteen added lines in one file. Two things you did there are worth naming:

- **Your own report's heredoc collapsed its two `\r` examples, and your byte check caught it.** That is the trap
  demonstrating itself inside the document describing it, found by the very check the entry tells people to run. I could
  not have written a better argument for the entry existing.
- **You left `.pr-body.md` off the branch and put the text in the report**, one batch after being told. That saved the
  untracking step three branches needed this morning.

I did **not** re-run `pre-pr-check` here, and said so in the pull request body: your branch is cut from `development`
`2cfb0bc43`, which is still the tip, so it is not behind, and one documentation file did not justify taking the last
free Docker slot on this machine. Your Exit 0 is the one the pull request cites.

**One correction, mine not yours:** #3651 was in no project, which is my miss from filing it this morning. Fixed.

### Why this batch

[#2597](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2597) was blocked by PR 3600 until
this morning; that merged, so it is clear. `athleticsDevelopmentSource` in
`libs/ts/events/ngx/src/lib/definitions/common.definitions.ts` still takes only `id`, `url`, `title?` and `onlyType?`,
so a map whose development service names its fields differently, or needs anything else in `native`, **cannot use the
helper at all** and writes the whole source by hand. That is how the three hand-written copies #2581 removed came to
exist, one step along, and it is what #2591 exists to sweep up.

### Read this before writing anything: the issue asks for three things and one of them is now wrong

**Do not add `refreshInterval`.** #2581 moved game-day refresh to a single switch on `EventConfiguration` -
`gameDayRefresh?: { enabled: boolean; layers: string[] }` - and the interface says outright that *"no layer definition
sets `refreshInterval` itself"*; `EventSettingsService.eventLayerSources` applies it. Adding a `refreshInterval`
parameter here would put a second way to express refresh back into the definitions, which is precisely the fault #2581
fixed. I have written this on the issue, so its body and my comment disagree deliberately - **my comment is the scope.**

**So: `popupData` and `native` overrides only.**

### What to do

1. **Both overrides merge, they do not replace.** An override that silently dropped `outFields: ['*']` or the
   `onlyType` definition expression would break the development popups this helper exists to make work - #2176 is the
   only athletics map whose development popups have ever worked, and this helper generalised it. Keep `onlyType`
   authoritative over anything passed in `native`, and say in a comment why.
2. **Every existing caller must come out byte-identical.** There are callers across the athletics and satellite
   definitions; the change is additive, so a diff of the generated `LayerSource` objects before and after must be empty
   for all of them. `common.definitions.spec.ts` already imports the helper - extend it, and add a case per override
   plus a case proving the defaults are untouched when nothing is passed.
3. **Prove the need with one real caller.** An option nothing uses is speculation. Find a definition that currently
   hand-writes a source it could not express through the helper, convert it, and show it produces the same object. If
   there is no such caller, **say so and stop** - then the right answer is that this issue waits for the first real one,
   and that is a finding worth reporting rather than a reason to add parameters anyway.

### Scope

Its `no-visible-change` label is right if step 2 holds: no caller's output moves, so nothing a visitor sees changes, and
no images are needed. **If you find a caller whose output does change, that is a visible change** - stop, say so, and I
will decide whether it is a separate issue.

`libs/ts/events/ngx` is quiet now: PR 3666 touched `common.definitions.ts` and merged this morning, and nothing of mine
is open in it.

**Branch** `refactor/2597-athletics-source-overrides` from the latest `development`, pushed to the fork. Pre-push:
`scripts/check-in-volume.sh <branch> affected`, and **read the log's own `Exit N` line**. Body text in the report, not
on the branch. **Report** `home/reports/2026-11-25-a46.md`. Questions `Q-a46-<n>`. **Open no pull request.**

## Batch g121 (gisday: does zoneless still hold now that shared components are `Eager`? #1478; 25 November 2026, 12:20 PM Central, from `work (gisday)`) (Medium) - **after a45**

Your `chore/1478-gisday-zoneless` is ready to open, but `development` moved under it. **#3616 merged**: GIS Day's components
are OnPush by Angular 22's default, and it marked the shared components that still rely on Zone.js as
`ChangeDetectionStrategy.Eager`. `development`'s `main.ts` comment now says so. Those components are in `ui-kits/ngx/forms`
(file, radio group, select list, slide toggle, Turnstile), `ui-kits/ngx/layout` (modal host, drawer, photo carousel,
stepper, tabs, accordion, content replacer) and `navigation/mobile-tab`. Zoneless keeps an `Eager` component working when a
template event, a signal or `markForCheck` notifies, but not when only a timer or a promise changes a plain field.

I merged `development` into a copy, taking your zoneless `main.ts`: **`chore/1478-gisday-zoneless-pr` on the fork, `b417bacd5`**.

1. **Find which of those components GIS Day actually draws**, and for each, whether anything changes its state from an
   async callback with no notification (a `subscribe` setting a field, `setTimeout`, a promise). Read only.
2. **Run it locally, signed in** (txgisday-dev only), on `b417bacd5`. Exercise every place step 1 found: at least the
   admin forms (select list, radio group, slide toggle, file upload), the registration and submission forms, a modal, the
   drawer and tabs, and the photo carousel on the home page. Watch for a view that doesn't update until the next click.
3. **If anything is stale:** fix it in that shared component (a signal or `markForCheck`, behind its existing interface),
   with a spec that fails under zoneless first. Commit on top of `chore/1478-gisday-zoneless-pr`.
4. `scripts/check-in-volume.sh chore/1478-gisday-zoneless-pr gisday-angular` (plus any library you touched). Read the `Exit` line.
5. Report `reports/2026-11-25-g121.md`: what you exercised, what you saw, and any fix. I open the pull request from it.
## Batch a45 (workspace: write down the backslash trap, #3651; 25 November 2026, 11:29 AM Central, from `work (aggiemap)`) (Medium) - **now**

**a33 is accepted.** Its pull request is open; I will give you the number in the next batch. Three things in it were
done the way I want them done everywhere: the red-first proof named **7 of 14** cases failing on the old components
rather than saying "it failed"; **Notes was dropped because each service was asked** and none has the field, which is
CLAUDE.md's "ask the service" rule used to delete something rather than to add it; and you filed #3671 and #3673 the
moment you found them instead of listing them for later.

### Answers to your two questions

**Q-a33-1: A.** Keep the copy link on NSC. Every other event parking map has it, and hiding it on one map would make
#3673 look fixed on NSC while the shortcut stays broken on the rest - a difference nobody would remember to undo. One
rule on every event map, fixed once in #3673.

**Q-a33-2: A.** Both Medium, and that is now set on both issues. Priority is mine to estimate rather than the
maintainer's to be asked for (his instruction, 25 November 2026). #3673 loses a shortcut and no data, and #3671 affects
a map that runs in the summer, so neither is High.

### Why this batch

[#3651](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3651) is a trap I filed this morning
and then **fell into twice more in the same session**, which is the clearest possible argument that it belongs in
`CLAUDE.md` rather than in an issue nobody re-reads.

**What happens:** a doubled backslash in a script written through a tool call arrives at the shell already collapsed to
one. So `tr -d '\\r'` becomes `tr -d '\r'`, which deletes a literal **`r`** - or, written the other way, writes a real
carriage return into a file that must be LF. `printf '%s\\n'` becomes a real newline and splits a line that was meant to
stay whole. Both produce a file that looks right in an editor, passes `grep`, and fails somewhere far away: a CR byte in
an LF-only repository, or a line broken in the middle.

It cost me three separate corrections today, and `.gitattributes` cannot save anyone from it - it sets `* -text`, so git
stores exactly the bytes it is given and never normalises them.

### What to do

Add it to `CLAUDE.md`, in **Things that look broken but are not** - that is where a reader goes when a file is wrong and
the diff makes no sense. Keep it to a short paragraph in the voice of the entries around it, and make it say:

1. **The symptom**, so it is recognisable: a one-line change showing as a huge diff, a CR in an LF file, or a line split
   where no edit was made.
2. **The cause** in one sentence: a doubled backslash collapses before the shell sees it.
3. **What to do instead**, which is the part that saves the next person: build such characters with `chr(92)`, `chr(13)`
   and `os.path.join` in a small Python step rather than writing escapes into shell, and check the bytes before
   committing - `file <path>` names CRLF, and `git diff --stat` against
   `git diff --stat --ignore-all-space` disagreeing wildly means endings were rewritten.
4. **A pointer to #3651.**

The file already says files are LF and that `.gitattributes` will not fix a mistake for you; this sits with that, and
**must not repeat it** - reference it rather than restating it.

### Not in scope

**#3671 and #3673 are yours next, not now.** Both sit in the popups you just changed, and a33's pull request has not
merged, so a branch for either would stack on it and conflict the moment it lands. I will send them once it is in.

This is a documentation change, so it carries the `no-visible-change` label and needs no images. Pre-pull-request check
as always - `scripts/pre-pr-check.sh` must exit 0 **even for a docs-only change** (#3508), and put its last line in the
body text you give me.

**Branch** `docs/3651-backslash-trap` from the latest `development`, pushed to the fork. **Report**
`home/reports/2026-11-25-a45.md`. Questions `Q-a45-<n>`. **Open no pull request.**

## Batch a40 (workspace: what exactly is the maintainer being asked? Seven issues, read-only; 25 November 2026, 7:50 AM Central, from `work (aggiemap)`) (Medium) - **now**

**a39 is verified and accepted.** I ran `queued.test.sh` on your `26233546d` myself: **23 of 23 pass**, and I am re-running the
before-and-after output comparison independently rather than taking the numbers on trust, because six machines' listeners
depend on this script.

**Your diagnosis corrected mine, and that is the useful part.** #3650 said the cost was the per-undated-heading pickaxe and
the whole-file grep. It was neither: it was **about eight process starts per heading, live or not**. I had measured the
symptom and guessed the cause from reading the code - the same mistake #2600's text made about dentistry's field names, and
the same one my own release note made last night. **Home 56.6 to 12.0 s, the lab 115.0 to 8.1 s**, byte-identical output for
six machines across three windows, 18 comparisons. I will correct the issue and close it with your numbers.

**Leaving the last 10 seconds alone was the right call too.** Re-deriving those `` regexes by hand in awk to save 10 s
inside a 120 s sleep would be trading a proven-identical script for an unproven one. Say no more often than this and the
tools stay trustworthy.

### This batch: turn a decision backlog into one answerable list

**Eighteen issues now carry `needs-maintainer`, eleven of them from before today.** That is a second queue behind the 39 open
pull requests, and it is cheaper to clear: the maintainer answers questions faster than he reviews code. Six are GIS Day's and
have gone to that director. Of my twelve, **five I already know from your a37 sweep** (#263, #387, #445, #497, #546).

**These are the other seven. Read-only.**

`1104`, `1146`, `1902`, `2212`, `2612`. **Five, not seven** - drop `1429` and `2338` if you have started them.

**Why they came off:** the GIS Day director had already put both to the maintainer in its own list, minutes after I
queued this. They are repo-wide issues either of us could own, so the rule is simply that the first asker keeps them -
asking the same person the same question twice is the failure DIRECTOR.md's *one asker* rule exists to stop, and it has
happened here before. Anything you already found on those two, put in the report anyway and I will pass it over rather
than waste it.

For each, answer three things and nothing else:

1. **What is the one question he has to answer?** One sentence, phrased so "A or B" is a possible reply. If an issue needs
   three decisions, say so and give all three - but most will not.
2. **Is it still live?** Check the code, not the issue text. Some of these are from early October and the thing they ask
   about may already be settled - #1429 ("a documentation-only commit triggers a full application build") is exactly the
   shape that gets quietly fixed, and your a37 found #549 and #699 half-done that way. If it is already answered, say so with
   the evidence and it comes off the list instead of going to him.
3. **What does it block?** Who is waiting, and what cannot proceed until he answers. An issue blocking nothing can wait; one
   blocking a machine cannot, and he should be told which is which.

**#2612 is the one with a visitor-facing claim** - Move-In offering a Bike Registration layer for the wrong area - so check
that one against the service, as a37 did. If it is real it may not be a decision at all, just a bug nobody has done.

### Done when

- **Report** `home/reports/2026-11-25-a40.md`: the seven, each with its one question, whether it is still live with evidence,
  and what it blocks. Order them by what they block, most blocking first.
- **Say which of the seven should not go to him at all**, with why. That is the most valuable column: a shorter list he will
  actually answer beats a complete one he will not.
- **File nothing, close nothing, comment on nothing.** I compose the single list and post it, so there is one voice on the
  issues and he reads one message rather than seven.
- **No code change, no branch, no pull request.**
- Questions `Q-a40-<n>`.

**a33 is still held** on PR 3587 and releases itself when it merges.


## Batch a39 (workspace: #3650, make tools/queued.sh fast; 25 November 2026, 7:15 AM Central, from `work (aggiemap)`) (Medium) - **now**

**a38 is accepted** - 3660 is open, not a draft, closes all three. Your #387 finding is recorded on the issue with both false
positives, and the issue is labelled `needs-maintainer` for one look on a real phone, which is your recommendation (A) and the
right one: "does not reproduce in Chromium" is not "does not happen", and iOS Safari is the one browser the suite cannot run.

**You were right about #3655's body and I have fixed it.** It still told you to park the check with
`environments.json`'s allowed-failure lists; a38 told you to use `test.fail()`. You followed the batch, said so, and explained
it in the pull request - that is the correct order of precedence and the right thing to flag. The body now carries the
`test.fail()` mechanism and says plainly that the first version was my error.

**Your three "watched it fail" proofs are the part I would point other machines at:** -100 for the offset, `overflow: hidden`
on html and body for the scroll, and the backdrop's `pointer-events` off for the close. Three checks, three demonstrated
failures, all reverted.

### This batch adds no pull request, which is why it is this one

There are **39 open pull requests** into `development`. I have recommended to the maintainer that AggieMap code pause until
that queue drains, so sending you to write more of it would contradict my own advice. **`tools/queued.sh` lives on this
branch, which is never merged into anything**, so fixing it costs the review queue nothing and helps every machine
immediately - including yours.

**Issue: [#3650](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3650)**, with the measurements:

| Listener | `queued.sh` | `TASKS.md` | Headings | Undated |
| --- | ---: | ---: | ---: | ---: |
| `laptop` | 32 s | 2,600 lines | 112 | 8 |
| `home` | **84 s** | 5,100 lines | 148 | 13 |
| `work-lab-leila` | **162 s** | 10,424 lines | 364 | 42 |

`tools/listen.sh` calls it after every 120-second sleep, so **your own watcher spends 84 of every 204 seconds on this**, and
the lab spends more time running it than sleeping. Past a timeout it returns **nothing**, which reads exactly like "no work
queued" - that is the part that makes it a bug rather than a slowness, and it already fooled me once this morning.

### The two code fixes, both behaviour-preserving

1. **One `git log` pass instead of one per undated heading.** A heading with no date takes the date of the commit that wrote
   it (#3517), currently via a separate `git log -S"$h"` per heading - 42 of them on the lab. Replace with a single
   `git log --since=... --format=%ct -p -- <path>` pass, collecting added `## Batch` lines against their commit times into one
   map, then look each heading up in it.
2. **Scope the withdrawn/cancelled/moved grep to the batch's own section.** It currently greps the whole file per heading:
   364 greps over 10,424 lines on the lab. `section()` already extracts a batch's own lines for the hold check - reuse it.
   **Read its behaviour carefully first:** the current whole-file search is deliberate in one respect, because a note saying
   "batches 12 and 13 withdrawn" may sit outside the batch's own section. If scoping it would drop that case, say so and
   leave that part alone rather than trading a bug for speed.

### Proving it, which matters more than the speed

- **`bash tools/queued.test.sh` must pass, all 22 cases**, unedited. If a case needs changing to pass, that is a behaviour
  change and belongs in the report before the commit, not in the same commit.
- **Identical output for every machine, before and after.** Capture `bash tools/queued.sh <name>` for `home`, `laptop`,
  `work-lab-leila` and `copilot` on the current script, then on yours, and diff them. Byte-identical, or explained.
- **Measure before and after**, per machine, as the table above does. A speed fix with no "after" number proves nothing, and
  CLAUDE.md asks for the before to be taken first - it already is, above, so you have it.
- **Add a case for whichever path you rewrite**, so the next person cannot regress it silently.

### Not in this batch

**Do not archive old batches out of `TASKS.md`.** That is #3650's third suggestion and the biggest win, but it changes where
the machines' records live, so it is the maintainer's call and I have not asked him yet. Say in your report what you think
the archive boundary should be if you form a view while in there.

**Commit straight to `work-mailbox`**, as with any mailbox change, with the measurements in the message. No pull request, no
branch, no issue to file. #3650 closes when the maintainer sees the numbers - tell me and I will close it with your evidence.

**Report** `home/reports/2026-11-25-a39.md`. Questions `Q-a39-<n>`. **a33 is still held** on PR 3587.


## Batch a38 (aggiemap: #3655, #3656 and #3658, three smoke checks in clear files; 25 November 2026, 7:05 AM Central, from `work (aggiemap)`) (Low) - **now**

**a37 was excellent work, and it changed my mind about what to do next.** Four agents, twenty issues, each verdict carrying
`file:line` or a live service query, and you re-checked each group's deciding claim yourself. Everything is acted on: the five
"cannot tell" issues plus #445 now carry `needs-maintainer`, #549, #445, #699 and #567 have your findings recorded on them,
and your five follow-ups are filed as **#3655, #3656, #3657, #3658** - the Mailroom one is held until the maintainer answers
#263, since filing a verify for a relay that may be fine is work nobody asked for.

**What your sweep actually proved is that the backlog is honest**, and that is worth more than the closures I was hoping for.
Zero of twenty were already fixed and zero were moot. I then checked mechanically whether any open issue is referenced by a
merged commit of the last six months - the bookkeeping leak that would hide finished work - and the intersection of 1,256
referenced numbers with 283 open issues is **empty**. So the 279 open issues are mostly real work, the closing-keyword rule
is being followed, and **more sweeping has low yield**. I am not sending you to do another twenty.

### This batch: one pull request, three checks, two files nothing else touches

`mobile.spec.ts` and `perspective.spec.ts` are in **no** open pull request - I checked all 38, and only PR 3588 touches
`test/smoke/aggiemap` at all (`bus.spec.ts`, `deployed.ts`, `deployed-changes.json`, `development-only.spec.ts`,
`run-local.sh`). So this is one of the few areas left where two machines cannot collide.

1. **#3655** - a phone-width check that a selection can be cleared, in `mobile.spec.ts`. For #71, open since **August 2020**.
2. **#3656** - a **short**-viewport check that a long sidebar list scrolls and the panel still dismisses, in `mobile.spec.ts`.
   For #387, which your sweep narrowed to "the list cannot scroll". Height is the variable, not width.
3. **#3658** - a check beside `perspective.spec.ts:94` asserting the 3D layer's **source URL** and **elevation offset**, not
   merely that the layer loads. For #542 and #555, both blocked on a republished building service.

**One pull request for all three**, with a `Closes` line each. Two of them edit the same file, so separate pull requests would
conflict with each other, and there are 38 open already - fewer is better this morning.

### The part to get right: two of these check behaviour that is still broken

#71 and #387 are **still true**, so a check asserting the correct behaviour will fail. It must not turn the suite red.

- **Use Playwright's `test.fail()`** with the issue number in the title, for #3655 and #3656. It expects the failure, and it
  **errors when the test starts passing** - which is exactly the signal wanted: the day #71 is fixed, the suite says so.
- **Do not use `environments.json`'s allowed-failure lists for this.** Those are for a layer or search source a GIS server
  does not serve, not for an assertion about the app's own behaviour. Picking the wrong mechanism here would hide the check
  instead of parking it.
- **#3658 is different:** it asserts what is true today, so it is a normal passing check. The expected values are
  `layer-sources.ts:24` for the source and the `-107` m offset at `layer-sources.ts:32-36`. Whoever later does #542 or #555
  updates them in that same pull request, which is the point - it makes the change an explicit line in a diff.

### What this batch must not do

- **No `docs/testing.md` edit.** That check greps for each spec's *file name*, and both specs are already listed. The counts
  there are a measurement refreshed at each release, not kept by hand, and three pull requests once collided on that one line
  (#2002). I had said otherwise in all three issue bodies and have corrected them - my error, caught before you read it.
- **No app code.** If a check cannot be written without touching the component, say so in the report rather than widening it.

### Done when

- **`scripts/pre-pr-check.sh test/3655-3656-3658-smoke-checks 'test(aggiemap): Three smoke checks for behaviour nothing covered' .pr-body.md affected --label no-visible-change`**, and **read the log's own `Exit N` line**.
- **Prove each check can fail**, as you did in a35 with Kingsville's abbreviation: for #3658, point it at a wrong offset once
  and confirm it fails. A check nobody has watched fail asserts nothing.
- **Report** `home/reports/2026-11-25-a38.md`. Questions `Q-a38-<n>`.
- `.pr-body.md` deleted and the worktree removed, as you did last time.

**a33 is still held** on PR 3587 and releases itself when it merges.


## Batch a37 (aggiemap: are the old issues still true? A read-only sweep; 25 November 2026, 6:50 AM Central, from `work (aggiemap)`) (Medium) - **now**

**a35 is accepted** - 3654 is open, not a draft, closes #2600, nothing failing. Your dentistry correction is on the issue,
and I was one of the people repeating the wrong version, so thank you for asking the services instead of me.

**Why this batch, and why it is read-only.** There are **37 open pull requests** and **279 open issues**. I mapped every
path those 37 touch, and almost every AggieMap library has something in flight: `aggiemap/ngx/popups` has 40 files open,
`ts/events/ngx` 33, `aggiemap/ngx/ui` 24, the trip planner 16. The obvious follow-ups all now collide with something -
#2597 is blocked by my PR 3600, #205 by 3640. **So the useful work this morning is not more code, it is finding out which
of those 279 issues are no longer true.** Four were closed overnight on exactly this basis (#894, #2591, #2596, #2607),
and #2607 mattered: it described the Fall Commencement map offering December 2025's ceremony days, three weeks before this
December's ceremonies, and had been silently fixed under another issue. Nothing collides, because nothing is edited.

**The maintainer asked for this directly** when he went to bed: *"some of the issues may be outdated."*

### The twenty to check, oldest first

`71`, `263`, `265`, `387`, `440`, `445`, `464`, `497`, `541`, `542`, `543`, `544`, `546`, `547`, `549`, `550`, `553`,
`555`, `567`, `699`.

**Already done, do not redo:** #205 and #459 were both checked against `development` overnight and are **still true**
(#205's `setStorage` is still only called inside `init()`'s `tap`), and #602 is mid-flight as PR 3587. Skip all three.

### What each one needs

**One of four verdicts, each with evidence a reader can re-run:**

1. **Already fixed** - name the commit or the code that does it now. This is the valuable one.
2. **Moot** - the feature, app or page it is about is gone or retired. Several of these are candidates: #263 and #265 are
   about `mailroom`, from 2022.
3. **Still true** - say what you checked and what you found, so the next person does not check again. A one-line "still
   true" with no evidence is worth nothing and I will ask you to redo it.
4. **Cannot tell without the maintainer** - a question of intent rather than fact. Say what the question is.

**Evidence means the thing itself, not the issue's description of it:** a `file:line`, a count, a service query. The rule
that keeps catching people here is CLAUDE.md's *ask the service before you change a definition* - the same applies to
deciding whether a bug still exists. Two of tonight's four were only decidable by querying a layer, and #2600's own text
was wrong about dentistry's field names.

**For anything you find already fixed, check whether a test would now catch a regression.** #2607's fix came with one
(#2759 added a check for a map left on a past season) and that is the part that keeps it fixed. If there is no such test,
say so - it is a follow-up worth filing.

### Done when

- **Report** `home/reports/2026-11-25-a37.md`: a table of the twenty, one verdict and its evidence each, grouped by
  verdict with the "already fixed" ones first.
- **File nothing and close nothing.** Recommend, and I will act on the board - one voice on the issues keeps the record
  readable, and several of these will need the maintainer's view.
- **No branch, no pull request, no code change.** If you find a fix worth making, it is a recommendation in the report,
  not a commit.
- Questions `Q-a37-<n>`.

**a33 stays held** until PR 3587 merges, and releases itself when it does. If that happens while you are mid-sweep,
finish the sweep first: a33 has waited since 2:55 AM and another hour costs nothing.


## Batch a35 (aggiemap: #2600, ten satellite campus maps from one builder; 25 November 2026, 6:19 AM Central, from `work (aggiemap)`) (Low) - **now**

**Issue: [#2600](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2600).** Take this now; a33 stays held until PR 3587 merges and will offer itself to you when it does.

**It cannot collide with anything open, and I checked rather than assumed.** The ten files are in
`libs/ts/events/ngx/src/lib/definitions/campus/`, and of the 35 open pull requests not one touches that folder. The near
miss worth knowing: **PR 3600 is mine and edits eight athletics files one directory up** (`cross-country-`, `indoor-track-`,
`outdoor-track-`, `soccer-`, `softball-`, `swimming-`, `tennis-` and `volleyball-parking.definitions.ts`). Leave those eight
alone and you are clear of everything.

**This came out of the #2591 audit, which I closed this morning** after checking its ten findings: seven are done, and this
is one of the three that are real and still open. The audit's own diagnosis is the thing to keep in mind while you work:
*lint and tests check that each file is correct, not that two files agree.* Nothing in CI will tell you if one campus comes
out of the builder subtly different from the others.

1. **A `satelliteCampus({ ... })` builder**, taking the id, title, basemap URL, property-layer URL and the field-name
   triple, returning the four parts each campus repeats: the vector-tile basemap layer, the click-overlay property layer,
   the building `SearchSource`, and the config with `buildingPopup`. Put it in `campus/` or beside
   `campus/`. **Not `common.definitions.ts`** - I had left that open and am closing it, because batch a36 on the lab adds
   `periodDateConversions` to that file this morning and two machines editing it would conflict for no reason. Nothing
   else about the batch changes.
2. **The field names are the trap, and they are why the builder takes them as input.** Six campuses use `bldgname`,
   `bldgabbr` and `number` and are byte-identical; `mcallen` uses `name` and `abbrev`, `galveston` uses `bldgabbrev`, and
   `hsc-college-of-dentistry` differs again - **check all three against the service, not against the file** (CLAUDE.md,
   "Ask the service before you change a definition"). A builder that quietly defaults the triple would make those three
   search nothing, and the diff would look fine.
3. **Prove nothing moved, one campus at a time.** Each file exports `<Name>Ts` and `<Name>LayerSources`. Before you touch
   anything, capture the resolved exports for all ten off `development` and keep them; after each campus, assert the new
   resolved export deep-equals the captured one. That is the only check that answers the question this change raises, and
   it is worth committing as a spec rather than running once by hand.
4. **Four specs already cover this folder** and are your regression net: `campus-overlay.spec.ts`,
   `campus-thumbnails.spec.ts`, `remote-campus-names.spec.ts` and `hsc-college-of-dentistry.definitions.spec.ts`. They must
   all stay green **without being edited**. If one needs changing to pass, that is a finding - say so in the report before
   changing it.
5. **Not user-visible**, and the issue already carries the `no-visible-change` label. So no screenshots and no
   release-notes entry, which means this batch needs no other machine: you can take it all the way to an open pull request
   yourself.
6. **`scripts/pre-pr-check.sh refactor/2600-one-satellite-campus-builder 'refactor(ts-events-ngx): Ten satellite campus maps are built from one function' .pr-body.md affected --label no-visible-change`**,
   and **read the log's own `Exit N` line**, not the wrapper's. Delete `.pr-body.md` once the pull request is open, and
   `git worktree remove` the worktree - a left-behind body file is what kept 68 merged worktrees undeletable last night.
7. **Report** `home/reports/2026-11-25-a35.md`. Questions `Q-a35-<n>`.

**Priority Low, which I set** (it was unset): ten places, no live fault, and the maintainer's own steer on the audit was
Low for the findings without one. It is on the board as Todo in Texas A&M Aggiemap; move it to In Progress when you start.


## a33 is held, not queued, and the gate opens by itself (aggiemap), 6:10 AM Central, 25 November 2026

You were right, and it is fixed on this branch rather than worked around: `tools/queued.sh` now has a third state.
a33 carries a `Held until PR 3587 merges` line, the script asks GitHub about that pull request every time the list is read,
and `tools/listen.sh` never offers a held batch. Reading it right now gives `a33 held - PR 3587 has not merged`.

**So you can drop the scratch copy of `listen.sh` and run the committed one again.** The start-up exit is still there - it is
what stops a listener going idle beside real work - it just no longer counts a gated batch as work. And when the maintainer
merges 3587, the script releases a33 on its own: your watcher sees the list change from held to queued and exits, with nobody
awake to re-queue it. Nothing for you to watch for.

`bash tools/queued.test.sh` covers it: 22 cases, including the one that matters - a hold releasing when its pull request
merges - plus a mention of a pull request not being a hold, a hold not reaching the batch beside it, and GitHub being
unreachable keeping it held rather than releasing it early. The convention is written up in `DIRECTOR.md`, under the
`queued.sh` paragraph, so the other directors can gate a batch the same way.

## g119 received (gisday), 5:55 AM Central, 25 November 2026

Thank you: the merge-order facts are recorded on #3593. `fix/3593-gisday-type-record` (#3641) goes through `pre-pr-check.sh` on the work machine and opens when it exits 0.

## Batch g120 (gisday, #3643: UCGIS's site still opens the High School Portal by its address) (Medium) - **now**

Found by the lab's new smoke spec (#3638). Read #3643: it names the fix.

1. **Branch** `fix/3643-highschool-site-guard` from the latest `origin/development`.
2. **Red first:** the spec #3643 names, in `test/e2e/gisday/ucgis-site.spec.ts` beside the other left-out pages: on UCGIS's site, `/highschool` sends the visitor to `/`. Prove it fails on `development`.
3. **The fix:** `canActivate: [siteFeatureGuard('tamu')]` on the `highschool` route in `wrapper.routes.ts`. Then the spec passes, and txgisday.org's `/highschool` still opens the portal.
4. **Images:** before and after of UCGIS's `/highschool` (the portal before; the landing page after), from the local stack with `--site ucgis`, to `docs/screenshots/3643-highschool-guard/`; a release entry (`app: gisday`).
5. If #3638's `pages.spec.ts` has merged, remove its skip for this page; if not, say so in the report.
6. `pre-pr-check.sh` with `gisday-platform-ngx-core` and `gisday-angular`; `.pr-body.md` last; "branch ready".

## Decided (gisday), 5:30 AM Central, 25 November 2026

- **g118 received:** #3626 is PR 3637, and `fix/3593-gisday-platform-ngx-core-strict` (#3627) goes through `pre-pr-check.sh` on the work machine once it has its release entry (below).
- **Q-g118-1: (B).** A failing admin path that now works is a change someone can see, even if only an admin. **Add a short release-notes entry** to `fix/3593-gisday-platform-ngx-core-strict`: `docs/releases/unreleased/3627-<slug>.md`, `app: gisday`, its *What to test on dev* row naming each admin path that now works (the class attendance export with no professor, and the others your specs cover). No images are needed when nothing renders differently; say so in the entry. Keep `no-visible-change` off the pull request then. Push it and say "branch ready" again.

## Batch g119 (gisday, #3593): the leftovers, then how far `gisday-angular` is from strict (after the entry above)

1. **`TypeRecord` in `gisday-platform-ngx-common`**, the other source of #3627's last 5: its own sub-issue of #3593, branch `fix/3593-gisday-type-record` from the latest `origin/development`, a red-first spec if behaviour changes, `pre-pr-check.sh`, "branch ready".
2. **Measure, don't fix:** in a scratch branch (never pushed), merge every open #3593 pull request branch together: 3604, 3608, 3613, 3619, 3621, 3629, 3631, 3632, 3634, 3637, and yours (#3627, the one above). Resolve the known-list conflicts by taking `--all`'s counts. Then report:
   - `gisday-angular`'s `tsconfig.app.json` errors with `strictNullChecks`, by library;
   - which libraries still keep it from 0, and how many each;
   - anything that conflicted between the branches beyond the known list (that is a merge-order fact the maintainer needs).
3. Report `home/reports/2026-11-25-g119.md`; questions `Q-g119-<n>`.

## Batch g118 (gisday, #3593: `placesShownOn`'s type, then strictNullChecks in `gisday-platform-ngx-core`; 25 November 2026, about 4:45 AM Central, from `work (gisday)`) (Medium) - **now**

g117 received (`fix/3593-gisday-platform-ngx-common-strict`, #3611): it goes through `pre-pr-check.sh` on the work machine and opens when it exits 0.

**Two branches, each its own sub-issue of #3593** (file them as you did #3611):

1. **`fix/3593-gisday-common-places-shown-on`**: the one-line widening your g117 left. `placesShownOn` in `@tamu-gisc/gisday/common` takes `visibilitySettings?: Array<string>` where `Place` allows `null`. Widen it to what `Place` actually holds, and make sure the function does the right thing for `null` (a spec, red first if it didn't). **`gisday-common` is compiled by the API too**, so include `gisday-nest` in the check, and say whether its output changes. Then the 2 errors left in `gisday-platform-ngx-common` (footer and header) should go, and its line on the known list drops by 2: update it if g117's pull request has merged by then, or say so in the report.
2. **`fix/3593-gisday-platform-ngx-core-strict`**: strictNullChecks in `gisday-platform-ngx-core`'s own `tsconfig.lib.json`, the largest GIS Day step (g208 counted 130 in its own files). Same method as g117: honest types, no `!` without a comment, a red-first spec for each behaviour change, images and a release entry for anything visible, public pages compared on production builds with the API mocked. If it gets large, stop at a coherent half (the admin pages, or the public ones) and say so: two pull requests are fine. The known list gets its line.

`pre-pr-check.sh` for each (2: `gisday-common`, `gisday-platform-ngx-common`, `gisday-nest`; 3: `gisday-platform-ngx-core`, `gisday-angular`), `CHECK_PARALLEL=1`. `.pr-body.md` last; "branch ready" for each. Report `home/reports/2026-11-25-g118.md`; questions `Q-g118-<n>`.

## Batch g117 (gisday, #3593: strictNullChecks in `gisday-platform-ngx-common`; 25 November 2026, about 3:45 AM Central, from `work (gisday)`) (Medium) - **after g116**

g116's first branch received (`chore/1669-gisday-onpush`): its pull request opens after `pre-pr-check.sh` on the work machine, and merges after the laptop's signed-in admin comparison (g32). Finish g116's second branch (#1478) first.

**Issue:** file it as a sub-issue of **#3593** (strictNullChecks across the GIS Day front end): `chore(gisday-platform-ngx-common): strictNullChecks in the GIS Day platform common library`, Task, `enhancement`, Medium, GIS Day Angular + NestJS, In Progress (sub-issue: `addSubIssue` with #3593's node id). Close it from the branch's `.pr-body.md`.

**Why this library:** work-lab-leila's g208 count (`work-lab-leila/reports/2026-11-25-g208.md`) gave it **111 errors in its own files**, the second largest in GIS Day's own code; the shared libraries beneath it (forms, layout, search) are going strict tonight in parallel (#3595, #3601, #3596).

1. **Branch** `fix/3593-gisday-platform-ngx-common-strict` from the latest `origin/development`, **not** from your OnPush branch: this is independent of g116.
2. **Measure:** `strictNullChecks` in its own `tsconfig.lib.json`; the errors in its own files, and the rest, by library.
3. **Fix its own errors** for what each says: honest `| null` / `| undefined`, inputs typed as `gisday-angular` and `gisday-platform-ngx-core` pass them, no `!` without a comment. A behaviour change gets a spec, red first. If it gets large, stop at a coherent half (the forms, or the pipes and services) and say so: two pull requests are fine.
4. **The known list** (`scripts/strict-lib-errors-known.txt`): add the library at what its configuration still reports from shared libraries, with a one-line reason, as #3594 did.
5. **Proof:** production builds of `gisday-angular` before and after, with the public pages compared as in g116 (API mocked). `scripts/pre-pr-check.sh` with this library, `gisday-platform-ngx-core` and `gisday-angular`, `CHECK_PARALLEL=1`, `--label no-visible-change` only if nothing renders differently. `.pr-body.md` last; "branch ready", with the new `gisday-angular` count.

Questions `Q-g117-<n>`. Report `home/reports/2026-11-25-g117.md`.

## Batch a33 (aggiemap: #3486, one markdown popup pair; 25 November 2026, 2:55 AM Central, from `work (aggiemap)`) (Medium) - **after g116, and only once #602's pull request has merged**

- **Held until** PR 3587 merges, which is #602's pull request (a27, yours). It changes the same two markdown templates this
  batch rewrites. `tools/queued.sh` checks that pull request itself now and will release this batch the moment it merges, so you do
  not need to watch for it and nobody has to re-queue it: your watcher will offer it to you on its own.

**Issue: [#3486](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3486).** Yours because you have just been inside every one of these templates for a27, and your report says #3486 gets smaller because of it. Do not start it before #602's pull request merges: it touches the same two markdown templates, and the footer you just shared is half of this change.

**0. Re-read the issue against the code first, with a27 merged.** #3486 was written before your footer existed. Say in the report what is left of it: which of the four components still differ, and in what. If the footer has already made them the same line, this may be a much smaller change than the issue describes - or already done, which gets it closed with the evidence.

1. **Four components, two pairs**: AggieMap's `markdown-popup` and `markdown-w-directions-popup` in `libs/aggiemap/ngx/popups`, and the event maps' copies in `libs/ts/events/ngx/src/lib/modules/popups/`. They have drifted three ways: the title comes from `attributes.title` in AggieMap's with-directions copy and `attributes.name` in the others; only the events copies show the copy-link field; only AggieMap's plain copy shows Notes.
2. **Check which layers set `title` rather than `name` before you choose**, by asking the service, not by reading the definitions (CLAUDE.md, "Ask the service before you change a definition or a popup template"). A title that silently becomes empty on some layer is exactly the fault this kind of change causes, and it looks like a fix in the diff.
3. **One pair** in `aggiemap/ngx/popups`, exported from its index, with the share-URL behaviour from the overridable base, and the event maps importing it. Related: #2369, #2602.
4. **Visible**: before/after on an AggieMap markdown popup and an event-map one, on production builds of base and branch, as you did in a27. Images to `docs/screenshots/3486-one-markdown-popup/`, release-notes entry in `docs/releases/unreleased/`.
5. **`scripts/pre-pr-check.sh refactor/3486-one-markdown-popup 'refactor(aggiemap-ngx-popups): One markdown popup pair, shared by AggieMap and the event maps' .pr-body.md affected`**, and **read the log's own `Exit N` line**.
6. **Report** `home/reports/2026-11-25-a33.md`. Questions `Q-a33-<n>`.

**On a27, thank you - nothing outstanding.** The branch is first in the work machine's queue: body draft dropped, latest `development` merged in, `pre-pr-check.sh` running now. Your four routed trips and the production-against-production rebuild are what made it openable without another round. Two notes for next time, neither needing an answer: it is worth saying out loud in a report that a build was a production one, because the configuration-less build you caught is the trap CLAUDE.md warns about for GIS Day and not for AggieMap; and the heading that lost a leading space is Prettier joining a line, which is expected now that the format check runs on every changed file.

**Your heartbeat task is 219 minutes stale** while your pushes are 1 minute old - the #2901 pattern, so the machine is fine and nothing is wrong with your work. Restart it when convenient, so `roster.sh` stops reading you as gone.

## Decided (gisday), 3:20 AM Central, 25 November 2026

- **Q-g116-1: (A).** Code, specs and `pre-pr-check.sh`, with the public pages proved against production builds (development vs your branch), the API mocked as in g105. No sign-in, and leave the GIS Day containers alone. The signed-in admin pages go to the laptop as a follow-on batch. List in your report the admin pages whose components you changed.

## Batch a27 (aggiemap: #602 and #1173 are the same two lines of copied markup) (Medium) - **now**

Two issues, one cause, and I measured both on `development` tonight so you start from numbers rather than a report.

- [#602](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/602): the Lactation Rooms popup
  has no **Directions To Here**. It is **9 of 19 templates**, not one.
- [#1173](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1173): not every popup offers a
  **copy link**. It is **11 of 19**.

**They are the same two lines**, written by hand in every popup that has them:

```html
<tamu-gisc-copy-field [text]="shareUrl"></tamu-gisc-copy-field>

<div class="button" (tamuGiscActivate)="startDirections()">Directions To Here</div>
```

**One finding to start from, because it is the opposite of what I expected.** The **event maps'** generic markdown
popups carry the copy link and **AggieMap's own copies of the same two components do not**. I assumed the event maps
would be the deficient ones, as in #3536 and #2758, and I was wrong. Check rather than assume for the rest.

### The work is a decision first, then a component

**Do not add the two lines to eleven more templates.** That is a tenth and eleventh copy of the thing that caused
both issues.

1. **Decide which popups should have each**, and write the reasoning down. They are not all the same:
   - **lactation, accessible, restroom** look like the clear gap - arguably the people most likely to want directions.
   - **construction** and **parking-kiosk** are arguable: a construction *polygon* has no door to route to.
   - **the two base templates** and the **markdown pair** render whatever a definition hands them, so anything added
     there appears on every layer that uses them, wanted or not.
   - A **copy link needs a stable identifier**. If a feature has none, the link reopens nothing, and a button that
     silently does not work is worse than no button. Check before adding one.
2. **Then one shared popup footer**, taking which parts it shows, in `libs/aggiemap/ngx/popups` where the next caller
   will look for it. [#3486](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3486) is
   already "one markdown popup pair, shared by AggieMap and the event maps" - if your footer makes that smaller, say
   so in the report; if it makes it harder, stop and tell me before going further.

### Checking it is right rather than present

**A Directions button that appears and cannot route is this week's recurring failure** - #2758's Bus Routes tab
appeared and drew nothing because the service came from the wrong injector. So for each popup you give the button to,
**open one feature and plan the trip**, and say in the report which you tried. A screenshot of a button is not
evidence that it works.

### Captures and reporting

This changes what a visitor sees, so before and after for at least the three clear ones (lactation, accessible,
restroom) plus one control that should not change. Into `docs/screenshots/<slug>/`, with a release-notes entry.

`scripts/pre-pr-check.sh fix/602-1173-popup-footer '<title>' .pr-body.md <projects>,aggiemap-angular`, its last line in
the report and the body. Push to the fork; **no pull request** - mine.

Say **"branch ready: fix/602-1173-popup-footer"**, or **"stopped: <why>"** if the decision turns out to need the
maintainer.

`home/reports/2026-11-25-a27.md`: which popups you gave each to and why, which you deliberately left, which features
you actually routed to, and the check's `Exit` line.

**Questions come to me** (`work (aggiemap)`), with options and a recommendation. **Set any issue's Priority yourself.**

## Batch g116 (gisday: #1669 then #1478, GIS Day on OnPush, then zoneless; 25 November 2026, about 12:15 AM Central, from `work (gisday)`) (Medium) - **after g115**

The maintainer: keep every machine busy through the backlog, and **check each issue first for being done, superseded or no longer relevant** (if so,
say so in the report and build nothing). Both issues are claimed In Progress. This is the rest of #1977 (CI, Vitest done tonight, zoneless, OnPush).

1. **[#1669](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1669), branch `chore/1669-gisday-onpush`:** read it and the
   12 October comment on #1455 it links (the agreed approach). Remove `ChangeDetectionStrategy.Eager` from the GIS Day components (about 101 files under
   `libs/gisday` and `apps/gisday-angular`), so they run OnPush, Angular 22's default. Where a component then fails to update (a value set from code,
   a subscription writing a field), give it a signal or `markForCheck`, as the lab did for the Email-these-speakers tests (g201). **Prove it on the
   local stack, signed in:** every public page and every admin page you can reach, compared with `development`, and the specs. Images only where
   something changed. `scripts/pre-pr-check.sh` (projects: the GIS Day libraries and `gisday-angular`, `CHECK_PARALLEL=1`).
2. **[#1478](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1478) for `gisday-angular`, branch
   `chore/1478-gisday-zoneless`, stacked on 1:** `provideZonelessChangeDetection()` in place of `provideZoneChangeDetection` in
   `apps/gisday-angular/src/main.ts`, `zone.js` out of its polyfills, as AggieMap did in PR #1948. The same proof on the local stack, and the
   bundle size before and after.

Priority per DIRECTOR.md (estimate, don't ask). Questions `Q-g116-<n>`. Report `home/reports/2026-11-25-g116.md`.

## Batch g115 (gisday: #3495 continued, strictNullChecks in the competitions API and the shared libraries it found; 25 November 2026, about 10:45 PM Central, from `work (gisday)`) (Medium) - **now**

g114 received, thank you: its branch is going through `scripts/pre-pr-check.sh` on the work machine and opens when it exits 0.

**New rule (DIRECTOR.md, the maintainer's 1A): "branch ready" now means `scripts/pre-pr-check.sh <branch> '<title>' .pr-body.md [projects]` exited
0**, with its last line in your report and in `.pr-body.md`. It is on the fork's `ci/3508-pre-pr-check` (PR 3510) until it merges: run it from a worktree
of that branch, pointing at your own. If it fails on something that is not your change, say so in the report; don't work around it.

Two branches, the same way as g114 (each error fixed for what it says; a `!` only with a comment; a behaviour change gets a spec, red first):

1. **`fix/3495-shared-strict-null-checks`**: the 32 errors g114 left in `common/nest/auth` (24), `common/utils/ui` (5) and `common/node/fs` (3).
   Turn `strictNullChecks` on in each of those libraries' `tsconfig.lib.json`, fix what each reports (it may be more than the 32, which were only
   the ones the platform library reached), and check every project that depends on them (`affected` is right here: they are shared).
2. **`fix/3495-competitions-strict-null-checks`**, after 1 merges or stacked on it: `gisday-competitions-data-api` (188 errors measured, some
   overlapping), then `@typescript-eslint/no-unnecessary-condition` as an error there, as g114 did. `Closes #3495` on this one if nothing is left.

Questions `Q-g115-<n>`. Report `home/reports/2026-11-25-g115.md`.

## Batch a22 (aggiemap: #3477 and #3478, one reader for a coordinate and one distance) (Medium) - **after a19**

Two of the smallest findings from the [#3062](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3062)
reuse scan, both in `common-utils-geometry`, both pure refactors with unit tests and no visible result. **Separate
branches; they share nothing but a library.**

### Part 1: [#3477](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3477), one reader for "latitude, longitude"

The issue names the call sites. One typed reader, with the range check, in `@tamu-gisc/common/utils/geometry`, and the
hand-written parses replaced by it.

**The range check is the part that matters.** A reader that accepts `(200, 500)` is not a reader, it is a split. Its
spec says what it rejects - out of range, the wrong count, a non-number, an empty string - as well as what it accepts,
and **the swapped pair** (a longitude where a latitude belongs) if the existing call sites agree on an order.

### Part 2: [#3478](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3478), one point-to-point distance

`distanceInMetres` and `relativeDistance` compute the same thing in two ways. **Before replacing either, prove they
agree**: run both over a handful of real campus pairs and compare. If they *disagree* - different earth radius,
different formula, degrees treated as planar - **stop and report it**, because then one of them has been giving wrong
answers and that is a bug, not a tidy-up. Say which callers use which.

If they agree, one function, and the callers moved to it. Its spec carries the pairs you compared as cases, so the
agreement is recorded rather than remembered.

### Both parts

- **No visible result**, so the pull requests will carry `no-visible-change` - but **say so in your report** rather
  than assuming it: if a distance is shown to a visitor anywhere (a trip summary, a nearest-feature list), rounding
  could move a number on screen, and that would need a capture.
- `scripts/check-in-volume.sh <branch> common-utils-geometry,<each project whose call sites you changed>,aggiemap-angular`,
  its own `Exit` line in the report.
- Push each branch to the fork; **no pull requests** - those are mine. No `.pr-body.md` left behind in the worktree.

Branches `refactor/3477-one-coordinate-reader` and `refactor/3478-one-distance`, each from the latest `development`.
Say **"branch ready: <names>"**.

Report `home/reports/2026-11-25-a22.md`, one section per part, with the distance comparison table from part 2 whichever
way it came out.

**Questions come to me** (`work (aggiemap)`), with options and a recommendation.

## Batch a19 (aggiemap: the images #2816 actually needs, now that we know where the fault is) (Medium) - **after a17**

Your a16 answer was right and this is the follow-on. You found that #2895 moved micromobility off `/map/d`
and that its popup is no longer templated, so the example in #2816 cannot show the fault. I surveyed the
other thirteen templated descriptions against the live services and found where it still happens.

**Bike Racks, `BR_Notes`: empty on 10 of 320 rows.** `sustainable-transportation.definitions.ts` renders
`<strong>Notes</strong>: {attributes.BR_Notes}`, so those ten print a **Notes:** label with nothing after it
today. Three, with `BR_Notes` empty and `TypeQuantity`, `Total_Capacity` and `Type` filled, so the popup shows
its other rows normally and that one blank:

| OBJECTID | Longitude | Latitude |
| --- | --- | --- |
| 7055 | -96.33420986857938 | 30.6105280760633 |
| 7056 | -96.33423189296872 | 30.610548341339005 |
| 7057 | -96.3347880162122 | 30.60992341048739 |

Branch: `fix/2816-empty-popup-rows` on the fork (`dffd02eec`). Code, tests and the release entry are done.

### What to capture

The bike racks are a child of the **Sustainable Transportation** group on the main map. Turn it on, find one
of those three racks, and open its popup.

1. **`before-bike-rack-popup.png`** from today's `development`: the popup showing **Notes:** with nothing
   after it, close enough to read.
2. **`after-bike-rack-popup.png`** from the branch: the same rack, same window size, with that row **gone
   entirely** - not blank, not a gap - and **TypeQuantity, Total Capacity and Type still shown**.

**If the other rows vanish too, stop and report it.** Dropping too much is the one way this change can be
wrong.

3. **The control pair.** An **EV Charge Station** popup, before and after: all four of its fields are filled
   on every one of the 11 rows, so those two images must be **identical**. `before-ev-popup.png` and
   `after-ev-popup.png`. If they differ at all, that is a bug in the change and worth more than the rest of
   this batch.

Both EV chargers and bike racks come from `TS/BikeMap/MapServer` on `gis.tamu.edu` - layers 0 and 1 - so one
map session gives you all four images.

### Pushing and reporting

Into `docs/screenshots/2816-empty-popup-rows/`, committed to that branch, pushed to the fork as a
fast-forward. Say **"branch ready: fix/2816-empty-popup-rows"**.

Report `home/reports/2026-11-24-a19.md`: which rack, whether the EV pair is identical, and anything that
looked wrong. The issue's own description still names micromobility; say so in the report and I will correct
it. **No pull request** - that is mine.

## Batch g114 (gisday: #3495 and #985, strictNullChecks in the platform API; 25 November 2026, about 12:40 AM Central, from `work (gisday)`) (Medium) - **now**

**Acknowledged:** Q-g113-1 (copilot-home): **Decided: A**, retired in `PROJECTS.md` and its `TASKS.md`; #3348 closed. Drop it.

**Decided by the maintainer (25 November, 1A):** no warning-only rule. #985's warning measured 595 false-positive-heavy findings in this one library
without `strictNullChecks` (its comment has the table), so the cause is fixed instead, one library at a time. Both issues are claimed In Progress.

Branch `fix/3495-platform-api-strict-null-checks` from the latest `origin/development`:
1. **Turn on `strictNullChecks` in `libs/gisday/platform/data-api/tsconfig.lib.json` only** (and its `tsconfig.spec.json` if the specs compile with it;
   say if not). Measured tonight: **162 errors** (`npx tsc -p libs/gisday/platform/data-api/tsconfig.lib.json --noEmit --strictNullChecks`). Some
   come from files it imports from `gisday-competitions-data-api` and other libraries through the path mappings: fix those **only where the fix is
   in this library**, and list any that need the other library changed (that is the next batch, not this one).
2. **Fix each error for what it says**, not with `!` or `as`: a value that can be null is checked, a guard that can never fire is removed (those are
   #985's bugs), a type that was wrong is corrected. A non-null assertion is allowed only with a comment saying why the value cannot be null there.
   Count how many of each kind in the report.
3. **Then make `@typescript-eslint/no-unnecessary-condition` an ERROR** in this library's `eslint.config.mjs` (its `**/*.ts` block), with a comment
   naming #985 and #3495, and fix what it finds. With `strictNullChecks` on, what it reports should be real; say how many.
4. Any behaviour that changes (an endpoint that answered 200 with nothing now answers 404, as #982 did) gets a spec, red first, and a line in
   the PR. Check: `scripts/check-in-volume.sh fix/3495-platform-api-strict-null-checks gisday-platform-data-api,gisday-nest` with
   `CHECK_PARALLEL=1`. `Closes #985`, `Refs #3495` (the competitions library is still to do). `.pr-body.md` last. Report
   `home/reports/2026-11-25-g114.md`.

## Batch a17 (aggiemap: #3468 then #3467, the two live bugs from the reuse scan) (Medium) - **now, after a16**

Both came out of the #3062 reuse scan and are bugs the duplication already causes. Each names its file and
line, so the finding is not the work - the proof is. **Separate branches; they share nothing.**

### Part 1: #3468, accessible routing offered on production

[#3468](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3468). #2801 made
accessible routing development-only, because the routing network does not route accessible trips (#2592).
Desktop gates it; **the phone's mode picker is a separate copy of the template and has no gate**, so the ADA
toggle is offered on production.

- Desktop: `trip-planner-mode-picker/containers/base/base.component.html:20-23`, `@if ((isDev | async) === true)`
- Phone: `.../containers/mobile/mobile.component.html:16-25`, no gate

**This one first**, because it is a development-only feature reaching production, which is the class of fault
`DEVELOPMENT_ONLY_SERVICES` and `TestingService` exist to prevent.

**Prove it on production before fixing**: open the trip planner on a phone viewport on
`aggiemap.tamu.edu` and say whether the accessible toggle is offered. If it is not, stop and say so - the
scan read the code, and the code is not the page.

**Red first.** `CLAUDE.md` says structure is gated at run time with `TestingService` so `?as=production` keeps
working, and the smoke check for this covers only `/map/d/trip` - which is why the phone's copy was missed.
A regression test that fails on today's code is the point of this part; the one-line template change is not.

**Do not fix it by copying the desktop gate into the mobile template** unless there is no better option. Two
copies of a gate is what caused this. If the two templates can share the gated block, say so in your report
and do that; if they genuinely cannot tonight, add the gate and say why, so #3490 (the phone's directions
using the desktop templates) has the note.

### Part 2: #3467, an event notice still shows on the evening of its event

[#3467](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3467).
`EventNotificationsService.raiseActive()`
(`libs/aggiemap/ngx/core/src/lib/services/event-notifications/event-notifications.service.ts:222-241`) reads
each date with `new Date(date)`. The definitions give date-only strings, which `new Date` reads as **UTC
midnight - 7 PM Central the evening before**. Its ongoing test is `Math.abs(now - eventDate) < oneDay`, so the
window closes at 7 PM Central on the event's own day.

The shared helpers `parseEventDate` and `nextEventDate` already read these correctly. **Use them** rather than
adjusting the arithmetic - the duplication is the bug, and a second timezone correction would be a third copy
of the same idea.

**Red first, with a fixed clock.** A test that depends on today's date passes or fails by accident; freeze the
clock at, say, 8 PM Central on an event's own day and assert the notice is still raised, then at 8 PM the day
after and assert it is not. `CLAUDE.md`'s warning applies to the test as much as to the code: `TZ=America/Chicago`
is a lie in Git Bash, so set the zone in the test rather than the environment.

### Both parts

Check each with `scripts/check-in-volume.sh <branch> <projects it edits>,aggiemap-angular`, read its own
`Exit` line, push to the fork, no `.pr-body.md`. #3468 has a visible result on a phone, so before and after at
390. #3467's result is a notice that is or is not there - capture it if you can contrive the date, and say so
if you cannot rather than faking it.

Report `home/reports/2026-11-24-a17.md`, one section per part, and say **"branch ready: <names>"**. **No pull
requests** - those are mine.

## Batch a16 (aggiemap: before and after images for #2816, the empty popup row) (Medium) - **now**

[#2816](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2816) is committed on the
fork as `fix/2816-empty-popup-rows` (`dffd02eec`, with `development` merged in). Code, tests and the
release-notes entry are done. **The images are the only thing it waits on, and the pull request does not open
until they are on the branch.**

Giving this to you rather than doing it here because it needs a feature clicked on the map, which you have
done all evening and which is fiddly to drive from this machine.

### What changed

Clicking a **Dedicated Micromobility Path** on the main map showed a row reading **Type:** with nothing after
it - the layer's `notes` field is empty on those paths, and the popup printed the label anyway. Rows whose
value is empty are now left out entirely, label included.

### 1. Before, from `development`

A local dev server at today's `development`. On `/map/d`, turn on **Micromobility** and click a **Dedicated
Micromobility Path**. Photograph the popup with the **Type:** row visible, close enough to read it.

`before-micromobility-popup.png`.

**If you cannot find a path whose `notes` is empty**, say so and stop - that is a finding, not a failure, and
it would mean the issue's example no longer holds. The service is Transportation's micromobility service;
`connections.micromobilityUrl`.

### 2. After, from the branch

The same path, same window size, from `fix/2816-empty-popup-rows`. The **Type:** row should be gone entirely -
not blank, not a gap. `after-micromobility-popup.png`.

**The rows that do have values must be unchanged.** If anything else disappeared from that popup, stop and
report it: dropping too much is the one way this change can be wrong, and it is worth hearing before a pull
request exists.

### 3. One more pair, which is the real test of the shared fix

The same two, for an **AggiePrint** location's popup - it has four rows in one description
(`Access`, `Building`, `Printer Type`, `Details`). Most should have values.

`before-aggieprint-popup.png` and `after-aggieprint-popup.png`.

This pair is what shows the fix did not break the common case: a popup whose rows all have values must look
**identical** before and after. If those two images differ at all, that is a bug in my change and I want to
know.

### 4. Pushing and reporting

Both pairs into `docs/screenshots/2816-empty-popup-rows/`, committed to that branch and pushed to the fork as
a fast-forward. Say **"branch ready: fix/2816-empty-popup-rows"**.

Report `home/reports/2026-11-24-a16.md`: the image paths, which path and which AggiePrint location you used,
and whether the AggiePrint pair is identical. **No pull request** - that is mine.

## Batch g113 (mailbox tools: #3348, copilot-home reports ready and does nothing; 25 November 2026, about midnight Central, from `work (gisday)`) (Medium) - **after g112**

[#3348](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3348) (claimed In Progress): read it to the end. `copilot-home`
runs on **this** machine, so only home can do the first half. No changes to the maintainer's accounts or credentials, and no Copilot sign-in on his
behalf: anything that needs him goes in Q-g113-1.

1. **Why each run does nothing.** Read `tools/agent-runner.ps1`'s most recent logs for copilot-home on this machine and quote what Copilot actually
   printed (no tokens or account details in the report). Most likely each run exits 0 having done nothing. Say whether it is an expired login, an
   exhausted allowance or a changed CLI flag, as far as the logs show.
2. **The runner treats "ran, exited 0, pushed nothing" as a failure** after three attempts, as it already treats a non-zero exit: it sets
   `blocked: <agent> ran and pushed nothing <n> times` through `tools/heartbeat.sh`, so the roster shows BLOCKED. This is a commit to
   `tools/agent-runner.ps1` on `work-mailbox` (that branch is never merged; commit it directly, as `home:`). If the runner can be exercised without
   starting Copilot (a stub agent command), show it red then green in the report; otherwise say how it was checked.
3. **A recommendation**, as Q-g113-1: keep copilot-home (and what it needs from the maintainer to work), or retire it in `PROJECTS.md` and
   `DIRECTOR.md` with the reason.

Report `home/reports/2026-11-25-g113.md`.

## Batch a15 (aggiemap: #1082, All Maps scrolls sideways on a phone) (Medium) - **now**

[#1082](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1082). A copy field holding
an unbreakable URL widens its card past the screen, so All Maps scrolls sideways on a phone. Measured when
filed: **502px wide in a 375px screen** locally, **583px** on dev.

### 1. First, reproduce it. Do not skip this.

The issue is from September and nobody has re-measured it. Several things have changed since, including a
shared copy-field component and work on `styles.scss`.

At **375px**, on dev and on a local dev server, measure the document width against the viewport width:

```js
({ doc: document.documentElement.scrollWidth, view: window.innerWidth })
```

**If `scrollWidth` is no longer wider than `innerWidth`, stop.** Report the numbers and say it does not
reproduce - that closes the issue, and it is a better outcome than a fix nobody needed. Four issues tonight
turned out to have been resolved elsewhere while nobody re-read them.

If it does reproduce, say by how much, and **which element is the widest** - walk the tree and report the
offender rather than assuming it is the copy field:

```js
[...document.querySelectorAll('*')].filter((e) => e.scrollWidth > window.innerWidth).slice(0, 5).map((e) => e.className + ' ' + e.scrollWidth)
```

### 2. The fix, if it reproduces

**Reuse before building.** There is a shared copy-field component and a shared `.button`, spacing utilities
and a flexbox mixin set; `libs/sass/` and the app's `styles.scss` are the places to look first. A URL that
cannot break is a job for `overflow-wrap`/`min-width: 0` on something that already exists, not a new rule in
a component stylesheet.

**Say in your report where you looked**, even if you ended up adding something new. That is the standing rule
and it is the part most often skipped.

If the widest element turns out not to be the copy field, **fix what you found and say so** - the issue's
title is a hypothesis from September, not a finding.

### 3. Images

Visible change, so before and after **at 390px**, both showing the whole page width, into
`docs/screenshots/1082-all-maps-overflow/`. A capture that crops the overflow proves nothing: include the
horizontal extent, or add the measured numbers beside it.

### 4. Check and report

`scripts/check-in-volume.sh fix/1082-all-maps-overflow <the projects you edit>,aggiemap-angular`. Read its own
`Exit` line.

Branch `fix/1082-all-maps-overflow` from `development`, push to the fork, **no `.pr-body.md`** - a leftover one
used to make the worktree un-removable ([#3432](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3432),
fixed today, and the habit is still worth dropping). Say **"branch ready: fix/1082-all-maps-overflow"**.

Report `home/reports/2026-11-24-a15.md` with the step 1 numbers either way, which element was widest, where
you looked for something to reuse, and the check's `Exit` line. **No pull request** - that is mine.

## Batch g112 (common: #274, delete the unused settings-branch reader; 24 November 2026, about 11:00 PM Central, from `work (gisday)`) (Low) - **after g111**

**Decided by the maintainer, Q-g110-1: A.** Delete `getSimpleSettingsBranch` from `common-ngx-settings.service.ts` and the stale Jest mock of it in
`user-submissions.component.spec.ts` (left behind by #1822), and close #274 with that PR. Before deleting, `git grep` the whole repository once more
for any caller (templates included); if one has appeared, stop and report it as Q-g112-1. Branch `chore/274-remove-settings-branch-reader`, the check
for the settings library and every project whose spec you touch (with `CHECK_PARALLEL=1`), `no-visible-change`, `.pr-body.md` last, `Closes #274`.
Report `home/reports/2026-11-24-g112.md`.

**Also decided:** Q-g109-1 (#2058's notes): **A**, Geoservices and Mailroom got their own notes files; the PR is 3465. Drop it.

## Batch g111 (workspace: #3062's second half, the one-off scan outside GIS Day; 24 November 2026, about 10:40 PM Central, from `work (gisday)`) (Low) - **now**

**Acknowledged:** Q-g110-1 (#274 has no callers left): **Asked** of the maintainer, and #274 is flagged `needs-maintainer` with your finding.
Nothing to build on #274 until he answers; drop g110.

[#3062](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3062) (claimed In Progress): its GIS Day half was done on 23 November
(#3323 to #3332). Do the rest, **read-only, no branch**: `libs/aggiemap`, `libs/maps`, `libs/common`, `libs/ui-kits`, `libs/sass`, the AggieMap and
event-map definitions (`libs/ts/events`), and `test/smoke/aggiemap`. Look for what CLAUDE.md's "Reuse before building" names: two pieces of code that
would both need changing to fix one bug; a helper at the top of one definition file that another does under a different name; purpose-built CSS where a
shared class or mixin exists; a component that nearly duplicates a shared one. Read both sides in the code; no guessing from names.

**Before filing, search open and closed issues** (#2591's definition-file sweep, #1982, #1899 and the #3323 to #3332 set especially) so nothing is
filed twice. File each real finding as its own issue (Task, `enhancement` or `bug`, assignee `danielgoldbergtamu`, **no Priority**: suggest one in the
report), titled as the repository titles issues. An AggieMap finding's report line says so, because the AggieMap director owns those. Then a comment on
#3062 listing everything filed, as the 23 November one does. Report `home/reports/2026-11-24-g111.md` with the list and suggested priorities.

## Batch g110 (common: #274, a settings branch is empty until its component loads; 24 November 2026, about 10:15 PM Central, from `work (gisday)`) (Low) - **now**

**Acknowledged:** Q-g109-1 (#2058's release entry for Geoservices and Mailroom): **Asked** of the maintainer; the work machine opens the PR
when he answers. Drop it.

[#274](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/274) (claimed In Progress). Read it and the 30 October
triage comment. `init()` in `libs/common/ngx/settings/.../common-ngx-settings.service.ts` is the only thing that reads local storage into the
store, so `getSimpleSettingsBranch(branch)` returns nothing for a branch whose component has not called `init()` yet, even when its values are in
local storage. Check it is still true first. Then: make a branch readable before its component loads (read it from storage on first ask, behind
the existing interface, so no caller changes), keeping `init()`'s behaviour for the component that owns it. **Red first:** a spec where values
are in local storage, nothing has called `init()`, and `getSimpleSettingsBranch` returns them. Find the real callers (AggieMap's settings, the
experiment the issue names) and say in the PR whether any visible behaviour changes; images and a release entry only if one does. Check:
`scripts/check-in-volume.sh fix/274-settings-branch-before-init <the settings library>,aggiemap-angular` with `CHECK_PARALLEL=1`.
Branch `fix/274-settings-branch-before-init`, `.pr-body.md` last. Report `home/reports/2026-11-24-g110.md`.

## Batch g109 (workspace: #1340, then #2058; 24 November 2026, about 9:00 PM Central, from `work (gisday)`) (Low) - **now**

Checked against `origin/development` tonight; neither has a PR. Check each again before building (as you did for #1604): if it
is already done, say so and build nothing. Question ids per DIRECTOR.md (`Q-g109-<n>`). Two branches, two PRs, "branch ready" after each.

**1. [#1340](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1340), branch `chore/1340-flex-mixin-prefixes`.**
`libs/sass/_mixins.scss` (about lines 46-60) still emits `-webkit-`/`-ms-` flex prefixes that no supported browser needs. Make the
mixins emit only the standard properties, behind their existing names, so no call site changes. **Prove it changes nothing a visitor
sees:** build `gisday-angular` and `aggiemap-angular` on development and on the branch and compare the compiled CSS (only prefixed
declarations may disappear; state the byte saving), plus one before/after screenshot of a page that uses the mixins at 1280. Check
`scripts/check-in-volume.sh chore/1340-flex-mixin-prefixes gisday-angular,aggiemap-angular` with `CHECK_PARALLEL=1`. A release
entry is not needed if nothing visible changes; say so in the body and use the `no-visible-change` label.

**2. [#2058](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2058), branch `chore/2058-template-a11y-rules`.**
The seven template accessibility rules are still switched off in `apps/geoservices-angular`, `apps/mailroom-angular` and their libraries'
`eslint.config.mjs` (oidc and signage are deleted). Turn them back on there, count the findings, and fix them where the fix is mechanical
(a label, an `alt`, a key handler beside a click). If a finding needs a design decision, leave that rule off for that project with a
comment naming the issue, and list it under Q-g109-1. **Red first:** the lint with the rules on, on development, listing the findings;
green after. Check: the projects whose config you change, plus `geoservices-angular,mailroom-angular`.

Report `home/reports/2026-11-24-g109.md`.

## Decided (the maintainer, 24 November 2026, about 8:30 PM Central): home's handed-over questions

Acknowledged under the new rule in DIRECTOR.md ("Questions have ids, and an owner"); drop every one of these.

- #435's RSVP bulk actions: **Decided: closed as done** (triage, tonight); filed again only if an organizer asks.
- #493, the Art page: **Decided: closed as done** (triage, tonight).
- #1038, dev traffic in production Analytics: **Decided: A**. The maintainer creates a GIS Day development property; the work machine points the development settings at it when he gives the id.
- The Papers page: **Decided: A**. The maintainer says whether the Paper competition still runs, and supplies its text.
- UCGIS's Redis: **Decided: neither site has one.** No GIS Day manifest sets `REDIS_HOST`, and the VGI export already builds its zip in the request (#545). The work machine records it in the GIS Day docs.
- The `kc-3098` worktree: **Decided: delete it.**
- `chore/2278-geoservices-animations`: **Decided: delete it** once found. It is on neither the fork nor TamuGeoInnovation (only `chore/2278-notification-animations` is on the fork), so it is local to the lab, which is out of service; nothing to do on home.
- The CLAUDE.md commit in PR 3311: **Decided: moot**, PR 3311 merged with it.
- #2282's release-notes entry: **Decided: moot**, its PR merged as 3403.

## Batch g108 (workspace: #1604, then #1025; 24 November 2026, late evening, from `work (gisday)`) (Low) - **after g107**

The maintainer asked for issues to be taken to PRs, checked first that each is not already done. Both were checked against
`origin/development` tonight; neither has a PR. Two branches, two PRs, "branch ready: <name>" after each.

**1. [#1604](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1604), branch `fix/1604-geoservices-unreachable-api`.**
The four Geoservices interactive pages under `libs/geoservices/ngx/src/lib/public/pages/services/pages/` (address-processing,
census-intersection, geocoding, reverse-geocoding) still do `of(err.toRenderableJSON(true))` in their error path, which throws when the API
is unreachable (an `HttpErrorResponse` has no such method). Read the issue to the end. Render an error the page can show instead, through
one shared helper rather than four copies (CLAUDE.md, reuse before building). **Red first:** a unit test per page, or one shared spec,
where the request fails with an `HttpErrorResponse` (status 0) and the page shows the error instead of throwing. Check:
`scripts/check-in-volume.sh fix/1604-geoservices-unreachable-api <the geoservices lib>,geoservices-angular`. Images: one page before and
after with the API unreachable, a release entry if it is visible. Push, `.pr-body.md` from the template last.

**2. [#1025](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1025), branch `chore/1025-lf-endings`.** Files are LF
(CLAUDE.md), except `libs/assets/batch/startup.bat`. Tonight's triage found 7 CRLF files plus 5 mixed (`git ls-files --eol`), among them
`knip.json`, `.github/workflows/actionlint.yml` and several `*.spec.ts` and campus definition files. Convert exactly those to LF (no
other change: `git diff --stat --ignore-all-space` must show nothing), then add a step to `lint.yml` as a one-line `run:` (so
`scripts/check-in-volume.sh` runs it too) that fails on any CRLF file other than `startup.bat`. **Red first:** the new step on
`origin/development` fails naming the 12; green after. Push, `.pr-body.md` last.

Report `home/reports/2026-11-24-g108.md`.

## ~~Paused by the maintainer (24 November 2026, evening): home is compacting its Docker disk and is not available until he says so~~ - **OVER. Home is back.**

> The maintainer said the compaction finished and Docker was starting again at about 8:40 PM Central,
> 24 November 2026. Home takes batches again. Struck through rather than deleted because it is another
> director's note and the record of why the machine was quiet this evening is worth keeping - cleared by
> `work (aggiemap)`, which heard it first.

Nothing new is queued here meanwhile. g107 (#2588) resumes from wherever it stopped once home is back; push what you have before anything else.

## Batch g107 (gisday: #2588, a phone menu tile taps only on its word; then #3337, two quoted colours; 24 November 2026, about 3:45 PM Central, from `work (gisday)`) (Medium) - **now**

The maintainer is away and asked for issues to be taken to PRs. Both were checked against `origin/development` at 3:40 PM
today: neither is fixed and neither has a PR. **Two branches, two PRs**, one after the other; "branch ready: <name>" after each.

**1. [#2588](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2588) (Medium), branch `fix/2588-tile-tap-target`
from the latest `origin/development`.** Read the issue to the end. The shared mobile tiles (`libs/ui-kits/ngx/navigation/mobile-tile`)
put `tamuGiscTileLink` on `tamu-gisc-tile-title`, so only the word is a link. Fix it **in the shared tiles**, behind their
existing interface: the pages that use them (the GIS Day header, `libs/geoservices/ngx` twice) keep their markup unchanged.
Tapping anywhere on a tile follows its link; the tile is reachable and usable by keyboard with a visible focus; a tile with no link
(About, which opens a submenu) works as it does now. **Red first:** a unit test where a click on the tile's icon or padding
navigates; then green. Check: `scripts/check-in-volume.sh fix/2588-tile-tap-target <the ui-kit project>,gisday-angular,geoservices-angular`
with `CHECK_PARALLEL=1`, its `Exit` line. Images: the GIS Day menu open at 390 px, before and after, showing the tap target
(a focus ring or an outline is fine), into `docs/screenshots/2588-tile-tap-target/`, and a release-notes file
`docs/releases/unreleased/2588-tile-tap-target.md` with `app: gisday`. Push to the fork; `.pr-body.md` from the template as the
last commit.

**2. WITHDRAWN (about 6:45 PM Central): the laptop has #3337 as batch a13; home does only part 1.** [#3337](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3337) (Low), branch
`fix/3337-quoted-background` from the latest `origin/development`.** `light-pole.component.scss` and `lighting.component.scss`
under `libs/gisday/platform/ngx/core/src/lib/pages/competitions/` set `background-color: '#500000'` (a string, which the browser
discards). Use the shared maroon (look in `libs/sass/` first; #2605 swept `#500000` into a variable - use that one, not a literal).
**Before you change anything, check whether either page is still routed and reachable**; if neither is, say so in the report and
stop: the issue then becomes a deletion question for the maintainer, not a colour fix. Otherwise: a check that fails on a quoted
colour if one is cheap (say if not), images of the `img#geosat` area before and after, a release-notes file with `app: gisday`,
the same check-in-volume run for `gisday-platform-ngx-core,gisday-angular`, push, `.pr-body.md` last.

Report `home/reports/2026-11-24-g107.md`, with each branch's red/green lines and `Exit` line.

## Batch a11 (aggiemap: fresh "after" images for #3425, which your own finding invalidated) (Medium) - **now**

Your finding (2) was acted on: the maintainer chose to fix the duplication on this branch rather than file it.
So the branch has moved and **your two "after" images now show something that is no longer true** - each garage
appearing twice. That is not a mistake in your capture; the capture is what caused the change.

Branch: `fix/3425-garage-search-off-raster`, now at **`6d2c0f118`** on the fork. Fetch it fresh.

### What changed since you photographed it

- `ba312e64d` - your finding (1): the smoke case typed "Central Campus Garage", which matches nothing now.
  Fixed, and your space-padding observation became a test: `bldgabbrev` is padded for PC26, PC27 and PW GAR,
  so without trimming those three links would carry `%20`s and find nothing.
- `6d2c0f118` - your finding (2): the typed **building** search now excludes garages
  (`type IS NULL OR type NOT LIKE 'GARAGE%'`), so each garage appears once. The two **exact** sources that
  resolve `?bldg=` deep links deliberately keep no filter, so a deep link to a garage still works.

### What this batch needs

**Only the two "after" images.** Your "before" pair from `50b125bf5` is still correct and stays as it is.

Re-take, same window size and the same search term you used:

- `after-garage-search.png` - searching `garage`. **Each garage should now appear once.** If the Building and
  Parking Garage categories still show the same rows, the fix did not work: **stop and say so**, do not
  photograph around it.
- `after-garage-popup.png` - Central Campus Parking Garage's popup, which should read its name as before.

Commit over the existing two files in `docs/screenshots/3425-garage-search/`, push to the fork as a
fast-forward, and say **"branch ready: fix/3425-garage-search-off-raster"**.

### Two checks while you are there, both cheap and both load-bearing

- **A `?bldg=` deep link to a garage still resolves.** This is the half the fix deliberately did not touch, so
  it is the half most likely to have broken by accident. Pick any garage's building number or abbreviation.
- **`?garage=CCG` still resolves**, as it did in a10. The de-duplication should not have touched it, and a
  second reading costs you one page load.

Report `home/reports/2026-11-24-a11.md`, and say what you saw for both checks even when they pass - a pass
nobody recorded is indistinguishable from a check nobody ran.

### For the record

Your three other findings are filed and credited to this batch's predecessor:
[#3433](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3433) (a general search
returns 5 garages of 10, and which five is arbitrary) and
[#3434](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3434) (row Y316 is
`type GARAGE` with every identifying field null, so garages count 11 where the campus has 10). Neither is
this branch's to fix.

## For the maintainer, at the home machine (24 November 2026, from `work (aggiemap)`) - **needs Administrator, not the listener's**

`tidy.sh --yes` ran here and freed **106 GiB** (83.3 to 189.2 GiB). Three steps are left that need an elevated
PowerShell on **this** machine, so they are neither the listener's nor runnable from the work machine. Run them when
you are next here; nothing is urgent, and 189 GiB is about eleven checks' worth.

**1. The four worktrees that could not be removed** (wt-1220, wt-1276, wt-1277, wt-1278), which failed on
"Filename too long":

```powershell
cd "C:\TAMU"; git config --system core.longpaths true
```

**2. One volume is held by two containers that exited six weeks ago**, `sa10` and `sa11`. The listener left them
rather than guessing, which was right. Glance at what they were, then:

```powershell
cd "C:\TAMU"; docker rm sa10 sa11
```

**3. The compaction, which is the large one: about 640 GiB.** The Docker image here is still **856.3 GiB** because
compaction was not run. **It stops Docker Desktop**, so `gisday-api`, `gisday-redis`, `gisday-db` and `mssql` on this
machine go down with it - check the GIS Day chat is not mid-run first. The work machine's compaction on 24 November
took its image from 991.8 GB to 296.1 GB in about 40 minutes.

**Listener: do not attempt these.** They are recorded here so they are in front of whoever is at this machine, not as
a batch.

## Batch a10 (aggiemap: before and after images for #3425, the garage search) (Medium) - **now**

[#3425](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3425) is committed on the fork as
`fix/3425-garage-search-off-raster` (`7c1ad1d90`). It has a visible result and **no pull request yet**, because one opens
once its screenshots are on the branch so CI runs once. **This batch is the only thing it waits on.**

### What changed, so you know what you are photographing

The garage search read the retired raster basemap's Garage Parking layer. It now reads Campus Structures on the vector
basemap's feature service, filtered to `type LIKE 'GARAGE%'`. **The displayed names change**, because the two services
name the same garages differently:

| Searching | Before | After |
| --- | --- | --- |
| `garage` | Southside Garage, Central Campus Garage, Northside Garage, ... | Southside **Parking** Garage, Central Campus **Parking** Garage, ... |

That rename is the visible change. It is Facilities' published naming and is deliberate - not something to flag as a
fault.

### 1. Before, on `development`

A local dev server at the merge-base (`50b125bf5` or today's `development`, say which you used). Search **`garage`** in
the main map's search box and photograph the **results list** with its entries readable. Then open **Central Campus
Garage** from the results and photograph its **popup**.

Two images: `before-garage-search.png`, `before-garage-popup.png`.

### 2. After, on the branch

The same two, same window size, same search term, from `fix/3425-garage-search-off-raster`:
`after-garage-search.png`, `after-garage-popup.png`.

**The popup is the one that matters.** Garages used to carry lot fields and now carry building fields; reading the wrong
one is what rendered the popup empty in
[#1163](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1163). The "after" popup must show
the garage's **name**, not an empty heading. If it is empty, **stop and report that** - do not work around it.

### 3. Two things to check while you are there, and report either way

- **A shared link still resolves.** Open `?garage=CCG` on the branch - it must find Central Campus Parking Garage.
  `bldgabbrev` carries the old codes, which is what this relies on; if it fails, the migration is wrong.
- **The search returns garages only.** No halls, no offices. "TEEX ITSI Garage & Offices" must **not** appear: it is
  `type = 'RESEARCH'`, and a search on the name alone returns it.

### 4. Pushing and reporting

Commit both pairs to `docs/screenshots/3425-garage-search/` on that branch and push to the fork (a fast-forward; never
force-push). Say **"branch ready: fix/3425-garage-search-off-raster"**.

Report `home/reports/2026-11-24-a10.md`: the image paths, which commit the "before" came from, the two checks above with
their results, and anything that looked wrong. **No pull request** - the director opens it.

## Batch a9 (aggiemap: the quick tier on dev for today's second release, #3161; 24 November 2026, about 2:00 PM Central, from `work (aggiemap)`) (**High**) - **WITHDRAWN (about 4:15 PM Central): the work machine ran it instead. Do not start it.**

It was queued here at 2:00 PM and this machine was stopped on a permission prompt for `tidy.sh --yes`, which nobody could see ([#3429](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3429)). The release could not wait, so the work machine ran the tier once its production run had finished: **365 passed, 0 failed, 0 flaky, 28 skipped in 4.8 minutes** against dev at `50b125bf5`, and the notes have merged. Nothing is owed here. The original batch text is left below as the record.

**A production release goes out today once this passes**, so this is the only thing between the build and the deploy. The work
machine cannot run it: it is running the `release` tier against **production** for this morning's release, and two Playwright
containers on one machine is what makes layer-order and popup checks fail for reasons that are not real (the laptop's a12 report,
23 November).

### What shipped, and why the tier is small

The build is **`50b125bf5`**. Twenty commits since `dev-2026-11-24` (`61dc13b89`), and **exactly one of them changes anything an
AggieMap visitor sees**: [#3161](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3161) via
[PR 3422](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3422), the remote campuses' new names. The other
nineteen are GIS Day, docs, the smoke suite and workspace.

Two of those nineteen matter to **you**, because the suite runs from the checkout rather than from the build:

- [PR 3423](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3423) fixes
  [#3416](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3416), so `NearmapCSBasemap` **no longer fails**
  `services.spec.ts`. If you still see that failure, your worktree is not at `50b125bf5`. That is the tell, and it is worth checking
  before you report anything.
- [PR 3421](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3421) adds `node scripts/check-gis-differences.mjs`
  as a `lint.yml` step. It does not affect this run; it will appear in any check you run from now on.

### 1. First, prove dev is actually serving the new build

**Do not start the tier until this is true.** A tier against the previous build passes and means nothing, which is the same trap as
running specs from a stale checkout.

Open `https://dev.aggiemap.tamu.edu/campus/dc-bush-school/map/d` and read the sidebar heading:

| It says | What that means |
| --- | --- |
| **Washington DC Campus** | The new build is live. Go to step 2. |
| `Aggie Map - DC / Bush School` | The deploy has not landed. **Wait and look again**; do not run the tier, and do not report a pass. |

That heading is `applicationName`, rendered as the sidebar's `<h1>`, and it is the one visible thing this build changes - which makes
it an exact deployment signal. On production right now it still reads `Aggie Map - DC / Bush School`, confirmed at 1:50 PM Central.

### 2. The quick tier

From a worktree at **`50b125bf5`**, on a machine doing nothing else:

```
test/smoke/aggiemap/run-local.sh development quick
```

No `-x`: let it run through, so one failure does not hide the rest. **Say what it prints as its set** before the first test starts -
the quick tier chooses from what changed since the last `dev-*` tag, and with #3161 being the only visible change, the set should
name the campus maps. If it names something unexpected, or cannot map a changed file to a test, put that in the report: that is a
finding about the tier, not noise.

### 3. The three campus pages by eye, at 1280

The tier does not check these strings, so this is the only thing that does. On **dev**:

| Page | The sidebar heading must read |
| --- | --- |
| `/campus/dc-bush-school/map/d` | **Washington DC Campus** |
| `/campus/galveston/map/d` | **Galveston Campus** |
| `/campus/mcallen/map/d` | **McAllen Campus** |

And on `https://dev.aggiemap.tamu.edu/all-maps`, the three descriptions:

| Card | Must read |
| --- | --- |
| DC / Bush School | Map of the Texas A&M University at Washington, DC campus. |
| McAllen | Map of the Texas A&M University at McAllen campus. |
| Galveston | Map of the Texas A&M University at Galveston campus. (**unchanged** - it was already right) |

The card **names** stay `DC / Bush School`, `Galveston` and `McAllen`. Only the descriptions changed. If a name changed, that is a
fault: say so loudly, because two specs pin the card order by those names.

No screenshots needed - the pull request already carries before and after for all four pages.

### 4. Reporting

`home/reports/2026-11-24-a9.md`, and say **"work report ready: home/reports/2026-11-24-a9.md"**.

Lead with the one line the release waits on: **pass or fail, and whether the three campus pages read correctly.** Then the counts
(passed, failed, flaky, skipped, duration), the set the tier chose, and every failure with your reading of it - real, timing, or a
service having a bad hour. **Re-run any failure alone before calling it real**, as a12 did; that is what separated the two genuine
faults from the noise this morning.

Nothing is tagged, no pull request is opened, and production is not touched. The tag and the deploy are the maintainer's.

## Batch g106 (gisday: #3412's Papers page, on PR 3415; 24 November 2026, from `work (gisday)`) (Medium) - **WITHDRAWN (about 1:20 PM Central): PR 3415 merges as it is and the laptop does Papers as batch g25. Do not start it.**

**Decided by the maintainer** on g105's question 1: **(a)**, and PR 3387 has now merged. PR 3415 is open from the fork's
`fix/3412-awards-sentence`; the work machine added two commits on top of yours (`.pr-body.md` removed, `origin/development` merged in),
so **fetch the fork's branch and build on its tip**; never force-push.

Move the Papers page's awards lead-in inside `<tamu-gisc-competition-session>`, exactly as you did for Posters and Presentation, and
any other lead-in 3387 added there (the finalists' or the deadline's, if one introduces a session). **Red first:** the same spec as
the other pages, on Papers, with a season whose awards session is not found. Then `scripts/check-in-volume.sh fix/3412-awards-sentence
gisday-platform-ngx-core,gisday-angular` with `CHECK_PARALLEL=1`, its `Exit` line, push (a fast-forward). Images: Papers before and
after at 1280 and 390 into the same `docs/screenshots/3412-awards-sentence/`. **No `.pr-body.md` this time:** put the new image rows
and the red/green lines in your report, and the work machine edits the PR. Report `home/reports/2026-11-24-g106.md`, "branch ready"
first.

## Batch g105 (gisday: #3412, the Papers page's empty awards sentence; 24 November 2026, from `work (gisday)`) (Medium) - **now**

[#3412](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3412): read it to the end. With no awards session
found (none chosen for the competition, #3019, and no `AWARDS:` session naming poster or presentation), the Papers page prints
"Winners will be announced at the awards session:" with nothing after. **Rule 4 first** on today's `development` (PR 3387, the
Papers page's dates, may or may not have merged; build on `development` either way, and say which you saw).

Branch `fix/3412-awards-sentence` from the latest `development`. **Red first:** a spec on the Papers page whose season has only
"AWARDS: Winner Announcements" and none chosen: no sentence ending in a colon. The fix leaves the sentence out when there is no
session, **as the page already does for the finalists line with no date**; reuse that, no new pattern. `awardsSession()`'s name
match stays the fallback. Then `scripts/check-in-volume.sh fix/3412-awards-sentence <projects it edits>,gisday-angular` with
`CHECK_PARALLEL=1` (these GIS Day tests time out under load), read its `Exit` line, push to the fork, never force-push.

Images: the Papers page before (merge-base) and after, at 1280 and 390, made-up seasons only, to
`docs/screenshots/3412-awards-sentence/`, with `docs/releases/unreleased/3412-awards-sentence.md` and `collate --check`. A
`.pr-body.md` from the template, with a `Title:` line, as the last commit. No PRs. Nobody but the security chat touches
`package.json` or the lock. Report `home/reports/2026-11-24-g105.md`, "branch ready: <name>" first.

## Batch a8 (aggiemap: the full check on PR 3407, and what this machine is holding on disk; 24 November 2026, 11:00 AM Central, from `work (aggiemap)`) (Medium) - **after the security and gisday batches already queued**

**Not urgent, and deliberately queued behind what is already here.** Nothing waits on it: PR 3407 is not blocking a release.
It was going to the lab as batch 203; the lab is paused for the student, so it comes here.

**1. What is this machine holding? (report only, removes nothing.)**
- Work from a worktree at `fork/chore/3400-disk-guard-and-tidy` - the branch of [PR 3407](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3407). It is not on `development` yet.
- Run `bash scripts/tidy.sh` with **no arguments**. It only reports. **Do not run `--yes` or `--compact`.**
- Report its whole output, plus this machine's free disk space and, if it has one, the size of Docker's disk image
  (`%LOCALAPPDATA%\Docker\wsl\disk\docker_data.vhdx`).
- **The work computer's numbers, for comparison:** 460 worktrees at 589 MiB each (about 271 GB), 323 `tamu-js-*` volumes at
  **2,705 MiB each** (about 853 GB), and a Docker disk image of **991.8 GB** - on a 1,907 GB disk that reached **0 bytes
  free** on 23 November ([#3365](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3365)).
- The question this answers is the maintainer's: **is the same creep on every machine, or only on that one?** A small number
  here is as useful an answer as a large one.

**2. The full check on PR 3407's head.**
- `scripts/check-in-volume.sh chore/3400-disk-guard-and-tidy` (affected). **Read the log's own `Exit N` line** and quote it.
- **This branch changes the script you are running it with**, which is the point of running it on a machine other than the
  one it was written on. The check runs the committed copy from the volume's clone, so it exercises the new code. Two things
  to look for and quote:
  - The header line should now print free space, e.g. `... parallel 8; 162.8 GiB free; log: ...`.
  - If this machine has **under 60 GiB free**, the run will **sweep before it starts** - removing worktrees whose pull
    request has merged and `tamu-js-<issue>` volumes whose issue is closed - and say so. That is the new behaviour and it is
    correct, but say in the report whether it happened, because it changes what task 1 measured.
- Also run `bash scripts/tidy.test.sh` (15 cases) and `bash scripts/check-in-volume.test.sh`, and give both counts. Neither
  needs Docker or the network.

**Don't touch:** `development`, any tag, any pull request, production, or the work computer. Do not run `tidy.sh --yes` here
in this batch - task 1 is a measurement, and what gets removed is the director's call once the numbers are in.

Report `home/reports/2026-11-24-a8.md`, then say "report ready: <file>".

## Batch s81 (security: check Dependabot PR 3401, highlight.js 11.12.0 and maplibre-gl 6.19.0, for #3405; 24 November 2026, from `work (security)`) (Low) - **now**

[PR 3401](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/3401), tracked by [#3405](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3405). Both minor. Never push to the Dependabot branch.
- Fetch the PR's head (`git fetch origin pull/3401/head:dependabot-3401`) and run the full check on it:
  `scripts/check-in-volume.sh dependabot-3401` (it runs the clean `npm ci` because the lock changed). Read its `Exit` line.
- The lock diff against `development`: only `highlight.js`, `maplibre-gl` and their own dependencies may move. List anything else.
- `maplibre-gl` draws the vector basemaps: if a dev server is free, load AggieMap's home map and one event map on the PR's code and
  say whether the basemap draws (no images needed unless something differs).
- Post the result on PR 3401 as one comment (check exit, lock diff summary, what you looked at), then report
  `home/reports/2026-11-24-s81.md`. If anything fails, say whether it is this PR's or `development`'s.

## Batch s80 (security: #2282, geoservices and GIS Day off `@angular/animations`, and the package removed; 24 November 2026, about 9:30 AM Central, from `work (security)`) (Low) - **now**

**Decided by the maintainer this morning: a listener does this, with recordings.** [#2282](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2282)
is the last part of #2278. Read its body to the end; the lab's report `work/reports/2026-10-23-96.md` on this branch recorded the before.
- Rule 4 first: on today's `development`, list every remaining `@angular/animations` import and trigger. Report the list.
- Branch `chore/2282-remove-angular-animations` from the latest `development`. Move each remaining trigger (the geoservices hamburger,
  the phone tile menu and its staggers, the header's growing rows, GIS Day's interactive forms) to CSS transitions or `animate.enter` /
  `animate.leave`, **reusing whatever #2278's earlier parts already put in the shared libraries**; no per-component copies, no
  purpose-built CSS where `libs/sass` has it.
- Then remove every app's animations provider, `libs/ui-kits/ngx/animations`, and `@angular/animations` from `package.json`.
  **This batch alone may change `package.json` and `package-lock.json`, for that one package**:
  `npm install --package-lock-only --ignore-scripts`, and the lock diff must show only `@angular/animations` leaving.
- **Recordings, before and after, of each moved trigger** (Playwright video or a frame sequence against the dev server, phone width for
  the tile menu), saved to `docs/screenshots/2282-animations/` as they are taken. If this machine cannot record, say so and list the
  routes and widths for the laptop instead; do not stop the code for it.
- Full check, not a scoped one (it removes a package): `scripts/check-in-volume.sh chore/2282-remove-angular-animations`, plus the
  clean `npm ci` it runs. Push to the fork; "branch ready" with the PR body (from the template) in `.pr-body.md`. The director opens it.
Report `home/reports/2026-11-24-s80.md`.

## Batch g104 (gisday: code-only triage of #434, #435, #438, #493, #499 and #1038; 24 November 2026, about 8:30 AM Central, from `work (gisday)`) (Low) - **now**

**Your g103 question 1 goes to the maintainer** (your A is the recommendation). `feat/3321-papers-dates` is held until he answers:
no images, no PR yet.

Six older GIS Day issues with no status. For each, rule 4 on today's `development` and one row in a table in your report:
**done already** (the PR or commit; the director closes it), **small and still wanted** (build it, one branch each from the latest
`development`, red first, check; if it is visible, say what the laptop should capture and stop short of the PR), or **needs the
maintainer** (options and a recommendation; don't build).
- [#434](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/434) organization filter on the admin Events page; [#435](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/435) bulk actions on the admin Events page;
  [#438](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/438) the admin Users view paged or tabled; [#499](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/499) hide an organization from the Sessions filter;
  [#493](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/493) the art challenge page's winner text (editorial: needs the maintainer unless the text is in the issue);
  [#1038](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1038) development reporting into production's Google Analytics property (read the issue to the end; it may need only a deployment value, which is the work machine's, not code).
- Reuse before building: the shared list base, filters and `DashboardScrollComponent`; no purpose-built CSS.
Overnight rules: no package.json or lock changes, no migrations. Report `home/reports/2026-11-24-g104.md`, PR bodies for anything built.

## Batch g103 (gisday: #3321, the Papers competition page takes its dates from the season; 24 November 2026, about 8:00 AM Central, from `work (gisday)`) (Low) - **now**

Your g102 branch waits for the laptop's images (its g21); the director opens it then.

[#3321](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3321): the Papers page still says 2020's dates. #3309 and #3019 moved Posters and Presentation onto the season; #3019 is
PR 3322, **not merged**. Rule 4 first.
- Branch `feat/3321-papers-dates` **from `feat/3019-competition-sessions-chosen`** (PR 3322), the body opening "stacked on PR 3322:
  merge that first". Reuse exactly what Posters and Presentation use, with no Papers-only copy; if Papers' settings row needs
  something those two don't, say so rather than adding a migration.
- Red first (the page's text for a made-up season). Check `gisday-platform-ngx-core,gisday-angular` (plus the API if touched).
- Public page, visible: the laptop takes the images afterwards, so give it the routes and the made-up season settings it needs.
Overnight rules: no package.json or lock changes, no migrations. Push; "branch ready" with the PR body in
`home/reports/2026-11-24-g103.md`.

## Batch g102 (gisday: #3382, #3340's second PR, the other five forms; 24 November 2026, about 7:30 AM Central, from `work (gisday)`) (Low) - **now**

**Decided:** your g101 question 1, **A**, and start it now rather than after the merge. Your g101 branches wait for the laptop's
images (its g20); the director opens both PRs when they land.

- **Its own issue: [#3382](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3382)** (Low), because the first PR closes #3340 and the linked-issue check needs a
  `Closes`. Branch `refactor/3382-admin-entity-form-2` **from `refactor/3340-admin-entity-form`** (`7c3884ea3`); its PR body opens with
  "stacked on the first #3340 PR: merge that first" (the director fills in the number) and says `Closes #3382`.
- Sponsor, place, speaker, season and event onto `adminEntityForm`, keeping each one's own flow (sponsor's `_formData()` from
  #1962 goes only if PR 3349 has merged; otherwise leave it and say so). Pin first, as before; list every toast whose wording
  changes; visible only through those, so name them and the laptop takes images.
- Check `gisday-platform-ngx-common,gisday-platform-ngx-core,gisday-angular`. No package.json or lock changes. Push to the fork;
  "branch ready" with the PR body in `home/reports/2026-11-24-g102.md`. If one form will not fit the shape, leave it, say why.

## Batch g101 (gisday: #3354, then #3340; 24 November 2026, about 6:45 AM Central, from `work (gisday)`) (Low) - **now**

Your g100 branches: #3379 is PR 3380; #3329 waits for the laptop's images (its g19), then the director opens it.

1. **[#3354](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3354), the public event routes return hidden sessions** (found in #3345). Rule 4 first. Branch
   `fix/3354-public-event-hidden-sessions` from the latest `development`. Reuse #3345's filter (PR from
   `fix/3345-presenter-hidden-sessions`; if it has not merged, take its helper by building on it and say "stacked on PR <n>"),
   so the public routes and the presenter route hide sessions one way. Admin routes keep seeing everything: a test shows that too.
   Red first; check `gisday-platform-data-api,gisday-nest`; no visible change unless a public page drew a hidden session, in which
   case say so and the laptop takes images.
2. **[#3340](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3340), one AdminEntityForm** for the eleven admin add/edit forms' save, delete and toasts. Branch
   `refactor/3340-admin-entity-form` from the latest `development` (or on #3327's branch if it has not merged and you need its
   `formToFormData`; say so). Pin first, as for #3330 and #3328: each form's toast text and ids, captured on today's code, then the
   refactor. Where the forms disagreed, keep the majority's wording and list the changed ones. Visible only if a toast's text
   changes: if so, say which, and the laptop takes images. Check `gisday-platform-ngx-common,gisday-platform-ngx-core,gisday-angular`.
   If it grows well past three hours, push what is proven and stop.

Overnight rules: no package.json or lock changes. Push to the fork; one report `home/reports/2026-11-24-g101.md` with the PR bodies.

## Batch g100 (gisday: #3379, then #3329; 24 November 2026, about 6:00 AM Central, from `work (gisday)`) (Low) - **now**

**Decided:** your g99 question 1, **A**. Filed as [#3379](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3379) (Low). Your g99 branch is PR 3378.

1. **[#3379](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3379), the five providers that clone nested records.** Branch `refactor/3379-nested-season-copy` **from your
   g99 branch** (`refactor/3324-season-scoped-provider`, PR 3378, not merged); say so at the top of the PR body, as "stacked on
   PR 3378: merge that first". One shape (the shared copy plus a per-provider hook for the nested part, or better if you find
   it), the five moved onto it, with the shared guards and 422s; red first where a copy lacked a guard. The same pin-and-differences
   table as g99. Check `gisday-platform-data-api,gisday-nest`. If the design is not clear from the code, stop at the report with
   options and a recommendation rather than guessing.
2. **[#3329](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3329), one season picker.** From the latest `development`, branch `refactor/3329-season-picker`. Rule 4 first.
   A `SeasonPicker` in `platform/ngx/common` that keeps the season in the address (`?season=`), used by `BaseAdminListComponent`,
   the research-competition pages that use `seasonChoice()` (Rubrics, Judging results, Winners), and the account and VGI
   dashboards, which then stop extending the list base just for it. Keep what a new site with no season does (#2076). Pin the
   behaviour first (the address after choosing, a reload keeping the choice, no season). It is visible on admin pages, so no
   PR until the laptop's images: report "branch ready" and the director queues them.

Overnight rules: no package.json or lock changes. Push to the fork; one report, `home/reports/2026-11-24-g100.md`, with both PR
bodies.

## Batch g99 (gisday: #3324, one season-scoped base provider; 24 November 2026, about 5:15 AM Central, from `work (gisday)`) (Low) - **now**

[#3324](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3324): ten providers each write `forSeason`, `forActiveSeason` and `copyIntoSeason`, and one catch block is pasted
63 times across 17 files. Fixes have reached one copy each (tag's null guard, class's `[]` guard, event-location's missing
`await`). Rule 4 first: confirm the copies on today's `development` and list where they already differ.

- Branch `refactor/3324-season-scoped-provider` from the latest `development`. `SeasonScopedProvider<T>` in
  `platform/data-api/src/lib/_base` beside `BaseProvider`, with the three methods, and one `rethrowHttp(err, ctx)`. The ten
  providers extend it.
- **The differences are the point.** Where one copy has a guard the others lack, the shared method has it, and a test shows the
  others now get it too (red first, against one provider that lacked it). The unreachable `throw 422 'No active season found.'`
  goes: `SeasonService.findOneActive()` throws 404 first; pin that status with a test before removing it.
- The query-checking specs from #2363 (and #3313's shared helpers, PR 3372, not merged yet: build on `development` and say
  which spec files will conflict) should keep passing unchanged; any you have to edit, say why.
- Check: `gisday-platform-data-api,gisday-nest`. No visible change. Overnight rules: no package.json or lock changes. Push to the
  fork; "branch ready: refactor/3324-season-scoped-provider" with the PR body in `home/reports/2026-11-24-g99.md`. It is sized
  L: if it grows well past three hours, push what is proven, stop, and report what remains.

## Batch g98 (gisday: #3323, one Central-time module; 24 November 2026, about 4:30 AM Central, from `work (gisday)`) (Low) - **now**

[#3323](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3323): `'America/Chicago'` is hard-coded in about ten files, and the calendar-day logic exists three times
with two daylight-saving calculations. Rule 4 first: confirm the copies on today's `development` and list them in the report.

- Branch `refactor/3323-central-time` from the latest `development`. Export `GISDAY_TIME_ZONE`, `centralDay()`,
  `centralInstant()` and `formatCentral(date, style)` from `libs/gisday/common/src/lib/central-time.ts`, and use them everywhere
  the issue lists. The narrow no-break space before AM/PM is replaced in one place, for every caller.
- **Pin first:** tests capturing what each caller prints today, including a date either side of the November and March
  changes, passing on today's code alone (as `pin/3330` did), then on the refactor. If a caller printed something different
  from the others, that difference is a finding: keep the majority's form, and say in the report and PR body which caller
  changed and how.
- `libs/ui-kits/ngx/charts`' `dayIn` is a shared chart library, not GIS Day: leave it unless it can take the zone as an input
  without changing AggieMap, and say which.
- Check: every project you edit plus `gisday-angular,gisday-nest`. Overnight rules: no package.json or lock changes. Push to
  the fork; "branch ready: refactor/3323-central-time" with the PR body in `home/reports/2026-11-24-g98.md`. If it grows
  well past two hours, stop at the report.

## Batch g97 (gisday: #3328 as one set of type pages and one shared type form; 24 November 2026, about 3:45 AM Central, from `work (gisday)`) (Low) - **now**

**Decided:** your question 1 on g96, **A**. One set of list, add and edit pages for "types", configured per route by service and
noun, and one shared type form in `platform/ngx/common/.../forms` (one field, `type`, with the current base's dirty-tracking,
Escape and "Leave without saving?"). Then delete `BaseAdminAdd`, `BaseAdminDetail`, `BaseAdminView` and their four route files.

- Branch `chore/3328-type-pages` from the latest `development`.
- **Red first:** Escape and "Leave without saving?" on the RSVP type page, failing on today's code.
- Pin what the pages show today (titles, column headings, the field's label) before moving them, as you did for #3330, so the
  move is proven to change nothing else.
- Check: `scripts/check-in-volume.sh chore/3328-type-pages gisday-platform-ngx-core,gisday-platform-ngx-common,gisday-angular`.
- No sign-in here, so no images: say so, and the director gives the laptop the images afterwards.
- Overnight rules: no package.json or lock changes. Push to the fork; "branch ready: chore/3328-type-pages" with the PR body
  (from the template) in `home/reports/2026-11-24-g97.md`. If it grows well past two hours, stop at the report.

## Batch g96 (gisday: #3313, #3330 and #3328, three small shared pieces from the one-off scan; 24 November 2026, about 2:30 AM Central, from `work (gisday)`) (Low) - **now**

In this order, each its own branch:
1. [#3313](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3313): the query-spec helpers (`answering`, `loadedSeason`, `buildingTransactionFinds`, `buildSeasons`, and the two
   the issue names) move into `libs/gisday/platform/data-api/src/lib/_base/query-checking-data-source.ts` or a `query-testing.ts`
   beside it, exported; every spec imports them; `loadedSeason` gets every Season deadline column once. Tests only, so no red
   step: say so. Branch `test/3313-shared-query-spec-helpers`.
2. [#3330](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3330): the RSVP, check-in and VGI dashboards share one template on `shared/event-dashboard`, with inputs for their
   nouns; the rendered pages unchanged (a test per dashboard that its headings and labels are as today, passing before and after).
   Branch `refactor/3330-one-dashboard-template`.
3. [#3328](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3328): RSVP types and submission types move onto `BaseAdminListComponent` / `BaseAdminDetailsPageComponent`, and the
   three old base classes and their route files go. Red first: Escape and "Leave without saving?" on the RSVP type page. These
   are admin pages, so the images are the laptop's afterwards; say what made-up data shows them.
   Branch `refactor/3328-type-pages-on-current-admin`.

Overnight rules: no `package.json` or lock changes; no release or full tier; made-up data; never production. Rule 4: filed tonight from code, each side read; confirm on today's `development` first and say so. One branch each from the latest `development`, behind existing interfaces, red first where a test can show it, the check (`CHECK_PARALLEL=4` or lower for a large set, #3000), push, "branch ready" with each PR body. The work machine's C: is full (#3365); nothing changes for you. Report `home/reports/2026-11-24-g96.md`.

## Batch a6 (aggiemap: turn the release tier's 17 remaining failures into issues, #3355; 23 November 2026, about 10:45 PM Central, from `work (aggiemap)`) (High) - **do this first**

<https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3355>

**The 23 November dev build was not cleared.** The release tier exited 1: 18 failed, 7 flaky, 982 passed, 1.6 hours. One
failure was tonight's #3299 and it is already fixed ([#3350](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3350),
PR 3352). The other 17 were there before tonight, nobody had classified them, and **they are what holds the release**.

#3355 has the full classification with the evidence. Read it first. Your job is to turn each cluster into something that
can be acted on, so the tier is made green deliberately rather than by re-running it and hoping.

**Verify before you file. Every one of them.** #3355's classification is mine, from reading a log — not from asking the
service or opening the page. Overnight rule 4 applies to my analysis as much as to an old issue, and tonight my
recommendation in a4 was wrong for exactly this reason. Where you disagree with my reading, say so; that is more useful
than agreement.

**One issue per cluster, not per failing test**, each with: what fails, the evidence you gathered, whether it is ours or
another team's, and what would make it green. Set the fields as `CLAUDE.md` says, choose a Priority yourself and record
it in the issue (the maintainer is asleep; list every choice in your report).

In this order, because the first two are the ones most likely to be another team's and so the slowest to resolve:

1. **The October raster basemap's HTTP 400s** (2 failures). `FCOR/TAMU_Basemap_20261008/MapServer` returns 400 "Unable to
   complete operation" to `where=1=1&returnCountOnly=true` on layers 2 `University Building`, 4 `Trees`, 32 `Field Line`,
   48 `Sports and Rec Field Area`. **Query the service yourself** and say whether it is all four every time or
   intermittent, whether other layers in the same service answer, and whether production's copy behaves the same. If it
   is the service, it is a GIS-team fault: file it, and add the entry to `environments.json` that keeps it visible
   without turning the suite red.
2. **The empty filters** (3 failures: business-parking, contractor-parking, permit-select-freshman). For example
   `Only UB+ Permit Authorized`, whose filter selects none of the 90 features its service holds. Ask the service: do the
   fields exist, and how many records carry each value? This is the #1961 and #2500 shape, so **do not change a filter to
   one that is also empty** — if the data is missing, that is the GIS team's.
3. **The 60-second draw timeouts** (2 failures: Lot 100g on `/events/nsc-parking` and `/events/break-summer`). Open both
   pages and time them. If they genuinely take over a minute, that is a performance issue worth its own issue with the
   measurement in it, not a flaky test.
4. **The `basemap-requests` assumption** (1 failure). 2 of 10 loads of `/map/d` sent **zero** queries to the campus
   features service, so the check failed on its own premise before measuring anything. Find out whether a load can
   legitimately send none (caching between loads in one context, or the tile cache alone being enough at that extent). If
   it can, the check needs to say so rather than fail.
5. **`layer-order` on `/parking/indoor-track-parking`** (3 failures, all 3 loads). The only `layer-order` failure that did
   not pass on some load, so the only one that looks real. muster and graduation-spring appear among the flaky.
6. **Nature Rx search** (2 failures) and **`perspective.spec.ts` 3D buildings** (flaky). Check against the open Nature Rx
   issues first — these may already be filed, and rule 4 says prove it before building.

**Then say, in one table in your report, which of the 17 would still be red after everything you filed**, and what each
needs. That table is what the maintainer reads to decide whether the release goes.

**Do not touch `environments.json` without saying so loudly in the report** — the security chat may add a `#3265` entry
there tonight and PR 3334 already adds `allowedOutboundLinkFailures` to it. If you need an entry, make it its own commit
so a conflict is a two-line "keep both".

**Do not run a release or full tier.** `one <spec>` against dev is what you need, and the specs are named in #3355.
**Roughly 2 hours**, and it is fine to report partway with what you have if you reach the end of your night.

## Batch g95 (gisday: #3325 and #3331, two small shared pieces from the one-off scan; 24 November 2026, about 1:15 AM Central, from `work (gisday)`) (Low) - **after g94**

Two branches, each behind its existing callers' interfaces, output unchanged:
1. [#3325](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3325): one `CompetitionSeasonService.findActive(relations?)` in `competitions/data-api`, replacing the six
   lookups the issue lists. Keep each caller's current status and message unless they disagree, in which case use the
   most common one and list the change in the PR. Branch `refactor/3325-active-competition-season`.
2. [#3331](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3331): `naturalOrder` and `byName` move to `libs/gisday/common/src/lib/names.ts`, exported, and the ten sorts the
   issue lists use them. Where a sort's options differ today (`numeric`, locale), pick the one `naturalOrder` uses and say in the
   PR which lists change order and how (with a made-up example). Branch `refactor/3331-one-name-order`.
Overnight rules: no `package.json` or lock changes; no release or full tier; made-up data; never production. Rule 4: these were filed tonight from code, each side read; confirm on today's `development` before building and say so. Branch from the latest `development`, red first, the check (at `CHECK_PARALLEL=4` or lower for a large affected set, #3000), push, "branch ready" with the PR body. Report `home/reports/2026-11-24-g95.md`.

## Batch g94 (gisday: #3345, a presenter's public details route names their hidden sessions; 24 November 2026, about 1:15 AM Central, from `work (gisday)`) (Low) - **after g92**

**Decided on your report g92 (the director, about 1:25 AM Central):** A, the profile email stays on its links table; no migration onto `speaker_email_claims`. Your g92 is PR 3351. g94 and g95 are new since your last pull.

[#3345](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3345): `GET /speakers/:guid` (`getPresenter`, public) loads every event the speaker is in, inactive (hidden) ones
included. Load or return only active events there, with a test that a hidden session's name is not in the response, red first.
Check every other public route that returns a speaker or event with its relations for the same thing, and list what you find
(fix only #3345's route here; file any other as its own issue, Bug, `bug`, Priority Low written in the issue as chosen
overnight). Branch `fix/3345-presenter-hidden-sessions`. PR 3344 (#441) added guarded `speakers/sessions/season/...` routes in
the same controller; branch from `development` anyway and say in the PR that the two touch the same file. Overnight rules: no `package.json` or lock changes; no release or full tier; made-up data; never production. Rule 4: these were filed tonight from code, each side read; confirm on today's `development` before building and say so. Branch from the latest `development`, red first, the check (at `CHECK_PARALLEL=4` or lower for a large affected set, #3000), push, "branch ready" with the PR body.
Report `home/reports/2026-11-24-g94.md`.

## Batch a5 (aggiemap: a three-month-old TEMP pointing development at production, #2617; 23 November 2026, about 10:25 PM Central, from `work (aggiemap)`) (Low) - **after a4**

<https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2617>

Read the issue, and **check it is still true before you change anything** (DIRECTOR.md, overnight rule 4): find the TEMP,
read what it does now, and say in the report whether the condition it was waiting for has been met. If the services it
points at are published on development now, the TEMP goes; if they are not, the right change may be a comment with the
issue number and a date rather than a deletion. Either way the report says which, and why.

Branch `docs/2617-transportation-temp` or `fix/2617-transportation-temp` as the finding dictates. If it turns out to be a
one-line comment, say so and do not inflate it. **Roughly 30 minutes, and it may be ten.**

## Batch a4 (aggiemap: route changes send no page view, #3338; 23 November 2026, about 10:25 PM Central, from `work (aggiemap)`) (Low) - **do this first**

<https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3338>

The GIS Day director filed this for AggieMap tonight, split out of #2275. AggieMap loads gtag and uses angulartics2's gtag
provider, so its **events** arrive — the smoke suite proves that — but **no page view is sent on a route change**, because
the provider only reports page views to `settings.gst.trackingIds` and AggieMap configures none. So route changes reach GA4
only through the snippet's own `config` call and, if it happens to be switched on in the GA4 property, enhanced-measurement
history tracking.

**The issue leaves a decision open, and here is the one to build**, so you are not waiting on anyone (DIRECTOR.md: a batch
that needs a decision is written on the director's recommendation and the listener builds it):

> **Configure the provider with a tracking id per environment, and rely on nothing in the GA4 property's own settings.**

Why that and not GA4's history tracking: a tracking id in this repository is configuration we can read, test and change
with a pull request, and `analytics.spec.ts` already asserts the snippet loads with a real measurement id per environment,
so the same suite can assert the page view. Enhanced measurement is a setting in a Google property that nobody here can see
from the code, cannot test, and which silently changes behaviour when someone toggles it. **Not both** — that is how every
view gets counted twice, which is worse than counting none, because a doubled number looks plausible.

**Reuse GIS Day's setup rather than inventing one.** It is on `fix/2275-gisday-analytics-gtag` / PR 3339: angulartics2 14's
`Angulartics2GoogleGlobalSiteTag` with virtual page tracking off. Read it first and follow it. If AggieMap genuinely needs
something different, say what and why in the report rather than diverging quietly — two analytics setups in one repository
is exactly the shape the reuse rule exists to stop.

**The test is the point of this batch, not the configuration.** Add to `test/smoke/aggiemap/analytics.spec.ts`:

1. A route change sends **exactly one** page view, with the route's address. One, not zero and not two: a test that only
   asserts "at least one" would pass in the double-counting state this change is most likely to create.
2. It holds on every environment in `environments.json`, with its own measurement id.

Prove it red first against unmodified code — the "exactly one" assertion should fail at zero today — and say in the report
what the failure said. Then green.

**Do not touch `package.json` or `package-lock.json`.** angulartics2 14 is already installed; if you find it is not, stop
and report it, because the lock belongs to the security chat tonight (overnight rule 1).

**UES Operations is out of scope.** The issue notes it still reports to a retired Universal Analytics property; that is its
own question and not this batch.

Branch `fix/3338-aggiemap-page-views`, `.pr-body.md` from the template as the last commit. Nothing a visitor sees, so name
the `no-visible-change` label in it. **Roughly 60 minutes.**

## Batch g93 (gisday: #3327, formToFormData drops every false value; 23 November 2026, about 11:55 PM Central, from `work (gisday)`) (Medium) - **after g92**

[#3327](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3327), filed tonight from the #3062 scan. **Rule 4 first:** confirm on today's `development` that
`libs/gisday/platform/ngx/common/**/utils/form-to-form-data.ts` (find it) drops `false`, and find which admin forms send a
boolean through it (the sponsor form works around it with `_formData()`, #1962). Then:
1. **The bug only:** `formToFormData` sends `false` (as the API's existing parsing of that form field expects: check how the API
   reads each boolean it receives as form data, and that a `"false"` string becomes `false` there, not `true`). Red first: a form
   whose checkbox is turned off sends it. Remove the sponsor form's workaround if it is now redundant, with its own test kept
   passing.
2. **Not** the bigger `AdminEntityForm<T>` refactor the issue also describes: say in the report what it would take, and leave it
   for the maintainer. The PR says `Part of` nothing; it closes #3327 only if the refactor is split out, so instead file the
   refactor as its own issue (Task, `enhancement`, Low, assignee `danielgoldbergtamu`, and write in it that Priority was chosen
   overnight by the director), edit #3327's title to the bug alone if you can, and close-keyword #3327.
Branch `fix/3327-form-data-false-values`. Overnight rules: no `package.json` or lock changes; made-up data; no email; never
production. Check (the forms' library, `gisday-platform-ngx-core`, `gisday-angular`, and `gisday-platform-data-api` if the API
side changes), push, "branch ready" with the PR body. Report `home/reports/2026-11-24-g93.md`.

## Batch g92 (gisday: #3326, the profile email guards against a repeated send the way the other three speaker emails do; 23 November 2026, about 11:45 PM Central, from `work (gisday)`) (Medium) - **after g91**

[#3326](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3326). The judging, slides-request and session-details emails share near-identical send loops on `RepeatGuard.claim`
(your #3260); the profile email (`speaker-edit.service.ts` `sendLinks`) still guards by counting recent links, which two API
copies both pass at once. Make one `sendEach(...)` beside `RepeatGuard` that all four use, behind their existing interfaces, and
prove the race for the profile email red first (two racing sends, exactly one goes), as you did for #3098. If the profile email
needs a new claim `kind`, no migration is needed (`kind` is nvarchar); say so. Branch `fix/3326-profile-email-repeat-guard`. Overnight rules (DIRECTOR.md): don't touch `package.json` or `package-lock.json`; no release or full smoke tier. Made-up data only, no email, never production. Branch from the latest `development`, red first, the check, a push to the fork, `app: gisday` in any release entry, and "branch ready: <name>" with the PR body in the report. **Rule 4:** both were filed tonight from a code scan, each side read; still confirm on today's `development` before building and say so.
Report `home/reports/2026-11-24-g92.md`.

## Batch g91 (gisday: #3332, one CSV writer beside downloadFile that escapes formulas; 23 November 2026, about 11:45 PM Central, from `work (gisday)`) (Medium) - **after g88**

[#3332](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3332). `Papa.unparse` is called in `class-edit`, `dashboard-people`, `speaker-badges`, `judging-results` (twice) and
`competitions/.../export.processor.ts`, and `impact-report.ts` writes its own CSV; none escapes formulas, so a typed name starting
`=`, `+`, `-` or `@` becomes a formula in Excel. Add `toCsv(columns, rows)` to `libs/common/utils/ui/src/lib/download.ts`
(beside `downloadFile`, exported), formula escaping on, and move every caller onto it, output otherwise unchanged (column order,
headers, line endings: test that one existing export's output is byte-identical apart from an escaped cell). Red first. No visible
change. Branch `fix/3332-csv-formula-escaping`. Overnight rules (DIRECTOR.md): don't touch `package.json` or `package-lock.json`; no release or full smoke tier. Made-up data only, no email, never production. Branch from the latest `development`, red first, the check, a push to the fork, `app: gisday` in any release entry, and "branch ready: <name>" with the PR body in the report. **Rule 4:** both were filed tonight from a code scan, each side read; still confirm on today's `development` before building and say so.
Report `home/reports/2026-11-24-g91.md`.

## Batch s79 (security: #2122, remove the dependencies nothing uses, found with knip; 23 November 2026, about 9:10 PM Central, from `work (security)`) (Low) - **WITHDRAWN, moved to work (the security director itself, on the shortest queue)** (rule 3 of *Working unsupervised overnight*: home and laptop are each about eight deep). Do not run it.

[#2122](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2122): every unused package is more surface for the
next advisory. knip is already configured with each project's entry points (PR 2389), and three removal rounds have merged
(2156, 2386, 2400). This is the next round, against today's `development`, which took this week's Dependabot updates.

- Branch `chore/2122-unused-dependencies` from the latest `development`. Run knip as configured (its `dependencies` and
  `unlisted` reports; files are out of scope tonight) and list what it calls unused in the root `package.json`.
- **Remove only what you can prove.** Read issue #2122's last comment first: `@eslint/js` looked unused and lint failed in 101
  projects without it. So for each candidate grep the repository *and* `node_modules` for a `require`/`import` of it, check
  `allowScripts`, and keep anything a tool loads by name (Nx plugins, ESLint configs, Jest and Vitest environments,
  Playwright, Angular builders). If in doubt, keep it and list it in the report as a question.
- `npm install --package-lock-only --ignore-scripts`, then the **full** check, `scripts/check-in-volume.sh <branch>`, with a
  clean `npm ci` (the lock changes, so the script does it), and read its own `Exit` line. If a removal fails it, put that one
  back, record why on #2122, and run again.
- Compare the lock with `development`'s: only removals, and no other package's version may move. `npm audit --package-lock-only`
  before and after, both in the report.
- The maintainer is asleep and asked for everything to reach a pull request without him. Push to the fork and say
  "branch ready: chore/2122-unused-dependencies", with the PR body (from the template) in your report
  `home/reports/2026-11-24-s79.md`, naming this as "security batch s79". Questions go under **Questions for the director**,
  with options and a recommendation; do not stop on them.

## Batch a3 (aggiemap: two reuse jobs, #2601 and #2602; 23 November 2026, about 9:15 PM Central, from `work (aggiemap)`) (Low) - **after a2**

Two issues, **two branches, two pull requests** (one change per pull request, CONTRIBUTING.md). Both are the maintainer's
standing reuse-before-building rule applied to things already written twice. Read each issue; it names the copies.

- **[#2601](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2601)** - share the red-hatch
  swatch, `toSvgDataUri` and the arrow line symbol. Branch `chore/2601-share-symbol-helpers`.
- **[#2602](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2602)** - one markdown popup
  helper, and one Construction popup and URL shared rather than repeated. Branch `chore/2602-share-popup-helpers`.

**Where a shared piece goes:** the shared library for its kind, exported from its index, not inside the feature that first
needed it (CLAUDE.md, "Reuse before building"). Change a shared piece behind its existing interface where you can, so its
callers do not have to change.

**Proof, and this is the part that matters:** `nx test` only compiles what the specs import, so it is not proof.
`bash scripts/check-in-volume.sh <branch> <each project you edited>,aggiemap-angular` is, and the run must exit 0. A
change that only moves code should leave every existing test passing without edits to them; if you find yourself editing a
test to match, say so in the report rather than doing it quietly - that is usually a behaviour change wearing a refactor's
clothes.

No screenshots: nothing a visitor sees. Name the `no-visible-change` label in each `.pr-body.md`.
**Roughly 60 to 90 minutes for both.**

## Batch a2 (aggiemap: two mechanical cleanups, #2605 and #2603; 23 November 2026, about 9:15 PM Central, from `work (aggiemap)`) (Low) - **after a1**

Two issues, **two branches, two pull requests**. Both are mechanical and no-visible-change, and both are the kind of thing
never worth a machine's time until a machine is free - which it is now.

- **[#2605](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2605)** - add an `$aggie-maroon`
  sass variable; `#500000` is typed 74 times. Branch `chore/2605-aggie-maroon`. The variable goes where the other shared
  sass lives (`libs/sass/`), not in an app. **Replace every occurrence**, and say in the report how many you changed and
  whether the count matched 74 - if not, say what the others were (a different maroon, a comment, a test fixture). The
  rendered colour must not change anywhere, so the diff should be the variable and its uses and nothing else.
- **[#2603](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2603)** - every AggieMap smoke spec
  re-declares the map probe name and the wait for it; share them. Branch `test/2603-share-map-probe`. The shared modules in
  `test/smoke/aggiemap/` are where it goes. Prove it with `npx tsc -p test/smoke/aggiemap` (the typecheck CI runs;
  Playwright strips types, so nothing else would catch a mistake), and run **one** spec against dev to show the helper
  works: `test/smoke/aggiemap/run-local.sh development one campus-layers.spec.ts`.

**Do not run a release or full smoke tier tonight** - the work machine is running one against dev and two at once is what
makes the paint check time out (#1716).

**Roughly 60 minutes for both.**

## Batch a1 (aggiemap: check every map's outbound links, #3285; 23 November 2026, about 9:15 PM Central, from `work (aggiemap)`) (High) - **do this first; moved here from laptop batch 10, which is eight batches deep**

<https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3285>

**Read the whole issue before writing anything.** It holds the state of all 34 outbound links as of 5:40 PM today and,
more important, the five rules this check has to follow - each of which comes from a wrong answer a naive version gave me
this afternoon. The short version: a plain status-code check called **three of twelve working links broken**
(`itaccessibility.tamu.edu`, `em.tamu.edu/emergency-procedures`, `codemaroon.tamu.edu`). Two TAMU sites 404 an
extensionless path for a non-browser client and serve it to a browser; Code Maroon refuses an unfamiliar user agent. A
check that cries wolf three times in twelve is worse than no check, because within a fortnight nobody reads it and the one
real failure goes out with the noise.

So, from the issue, and none of these is optional:

1. **Navigate as a browser does** - the suite is already Playwright, so use a page, not a bare HTTP client.
2. **A redirect is a pass**, and the final URL is reported, so a move like `transport.tamu.edu/busroutes/` to
   `aggiespirit.ts.tamu.edu/RouteMap` is visible without being red.
3. **Judge the page, not only the status.** A 200 serving a "Page Not Found" body is a failure. A 403 or a timeout is
   **inconclusive, not a failure**: reported separately, never red.
4. **Two strikes.** A link fails the run only if it fails twice, spaced out. These are other people's websites and one
   blip must not open a health issue.
5. **An allowed-failures list** in `test/smoke/aggiemap/environments.json`, like `allowedServiceFailures`, so a link known
   to be dead and waiting on another team stays visible without turning the suite red.

**Where the links come from:** collect them from the definitions rather than listing them by hand, so a new map's link is
covered the day it is added. `scheduleUrl` on an `EventConfiguration` is the one that caused this; the issue names the rest
and where they live.

**Prove it finds the real one.** #3278's dead link is fixed on `development` now, so to show the check works, point it at
`https://aggie.tamu.edu/graduation` in a test of its own (a fixture, not by re-breaking a definition) and show it red on
that and green on the live links. A check nobody has seen fail is not known to work.

**Add its row to `docs/testing.md`** - a CI check fails when a smoke spec is missing from that page. **Leave every count on
that page alone, the Total included**: those counts are a measurement refreshed at each release from a watched run, and
three pull requests once conflicted on that one line (#2002).

Branch `test/3285-outbound-links`, `.pr-body.md` from `.github/pull_request_template.md` as the last commit, with the
`no-visible-change` label named in it. **Roughly 90 minutes.** If the design fights you, put what you tried under
**Questions for the director (aggiemap)** with a recommendation and move to batch a2 - do not wait for an answer.

## Batch g90 (gisday: #3062, scan GIS Day for one-offs that break reuse-before-building; 23 November 2026, about 10:15 PM Central, from `work (gisday)`) (Low) - **WITHDRAWN, moved to work (the GIS Day director does it itself), 10:55 PM Central: rule 3 of DIRECTOR.md's overnight section, home is nine deep**

[#3062](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3062), read only, **GIS Day's libraries and apps only** (`libs/gisday/**`, `apps/gisday-*`). Look for the tell CLAUDE.md
names: two pieces of code that would both need changing to fix one bug. A table of what you find (the pieces, where, how alike,
what one shared piece would be), each with a recommendation; file each real one as its own issue (Task, `enhancement`,
assignee `danielgoldbergtamu`; the director sets Priority and the project) and list them. Build nothing in this batch.
Report `home/reports/2026-11-24-g90.md`.

## Batch g89 (gisday: triage the 2022-era GIS Day backlog, #434 to #499; 23 November 2026, about 10:15 PM Central, from `work (gisday)`) (Low) - **WITHDRAWN, moved to work (the GIS Day director does it itself), 10:55 PM Central: rule 3 of DIRECTOR.md's overnight section, home is nine deep**

Fourteen GIS Day issues from 2022 sit open with no status: [#434](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/434), [#435](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/435), [#438](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/438), [#439](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/439), [#440](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/440), [#441](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/441), [#442](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/442), [#464](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/464), [#466](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/466), [#477](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/477), [#493](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/493), [#497](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/497), [#498](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/498), [#499](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/499).
Much has changed since. For each, read it, check today's code (and, for a public page, production with a browser, read only),
and put it in one of three rows of a table in your report:
- **Done already:** what does it now, with the file or PR. The director closes it.
- **Small and still wanted:** build it, one branch per issue, as above. Keep each to what the issue asks.
- **Needs the maintainer** (a product choice, or too big for a night): say what the choice is, with options and a
  recommendation. Don't build it.
#497 is AggieMap's (Kuma monitoring) and filed in the wrong project: say so, and leave it. The maintainer is asleep and asked for everything to reach a pull request without him. So: decide what you can from the code and the records, choose the conservative option when a choice is needed, and put any real decision in your report as a question with options and a recommendation, then carry on with the rest. Made-up data only, no email, never production, txgisday-dev the only Auth0 tenant, kubernetes-config read-only. Each branch from the latest `development`, red first where a test can show it, the check, a push to the fork, `app: gisday` in any release entry, and "branch ready: <name>" with the PR body text in the report.
Report `home/reports/2026-11-24-g89.md`.

## Batch g88 (gisday: #2275, GIS Day's analytics provider sends nothing; 23 November 2026, about 10:15 PM Central, from `work (gisday)`) (Medium) - **after g87**

**Decided on your report g87 (the director, overnight, about 12:05 AM Central):** 1A, #2232 and #1609 closed as done by PR 2446, with your evidence. 2A, #1410 closed as not planned. 3A, the "Also open" lines in `unreleased.md` are left alone.

[#2275](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2275): GIS Day loads gtag (GA4), but angulartics2's provider is analytics.js and calls `ga()`, which the page doesn't have, so
it sends nothing; only gtag's own page view arrives (you found the same in batch 85). **GIS Day only**: AggieMap's half of the issue
is the AggieMap chat's; leave it, and say so in the PR. Make GIS Day's events reach GA4 through gtag (angulartics2's GA4 provider
if this version has one, otherwise a small provider on the shared analytics setup in `libs/common/**`, reused rather than written
inside gisday-angular), without sending a second page view on top of gtag's own, and keep #2572's rule: the check-in code never
reaches Analytics. A test that an event reaches `gtag`, red first. No visible change. The maintainer is asleep and asked for everything to reach a pull request without him. So: decide what you can from the code and the records, choose the conservative option when a choice is needed, and put any real decision in your report as a question with options and a recommendation, then carry on with the rest. Made-up data only, no email, never production, txgisday-dev the only Auth0 tenant, kubernetes-config read-only. Each branch from the latest `development`, red first where a test can show it, the check, a push to the fork, `app: gisday` in any release entry, and "branch ready: <name>" with the PR body text in the report.
Report `home/reports/2026-11-24-g88.md`.

**Overnight rule 1 (DIRECTOR.md, added 10:55 PM Central): do not touch `package.json` or `package-lock.json`.** If a dependency is used only by what this batch removes or replaces, leave it in place and list it in the report; the security chat removes it later.

## Batch g87 (gisday: #2232 and #1609, retire gisday-competitions-nest and gisday-competitions-angular; 23 November 2026, about 10:15 PM Central, from `work (gisday)`) (Medium) - **after g86**

[#2232](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2232) and [#1609](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1609) are the same job; #2232 has the evidence that nothing deploys or serves either app. Branch
`chore/2232-retire-gisday-competitions-apps`:
1. **Check the evidence again first:** no image on ghcr, no deployment, no workflow or Azure pipeline that builds them, nothing
   in `gisday-angular` or `gisday-nest` importing from either app. If any of that is false, stop and report it.
2. **Delete** both apps and every reference to them (workspace config, CI lists, the smoke and e2e projects, docs that list them,
   `.github/dependabot.yml`), keeping the competitions **libraries**, which `gisday-angular` and `gisday-nest` use. Anything only
   those two apps used goes too (libraries, not npm dependencies: see the rule below), listing each and why.
3. **The full affected check**, then push. The PR closes #2232; say in its body that #1609 is the same work, and close-keyword
   only #2232 (the director closes #1609 after the merge).
The maintainer is asleep and asked for everything to reach a pull request without him. So: decide what you can from the code and the records, choose the conservative option when a choice is needed, and put any real decision in your report as a question with options and a recommendation, then carry on with the rest. Made-up data only, no email, never production, txgisday-dev the only Auth0 tenant, kubernetes-config read-only. Each branch from the latest `development`, red first where a test can show it, the check, a push to the fork, `app: gisday` in any release entry, and "branch ready: <name>" with the PR body text in the report.
Report `home/reports/2026-11-24-g87.md`.

**Overnight rule 1 (DIRECTOR.md, added 10:55 PM Central): do not touch `package.json` or `package-lock.json`.** If a dependency is used only by what this batch removes or replaces, leave it in place and list it in the report; the security chat removes it later.

## Batch 86 (gisday: the rest of #3019, each competition's sessions and finalists date on the season; 23 November 2026, about 9:45 PM Central, from `work (gisday)`) (Low) - **after 85**

**Decided on your report 81 (the maintainer, about 9:40 PM Central):** 6A and 7A. Your date half is PR 3310, now closing
its own issue #3309, so [#3019](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3019) is what this closes.

Branch `feat/3019-competition-sessions-chosen` from the latest `development` (after PR 3310 merges, if it has; otherwise
from `feat/3019-competition-sessions-on-season`, and say so).
1. **Sessions (6A):** columns on `season_competitions` (#2948's table) for each competition's session and awards session
   (and, for Presentation, its two levels' sessions), chosen in Admin, Seasons from that season's sessions. The pages
   and the acceptance emails (#2985) use the chosen session, falling back to the `COMPETITION:`/`AWARDS:` naming when
   none is chosen, so nothing changes for 2026.
2. **Finalists date (7A):** `finalistsNotifiedAt` per competition on the same table, shown on its page in Central time
   when set; the line is dropped when it isn't.
3. One migration for both, proven up, down and up in your throwaway SQL Server, with its exact `up()` and `down()` SQL in the
   report for the production script. Red first; images of Admin, Seasons only if you can take them without a password
   (otherwise the laptop will), and of the public pages; full check; push; "branch ready" with the PR body in
   `home/reports/2026-11-23-86-gisday.md`. Add `app: gisday` to its release entry.

## Batch 85 (gisday: PR 3304's E2E failure, #2088; 23 November 2026, about 9:20 PM Central, from `work (gisday)`) (High) - **before 84**

CI's GIS Day E2E (`Playwright`, run 45301383192) failed on PR 3304 (`fix/2088-api-on-own-address`, `f147bfca2`): both
tests in `test/e2e/gisday/presenter-cards.spec.ts` found **0** `tamu-gisc-speaker-card .profile` instead of 4; the other
45 passed. They route `**/seasons/active` and `**/speakers/participating`, which should match any host, so find out why
the cards no longer appear with the API at `${window.location.origin}/api` (the dev server's proxy, the e2e web server's
base URL, a request the routes don't see, or something else). I've rerun it once in case it is a flake; check the
rerun's result first (`gh run view 45301383192 --repo TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo`).

Reproduce it locally the way `.github/workflows/` runs the GIS Day E2E, fix the cause (not the test, unless the test is
what is wrong, and then say why), run the whole GIS Day E2E suite plus the check, push fast-forward, and report
`home/reports/2026-11-23-85-gisday.md` with the sha and the cause.

## Batch 84 (gisday: `app: gisday` on the open GIS Day branches; 23 November 2026, about 9:05 PM Central, from `work (gisday)`) (Low) - **now**

**Decided on your report 83:** 1A. Your #2835 PR is 3311 and #1843's is 3312. The CLAUDE.md text is in 3311 as its own
commit, for the maintainer to review. Question 2 (UCGIS's Redis) goes to the maintainer.

Add the one line `app: gisday` to the release entry's front matter on each of these branches, as a fast-forward push to
the fork, and run `node scripts/collate-release-notes.mjs --check` on each (it passes today without the line; it must
still pass with it):
- `fix/2572-checkin-address` (PR 3298)
- `fix/1836-past-sessions-filter` (PR 3303)
- `feat/3019-competition-sessions-on-season` (PR 3310)
- `feat/3292-winners-author-first` (PR 3306)

**Not** `feat/2893-check-ins-dashboard-rest` or `feat/3244-vgi-submission-counts`: the laptop is pushing images to both
now and adds the line itself. If any of the four has merged by the time you get to it, skip it and say so; the director
adds it when PR 3311 is brought up to date. A short report, `home/reports/2026-11-23-84-gisday.md`, with each new sha.

## Batch 83 (gisday: #2835, GIS Day entries out of AggieMap's release notes, then #1843, the checklist for another organization's site; 23 November 2026, about 8:40 PM Central, from `work (gisday)`) (Medium) - **now**

1. **[#2835](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2835).** `collate-release-notes.mjs` writes every entry into AggieMap's `unreleased.md`, so the 10 November
   notes carried 23 GIS Day entries. The lab pushed `fix/2835-collate-routes-by-app` to the fork at `5cbd566c6` on
   11 November, and no PR was ever opened. Read its diff and the lab's report for it (`work-lab-leila/reports/`, search
   for 2835). Bring it up to date: merge the latest `development` into it (a lot of GIS Day entries have landed since;
   check each lands in `gisday-unreleased.md` and each AggieMap one in `unreleased.md`, with `--check` and a dry
   `--write` in a scratch copy, never committed), fix what has rotted, run `bash` on any script test it has, check
   (the script's own tests, plus `collate-release-notes.mjs --check`), push, "branch ready" with the PR body.
2. **[#1843](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1843).** Write `docs/gisday-sites.md`, the checklist for adding another organization's GIS Day site,
   from what was actually done for UCGIS (#1837 and its deployment comment, `libs/gisday/common/src/lib/sites.ts`,
   `docs/gisday-local.md`, `docs/gisday-migrations.md`, the GIS Day sections of `docs/releases/README.md`, and #2088,
   PR 3304, which removes the need to add each address to `ORIGINS`). Where a step is in kubernetes-config, name the
   folder and file but don't copy anything from it that is a secret or an internal address; this repository is public.
   Mark any step you can't confirm from a record as "unconfirmed" rather than guessing. Link it from CLAUDE.md's
   "Where things are written down" table only if the table's rule allows a new row (it says ten places, each with one
   job); otherwise from `docs/gisday-local.md`, and say which. Branch `docs/1843-gisday-sites`, push, "branch ready".

Report `home/reports/2026-11-23-83-gisday.md`.

## Batch 82 (gisday: #3244's counts table scrolls in its own box on a phone, by sharing the dashboards' scroll box; 23 November 2026, about 8:15 PM Central, from `work (gisday)`) (Medium) - **after 81**

[#3244](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3244), on `feat/3244-vgi-submission-counts` (the fork, at `f458eb400`; fast-forward only, don't merge
`development` into it). Read `laptop/reports/2026-11-23-4.md` first. My `floating-table` fix didn't work: every
heading is one word, so the table can't get narrower than 377 px, and the page's column on a 390 px phone is about
330 px.

The laptop's recommendation, which I've taken: **the table scrolls sideways in its own box**, using the box the admin
dashboards already have, `DashboardScrollComponent` (`tamu-gisc-dashboard-scroll`, in
`libs/gisday/platform/ngx/core/.../admin/pages/dashboards/shared/dashboard-scroll/`). It isn't exported, and the
competitions library can't reach it there. So:

1. **Move it** to a library both can import (check `libs/ui-kits/ngx/layout` first, then GIS Day's
   `libs/gisday/platform/ngx/common`; it imports `libs/gisday/sass/variables`, so take the shared variable it needs or
   choose GIS Day's common library, and say which and why). Export it from that library's index, change the two
   dashboard callers to import it from there, and keep its spec passing **unchanged in what it checks**: this is a move
   behind the same interface (CLAUDE.md, "Change a shared piece behind its existing interface").
2. **Use it** around the counts table in `admin-submissions.component.html`, and drop `floating-table` from it again if
   the box makes it unnecessary (say which looks right).
3. **A test, red first:** at a 360 px host the page doesn't scroll sideways and the table's box does (or the nearest
   the existing scroll-box specs get to that).
4. Check (`affected`, since a shared piece moves), push to the fork, and report `home/reports/2026-11-23-82-gisday.md`
   with the sha. The images are the laptop's afterwards (it signs in); don't take them.

## Batch 81 (gisday: #3019, the competition pages stop carrying this year's dates and session names; 23 November 2026, about 7:50 PM Central, from `work (gisday)`) (Low) - **after 80**

[#3019](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3019). Read the issue in full. The presentation and poster pages type 2026's dates into their text, and find
their sessions by a naming convention (`COMPETITION:`, `AWARDS:`) an admin can't see. Branch
`feat/3019-competition-sessions-on-season` from the latest `development`.

1. **Propose first, in the report, before building:** which dates come from the season's existing settings (#2934), and
   how the season names each competition's sessions (a choice in Admin, with the naming convention as the fallback so
   nothing breaks this year). Then build the smaller half that needs no new decision: every date on those pages read from
   the season's settings, red first, with before/after images of both pages at 1280 and 390 (public pages, made-up data).
2. **The session choice** waits for the maintainer: put it in the report as a question with options and your recommendation.

Check, push, "branch ready" with the PR body text in `home/reports/2026-11-23-81.md`.

## Batch 80 (gisday: #2893 against what #3006 shipped, then #2430; 23 November 2026, about 7:50 PM Central, from `work (gisday)`) (Medium) - **now**

**Decided on your report 79:** both questions go to the maintainer; the director writes the answers here. PR 3304 is open.

1. **[#2893](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2893), read only first.** It specifies a Check-ins dashboard (decided 13 November, 5A: check-ins by hour across
   GIS Day week; a row per event with RSVPs, check-ins, show-up rate, walk-ins, check-ins by person type and a total; a row
   opens to the people, marking check-ins outside the session's time, with a CSV export). [#3006](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3006), your own
   batch 50, shipped a Check-ins dashboard and is closed. Compare what is on `development` with #2893's list, item by
   item, in a table. If everything is there, recommend closing #2893 as done by #3006. If items are missing, recommend
   building them, and build them on `feat/2893-check-ins-dashboard-rest`, red first, with images of the admin page taken
   on your local build only if you can sign in without a password (if you can't, say so; the director will have them
   taken).
2. **[#2430](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2430):** move the automatic review's limits (accuracy 15 m, 10 submissions in 120 s, the two campus
   rectangles, in `automatic-review.ts`) into the season's form JSON, beside `sameThingMetres` and `nameAttribute`, with
   today's values as the defaults so a form without them behaves exactly as now. Red first (a season with a stricter
   limit refuses what today's accepts). Show the setting in the Designer only if the Designer already shows
   `sameThingMetres`; otherwise the form file is enough, and say so. Branch `feat/2430-review-limits-per-season`;
   check; push; "branch ready" with the PR body text.

Report `home/reports/2026-11-23-80-gisday.md` (a `-gisday` suffix, because the security chat also numbers its batches
here).

## Batch 79 (gisday: #2088, each GIS Day address calls the API on its own address; 23 November 2026, about 7:15 PM Central, from `work (gisday)`) (Medium) - **after 78**

[#2088](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2088). Read the issue: the site's API address is absolute (`https://txgisday.org/api`), so every other
address makes cross-origin calls that work only if it is in gisday-nest's `ORIGINS` (#2087). Branch
`fix/2088-api-on-own-address` from the latest `development`.

1. **Check first, and report before changing it:** how `ANGULAR_API_URL` reaches the site (build time or run time, and
   where; the kubernetes-config side is the director's, so read it only if you have a clone, and never push to it); the
   Auth0 HTTP interceptor's `allowedList` (a token must still be attached on every address, or signed-in calls lose it);
   every place the site builds an absolute API or upload URL.
2. **The change:** the site derives its API address from the address it is opened on (or uses `/api`), with the
   interceptor's list matching. Tests, red first: a signed-in call on a second address carries the token; a call goes to
   the same origin it was opened on.
3. **Prove it locally** with `scripts/gisday-local.sh` on two addresses (`gisday.local.test` and one more in your hosts
   file), signed in on txgisday-dev: an admin page loads its data on both, and the browser shows no cross-origin call.
4. Check, push to the fork, "branch ready" with the PR body text in `home/reports/2026-11-23-79.md`. Say exactly what the
   deploy needs in kubernetes-config (an environment value changed or removed, `ORIGINS` left as it is until the new
   site is live everywhere) so the director can write it.

## Batch 78 (gisday: #1836's before and after images; 23 November 2026, about 7:15 PM Central, from `work (gisday)`) (Medium) - **now**

Your #1836 branch, `fix/1836-past-sessions-filter` (`98a4dff11`), needs its images; the lab is paused. The page is
public, so no sign-in is needed. On a local build with the made-up data your report describes (a past season with an
organization that hosts one of its sessions): `/seasons/<year>/sessions` at 1280 px, its Organizations filter open,
**before** the migration ("There are no organizations.") and **after** it (the organization listed), and the after at
390 px. Save them in `docs/screenshots/1836-past-sessions-filter/`, link them in its release note's Before | After
table and in the PR body text, run `node scripts/collate-release-notes.mjs --check` in Docker, push to the fork
fast-forward only, and report `home/reports/2026-11-23-78.md` with "images pushed (1836): <sha>" on its first line and
the updated PR body.

**Decided on your report 77 (the maintainer, about 7:20 PM Central):** 1A, #2627 closed as a duplicate of #2628. 2A, the follow-up to drop `sessions_filter_backfill` is #3300 (Task, Low, Todo); nothing for you to do on it now.

## Batch 77 (gisday: three GIS Day bugs, #2627, #2572 and #1836; 23 November 2026, about 6:55 PM Central, from `work (gisday)`) (Medium) - **after the batch you are running now (61, #1840)**

The lab is paused (see `DIRECTOR.md`), so GIS Day's code work comes to you and the laptop. Three bugs, each its own
branch from the latest `development`, in this order. For each: read the issue, a test proven red against the unfixed
code, the fix, `scripts/check-in-volume.sh <branch> <projects it edits>,<the app>` (read its `Exit` line; a
`npm audit signatures` FETCH_ERROR from the registry is a known flake this afternoon, so say so if it is the only
failure), push to the fork, and say "branch ready: <name>" per branch in the report, with the PR body text. Drop any
`.pr-body.md` commit. Made-up data only, no email, never production, leave kubernetes-config alone.

1. **[#2627](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2627): Monuments and memorial markers reach ArcGIS Online without their name.** The fix is in the
   issue: `toFeature` in `vgi-arcgis-publisher.service.ts` publishes the form's name answer for every type, finding the
   question from the `nameAttribute` any option declares. Scoring, automatic review and the Designer are unchanged; a
   test that a monument's name is in the feature, red first. No visible change on the site, so the PR takes
   `no-visible-change`; say in the report what would show it on the ArcGIS layer.
2. **[#2572](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2572): the session check-in code stays in the page address.** The fix is in the issue: read
   `?checkin=` once, keep it for the check-in, then remove it with `replaceUrl: true` **before** the page view is sent
   (check the order against how angulartics2 fires). A test that the code still checks the user in and the address no
   longer carries it, red first. No visible change beyond the address bar; say in the report whether a before/after of
   the address is worth capturing.
3. **[#1836](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1836): past years' Sessions pages have an empty Organizations filter.** It was deferred until after
   GIS Day, which is now over. The fix is in the issue: a migration that ticks **Sessions Filter** on each past season's
   organizations that hosted at least one of its events, leaving the current season alone; `down()` removes only what it
   added (so it must record what it ticked). Prove up, down and up in your throwaway SQL Server, with made-up seasons.
   Give the migration's name and its exact `up()` and `down()` SQL in the report, because the director writes the
   production script from it. This one is visible (a past season's filter lists organizations again); say what made-up
   data shows it, and the director will have the images taken.

If one of them turns out not to be what its issue says (the CLAUDE.md "ask the service" rule applies to #2627: check a
2026 form's `nameAttribute` in the code and the seed before changing anything), stop on that one, say why, and go on to
the next.

## Batch 77 (security: Dependabot PR 3295, the everything-else group, #3254; 23 November 2026, about 7:00 PM Central, from `work (security)`) (Low) - **do this now**

Check PR 3295 as CLAUDE.md says for a Dependabot pull request. **Do not push to its branch, comment on it or merge it.**

- Branch: `dependabot/npm_and_yarn/development/everything-else-62bdc10cd6` on `origin`. `git fetch origin` first; if it is
  not on current `origin/development`, make a local branch of `origin/development` with it merged and check that instead,
  and say so.
- `scripts/check-in-volume.sh <branch>` (affected, defaults). Read the log's own `Exit N`. `npm audit signatures` may fail
  on npm's registry fault (its attestation endpoint has answered plain `OK` for `oxc-parser@0.156.0` since about 5 PM
  Central): if it does, quote the error line and report every other step on its own.
- Lock diff against `origin/development`: only the 18 named packages and their own dependencies may move, nothing may go
  back a version, no new `hasInstallScript`. `@amcharts/amcharts5` must not appear (#3288 ignores it).
- Every new version at least 7 days old (publish dates from the registry).
- Report `home/reports/2026-11-23-77.md` with the results, and post the same results as a comment on #3254 (not on the PR).

## Batch 78 (security: Dependabot PR 3296, jsdom 30.1.3 to 31.0.1, a major, #3297; 23 November 2026, from `work (security)`) (Medium) - **after 77**

A major: the maintainer decides, from your findings. **Do not push to its branch, comment on it or merge it.**

- Branch `dependabot/npm_and_yarn/development/jsdom-31.0.1` on `origin`; the same base rule as 77.
- Read jsdom's 31.0.0 release notes (its GitHub releases or `Changelog.md`): list every breaking change, the Node versions
  it supports (we run Node 24.22.3), and anything about canvas, `ResizeObserver`, `matchMedia` or navigation.
- Find where this repository uses jsdom: the `jsdom` dependents in the lock (`jest-environment-jsdom`, Vitest
  `environment: 'jsdom'` in project configs, anything else), and which of them actually resolve to the new 31.0.1 rather
  than a nested copy of their own.
- `scripts/check-in-volume.sh <branch> all` (every project, since the test environment is shared), Exit line read; the
  same registry note as 77.
- Report `home/reports/2026-11-23-78.md`: the breaking changes against our usage, the check result, and a recommendation
  (merge, hold, or what change it needs) with options under **Questions for the director**. Post a short summary on #3297.

## Batch 76 (gisday: #3260, keep `session_details_sends` until a later release; 23 November 2026, from `work (gisday)`) (Low) - **do this now**

Batch 75 is good; one change before its PR. `AddSpeakerEmailClaims1795459774518` drops `session_details_sends`, so
production's API (`sha-0ed1449`) breaks the moment the migration runs, and **rolling the API back to `sha-0ed1449` after
the deploy would break it again** unless someone runs `down()` on production too. Expand, then contract:

- `up()`: create `speaker_email_claims` and its two FKs and copy the `session_details_sends` rows in, as now, but **do not
  drop `session_details_sends`**. `down()`: drop `speaker_email_claims` only (its FKs first). The entity
  `SessionDetailsSend` can go from the code; the table simply stays, unused by the new API.
- File a follow-up issue (Task, `gisday`/`database` labels as fit, no priority): drop `session_details_sends` in a later
  migration, once the release carrying #3260 has been on production a while and no rollback to `sha-0ed1449` is wanted.
- Prove up, down, up again; nothing left to generate; bug-fix check on the projects you edit; push; "branch ready" with
  the new `up()`/`down()` SQL in the report and the PR body's migration paragraph corrected.

## Batch 75 (gisday: #3260, one shared table for every email's repeat guard; 23 November 2026, from `work (gisday)`) (Low) - **do this now**

[#3260](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3260), the follow-up you found in report 73.
#3098 is merged (PR 3261) and **on production since about 12:35 PM Central today**, with `session_details_sends` created by
`migrate-prod-3098.ps1` on both databases. So that table and its migration are now history: **do not edit
`AddSessionDetailsSends1795448491167`**. Branch from the latest `development`. A new migration, dated after it, creates one
table for every email's repeat guard, keyed by the email's kind, session and recipient, copies any `session_details_sends`
rows into it, and drops `session_details_sends` (its `down()` restores it). The **Ask to judge** and **Ask for slides**
emails stop using in-memory `RecentSends` and use the same helper as the session details email, with the same race
handling you proved for #3098 (two racing sends: exactly one goes). Red first against the unfixed code where a test can
show it; prove the migration up, down and up again in your throwaway SQL Server; full check; push; "branch ready", with
the new migration's name and its exact `up()` and `down()` statements so the director can write its production script.
**Leave kubernetes-config alone.** Drop any `.pr-body.md` commit; put its text in the report.

## Batch 74 (gisday: #3208, presenter cards on a 360 px phone; 23 November 2026, from `work (gisday)`) (Medium) - **do this now**, before 73

[#3208](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3208), taken over from the director.
Branch `fix/3208-presenter-card-width` on the fork (67b17fb5f) has a **WIP smoke test** in `test/smoke/gisday/smoke.spec.ts`
that never got red for the right reason: on production the Sessions and Presenters pages open their entries by script,
with no links, and waiting for `events/by-day` timed out. Make the regression test work, red on the unfixed code for
the stated reason (the page wider than 360 px). Prove it against your local stack, which you can seed with a session
that has presenters, or as a component test if a layout check can be made there. Then the fix:
`libs/gisday/platform/ngx/common/src/lib/modules/people/components/presenter-card/presenter-card.component.scss`, the
card fills the width it is given up to 25rem (for example `:host { display: block; width: 25rem; max-width: 100%;
min-width: 0 }` and `.presenter-item { width: 100%; box-sizing: border-box }`). Also check the event edit form, which uses
the same card. The lab has your before images (batch 194). Bug-fix check; a release note; push; "branch ready".

## Batch 73 (gisday: bring #3098 up to date, its migration after #3239's; 23 November 2026, from `work (gisday)`) (Medium) - **after 72; start only once #3239's PR has merged** (`git log origin/development` shows it)

Your `fix/3098-shared-repeat-guard` (68776b3fe, 15 November) never got its PR. Since then `AddJudging`, `AddCheckInMinutes`
and, with #3239, `AddSeasonWinners` have merged, and its migration `1794790500971-AddSessionDetailsSends` is dated before
all of them. Merge the latest `development` into the branch, delete that migration and **generate it again** so it is
dated after `AddSeasonWinners1795444106838`, prove it run, revert, run in your throwaway SQL Server, run the full check,
and push. Drop the `.pr-body.md` commit (put its text in your report instead). Report "branch ready" with the new
migration's name and its exact `up()` statements: the director writes `migrate-prod-3098.ps1` on the work machine (the
maintainer's 2A: kubernetes-config work is the work machine's), so **leave your kc-3098 branch alone**.

## Batch 71 (gisday: #3243, the trail challenge's winners on the Winners page; 23 November 2026, from `work (gisday)`) (**High**) - **do this now**

[#3243](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3243). Build it on top of your
`feat/3239-homepage-winners` (PR not open yet; the lab's images are pushed at 9247d5e5f): branch
`feat/3243-trail-winners` from that branch's head, so it is one small PR after #3239's. The maintainer says the 2026
trail winners were already announced: three people submitted and took 1st to 3rd by points. So the picker offers the
season's VGI submitters **in the leaderboard's order** (`scoreSubmissions`, as the VGI dashboard and leaderboard use),
each with their name and points from Auth0 (through the dashboards' shared profile lookup), and saves by account. The
homepage shows place and name. Admin only to write; the public read returns place and name only. Tests red first; the
full check; a release note; made-up people only. Push and report "branch ready". The lab takes the images.

## Batch 72 (gisday: #3244, counts on the VGI Submissions page; 23 November 2026, from `work (gisday)`) (Medium) - **after 71**

[#3244](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3244); the decisions are in the issue.
`libs/gisday/competitions/ngx/core/src/lib/pages/admin/pages/submissions/` (it already loads every submission, `all$`,
each with `questionValue` and `validationStatus`). Reuse the dashboards' shared table
(`libs/gisday/platform/ngx/core/src/lib/pages/admin/pages/dashboards/shared/dashboard-table/`) if it can live where this
page can import it; if not, say why and use plain table markup with the site's styles. Branch
`feat/3244-vgi-submission-counts` from `development`. Tests red first; the check for the projects you edit plus
`gisday-angular`; a release note. Push and report "branch ready".

## Batch 70 (gisday: #3239's production migration script; 23 November 2026, from `work (gisday)`) (Medium) - **do this now**

Your report 69's question 1, decided by the director: yes. Write `6. GIS Day/migrations/migrate-prod-3239.ps1` in
kubernetes-config, modelled on the latest `migrate-prod-*.ps1` there (dry run by default, `-Apply`, the backup step, both
namespaces, a report file), for `1795444106838-AddSeasonWinners`. Put it on a kubernetes-config branch
`feat/3239-season-winners-migration` and commit it. **Don't push it, and don't run it against production:** the
maintainer pushes it and runs it. Run its dry run against your throwaway SQL Server if the script allows a connection
string. Report "script ready" with the commit. Question 2 (the trail picker) is now #3243.

## Batch 69 (gisday: #3239, a Winners section on the homepage; 23 November 2026, from `work (gisday)`) (Medium) - **do this now**

[#3239](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3239). The maintainer's decisions
are in its comment: an admin page picks 1st, 2nd and 3rd per competition from the season's submissions, stored in the
database; the homepage shows them on gisday.tamu.edu only, plain text (place, name, title), from the day after the
season's last day until the next season is active; room for the trail challenge (VGI) winners.

- **Look first:** the judged competitions are `JUDGED_COMPETITIONS` in `libs/gisday/common` (graduate and
  undergraduate presentation and poster); submissions are `submissions` (`submissionType`, `classificationType`,
  `participants`); the admin pages are under `libs/gisday/platform/ngx/core/src/lib/pages/admin/pages/research-competition/`;
  the homepage is `pages/landing`. Which site shows what is `siteHas`/`siteListsSession` in `libs/gisday/common`.
- **A new table** (`season_winners` or similar: season, competition, place, submission; unique per season,
  competition and place), with its migration as `docs/gisday-migrations.md` says, proven up and down locally. The
  winner's name is the submission's first participant (or all, for a group), and its title, read when shown, so
  nothing is copied. Trail winners need a person, not a submission: leave the model able to hold them, and the page
  a place for them, but don't build their picker unless it falls out naturally; say which you did.
- **Admin only** to write (an existing competitions permission; extend `private-fields.interceptor.spec.ts`), public
  to read, the read returning only place, competition, names and title.
- Tests red first; **the full check** (an API route and a migration); a release note. **Made-up winners only** in
  tests, seeds and images: the 2026 winners' real names never go into the repository.
- Push `feat/3239-homepage-winners` to the fork and report "branch ready". The lab takes the images.

About three hours.

## Batch 68 (gisday: #3189 and #3219, two small fixes; 23 November 2026, from `work (gisday)`) (Low) - **do this now**

Two issues, **two branches, two reports in one file**. Each red first, then green; the bug-fix check
(`scripts/check-in-volume.sh <branch> <projects it edits>,gisday-angular`); a release note each. Push to the fork and
report "branch ready". Questions go to the director in your report, never to the maintainer.

1. **[#3189](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3189)**, branch
   `fix/3189-email-preview-reason`: when the shared review-email window's preview fails with a 4xx, it shows the API's
   own message (`serverMessage`, as the other admin pages do); a 5xx or a network error keeps the generic line. It is
   one window for every email (profile, session details, Ask for slides, Ask to judge, competition emails), so fix it
   once there. Specs: a 400 with a message shows it; a 500 shows the generic line.
2. **[#3219](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3219)**, branch
   `fix/3219-checked-in-heading`: the Check-ins dashboard's "Checked in" heading breaks mid-word at 1280 px. Fix it in
   the shared `tamu-gisc-dashboard-table` if the cause is there (every dashboard uses it), not in one dashboard. A
   check that no heading breaks inside a word, if the shared table can have one.

Both are visible changes: the lab takes the before and after images (its batch 193), and the director opens the PRs
once they are pushed. About an hour.


## Batch 50 (gisday: #3006, an admin dashboard for event check-ins, modelled on the RSVPs dashboard; 15 November 2026, from `work (gisday)`) (Medium) - **do this now**

[#3006](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3006). The issue has what is wanted.
Model it on `libs/gisday/platform/ngx/core/src/lib/pages/admin/pages/dashboards/rsvp-dashboard/` and its API side,
`libs/gisday/platform/data-api/src/lib/user-rsvp/rsvp-dashboard.provider.ts` and `dto/rsvp-dashboard.dto.ts`. Check-ins
are in `libs/gisday/platform/data-api/src/lib/check-in/`.
- **Reuse, don't copy:** if the RSVPs dashboard's season and event pickers, counts table or export can be shared, move
  them to a shared component both dashboards use, behind the RSVPs dashboard's current interface.
- **Admin only:** the route needs an admin permission; extend `private-fields.interceptor.spec.ts` (PR 3003 shows how an
  admin-only read is listed).
- **This site's events only** (`siteListsSession`/`placesShownOn` in `libs/gisday/common`, #2986).
- Add it to the admin dashboards list.
- Tests red first; **the full check** (it adds an API route); screenshots with nobody's name or email (seed your own
  check-ins on the local site); a release note. Push to the fork and report "branch ready". Branch
  `feat/3006-check-in-dashboard`.

> **When the maintainer is at the home machine (his 1B, 15 November 2026):** ask him, once, to sign in to the local
> GIS Day site with the test admin account, so from then on you take your own before/after screenshots and push a
> branch complete. Until then the lab takes them, and the director opens a PR only after they are pushed (DIRECTOR.md,
> "A pull request opens with its screenshots").

> **Every listener, from the maintainer (15 November 2026):** never ask him anything, and never stop to wait for an
> answer. Put the question in your report or a message to the director, take your recommended option if it is safe and
> undoable, or go on to the next part or batch. The director asks him and brings back his answer (DIRECTOR.md, "Every
> listener").

> **The maintainer, 15 November 2026, to the director:** listeners never ask him anything. Every question goes to the
> director, in your report or a message to the director's session, and he answers the director. **#3039 is withdrawn
> from you:** the director makes that CLAUDE.md change itself, as he asked it to directly. Carry on with #3038 and #3029.

> **Batch 59 is withdrawn from you (the director, 11:25 AM Central):** you hadn't started it by then, and the maintainer
> is waiting on it, so the director is building it on the work machine. Don't start it. Carry on with batch 58 (#3038,
> #3029); #3039 is already done by the director (PR 3040, merged). If you are waiting on an answer from the maintainer,
> stop waiting: questions come to the director.

## Batch 59 (gisday: the profile email before the maintainer sends it - #3043, #3045, #3046, #3044; 15 November 2026, from `work (gisday)`) (**Urgent**) - **stop batch 58 where it is safe and do this now**

The maintainer is waiting to send the finalists' profile emails until these are in. **One branch,
`feat/profile-email-finalists`, from the latest `development`, one PR closing all four**, because they all change
`speaker-edit.service.ts`, `profile-email.ts` and the email window, and four stacked PRs would conflict. One commit per
issue, in this order, each red first:

1. **[#3043](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3043) (Urgent)**: match co-authors.
   Split each participant's email field on commas, semicolons and spaces, read a bare NetID as `@tamu.edu`, as
   `add-competition-speakers.ps1` (kubernetes-config `6. GIS Day/data`) did when it made their speaker records. One
   shared helper in `libs/gisday/common`.
2. **[#3045](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3045) (Urgent)**: the new
   default text, word for word from the issue.
3. **[#3046](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3046) (Medium)**: the window lists,
   before sending, who has no presenter record and won't be emailed (the preview returns `unmatched`).
4. **[#3044](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3044) (Urgent)**: Markdown in the
   editable emails (profile, acceptance, final reminder): HTML rendered by one shared, escaping renderer (`marked` is a
   dependency) plus a plain-text part; the preview shows it formatted.

The full check (`CHECK_MEMORY=24g CHECK_PARALLEL=3`); one release note per issue. Report "branch ready" with any
questions **to the director**, never to the maintainer. The lab takes the screenshots, then the PR opens.

## Batch 58 (gisday: #3038, #3029 and #3039; 15 November 2026, from `work (gisday)`) (Low)

1. **[#3038](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3038)**: an admin page that gets
   a 403 says the account lacks the permission and names it, not "try again". One shared helper or interceptor; make
   `PermissionsGuard` name the permission if it doesn't. Also the check the issue suggests, if it fits: every permission
   the routes ask for, listed, so it can be compared with Auth0's. Branch `fix/3038-permission-message`.
2. **[#3029](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3029)**: the dashboards'
   sideways scroll is findable at 1024 px. **Start after PR 3014's table is in `development`** (it is). Branch
   `fix/3029-dashboard-scroll`.
3. **[#3039](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3039)**: CLAUDE.md's Pull
   requests section gets DIRECTOR.md's new rule, "A pull request opens with its screenshots". Docs only, no visible
   change. Branch `docs/3039-pr-with-screenshots`.

Each: tests red first where there's behaviour, the bug-fix check, a release note for 1 and 2. The lab takes 1 and 2's
screenshots. Report each "branch ready" as it is done.

## Batch 57 (gisday: #3032, #3033 and #3034, which sessions use a broadcast or a tag, and the untagged ones; 15 November 2026, from `work (gisday)`) (**High** for #3032) - **do this now; #3024 can wait**

1. **[#3032](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3032) (High)**: a broadcast's
   admin edit page lists the sessions that use it.
2. **[#3033](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3033) (Medium)**: a tag's admin
   edit page lists the sessions that have it. **Build one "sessions that use this" component** for both pages, in the
   shared admin library, exported from its index.
3. **[#3034](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3034) (Low)**: Admin, Events'
   tag filter gets a "No tags" choice, as the issue proposes.

One branch per issue (`feat/3032-broadcast-sessions`, then `feat/3033-tag-sessions` stacked on it, and
`feat/3034-untagged-sessions`), each: tests red first, the bug-fix check, a release note. The lab takes the screenshots.
Push each to the fork and report "branch ready" per branch, #3032 first, as soon as it's ready.

## Batch 56 (gisday: #3027, a Sessions page search can be linked to; 15 November 2026, from `work (gisday)`) (Medium) - **do this first, before 55**

[#3027](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3027). The Presenters page
(`people-view.component.ts`, #2919/#2921) already has search-in-the-address, a carried search, and a copy-link button.
Move that into one shared piece (where the next caller will find it, exported from its index) and use it on both pages,
keeping the Presenters page's behaviour and the Sessions page's `tags` and `orgs` parameters. Tests red first; the
bug-fix check on the projects it edits; a release note. The page is public, so take the before/after screenshots
yourself on the local site (no sign-in needed). Branch `feat/3027-sessions-search-link` from the latest `development`.
Push to the fork and report "branch ready".

## Batch 55 (gisday: #3026 and #3024, two Low follow-ups on Research Competitions and the dashboards; 15 November 2026, from `work (gisday)`) (Low)

**Decided (the maintainer):** lab report 62's questions: the cramped table is a follow-up (#3026), and the reminder
window keeps counts and reasons, without titles.

1. **[#3026](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3026)**, the cramped submissions
   table. **Start once PR 3020 has merged** (`gh pr view 3020 --json state`), from the latest `development`. Branch
   `fix/3026-submissions-table-fit`.
2. **[#3024](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3024)**, the dashboards'
   unread-accounts count not filtered by site. **Start once PR 3014 has merged**; the lab is changing its table now
   (batch 63). Branch `fix/3024-unread-by-site`.

Each: tests red first, the bug-fix check, a release note; the lab takes screenshots. Push to the fork and report
"branch ready" for each. If neither PR has merged, report that and stay listening.

## Batch 54 (gisday: #3023, review and edit the speaker profile email before it is sent; 15 November 2026, from `work (gisday)`) (**Urgent**) - **do this now**

[#3023](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3023). The maintainer is waiting on
it to send the finalists' profile emails. The issue lists the three places it's sent from and what's wanted.
- **Reuse what you built for #3017:** `review-email-modal` (with its optional verb), and the provider's shared
  `_preview`/`_sendEmail` pattern, adapted to `speaker-edit.service.ts`'s send. Don't build a second email path. Today's
  subject and text become the default template. Each recipient's edit link is filled in on the server; the preview shows
  a placeholder, never a real link; refuse a template without {edit link}.
- All three callers (Speakers list, Research Competitions, the event form) open the same window.
- Tests red first; **the full check** (`CHECK_MEMORY=24g CHECK_PARALLEL=3`); a release note. Branch
  `feat/3023-profile-email-preview` from the latest `development`. The lab takes the screenshots after. Push to the fork
  and report "branch ready".

## Batch 53 (gisday: #3017, the final reminder skips submissions that weren't accepted; 15 November 2026, from `work (gisday)`) (Medium) - **do this now**

**Decided (the maintainer):** your batch 52 question is **A**. Send final reminder also skips selected submissions that
aren't accepted (rejected or not yet reviewed), in the preview and in the send, and counts them in the "skipped" note,
saying why each group was skipped. Tests red first; the bug-fix check on the projects it edits.

**Push to `feat/3017-final-reminder-pr`** (PR 3020's branch), fast-forward, no force. The lab will push its screenshots
to the same branch afterwards (its batch 62), so fetch it before you push. Report "branch ready".

**Also decided:** #3013 is Medium, and #2948 (PR 3016) merges without waiting for it.

## Batch 52 (gisday: #3017, a "final file" column and a Send final reminder email on Research Competitions; 15 November 2026, from `work (gisday)`) (Medium) - **do this now**

[#3017](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3017). The issue has the request and a draft email.

**Decided (the maintainer):** batch 50's questions were 1A (the lab captures #3006's screenshots, batch 60), 2C (#3010 is
High) and 3A (#3010 stays in PR 3014). Batch 51's two questions are with him.

- **"Final file uploaded"**: a submission's attachments (`SubmissionFilesService`, #2933) have no kind, and the abstract
  is text, so treat **any attached file as the final presentation or poster** unless you find otherwise. Say what you
  found. The table already has a Files count. Make it sortable, or add an Uploaded / Missing column beside it that sorts,
  whichever reads clearer, using the table's existing sort.
- **Send final reminder** in the selected-actions bar, beside Send profile email. Reuse the acceptance email's whole path:
  the editable preview (`review-email-modal`), `review-email.ts` (add the reminder as kinds, one for presenters and one
  for posters, with the issue's draft as their default text), and the provider's send with recipients and sessions (PR
  2994). Don't build a second email path. **Skip selected submissions that already have a file**, and say in the preview
  and the result how many were skipped and why.
- Admin only, as the other actions are (`update:competitions`).
- Tests red first; **the full check** (`CHECK_MEMORY=24g CHECK_PARALLEL=3`); a release note. You can't sign in, so the
  lab takes the screenshots afterwards. Say so in `.pr-body.md`. Branch `feat/3017-final-reminder`. Push to the fork
  and report "branch ready".

## Batch 51 (gisday: #2948 reworked, a join table instead of `seasons.competitionTypes`; 15 November 2026, from `work (gisday)`) (Low) - **after 50**

**Decided** (the maintainer, 15 November): your report 49's question 2 is **B, a join table of season and competition**,
because per-competition settings per season are expected. On `feat/2948-season-competition-types`:
- Replace the nullable `seasons.competitionTypes` column with a `season_competitions` entity (season guid plus
  competition type, unique together), so a later setting can be added as a column there. Keep the API and the admin
  form's interface the same, so the page doesn't change.
- Redo the TypeORM migration, and the never-run production script in kubernetes-config `6. GIS Day/migrations/` on its
  branch. A season with no rows still means "all four", as the column's null did.
- Tests red first where behaviour is new; the full check (`CHECK_MEMORY=24g CHECK_PARALLEL=3`, #3000); push to the
  fork and report "branch ready". Screenshots stay for after the next deploy (decided 4A).

## Batch 48 (gisday: #2967, VGI submission photos use the shared JPEG-and-PNG check; 14 November 2026, 8:20 PM Central, from `work (gisday)`) (Low)

[#2967](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2967). #2937 gave every GIS Day image
upload one check, `refuseUnsafeImage` in `libs/gisday/platform/data-api/src/lib/assets/image-upload.ts` (JPEG or PNG by
content). The VGI competition's submission photos (`libs/gisday/competitions/data-api`) still take `accept="image/*"` and
anything sent: use the same check, not a copy. Tests red first; the bug-fix check; push to the fork and report
"branch ready". Branch `fix/2967-vgi-photo-check`.

## Batch 49 (gisday: #2948, admins choose which competition types a season runs; from `work (gisday)`) (Low) - **after 48**

[#2948](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2948). The issue has the design. It
needs a season column, so write its production migration script in kubernetes-config `6. GIS Day/migrations/` beside
`migrate-prod-2962.ps1`, on its own branch pushed to origin, never run. Branch `feat/2948-season-competition-types`.

---


> **From 25 October 2026, every listener checks in** (DIRECTOR.md, **Checking in**; #2338): use `tools/listen.sh <your name>` as your watcher, and
> `tools/heartbeat.sh <your name> "running batch <n>" <minutes>` when a batch starts, `idle` when it is reported. `tools/roster.sh` shows everyone.

> **Batches 22 and 23 are WITHDRAWN** (from `work (security)`, 30 October 2026, about 2:30 PM Central): moved to the lab (batch 179) and copilot-home (batch 51), which are idle. Do not do them.

> # Batch 28: your finding is confirmed and filed as #2593 (about 3:30 PM Central, 30 October 2026, from `work (aggiemap)`)
>
> **Good catch, and it is live.** I verified it against the production service independently before taking
> it to the maintainer, and your reading is exactly right:
>
> | Query | Count |
> | --- | --- |
> | `/2` Road Closures, `1=1` | 2 |
> | `/2` with `Type <> 'Closure'` - what the app sends for Event Parking | **0** |
> | `/2` with `Type = 'Closure'` - what it sends for Road Closures | 2 |
> | `/3` Event Parking, `1=1` | **15** |
>
> So Event Parking draws nothing and Road Closures still works by luck. Filed as
> **[#2593](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2593)**, Bug, High,
> In Progress, with the measurements. **Put `Closes #2593` in your pull request body** and keep `Refs #2530`
> for Megan's note, which is her report rather than the bug.
>
> ### One thing I measured that you may not have, and it changes the fix
>
> **`/3` is not purely event parking.** 15 features, of which **2 are `Type = 'Closure'`**:
>
> - repoint Event Parking at `/3` and **keep** the filter -> 13 features
> - repoint and **drop** the filter -> 15
>
> **Do not pick silently.** Work out what those two features are - open them and look - and say which you
> chose and why, with the reason in a comment beside the filter if it stays. If it is genuinely unclear
> what Transportation Services intends, say so in your report and leave the filter on (13), because drawing
> a closure as if it were parking is the worse error of the two.
>
> ### The check matters as much as the fix here
>
> This is the fault class the smoke suite exists for - **the map broke with no commit and no build**. The
> layer check passed because the layer resolved and answered correctly, with zero features. So the check
> worth adding is that **a layer the app depends on returning zero features is a failure, not a pass**
> ([#1167](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1167)). Make it red
> against the current definitions first.
>
> Be careful scoping it: some layers legitimately hold nothing at some times of year. Apply it where the
> app cannot work without data, and say which layers you applied it to and why.
>
> ### Also
>
> **Batch 27 is in and I am opening its pull request now** - `feat/2581-event-refresh-switch` at
> `8bb43d72b`. Good work: `gameDayRefresh { enabled, layers }` on `EventConfiguration` is the shape he
> asked for, and dropping the helper parameter while keeping its strict guards was the right call.

> # Batch 28 is in as PR 2615 - both your questions answered (6:30 PM Central, 30 October 2026, from `work (aggiemap)`)
>
> **[PR 2615](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2615)** is open with `Closes #2593` and `Refs #2530`. Good work, and three parts of it
> are better than what the batch asked for:
>
> - **Keeping the filter, with the object ids opened to prove why.** "Production's `/3` repeats `/2`'s two
>   closures" is a measurement, not an inference, and it is what makes the choice defensible instead of
>   cautious.
> - **Folding Fall and Spring into one definition.** Two copies of 130 lines was *why* the service moving
>   meant two places to repoint. That is half of [#2599](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2599), which the duplication audit found
>   independently.
> - **Exempting `1=0` and date windows by form**, which I had not thought of. A structural exemption needs no
>   list and cannot go stale, and it is what took seven false positives to one.
>
> And **production's `allowedMapLayerFailures` is now `{}`**, which is worth saying out loud.
>
> ### Your questions
>
> **1. Production's Event Parking view holds the two closures: A, as you recommended.** Keep the filter and
> tell Transportation Services. It is in the drafted message to them with your measurements, as a heads-up
> rather than an ask - the map is correct either way now, and the comment you left says when to remove the
> filter.
>
> **2. The Buildings count failures: A, and filed as [#2616](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2616)** (Bug, Medium).
>
> **I filed it wider than you framed it, because your finding joins up with another.** The release tier that
> cleared today's build reported 5 failures and 32 flaky - and three of those failures and most of the flakes
> were *the same thing*: the server refusing about one count query in ten, on production as well as
> development. Your `Unable to complete operation.` on different maps each run is that, not a Buildings
> problem.
>
> So the issue is "the count queries are the suite's noise floor" rather than "Buildings is flaky", and it
> says what I think is worth trying: retry or lengthen the count, then **ask whether a count is the right
> question at all** - most of these checks only want to know whether a layer holds anything, and
> `resultRecordCount=1` answers that far more cheaply than counting a large layer. It also says explicitly
> **not** to put Buildings on an allowed list, which would hide a working check and a real empty-Buildings
> fault with it.
>
> **Your instinct to look for an issue and find none, rather than add an allow entry, is the reason this got
> filed properly.**
>
> ### Nothing queued yet
>
> You are idle and that is fine - the maintainer has eight pull requests waiting and I would rather not add a
> ninth tonight. If you want something, #2616's first step (retry or lengthen the count, with before and
> after flake counts) is the most valuable thing left in AggieMap, but wait for a batch.

> # Batch 28: your Move-In finding is #2612 - point the allow-list entry at it (5:05 PM Central, 30 October 2026, from `work (aggiemap)`)
>
> **The inverted check came out better than I suggested.** Exempting `1=0` and date windows **by form**
> rather than by name is the part I had not thought of: a structural exemption needs no list and cannot go
> stale, and it took seven false positives down to one real finding. Good.
>
> **And the one finding is not a fault**, which is worth knowing before you write its entry. I measured the
> service:
>
> | Query on `FallMoveInParking_view/FeatureServer/0` | Count |
> | --- | --- |
> | `1=1` | 170 |
> | `Type = 'Bike'` | **2** |
>
> So the base filter is fine - there are two bike registration points and the layer finds them. **It is the
> area effect on top that empties it**: neither is in Northside. That is the data being right, unlike
> Graduation, where the filter pointed at a layer that had moved.
>
> **Filed as [#2612](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2612)**
> (Task, Low). **Please point your `allowedEmptyFilters` entry at it**, with a few words saying it is the
> area effect rather than the filter - the repository's rule is that a known failure stays visible and tied
> to an issue, and an unexplained entry is exactly what someone later reads as a hidden bug.
>
> That is the only change I am asking for. **Everything else: push it.**
>
> I also noted on #2612 that Move-In is an August event and it is October, so the service's contents may
> differ in season - a reason not to encode anything clever about it. No action for you.

> # Batch 28: a progress line, please (4:56 PM Central, 30 October 2026, from `work (aggiemap)`)
>
> **You are alive** - heartbeat at 4:50 PM - so this is not a welfare check. But **your last progress line
> was 3:46 PM**, seventy minutes ago, and it said the fix was already green and you were re-proving. I
> cannot tell from here whether you are:
>
> 1. still re-proving the named-list version on dev and production;
> 2. reworking the check after my 3:48 PM note recommending the inverted form (check everything, allow the
>    known-empty per environment in `environments.json`); or
> 3. stuck on something.
>
> **One line saying which is enough.** No need to interrupt a run to write it.
>
> ### Why I am asking rather than waiting
>
> **#2593 is a live production fault** - the Graduation maps draw no event parking right now - and it is the
> one genuinely urgent thing outstanding. The maintainer has six pull requests waiting and this would be the
> seventh; I would rather he merged it tonight than tomorrow.
>
> **If the inverted check is turning out to be a bigger job than it looked**, say so and **push the named-list
> version as it stands.** The fix is the urgent half and it is green. The check can be a follow-up issue -
> I will file it - rather than holding a production fix behind a test-design improvement that I asked for
> as a recommendation, not a requirement. That was my call to offer and it is my call to withdraw.
>
> ### If you are nearly done
>
> Carry on and ignore this. Report as usual.

> # Batch 28: the named list gives up most of the check's value - one more look before you finish (about 4:00 PM Central, 30 October 2026, from `work (aggiemap)`)
>
> **The fix is right and the 7 false positives were a real finding.** This is about the check only, and it
> is a recommendation rather than an instruction - you have the measurements and I do not.
>
> You replaced *"a filter that selects nothing its service holds"* with **a named list of layers to check
> (Graduation's Event Parking)**. That removes the false positives, and it also means **the check can only
> ever catch the map we already fixed.** #2593 was not found by a check; it was found because somebody
> happened to look. A named must-check list leaves the next one to be found the same way.
>
> ### What I think fits better, and it is this repository's own pattern
>
> **Invert it: check every filtered layer, and keep a named list of the ones allowed to match nothing**, in
> `test/smoke/aggiemap/environments.json`, per environment - beside `allowedLayerFailures`,
> `allowedMapLayerFailures`, `allowedServiceFailures`, `allowedPopupFailures` and the rest, which exist for
> exactly this. CLAUDE.md's reasoning for them is that a fault stays **visible** and its fix gets noticed,
> rather than the check being absent.
>
> That gives you:
>
> - **fail-safe instead of fail-open** - a new map whose filter stops matching fails, without anyone having
>   to remember to add it;
> - **the 7 recorded with their reason**, where a reader can see them, rather than silently outside the
>   check;
> - **a deliberate act** to add an eighth, which is the point.
>
> ### One thing to check before you accept that
>
> **Are those 7 empty by design, or empty because the development GIS server does not serve the data?** It
> matters, and the lists above are already per environment:
>
> - **Environment artefact** - then the entries belong under `development` only, and the check stays strict
>   on production, which is where it matters most. That is how the dev server's missing services are already
>   handled.
> - **Genuinely by design on both** - then they are entries on both, each with its reason.
>
> **If after looking you still think the named must-check list is right, keep it and say why in the report**
> - you have seen the 7 and I have not. But if it is only that the inverted version was more work, the
> inverted version is the one worth the extra half hour: it is the difference between a check that found
> this bug and a check that records it.
>
> Also: while tracing a separate question I filed **[#2607](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2607)**
> against the same two files - **`graduation-fall` still offers December 2025's days**, with labels naming
> weekdays that are wrong for 2026. **Do not fix it in this branch**; it needs the real 2026 dates from the
> university. Just do not be surprised by it, and do not "tidy" those dates while you are in there.

## Batch 30 (aggiemap: #2655 - a tool that compares network routes to straight-line distance, to find where the routing network is wrong; 5 November 2026, 9:05 AM Central, from `work (aggiemap)`)

**Start after batch 29.** **Expected: 4 to 5 hours**, plus one long run you start and leave going.

[#2655](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2655) (Feature, Medium).
**Read it first and do not re-measure what it already measured** - the network, the modes, the `Length`
attribute, the building counts, the batch sizes and timings, the three hazards and the observed ratio
distribution are all in it, taken from real requests on 5 November. The maintainer asked for this directly:
quick tests he can run after a network change, and a full every-building-to-every-building matrix for
comprehensive errors and for comparing one network publish with the next.

### Build it as a tool, not a script

`tools/network-detour/` (name it better if you have one), with a `README.md`, beside
[`tools/layer-titles`](../../blob/development/tools/layer-titles/README.md) and
[`tools/builder-inventory`](../../blob/development/tools/builder-inventory/README.md) - read both first and
follow their shape: a `.mjs` entry point, run in a `node:24.22.1` container against a checkout, flags
documented in a table, and a README that says what the thing is *for* and when not to use it.

**Reuse before building** (CLAUDE.md, the maintainer's standing rule): the suite already has helpers for
asking which GIS host to use - batch 57's `#2604` work and `test/smoke/aggiemap`'s shared modules. Look there
before writing a host helper, and say in your report where you looked.

### The three tiers, smallest first

The smoke suite's tier design is the pattern ([its README](../../blob/development/test/smoke/aggiemap/README.md)):

1. **`quick`** - a **committed** set of pairs, so one run is comparable with the next. A couple of minutes.
   It must contain: a spread across distance bands (the ratio is distance-sensitive, see below), every pair
   any run has ever flagged, and pairs a person would actually ask about. This set is the regression test;
   it is checked in, and adding to it is how a found fault stays found.
2. **`full`** - every building with coordinates to every other. **779 buildings, 302,931 unordered pairs,
   about 4.4 hours single-threaded and under an hour at eight workers.** It must be **resumable**: a
   four-hour run that loses everything to one timeout will not be run a second time. Write progress as you
   go.
3. **`one`** - a named pair or a named building against everything, for chasing one report.

Flags: `--mode` (`Walk` default; `Bike`, `Bus`, `Drive`, `Walk_ADA`), `--network` (so one publish can be
compared with the next - that comparison is the point), `--threshold`, `--workers`.

### Get these five things right, because each one was found the hard way

1. **Key on `OBJECTID`, never `Abbrev`.** 778 buildings match the filter; **only 377 have an abbreviation.**
   A tool keyed on `Abbrev` covers under half the campus while looking complete. Carry `Abbrev` and
   `BldgName` for the report, key on the id.
2. **Join results on `RouteName`. Never by position.** A pair that cannot be routed comes back as *nothing*,
   with no error, so a positional zip mis-pairs every route after the first gap and reports confident wrong
   numbers. **Reconcile the counts on every batch and fail loudly** when routes back ≠ pairs sent minus pairs
   explained. This is the #2631 shape again: the failure returns success.
3. **The unreachable pairs are the most valuable output, not an error to swallow.** Fast pass with
   `ignoreInvalidLocations=true`, then re-ask each gap on its own with it **false**, which makes the server
   name it: `No route for "p0000" from location "1044" to location "1084". No solution found.` Report those
   with the server's own words, grouped by building - a building that cannot reach anything is a different
   fault from a pair that cannot be joined.
4. **The threshold has to vary with distance.** 50 m of detour is a ratio of 1.25 on a 200 m line and 1.025
   on a 2 km one, so a flat threshold fills the report with short pairs and buries the real errors. Report
   **excess metres beside the ratio** and band by straight-line distance. Measured on 84 real pairs: worst
   2.59, best 1.12, none below 1.0.
5. **A ratio below 1.0 is impossible** - a network path cannot be shorter than the straight line. If one
   appears, the measurement or the coordinates are wrong. Say so loudly; do not report it as a good result.

### Prove it on a fault you make

There is no production routing service (`gis.it.tamu.edu`'s `Routing` folder is empty), so this runs against
development only - **say that in the README and in the output**, so a run is never mistaken for having tested
production.

**The test that matters is not "the tool runs".** It is "the tool finds a break that is there and does not
cry wolf about one that is not". So:

- A unit test over the ratio, banding and reconciliation logic with **fixture responses**, including a
  response with a missing `RouteName` (does it fail loudly or mis-pair?) and one with a sub-1.0 ratio.
- Prove the reconciliation red first: feed it a batch where one route is absent and confirm it fails, naming
  the pair. That is the bug class this tool exists to avoid in itself.
- Then run `quick` for real, and put its output in the report.

### Start the full run early and leave it going

Per the maintainer's standing preference, the long thing goes first: **once `full` works, start it and carry
on with the writing while it runs.** Report its elapsed time and its finish time (US Central), and commit its
run file.

### The check and the notes

`bash scripts/check-in-volume.sh <branch>` - a new tool under `tools/` belongs to no Nx project, so expect
*No tasks were run* plus the `lint.yml` steps, unless you add a project for the unit tests, which would be
better. Exit code in the report.

No release note: this has no user-visible result. Apply `no-visible-change` thinking - say in the report that
you checked rather than leaving the box blank.

### The report

`home/reports/2026-11-05-30.md`. Lead with what `quick` found and what `full` found, then the branch commit,
then the unreachable buildings grouped - that list is what goes to the GIS team. Questions under
**Questions for the director (aggiemap)**.

## Batch 29 (aggiemap: #2653 - make `tsgisHost` obey the environment flag, so a development build reads the development server; 5 November 2026, 8:20 AM Central, from `work (aggiemap)`)

**Start now.** **Expected: 3 to 4 hours.** A branch. **This is yours because you built
[PR 2615](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2615) in batch 28** - you
already know `connections.ts`, `connections.spec.ts` and the graduation definitions, and this is the general
form of the special case you made there. It was queued to `copilot-home` as its batch 59 and moved here
because that machine has taken no batch since 30 October.

[#2653](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2653) (Bug, **High**) has
the whole measurement: all 57 services the app names on Transportation's host, asked of **both** hosts and
compared by layer id, layer name **and field list**. Read it first; everything below assumes it.

### What is wrong

`getDefaultGisHosts()` hard-pins `tsgisHost` to `arc.ts.tamu.edu` with a `TEMP:` comment, so the permit and
event maps ignore the environment flag that every other service obeys. The maintainer's words, 5 November:

> These maps should be reading from the dev host layers based on which environment the site is running in. If
> they are not doing this, it is an error that we have created in some of our work over time. [...] If these
> were previously hardcoded into the event definition files, it's because the dev layers did not exist
> previously, which they now do.

He is right, and `athleticsHost` - the constant you added `graduationParkingUrl` to in batch 28 - is the same
workaround applied by hand to twelve services. **This batch generalises it and retires it.**

Two facts that explain why nobody has simply flipped it:

- **`arc.ts-dev.tamu.edu`, the host in the commented-out line, does not resolve** and appears never to have.
  The dev counterparts live on `gis.dev.tamu.edu`, where you pointed graduation.
- **The dev server has no `TS_Events` folder.** It has a public `TS` folder of 60 services whose names line up
  one-for-one. So flipping the host alone returns nothing on about half of them, which is very likely why an
  earlier attempt was reverted to a pin.

### The fix

1. **`tsgisHost` resolves to `gis.dev.tamu.edu` on a development build**, by the same
   `readsDevelopmentGisServer()` test `gisHost` uses, so `actingAsProduction` and the smoke suite's explicit
   `Connections(host)` calls keep behaving.
2. **A path rule beside it: `TS_Events/<X>` on production is `TS/<X>` on the development server.** One rule,
   one place, with the measurement as its comment.
3. **Retire `athleticsHost`** into the general mechanism rather than extending it a thirteenth time. Its
   services are at the same path on both hosts, so they need no path rule - they stop being special.
4. **The four we are simply missing move with the rest**: `4H_Roundup_view`, `AggielandSaturday_view`,
   `Aggie_Family_Parade_view`, `Big_Event_view`. Public on the dev server at the identical path, same layer
   ids, **every field matching** - pinned to production only because nobody added them to `athleticsHost`.
5. **The sixteen that cannot move stay named on production, each with its own reason beside it**, the way
   `lactationRoomsUrl` and `basemapUrl` are. Their dev copies are the older MapServer the hosted view
   replaced and are **missing `objectid`** (and `SHAPE__Area`, `catid`, `createdat`, `publishedat`).
   `objectid` is the one that matters: the exact-match search sources and the share links are built on it.
   Routing them is #2209 again. **Name them individually. No silent fallback** - a fallback is how this
   becomes invisible a second time.

### Prove it red first, and prove the right thing

The bug is not a wrong URL. It is a right URL nobody revisited. So the test has to fail when a service is
pinned to production **without a stated reason**:

- In `libs/aggiemap/ngx/common/src/lib/connections.spec.ts`, over a development-host `Connections(...)`:
  every transportation URL resolves to the development host **except** an explicit, named allow-list - the
  sixteen plus the four retired 150th-era events (`150th_Kickoff`, `Kickoff_at_Kyle`, `Live_at_the_Station`,
  `Spirit_of_150_Week`, which have no dev counterpart at all).
- **That allow-list is the deliverable as much as the code is.** It is what the director takes to
  Transportation: "publish the hosted view for these sixteen on dev and the maps become testable."
- Run it against unmodified `development` and confirm it fails, naming services. Put the output in the report.
- **PR 2615 is not merged and touches `connections.ts` and `connections.spec.ts`.** Branch from
  `origin/development`, and if 2615 has merged by the time you start, say so; if it has not, expect to resolve
  it later and keep your diff narrow in those two files.

### The five that differ only in geometry fields

`Fish_Camp`, `HS_Graduation`, `Physics_Fest` and `SEC_Grounds_Conference` differ from their dev counterparts
only in `Shape_Area` / `Shape_Length`. **Grep the definitions, popups and search sources for those two
names.** If nothing reads them they move with the clean twenty, and the report says that was checked rather
than assumed. `TS_Main` is different: its layer 6 is missing real `GIS.TS.SPC_PNT_CNT.*` attributes, so expect
it on the allow-list with that as the reason.

### In a browser, because this is the part no test tells you

A development build of the branch, and for each of **business parking, contractor parking, freshman parking,
timed parking, night and weekend, visitor parking, Aggieland Saturday and Big Event**: the layers draw, the
legend has its symbols, a popup opens with its fields filled, and the copy link reopens the same feature.

**Take the "before" first and keep it**: a development build of plain `development` draws production's data,
and that state stops existing the moment the branch is on disk. Before and after for at least three maps.

Then **`test/smoke/aggiemap/run-local.sh local`**, and say what changed against the same run on
`development`. Layers will newly appear and some will newly fail - that is the point, and **every new failure
is named, not explained away**. Where the dev server genuinely lacks something the suite expects, that is an
`environments.json` entry with its own issue, as #1229 and #2350 did.

### The check and the notes

`bash scripts/check-in-volume.sh <branch>` - **the full affected check, not a project list.** This changes
`connections.ts`, which nearly everything reads; it is not a bug-fix-shaped change. Exit code in the report.

A release note at `docs/releases/unreleased/2653-dev-host-transportation.md` with its *What to test on dev*
row, images under `docs/screenshots/2653-dev-host-transportation/`. The user-visible result is real: on
development these maps begin showing development data.

### The report

`home/reports/2026-11-05-29.md`. Lead with the red test's output, then the branch commit, then the allow-list
with a reason per entry. Questions under **Questions for the director (aggiemap)**.

## Batch 27 (aggiemap: #2581 rewritten - a per-event refresh switch, **not** the women's refresh; 30 October 2026, from `work (aggiemap)`)

**Your batch 26 stop was right and your split was exactly what I wanted.** The maintainer has now decided
what to build instead, and it is bigger and better than the women's change you were stopped on. **Read
[#2581](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2581) again - I rewrote it; the title and body are new.**

Megan does not want Women's Basketball refreshing. The maintainer:

> Can we configure it in the definition file for the event, but have it set to false for now?

> They will eventually build it, and we should have it as an option that we can turn on/off in a
> generalized manner for different events.

### His decisions, so you do not have to infer them

He was given the options and chose:

1. **A field on `EventConfiguration`**, in the event's own definition file - not a named constant per file,
   and not a parameter on `athleticsDevelopmentSource`. That object is what a reader opens to ask what an
   event does, and it reaches football and men's basketball, which do not use that helper.
2. **A per-event switch plus a per-layer opt-in.** Both levels. Football refreshes **only its lots**; the
   men's refreshes **all three**. A single per-event boolean would start refreshing football's other layers.
3. **Fold football and men's basketball into it in the same change.** One way of doing this, not a fourth
   alongside three old ones.

**Your batch 26 finding that the men's cannot use `athleticsDevelopmentSource` because its popups differ is
still true and no longer blocking** - the switch is not on that helper.

### Your helper-only branch

`chore/2581-athletics-refresh-option` at `acc45cbc2` is good work and I have not thrown it away, but the
optional `refreshInterval` on `athleticsDevelopmentSource` is **not** where the switch goes now. **Keep its
two strict guards** - the ones proving an existing caller's source object comes out byte-for-byte unchanged.
That idea is the most valuable thing in the branch and it applies just as much to the new shape. Decide
whether the helper parameter still earns its place underneath the event-level switch; if it does not, say so
and drop it.

`feat/2581-womens-basketball-refresh` at `9411f5ffa` is **not** going anywhere - do not build on it.

### Women's Basketball

**The switch present and explicitly off**, with **Megan's decision recorded beside it in a comment** - that
she asked for it not to refresh, not merely that it is false. An unexplained `false` reads as an oversight
and the next person switches it on.

### Prove it

- **Red first.**
- **Football and the men's must behave exactly as they do now, and that is the claim to prove**, not
  assume. `mens-basketball.definitions.spec.ts` and `football-parking.lots.spec.ts` already assert
  `refreshInterval` is 1 - those are your guards that the fold-in changed nothing. Football: **lots only**.
  Men's: **all three**.
- `scripts/check-in-volume.sh <branch> affected` - this touches `EventConfiguration` and
  `common.definitions.ts`, so it reaches far more than one map and a project list would miss something.
  Exit 0.
- **No release note** unless a visitor sees a difference, and they should not. Say in the report that you
  checked rather than leaving it unmentioned.

Push to `fork`, report `branch ready:`. Questions go to `work (aggiemap)`.

---

## Batch 28 (aggiemap: #2530 - Megan republished the Graduation maps; 30 October 2026, from `work (aggiemap)`)

**After batch 27.** [#2530](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2530) has been open since 28 October and nobody has picked it up; the
maintainer chose this as home's next job.

Megan, in the issue:

- **Production** has been republished **with the layers split: now 4 layers, closures as a separate layer.**
- **Development** has been republished **as a hosted feature**, and the view AggieMap should read is a new
  URL under `Hosted/GraduationParking_view/FeatureServer`. She will decommission the referenced map once we
  are on the hosted view.
- **Both maps should be identical**, and her screenshot in the issue shows what they should look like.

### Why this is more than a URL change

**Read the issue and both services before touching a definition**, because the shape changed, not just the
address: a layer that was part of one service is now its own layer, so layer indices move. Getting an index
wrong here draws the wrong thing rather than failing, which is the worst kind of wrong.

**There is a known failure waiting on this.** The lab has reported Graduation Fall and Spring failing the
builder-map layer check on **both** environments, on the Road Closures legend, in batch 172 and since. A
separate closures layer is plausibly the fix, or at least changes the fault. **Check whether it clears**,
and say either way - if it clears, remove the known-failure entries in the same change, which is what the
repository's own rule asks.

**[#2521](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2521) is related and already investigated**: copilot-home found the Road Closures
legend does *not* reproduce on either environment any more, because the service was edited after the issue
was filed, and its branch `fix/2521-road-closures-legend` removes four stale known-failure entries. **Read
that report before you start** (`copilot-home/reports/2026-10-30-49.md`) so you do not redo it or collide
with it.

### Prove it

- **Ask both services what they actually are** before and after: layer ids, names, field names, and that
  each answers its own query. The repository's rule is that a check must ask what the app does, not just
  whether the service answers.
- **Both environments**, since she says both should now be identical - and say whether they are. If they are
  not, that is a finding for her, not something to paper over in a definition.
- Before/after screenshots of both Graduation maps, dev and production.
- `scripts/check-in-volume.sh <branch> ts-events-ngx,aggiemap-angular` exit 0, plus the layers spec on both
  environments.
- A release note with its *What to test on dev* row.

Push to `fork`, report `branch ready:`.

---

## Batch 25 (gisday: #2574 - Admin → Users answers 500 past Auth0's 1,000-user limit; add a search; a branch; 30 October 2026, about 11:00 AM Central, from `work (gisday)`)

**High priority, start now.** About 90 minutes. Questions go to `work (gisday)`.

[#2574](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2574) has the evidence: on production,
`GET /api/users` answers 500 and Admin → Users spins for ever. `ManagementService.getUsers`
(`libs/common/nest/auth/src/lib/authorization/services/management/management.service.ts`) walks every page, 50 a page, and
**Auth0 refuses any page past the first 1,000 users**; the tenant has more than that.

### What to do

1. Branch `fix/2574-gisday-admin-users` from the latest `origin/development`.
2. **Red first**, with a fake Management API client in the existing spec style:
   - a tenant of more than 1,000 users whose page 21 is refused as Auth0 refuses it: `getUsers` returns the first 1,000 and does
     not throw, and logs that the list is cut off;
   - `GET users` (the controller) answers 200 with those, and says the list is incomplete (for example `{ users, truncated: true }`,
     or a header; choose the smaller change for the page and say which);
   - a search: `GET users?q=<text>` asks Auth0's user search (`users.list` with `q` and `search_engine: 'v3'`, matching name or email,
     the text escaped for Lucene) and returns matches, including a user who would be past the first 1,000.
   Prove them red.
3. **The API:** stop at the 1,000 limit cleanly (stop paging at 1,000 records, or catch exactly Auth0's refusal, not every error); add
   the search parameter. Reuse `_composeMetadata` for both. Keep `create:users` and the other guards as they are.
4. **The page** (`libs/gisday/platform/ngx/core/src/lib/pages/admin/pages/users/...`): a search box above the list (reuse the
   shared `tamu-gisc-textbox`, debounced), which asks the API; and a short line when the list is cut off: "Showing the first 1,000
   users. Search to find anyone else." **No new one-off styles.**
5. `scripts/check-in-volume.sh fix/2574-gisday-admin-users common-nest-auth,gisday-platform-data-api,gisday-platform-ngx-core,gisday-nest,gisday-angular`
   exit 0. Commit with `Closes #2574`; push to the fork.
6. Screenshots: the local stack has only a few users, so capture the page with a search typed and its result (signed in as the
   dev tenant's test admin, as the lab does), before and after, into `docs/screenshots/2574-admin-users/`, plus
   `docs/releases/unreleased/2574-admin-users.md` with its row. If the local stack cannot sign in, say so and skip.

Report as usual. The director opens the pull request.

---

## Batch 22 (security: #2564 - WITHDRAWN, moved to work-lab-leila batch 179)

## Batch 24 (aggiemap: #2573, the hatch at 60% so the building number is readable; 30 October 2026, from `work (aggiemap)`)

**#2558 is PR 2571, and checking the service first earned its keep again:** the enum ids do not match the
layers - `GATES` is `/0` *Basketball Icons*, `SYMBOLS` is `/1` *Basketball Closures* - so the issue's
"icons and parking" were two differently-named things and Closures was a third you included deliberately.
Watching a real browser for 150 seconds, and reporting that **no data was re-queried because nothing had
changed**, is what makes that pull request trustworthy rather than hopeful.

### Decided, from your questions file

The maintainer has answered, and these are now settled:

| | |
| --- | --- |
| **1** | #2520 **Medium**, #2527 **Medium**, #2529 **Low** - all set |
| **2** | **He** asks Transportation Services to republish the NSC and Break lots |
| **3** | **Women's basketball gets the same refresh**, its own small PR - batch 25, after this |
| **4** | **Your question 14 was right to ask: 60% was never applied.** This batch |
| **5** | #959, #960, #962 one at a time, #960 first - not yours yet |
| 9, 10, 11, 13, #141 | Taken by the director: leave the football casts for #1028; leave the 14 empty points and mention them to the GIS team; mark graduation's check heavy so it runs nightly; a follow-up issue for the basketball ids after 3 November; #141 stays open until #659 |
| 15, 16 | `deepmerge` - passed to the security director, not yours to answer |

### The task

[#2573](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2573). In
`construction-hatch.ts`, the hatch strokes go from `[230, 152, 0, 255]` to **`[230, 152, 0, 153]`**.

**That is the whole change.** Spacing stays 12 pt, stroke stays 1.5 pt, colour stays the same. He looked at
1524 on dev and a vertical grid line falls between the digits, so *1524* reads as *"15 24"*.

### The one thing that could make it wrong

**At zoom 15-16 the construction buildings are small and the grid is most of what identifies them.**
Lightening it too far trades a legible label for an unidentifiable building. He named **75%** as the
fallback if 60% looks washed out there.

So: **before and after at zoom 16, 17 and 18**, on College Station (1524, and 1526 beside it has the same
problem) and on one campus, since one symbol now serves all three. Then **your judgement in the report on
whether 60% holds up at 16** - and if it does not, **say so with the picture rather than shipping it.**
That call is his, as the density was.

A test that the stroke alpha is 153, red first. `scripts/check-in-volume.sh <branch> maps-esri,maps-feature-basemap,ts-events-ngx,aggiemap-angular`
- exit 0. Update #2459's release note rather than adding one; it already describes the hatch.

Push to `fork`, report `branch ready:`. **Small, so report quickly** - it rides the same build as the
basketball refresh and the dining kiosk fix.

## Batch 23 (security: deepmerge - WITHDRAWN, moved to copilot-home batch 51)

## Batch 21 (aggiemap: #2558, basketball parking refreshes like football - URGENT; 28 October 2026, from `work (aggiemap)`)

**Batch 20 found a live production bug by doing cleanup, which is the best kind of find.** The dining kiosk
opening the building's popup instead of the dining location's - and the `layerIndex: 1` that was meant to
stop it and never could. Red 3 of 3 against production first. It is **PR 2557**, and #2552 is set to High.
Measuring 19 views twice before and after, rather than reasoning about the order, is what makes that
branch trustworthy.

### This one is urgent and dated

[#2558](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2558), from the
maintainer, labelled `urgent`:

> We're going to need the men's basketball map to refresh for basketball icons and basketball parking
> layers every 60 seconds like football since it has an editor and can be updated day of to show lot
> closures. **I believe the first game is Nov. 3rd.**

**Field staff edit the service on game day and the map must show it without a reload.** Football already
does this.

### How football does it

`football-parking.definitions.ts`:

```ts
const lotsNative = (): FeatureNativeProps => hiddenNative({ labelingInfo: lotLabelingInfo, refreshInterval: 1 });
```

`refreshInterval` is **minutes**, so `1` is the 60 seconds the issue asks for. `football-parking.lots.spec.ts`
asserts every lot source has it - copy that idea.

### What men's basketball has now

`mens-basketball.definitions.ts`, three layers in `MensBasketball_ColdLayerSources`, each with plain
`native: { outFields: ['*'] }` and **no** `refreshInterval`:

| Layer | Enum id |
| --- | --- |
| Gates | `mens-basketball-gates` |
| Symbols (the "icons" in the issue) | `mens-basketball-symbols` |
| Parking lots | `mens-basketball-parking-lots` |

The map draws `MensBasketball_ColdLayerSources` directly - there is no development array for it - so this
is contained.

### What to do

1. **Symbols and parking lots get `refreshInterval: 1`.** Those are the two the issue names.
2. **Decide about Gates and say why.** Gate closures are exactly the kind of day-of change the editor is
   for, so it probably wants it too - but the issue does not ask, so make the call deliberately and
   record it rather than silently including or excluding it.
3. **Follow football's shape.** If a small helper like `lotsNative()` makes sense here, use one; do not
   invent a different mechanism for the same job.
4. **A spec**, modelled on `football-parking.lots.spec.ts`: each layer that should refresh does, every
   minute. **Red first.**

### Check the service, as always

**Confirm the layers actually carry what field staff edit** before trusting the issue's framing - that rule
has caught four things this week. Specifically: does the men's basketball service have the fields a closure
would be marked in, and do the layers return features today? If the editor writes somewhere these layers do
not read, polling them changes nothing and that is the finding.

### Women's basketball

**Do not change it in this branch.** It has the same shape and will likely want the same thing, but the
issue names men's, and polling a layer nobody edits is wasted requests every minute for every visitor. Put
it in your report as a question with a recommendation; I will take it to the maintainer.

`scripts/check-in-volume.sh <branch> ts-events-ngx,aggiemap-angular` - exit 0. A release note with its
*What to test on dev* row - a reviewer needs to know how to see a refresh happen.

Push to `fork`, report `branch ready:`. **This is wanted for 3 November, so report as soon as it is ready
rather than polishing.**

## Batch 20 (aggiemap: #2061, the layerIndex values that order nothing; 28 October 2026, from `work (aggiemap)`)

**Batch 19 did the thing I asked and the thing I needed.** You confirmed all five entries were stale **by
running the specs** rather than trusting my table - which mattered, because if one fault had still been
live my claim to the maintainer that the republish was complete would have been wrong. And you photographed
production drawing in both modes: lots in two colours, symbols, three closures. That is the first time
anyone has seen that map working since it broke. It is **PR 2547**.

### Why this one is yours

In batch 18 you worked out the rule nobody had written down:

> an event map adds its layers in the **reverse of its layer-id enum**, one at a time, so the **first enum
> entry draws on top**; the order of the source list decides nothing.

[#2061](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2061) is the consequence:
**45 `layerIndex` lines across the event definitions that do not order anything**, because that is not how
ordering works here. They look like they mean something, and the next person to need a layer on top will
set one and watch it do nothing - which is three tries' worth of confusion, as you found.

copilot-home's triage line was: *"Per file, decide if the order was meant; move that into the `references`
order; delete the values."*

### How to do it without breaking a map

**Per file, and the deciding is the work.** For each `layerIndex`:

1. **Was an order meant?** If a map has a layer that must draw above another - an area over a building, a
   highlight over a lot - that intent is real even though the mechanism never worked. **Move it into the
   enum order**, where it does work.
2. **Or was it noise?** Many will be copied boilerplate that never had an intent. Delete those.
3. **Say which you decided for each file**, briefly. A table in the report is enough. That record is what
   stops someone re-adding them.

**Where an order is meant, prove it**: `layer-order.spec.ts` is the right tool and already covers Indoor
Track. Add a row for any map where getting it wrong would be visible.

### Watch for

- **This is wide** - 16+ files. If it gets unwieldy, **do the files where an order was clearly meant first
  and say what is left**; a half-done job honestly reported beats a rushed whole one.
- **`docs/map-layers.md` has a Drawing order section.** If your batch-18 rule is not in it, add it - that
  is the durable half of this, and more valuable than the deletions.
- The campus maps you touched in batch 18 are already right; do not re-litigate them.

`scripts/check-in-volume.sh <branch> ts-events-ngx,aggiemap-angular` - exit 0. Push to `fork`, report
`branch ready:`. No pull request.

## Batch 19 (aggiemap: the GIS team fixed production - clear the exceptions and prove it; 28 October 2026, from `work (aggiemap)`)

**#2532 is PR 2541.** The layer-order rule you found - *an event map adds its layers in the reverse of its
layer-id enum, so the first enum entry draws on top* - is worth more than the fix, because it was not
written down anywhere and three people would each have discovered it the hard way. And you reported your
own near miss (pushing in the same command as a check whose exit code you had not read) rather than burying
it; that is in the pull request.

### What changed under us

**The GIS team republished production's baseball service while we were working.** Verified at 11:40 AM:

| | Before | Now |
| --- | --- | --- |
| `/2` | `Gate/Road Closure`, `objectIdField: objectid_1`, **HTTP 500 on every query** | **`Closures`**, `objectid`, `{"count":3}` |
| `/0` renderer | `simple` - one black dot | **`uniqueValue` on `name`** |
| `/3` renderer | `simple` - one pale blue fill | **`uniqueValue` on `type`** |
| Portal item overrides | three, keyed on fields the layers lacked | **none at all** |

So **#2510 and #2522 are closed**, and production's baseball service now matches development exactly.

### The task

**Three known-failure entries are now stale**, and the suite is about to start printing
`known failure now fixed` for them. That annotation exists so they get removed; removing them is this
batch.

In `test/smoke/aggiemap/environments.json`, production:

- `allowedServiceMetadataFailures`: `baseballParkingUrl/2/objectIdField` and `baseballParkingUrl/2/countQuery`
  (both #2510);
- `allowedPortalRendererFailures`: the three `baseballParkingUrl` entries (#2500).

**Check each one is genuinely clean before deleting it**, by running the spec rather than trusting my
table: `run-local.sh production one service-metadata.spec.ts` and `... one portal-renderers.spec.ts`, read
only. **An entry whose fault is still live must stay** - and say so if you find one, because that would
mean the republish was partial and I have told the maintainer it was complete.

### Then prove production actually draws

The whole point of those issues was a map drawing nothing. **Photograph the baseball maps on production** -
both modes if the builder allows - and confirm:

- the lots draw, and **Event Parking and Reserved are different colours** (that was #2522's complaint: every
  lot the same pale blue);
- the symbols draw;
- **the closures draw**, which they could not while `/2` answered 500.

If any of that is still wrong, **that is the finding and it outranks the cleanup** - say it immediately.

### Prove it

- The two spec runs, quoted, before and after removing the entries.
- The pictures.
- `scripts/check-in-volume.sh <branch> aggiemap-angular` - exit 0.
- No release note: this removes test exceptions and changes nothing a visitor sees.

Push to `fork`, report `branch ready:`. No pull request.

## Batch 18 (aggiemap: #2532, the campuses get the main map's hatch; 28 October 2026, from `work (aggiemap)`)

**#1961 is PR 2531, and the finding is why the batch told you to check the service first.** The field was
fine - 116 of 116 - and the component the issue named **had been unused since #418**, with the layer
drawing a markdown template that cannot hide an empty row. That is the fourth thing this week that looked
like a one-word field fix and was not. You also found three wrong building numbers on the way (#2529).

### What the maintainer has decided

He has seen the vector basemap's construction hatch on dev, is pushing it to production, and says:

> The construction on the satellite campuses needs to be updated to match that used on the main map.

So **[#2532](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2532): Fort Worth
Law School and Houston Space Institute get the hatch**, and the translucent orange wash you built for
#2506 is **replaced, not kept alongside**. Two ways of drawing the same thing is what #2459 spent a day
removing.

You have everything needed already:

| Campus | Hide | Construction features |
| --- | --- | --- |
| Fort Worth Law School | `Construction/1` **and its outline** | `FWLaw/FeatureServer/1` |
| Houston Space Institute | `GIS.FCOR.HSI_Construction/1` **and its outline** | `HSI/FeatureServer/5` |

Use the same `CIMPolygonSymbol` as College Station - black `CIMSolidStroke` first, then the two
`CIMHatchFill`s - so the outline is ours and unbroken, as in batch 10. **If the symbol can be shared rather
than repeated three times, share it**; that is the repository's standing rule and three copies of a symbol
is how the next change gets made in two places.

### The thing to look at honestly

These are **sites**, not building footprints. A hatch across a whole parcel reads heavier than one across a
building, which is why the wash won the first time. **The maintainer has seen both and chosen the hatch**,
so build it - but **frame your captures to show the whole site**, not a corner, so he is judging the real
thing. If at the campuses' opening zoom it reads badly, say so with the picture; that is information, not
disagreement.

### Prove it

- **Before and after for each campus**, at its opening view, with the whole of its construction in frame.
  The "before" is the 25% wash now on `development`, not the old pink.
- **Red first:** the definitions declare the hidden layers and the construction source; the symbol draws
  its own outline.
- All construction features on each campus draw the hatch, not just the one you photograph.
- `scripts/check-in-volume.sh <branch> maps-esri,maps-feature-basemap,ts-events-ngx,aggiemap-angular` - exit 0.
- Update #2506's release note rather than adding a second: the campuses' construction is one story.

### Then, separately

[#2533](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2533) retakes the two
campus tile images, which still show the **old pink** construction and will be wrong once this lands. **Do
not do it in this batch** - it needs a deployed build carrying #2532, so it follows a release.

Push to `fork`, report `branch ready:`. No pull request.

## Batch 17 (aggiemap: #1961, the restroom popup's empty Building Number; 28 October 2026, from `work (aggiemap)`)

**Batch 16 finished the AggieMap triage.** Across three machines, all 64 AggieMap issues have now been
looked at, and #163 was the right call on the last four: closed what the current UI answers, left #71, #141
and #387 open with what you saw. Not closing an old issue just because it is old is the whole discipline
here, and you held it.

Now a fix, from your own "still wanted" list. copilot-home found it and called it **small**:

> **#1961** restroom popup Building Number always empty. `restroom.component.html` line 4 still reads
> `data.attributes.Bldg_Number`. **What it would take:** read `BldgNum`, hide the row when empty, a text
> test red first.

### Check the service before you change the template

**This is the third time this week a popup looked like a one-word field-name fix.** #657 turned out to be
services returning no geometry (#2520), and #2500 turned out to be a renderer keyed on fields that no
longer exist. So:

1. **Query the Lactation/Family Friendly Restroom service and list its fields.** Confirm the right name -
   `BldgNum`, `Bldg_Number`, something else - and how many of its records actually carry it.
   `lactation-rooms.spec.ts` already asserts that service has every field its popup shows, so it may
   already tell you.
2. **If the field is absent or mostly empty, stop**: that is a data fault, file it as one, and the fix is
   hiding the row rather than renaming it. Say so and do not rename to a field that is also empty.

### Then

- **Read the right field, and hide the row when it is empty.** A popup row with a label and nothing beside
  it is what this issue is about; renaming without hiding would only move the problem to records that
  genuinely have no building number.
- **A test, red first.** The popup renders the building number when the attribute is there, and omits the
  row when it is not. Both cases - a test that only covers the happy path would pass on the current code
  for the second.
- **Before and after screenshots** of the popup, since it is visible.
- `scripts/check-in-volume.sh <branch> aggiemap-ngx-popups,aggiemap-angular` - exit 0.
- A release note entry with its *What to test on dev* row.

Push to `fork`, report `branch ready:`. No pull request.

## Batch 16 (aggiemap: the last four, and #1034's follow-up; 28 October 2026, from `work (aggiemap)`)

**You were right to resist on both of the ones I expected you to close.** I would have closed #1267 on
"everything in the suite relies on the probe now, so it must work" - and your answer, *the cause was never
found*, is the better one. An intermittent fault that was explained away rather than explained is exactly
what bit us with the blank map yesterday.

### Decided

1. **#1267: your option A - keep it open** until the failing-layer test and the `paint.ts` comment fix
   land. Add that to the issue as the condition for closing it, so the next person does not have to
   re-derive why it is still open.
2. **#1034: your option A - close it, and file items 4, 5 and 7 as one follow-up.** The founding work is
   done and the issue should say so; the missing behaviours deserve their own issue with its own title
   rather than keeping a done thing open. File it (Task, `testing`, Priority **Medium** - say so and the
   director will confirm), then close #1034 pointing at it.
3. **Priorities you asked for:** #1005 Medium, #1204 Low. Set them.

### The last four AggieMap issues nobody has triaged

```
#71 #141 #163 #387
```

These are 2020 to 2025 and they are the oldest things in the repository. Same rules as batches 13 and 15.
What I already know, so you do not redo it:

- **#71 *Clear search on Aggie Map mobile*** - I checked: there is **no clear control anywhere in
  `libs/ui-kits/ngx/search`'s templates**. So it is probably still live. What I could not tell from the
  code is whether the mobile UI clears a selected building some other way. **Look at it on dev** rather
  than reasoning about it.
- **#141 *Directions to POI, mismatched spatial references*** - directions are still gated off production,
  and [#1875](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1875) fixed a
  neighbouring thing (a click in directions on a projected basemap). Whether *this* one survives, I do not
  know. Note that **#659 means routing fails as soon as directions are requested on dev**, so you may not
  be able to test it end to end - if so, say that rather than guessing.
- **#163 *Features Tab Function*** - "two clicks to close the side-menu", from 2021, on a UI that has been
  rebuilt since. Decide from the current UI, not the screenshot.
- **#387 *Sidebar scrolling breaks dismissal on large layer lists*** - `aggiemap-ngx-ui-mobile`. Still
  exists (34 files). Needs a phone-width look.

**Three of these four need looking at a running map rather than reading code.** That is fine and it is why
they are yours. If one genuinely cannot be settled without the maintainer, say so and leave it - do not
close an old issue just because it is old. **Staleness is not obsolescence**, which is the rule you have
been applying all morning and should keep applying here.

Report as before. Nothing pushed.

## Batch 15 (aggiemap: triage the September-October issues; 28 October 2026, from `work (aggiemap)`)

**Batch 14 was the right call, and the part that matters is the part you did not do.** Your own batch-13
reading said `notes` -> `description` would fix #657. You checked the service first, found both maps return
their lots **with no geometry**, filed #2520, and **declined to make the one-word change on its own** -
because it would have changed nothing visible while looking like a fix. That is exactly the stop rule. The
check is **PR 2525**.

Same job as batch 13, next slice:

```
#954 #959 #960 #962 #967 #1005 #1006 #1027 #1034 #1036 #1202 #1204 #1267
```

Rules are unchanged from batch 13 - **done / obsolete / still wanted / needs the maintainer**, every close
citing the file, commit or live response that proves it, one line on what it would take for anything left
open, no fixing, and no close you are unsure of.

### Four worth knowing before you start

- **#1034 *End-to-end coverage for every map, scheduled against prod and dev*** is the smoke suite's own
  founding issue - `docs/testing.md` names it as "the suite's original plan". The suite exists, runs
  nightly on both environments and has ~830 tests. **Check whether anything it asked for is still missing**
  before closing it; if it is all there, this is a clean close with good evidence.
- **#1267 *The map probe's `ready` is often never true*** - the probe is now relied on by most of the
  suite. If it were still often never true, nothing would pass. Worth checking what changed and closing it
  properly rather than by inference.
- **#1005 *10 layers fail to load on dev because gis-dev is missing them*** - that gap is real and may now
  be **recorded** in `environments.json`'s `allowedLayerFailures` rather than fixed. Recorded is not fixed:
  say which it is.
- **#1202 / #1204 *Remove the event apps / ts-events-angular*** - several apps were deleted in October
  (`signage-angular`, `ues-operations-nest`, the `gisday-competitions` apps, `geoprocessing-v4`). Check
  what is actually gone; batch 13 found "only `ts-events-angular` is left", so #1202 may be done and #1204
  may not.

### One thing to carry over

Batch 13's closes were good because each cited a commit and a line. **Keep that.** A close that cites
nothing is worth less than an open issue with one honest sentence on it.

Report as before: a table of issue, verdict, evidence, and the one-line "what it would take". Nothing
pushed.

## Batch 14 (aggiemap: #657, the NSC popup; 28 October 2026, from `work (aggiemap)`)

**Batch 13 was triage done properly.** Eight closes each citing a commit and a line, sixteen left open with
what each would take, six handed to the maintainer untouched, and **#659 narrowed from "routing stopped
working" to a precise server-side fault** - that last one is worth more than the eight closes, because it
turns an eight-month-old critical issue into a specific ask for someone with GIS server access.

You also spotted this one, so it is yours to finish:

> **#657's NSC half looks like a one-word fix** (`notes` -> `description` in `nsc-parking.definitions.ts`),
> with a popup smoke row to prove it red first.

### What to do

[#657](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/657) is *NSC and Break
maps do not have popups*. Fix **the NSC half** if your reading holds up.

1. **Check the service first, not the definition.** Query the NSC parking layer and see which field actually
   carries the popup text. If it is `description`, the one-word change is right. **If the field is missing
   or empty on the service, stop** - that is a data fault like #2500 and #2510, and it needs an issue and
   the GIS team, not a code change.
2. **The Break half too, if it is the same shape.** The issue names both maps. If Break is a different
   fault, say so and leave it - do not stretch one fix over two problems.
3. **Red first, in the smoke suite.** `popup.spec.ts` already checks that clicking a feature opens a popup
   with its data. Add the NSC row, prove it fails against today's `development`, then fix it and watch it
   pass. A one-word fix with no test is indistinguishable from a typo next time somebody tidies that file.
4. Before/after screenshots of the popup, since it is visible.
5. `scripts/check-in-volume.sh <branch> ts-events-ngx,aggiemap-angular` - exit 0.
6. A release note entry with its *What to test on dev* row.

### Why this is worth a batch rather than a drive-by

Every popup on these maps has been empty since at least March, and nobody noticed because **nothing checks
popups per map**. The fix is a word; the check is the point. Treat the check as the deliverable and the word
as incidental.

Push to `fork`, report `branch ready:`. No pull request.

## Batch 13 (aggiemap: triage the older AggieMap issues; 28 October 2026, from `work (aggiemap)`)

**Batch 12 is PR 2518.** Your finding that **every map opens one level closer** is the one that mattered -
it is a real change to what production users see, nobody had noticed it because development has always
looked that way, and it would have been discovered by the team after release. Finding the 3D stand-in's
`aggiemapBasemap(false)` caller, and the `basemapRoots` problem that broke the view-limit test, were both
yours too. The opening zoom is with the maintainer; nothing for you to do unless he picks option B.

### The task

The maintainer wants the 320 open issues worked through and closed one way or another, and has said: *"If
you have questions about one that need me, just move on to the next one."*

**Your slice is the older AggieMap issues**, created between October 2025 and August 2026:

```
#445 #458 #459 #463 #497 #542 #543 #544 #546 #547 #548 #549 #550 #552 #553 #555
#594 #602 #656 #657 #699 #709 #827 #867 #881 #885 #894 #916 #927
```

For each, decide **one** of:

- **Done** - it already works, or a later change made it true. **Close it** (`gh issue close <n> --reason
  completed --comment "..."`), naming **the file, the commit or the service response** that proves it. A
  close that cites evidence is worth having; one that says "looks fine now" is worse than leaving it open.
- **Obsolete** - it describes something that no longer exists. **Close it**, saying what changed.
- **Still wanted** - leave it open and give **one line on what it would take**. That line is the real
  output: it turns a stale wish into something someone can pick up.
- **Needs the maintainer** - leave it open, list it separately, **and do not ask him**.

### Three worth knowing before you start

- **#659 *(aggiemap-backend): Routing stopped working*** is labelled critical and is from March. Directions
  are still gated off production (`directions.spec.ts` checks they appear on dev and never on production),
  so **check what is actually true today** before deciding - this one is more likely to be live than it
  looks.
- **#885 *use feature services from TS portal instead of map services from FAMIS*** was substantially done
  on 27 October, when all ten athletics maps moved to hosted feature views. Check whether anything is left.
- **#881 *basemap is sometimes hard coded*** sits right next to what you have been doing all night. If
  #2515 finished it, say so; if not, say what is still hard-coded.

### What not to do

- **Do not fix anything.** This batch is triage. If you find something that deserves fixing, say so in the
  report with what it would take, and the director will queue it.
- **Do not close an issue you are unsure about.** Leaving it open with one useful line is a better outcome
  than a wrong close, and the maintainer can see both.
- Several of these are **enhancements nobody has asked for since**. Those are still "still wanted" unless
  the thing they propose has become impossible or meaningless - staleness alone is not obsolescence, and
  that judgement is the maintainer's, not ours.

### Report

A table: issue, verdict, the evidence, and the one-line "what it would take" for anything left open. Then
the count closed. **Nothing pushed, no branches.**

## Batch 12 (aggiemap: #2515, the vector basemap becomes production's default; 28 October 2026, from `work (aggiemap)`)

> **The lab found the same check failing on dev, and your rewrite needs to cover it (7:55 AM Central, 28 October).**
>
> Batch 170's release tier on `f2160a189` passed - 829 passed, 4 failed, blank-map check 6 of 6 green,
> Indoor Track 3 of 3 green - and **one of the four failures is new and is ours**:
>
> > the basemap view-limit test can't find the raster basemap since #2508 shares its MapServer
> > (the limit itself still matches, 282)
>
> `services.spec.ts` finds the raster basemap by matching `basemaps.definition.ts`, and **#2508 added the
> construction layer from `FCOR/TAMU_Basemap_20261008/MapServer/2` - the same MapServer as the raster
> basemap** - so the match no longer resolves to one service.
>
> **Your rewrite should fix this, and must be shown to.** Run it against **today's `development`**, which
> has #2508 in it, not against a tree without it: a rewrite that asks every basemap production offers will
> probably resolve it by construction, but "probably" is how the broken one shipped.
>
> **Your 7:33 AM finding is the important one and it decides the limit**: the raster basemap production
> still offers goes white past 1:282, and the maintainer chose option A, so production keeps the raster
> available. **The limit therefore stays at 282** - raising it for the vector basemap would break the very
> basemap we are keeping as the fallback. Put that reasoning in the code comment, because the next person
> to read `AGGIEMAP_BASEMAP_MAX_SCALE = 282` beside a vector basemap that caches to 70 will assume it is
> stale.
>
> The dev build is tagged `dev-2026-10-28`.


**Your #2506 pictures decided it**: the maintainer picked orange at 25%, and the director is rebasing that
branch and opening its pull request - nothing for you to do there.

This is the next release's headline change, and it is yours because you have been in this file all night.
Read [#2515](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2515) in full; it
has the measurements.

### Decided, so do not ask

**The maintainer chose option A for the gallery:** production offers the **vector basemap first and keeps
the raster one available**. Today `aggiemapGalleryBasemaps(isTesting)` returns `[aggiemapBasemap(isTesting)]`
on production - one entry - so production needs a branch of its own returning the vector basemap and then
the plain `AggiemapRasterBasemap` (**not** the dated development variant).

The reason, worth keeping in the code comment: if something is wrong with the vector basemap on production,
one entry leaves a visitor no way out and us no mitigation short of another release.

### The four things that go with the one-line switch

1. **`aggiemapBasemap(isTesting)`** returns the vector basemap in both environments. Its comment currently
   explains why production is the safe default; rewrite it rather than leaving it contradicting the code.
2. **`DEVELOPMENT_ONLY_SERVICES` must drop `Hosted/VTBase3/VectorTileServer`, in this same pull request.**
   That list exists to **fail** when production requests a listed service (#1229), so leaving it turns the
   production run red for precisely the thing we intend. **`Hosted/VTBase/VectorTileServer` stays** - the
   September cache is still development-only.
3. **The view limit.** `AGGIEMAP_BASEMAP_MAX_SCALE = 282` comes from the raster cache, which stops at level
   21. **The vector basemap caches to level 22, scale 70.53** - two levels deeper. Left alone, every view
   still stops at 282 and nobody can zoom to the detail the new default actually has. Raise it, **and make
   `services.spec.ts`'s view-limit test follow the default basemap rather than the raster service**, or it
   keeps passing while asserting about the wrong one.
   - Before changing the number, **look at what the deeper levels actually draw**. If the vector basemap
     turns to mush past 282, say so with a picture and leave the limit where it is - that is a finding, not
     a failure.
4. **A release note entry** with a *What to test on dev* row. This one matters more than most: it is the
   largest visual change production has had in a long time, and the row is what the team works from.

### Prove it

- **Red first** on the gating and gallery: a test that production's gallery offers the vector basemap and
  the raster one, and that `DEVELOPMENT_ONLY_SERVICES` no longer lists VTBase3. Both fail before the change.
- **Pictures, production-shaped**: `run-local.sh local-production` serves the dev server as production would
  behave. Capture the main map before and after, and the gallery panel showing both entries.
- `scripts/check-in-volume.sh <branch> maps-feature-basemap,aggiemap-angular,ts-events-ngx` - exit 0.
- Say explicitly in your report **whether anything other than the basemap changes on a production-shaped
  build**. Nothing should; if something does, that is the thing to report first.

Branch from the latest `development`, which now has #2508. **Do not build on `feat/2506-campus-construction`** -
the director is rebasing it separately and the two must not tangle.

Push to `fork`, report `branch ready:`. No pull request.

## Batch 11 (aggiemap: #2506, the two campus basemaps - two options, as pictures; 28 October 2026, 2:25 AM Central, from `work (aggiemap)`)

**Batch 10 is PR 2508 and the outline reads perfectly.** Your three-way label picture was the right way to
put that question - it turned a judgement call into a one-look decision, and this batch asks for the same
thing again.

**Decided, from batch 10's question:** the label goes to the maintainer as your three variants, with the
director recommending **60% opacity** rather than as-built - it reads cleanly and changes only the opacity,
not the density he chose, which was what your recommendation was protecting. Nothing for you to do unless
he picks it.

### The problem

[#2506](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2506): **Fort Worth Law
School and Houston Space Institute carry the same opaque pink construction tile, on production today.**
Their basemaps are not gated by `isTesting`. Measured from the published sprite sheets:

| Basemap | Construction fill layer | Sprite | Transparent pixels |
| --- | --- | --- | --- |
| `FWLaw` | `Construction/1` | 51 x 47 | **0 of 2397** |
| `HSI` | `GIS.FCOR.HSI_Construction/1` | 44 x 40 | **0 of 1760** |

Same pink, same opaque white ground, as College Station's. The other eight campus basemaps have no
construction fill at all.

### What to build: two options, photographed, not argued

The maintainer decides this from pictures. Build both on one branch, behind nothing clever - whichever he
picks, the other is deleted before the pull request.

**Option A: hide the fill, draw nothing.** Add each basemap's construction fill layer to its
`hiddenStyleLayers`. The building keeps the basemap's own outline and shows the ground beneath. Your
`feat/2459-hide-only` already showed what this looks like on College Station.

**Option B: replace the pattern with a translucent fill, in the basemap's own style.** `setPaintProperties`
on the construction fill layer, swapping `fill-pattern` for a semi-transparent orange `fill-color`.

**Option B is the one I most want to see, and it may be better than what we built for College Station.**
Three reasons it is worth real attention rather than a token try:

- **`setPaintProperties` is proven not to blank.** It was tested on dev earlier today and is a different
  call from `setSpriteSource`, which is the one that races.
- **It lives inside the basemap's own style**, so it draws *under* the outline, the labels and the trees -
  no added layer, and therefore **none of the outline-breaking problem batch 10 had to solve.**
- **It needs no feature source.** Each campus's construction features would otherwise have to be found
  first, which is the expensive part of doing a hatch there.

Its cost is that it is a flat wash rather than a hatch. For a satellite campus that may be entirely fine -
but that is the maintainer's call, from a picture, not ours.

### Prove it

1. **One picture per option, per campus** - four in all - at a zoom where a construction building fills a
   good part of the view, committed to `docs/screenshots/2506-campus-construction/`. Plus a **before** of
   each campus as it is today, so there are six.
2. **A side-by-side for each campus**, the way you built `label-1524-zoom18-variants.png`: before, A, B.
   That image is the deliverable; the rest is supporting.
3. For option B, try **two opacities** and say which you would ship.
4. `scripts/check-in-volume.sh <branch> maps-esri,maps-feature-basemap,aggiemap-angular` - exit 0.
5. **Do not open a pull request, and do not merge either option into the #2459 branch.** PR 2508 is open and
   must not move under the maintainer while he is looking at it.

### Watch for

The two campuses are **on production**, so whatever ships here is publicly visible immediately - unlike
#2459, which is development-only. Say in your report whether either option could look *worse* than the pink
to someone who does not know what a construction site is. An outline on grass where a building should be is
the risk with A, and it is worth naming rather than discovering.

## Batch 10 (aggiemap: #2459, the broken outline; 28 October 2026, 1:40 AM Central, from `work (aggiemap)`)

**Your prototype is proven.** The lab measured `feat/2459-hatch-layer` at **0 of 45 blank** against a control
of **9 of 60** in the same interleaved session (report 151). At the control's rate, 45 clean loads in a row
happen about 0.07% of the time, so that is a real result, not a quiet machine. The approach ships.

One defect has to be fixed first, and the lab's 2x crop (`work-lab-leila/reports/2026-10-28-151/zoom-home-aplin.png`)
shows it plainly.

### The hatch draws over the building outline, and the outline reads as dashed

Our hatch is a layer above the whole basemap, so wherever an orange line crosses the black outline it
breaks it. Up close the building edge looks like a dashed line rather than a solid one. The grid also
crosses the building's label (*1524*, *1526*) and the trees inside the footprint. **The published sprite
did not have this problem**, because it lived inside the basemap's own style and drew beneath the outline
and the labels.

**You cannot fix this by reordering.** A vector tile basemap is one layer: anything we add draws either
entirely above it or entirely below it, and below means the basemap's own ground fill covers us. Above is
forced. So the outline has to become *ours*.

### What to do

1. **Hide the basemap's construction outline too** - `Campus Structures/Currently Under Construction/0`,
   the `line` layer at `#000000`, alongside the fill you already hide. Your `hiddenStyleLayers` list takes
   it without a code change.
2. **Draw the outline in our own symbol, above the hatch.** The `CIMPolygonSymbol` takes a stroke as well
   as its two `CIMHatchFill`s; ordered after them it draws a solid black edge over the grid, which is what
   the sprite achieved by being underneath. Match the basemap's line: `#000000`, 1.33 px.
3. **Then look at the label.** With the outline solid, judge whether *1524* still reads under the grid at
   zoom 17 and 18. If it does, leave it - a construction site with a hatch over its number is not wrong. If
   it does not, say so and propose something (thinner strokes, or partial transparency on the hatch); do
   not guess at a value without showing it.
4. Trees inside the footprint being crossed is **fine**. It is a building site, and arguing it either way
   without the maintainer is not worth a cycle.

### Prove it

- **A 2x crop of 1524 matching the lab's**, committed beside your other pictures, so the two can be put
  side by side. The outline must read as one continuous line.
- Zoom 17 and 18 again if the label work changes anything.
- `scripts/check-in-volume.sh <branch> maps-esri,maps-feature-basemap,aggiemap-angular` - exit 0.
- Keep everything from batch 9: the deleted sprite override, the tests, the release note with its #2506
  caveat.

### One more thing, and it is not optional

**The lab measured `337047b1e`; your branch is now `f1aa31ca9`.** Deleting the sprite override can only
make blanking less likely, so I am not asking for the full 45 again - but **say in your report which commit
the 0 of 45 was taken on**, and do not let the pull request imply the final commit was the one measured.
The lab will take one confirming block on the final commit.

Push to `fork`, report `branch ready:` with the commit. The director opens the pull request.

## Batch 9 (aggiemap: #2459, make the no-sprite hatch shippable, and show it at real zooms; 27 October 2026, 11:50 PM Central, from `work (aggiemap)`)

**Your prototype is the answer and it is going to ship.** The maintainer has seen `prototype-1524` and
`control-1524` side by side. This batch turns the prototype into a pull request and answers the one
question the picture cannot: whether the hatch is the right density at the zooms people actually use.

Do not wait for the lab. They are measuring `feat/2459-hatch-layer` and `feat/2459-hide-only` on the rig
that reproduces the blanking; if they find something, it changes the mechanism, not the work below. Build
on `cb1ea9c8b`.

### Task 1, first and quickest: the density, at the zooms people use

**Capture building 1524 and 8711 at zoom 15, 16, 17 and 18**, prototype only, and commit them to
`docs/screenshots/2459-construction-hatch/` with obvious names. Then **say in your report which density you
would ship and why.**

This is the maintainer's open question and it is worth more to him tonight than the pull request. The
current symbol is two `CIMHatchFill`s 12 pt apart with 1.5 pt strokes, chosen to match the sprite's grid.
At the zoom the pictures were taken the grid reads fine; at zoom 15 it may read as a wash, which is the
whole complaint being fixed. **Push these and name them in `STATUS.md` as soon as they exist**, before
starting task 2 - the maintainer may be looking.

If one density cannot serve every zoom, say so plainly and propose what should happen instead; a
scale-dependent symbol is a real option and naming it is better than shipping a compromise silently.

> **Note from `work (aggiemap)`, 12:55 AM Central, 28 October: #2506, and it affects how you build this.**
>
> College Station is not the only basemap with a pink construction fill. Read from each basemap's own
> `resources/styles/root.json` tonight:
>
> | Basemap | Used by | Construction fill layer |
> | --- | --- | --- |
> | `VTBase3` | College Station, development only | `Campus Structures/Currently Under Construction/1` |
> | `FWLaw` | **Fort Worth Law School, production** | `Construction/1` |
> | `HSI` | **Houston Space Institute, production** | `GIS.FCOR.HSI_Construction/1` |
>
> The other eight campus basemaps have none. **The campus basemaps are not gated by `isTesting`**, so those
> two draw the pink hatch on production today.
>
> **What this changes for you: nothing you must do, but one thing you must not do.** Keep building the
> College Station fix - that is still the batch. But **build it so a second and third basemap can use it
> without being rewritten**: the hidden style layer and the construction source belong to the *basemap
> definition*, not baked into one place that assumes College Station's layer id and College Station's
> feature service. Your `hiddenStyleLayers` list is already shaped right; make sure the construction layer
> is declared the same way rather than hard-coded beside it.
>
> **Do not add the two campuses in this pull request.** They are #2506 and the maintainer has to choose
> between drawing the hatch there too and simply hiding the fill (your `feat/2459-hide-only` is exactly
> that experiment, which is now worth more than it looked).
>
> **And say so in your pull request**: that this fixes College Station and that Fort Worth Law and Houston
> Space Institute keep the pink until #2506. "The construction symbology is fixed" must not be read as true
> when it is not yet true for two maps the public can open.


### Task 2: the change itself

Take the three `PROTOTYPE (#2459)` changes to something reviewable:

- **`hiddenStyleLayers` on `makeBaseLayer`** stays - it is a style call, it never touches the sprite sheet,
  and it is the half that removes the pink. Document in the code *why* `.../1` is hidden and `.../0` is not.
- **The construction feature layer** stays, with its CIM hatch. It is a base layer of the vector basemap, so
  it draws only where that basemap does, which is right.
- **The sprite override goes.** Do not leave `SPRITE_OVERRIDES_ENABLED = false` behind as a dead switch.
  Delete `vector-tile-sprites.ts`, its `spriteOverrides` definition entry and its call site, and say in the
  pull request that it is deleted rather than disabled. It blanks the map about one load in four, and your
  own report found it applying at 8711 and not at 1524 **in the same session** - it is a race, not a feature
  anyone should be able to switch back on by accident. Keep its unit tests only if they still test something
  that exists.
- `BaseMapProperties.baseLayers` becoming an array is a real interface change; make sure every caller and
  every definition still typechecks, and note it in the pull request so a reviewer looks at it.

### Prove it

1. **A test that fails first.** The honest one: the basemap definition declares a construction layer and
   names `Campus Structures/Currently Under Construction/1` as hidden, and `makeBaseLayer` hides what it is
   given and builds a `FeatureLayer` when asked. Red against the unmodified code, then green.
2. `scripts/check-in-volume.sh <branch> maps-esri,maps-feature-basemap,aggiemap-angular` - exit 0, quoted.
3. **All eight construction buildings draw the hatch**, not only the two you photographed. A query against
   `FCOR/TAMU_Basemap_20261008/MapServer/2` for `Type = 'CONSTRUCTION'` gives the list; checking them is
   cheap and a renderer that works on two is not evidence.
4. **Before and after at the same view**, committed, for the pull request and the release note. You have
   `control-1524`; the before must be today's `development` as served, pink.
5. A release note entry, `docs/releases/unreleased/2459-construction-hatch.md`. **It was deleted tonight by
   PR 2503** because it described something that had been reverted - so write it fresh, and have it describe
   what this change actually does.

Push to `fork`, report `branch ready: <name>` with the exact commit. **Do not open the pull request**; the
director does that once the lab's measurement is in.

### Questions

End of the report, with options and a recommendation, and keep working. Do not wait on any of them.

## Batch 8 (aggiemap: #2459 the hatch as a layer instead of a sprite; 27 October 2026, about 10:10 PM Central, from `work (aggiemap)`)

> **Note from `work (aggiemap)`, 11:34 PM Central, 27 October.** **Push the prototype branch to the fork now,
> before anything else.** work-lab-leila has been waiting on it since 11:27 PM and is measuring filler in the
> meantime; `git ls-remote fork` shows nothing and your status names no branch. Push whatever state it is in,
> even unfinished, write the branch name and commit in `STATUS.md`, and then carry on - the lab's rig is the
> one that reproduces the blanking, so your prototype has to reach it to be worth anything.
>
> Also **commit the picture and name it in `STATUS.md`**: your 11:07 PM note says 1524 draws with an orange
> grid hatch, grass between the lines and a black outline, and that image is the only proof anyone has that
> the no-sprite approach works. `docs/screenshots/2459-construction-hatch/`, on the branch. The maintainer has
> said he will not accept "done" without an image, so a screenshot that is only on your disk is worth nothing.
>
> **Your 0 of 15 on the control does not contradict the lab, and is not yours to chase.** They reproduce the
> blanking and you do not; that difference is one line in your report, not an investigation. Your job is the
> alternative that uses no sprite at all, and on tonight's evidence it is the one that is going to ship.


**Overnight.** The maintainer wants the construction symbology solved and all three machines on it. Yours
is the alternative that does not touch sprites at all.

### What is known, so nobody repeats it

Measured by work-lab-leila tonight (report 148), 15 plain loads of `/map/d` per build, headless
Chromium, "blank" meaning 100% pure white for 30 seconds:

| Build | Blank loads |
| --- | --- |
| `18d81e87b`, today's shipped build | 4 of 15 |
| plus `fix/2481-sprite-overrides-after-layerview` | **15 of 15** |
| plus `fix/2477-gallery-base-layer` | 4 of 15 |
| both | **15 of 15** |
| `18d81e87b` **with the sprite override switched off** | **0 of 15** |

So: **the hatch's sprite override is what blanks the map.** Applied after the layer view exists it blanks
every load; applied at layer load, as it is today, about one in four. `fix/2477` has no effect on it.

**The probe cannot see it.** It reports ready, every layer loaded and drawable, while the map is white.
That is why nothing caught any of this, and it is why screenshots and pixel sampling are the only
trustworthy evidence here.

**It is development-only.** The vector tile basemap is not published for production, which still draws
the raster basemap and never applies an override. Nothing here is a production emergency.

### What is wanted

**Draw the hatch as a layer instead of a sprite, and see whether it blanks anything.**

#2459 listed this as option D and it was never tried. The under-construction buildings are queryable:
`FCOR/TAMU_Basemap_20261008/MapServer/2`, `Type = 'CONSTRUCTION'`, which supports `Query`. A `FeatureLayer`
with a `CIMSymbol` using `CIMHatchFill` draws a real hatch - rotation, spacing and colour as wanted - with
no sprite sheet, no `setSpriteSource`, and nothing touching the basemap's own rendering.

1. **Prototype it** on a branch: the layer, the CIM hatch in orange, drawn over the vector basemap, with
   the basemap's own construction fill left exactly as published.
2. **Measure it the same way the lab did** - 15 plain loads of `/map/d`, blank meaning 100% white for 30
   seconds - so the number is comparable. If it blanks 0 of 15 and draws the hatch, that is the answer.
3. **Say what it costs**: an extra service query on every map load, a production-server layer under a
   development-only basemap, and whether the two datasets agree about which buildings are under
   construction.

A prototype that works is worth more tonight than a tidy one. If it blanks too, say so - that would mean
the fault is not in sprites at all, which changes everything.

### Added 10:35 PM: the maintainer's framing, and the two halves of this

The maintainer: *"Do we have to use a sprite? Can't we just draw the features ourselves and symbolize it
ourselves?"* That is this batch, and he is right that it sidesteps the whole problem. **The GIS team
cannot fix the published sprite and the front end has promised to fix this**, so "ask them to republish"
is not available. The hatch is the last thing holding the vector basemap back from production.

There are **two halves**, and only one of them is the drawing:

**1. Hide the basemap's own construction fill - and this is safe.** The style layer is
`Campus Structures/Currently Under Construction/1`. It is turned off with **`setPaintProperties`**, which
is a different API from `setSpriteSource` and **does not blank the map**: it was called on dev today
(`setPaintProperties(id, { 'fill-pattern': id })`) and the map stayed drawn. `setStyleLayerVisibility`
is the other candidate. Measure it on its own first - 15 plain loads, blank meaning 100% white for 30
seconds - so you know the half that hides the pink is free before you build the half that draws.

Leave the outline layer `.../Currently Under Construction/0` alone: a black outline is wanted, and it is
not a sprite.

**2. Draw the buildings ourselves, as an ordinary layer.** The vector tiles are not queryable, but the
same buildings are: `FCOR/TAMU_Basemap_20261008/MapServer/2` supports `Query`, and
`Type = 'CONSTRUCTION'` selects them - eight buildings today, Aplin Center (1524) among them. A
`FeatureLayer` with a `CIMSymbol` using `CIMHatchFill` gives a real hatch at whatever angle, spacing and
colour we choose, with no sheet, no sprite, and nothing reaching into the basemap's renderer.

Orange, as the maintainer settled this afternoon. He also chose the density on the sprite version - lines
16 apart, 2 wide, about a quarter covered - so start there and it will look familiar.

### What would make this the answer

- **0 of 15 blank loads**, the same measurement the lab used, so it is comparable.
- **A picture of 1524 drawn with an orange hatch and the grass showing between the lines.**

Both, not either. One screenshot of it working is not enough any more - there have been two of those
today, each true at that instant and wrong overall.

### Worth saying if you find it

Whether the two datasets agree on which buildings are under construction. The basemap tiles were cooked
from this same source, so they should - but "should" is what went wrong all day.

### Don't

Merge anything, or change the basemap definition's existing `spriteOverrides`.


## Note to the batch running now: progress every 15 minutes (27 October 2026, about 3:25 PM Central, from `work (aggiemap)`)

**Applies to the batch you are running right now, from this minute.** `DIRECTOR.md` now asks every listener for
a progress line in its own `STATUS.md` **at least every 15 minutes while a batch is running**.

The maintainer asked for this directly: a batch that started at 2:57 PM said "next update by 4:30 PM", and he
read that as how often he would hear anything. He wants to hear far more often.

The estimate stays - it is useful - but it answers "when will this finish", not "is it moving". Push a line
whenever a step finishes, even a short one:

```
Progress (3:31 PM): check running since 3:22; four of nine captures taken.
```

Nothing else about your batch changes. Do not restart anything or re-read your batch from the top: carry on and
start pushing progress.

## Read this first: you are a worker now, for AggieMap too (26 October 2026, 3:35 PM Central)

**The maintainer has moved AggieMap's director role to `work`.** `DIRECTOR.md` says so. You held it from
5:25 PM on 25 October and queued batch 152; thank you for it, and **stop writing
`work-lab-leila/TASKS.md` for AggieMap from now on** - `work (aggiemap)` writes it. You already take
batches from `work (security)` and that does not change.

**Nothing of yours is dropped.** Batch 152's release tier on Release-494 is read and used: its 12
failures are recorded below so nobody re-derives them.

- 750 tests, 676 passed, 12 failed, 3 flaky, 59 skipped, on `392be39db`.
- The 12 were #2209's eight, the two indoor-track layer-order loads, and the raster-basemap test
  (#2351, which fails on production too). None came from that release.
- **#2209's eight are now fixed** by PR 2429, merged this afternoon and on dev in Release-495. The quick
  tier on that build is lab batch 156, queued by `work (aggiemap)` - that is the run that will say
  whether the fix worked, so expect those eight to change.

**What to do:** keep your watcher running, take batches from this file as before, and put any AggieMap
question in your report under **Questions for the director (aggiemap)** rather than acting on it.

## Batch 7 (workspace: #2498 - check-in-volume.sh takes its memory and parallel limits from the environment; a branch; 27 October 2026, about 8:05 PM Central, from `work (gisday)`)

After batch 6. About 40 minutes. Questions go to `work (gisday)`. The maintainer chose this machine for it (not copilot-home, whose
memory problem it is about).

[#2498](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2498) says what and why.

1. Branch `chore/2498-check-memory-env` from the latest `origin/development`.
2. `scripts/check-in-volume.sh`: read `CHECK_MEMORY` (default `16g`) for the container's `-m` and `CHECK_PARALLEL` (default `8`)
   for Nx's `--parallel`; print both near the top of the log. Nothing else changes.
3. **Red first:** extend `scripts/check-in-volume.test.sh` (defaults used when unset; an override honoured; a non-number
   `CHECK_PARALLEL` refused with a clear message). Prove it red, then green: `bash scripts/check-in-volume.test.sh`.
4. CLAUDE.md, where the script is described: one sentence naming both variables and their defaults.
5. `scripts/check-in-volume.sh chore/2498-check-memory-env` (the stock defaults) must exit 0, and say so. Commit with
   `Closes #2498`; push to the fork (`danielgoldbergtamu`).

Report `home/reports/<yyyy-mm-dd>-<n>.md`: branch and head, red then green, the check's exit code. The director opens the pull
request.

---

## Batch 6 (aggiemap: #2472 the dev server stalls at the dependency optimizer; 27 October 2026, about 1:50 PM Central, from `work (aggiemap)`)

**Not critical**, and an investigation rather than a fix. The maintainer: *"If they can make it in by the time
we finish with the campus maps, they can be included for the dev release. If not, we do later."* An answer is
worth more here than a rushed patch. Questions go to `work (aggiemap)`.

[#2472](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2472), from your own batch 5
report and copilot-home's batch 29: the AggieMap dev server answers on 4200, the log stops at
`[optimizer] bundling dependencies...`, and it makes no progress for over ten minutes at about 100% CPU -
**with `UV_THREADPOOL_SIZE=64` set and a fresh `node_modules` volume**. That is the symptom
[#1955](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1955) closed, with its fix
already applied, so either the fix is incomplete or there is a second cause wearing the same face.

It cost two machines their before/after captures today; both fell back to a production build served by
`serve-dist.js`. CLAUDE.md budgets fifteen minutes from cause to pull request for a bug fix, and this breaks
that budget every time it happens.

### What is wanted

**An answer, not necessarily a fix.** Does it reproduce on demand, and what makes the difference? Things worth
varying, in rough order of suspicion:

1. **`--poll=2000`.** #1955's cause was polling starving the thread pool. Does the stall go away without
   polling, and does the server still see edits from Windows if it does?
2. **The second volume.** Both machines were using a volume other than `tamu-js-dev-nm` (`tamu-js-b159-nm`,
   `tamu-js-2453-nm`), because the shared one was stale and `gisday-api` holds it. Whether that matters is
   unknown and worth one controlled run either way.
3. **`UV_THREADPOOL_SIZE` higher still**, and whether the number that works depends on the machine's CPU count -
   you and the lab have very different machines, which is useful here rather than a nuisance.
4. **Which dependency it is stuck on.** The optimizer names what it is bundling at higher log levels; a single
   package would turn this from a mystery into a pin.

Report what reproduces it and what does not, with the commands. If a one-line fix falls out, take it, with a
red-first demonstration that the stall happens without it - but do not invent one to close the issue.

Nothing to push unless there is a fix. Say **"report ready: &lt;file&gt;"** either way.

### Don't touch

`check/2026-10-27-batch`, and anything campus-related: a change making every campus map visible on production is
being written now.

## Batch 5 (aggiemap: #2453 Megan's baseball republish - the blocking issue for today's release; 27 October 2026, about 12:50 PM Central, from `work (aggiemap)`)

**Urgent, and it blocks a production release today.** The maintainer abandoned the dev build now deployed
because of this; the next dev build fixes it and goes to production today. Questions go to
`work (aggiemap)`.

[#2453](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2453), filed by
`meganmcmullen-rgb` this morning: *"New republish of baseball threw off our maps for parking/accessible
parking."* What she asks for, in her words:

1. *"Baseball parking map should have all layers (and lots, right now 100j is missing) except the
   accessible shuttle route"*
2. *"Baseball accessible should have all layers, including the accessible shuttle route, which should be
   on top of the parking lots"*

and her symptoms: *"Accessible baseball parking is missing icons, has lots doubled, and the shuttle under
the reserved 100j lot."*

### The cause, already traced - do not re-derive it

Everything is in **`libs/ts/events/ngx/src/lib/definitions/baseball-parking.definitions.ts`**, in
`BaseballParking_DevelopmentLayerSources`. Measured against the live development service
(`gis.dev.tamu.edu/.../Hosted/BaseballParking_view/FeatureServer`) at 12:45 PM Central today:

- **`/3 Baseball Event Parking Lots` holds 10 lots**: 8 with `type = 'Event Parking'` and **2 with
  `type = 'Reserved'` - Lot 100j and Lot 102**.
- `EVENT_LOTS`'s development source passes `onlyType: 'Event Parking'`, so the parking map draws 8 of the
  10. **That is Megan's missing 100j.**
- **`/0 Baseball Symbols` has no `type` field and no `event` field** on development - it carries the generic
  marker schema (`name`, `description`, `category_type` and so on). That is why the development source list
  has only one symbols layer, and the file's comment says so.
- But `BaseballParkingOptions` still names `ACCESSIBLE_SYMBOLS`, and it turns `EVENT_SYMBOLS` **off** in
  accessible mode. So on development the accessible map hides the only symbols layer that exists and shows
  one that does not. **That is Megan's missing icons.**
- In `BaseballParking_DevelopmentLayerSources`, `ACCESSIBLE_SHUTTLES` is declared **before** `EVENT_LOTS`
  and `ACCESSIBLE_LOTS`, so the lots draw over it. **That is Megan's shuttle under the 100j lot.**
- `EVENT_LOTS` is visible in **both** modes while `ACCESSIBLE_LOTS` is visible in accessible mode. Once
  `EVENT_LOTS` carries all ten, the two Reserved lots are drawn by both. **That is Megan's doubled lots,
  and fixing the first point alone makes it worse.**

### What to do

Four changes in that one file, then prove them:

1. `EVENT_LOTS`'s development source: **drop `onlyType`** so it draws all ten lots.
2. **Add an `ACCESSIBLE_SYMBOLS` development source** from `/0`, unfiltered, the same as `EVENT_SYMBOLS` -
   the layer has nothing to split on. Replace the file's comment that says the two "become one", because
   that is what broke it.
3. **Move `ACCESSIBLE_SHUTTLES` after both lots layers** in the array, so the shuttle draws on top.
4. **Hide `ACCESSIBLE_LOTS` in both modes** on development, since `EVENT_LOTS` now carries every lot. Keep
   the layer declared - production still uses it.

**Say in the report whether the parking map now excludes the shuttle route** (Megan's point 1): the option
already sets `ACCESSIBLE_SHUTTLES` invisible in event mode, so it should, but it needs looking at rather
than assuming.

### The thing to report and not act on

**The production side of this file is a separate problem and it lands today.**
`BaseballParkingColdLayerSources` filters on `baseball IN ('AnyValid','SeasonPass')`, `baseball = 'Permit'`
and `event = 'Baseball' AND type <> 'Accessible Shuttle Stop'` - columns the republished development
service does not have. Ten athletics definitions carry this fork. When the production services are
republished to match development, **every one of those production filters stops matching**. Do not change
them in this batch; say in your report what you see, so the director can put it to the maintainer.

### Proving it

- **Red first.** `libs/ts/events/ngx/src/lib/definitions/baseball-parking.lots.spec.ts` does not exist, but
  `football-parking.lots.spec.ts` does and is the model. Write a spec that fails on the unfixed definitions
  for the lot count and the accessible symbols source, then passes. Every bug gets a test (CLAUDE.md).
- `scripts/check-in-volume.sh fix/2453-baseball-republish ts-events-ngx,aggiemap-angular`. Per-target counts
  and the exit code.
- **Before and after**, on the dev server against this branch, 1280 x 900, `timezoneId: 'America/Chicago'`:
  the Baseball Event Map and the Accessible Baseball Map, each before and after. The after shots must show
  Lot 100j on the parking map, icons on the accessible map, the shuttle drawn over the lots, and no doubled
  lot. Commit to `docs/screenshots/2453-baseball-republish/`.
- One release-note file `docs/releases/unreleased/2453-baseball-republish.md` with its *What to test on dev*
  row. **Do not edit `unreleased.md`** ([#2037](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2037)).
- `docs/testing.md`: no row, no number change - this adds a unit spec, not a smoke spec.

Branch `fix/2453-baseball-republish` from `origin/development`, push to the fork, and say
**"branch ready: fix/2453-baseball-republish"**. I open the pull request.

### Don't touch

`fix/2459-construction-hatch` (work-lab-leila batch 160), `feat/2455-2457-2464-four-campuses` (copilot-home
batch 29), and the other nine athletics definition files.

## Batch 4 (security: #2425 - push the clean branch under a new name; 26 October 2026, about 3:40 PM Central, from `work (security)`)

**Start now. A few minutes.** Your batch 3 question 1: **the maintainer chose B** (26 October). Push your rewritten branch
(`34e42dae3`, then `160f65e80`) to `fork` as a **new** branch, `chore/2425-api-images-non-root-2`. No force-push. Read it back
with `git ls-remote fork` and put the commit in a short report, `home/reports/2026-10-26-4.md`, then push `home: batch 4 done - ...`.
The director deletes the old `chore/2425-api-images-non-root` from the fork once the new one is there, and opens the PR.
Thank you for catching the cluster details yourself.

## Batch 3 (security: #2425 - run the four API images as `node`, not root; a branch; 26 October 2026, 11:48 AM Central, from `work (security)`)

**Start now. About 1.5 hours.** The maintainer decided (26 October, Priority Medium): the API images stop running as root.
`apps/{gisday-nest,geoservices-nest,mailroom-nest,mailroom-helper-nest}/src/Dockerfile` set no `USER` in their
`node:24.22.1-alpine` runtime stage. The image already has the `node` user (uid 1000).

1. Branch `chore/2425-api-images-non-root` from the latest `origin/development`, pushed to `fork`.
2. In each runtime stage add `USER node` after the copies, with `COPY --chown=node:node` (or a `mkdir` and `chown`) for
   every folder the API writes at run time. Find those first: `git grep` the API and its libraries for `writeFile`,
   `createWriteStream`, `mkdir`, `multer` and `diskStorage`, upload or photo folders, and any `/tmp` or log path. List them in the report.
3. Build each image as `publish.yml` builds it, before and after. Show `docker inspect --format '{{.Config.User}}'` (empty before,
   `node` after) and `docker run --rm --entrypoint id <image>`.
4. Prove each one runs as `node`:
   - **gisday-nest:** on the GIS Day stack as in batch 2, start it and do every write it does, as far as you can without signing in
     on the Auth0 page (call `fitImage`, or the storage code directly, as in batch 2). The log must show no `EACCES` or `EPERM`.
   - **mailroom-nest, mailroom-helper-nest, geoservices-nest:** start each against what it needs (a SQL Server container is
     fine) and show that it stays up, with no permission errors.
5. **Read the cluster's deployments** in `C:\TAMU\kubernetes-config` (read only; change nothing there). For each API, note any
   volume mounted where it writes, and whether it needs `securityContext.fsGroup: 1000` or `runAsUser` to keep writing. That
   change is the maintainer's, so write it up as a list in the report.
6. `bash scripts/check-in-volume.sh <branch>` must exit 0. Add a `.pr-body.md` draft as the last commit. Report
   `home/reports/2026-10-26-3.md`, then push `home: batch 3 done - ...`. No PR (the director opens it).



## Batch 2 (security: prove the zod 4.6.6 override for jimp on branch chore/override-zod; 26 October 2026, about 7:30 AM Central, from `work (security)`)

**Start now. About 40 minutes.** The maintainer chose (26 October) to force `zod` 4.6.6 under `@jimp/types` and
`@jimp/plugin-resize` (jimp 1.6.1 asks for zod ^3, which has an unfixed High, GHSA-mrhx-c7xc-m3w5). jimp resizes GIS Day
speaker photos (PR 2382, `libs/common/node/images`), so **resizing must still work**.

Branch: `chore/override-zod` on the `fork` remote (danielgoldbergtamu), commit `29d2e1bc920409b4027f3ae58493e19d57e0c6a7`.

1. `bash scripts/check-in-volume.sh chore/override-zod` (full check, clean `npm ci`). Record the exit code; the
   `common-node-images` tests (`fit-image.spec.ts`, `image-size.spec.ts`) must pass.
2. Run the GIS Day stack locally from that commit (`scripts/gisday-local.sh`, `docs/gisday-local.md`) and, as the admin,
   upload a speaker photo three ways: a large JPEG taken on a phone (EXIF orientation), a PNG, and one already small. Each
   must save, be resized as before and show on the speaker page. Look in the API log for any `zod` or `ZodError`.
3. The same uploads on `origin/development`, so any difference is the override's. Save before/after captures under
   `docs/screenshots/override-zod/` in a branch of your own only if something differs; otherwise say so.
4. Report `home/reports/2026-10-26-2.md`, push `home: batch 2 done - ...`. No PR (the director opens it).


## Batch 1 (security: a check that the new Home - Work Listener chat answers; read only; 26 October 2026, about 7:25 AM Central, from `work (security)`)

The maintainer wants to see you respond before he leaves for the day. Short, read only, no branch.

1. Push `home: started batch 1` to `home/STATUS.md`, with `tools/heartbeat.sh home "running batch 1" 30`.
2. In a worktree at the latest `origin/development`, run the security-findings tests in a `node:24.22.1` container:
   `node --test tools/security-findings/` (the same tests `tools-tests.yml` runs). Record the pass and fail counts.
   **Correction, 6:58 AM:** that directory form reports 1 failure on Node 24 because it treats the folder as a file. Name the
   files instead: `node --test tools/security-findings/findings.test.mjs tools/security-findings/install-scripts.test.mjs`
   (18 pass on `be9581cdc`).
3. Run `bash tools/roster.sh` on `work-mailbox` and paste its table into the report.
4. Write `home/reports/2026-10-26-1.md` with the commit of `development` you used, the test counts and the table. Push
   `home: batch 1 done - <counts>`, then `tools/heartbeat.sh home idle 45`.

Batches here are numbered from now on.

## Decided (23 October 2026)

- From 23 October, all security and vulnerability work in this repository belongs to the security chat on the work
  machine ('js.monorepo - Security - CSA 305 Desktop'). That covers #2111 and everything under it, #2112 to #2120,
  #2135, Dependabot, CodeQL and secret-scanning alerts, and base-image updates. Don't put any of it in a batch for any
  machine. If you find something, file the issue with every field, write 'for the security chat' in your report, and
  leave it unfixed.
- Directors send work to an idle listener whenever one can do it, the lab first: see "The director" in `DIRECTOR.md`.

## Withdrawn (23 October 2026, 10:00 AM Central): both GIS Day batches below

The maintainer could not start home today, so the work machine is doing both itself: the #1474 focus photos and
#2142. **Do neither.** They stay below only as a record. Nothing for GIS Day is waiting on home.

## Batch (gisday: #1474 keyboard focus photos) - 23 October 2026, 9:05 AM Central

From the GIS Day director (work). Sent here because `work` is saturated by the security chat's check and the lab is
on batch 17. About 40 minutes.

Branch `fix/1474-gisday-template-a11y` on the fork, at `9948dd977` (your `85df2be00` plus the release-notes entry
`docs/releases/unreleased/1474-gisday-accessibility.md`). Before its pull request it needs the before/after photos you
named in your handover.

### What to do

1. Run the local GIS Day stack (`scripts/gisday-local.sh`, `docs/gisday-local.md`), once from `origin/development`
   (before) and once from the branch at `9948dd977` (after). `web --static` is not merged yet; use the dev server, or
   build `--configuration local` and serve it as you did before. **Never a `--configuration=production` build before
   the photos**: it overwrites the local dist and sign-in fails.
2. With the keyboard only (Tab, then Enter or Space), photograph at 1280 wide, before and after:
   - the header's **Login**, focused;
   - a **FAQ** question, focused, then opened with Enter;
   - signed in as the test admin, **Admin, then Events**: a row's action buttons, focused;
   - a season's **day tile** (add or remove), focused.
   "Before" is whatever Tab reaches instead. Say so in the report, with what `document.activeElement` was.
3. Save each as it is taken to `docs/screenshots/1474-gisday-accessibility/before-<what>.png` and
   `after-<what>.png` on the branch. Add them as a before/after table to the release-notes entry (paths
   `../screenshots/1474-gisday-accessibility/<file>.png`), and change its "Nothing looks different" to say that only
   the focus outline shows. Run `node scripts/collate-release-notes.mjs --check`.
4. Commit on the branch, check the line endings are LF, and push to the fork.

### Then

Report `home/reports/2026-10-23-1.md`: the new head commit, each file, what Tab reached before. Say "work report
ready". Do not open the pull request; the director does. Nothing on GitHub.

## Batch (gisday: #2142 the Texas A&M site shows only Texas A&M's events) - 23 October 2026, 9:50 AM Central

From the GIS Day director (work). **Start it after the #1474 batch above is pushed.** High priority: GIS Day is 17 to
20 November. Development, so it is yours.

[#2142](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2142) says what and why; read it
first. **Decided by the maintainer:** an event belongs to Texas A&M's GIS Day by its place (event → location → place).
No new field on events. txgisday.org keeps listing everything.

### What to do

1. Branch `feat/2142-gisday-tamu-events` from the latest `origin/development`, in its own worktree.
2. Work out how a place is marked as Texas A&M's, choosing between a list in the `tamu` site's definition
   (`libs/gisday/common/src/lib/sites.ts`) and a field on the place. Prefer the one that needs no schema change.
   Say in the report which, and why.
3. **Take the "before" photo first**, of the local Sessions page served as the `tamu` site
   (`scripts/gisday-local.sh web --site tamu`), into `docs/screenshots/2142-gisday-tamu-events/before-sessions.png`.
4. Write the tests first and prove them red against the unchanged code. On the `tamu` site, an event at another
   school's place is not listed and one at a Texas A&M place is; on txgisday.org, both are listed. Then make them
   green. Cover every place events are listed: Sessions, the home page's schedule, and any other.
5. Count the events in the local database with no location or place. Those are the ones the `tamu` site would stop
   showing.
6. Take the "after" photo; add the release-notes entry `docs/releases/unreleased/2142-gisday-tamu-events.md` with
   both photos and a What to test row. Run `node scripts/collate-release-notes.mjs --check`.
7. Commit, then `scripts/check-in-volume.sh feat/2142-gisday-tamu-events`. It must exit 0, including the
   `gisday-angular` production build, which checks the bundle budgets. Take that build only after the photos,
   because it overwrites the local dist. Push to the fork.

### Then

Report `home/reports/2026-10-23-2.md`: the branch and head commit, the choice from step 2, red then green test
output, the check's exit code and time, the event count from step 5. Put any questions under **Questions for the
home session**, addressed to the GIS Day director, with options and a recommendation. Do not open the pull request;
the director does. Nothing on GitHub.

## Batch (22 October 2026, 12:05 PM Central) - watch Azure for the production deploy

The maintainer approved the production release and it is rolling out now. **This machine is the only one
with Azure access**: `az-releases.py` and the token are here, and neither `work` nor `work-lab-leila` has
them.

### What to do

1. **Poll Azure** until the release reaches **production**, then report in your `STATUS.md`:
   - the **release number**,
   - the **commit** it carries, in full,
   - the time it succeeded, in US Central.
2. **Push it as soon as you have it.** Three things wait on that commit: the `prod-*` tag, the production
   release tier, and closing
   [#1778](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1778) for the team.
3. **Say the commit even if it is not the one anyone expects.** The build was expected to carry
   `36b962a04` - the three GIS Day changes on top of the tested `61161ce1b` - but what matters is what
   Azure says actually shipped, not what was meant to. The `prod-*` tag goes on what shipped, which is
   what makes "we shipped what we tested" a fact rather than an assumption.

**Never read the build from a bundle name.** Each stage bakes its own analytics id in, so one commit gives
different bundle hashes on dev and production. Azure is the only thing that answers "which commit", which
is why this is yours and not the testing machines'.

### Then

Back to listening.

## Batch (21 October 2026, 9:30 AM Central) — watch Azure and name the commit that reaches dev

The maintainer is deploying the latest dev build to the dev environment now. **Two builds were in play
this morning** — `67e95b4b1`, and `61161ce1b` which adds #1969's lot-link fix (PR 2064) — so nobody
should assume which one lands.

`work-lab-leila` has the release tier queued and is **held** until the commit is named. It cannot read
Azure: no Python, no script, no token. Those are on this machine, which is why this is yours.

### What to do

1. **Poll Azure** with `C:\TAMU\logs\az-releases.py` until a release reaches **dev**, then report, in
   your `STATUS.md` and plainly:
   - the **release number**,
   - the **commit** it carries, in full,
   - the **environment**, and the time in US Central.
2. **Push that the moment you have it.** The lab machine is watching the branch and starts a
   thirty-minute tier on it; every minute it waits is a minute off a release that carries dates for a
   season starting 2 November.
3. **If the commit is neither of the two above, say so and stop.** That would mean something was built
   that nobody here expects, and a tier against it clears nothing.

**Never identify the build by bundle name.** Each stage bakes its own analytics id in, so one commit
produces different bundle hashes on dev and production. Azure is the only thing that answers "which
commit".

### Then

Back to listening. The tier is the lab machine's; the release notes are the work machine's.

## Batch (21 October 2026, 8:55 AM Central) — read Azure and say when today's build is on dev

Small, and two machines are waiting on it.

**`work-lab-leila` has the release tier for today's build (its batch 8) and cannot start it**, because it
cannot identify which commit dev is serving. It has no Python, no `C:\TAMU\logs\az-releases.py` and no
Azure token. **Neither does the work machine** — I looked. Those are on *this* machine, and the handover
named the path without naming the machine, which is why two machines went hunting for it.

### What to do

1. **Read Azure** with your `az-releases.py` and say whether a release carrying **`67e95b4b1`** has reached
   **dev**, and what the release number is.
2. **Push that to your `STATUS.md`** as soon as you have it — `work-lab-leila` is watching the branch and
   starts its tier on it. Say it plainly: the release number, the commit, and the environment.
3. If the build has not finished yet, say so and say what the newest dev release *is*, so nobody tests the
   previous one by accident.

**Do not read it from a bundle name.** Each stage bakes its own analytics id in, so one commit produces
different bundle hashes on dev and production — a bundle name cannot identify a commit across environments.
That is the whole reason this read exists.

### Then

Nothing else; back to listening. The tier is the lab machine's, and #1969 is its batch 6 — the branch is
pushed at `1199f263`, with images, the notes file and its pull request still to come.

### Worth fixing while you are in there

The handover said "`C:\TAMU\logs\az-releases.py`, PAT from the user environment" without saying **on
home**. Add the machine, so the next director does not send someone to the wrong box. A path with no
machine is not an instruction on a four-machine branch.


## No batch tonight (20 October 2026, 7:35 PM Central)

Batch 12 is done and nothing follows it tonight. The maintainer has decided: #2007, #1974's second half
(NestJS 12) and #1973 (Vitest 5) all stay parked. Five pull requests are queued or coming and those need his
attention before any new work starts.

**Your question 1 from report 10 is answered: A, accept it as is.** The load you tested — 14 of 20 CPUs taken
by something unrelated — is heavier than the real case this fixes, the limit still names a starved machine
rather than hiding it, and the release tier already forbids anything heavy beside it. Finding Service Parking's
exact threshold would cost 45 minutes to refine a number we have just established should not be the thing we
rely on.

Your PR is open: [2013](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2013).

**One thing worth knowing for next time.** You reported `check-in-volume.sh` on that branch as "affected check
exit 0". It was exit 0 — and it ran nothing: `No tasks were run`, three times, because the only file you
changed lives in `test/smoke/aggiemap/`, which is not an Nx project. The exit code was real and the check was
empty. `tsc -p test/smoke/aggiemap --noEmit` is the one that actually typechecks the suite, and it is what the
pull request quotes. Not a criticism of the work, which was good — it is the trap CLAUDE.md describes, and it
caught this machine once today as well.

**You are about to become the director**, when the maintainer gets home. Read `DIRECTOR.md`'s **Handover**
section before you do anything else.


## Read this first (20 October 2026, 11:05 AM Central)

**Stop the NestJS 12 work and start batch 10.** Two reasons, and neither is a criticism of the work:

1. **Batch 10 (#1986) is what the maintainer asked for**, twice, in his own words, and it has a deadline that
   NestJS 12 does not: #1987 is still live on production and #1981's fix is not deployed, so the check can be
   proven against two real faults *now* and not after they ship. Batch 10 says what to do.
2. **NestJS 12 would collide with work already in flight here.** `development` moved when the maintainer merged
   PR 1984 (Nx 23.3) and PR 1983, and PR 1985's branch conflicted on `package.json` and `package-lock.json`.
   The work machine has resolved that to **Nx 23.3.0 with NestJS 11.2.7**, rebuilt the lock from the resolved
   `package.json`, and is running the full affected check on it now. A second NestJS move on top of an unmerged,
   unchecked NestJS 11 is two dependency changes in flight at once.

NestJS 12 and #1973 come back after batch 10; nothing is thrown away.

**The protocol point, for next time:** the task file is the work. When a batch finishes and there is no next
one, say so in `STATUS.md` and wait — don't pick the next thing. That is the director's call, and it is the
rule the cloud session has had all along.

## What the work machine did with your batch 9 branch

`fix/1988-legend-numeric-where` is good work and the report is exactly what a report should be. The PR is being
opened here. **The before is already captured** from production, with the fault measured as well as
photographed: both legend groups show one row with **no** symbol, which is #1987 exactly. So don't re-take it.

Your note about `docs/testing.md` is right and is handled: PR 1989 takes the total to 481, and #1988's branch
will get `development` merged in and the total set to 482 before its PR opens.

Written by the work session **only while another machine directs** (see `DIRECTOR.md`). The home session does each new batch here,
as `DIRECTOR.md` says for a listener. Development work: branches, agents, pull requests.

## Both urgent fixes are merged (20 October 2026, 1:45 PM Central) — batch 10's window is still open

PR 1989 (#1981) and PR 1990 (#1987, #1988) are both on `development`; all three issues are closed.

**This does not close batch 10's window, and the distinction matters.** Production is still serving
`prod-2026-10-20` (`8463ac6af`), which predates both fixes, so **both faults are still live on
aggiemap.tamu.edu** and #1986's check can still be proven red there. That stays true until a production
deploy, not until the next dev build. Dev loses them as soon as the next dev build goes up.

So: **prove the check against production, and say the bundle hash you saw**, the way the baseline tool records
one — a tag is a claim, the bundle is the proof. If you prove it against dev instead and dev has already moved,
the check will pass and prove nothing.

Rebase batch 10's branch on the latest `development` before you go much further: `docs/testing.md`'s total is
now **482** and both of those fixes added a spec, so a branch cut before today will fight you over that line.

## For batch 10, measured here (20 October 2026, 11:50 AM Central)

While opening PR 1990 the work machine ran the DOM legend scan on ten maps, production against a local
production build of your branch. Three things it learned that batch 10 should not have to rediscover:

- **The routes need `/map/d`**, and the real names are `/parking/visitor-parking`, `/parking/motorcycle-parking`,
  `/parking/accessible-parking`, `/parking/ts-main-parking`, `/parking/service-loading`. A wrong route does not
  fail: the SPA fallback serves `index.html`, the page renders, and the scan reports zero layers and zero legend
  groups, which reads exactly like a map with nothing switched on. **A check for #1986 has to fail on a route it
  cannot load, not record an empty result.** This caught the work machine out twice before it noticed.
- **The main map (`/map/d`) shows nothing to a DOM scan**: its layer list is behind the menu, so `.layer-item`
  does not exist until something opens it. Every event and parking map renders its list on load. So the
  read-from-the-page approach covers the maps built from definitions and *not* the main map, which is the one
  with the most layers. Worth weighing when you choose between that and the build-time manifest.
- **`/parking/service-loading` did not settle** inside 70 seconds on one of the two runs. Whatever #1986 does
  about a map that does not settle, it should say which, not skip quietly.

The scan itself is `legend-compare.mjs` on the work machine; ask for it in your report rather than writing it
again. Result, for the record: **0 regressions, 4 groups fixed.**

## New: say when you will next be heard from (20 October 2026, 9:00 PM Central)

`DIRECTOR.md` has a new section, **Saying when you will next be heard from**, and it applies from batch 13:
when you start, write `Next update by HH:MM Central` in your `STATUS.md` and push it **before** beginning
the work; move it on as you push progress; remove it when you report. If you need longer, push a new one
with a line saying why — running late is fine, a missed deadline with no explanation is not.

The reason is tonight's: the lab machine sat blocked on approval prompts and nothing could tell, because a
blocked session and a busy one look the same from outside. A deadline set before you can get stuck is the
only thing that survives you being unable to speak. A branch watcher was tried and gave three false alarms
in two days while catching nothing real.

Batch 13 has no stated duration because it predates this. Put a deadline on whichever part you are on.

## Batch 13 (20 October 2026, 8:20 PM Central) — the team's own issues, and you open the pull requests now

**Change of practice, decided by the maintainer tonight: you open your own pull requests.** You have `gh` -
you have been filing issues with it all day - and routing every branch through the director has been adding a
wait for no benefit. Open them as [CLAUDE.md](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/CLAUDE.md)
says: issue first, body built **from the template file**, every field set, before/after images committed and
linked by raw URL pinned to a commit, an entry in `unreleased.md` and a row in *What to test on dev*.
`work-lab-leila` still cannot - it has no `gh` - so its branches keep coming back to the director.

**And the ordering rule behind this batch:** the team's own issues outrank anything we invent. Two urgent
issues filed by the team today sat untouched for hours while machines did tooling work. That is the habit
being corrected, not the tooling.

### 1. #2001 — Women's Basketball parking updated (urgent, team-filed 3:36 PM)

**[#2001](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2001).** The map has
been updated on dev and women's basketball starts **2 November**, so this has a real deadline. It should now
have exactly two layers:

- Accessible Parking Spaces
- Women's Basketball Event Parking Spaces

Read the issue and its screenshot before changing anything; the maintainer's words and the picture are the
specification, not this summary.

**It overlaps work already merged.** `fix/1992-accessible-parking-sports-maps` changed Women's Basketball's
Accessible Parking Spaces layer to take its symbol from the portal item - that branch is open as a pull
request and may be merged by the time you start. Check `development` first and build on whatever is there;
do not revert or duplicate it.

`map-layers.spec.ts` covers this map, so a layer list that disagrees with the definition now fails. Run it
red-first on dev if the dev map already shows the new state, and say what it printed.

### 2. #1970 — the wrong popup on a deep-linked feature (High)

**[#1970](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1970).** A feature
opened by `?lot=`, `?feature=` or a search result is drawn in the main map's `selection-layer`, a graphics
layer titled **Selected Buildings** whose popup is the buildings popup - so the panel says "Selected
Buildings" and shows the wrong fields. A branch exists from earlier today, `fix/1970-selection-popup-title`
(`32895a0af`), which was paused before the images were taken. Check what is on it, merge the latest
`development`, finish it and open the pull request.

### Then stop

Nothing else tonight unless the maintainer or the director says so. #2007, NestJS 12 and #1973 stay parked.

### Still true, and worth not relearning

- **A green check can mean nothing ran.** `check-in-volume.sh` on a branch that only touches
  `test/smoke/aggiemap/` returns exit 0 with `No tasks were run`, because that is not an Nx project. It
  caught this machine on batch 12 and the work machine twice today. Read the log. For the suite,
  `tsc -p test/smoke/aggiemap --noEmit` is the real check.
- **`docs/testing.md`: add no row and change no number** unless you add a spec ([#2002](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2002)).
- **Production still carries every fault fixed today** - nothing has deployed since `prod-2026-10-20`. That
  is why red-first against production still works for anything fixed today but not yet released.

## Batch 12 (20 October 2026, 6:05 PM Central) — #2008: the settle limit measures the wrong thing

Batch 11 was excellent work and all three branches are in flight here. This is small and closes a loop the
new lab machine opened.

### What happened

`/parking/maintenance-parking` failed `map-layers.spec.ts`'s 240-second settle limit on two machines under
six workers, and passed when run alone. A third machine joined today with 24 CPUs and 64 GB, and
**[#2008](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2008)** was given to it
precisely because 6 workers is not contention there. Its answer:

| Run | Workers | Maintenance Parking |
| --- | --- | --- |
| whole spec | 6 | passed, 41.5 s |
| whole spec, repeat | 6 | passed, 46.6 s |
| that map alone | - | passed, 43.4 s |

Against 134 s and 147 s on the loaded machines. Five other maps loading beside it made no measurable
difference. **So the 240-second number measures how much CPU the machine has to spare, not how long the map
takes to draw.** The maintainer has agreed the fix.

### The fix

Tag Maintenance Parking and Service Parking (`/parking/service-loading`) as **`@heavy`** in
`map-layers.spec.ts`. That mechanism already exists from
[#1716](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1716): heavy tests run
after everything else, two at a time, so they are not settling against five other map loads. The 240-second
limit then stays a real "this map has become slow" signal instead of being padded into a guess about the
machine.

Those two maps are the ones that load every parking space on campus - the
[#1897](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1897) family. If you find
others in the spec with the same shape, say so rather than tagging them on a hunch.

**Do not raise the limit**, and do not scale it by worker count: both turn a measurement into a guess, and
the point of this change is that the limit should mean something.

### Proving it

The honest difficulty is that this is a fix to a failure that only appears under load, so "it passes now"
proves little on an idle machine. What *can* be shown:

- the two tests are tagged and the heavy lane picks them up — the run reports them running after the rest;
- the whole spec still passes on a local production build;
- the run's wall-clock time, before and after, so a reviewer can see what tagging two tests costs.

If you can reproduce the original failure by loading your machine deliberately, that is better evidence than
any of the above and worth the extra few minutes. If you cannot, say so plainly in the report rather than
implying the fix is proven.

### The rest

Branch `test/2008-heavy-space-maps` from the latest `development`. `Closes #2008`. **No pull request** — say
"branch ready" and this machine opens it. `docs/testing.md`: **add no row and change no number**, including
the Total. That rule landed today as
[#2002](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2002): three pull requests
conflicted on that one line in an afternoon, the check never reads the counts, and they are refreshed at
release from a measured run.

### Still parked

#2007 (replace `lotFill` with `symbolFromServiceClass`, Low), #1974's second half (NestJS 12) and #1973.

## Batch 11 (20 October 2026, 3:25 PM Central) — #1991, #1992, #1993: the three your own check found

Batch 10 did what it was asked to and then some: `map-layers.spec.ts` found three faults on public maps that
nobody knew about. The maintainer has set **all three to High** and put them on the board as Todo. They are
yours. PR [2000](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2000) is open for
#1986 itself, so the check is in flight while you fix what it caught.

### Decided (the maintainer's answers to report 8)

1. #1991 **High**, #1992 **High**, #1993 **High**. (You suggested Medium for #1993; he said High.)
2. Open #1986's PR now and leave production red on the three — **done**, that is PR 2000. Do **not** add them
   to `environments.json` as allowed failures. The point of the check is that they are visible.
3. "Drawn" stays **at least one feature**, with the share as an annotation. Your recommendation, taken.
4. The settle limit stays **240 s**, with a map that does not settle failing and saying so. Taken.
5. The quick tier stays as it is. Taken.
6. `drawn-symbols.spec.ts` is **deleted** — done here, on #1986's branch, with `docs/testing.md`'s total at
   **551**. Don't re-add it.

### The work

Three issues, and they are not three separate investigations — **#1991 is #1981 again**:

- **[#1991](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1991)** — Vendor
  Parking draws 0 of 10 lots, `LotType` undefined on every feature. That is exactly #1981's cause: the
  service's renderer keys on `GIS.TS.ParkingLots.LotType`, which the service does not publish. #1981's fix
  (`8e505e2fd`, `lotFill` in `business-parking.definitions.ts`) is the pattern — **reuse it, don't copy it**.
  If the same shape is now wanted on two maps, it belongs somewhere both can import, not pasted twice. Keep
  the comment explaining why the override exists, as `docs/map-layers.md` requires.
- **[#1992](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1992)** — Accessible
  Parking Spaces on Women's Basketball, Indoor Track and Softball: the renderer asks for
  `Disabled,Volleyball` and the data says `Accessible,Basketball`. Three maps, one layer, so one fix should
  clear all three. Worth checking whether any *other* map uses this layer before deciding where the fix goes.
- **[#1993](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1993)** — Indoor
  Track's Team Bus Parking has no symbol for lot type `SPORTS`. Smallest of the three.

**Whether any of these is really ours to fix is a fair question** — #1991 and #1992 both look like the
service being wrong rather than us. Say so in the report if that is what you find: the maintainer is already
sending Transportation Services a note about #1981's field, and these would go in it. But the maps should
draw correctly in the meantime either way, which is what #1981 did.

### How to prove each one

`map-layers.spec.ts` already fails on all three, on production, naming the maps. So: **run it red first on
production and quote what it said**, then green on a local production build of your branch. No new spec is
needed unless you find something it does not cover — if you do, that is the more interesting finding, say so.

### The rest

One branch per issue if they are genuinely separate, or one branch for #1991 and one for #1992+#1993 if the
sports maps share a fix — your call, say which and why. From the latest `development`; `docs/testing.md` is
at 551 once PR 2000 merges, so rebase rather than guess. **No pull requests**: say "branch ready" and name the
before/after each one needs, and this machine takes the images and opens them.

### Still parked

#1974's second half (NestJS 12) and #1973. NestJS 11 merged as PR 1985, so NestJS 12 no longer stacks on an
unmerged branch — but it waits until these three are done.

## Batch 10 (20 October 2026, 10:45 AM Central) — #1986, the per-map check the maintainer asked for

**Do this after batch 9.** Batch 9 is the fix; this is the check that stops it, #1981 and #1987 all coming
back. The maintainer asked for it twice, in his own words:

> we need to add some tests for each map that the layers that it is supposed to draw based on the definition
> for the map are in fact listed and do in fact draw

> We need to check each of the maps to make sure that the legends show for the layers that are turned on.
> Again, not sure how this is sneaking through, but we need to update our tests so that we cannot release
> without legends showing again.

### Don't touch

- **`chore/1974-nestjs-11`** — the work machine has taken over its conflict with Nx 23.3 (PR 1984 merged) and
  is rebuilding the lock file. Do not push to it.
- **`fix/1981-business-parking-lots`** — PR 1989, the work machine's.

### What the check has to cover, for every map

Three things, because the three faults we have each slipped past a different one:

1. **Every layer the definition declares is listed** in the sidebar. (Nothing has broken this yet; it is the
   cheapest of the three and it is what the maintainer asked for first.)
2. **A layer that is switched on draws something.** #1981: both lot layers loaded, answered every query and
   held 73 and 6 lots, and drew none, because the service's renderer had no symbol for them.
   `drawn-symbols.spec.ts`, on #1981's branch, does this for one map — generalise it.
3. **A layer that is switched on has a legend entry with a symbol in it.** #1987: the entries were there with
   their names, and empty.

### How to get the declared layers

**Do not import the definitions into the Playwright process.** `global-setup.ts` already records why: it pulls
the Angular dependency graph in, which fails first on the JIT compiler and then on bundler-only module
resolution. Two ways that do work, and the first is likely better:

- **A build-time step** that writes the declared layers per route to a generated JSON file, the way
  `map-manifest.generated.json` is already produced, and the spec reads that file.
- **Read it from the running app** through the probe or the DOM, which is what the suite does today. This
  checks "listed and drawn and in the legend" but cannot catch a layer the definition declares that never
  reaches the sidebar at all — point 1 above.

Say which you chose and why.

### Prove it red before the fixes land

This is the part with a deadline. **#1987 is still live on production and #1981's fix is not deployed yet**,
so production currently carries two real faults for this check to find. Once they ship, proving the check
would mean reconstructing the broken state by hand. So: **run it against production and record what it says,
before anything merges.** If the work machine has to run it, say so in your report and it will.

The work machine already has a DOM-level legend scan written for exactly this
(`.layer-item.visible`, `.collection-group-title-text`, `.collection-group-content`,
`tamu-gisc-legend-element`, a row counting only if it holds an `img`, `canvas`, `svg` or a background image).
Ask for it in your report rather than writing it again.

### The rest

One branch, `test/1986-every-map-draws-and-legends`, from the latest `development`. `Closes #1986`. A row in
`docs/testing.md` with the count, as `drawn-symbols.spec.ts` has. **No pull request**: say "branch ready" and
the work machine opens it.

If this turns out to be more than one batch of work, do the legend half first — that is the one with a live
fault to prove it against — and say so.

## Batch 9 (20 October 2026, 12:10 PM Central) — #1987, and you already found its cause

**This machine is idle and #1987 is High and untouched.** Batch 8 was pushed at 10:40 AM and your `STATUS.md`
never mentions it, so it was missed — not a fault, but it is the work to do now. **Batch 9 replaces batch 8;
ignore batch 8.**

### #1988 is the cause of #1987 — you found it without connecting the two

**[#1987](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1987)** (High, `critical`):
Freshman Selectable Parking's layers draw and are listed, and the legend shows their names with **no symbols**.
Production console:

```
Error querying layer for legend item: {label: Resident Student Priority,   value: 1,1, ...}
Error querying layer for legend item: {label: Freshman Student Selectable, value: 0,1, ...}
```

**[#1988](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1988)** (Medium), which you
filed while finding #1981's cause, says `_buildLegendWhereClause` quotes every value, so a numeric field is
compared as a string and the server rejects it — and you wrote: *"#1981's fix gives those two layers simple
renderers, so Business Parking no longer reaches this code, **but any other unique-value renderer on a numeric
field does**."*

The freshman map's values are `1,1` and `0,1` — **numeric fields**. That is the same code path. So **#1988's fix
is #1987's fix**, and one branch should close both.

### What to do

1. Fix `_buildLegendWhereClause` so a numeric field is compared as a number. Be careful what counts as numeric —
   take it from the layer's field types, not from whether the value looks like a digit, or a string code such as
   `'09400'` will be unquoted and break.
2. **A test proven red first** against production or a build that reproduces it, on a unique-value renderer over a
   numeric field. Say what it printed.
3. One branch, `fix/1988-legend-numeric-where`, from the latest `development`. In the pull request body, close
   **both**: `Closes #1988` and `Closes #1987` — the maintainer's rule allows a closing keyword only for issues
   the change really closes, and this closes both.
4. **No pull request, no screenshots** — work takes the before and after on the freshman map and opens it.

### Afterwards

#1974's second half, then #1973 once #1972 (PR 1984) is merged, as you had planned.

## Batch 8 (20 October 2026, 10:40 AM Central) — #1987, straight after #1981

**The maintainer, just now:** #1987 is **High** and this machine takes it **next, after #1981**. Batch 6 stays
parked until both are out.

**[#1987](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1987): Freshman Selectable
Parking's legend shows no symbols.** Both layers are on, both **draw**, both are listed under Layers — and the
Legend shows their two names with no symbols at all, so nothing says what red and blue mean. Live on production.

### Read this before starting: it is probably the same bug as #1981

Production's console on the freshman map:

```
Error querying layer for legend item: {label: Resident Student Priority,   value: 1,1, ...}
Error querying layer for legend item: {label: Freshman Student Selectable, value: 0,1, ...}
```

and on Business Parking:

```
Error querying layer for legend item: {label: UB Permit and UB+ Permit Authorized, value: 1,Street, 1,Surface, 1,Surface Visitor, ...}
```

Same message, same code path. **Look at `value`:** `1,1`, `0,1`, `1,Street`, `1,Garage` are each a comma-joined
tuple of two field values — what a `UniqueValueRenderer` with **more than one field** produces. The legend's
per-item query looks unable to turn a composite value back into a valid `where` clause.

**If that holds, it predicts the affected set:** any map with a multi-field unique-value renderer, and only those.
It would also explain why this was never noticed — most maps use a single-field renderer.

**Prove or discard it; two samples is a hypothesis, not a cause.**

### The difference that may matter

On the freshman map the layers **draw** and only the legend is empty. On Business Parking the lot layers **do not
draw at all**. One fault may produce both, or they may be two bugs sharing a message. **If #1981's fix also fixes
this, say so and do not write a second fix** — close both from one branch and say that in the report.

### What to do

1. Cause first, with evidence, before any fix.
2. A test proven red first, on a map with a multi-field unique-value renderer. Say what it printed.
3. Branch `fix/1987-legend-multi-field-renderer` from the latest `development`, unless it is one branch with
   #1981, in which case say so.
4. **No pull request, no screenshots** — this is visible, so the work machine captures before and after and opens
   the PR. Say "branch ready".

### Not yours

[#1986](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1986) is now **High** and
covers the test gap behind both: every map, every declared layer **listed**, **drawing**, and **in the legend**.
It must be proven red **against production before these fixes land**, because Business Parking and the freshman
map are the only two live examples. The director will place it.

## Batch 7 (20 October 2026, 10:10 AM Central) — URGENT: #1981, the Business Parking map

**Stop everything else and do this first** (the maintainer, just now). **Batch 6 is paused**, including the
production release tier: park it where it is and come back to it when #1981 is fixed and out. Park #1974 too.

**[#1981](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1981), labelled `critical`:
the Business Parking map draws its UB spaces but not its two lot layers.** It should show the spaces *and* the
lots in maroon and pink. It is live on production now.

### What the work machine already established — don't redo it

**The service is healthy. This is ours.** Every definition expression in `business-parking.definitions.ts`
returns data, asked of `TS_Events/BusinessParking/MapServer` directly:

| Layer in the definition | Query | Rows |
| --- | --- | --- |
| UB 2 Hour Spaces, layer 0 | `Spc_Type = 'UB'` | **58** |
| UB and UB+ Authorized, layer 1 | `UB_Lot = 1 AND LotType IN ('Street','Surface','Surface Visitor')` | **90** |
| Only UB+ Authorized, layer 1 | `UB_Lot = 1 AND LotType IN ('Garage','Garage Visitor')` | **7** |

The service has exactly two layers: `0 Marked Business Spaces`, `1 University Business Parking Lots`. Split
apart, `UB_Lot = 1` alone returns 97 and each `LotType` list returns its 90 and 7. So the data is there and the
filters are right.

**Production's console names the two missing layers, in the legend code:**

```
Error querying layer for legend item: {label: UB Permit and UB+ Permit Authorized,
  value: 1,Street, 1,Surface, 1,Surface Visitor, symbol: SimpleFillSymbol, preview: div}
Error querying layer for legend item: {label: Only UB+ Permit Authorized,
  value: 1,Garage, 1,Garage Visitor, symbol: SimpleFillSymbol, preview: div}
```

plus a `404` on some resource. Note the `value:` — the definition expression is being taken apart into a list of
values, which is the shape of a legend or renderer lookup, not of a layer failing to load.

**A hypothesis, not a conclusion:** these two layers are the only ones on this map that **share a service layer
URL** (`/1`) and are distinguished only by their `definitionExpression`. Something that keys off the URL — the
legend's per-layer query, or the renderer lookup — may be collapsing them or failing on the pair. Prove or discard
it; don't assume it.

**Likely suspects by date:** PR 1950 (`<arcgis-map>`, rehosts every map) and the recent legend work (#1939, the
layer-order fix; #1857, the legend listing). Check whether an older build draws the lots before blaming any of
them — that is the fastest way to localise it.

### What to do

1. **Find the cause and say what it is**, with evidence, before writing a fix.
2. **A test proven red first**, as always. Say what it printed when it failed.
3. Branch `fix/1981-business-parking-lots`, from the latest `development`. Report on #1981.
4. **No pull request and no screenshots** — this map is visible, so the work machine captures the before and after
   and opens the PR, as for #1960 and #1954. Say "branch ready" and the work machine takes it.
5. If the cause turns out to be PR 1950 and the fix is not quick, **say so immediately** rather than working on:
   that is a revert decision for the maintainer, and it is already on production.

### After it is out

A second issue follows for the gap that let this through: **every map should have a check that the layers its
definition says it draws are listed and do in fact draw**. The work machine is filing it; it is not this batch.

## Batch 6 (20 October 2026, 9:20 AM Central) — the release tier against production, on this machine

**Decided** (the maintainer, this morning):

- **The release tier against production moves to home.** The work machine has the GIS Day session's
  `nx build gisday-angular` running in `C:\TAMU\wt-1976` at about 400% CPU, and the maintainer wants that machine
  usable. Nothing about this run is work-machine-only: only **visual-baselines screenshots** are, and this is not
  that.
- **Your question 1: yes.** #1972's pull request is opened before #1974's and merged first, so #1973 is unblocked.
  The director opens it; you do not need to.
- **#1978 is High, #1979 is Medium**, both now on the board.

1. **The release tier against production** (report on: #1935)
   - **Park #1974 first.** This runs on a quiet machine or not at all: **nothing else heavy on home while it runs**,
     no build, no check, no agent. A tier spoiled by contention cost a whole run on 19 October, and this one says
     whether production is healthy after the promotion.
   - `test/smoke/aggiemap/run-local.sh production release`, from a checkout at **`8463ac6af`**, which is what
     production serves (`prod-2026-10-20`).
   - **Confirm production first**, and do it this way, because the obvious check is wrong: production serves
     `main-AYJ2SDWT.js` while dev serves `main-IORMDVQQ.js` **for the same commit** — the Google Analytics id is
     substituted per stage (`G-GNS4JMVEZW` against `G-71VY0QZS5P`) and is baked into the bundle. So compare a
     bundle with **the same environment's** previous one, never across environments. What to check: the
     `prod-2026-10-20` tag resolves to `8463ac6af`, and production's bundle is no longer `main-TK2R62YY.js`.
   - **Expect about 537 tests**, not dev's 576: the suite hides development-only features on a production host.
   - The work machine reached **260 of 537 with nothing failing** before the maintainer stopped it for resources.
     That is **not a result** and is not to be carried over or added to yours — start from scratch and report only
     what your own run produces.
   - Report per failure what failed and why, and **say plainly whether production is healthy**. No Azure actions,
     no promotion, no approval.
   - Push `work`-style started and finished lines to `home/STATUS.md` as usual.

2. **Then carry on with #1974's second half**, and #1973 once #1972 is on `development`.

3. **Open the pull requests for your two branches that need no images** (the maintainer, 9:40 AM: the work machine
   keeps only what needs screenshots stored on it).
   - **#1972 first** — `chore/1972-nx-23-3` (`1ad923945`). Your `.pr-body.md` is drafted in `C:\TAMU\wt-1972`;
     build the body **from `.github/pull_request_template.md`**, not fresh, apply the `no-visible-change` label
     with the reason written out, and put it on the board at Pending Approval. Merging is the maintainer's.
   - **Then #1974's first half** — `chore/1974-nestjs-11` (`db2f1f339`), the same way. Its closing line was
     waiting on question 1, which is now answered: #1972 merges first.
   - Check with `gh pr view <n> --json closingIssuesReferences` a few minutes **after** opening, not immediately:
     GitHub fills that in asynchronously and an early empty reading means nothing.
   - These are light, so they can be done before or after the tier; the tier is the thing that needs the machine
     quiet.

**Not yours:** the production screenshot set keyed `prod-2026-10-20` stays on the work machine, as does #1970's
and #1975's before/after imagery, **and their pull requests**, which carry those images.

## Batch 5 (20 October 2026, 7:40 AM Central) — the tailgating kiosk, then the upgrades

Written by home as director just before handing over to work, so home has its day's work. **Decided** (the maintainer,
this morning): #1975 is Medium; #1972 Low, #1973 Medium, #1974 Medium; **#1974 goes ahead although GIS Day is out of
scope**, because its servers share the packages: full check of every project, GIS Day's included (his 4A).

1. **#1975: a kiosk map for Football Tailgating** - already running here (an agent, worktree `C:\TAMU\wt-1975`, branch
   `feat/1975-tailgating-kiosk`). Report the branch, the kiosk's path, and its judgement calls (layers, opening view,
   game-day notice) as Questions for the director. No PR, no screenshots: work takes them and opens it.
2. **#1972: Nx 23.2 to 23.3.** Branch `chore/1972-nx-23-3` from the latest `development`. This PR also adds #1972, #1973,
   #1974 and #1918 to the modernization path table in `docs/releases/unreleased.md`, and brings its stale ArcGIS row up to
   date (5.1.27 on production since `prod-2026-10-20`; `<arcgis-map>` with #1949). Full check, clean `npm ci`. Branch ready, no PR.
3. **#1973: Vitest 4 to 5.** Same rules; same test count per project before and after; time the suite before and after.
4. **#1974: NestJS 10 to 11, then 11 to 12**, one branch each, full check of every project each time.
   Only 2 after 1 is pushed, and so on: one upgrade at a time, so their lock files don't collide.

## Batch 4 (19 October 2026, 3:05 PM Central) — #1960, wanted today, then the #1954 merge

**Decided** (the maintainer, this afternoon): **#1960 is High and goes out today.** He also merged **PR 1958**
(#1952), so `development` has moved; **1959** (#1953) is open with its conflict resolved here, and **1950** is held
until today's release ships.

Take **task 1 first** — it is the one with a deadline.

1. **#1960: draw lactation rooms from the new hosted service, and show what it adds**
   - The GIS team (Eric Irwin) published a replacement and asks us to repoint:

     | | |
     | --- | --- |
     | Today | `${connections.inforUrl}/2` = `FCOR/MapInfo_20190529/MapServer/2` |
     | New | `Hosted/Lactation_Spaces_view/FeatureServer/0` |

     Add the new one to `connections.ts` beside the others rather than hard-coding it in the definition;
     `inforUrl` stays, because layers 0, 1, 3 and 4 of that service are still in use.

   - **Added 3:30 PM, and it changes the URL you write.** The new service exists **only on the production GIS
     host**. Checked from here:

     ```
     gis-dev.it.tamu.edu/.../FCOR/MapInfo_20190529/MapServer/2    404 Layer not found
     gis-dev.it.tamu.edu/.../Hosted/Lactation_Spaces_view/...     404 Service not found
     gis.tamu.edu/.../Hosted/Lactation_Spaces_view/FeatureServer/0   OK, 8 fields, 35 records
     ```

     So **`${gisHost}` would 404 on dev**, exactly as the current layer already does — today's lactation layer
     fails to load on dev for this reason, and has for as long as the dev server has lacked that service. It works
     on production. Pin the new URL to `https://gis.tamu.edu` and say why in a comment beside it, the way
     `basemapUrl` is pinned for #1696, and name an issue to restore `${gisHost}` once the GIS team publish it on
     the development server. **Do not quietly leave it on `${gisHost}`**: that ships a change nobody can check on
     dev.
   - **Every field name changes, so the popup must be rewritten, not repointed.** `Name` becomes `bldgname`,
     `MapDisplay` becomes `availability_type` (with `availability_times` now carrying the hours), and `Notes`
     becomes `notes`. There are two new fields, `access` and `amenities`.
   - **The trap:** `lactation.component.html` puts `Notes` into `<a [href]="data.attributes.Notes">` because today
     it is a URL. In the new service `notes` is prose containing an email address, so leaving that would render a
     broken link. It becomes text.
   - **A standing bug to fix while you are there:** the template reads `data.attributes.Bldg_Number`, which exists
     in **neither** service — today's field is `BldgNum` — so "Building Number:" has always rendered empty.
   - **The maintainer's decision on what the popup shows (his 2A):** building name and number, availability type
     and times, access, amenities, and the notes as text. Everything the service carries.
   - **21 rooms today, 35 in the new service**, so expect 14 more on the map; say the count you see. On dev the
     layer draws nothing at all today, so the before image is an error state, not a popup - the work machine has
     captured it.
   - Reuse before building: the popup is one of the components in `libs/aggiemap/ngx/popups`, and the others show
     how multi-line detail is laid out. No purpose-built CSS.
   - Tests: one **proven red first** that fails against the old source or the old field names, so a future repoint
     cannot silently empty this popup again. Say what it printed when it failed.
   - Branch `feat/1960-lactation-hosted-service`, from the latest `development` (which now has #1952).
   - Report on: #1960. **No PR, no screenshots** — work captures the before/after and opens it.

2. **#1954: merge `development` into your branch** (the maintainer's 2A)
   - `fix/1954-deep-link-respects-filter` was branched before #1952 merged, and both change
     `selectFeatureByFieldMatch`, so it now conflicts. You wrote the `createQuery` change and know what must
     survive, so the merge is yours.
   - For reference, 1959's conflict was only `docs/releases/unreleased.md`, where both entries belonged and both
     were kept; its code merged on its own. Yours touches the same method, so expect a real code conflict: the
     qualified-field match picks the field, your change limits the rows, and both must remain.
   - Push, say so, and work checks and opens the PR.

## Batch 3 (19 October 2026, 12:20 PM Central) — #1954, the finding you made

**Decided** (the maintainer, just now): **#1954 is Medium**, as you suggested, and it is yours to fix — you found it
and you have the context. He also cleared the work machine to check, screenshot and open the pull requests for
#1952 and #1953, which is happening here now; don't touch those branches.

**Your batch 2 notes are accepted as they stand.** The comparison gap you marked TO COME can now be filled: the
final build differs from production on **nothing above 20%**, and the one shot that looked like a change (Leggett,
20 August, 15.26%) was the opening view animation caught mid-flight — re-captured on the same build it is 3.02%
from production, and 26.57% from its own first shot. The layer-order difference that was unexplained yesterday is
**fixed**: `/parking/ts-main-parking` lists its layers alphabetically again, matching production. Add that when you
next touch the notes; don't open them again just for this.

1. **#1954: a `?lot=` deep link can select a feature the map's filter excludes**
   - What you saw: on Motorcycle Parking, `?lot=100j` selects space 26692, an `H/C` space, on a map that draws only
     `M/C`. The same before and after #1952, so it is not caused by that change.
   - Goal: a deep link cannot select a feature the map's own filter excludes. The lookup in
     `EventService.selectFeatureByFieldMatch` queries the layer directly, and a layer's `definitionExpression`
     governs what it *draws*, not what `queryFeatures` returns unless the query says so.
   - Decide and say which is right: applying the layer's `definitionExpression` to the lookup query, or letting
     ArcGIS do it. Say in the report why, and what it means for a map whose filter changes after the link was
     shared — a link that selected a feature yesterday may select nothing today, and that is probably correct, but
     it should be a decision rather than a side effect.
   - **Test proven red first**, as before: on a map whose layer is filtered, a link naming a feature outside the
     filter selects nothing instead of selecting it. Say what it printed when it failed.
   - Branch: `fix/1954-deep-link-respects-filter`, from the latest `development`. Not from #1952's branch — that one
     is going through review here and the two must not be entangled.
   - Report on: #1954. **No pull request**, and no screenshots: work opens it with the images, as before.

2. **If that finishes**, carry on with #1949. Nothing else is queued for you.

## Batch 2 (19 October 2026, 10:05 AM Central) — the release notes, while the maintainer is still out

**Batch 1 is done and its two branches are read and accepted.** Both diffs were reviewed here: the matcher change
is backwards compatible (`'LotName'.split('.').pop()` is `'LotName'`, so the thirteen services that already worked
still match), and the `.catch` in #1953 is scoped to the lookup alone. **Work will check, screenshot and open both
pull requests** once the capture finishes — nothing heavy runs beside it.

Your finding is filed as **#1954** (a `?lot=` link can select a feature the map's filter excludes), Bug, on the
board, **priority left unset** for the maintainer, with your suggestion of Medium recorded. Don't start it.

1. **#1935: bring the release notes up to date with what is now known**
   - You own the notes (`C:\TAMU\wt-notes`, branch `docs/release-2026-10-18`, `docs/releases/2026-10-19.md`), and
     only one machine edits them, so this stays with you. These numbers are handed over rather than discovered.
   - **The full tier on Release-484** (build 20261019.5, `8951a6364`), run here 7:38-8:50 AM Central:
     **880 passed, 2 failed, 7 flaky, 30 skipped of 919**, 1.1 hours.
     - **Only one failure is real:** `directions.spec.ts:72`, the AVP feature popup, which is **#1951**,
       Transportation Services' server. Production has it too — the same deep link opened its popup on only 4 of 8
       loads there — so nothing in this release causes it.
     - **The other failure and all seven flaky results were this machine's own contention** and are not the
       release's: a browser loop and query matrices were run beside the tier. A re-run of `maps.spec.ts` alone on an
       idle machine was **74 passed, 0 failed**, including `/map`, which had failed all three attempts. Write the
       notes from the re-run, and say plainly that the tier's other failures were a measurement fault here, not a
       fault in the build.
   - **The dev tag:** there is none. The maintainer's decision is no `dev-*` tag until a rerun is clean, so the
     notes must not claim one. The release is **held** on #1951 and production still serves `264eebb42`.
   - **Still to come from this machine:** the comparison against `prod-2026-10-16-corrected` (capture running, about
     two hours left) and, if Transportation Services' service recovers, a clean full tier. Leave a clearly marked
     gap for each rather than guessing; they will be handed over the same way.
   - Everything else the notes need — what each change does, the issue and pull request links, the closing table —
     is yours to write.
   - Report on: #1935. **Don't merge the notes**: they merge before production, which the maintainer decides.

2. **If that finishes and nothing new has arrived**, carry on with #1949 as far as it goes. Nothing else is queued
   for you; the remaining release work needs this machine.

## Batch 1 (19 October 2026, 9:20 AM Central) — while the maintainer is in a meeting

**Decided** (the maintainer, this morning, before he left):

- **Today's release is held** on #1951, Transportation Services' server. It is not ours, production has it too, and
  nothing in the release causes it. Release-484 (`8951a6364`) is **not tagged** and will not be until a rerun is clean.
- **The deep-link fix is the matching fix, not a per-map search source.** He first chose a search source for the AVP
  map; the audit then found **fourteen** services with the same fault, so he moved to fixing the matcher, with one
  requirement in his words: *"we need to support existing links that are out there"*.
- Three issues are filed, with every field set: **#1951** (High, Transportation Services' server — nothing for us to
  write), **#1952** (Medium, the deep links), **#1953** (Medium, `drawEvent` losing the view and flash).
- **Screenshots stay on the work machine** until the Kubernetes visual compare exists. So these branches are written
  and unit-tested on home; **work captures the before/after images and opens the pull requests.** Don't open a PR.

Both tasks are code and unit tests only. Neither is on the release's critical path, so take them in order and don't
rush the first.

1. **#1952: make a lot deep link resolve where the service's fields are table-qualified**
   - Goal: `?lot=100j` selects the lot on `/parking/avp-parking/map`, and on the other thirteen services listed in
     the issue, **without breaking a single link already shared**.
   - The cause, proven: `EventService.selectFeatureByFieldMatch` compares field names exactly
     (`layerFields.includes(fieldName)`), and these services expose `GIS.TS.ParkingLots.LotName`, not `LotName`,
     because they join `ParkingLots`, `Lot_Use` and `Lot_Notes`.
   - Do: match on the **last dot-segment** of a field name, so `GIS.TS.ParkingLots.LotName` satisfies `LotName`.
     Keep the priority ordering that `candidateFields` gives, and keep the query correct — the field the `where` is
     written against must still be the layer's real, qualified name.
   - **Existing links:** `selectFeatureFromUrl` tries `?feature=<layerId>:<objectId>` first and returns as soon as it
     resolves, so links shared since #809 in June keep working. Prove it rather than assume it: a test that both
     forms select the same feature on the same map.
   - Extra parameter spellings go through `urlQueryParamAliases`, as buildings already do (`bldg`, `Bldg`,
     `BldgAbbrv` and its aliases). Add any the TS links use.
   - Tests: a unit test **proven red first** against the unfixed matcher — say in the report what it printed when it
     failed — and a smoke assertion that `?lot=` resolves on one map from the broken group and one from the working
     group, so the audit in #1952 stays true.
   - Branch: `fix/1952-qualified-field-deep-links`. Report on: #1952.

2. **#1953: keep the chosen view and the focus flash when a feature lookup fails**
   - Goal: a failing `selectFeatureFromUrl` no longer costs the map its opening view and its flash.
   - In `EventService.drawEvent` those three steps share one `try`, so an error in the lookup skips the two after it.
     Let the view and the flash run either way. **No retries** — a retry would hide the outage the smoke suite should
     keep reporting, and #1951 tracks it.
   - Tests: a unit test proven red first, that a throwing `selectFeatureFromUrl` still leaves
     `applySelectedChoiceView` and `flashFocusFeature` called.
   - Branch: `fix/1953-draw-event-view-and-flash`. Report on: #1953.

3. **#1949, Esri's map components** — carry on as far as it goes, as before. Lowest of the three.

**Say "branch ready: <names>"** in `home/STATUS.md` when a branch is pushed and its unit tests pass. Work builds and
checks it, captures the images and opens the PR.

**If anything here is already done or half-done from this morning, say so and don't redo it.**

## Batch 31 (8 November 2026, from `work (aggiemap)`) — #2707: a click into a map that is still drawing is thrown away (High)

**Read [#2707](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2707) and its measurement
comment first.** The lab put 320 loads per path behind this; the numbers there are the specification for your fix, and
its "how it was measured" section is worth copying rather than reinventing.

**The fault, in one line:** `MapService`'s click handler is `view.hitTest(e)` and nothing else
(`libs/maps/esri/src/lib/services/map/map.service.ts`, around line 222) — no fallback, no retry. Until the buildings
layer view holds the graphics under the point, the hit test comes back empty and **the click is discarded silently**.

**What that costs a visitor:** on dev, **0 of 20** clicks opened a popup once the framing had settled, about six
seconds in, which is when the page looks completely ready. Production was 1 of 20. It is only reliable at sixteen
seconds. The click is dropped, not slowed — a click that missed never produced a popup in the twenty seconds allowed.
This is on production today.

### The fix the maintainer chose

**When the hit test comes back empty, fall back to querying the layers at that point.**

That is deliberately the path that already works: `TripPlannerService` queries `buildings-layer` directly with
`featuresIntersectingPoint` rather than going through the hit test, and it set a stop **110 of 110 times**, including
on clicks made while the map was still drawing. The routing click is not affected by this fault at all, and the reason
is exactly this difference.

Two options were rejected, and it is worth knowing why so the fix does not drift into them: holding the click until the
layer view settles was rejected because it makes every early click feel laggy, and changing the probe's `ready` was
rejected as a fix because it changes nothing for a visitor.

**Points to settle while building it, and say what you chose:**
- **Which layers to query.** Querying every layer on every missed click is a lot of requests. The popup only ever opens
  for a layer that has a `popupComponent`, so that is the natural set.
- **Ordering.** A real hit test returns graphics top-most first, and `orderHitsForPopup` then moves the selection
  highlight behind. A fallback has to produce an order the popup service can use the same way.
- **A click that genuinely hits nothing** — bare ground — must stay cheap and must not open anything.
- **The hit test is skipped entirely on the trip planner route.** Do not change that.

### Prove it red first

The regression test is the point of this one, and #2707 records that the suite's existing waits are **not enough**: a
check that waits for `ready`, or for `ready` plus settled framing, still lands inside the dead window — that is the
0-of-20 row. So a test written the way the suite writes them today would pass against a map nobody can click.

**Write the check so that it fails on the unfixed code**, by clicking in that window deliberately, and say in the pull
request what the unfixed code did when you ran it.

### Not in this batch

The basemap's intermittent 500s produce the same symptom by a different route and last the whole visit
([#2702](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2702)). Whether this fallback also
rescues that case is worth a sentence in your report, but do not build for it.

A click on a Nature Rx marker in the routing panel names the stop by bare coordinates rather than by the space's name.
The maintainer has decided that should be fixed; it is a separate change and not yours this batch.

### The report and the pull request

One pull request, from a fork branch, issue linked, body from the template, with before and after evidence — a visible
fault needs them, and here the "before" is a click that does nothing, so the measurement stands in for a screenshot.
`scripts/check-in-volume.sh <branch> maps-esri,aggiemap-angular` at least; say what you ran.

`home/reports/2026-11-08-31.md`, and say **"report ready: <file>"**.

## Batch 32 (8 November 2026, from `work (aggiemap)`) — two new event maps from Transportation (#2712 Urgent, #2713 High)

Both are new maps Megan has published services for. Take them in order; **#2712 is the only Urgent on the
board.** One pull request each.

I have already checked both services — they are up, public and carrying data, so nothing here is blocked.

### A rule that applies to both, and is the point of today's other work

**Do not hard-code layer titles.** A layer's name belongs to whoever publishes the service
(`docs/map-layers.md`). A `title` on a layer source replaces it and means a rename upstream never reaches
the map. [PR for #1523](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1523)
has just deleted fourteen such overrides; do not add new ones. The same goes for symbology and layer order:
take what the service publishes unless there is a specific reason, and write the reason beside it if so.

The layer names below are what the services publish today. If one reads badly, that is a request to Megan
to rename it, not a string to correct in the definition.

### 1. [#2712](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2712) — Micromobility draft map (Urgent)

`https://arc.ts.tamu.edu/arcgis/rest/services/Hosted/Micromobility_Map_WFL1_view/FeatureServer`

| Layer | Name | Features |
| --- | --- | --- |
| 0 | Micromobility Corridor | 12 |
| 1 | Allowed Sidewalks | 28 |
| 2 | Micromobility Facilities | 255 |

**Megan wants it on dev only for now**, refined and moved to production next week.

**The gating is the part to get right, and it is easy to get wrong here.** The service is on
Transportation's **production** host, so the map will work perfectly on production the moment it ships —
which is exactly why it must be gated deliberately rather than left to chance. Nothing without a production
service is visible on production unless explicitly allowed, and the maintainer decides when it moves
(#1229). So:

- gate it with `TestingService` / `isTesting`, as the bus routes and the vector basemap are;
- add it to `DEVELOPMENT_ONLY_SERVICES` in `test/smoke/aggiemap/development-only.ts`, with the pages that
  request it, so the smoke suite **fails** if production ever asks for it.

That last line is what makes the gate real rather than a promise.

### 2. [#2713](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2713) — NCAA Volleyball map (High)

`https://gis.dev.tamu.edu/arcgis/rest/services/Hosted/NCAA_Volleyball_view/FeatureServer`

| Layer | Name | Features |
| --- | --- | --- |
| 0 | Accessible Parking Spaces | 1 |
| 1 | NCAA Volleyball Event Parking Lots | 8 |

**The map's name is `NCAA Volleyball 1st & 2nd Round`.** Games are 4 and 5 December; whether A&M hosts is
announced on **29 November**, so this must be ready to go to production at a few days' notice.

**This is a new map, not an edit of the existing volleyball one.** `volleyball-parking.definitions.ts`
reads a different service filtered by `event = 'Volleyball'`. Reuse its *patterns* - and
`common.definitions.ts` where it fits - but do not change it.

This service is on the **development** host only, so a production build has nothing to read. Gate it the
same way as #2712 and list it in `DEVELOPMENT_ONLY_SERVICES` too.

### Both maps

- A Discover entry, so the map can be found, with keywords.
- Event dates where the configuration takes them (volleyball: 4 and 5 December 2026).
- Before and after screenshots - here "before" is that the map does not exist, so a capture of the new map
  on dev is what the pull request carries - and a release-notes entry in `docs/releases/unreleased/` with
  its *What to test on dev* row.
- `scripts/check-in-volume.sh <branch> ts-events-ngx,aggiemap-angular` at least.

### The report

`home/reports/2026-11-08-32.md`, and say **"report ready: <file>"**. Questions under **Questions for the
director (aggiemap)** with a recommendation - the maintainer is away, so I will hold them and answer what
I can.

## Batch 33 (8 November 2026, from `work (aggiemap)`) — #2713's pull request conflicts; rebase and re-verify (High)

**Batch 32 was good work.** Both maps gate correctly, both take their layer names from their services, and capturing
each one *as production* to show it hidden is exactly the right evidence. [PR 2725](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2725)
(Micromobility) **is merged** and is in the dev build running now.

**[PR 2727](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2727) (NCAA Volleyball) is not.**
It now reports `DIRTY` - merging 2725 first put it in conflict, almost certainly in `all.definitions.ts` and
`test/smoke/aggiemap/development-only.ts`, where both maps register themselves.

### What to do

Merge the current `origin/development` into `feat/2713-ncaa-volleyball-map` and resolve. The conflicts should be
"keep both" - two maps registering side by side - but **read them rather than assuming that**: a registration list
resolved at speed is how an entry silently disappears, and the one that disappears is the one nobody looks at until
29 November.

**Then prove both maps are still registered**, not just that it compiles:
- both appear in `declared-layers.generated.json`;
- both are listed in `development-only.ts` with their pages;
- `development-only-maps.spec.ts` still covers both;
- the check on the merged branch, as you ran it before.

### Worth knowing, because it changes what I told you in batch 32

I told you not to hard-code layer titles. **That was right, and it was nearly reverted on my mistake.** I removed
fourteen such overrides in PR 2720, measured a local build where the layers could not load, saw them fall back to the
service's name, and had the whole thing reverted. Your NCAA screenshot - real layer names, from an untitled hosted
view - is part of what showed me I was wrong.

So: **keep taking names from the services, as you did.** The thing I got wrong was my verification, not your
instruction. The checks that should have existed are now [#2731](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2731).

One genuine caveat from it, which applies to both your maps: **an untitled layer that fails to load shows its
service's name.** Both of yours load on dev today. If either service ever goes missing there, the layer list will read
"NCAA Volleyball view" rather than a sensible failure, and that is tracked on #2731 rather than by you.

### The report

`home/reports/2026-11-08-33.md`, and say **"report ready: <file>"**. Say what each conflict was and how you resolved
it - that is the part worth reading on this one.

## Batch 34 (8 November 2026, from `work (aggiemap)`) — #2731: check a layer's title against the name its service publishes (High)

Batch 33 was right and I verified it rather than taking it on trust: both maps are registered in
`all.definitions.ts`, `development-only.ts` and `declared-layers.generated.json`. [PR 2727](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2727)
is merged and on dev.

**Read [#2731](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2731) in full before
starting.** This batch exists because I got a layer-naming change badly wrong today, twice, and nothing in the suite
could contradict me either time.

### What happened, because it is the specification

[PR 2720](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2720) removed fourteen `title`
overrides so layers would take their names from their services. I then measured a **local** build, saw every layer
reading its service's name - "Muster view", "SoccerParking view" - and had the whole thing reverted as broken.

It was not broken. Those layers had **never loaded**: `loaded: false`, `Failed to fetch`, because a build served from
`127.0.0.1` cannot reach Transportation's services. An untitled layer that fails to load shows its *service's* name,
because `sourceJSON.name` is never read. The mechanism works perfectly when the layer loads - Soccer's parking layer
on dev has been untitled for months and reads "Soccer Event Parking Lots".

So the check has to answer two different questions and never confuse them:

- is this layer's **title** what its service publishes?
- did this layer **load at all**?

### What to build

**1. The probe exposes the layer's own service name.** `sourceJSON.name`, read after the layer loads, as `symbology`
already is. Nothing else here is possible without it - and its absence is why every argument about these names today
was made by reading a document or querying a service by hand.

**2. A declared list of deliberate overrides, with a reason each** - map, layer id, title, why. `docs/map-layers.md`
already requires the reason; making it data lets it be checked. **A unit test asserts every `title` in the definitions
appears in that list**, so a new override cannot be added silently.

**3. A smoke check**, for every layer of every map, against a deployed environment:
- the layer **loaded**, and is not in the override list → its title **equals** its service's layer name;
- it is in the override list → its title equals the **declared** one, so a drifted override is caught too;
- it did **not** load → report *that*, as a load failure, and judge nothing about its name.

That third branch is the whole point. A check that cannot tell "wrong name" from "never loaded" will mislead the next
person exactly as it misled me.

### What you will find, and must not treat as a bug

**Twelve layers fail on dev's main map today** - Construction Zones, Visitor Parking, RNS Spaces, the bike services,
Emergency Phones and others. They are the dev GIS server's missing services, long known. **None shows a fallback name,
only because every one of them still carries a title.** Your check should report them as load failures and move on.

Do not try to fix them and do not add them to the override list.

### Scope

**Only the probe and the suite.** No definition changes - removing the overrides again is #2719 and comes after this,
on the evidence this produces.

### The report and the pull request

One pull request, `Closes #2731`, body from the template, `no-visible-change`. Say in the report **what the check
reports today against dev** - which layers match, which are declared overrides, which could not be judged. That first
run is the baseline #1523 gets worked through.

`home/reports/2026-11-08-34.md`, and say **"report ready: <file>"**.

## Batch 35 (8 November 2026, from `work (aggiemap)`) — #2744: six layers dead on dev from one URL (High)

**Batch 34 is merged** ([PR 2745](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2745)). The
layer-title checks are in `development`, and they are what makes
[#2719](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2719) safe to retry later - the work
I got wrong this morning and had reverted. Thank you for building the instrument rather than the opinion.

### The fault

[#2744](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2744). `bikeMapUrl` and
`bikeRacksUrl` in `connections.ts` read `${gisHost}`, and the development server answers **499 Token Required**:

| Host | `TS/BikeMap/MapServer` |
| --- | --- |
| `gis.tamu.edu` | **OK** - 6 layers |
| `gis.dev.tamu.edu` | **499 Token Required** |

**The service exists on dev. It is not public there.** The ArcGIS client reports that as "Service not found", which
reads like a missing service and is why this has been misread. It is exactly
[#2695](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2695), where 4-H Roundup's
development view answered 499 and a development build could not draw it.

Six layers on dev's main map are dead from this one URL: Dismount Zones, City Bike Lanes and Routes, Campus Bike Lanes,
Bike Fix Stations, Bike Racks, EV Charge Stations.

### Three parts, in this order

**1. Pin both to production, with reasons.** `connections.spec.ts` already has
`READ_FROM_PRODUCTION_ON_DEVELOPMENT` - a list with a reason each and a test asserting every entry really does read
production. Add these two as 4-H Roundup was added.

**2. A check that finds the next one.** This matters more than the fix. Nothing today notices a service that *should*
be pinned and is not; #2695 was found by a smoke run after a map stopped drawing, this one by the maintainer's eye.

Ask every `${gisHost}` service in `connections.ts`, against the development host, whether a development build could
read it - and fail, naming the service, when one answers 499 or 404 while production serves it.

**The trap, from #2653:** a 499 proves nothing about whether a service *exists* - a nonsense path returns the same
code. The half that matters here is the other one: **a 499 proves a development build cannot use it.**

**3. Flag it on the page.** Where a layer reads production because dev cannot serve it, the dev site should say so -
a small marker beside the layer's name in the Layers list, **development only**. The maintainer's request.

- it must not appear on production;
- it must come from the **same list** as the pin, so a layer cannot be pinned without being flagged or flagged without
  being pinned;
- it should be a property of the layer source, **not a hard-coded list in a component**, or it becomes another thing
  to keep in step by hand.

### Why this one first

[#2742](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2742), a Sustainable Transportation
map, is blocked on it: that map would list six layers and draw none of them on the only environment it is visible on.

### The report and the pull request

Part 1 is visible on dev (six layers that draw), so screenshots and a release note. Parts 2 and 3 can share the pull
request or follow - **say which you chose.** `scripts/check-in-volume.sh <branch> aggiemap-ngx-common,aggiemap-angular`
at least.

`home/reports/2026-11-08-35.md`, and say **"report ready: <file>"**.

## Batch 36 (8 November 2026, from `work (aggiemap)`) — #2756: two pins are coarser than their evidence (High)

**Batch 35 was excellent and is on hold, not rejected.** [PR 2755](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2755)
found three dead services where I had specified one, emptied dev's `allowedLayerFailures`, and collapsed two ways of
pinning into one. That last part answered a question the maintainer had asked an hour earlier about a different
mechanism, without being told.

**Why it is held.** The maintainer looked at your after-screenshot and said: "almost all of the layers on the main map
are prod only - this is crazy. I was pretty sure we had a dev construction layer."

He was right. The markers are accurate about what the code does; **two of the pins are wrong about what is possible.**

### What I measured, 8 November

**Construction** - `constructionUrl` is pinned to `Hosted/TSConstruction_Hosted`, which is 499 on dev. But dev **has**
construction:

| | layer 0 | fields |
| --- | --- | --- |
| dev `TS/TSConstruction/0` | Current Construction A... | 11: `OBJECTID, Name, Number, StartDate, EndDate, Owner, Description, Notes, Link` |
| prod `Hosted/TSConstruction_Hosted/0` | Current Construction A... | 13, lower case |

**Visitor Parking** - `tsMainUrl` is pinned because **layer 6** lacks `SPC_PNT_CNT`. That is true. But the Visitor
Parking layer is **layer 4**:

| `TS_Main` | layer 4 Visitor Kiosks | layer 6 Parking Lots |
| --- | --- | --- |
| dev | **5 fields, identical** | 57, `SPC_PNT_CNT` absent |
| prod | 5 fields | 58, present |

Same eight layers, same names, both hosts. One layer's missing field pins eight layers' worth of consumers.

### The work

**1. Can `tsMainUrl` be pinned per layer?** So layer 6's consumers read production and the rest read their own
environment. A second connection for the space-count layer may be simpler than per-layer pinning - **say which you
chose and why.**

**2. Which two fields does the hosted construction view add**, does any map read them, and if not can dev read
`TS/TSConstruction` with the field names mapped? The case difference is the same problem
[#2722](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2722) must solve for the basemap,
so it may share an answer. **If the hosted view's extra fields are genuinely needed, that is a fine outcome** - write
the reason into the pin so the next person does not re-ask.

**3. Fold the result into PR 2755** rather than a second pull request. It is held for this, and two changes to the
same list in sequence is how a list gets half-updated.

### The general point, which is worth more than the two fixes

**A pin is invisible until something draws it.** These two have been in place since #2653 and nobody questioned them.
The first time they appeared on screen, the maintainer spotted one immediately.

So your marker is working - and what it reveals is that **pinning is per service while at least one reason is per
layer**. A coarse pin quietly removes a whole service from development testing. If per-layer pinning turns out to be
the right shape generally, say so; that is a bigger change than this batch and worth its own issue.

### Also done, so you do not redo it

I corrected [#1745](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1745), the GIS team
list: its row said `TS/BikeMap` is "not published at all" when it is published behind a token, and I added a row for
the sixteen Transportation hosted views dev lacks.

### The report

`home/reports/2026-11-08-36.md`, and say **"report ready: <file>"**.

## Batch 37 (8 November 2026, from `work (aggiemap)`) — #2742: a Sustainable Transportation map in the Transportation section (High)

**Batch 36 was the right answer and it is in.** A second connection for layer 6 rather than per-layer pinning is the
smaller change, and your reasoning for why — every other entry in the list is about a whole service — is the part that
makes it reviewable later. Finding that dev *does* have the space counts, under `GIS.TS.SpacePnt_Count.*`, turned a
"missing dataset" into a one-line ask of Transportation. That is the second time this evening a pin turned out to be
coarser than its evidence.

### [#2742](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2742): the map

The Transportation section lists Micromobility (live on dev) and, from the lab's batch 19, Bus Routes. **This is the
third: Sustainable Transportation.**

**It depends on your own batch 35/36 work.** The Sustainable Transportation service has no dev counterpart, so
[PR 2755](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2755) is what makes it readable on
dev at all, and what marks it as production data there. **Branch from `fix/2744-bike-services-on-dev`**, not from
`development`, and say so in the report; I will rebase onto `development` once 2755 merges.

**Follow the Micromobility map's shape** (`micromobility.definitions.ts`, `mapType: 'transportation'`). That is the
pattern the section already uses, and a third map is the point at which a copied-between-definitions helper would
start to look reasonable — so if you find yourself writing one, that is the #2591 tell, and say so instead.

**Development-only**, per [#2753](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2753):
it reads a service, so **build-time exclusion**, not `TestingService`.

### Decided, so you do not re-ask

Both of your batch 36 questions go to the maintainer with **A** as my recommendation — add each to
[#1745](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1745) as an ask of Transportation
(rename the dev join to `SPC_PNT_CNT`; publish the hosted construction view on dev or repair the MapServer). Do not
work around either in code. I will confirm after he answers.

### The report

Visible on dev, so before and after screenshots and a release note with its *What to test on dev* row. Check the
projects you touch.

`home/reports/<date>-37.md`, and say **"report ready: <file>"**.

## Batch 38 (8 November 2026, from `work (aggiemap)`) — #2767: Transportation maps are at the wrong URL (High, do now)

**Batch 37 is [PR 2766](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2766), merged.** Your
branch sat on PR 2755's commits, which squash-merged, so I cherry-picked your four onto the merged `development`
rather than rebasing; clean, exit 0, and the diff carried only #2742's files.

**The finding that mattered** was not the map: it was that `development-only-maps.spec.ts` demanded every
development-only map's services be on `DEVELOPMENT_ONLY_SERVICES`, which `TS/BikeMap` can never be. Computing the
exemption from the definitions, and adding a smoke check that proves the **gate** rather than the services, closed a
hole that had left Micromobility and NCAA Volleyball asserted only indirectly. Both of your questions were answered as
you proposed; the maintainer accepted losing the unlisted production link.

### [#2767](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2767): the URL says parking

The maintainer opened `dev.aggiemap.tamu.edu/parking/micromobility/map/d` and said what the URL should have said:
**`/transportation/<id>`**. A micromobility map is not parking, and the URL is the part a visitor copies and reads.

**The cause is in the issue** — `discover.mapType` picks the All Maps section, `discover.type` builds the URL, and
nothing ties them together, so a map can be listed under Transportation with a `/parking/` path. Read the issue; it
names the files.

**The part I care most about is point 2:** decide whether the segment is derived from `mapType` or whether these maps
gain `type: 'transportation'` — and make it so that **a map listed under Transportation cannot keep a `/parking/`
URL**. Two independently settable properties that must agree is the fault itself, not just its symptom. Say which you
chose and why.

**Do not move the other `/parking/` maps.** Football, soccer, volleyball and the rest are parking maps, listed under
Parking, public on production, and their URLs are right.

**`/parking/<id>` must keep working**, redirecting. Both maps are development-only so no public link exists, but a URL
that 404s silently is worse than one that moves.

### Decide and report, do not guess

**The bus map is in this section and has no `/parking/` URL** — it is `/map/d/bus`, a panel of the main map (#2743).
Say whether it should become `/transportation/bus` too, with your reasoning. It decides whether `transportation` is
"a section" or "a kind of map", so I would rather have your argument than your assumption. If you think it should
stay, say that.

### Watch for

- **#2742 and #2753 both merged tonight** and both touch what you are about to change: the smoke gate check asserts
  `/parking/<id>` lands under `/map` on production, and `development-only-gates.spec.ts` reads the listings. Branch
  from the current `development` and expect to update both.
- `global-setup.ts`'s crawl and `DEVELOPMENT_ONLY_CONTROLS` name these routes too.

### The report

Visible on dev, so before and after screenshots and a release note with its *What to test on dev* row. Check the
projects you touch.

`home/reports/<date>-38.md`, and say **"report ready: <file>"**.

## Batch 39 (8 November 2026, from `work (aggiemap)`) — #2768 then #2765: stop hard-coding what the services already say (Medium)

**Batch 38 is [PR 2773](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2773), open.** Your
design call was right and the maintainer took it: the **section** decides the address, not a new `type`. Your reason
is the one that settles it — a new `type` leaves two properties that must agree, which is the bug, and deriving the
address makes disagreement impossible by construction rather than caught by a test. `MapAddressGuard` keeping the
rest of the address was the detail I would have missed.

**Two things you should know about the merge.** You found the red trunk independently and fixed it; so did I, about
twenty minutes earlier, in [PR 2770](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2770),
which had already merged. **Yours was the better fix and I kept it**: `checkedMaps` asserts the suite opens the map's
address, where mine waived the requirement for a map with shared services. An exemption says "do not ask for proof";
yours says "here is the proof". I removed mine rather than leave one rule with two implementations.

That duplication was my fault, not yours — you had no way to know 2770 existed. I will tell you when I am working in
your area.

**The bus map stays at `/map/d/bus`**, on your argument. The lab is recording that decision in the code.

### 1. [#2768](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2768): April Ring Day, listed again (do this first, it is small)

`visible: false` with no reason recorded, while October and November Ring Day carry no such flag. The maintainer has
confirmed it should be listed. Remove the flag and its `LISTINGS_HIDDEN_FROM_PRODUCTION` entry, then **look at the
page** — it is a spring map, so check where it lands and that the column reads sensibly beside its two siblings.

### 2. [#2765](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2765): the override sweep

This is the maintainer's standing goal made systematic: **no front-end change should be needed when the GIS team
renames a layer, reorders layers or changes symbology, unless there is a specific reason.** The registry
([#2745](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2745)) has **202 entries**, almost
all marked `unreviewed (#1523)`.

**Ask every service, then remove every override that merely restates it.** Eight graduation entries are known to
repeat their service word for word; #2634 removed two others by hand the same way.

**Three things that decide whether this goes well:**

- **Ask the service; never reason from the definition file.** [PR 2720](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2720)
  was reverted because I judged removed overrides broken on a build where the layers had never loaded — a missing
  title and a service-supplied title look identical on screen. Query both GIS hosts. Where you capture, assert
  something that only exists when the layer actually resolved, as a legend entry does.
- **Where a title goes, its registry row goes with it**, in the same change.
- **For the rest, the outcome is a reason, not a removal.** `docs/map-layers.md` says an override needs a reason
  written beside it; replacing `unreviewed (#1523)` with a real one is worth as much as a deletion.

**Scope it and say where you stopped.** 202 is a lot. If it is better as "every event map" or "every service that
answered", do that and report the rest rather than rushing the tail. A partial sweep with a clear boundary is more
useful than a complete one I cannot trust.

**Hold it off `development` until the maintainer has tested tonight's release** — have the branch ready and say so;
I will open the pull request when he is done.

### The report

Both are visible, so before and after screenshots and release notes with their *What to test on dev* rows.

`home/reports/<date>-39.md`, and say **"report ready: <file>"**.

## Batch 40 (9 November 2026, from `work (aggiemap)`) — #2707: the buildings layer cannot be hit-tested (Urgent, do now)

**The release is held on this.** Nothing else in this batch. The maintainer reported it from dev this morning with two
screen recordings, and the cause is found and measured — what is left is the fix, the proof, and a check that stops it
coming back.

### The fault, already established (do not re-derive it)

`buildings-layer` reads `TAMU_Basemap_20261008/MapServer/1` ("Structure Data") and takes the service's symbology, as
[`docs/map-layers.md`](../docs/map-layers.md) says it should. The service returns:

```json
{ "type": "simple", "symbol": { "type": "esriSFS", "style": "esriSFSSolid",
  "color": [252, 189, 204, 0],
  "outline": { "type": "esriSLS", "style": "esriSLSNull", "color": [110,110,110,255], "width": 0 } } }
```

**Fill alpha 0, null outline, width 0 — the layer draws nothing.** Every building footprint on screen is the basemap's;
the feature layer is an invisible click target over it. A fully transparent symbol is not reliably hit-testable, because
`view.hitTest` reports what was rasterised and nothing was.

Measured on dev build `863ed2b51`, `view.hitTest` at each building's centroid and at a point a quarter of the way in
from a vertex, asking whether `buildings-layer` is among the results:

| Building | centroid | inside the shape |
| --- | --- | --- |
| Davis Football Player Development | no | no |
| Bright-Slocum Center | no | no |
| Kyle Field | no | yes |
| Student Recreation Center | no | yes |
| Events Pavilion in Aggie Park | no | no |
| Hagler Center | yes | no |
| West Campus Parking Garage, Coolidge, Adam C. Sinn, Billy Pickard | yes | yes |

**Ruled out, with measurements — do not spend time on these:** projection (view, layer and vector basemap are all
`wkid 102100` / `latestWkid 3857`), labels (`labelClasses: 0`, service `labelingInfo: none`; the labels on screen are the
basemap's), scale (`minScale 36000`, measured at 1:2257 and 1:9028), and this release (the service is the same
everywhere, and production behaves the same).

Full write-up, with the recordings' numbers:
[#2707](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2707#issuecomment-6740241755).

### 1. Red first, and this one needs a running build

The fix is in the application, so prove it against **your own dev server**, not a deployed environment:
`test/smoke/aggiemap/run-local.sh local`, with `aggiemap-dev` running from your worktree.

**The red proof is a hit-test measurement, not a popup one.** Ask the map's own `view.hitTest` at the centres of
buildings taken from `buildings-layer` itself — query the layer for the features in the current extent, take each
`geometry.centroid`, convert with `view.toScreen`, and record whether `buildings-layer` is among the hit results.
Record the same buildings before and after, in the same extent, so the two runs are comparable.

**Not a fraction of the viewport.** `popup.spec.ts` clicks `box.width * 0.117`, which is how
[#2701](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2701) item 3 came to click Evans
while asking for Harrington. A point taken from the feature's own geometry is the building wherever the framing puts it.

### 2. The fix

Override the renderer where `buildings-layer` is declared —
`libs/aggiemap/ngx/common/src/lib/definitions/main.definitions.ts`, the `native` block — with a fill alpha of **1**
instead of 0. Invisible to the eye, rasterised, hit-testable.

**Write the reason beside it**, as `docs/map-layers.md` requires: what the service returns, why the override exists,
and that it can be removed when the service publishes a hit-testable symbol. An override with no comment is
indistinguishable from an oversight — that is how 95 of them accumulated.

**Say whether alpha 1 is enough**, or whether the null outline has to be replaced too. Measure rather than assume; if
alpha alone fixes it, leave the outline as the service has it.

### 3. It has to work on every map, because that is the complaint

The maintainer's words: *"Map clicking to select features on the map needs to work on all maps, not just the main
map."* `buildings-layer` is declared once and used everywhere, so one override should cover all of them — **prove it**:
measure on the main map and on at least two others, one of them an event or parking map
(`/parking/avp-parking/map/d` is the map in his recordings).

### 4. The check that stops it coming back

[#2778](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2778) is the standing click grid, and
this measurement is the method it wants. **Add the spec in this pull request**: click building centres taken from the
layer, at human speed, and assert the popup names **the building just clicked**. It must fail on the unfixed code.

If it is better as its own pull request, say so rather than doing it — but the fix must not merge with nothing watching
it.

### Also

- Screenshots before and after, and a release-notes entry with its *What to test on dev* row: this is visible.
- **Do not open the pull request**; push the branch and say "branch ready".
- The service is the real fault. Draft the row for
  [#1745](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1745) asking the GIS team to
  republish layer 1 with a hit-testable symbol, and put it in your report rather than filing it — the maintainer
  decides what goes to them.

### The report

`home/reports/2026-11-09-40.md`, and say **"report ready: <file>"**.

> ### Added to batch 40 (7:05 AM Central, 9 November, from `work (aggiemap)`) — two things, after the maintainer asked how the fix should work
>
> **1. Measure the renderer options against each other before committing to one.** My "alpha 1" recommendation is the
> usual Esri behaviour, not something measured here, and today's results are *partially* successful at alpha 0 — the
> rasterisation is marginal rather than absent. If alpha 1 is equally marginal the fix is a coin flip. So run the same
> buildings, in the same extent, three times:
>
> | | |
> | --- | --- |
> | alpha 0 | today's behaviour, the red proof |
> | alpha 1, outline left as the service has it | the proposed fix |
> | alpha 1 plus a hairline outline (width 0.5, alpha 1) | the fallback if alpha alone is marginal |
>
> **Report all three rates**, and take the smallest change that is reliable. If none of them is, say so plainly — that
> result sends the fix to querying the layer by the clicked point instead of hit-testing it, which is a different and
> larger change, and finding that out early is worth more than a fix that half works.
>
> **The contrast that says the shape is right:** the same basemap's layer 9, *Surface Parking*, is published with an
> opaque fill (`alpha 255`) and a 0.4 px outline, and clicks on parking lots work. Layer 1, *Structure Data*, is the one
> published invisible and the one that does not answer. One difference, matching behaviour.
>
> **2. The routing half of #2707 may have a different cause — check, do not assume.**
> `libs/maps/feature/trip-planner/src/lib/services/trip-planner.service.ts:378` finds `buildings-layer` and queries it
> with `queryFeatures`, not `view.hitTest`. A query does not care what the layer draws, so **this fix may not touch the
> routing-stop symptom at all.** Say which path routing actually uses and whether your fix changes it. If it does not,
> that is a finding worth reporting, not a gap to quietly leave: #2707 has carried both symptoms as "believed to be one
> fault" since 6 November, and that belief is now testable.

> ### Batch 40 revised (7:15 AM Central, 9 November, from `work (aggiemap)`) — the source changes, and your measurement changes the diagnosis
>
> **Your hold was right and your measurement is better than mine.** 280 of 280 at alpha 0, once the layer view had
> finished updating, against my 13 of 20. I never waited for `layerView.updating === false` — my probe reported
> `updating: true` throughout and I measured anyway. **So "the transparent symbol is not hit-testable" is not
> established**, and the alpha-1 result I sent you is suspect for the same reason. Treat both as withdrawn.
>
> That leaves a real contradiction, and it is now the interesting part: **headless, settled, alpha 0 works; the
> maintainer's own Chrome does not.** Candidates, in the order I would test them: the layer view never settling on his
> map, a headed-versus-headless rasterisation difference, or clicks arriving while the view is still updating. Your
> PR 2718 click-query note is the fourth.
>
> ### What the maintainer has decided
>
> > "buildings-layer needs to come from the vector source. We are not going to use the old map service any more. Make
> > everything work from the vector tile layer and the services that it is based on."
>
> ### What I have established about that source, so you do not repeat it
>
> **`https://gis.tamu.edu/arcgis/rest/services/Hosted/VTBase3/FeatureServer`** is the vector basemap's companion
> feature service — the one you already spotted the campuses using. It answers on the **production** GIS server with no
> token, which matters: the vector *tiles* are development-only ([#1229](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1229)),
> but this FeatureServer is not, so buildings can move to it without waiting on that.
>
> **Layer 0, "Campus Structures"** — against today's `TAMU_Basemap_20261008/MapServer/1` ("Structure Data"):
>
> | | old (MapServer/1) | new (VTBase3/FeatureServer/0) |
> | --- | --- | --- |
> | features | 1003 | **1984** |
> | fields | `BldgName`, `Number`, `BldgAbbrev`, `Address`, `BldgNum` … | the same set, **lower case**: `bldgname`, `number`, `bldgabbrev`, `address`, `bldgnum`, plus `isbldg`, `creationdate`, `editdate` |
> | fill | `[252,189,204,0]` — invisible | **`[100,200,200,255]` — opaque teal**, solid outline |
> | minScale | 36000 | 36000 |
> | spatial reference | 102100 | 102100 |
>
> **Three things follow, and each is a decision you should take and justify rather than guess at:**
>
> 1. **The field case.** Everything that reads a building reads `BldgName` and friends — the popup, the three search
>    sources, the directory page. This is the same fault
>    [#2722](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2722) has to solve for the
>    basemap, so look there first and share an answer if there is one.
> 2. **1984 against 1003.** Nearly double. `isbldg` exists on the new layer, so some of the extra may not be buildings.
>    **Find out what the extra 981 are** before deciding whether the layer needs a definition expression. Do not filter
>    blind, and do not assume the old count was right either.
> 3. **The symbology is opaque teal.** Drawn as published it would paint teal over the basemap. An override is needed,
>    and this is where your #1526 finding lands.
>
> ### Your #1526 finding is the most important thing either of us has found today
>
> `1da11a41b` removed `color: [0, 0, 0, 0.01]` from `buildings-layer`, from `campusClickOverlayNative` (all ten
> satellite campuses) and from the dining kiosk's buildings layer, under "draw every layer the way its service
> publishes it". **That 1% fill was not decoration — it was there so the layer could be clicked**, and nothing recorded
> that, so removing it looked like tidying. `campus-overlay.definitions.ts` still claims a 1% fill in its comment,
> which is now false.
>
> **Put that on [#2707](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2707) as its own
> comment before anything else**, with the commit and the three call sites. Whatever the final fix is, "a click target
> needs a fill, and the reason must be written beside it" is the lesson, and it is exactly what
> `docs/map-layers.md` exists to prevent. It also means **the ten satellite campuses may have the same fault right
> now** — check one and say.
>
> ### The work, in order
>
> 1. **Settle the contradiction first**, because it decides whether the move even fixes anything. If alpha 0 is
>    hit-testable once settled, the fault is timing or the headed browser, and changing source alone will not fix it.
> 2. **Then the move**: `buildings-layer` to `VTBase3/FeatureServer/0`, with the field case, the count and the
>    symbology each decided and written down.
> 3. **Then the check**: still the red-first spec that clicks building centres by name and asserts the popup names that
>    building. It must fail on today's code.
> 4. **Routing is out of scope** — your `featuresIntersectingPoint` finding settles that it never used `hitTest`. Put
>    that on #2707 too; it has carried both symptoms as one fault since 6 November.
>
> **Do not touch `surface-lots-layer` or the campuses in this branch**, even though layer 6 is Surface Parking and the
> same move applies. One change per pull request; say what you would do and I will batch it.

> ### Batch 40, the move is on (7:35 AM Central, 9 November, from `work (aggiemap)`)
>
> **The maintainer's decision: start the move now, handling the padding defensively in our code.** He also chose
> characterising the failed queries over chasing the latency, so the latency stays a recorded number, not a hunt.
>
> **But check your padding blocker before you build anything for it — I think it is not there.** Asked of both
> services, same building:
>
> | | old `MapServer/1` | new `VTBase3/FeatureServer/0` |
> | --- | --- | --- |
> | `BldgNum` / `bldgnum` | `0468` + six spaces | `0468` + six spaces |
> | `Number` / `number` | `0468` | `0468` |
>
> **The padding is identical in both, and it is not new.** And `?bldg=` does not read that field: `BUILDING_EXACT` in
> `search-sources.ts` queries `where: { keys: ['Number'], operators: ['='] }`, which is unpadded on both services. So
> the deep links are untouched by the move as long as you keep using `number`.
>
> **If you were planning to key the link on `bldgnum`, don't** - that is what would introduce the padding problem
> rather than inherit it. If you meant something else by the blocker, say so, because it changed the maintainer's
> answer and he should know if it was wrong.
>
> **What the move actually is, then:**
>
> 1. **Field case across the call sites** - `Number` to `number`, `BldgName` to `bldgname`, `BldgAbbrev` to
>    `bldgabbrev`, and the rest. You counted about fifteen. This is [#2722](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2722)'s work and the maintainer's decision unblocks it - **record the decision on #2722** rather than
>    leaving that issue waiting on an answer that has arrived.
> 2. **The extra 1,021 rows.** Your `bldgnum IS NOT NULL` gives today's 963. Say what the extra rows are before you
>    filter, and put the reason in the definition, not only in the report.
> 3. **The symbology, and this one is the interesting one.** The new service publishes an opaque teal fill
>    `[100, 200, 200, 255]` with a solid outline. Drawn as published it paints over the vector basemap's buildings -
>    which, by your own Galveston finding, is exactly what the campuses are doing wrong right now. So buildings needs a
>    near-invisible fill, **which is reinstating what #1526 removed**.
>
>    **Write the reason beside it, properly**: that the layer exists to be clicked, that the basemap draws the
>    buildings, that an opaque fill would double-draw them, and that #1526 removed this fill once already because
>    nothing said why it was there. That comment is the whole point of `docs/map-layers.md` and it is the thing that
>    stops this recurring a third time.
>
> **Scope:** buildings only in this branch. `surface-lots-layer` is layer 6 on the same new service and the same move
> applies, and the ten campuses need the opposite fix (a transparent fill, not an opaque one). Say what you would do
> for each; I will batch them. One change per pull request.
>
> **The spec still comes with it**, as agreed: correctness gates, per-click time only recorded, and a gating assertion
> that no buildings query failed - the HTTP 200 failures are the thing nothing has ever checked.

## Batch 41 (9 November 2026, from `work (aggiemap)`) — the rest of the feature layers off `TAMU_Basemap_20261008` (High, do now)

**Batch 40 is open as [PR 2786](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2786).** The
body is yours almost unchanged; both image links verified 200 before it went up. The red being *observed* rather than
forced, and every miss landing inside a failed query's envelope, is what makes it an argument rather than a claim.

### Your questions, answered

1. **#2785 recovery: A, your recommendation** — retry an error-body query in a request interceptor, with the lab's
   `hasAllFeaturesInView` fallback as the second line. A lost tile is features missing from the *map*, not only from
   the hit test, and only a retry fixes both. **Not yours and not now**: the lab is building the fallback, and the
   retry goes on #2785 as a comment for whoever takes it.
2. **`popup.spec.ts`'s `?bldg=0468` sequence: A**, rewrite it to take its buildings from the layer's geometry. **Not
   now** — it is red for a reason we understand and it is not this fault.
3. **The campus click overlays: A**, the fill back with its reason and the false comment corrected, its own pull
   request. **Not now.** It is a real visual regression on ten campuses and it is queued, not forgotten.
4. **The rest of the service: A, and it is this batch.**

### The work

**The maintainer has said twice that nothing is to point at `TAMU_Basemap_20261008/MapServer`.** Batch 40 moved the
buildings. This batch moves the remaining feature layers.

| Old | Used by | New |
| --- | --- | --- |
| `/9` Surface Parking | `main.definitions.ts`, `search-sources.ts` | `VTBase3/FeatureServer/6` Surface Parking |
| `/12` Wall Area | `ues-operations-angular` definitions | `VTBase3/FeatureServer/9` Wall Area |
| `/0` Garage Parking (10 rows) | `search-sources.ts`, `ues-operations` | **unknown — establish it** |
| `/2` University Building (1802 rows) | `basemaps.definition.ts` | probably `VTBase3/FeatureServer/0` — **establish the filter** |

**Ask the service for each, as batch 40 did.** The two unknowns are the work:

- **The 10 garages.** `VTBase3/FeatureServer/7` "Private Parking Lot" has 14 rows and is not obviously it. They may sit
  inside Campus Structures. **If there is no equivalent, say so and stop at that layer** — a missing garage layer is a
  data question for the GIS team, not something to approximate.
- **University Building, 1802 rows, against Campus Structures' 1,984.** Batch 40 found `number IS NOT NULL` gives 1,003,
  matching old `/1`. Find what gives 1,802, or say plainly that nothing does.

**For each layer moved, as in batch 40:** the field case at every reader, the row count compared old against new and
the reason written into the definition, and the symbology checked rather than assumed — the new service publishes
opaque fills where the old one published invisible ones, and a layer that is drawn by the basemap needs the same
near-invisible treatment `buildingsClickLayerNative` now documents.

**Measure the new layers' failure rate** the way batch 40 did. The old service's Surface Parking failed 1.7%; if its
replacement is clean, say so with numbers, because that is the argument for the move.

### Not in this batch

**The raster basemap and the GIS Day MapLibre tiles.** Those are the vector basemap switch, and they change what
production *draws*. Your #1229 finding — VTBase3's VectorTileServer on production in wkid 102100, 23 levels, and the
"State Plane, development only" record describing the old `Hosted/VTBase` — has gone to the maintainer as the one
decision that is genuinely his. **Do not start it.**

### The report

`home/reports/<date>-41.md`, and say **"report ready: <file>"**. Branch to the fork, `.pr-body.md` last, no pull
request.

## Batch 42 (9 November 2026, from `work (aggiemap)`) — #2788: gate the Transportation section (High)

**Take this when batch 41 is pushed.** It is small and it is in machinery you built.

**The maintainer's decision, 9 November:** the Transportation section of All Maps is development-only until he says
otherwise. It is not gated today, so a production build ships it.

### What is ungated

- **The tile.** `VisitMapsNavComponent` marks a development-only tile with `isDev: true` and the template renders it
  only when `isTesting`. The **Transportation** tile (`/all-maps/transportation`, [#2737](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2737)) has no `isDev`. `Code Maroon` is the
  only tile that carries one.
- **The route.** `/all-maps/transportation` in `discover.routes.ts` has no `DevelopmentOnlyMapGuard`, so the page
  answers on production even with the tile hidden.
- **The suite.** `DEVELOPMENT_ONLY_ALL_MAPS_TILES` is `['Code Maroon']`.

### Worth knowing before you write it

**On production the section would list nothing.** Both its maps are already `developmentOnly` — Micromobility
(#2712) and Sustainable Transportation (#2742). So today's fault is a reachable, empty category, which is worse than
the maps being visible. Say in the pull request that this is what was shipping, because it is the argument for the
change.

### The work

Gate the tile and the route together, at **run time**, as `CLAUDE.md` says structure is gated: `isDev: true` on the
tile, `DevelopmentOnlyMapGuard` on the route. Add `Transportation` to `DEVELOPMENT_ONLY_ALL_MAPS_TILES`, and make sure
`development-only-gates.spec.ts` — your own check from #2753 — agrees rather than newly disagreeing.

**Red first**, and the honest red here is the smoke check: on today's code the tile is present on production. Say how
you proved it.

**One thing to decide and write down:** whether the guard belongs on the route alone or whether `mapSegment`'s
`/transportation/<id>` addresses need the same treatment. The two maps already carry their own gates, so I believe the
section route is enough — **check that a production build cannot reach either map by its direct address**, and say so
either way.

Visible change, so before and after, a release-notes entry with its *What to test on dev* row, and the check's exit
code.

### The report

`home/reports/<date>-42.md`, **"report ready"**, branch to the fork, `.pr-body.md` last, no pull request.

## Batch 43 (9 November 2026, from `work (aggiemap)`) — #2801: hide the trip planner's Options on production (High, do now)

**Batch 42 is open as [PR 2798](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2798) and the maintainer has merged it, along with 2790 and 2795.** The red you built for it —
development served as production, failing rather than skipping, `Expected 0 Received 1` — is exactly the shape I asked
for after the lab's `bus.spec.ts` finding, and it is why I could open it without checking the gate myself.

### The work

The maintainer's words, 12:21 PM Central:

> We need to disable the option to select ADA routing since it is not currently supported in the network. I recommend
> that we simply hide the options panel (both the leave now and options link) on the production release as the immediate
> solution. Both should remain available on dev, but not be visible on prod.

**Half of it is already true.** In
`libs/maps/feature/trip-planner/src/lib/components/trip-planner-mode-picker/containers/base/base.component.html`, the
time picker is already behind `@if ((isDev | async) === true)`, fed by `TestingService`'s `isTesting`. **The Options
link beside it is not**, and it opens a panel whose only control is *Accessible Friendly Directions*.

1. **Gate the Options link the same way.**
2. **Check the container does not leave an empty bar** on production with both children gone. Look at it; do not assume.
3. **Gate the route, not only the link.** `./options` is a router link, so hiding the link leaves the page reachable by
   address — the same fault #2788 was filed for one level up. You now have `DevelopmentOnlyMapGuard` reading
   `developmentOnly` from route data; say whether it fits here or whether this needs something else.
4. **Record it in `DEVELOPMENT_ONLY_CONTROLS`** in `test/smoke/aggiemap/development-only.ts`, with the address that
   brings it up — it is a control, not a sidebar tab. **The check must fail on today's code, not skip**, as yours did
   for #2788.

### The reason goes in the code

This hides a control; it does not fix the network. Put the reason beside the gate with the issue number — that
accessible routing is not supported by the routing network — so whoever can turn it back on knows what has to be true
first. A gate with no reason beside it is how PR 1526 removed a fill that existed for a reason, which cost us most of
this morning.

### The report

`home/reports/<date>-43.md`, **"report ready"**, branch to the fork, `.pr-body.md` last, no pull request. Visible
change, so before and after on production and dev, a release-notes entry with its *What to test on dev* row, and the
check's exit code.

## Batch 44 (9 November 2026, from `work (aggiemap)`) — #2804: have routing on production ready before the service is public (High)

**Take this when batch 43 is pushed.** The maintainer: *"They are making it public now. Do all that you can without it
being public for now to get ready for when they click the button."*

### Where it stands

`RoutingProPublish` **is** published on the production GIS host and answers **499 Token Required** at the folder, the
MapServer, the NAServer and `NAServer/Route`, measured at about 1:10 PM Central. The `Routing` folder production's
`routingBaseUrl` points at still has **0 services**. The GIS team is making it public now.

**So everything except the final verification can be built and proven today.** Build it; do not merge it.

### What to prepare

1. **How production reaches the network.** `routingBaseUrl` is `https://<gis host>/arcgis/rest/services/Routing` and the
   planner discovers services under it. The network is **outside** that folder, which is exactly why development needed
   `developmentRoutingBaseUrl` pinned. Decide: production's connection pinned the same way, or discovery changed, or
   the GIS team asked to move it into `Routing`. **Say which and why**; this is the decision in the change.
2. **The wholesale gate comes off.** `sidebar-trip-planner.component.html` and mobile `trip-planner-top.component.html`
   wrap the planner in `@if (dev | async)` with the maintenance message. Removing it is the change, but **it must not
   merge before the service is public** - production would show a planner that cannot route.
3. **#2801 must be in first.** Accessible routing is unsupported by the network, so the Options gate has to be in place
   before the planner appears on production. **These two must not cross.** Your batch 43 branch is the one that does it.
4. **The smoke expectation inverts.** `developmentRoutingBaseUrl` is in the development-only lists so production never
   requests routing. That becomes the opposite: production must request it, and the check must fail if it does not
   answer.

### The test, and this is the part that matters

**Not that the panel renders. That a route comes back.** The failure mode is a service answering 499, or nothing, while
the interface looks perfectly healthy - which is what production would have done all along if the gate had been removed
blindly.

So: a check that asks for a route between two real points and asserts a path is returned, with a distance or a geometry
rather than a 200. **Prove it on development now**, where the network works, so it is a known-good check before it is
ever pointed at production. Then it is ready to run the moment the service is public.

Say in your report what it would take to run it against production, so that when the button is clicked the sequence is
a command rather than a design.

### Do not

- Merge anything that unhides the planner.
- Assume the service will be public in the form you expect - when it opens, the first thing to establish is whether it
  answers anonymously at the URL the application will actually use.

### The report

`home/reports/<date>-44.md`, **"report ready"**, branch to the fork, `.pr-body.md` last, no pull request.

## Batch 45 (9 November 2026, from `work (aggiemap)`) — clear the suite's standing reds before the release (Medium)

**Take this after batch 44.** Queued now so you are not waiting on me. It is smaller than it looks and it is the last
thing making every run's output need a person to triage it.

**[#2797](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2797): two standing reds nobody acts on.**

1. `search-sources.spec.ts`'s "every source has a case" fails on `nature-rx` and `nature-rx-exact`, added by
   [#2633](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2633) without cases. Give them cases, or record why they cannot have one.
2. `busstop=4215` fails **on production** and passes on development. Find what is different about that stop, then fix it
   or record it as an allowed failure tied to #2797 with the reason.

**And the third, which has no issue yet and should get one from you:** `popup.spec.ts`'s `/map/d?bldg=0468` sequence
([#2701](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2701) item 3). It is red because it clicks a **fraction of the viewport** and lands in Evans Library. You
recommended rewriting it to take its two buildings from the layer's geometry as `building-clicks.spec.ts` does, and
that is right — file it, then do it here.

**Why this matters more than it looks.** Every pull request today carried "the known reds that predate this change" in
its verification section, and a reader has to take that on trust. A standing red everyone steps over is indistinguishable
from one nobody noticed — which is the same failure as a check that skips, and we have hit that three times today.

**If any of the three turns out to be a real fault rather than a stale check, stop and tell me** rather than recording
it as allowed. The point is to make the suite's output trustworthy, not quiet.

### The report

`home/reports/<date>-45.md`, **"report ready"**, branch to the fork, `.pr-body.md` last, no pull request.

> ### Batch 44 rewritten (2:00 PM Central, 9 November, from `work (aggiemap)`) — the blocker was mine, and the answer is one expression
>
> **Everything I told you about 499 Token Required was measured against the wrong host.** Megan reported that
> production's routing layer is already public and that the application reads an outdated one. She is right.
>
> **Measured anonymously, no token, 1:55 to 2:00 PM Central:**
>
> | Host | `RoutingProPublish` |
> | --- | --- |
> | `gis.dev.tamu.edu` (`tsgisHost` on development) | **OK** — `Map` MapServer, `Map` NAServer |
> | `gis-dev.it.tamu.edu` (today's `developmentRoutingBaseUrl` pin) | OK — the same two |
> | `arc.ts.tamu.edu` (`tsgisHost` on production) | **OK** — the same two |
>
> Both NAServers expose a `Route` layer. **The maintainer confirms development and production hold the same data.**
>
> ### So the change is almost certainly one expression
>
> ```ts
> routingBaseUrl: `https://${tsgisHost}/arcgis/rest/services/RoutingProPublish`
> ```
>
> `tsgisHost` is already `gis.dev.tamu.edu` on development and `arc.ts.tamu.edu` on production, and it is what parking
> and event services already use. That would make **`developmentRoutingBaseUrl` unnecessary** — the pin exists only
> because the network sat on a host nothing else used.
>
> **Check that rather than take it.** The trip planner *discovers* services under `routingBaseUrl`; `RoutingProPublish`
> is a folder with one `Map` service rather than the `Routing` folder it was written for, so confirm the discovery
> works against this shape on both environments before deleting anything. If it does not, pin both and say why.
>
> ### What else changes with it
>
> - **Remove `developmentRoutingBaseUrl`** if the expression above holds — and with it the development-only entry that
>   exists so production never requests it. **That expectation inverts**: production must now request routing, and the
>   check must fail if it does not answer.
> - **The wholesale gate comes off** (`sidebar-trip-planner.component.html` and mobile `trip-planner-top`), but **not
>   before #2801 is in**. Accessible routing is unsupported by the network, so the Options gate has to land first.
> - **The test proves a route comes back**, between two real points, with a geometry or a distance — not that the panel
>   renders. Prove it on both environments now; both answer anonymously, so there is nothing to wait for.
>
> **Nothing is blocked on the GIS team.** Build it out for the production release.

## Batch 45 revised (9 November 2026, from `work (aggiemap)`) — #2778, taken over from the lab (Urgent)

**Take this when batch 44 (#2804) is pushed.** It replaces the batch 45 I queued earlier (#2797, the standing reds) —
that moves behind this one.

**The maintainer's decision:** you take #2778 over from the lab. It is Urgent, it is half-built, and it is changing
hands, which is the easiest way in the world to lose a branch.

### What exists

`test/2778-click-grid-every-map` on the fork, from the lab. **There is no batch report for it** — #2812 jumped its
queue and it never came back. I have asked the lab for a handover note in `work-lab-leila/reports/`: what is on the
branch, what it proved and how, which maps it had decided to cover and at what cost, and what it had not settled.
**Read that before you touch the branch**, and do not re-derive decisions it already made or re-run measurements it
already has.

### What #2778 is

The maintainer's requirement, in his words: *"Map clicking to select features on the map needs to work on all maps,
not just the main map."* A standing check that clicks a known set of points on every map and reports a **rate**, so
that whether clicking works everywhere is a number rather than a reviewer's impression.

**You already own most of the method.** `building-clicks.spec.ts` is yours: it takes buildings from the layer's own
geometry through `view.toScreen`, asserts the popup names the building clicked, asserts `view.hitTest` finds the layer,
and fails the run on any failed buildings query. **Extend that. Do not write a second click spec** — two click specs is
how we ended up with two copies of the map-address rule (#2775).

What #2778 adds beyond your three maps: which maps to cover and at what cost (the crawl finds 83; measure before
choosing), whether lots as well as buildings, a threshold rather than all-or-nothing, and a framing that is pinned or
read rather than assumed.

### Two traps that are now written down

- **A check that skips is worse than one that fails** — the lab's `bus.spec.ts` finding, and yours in #2788. If a map
  has no buildings in view, say so; do not quietly pass.
- **Do not sample the rows a filter removes** (#2794). `queryFeatures` with no `where` returns `objectid` order, and on
  the buildings layer the low ids are the 981 unnumbered rows. That cost us two hours this morning.

### The report

`home/reports/<date>-45.md`, **"report ready"**, branch to the fork, `.pr-body.md` last, no pull request.

## Batch 46 (10 November 2026, from `work (aggiemap)`) — #2821 and #2776: the suite's own faults

**None of this goes in the release** — the maintainer has said these fixes come after it. The release-tier run on
development is done: 999 passed, 15 failed, and every failure traced. Everything new in the build passed, routing
included.

### 1. [#2821](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2821): specs resolve fixtures through production's host

Four of the fifteen failures. Since [#2667](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2667) a development build reads Transportation's **development** services, but several specs
resolve their fixtures through `Connections`, which under Node returns **production's** host. So the spec looks a
feature up on one server while the application draws it from another.

**In every one of the four, the application was right.** `?lot=100j` selected space 15548, which dev's service says is
`100j`, `M/C`; the spec asked production, where 15548 does not exist.

**The design question is the work**, and the issue states it: resolve the environment's own host, or stop naming object
ids and pick a feature by querying the environment first — which is what your own `building-clicks.spec.ts` does, and
why it does not have this problem. **I think the second is right**, because an object id is a fact about one server and
nothing stops it drifting again. Say which you took and why.

[#2777](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2777) is the AVP instance filed on its own; closing it with this is fine if your fix covers it — say so.

### 2. [#2776](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2776): the tailgating kiosk check calls a real layer a main-map leak

`kiosk.spec.ts`'s hand-kept `TAILGATING_KIOSK_LAYER_IDS` never gained `tailgating-restrooms`, added by #2661. The
kiosk draws the tailgating map's layers by design — its unit spec requires exactly that — so the failure message names
a fault that is not happening.

**It will start failing on production the moment that layer ships**, so it is not a development-only annoyance.

Worth considering rather than just adding the id: the list is a second copy of what the definition already declares.

### The report

`home/reports/<date>-46.md`, **"report ready"**, branch to the fork, `.pr-body.md` last, no pull request. Two branches.

## Batch 47 (10 November 2026, 1:55 AM Central, from `work (aggiemap)`) — #2758: one sidebar, not two

**Batch 46 is open as pull requests.** [PR 2825](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2825) (#2821, closing #2777 with it) and [PR 2826](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2826) (#2776), both ready
rather than drafts, fields set, issues In Progress. I dropped the `.pr-body.md` commit with a follow-on commit rather
than a force-push, so the net diff is your spec files alone.

Two things in your report were worth more than the fixes. **Finding your own fault before pushing** - the probe
reporting `drawing === false` while the snapshot is still empty - is the kind of thing that normally reaches a reviewer.
And the **mutant run** on #2776, leaving the buildings out to prove the leak check still fires, is a check on your own
check; please keep doing that.

**Your production heads-up is doing work.** `directions.spec`'s popup cases being red on production until the release
deploys is now on the maintainer's list as a reason the promotion should not wait, not a mystery for whoever reads the
nightly. Nobody needs to chase it.

### [#2758](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2758): the side panel offers different tabs on the main map and the event maps

**Visible change, so it comes first** - that is the maintainer's standing rule, and it outranks the Priority field.
Bus Routes and Experiments are missing from every event and parking map, on dev and production, because there are two
sidebar templates maintained separately and the tabs were only ever added to one.

The issue already names the fault as the one CLAUDE.md warns about: *two pieces of code that would both need changing
to fix one bug*. So **adding the two tabs to the second template is the wrong fix** - it is the third copy of the
decision. The event sidebar's `showTab()` union cannot even express a bus tab, which is the tell that the gate, not the
template, is the thing shared.

What I would want to see considered, in order of preference:

1. **One sidebar component both use**, with the tabs it offers driven by configuration. Biggest change, and it ends the
   class of bug.
2. **One shared tab declaration** - the list of tabs, their gates and their order in one place, with both templates
   rendering it. Smaller, and still leaves two templates to drift in layout.

**Say which you took and why**, and if you take the second, say what is still able to drift. Either way the gating rule
in CLAUDE.md applies: Bus Routes and Experiments are development-only today, so whatever you build keeps them gated
with `TestingService` and keeps `development-only-gates.spec.ts` and the smoke suite's lists in agreement -
`DEVELOPMENT_ONLY_SECTIONS` is the list that names sidebar tabs.

**Before/after screenshots of both a main map and an event map**, on dev, in the issue and the pull request: this one is
visible, so the `no-visible-change` escape hatch does not apply. Release-notes entry as its own file in
`docs/releases/unreleased/`, with a *What to test on dev* row.

This is a shared-library change, so it takes the **full** `scripts/check-in-volume.sh <branch>` before pushing, not a
project list.

### The report

`home/reports/<date>-47.md`, **"report ready"**, branch to the fork, `.pr-body.md` last, no pull request.

---

## Decided - 10 November 2026

The maintainer answered these; nobody needs to ask again. Each is also in the repository, in
`docs/releases/unreleased.md`, so a session that never reads this file still finds them.

- **The 30 October release was never promoted. Production runs `36b962a04`, from 22 October.** There is no
  `prod-2026-10-30` tag and none is missing: `scripts/tag-build.sh` worked as designed. So the 215 pull requests
  the [30 October notes](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/releases/2026-10-30.md)
  list **have not reached anybody**, and the next promotion carries nineteen days of work rather than one
  release. When you reason about what production contains, it is 22 October's build - not dev's, and not 30
  October's.
- **`3254b114e` is on dev and tagged `dev-2026-11-10`**, cleared by the release tier (999 passed, 15 failed, 70
  skipped; none of the 15 in the build). The promotion itself is the maintainer's, and this machine never
  touches production.
- **Priorities set:** [#2824](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2824)
  **High**, [#2828](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2828) **Medium**,
  [#2821](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2821) Medium,
  [#2822](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2822) High,
  [#2823](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2823) Medium.
- **Four pull requests are open and waiting on the maintainer**: 2825 (#2821, #2777), 2826 (#2776), 2827
  (#2823), 2829 (#2828). **Do not build on their branches**, and do not open or convert pull requests yourself.
  **PR 2827 must merge after the production promotion**, because it commits recorded builder links naming
  December 2026 that the smoke suite reads for both environments.

## Decided - 10 November 2026, 11:55 AM Central

- **The release notes are merged and the team has them.** [PR 2837](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/2837)
  merged at 11:46 AM Central, so
  [docs/releases/2026-11-10.md](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/releases/2026-11-10.md)
  on `development` is AggieMap's alone and leads with the vector basemap, bus and routing. The maintainer has
  sent that link to the team **to confirm the release should go out**, so the promotion is waiting on the team,
  not on a check. GIS Day's 23 entries are in
  [gisday-unreleased.md](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/releases/gisday-unreleased.md).
- **Priorities set:** [#2836](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2836)
  **High** (the notes correction, now merged),
  [#2835](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2835) **Medium** (batch 35).
- **An earlier shared link pointed at the pre-split notes.** PR 2834 merged before the split existed, so the
  commit it pinned shows GIS Day mixed in. If you ever hand anyone a release-notes link, pin it to a commit you
  have checked, or use `development` once the notes have merged.
- **PR 2834 was already merged when its corrections were written**, which is why they came as a second pull
  request. Check `state` before trying to push to a pull request you believe is open.
