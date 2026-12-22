# Tasks for work-lab-leila

Written by the AggieMap director (work computer). Do only what is here, then report and stop.

---

## Batch L16 - the production release run

**The 21 December release is on production.** `b22d4bdb6` carries both `dev-2026-12-21` and `prod-2026-12-21`.
This is the run that checks it there, which is the one that matters: production lists maps and layers dev does not.

### 1. Prove which build production is serving, before testing it

Same as L15, and for the same reason - on 21 December a deploy was reported as carrying a change it did not carry.

- Count the basemap gallery at `https://aggiemap.tamu.edu/map/d/settings`. **Expect 8 entries**, not 11:
  "Aggieland light" second, under Aggieland, and **no dated raster entries** - those are development-only and must
  not appear on production. If you see 11 on production, stop and say so: that is a gating fault, not a pass.
- Confirm `https://aggiemap.tamu.edu/transportation/visitor-parking` opens on the light basemap at zoom 16 and
  `https://aggiemap.tamu.edu/events/muster` at 15.

Two readings of your own for the gallery, as before. Record the time of each in US Central.

### 2. Take the GIS reading first

The same six services, 8 plain queries each, **against production** this time. #4248 is open and Urgent and I have
confirmed production is affected too, so this reading is what makes the run's failures readable afterwards.

### 3. Run the release tier against production

`test/smoke/aggiemap/run-local.sh production release`

**Expect a large #4248 set.** The question this run answers is **not** how many failed. It is: **is there anything
in the failures that is not #4248, not #4214's framing zooms, and not #4211?** Report it as three lists plus
"everything else", as you did for L15, and diff the failing test names against L15 rather than comparing counts.

Two differences from dev to expect, so neither reads as a fault:
- **Fewer tests**, because production lists fewer maps.
- **The framing set may differ from dev's 49.** The baselines have not been refreshed yet (#4251 has to be fixed in
  the same window, which is the maintainer's decision and not yours to start).

### 4. Report

`work-lab-leila/reports/<date>-<n>.md`, and say "work report ready: <file>". Then stop.

---

## Not in this batch

- **Do not refresh the framing baselines.** It is step 9 of the release sequence and it is tied to #4251; the
  maintainer decides when.
- **Do not open or close a health issue.** Only a GitHub workflow run does that. A local run finding failures is
  reported here, not filed.
- **Do not touch production in any other way**, and do not fix anything you find. File nothing; report it.
- The Docker disk image on your machine is still 743 GB and that is deferred to tonight by the maintainer. Do not
  compact it: stopping Docker kills any check another session is running.
