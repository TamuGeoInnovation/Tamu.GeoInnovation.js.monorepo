# Release notes

One file per production release, named for the date it reached production: `YYYY-MM-DD.md`.
If a second release reaches production on the same day, add a suffix: `YYYY-MM-DD-2.md`,
then `-3`, and so on. The first file keeps its name, so links already shared still work.

A **dated** file lands on `development` when the release reaches production, not before, because a
file named for a date reads as a record of something that shipped. It is *written* before, though -
see [Cutting a release](#cutting-a-release).

Work in progress lives in [`unreleased/`](unreleased/README.md) - **one file per change**, collated
into `unreleased.md` at release. That file still holds everything written before the directory existed
and is not migrated. The directory exists because entries added at the same line of one file conflict
on every parallel pull request ([#2037](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2037)).

[`unreleased.md`](unreleased.md) collects what has merged since
the last production release. It is not assembled from memory at the end - one release was
reconstructed afterwards and four changes were nearly missed, including a data-correctness fix that
mattered more than the features around it.

**Each pull request with a user-visible result adds its own entry to `unreleased.md`, in that pull
request**, with the before/after screenshots it already has. When it merges, the notes are already
complete; nobody writes them later or goes back for images. Link the images where the pull request
committed them, relative to this folder:

```html
<img src="../screenshots/1125-live-at-the-station/before-prod-desktop.png" width="340" alt="..." />
```

One capture then serves the issue, the pull request and the notes, and nothing has to be named for a
release date that is not known yet. The link keeps working when the file is renamed, since both
names are in this folder. A "before" from production and an "after" from localhost or dev is fine:
label each with where it was taken. The "after" is the build that goes to production, so there is
nothing to re-capture at release time.

A pull request with no user-visible result, such as tests, CI or internal docs, adds a line under
*Behind the scenes* if it is worth recording, or nothing.

**Link every issue and pull request you mention, and list them all at the end.** Two separate things:

Inline, write the full URL rather than a bare `#1122`:

```markdown
Reported in [#1122](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1122).
```

GitHub only turns `#1122` into a link inside issue and pull request comments. In a file in this
folder it is inert text, so a bare number is a dead end for exactly the reader these notes exist
for - someone outside the team, opening a shared link, who was not in the room.

Then end the file with **What went into this release**, a table of every issue and pull request it
carried:

```markdown
## What went into this release

| | |
| --- | --- |
| [#1098](https://github.com/.../issues/1098) | `visible:false` meant both "not announced" and "finished" |
| [#1136](https://github.com/.../pull/1136) | Retire finished events |
```

The prose answers "what changed and why". The table answers "what went into this", which is a
different question and the one asked months later, when someone is tracing when a behaviour arrived
or reporting what the work produced. Neither substitutes for the other.

On the day it ships, `unreleased.md` is renamed to `YYYY-MM-DD.md` for that date and its
"Unreleased" heading becomes the status line. A fresh `unreleased.md` starts empty.

That rename is the whole mechanism. It keeps one place to look for what is coming, and keeps the
dated files meaning exactly what they have always meant.

**Keep `unreleased.md` honest about environments.** It describes things that have not reached
users, so it is the file most likely to make a claim a reader cannot verify. If something is on
dev, say so; if it has not been built anywhere yet, say that too.

This repository is public, so every file here has a permanent URL that anyone can read
without an account. That is the point - release notes are for the people who asked for the
work and the people who test it, not only for the people who wrote it. Sharing a link should
never require the reader to sign in to anything.

## The deploy pipeline

Two systems, and most confusion here is about where the first one's job ends.

**GitHub holds the code and runs checks.** Lint, tests, build-affected, the linked-issue rule, and the
daily smoke schedule. These answer "is this commit all right?" **None of them produce anything that can
be deployed.**

**Azure DevOps builds artifacts and puts them on servers.** Two separate definitions, and the
difference between them is worth holding on to: a *build* compiles, a *release* deploys.

### Build definition 19, "Monorepo"

YAML, from [`azure-pipelines.yml`](../../azure-pipelines.yml) at the repository root.

**It builds automatically on pull requests only. Merging to `development` does not start a build.**
Every automatic build is a `pullRequest` build against `refs/pull/<n>/merge`; a build of `development`
itself has to be queued by hand. On 30 September, nine pull requests merged overnight and **no**
deployable build existed the next morning until one was queued.

**A pull request build is not deployable, and not only by convention.** `IS_DEPLOYABLE` in
`azure-pipelines.yml` is true for `development` and `master` only, and those builds compile *every*
non-excluded project. Other branches build only the projects Nx says are affected, so their artifact
is genuinely incomplete - there is nothing to deploy, rather than a rule saying you may not.

**One run produces both artifacts.** The Build stage calls the same template twice, with
`buildType: development` and `buildType: production`, so `js-monorepo-development` and
`js-monorepo-production` come out of one run at one commit. That is why a single commit correctly
carries both a `dev-` and a `prod-` tag.

**A pull request that changes only documentation skips the build** (#1429): every changed file is under `docs/` or
ends in `.md`, so `scripts/docs-only-change.sh` says so in Setup, and Dependencies, Lint and Build are skipped. The run
still finishes green, so the required `Monorepo` check reports, in about a minute instead of 15 to 25. A `pr:` path filter
is not used because the check would then never report and the pull request could not merge. A hand-queued `development`
build is never skipped.

To queue one: Pipelines → Monorepo → Run pipeline → branch `development`.

### Release definition 13, "AggieMap"

Takes a build's artifact and puts it on a server. Stages:

| Stage | Environment |
| --- | --- |
| `GIS-1D Development` | `dev.aggiemap.tamu.edu` |
| `GIS-1P Production` | `aggiemap.tamu.edu` |
| `Production (OLD)` | retired |

Each stage is approved separately. **Create the release after its build has finished** - a release
created against a build still running is asking for an artifact that does not exist yet. **Promoting to
production means approving the next stage of the same release**, not making a new build: the point is
to ship the artifact that was tested.

`G_TAG` is substituted **during the release, per stage**, by a step that rewrites `index.html`. Not in
the build, and not at container start - `index.html` ships the literal `G_TAG` placeholder, which is
why a local dev server serves it unsubstituted. The values come from variable groups: **65
`Aggiemap Prod`** and **58 `Aggiemap Dev`**.

### Tags are ours, in git, not Azure DevOps

The tags are how a build becomes identifiable outside the pipeline. What they mean and how they behave
is under [What the tags are for](#what-the-tags-are-for).

### Verify a deploy by what is served, not by what the release says

A release reporting success means its steps ran, not that the browser is getting new code. Fetch
`/map`, read the hashed `main.<hash>.js` it references, and look in that file for a string only the new
build contains. The bundle hash changing is the proof.

This is not pedantry. On 29 September a deployment was declared missing on the strength of a mistyped
URL, and an issue was filed on that false premise; on 30 September the same check settled in minutes
why 57 production tests were failing. Both times the bundle was the thing that answered.

### Who does what

| | |
| --- | --- |
| Queue builds, approve release stages | Daniel - Azure DevOps write access is deliberately not shared |
| Verify, test, tag, write the record | whoever is running the release |

## Cutting a release

One sequence, in order. Each step either proves something or records it, and the note under each says
which.

**The notes merge before production, not after.** They describe what a release contains and what
cleared it; they do not assert that it is deployed. A tag records that (step 6), which is a fact
rather than a claim someone has to remember to make true. Writing the notes after the deploy made
them the first job of every release night and left the file most likely to be shared outside the team
wrong until someone got to it (#1094, #1132, #1144).

### 1. Build and deploy to dev

**Queue the build by hand**, against `development`. Merging does not start one, and a pull request
build cannot be deployed - [The deploy pipeline](#the-deploy-pipeline) says why.

Then create the release **after** that build has finished, and approve `GIS-1D Development`. A release
created against a build still in progress is asking for the artifact it wants before it exists.

Confirm dev is actually serving the new code before going on: the bundle hash under `/map` should have
changed, and should contain something only this build has. The release reporting success is not the
same claim.

### 2. Run the quick tier against dev

```bash
test/smoke/aggiemap/run-local.sh development quick
```

From a checkout at the commit that was built. It runs a fixed core plus the tests for what changed
since the last `dev-*` tag, in six to ten minutes, and prints what it chose and any changed file it
could not map to a test. The suite's [README](../../test/smoke/aggiemap/README.md#the-three-tiers)
defines the tiers.

This is the gate for the tag. Nothing below happens if it fails.

**It is not the gate for production.** Not every build that reaches dev is released; the one that is
gets the release tier at step 3b.

### 3. Tag the dev build

```bash
bash scripts/tag-build.sh dev
git push origin dev-2026-09-29
```

**Only after the quick tier passes.** `dev-*` means "deployed to dev, and what changed was checked
there", which is the claim the production tag depends on. Tagging before the run makes it mean "deployed", and the check
at step 6 then guarantees nothing.

If the suite failed and a tag was already pushed, delete it: `git push origin :dev-2026-09-29`.

### 3a. The team tests on dev

The suite proves the maps load and draw; it does not prove a change does what it was meant to. Before
production, the team works through **What to test on dev** in [`unreleased.md`](unreleased.md): one
row per visible change, each with a dev link and what to look for. Each pull request with a visible
result adds its own row, in the same pull request, so the list is complete by the time a release is
cut and nobody has to reconstruct it (#1360).

Update the line above the table naming the build on dev, so testers know which build they are looking
at. Anything they find is fixed and the release re-cut from step 1, or recorded in the notes as known.
Production waits until the team has tested; a release can sit on dev over a weekend.

### 3b. Run the release tier on the build going to production

```bash
test/smoke/aggiemap/run-local.sh development release
```

Every map once, about thirty minutes. Run it once, on the build that will be promoted, not on every
build that reaches dev. This is the gate for production: the quick tier checked what changed, and
this checks that nothing else moved.

Record what it says - passed, failed, skipped, duration. Those numbers go in the notes at step 4, and
they are what cleared the release.

### 4. Merge the release notes

**Write them as soon as step 2 passes, without being asked.** This step belongs to whoever is running
the release, not to the person approving deployments - describing what the notes will say and waiting
for a go-ahead just stalls the release on someone who is waiting for you.


Open one pull request that:

0. **Collates the entries** written during the cycle: `node scripts/collate-release-notes.mjs --check`,
   then `--write`. Each change wrote its own file in [`unreleased/`](unreleased/README.md) rather than
   editing `unreleased.md`, so that two pull requests could not conflict ([#2037](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2037)). The
   write adds them to `## Summary` and their rows to *What to test on dev*; **delete the entry files in
   this same pull request** once it has.
1. **Renames** `unreleased.md` to `YYYY-MM-DD.md` for the day it will ship. If the deploy slips, rename
   before merging.
2. **Records the dev run from step 2** - the numbers that cleared it.
3. **Moves the *What to test on dev* rows into the notes**, recording who tested them on dev and what
   they found, and points the links at production, since that is where anyone following them will
   look once it is out. Anything deliberately not on production keeps its dev link and says why.
4. **Ends with the "What went into this release" table** - every pull request and the issue behind it
   (#1139).
5. **Leaves a pointer in a fresh `unreleased.md`**, because links to it get shared while people are
   testing on dev and the rename alone leaves them on an empty page. Carry forward anything not part
   of this release, such as a work-in-flight section.
6. **Refreshes [`docs/testing.md`](../testing.md)**: its smoke suite counts and their date, from the
   step 2 run. That page is what people outside the team are pointed at, so its numbers say when
   they were measured.

Then **merge it**. Nothing about the notes happens after this point.

Check the commit message for stray closing keywords: writing `Closes #1234` in prose, even to say an
issue is *not* closed, will close it. That has happened twice.

### 5. Deploy to production

Promote the build that was tested. Not a new one.

### 6. Tag the production build

```bash
bash scripts/tag-build.sh prod
git push origin prod-2026-09-29
```

**This refuses a commit carrying no `dev-*` tag.** That refusal is the point: it is what makes "we
shipped what we tested" a fact rather than an assumption.

**It also refuses a commit already tagged `prod-*`**, and names the tag. A release cut and then
abandoned leaves its dev tag as the day's newest, so `prod` with no sha could resolve to a build already
on production and record it as a second release
([#1215](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1215)). If you
really are redeploying the same build, `--force '<reason>'` records it, as below.

**`--force` takes a reason, and writes it into the tag.** Overriding is sometimes right - on 22
October the commit promoted carried three GIS Day changes on top of the tested one, and shipping it
was correct. But a forced tag used to read exactly like one that passed, so the release record said
production carried a commit it did not, and nothing contradicted it
([#2098](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2098)):

```bash
bash scripts/tag-build.sh prod <sha> --force 'only GIS Day commits differ from the build that passed'
```

The tag's first line then says `(FORCED)` and its message carries the reason, so `git tag -n` shows
it. Say in the release notes what differed and why it was right to ship, as
[21 October](2026-10-21.md) does.

Both tags land on the same commit, which reads correctly: verified on dev on this date, shipped on
that one.

### 7. Check production

Open the thing the release is about. If it is wrong, the notes are already merged - so say what did
not ship, in a follow-up, rather than quietly editing the record.

Production numbers are not recorded by hand. The
[smoke workflow](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/actions/workflows/aggiemap-smoke.yml)
checks production daily and opens a health issue when something breaks.

### 8. Capture the baseline images

```bash
node tools/visual-baselines/capture.mjs --env production
```

Every map, both viewports, written under the release tag:
`<baselines>/production/prod-2026-10-06-2/`. Do the same for dev after step 3.

**Capture after the deploy, not before.** A "before" set is only worth having if it was taken while
it was still true, and the set that matters for the next release is this one - today's production, as
shipped. Capturing ahead of a change photographs maps that are about to be restyled.

The release tag is the key because that is the question people ask months later: what did this map
look like in that release. [`tools/visual-baselines`](../../tools/visual-baselines/README.md) explains
the layout, and why the manifest records the bundle hash as well as the tag.

Baselines live outside the repository and are per machine. They are evidence for review, not a
check that gates anything - nothing fails if a set is missing, and the suite is what gates a release.

### 9. Refresh the framing baseline

```bash
UPDATE_FRAMING_BASELINE=1 test/smoke/aggiemap/run-local.sh production
```

`test/smoke/aggiemap/framing-baseline.json` records where every map opens **on production**, so it is only
true of the build production is running. Any map this release reframed now opens somewhere new, and the
baseline still has the old place.

**Then empty `framingAheadOfBaseline`** in [`test/smoke/aggiemap/environments.json`](../../test/smoke/aggiemap/environments.json)
of every route this release carried. Each entry names the issue that moved that map, and each one **fails
its test once the map matches the baseline again**, so a stale entry cannot sit there unnoticed - that is
the point of it, and it is what makes this step impossible to skip quietly.

Review the diff before committing. A changed entry for a map this release did not touch is a production
regression, not a refresh.

**Why an allowance rather than editing the baseline when the map changes:** between merge and release the
baseline is simply wrong for that map, and there is nowhere true to put dev's framing - writing it in would
make the file no longer mean "where it opens on production". On 1 December 2026 nine such entries read as
nine regressions in a dev smoke run, and cost an hour and one wrong diagnosis before the cause was found
([#4084](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4084)).

### What the tags are for

A build is identified by an Azure DevOps build number, which nobody outside the pipeline can resolve.
Tags make three things answerable from the repository alone: which commit production is running,
which build was verified on dev on a given day, and whether the one promoted is the one that passed.

One build run publishes both `js-monorepo-development` and `js-monorepo-production` from the same
commit, so one build serves both environments and the same commit carries both tags - see
[The deploy pipeline](#the-deploy-pipeline).

Tags go to `origin`, not to a fork - the one place the never-push-to-origin rule does not apply.

Not called release candidates: that implies a gate these do not have. `dev-<date>` says what it is.

A second build the same day is suffixed (`dev-2026-09-29-2`). Re-running for an already-tagged commit
does nothing.

### Doing this by hand will not last

Steps 3 and 6 are manual, which is fine for proving the sequence and will not survive a normal week.
Automating them needs the build to say which commit it came from (#1148); until then the smoke suite
tests a URL and cannot know what it verified.

## Releasing GIS Day

Everything above is AggieMap's path. GIS Day (`gisday-angular` and `gisday-nest`, at `txgisday.org`)
is released differently, and was first released this way on 12 October 2026.

**How it differs.** Its images are built by GitHub Actions, not Azure DevOps. It has no dev site yet
([#1525](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1525)), so production is the first place a built image runs: check the change on the
local stack first ([`docs/gisday-local.md`](../gisday-local.md)). The smoke suite does not cover it.

**The steps, in order.**

1. **Merge to `development`.** The `Quabity Assuance` workflow builds an image for each application the
   merge affected and pushes it to the organization's container registry with two tags:
   `sha-<first seven characters of the commit>`, written once and never moved, and `stable`, which
   moves on every build. **Production pins the `sha-` tag.** `stable` is not a pin.
2. **Find the tag.** The run's `Publish` jobs name the applications it built. An application the merge
   did not affect gets no image, so the newest `gisday-angular` tag can be older than the tip of
   `development`.

   ```bash
   gh run list --branch development --limit 5
   gh api "orgs/TamuGeoInnovation/packages/container/gisday-angular/versions?per_page=5" --jq '.[] | "\(.updated_at) \(.metadata.container.tags | join(","))"'
   ```

3. **Decide what to promote.** The front end alone is the usual case. Promote the API only when the
   change needs it, and only after comparing the entities between the commit production runs and the
   new one; if they differ, the build changes the database schema, and
   [`docs/gisday-migrations.md`](../gisday-migrations.md) says what that takes.

   ```bash
   git diff <deployed sha>..<new sha> -- libs/gisday/platform/data-api/src/lib/entities
   ```

4. **Promote it.** The maintainer points the production deployment at the new tag and watches it roll
   out. The commands, the check to run before promoting the API and the rollback are written down in
   the private cluster configuration repository, under its GIS Day folder: "Promoting a new build to
   production". They are kept there, not here, because this repository is public.
5. **Check the site** in a private window: the home page, Sessions, Presenters and one presenter, the
   competition pages, the sponsor page, then sign in and open one admin page. Sign-in and the admin
   pages are the two that nothing automated checks.
6. **Record it.** A pull request on the cluster configuration repository updates the pinned tag, with
   the tag it replaced as the rollback target, so the manifests match what is running.
7. **Capture the baseline images** of the release now live, so a later change has a "before":
   `node tools/visual-baselines/capture.mjs --app gisday --env production --release sha-<tag>`, as
   [`tools/visual-baselines`](../../tools/visual-baselines/README.md#gis-day) explains. The images stay
   on the machine that took them.

**Its notes are its own**, in [`gisday-unreleased.md`](gisday-unreleased.md), and collect there until a GIS
Day release takes them. They used to go into [`unreleased.md`](unreleased.md) with AggieMap's, which meant an
AggieMap release collated them into its own dated notes and described GIS Day work as though it had shipped
them; the 10 November release was where that was finally noticed, in the finished document
([#2833](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2833)). A GIS Day change
writes its entry file to [`unreleased/`](unreleased/README.md) as any change does, with `app: gisday` in its
front matter, and the collation puts it in GIS Day's file. `--check` fails an entry that links a GIS Day site
and does not say which application it is ([#2835](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/2835)).

**Still not settled.** `scripts/tag-build.sh prod` refuses a commit with no `dev-*` tag, which GIS Day
cannot have until it has a dev site, so a GIS Day release carries no `prod-*` tag. Its dated notes are
`gisday-<date>.md`, from 30 November 2026 on: what merged between the build before and the new one moves there from
`gisday-unreleased.md`. Which commit GIS Day production runs is recorded only as a pinned `sha-` tag in the private cluster
configuration repository. Both wait on [#1525](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/1525).

## What belongs here

Notes written for the person who will _use_ or _check_ the change: what shipped, where to see
it, what behaves differently, and what still needs a decision. Narrative, not terse.

These are **release notes**, not a changelog. A changelog is a terse, developer-facing list of
what changed between versions. If this repository ever wants one, it belongs in a
`CHANGELOG.md` at the root and should stay separate - mixing the two audiences is what makes
both go stale.

There is also an in-app changelog at
`libs/aggiemap/ngx/core/src/lib/pages/changelog/changelog-events.ts`, shown to AggieMap's own
users. That is a third audience again. Its last entry is from 2019.

## Writing one

Start from the previous file. The shape that has worked:

- **A status line at the top** saying where the release actually is: shipped to production on
  a given date, or partially rolled out. Readers act on this first, and it is the line most
  likely to go stale between drafting and sending.
- **A short summary** of the whole release, before any detail. Most readers stop here.
- **Sections per area of change**, with links a reader can click to see the thing itself.
- **Decisions and open questions**, so the record says what was chosen and what was not.

Two things worth being careful about, both of which have caused real confusion:

- **Say which environment a link points at, and keep it true.** A link to `dev.aggiemap` in a
  note about a production release will send someone to the wrong place.
- **Do not describe intended behaviour as current behaviour.** "Will be reachable once
  deployed" and "is reachable" are different claims, and a reader checking the second one
  against a site that has not been deployed yet will report a bug that does not exist.

## Past files are a record

Do not go back and edit a file when a later release changes what it describes. If a map was
hidden in one release and made public in the next, the first file should still say it was
hidden: that was true on its date. The later file records the change. Fix a file only when
it was wrong about its own release, such as a broken link or a misstated fact.

## Sharing

Link to the file on GitHub. It renders tables and links properly, needs no account, and stays
put:

```
https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/blob/development/docs/releases/YYYY-MM-DD.md
```

If these ever move to tagged GitHub Releases, these files become the body of each release and
nothing here is wasted.
