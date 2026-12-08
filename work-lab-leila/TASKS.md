# work-lab-leila: current tasks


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
