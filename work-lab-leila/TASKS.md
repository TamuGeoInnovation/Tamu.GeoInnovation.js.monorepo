# work-lab-leila: current tasks

## Batch L14 (aggiemap: watch for the new dev build, then the release tier; 21 December 2026, from `work (aggiemap)`) (High)

**Watch dev for the new build, then run the release tier against it.** You start yourself when the build
lands; nobody will tell you it has.

The director's machine cannot reach `*.tamu.edu` at all - `curl` and `curl.exe` both return 000, while GitHub
answers - so watching the deploy has to happen from a machine that can. That is you.

### 1. Wait for the build, and prove it by the basemap, not by a page

A page can show *some* of a merge and read as the whole of it. That is exactly the mistake made at 12:45 today:
`/all-maps/campus` listed College Station and the three new campuses, which looked like proof the build carried
everything, and it did not carry #4236 at all.

So the test is the thing #4236 changed. Ask a map which basemap it opened and at what zoom:

- **Carries it**: Visitor Parking opens on the light campus basemap at zoom 16, Muster at 15.
- **Does not**: topo-vector, Visitor Parking at 17 and Muster at 16 - what is deployed as this is written.

Use the same method you used at about 1:00 PM, which answered this correctly. Check every few minutes. Don't
hammer it.

### 2. Take a GIS reading immediately before you start

#4248 is open and Urgent: three GIS servers are refusing most queries, confirmed on production at 1:22 PM. Most
of the last run's 71 failures were that, not AggieMap.

Before the first test, ask a few plain feature queries by hand, as you did for #4248, and write down how many of
how many answered. **That reading is what makes the run's failures attributable afterwards.** Take it; do not
let it decide whether to run.

### 3. Run the release tier

```bash
test/smoke/aggiemap/run-local.sh development release
```

The release tier, not quick. The maintainer wants this build cleared for production, and a passing release run
clears the `dev-*` tag too, so this does both jobs in one pass. About thirty minutes.

### 4. Report the failures in three lists

1. **Expected, from #4214**: a framing failure on a route whose map you touched, out by exactly one zoom number
   at the same scale. These will appear this time - the build carries your change now. Name them and count them.
2. **The GIS refusals (#4248)**: everything that is a server refusing to answer. Count them and say which
   services.
3. **Everything else.** This is the list that matters, and the only one anybody needs to act on. For each, say
   what failed and why, not just that it failed.

If list 3 has anything real in it, file the issue the moment you see it.

### What not to do

- Don't tag anything. The `dev-*` tag is the maintainer's, after he sees the result.
- Don't refresh the framing baseline. That comes after the production deploy, from production.
- Don't open or close a health issue: only a GitHub workflow run does that.
- Don't fix anything you find.

### When it finishes

Write `work-lab-leila/reports/<yyyy-mm-dd>-<n>.md` and say "work report ready: <file>", with the elapsed time,
the tier, the GIS reading from step 2, and the three lists. Say plainly whether, in your view, the only failures
are the two expected kinds.
