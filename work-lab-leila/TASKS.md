# work-lab-leila: current tasks

## Batch L13 (aggiemap: the quick smoke tier on the new dev build; 21 December 2026, from `work (aggiemap)`) (High)

**One job: run the quick tier against development and report it.** Nothing else.

The dev build deployed a few minutes ago carries all nine items from the 19 December meeting, merged today:
kwcoop's two phone trip fixes (#4133, #4136), the building directory from the buildings layer (#4222), the
Points of Interest pin (#4221), the three satellite campus maps (#4220), College Station first in Campus Maps
(#4218), Aggieland Saturday 2027 (#4223), and your light campus basemap (#4214). Confirmed on the deployed
site: `/all-maps/campus` lists College Station, Mexico City, HSC Houston and Soltis Center.

### What to run

```bash
test/smoke/aggiemap/run-local.sh development quick
```

**Before the first test starts it prints the set it will run, and the files it could not map to a test. Put that
list in your report**, not only the result. The quick tier is the core plus whatever changed since the last
`dev-*` tag, which is `dev-2026-12-14`, so this is a larger set than usual - everything merged today is in scope.

Do not run the release tier. That one clears a build for production and is the maintainer's call, not mine.

### Expect framing failures, and do not treat them as faults

`framing.spec.ts` compares each route's opening zoom with `framing-baseline.json`, which was taken from
**production**. Your #4214 lowered 82 declared zooms by one, so every one of those maps' routes is out by exactly
one zoom number - at the same scale - until production is deployed and the baseline refreshed. You wrote this
consequence yourself in the pull request body.

So in the report, separate the failures into two lists:

1. **Expected, from #4214**: a framing failure on a route whose map you touched, out by exactly one, same scale.
   Name them and say how many.
2. **Everything else**: anything that is not that. These are the ones that matter. For each, say what failed and
   why, not just that it failed.

If something in the second list looks like a real fault, file the issue the moment you see it, with what you ran
and what it answered - don't save it for the report.

### What not to do

- Don't open or close a health issue: only a GitHub workflow run does that.
- Don't refresh the framing baseline. That comes after the production deploy, from production.
- Don't fix anything you find. File it and report it. The maintainer decides what gets picked up.

### When it finishes

Write `work-lab-leila/reports/<yyyy-mm-dd>-<n>.md` and say "work report ready: <file>". Include the elapsed time
and the tier, so the next person knows what six to ten minutes bought.
