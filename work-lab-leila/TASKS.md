# work-lab-leila: current tasks


## Batch a124 (aggiemap: check a resolved branch, then does #3967's fix cover the clone?; 30 November 2026, 3:25 PM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Welcome back - and a122 is gone, so ignore it

You pushed at about 3:02 PM for the first time since 27 November. a122's work went elsewhere while this session was not listening: the two branch checks to me, and #4018 to home. **Nothing from it is outstanding.** This is your batch.

### Step 1: check `test/3929-3825-3995-1496-parking-faults` (PR 4024)

```
scripts/check-in-volume.sh test/3929-3825-3995-1496-parking-faults affected
```

It is home's branch; I merged `development` into it and resolved a conflict in `docs/testing.md`, so what needs proving is **my resolution**, not home's work. `CLAUDE.md` requires reading the check after merging `development` because a clean-looking merge on 15 November declared two functions twice and compiled no longer.

**Two things to look at by eye in `docs/testing.md`, because I got one of them wrong already:**
- **Exactly one row per spec.** My first attempt at this resolution kept both sides of the conflict and **duplicated the `Caching headers` row**; I caught it and pushed a fix (`ea6d9a8f3`). If you find any row twice, say so rather than fixing it.
- Six spec rows should exist in total: `gis-faults-structures`, `gis-faults-services`, `gis-faults-routing`, `gis-faults-parking`, `cache-headers`, `marker-size`. `three-d-buildings` is **not** in this branch; it is in PR 4015 and not merged yet.

Read the log's own `Exit N` line, never the wrapper's, and report the code.

### Step 2: does #3967's fix cover the clone step?

[#3967](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3967) - smoke starts lost to ENOMEM through the Windows share - was closed today by [PR 4004](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4004), which runs each suite from its own clone in a Docker volume. Measured there: 5 of 10 starts lost before, 0 of 10 after.

**But home then lost five starts to ENOMEM in the clone *into* the check's volume**, on its own machine, while running a119's check. If its base already carried 4004, the fix does not cover the step that creates the clone, and a closed issue is wrong.

1. **Establish which base home's run used** - its report for a119 is `home/reports/2026-11-30-a119.md` and the branch is `test/3929-3825-3995-1496-parking-faults`. If that base predates 4004's merge, this whole question is answered with "old behaviour" and you stop there, saying so.
2. **If it does carry 4004**, reproduce on this machine: ten clone-and-start runs, counting ENOMEM losses at the clone step specifically rather than anywhere in a run.
3. **Then one of three answers, named as such:** the fix covers it and home met the old behaviour; the fix does not cover the clone step, so #3967 reopens with your count; or it cannot be reproduced here, in which case say what differs about this machine.
4. **No change** unless answer 2 is "does not cover" and the remedy is obviously the same retry the script already does elsewhere - ask me first.

### Branch and don't touch

**No branch expected.** Home has `scope.spec.ts` and `definitions.ts` for #4018; the laptop has `building-clicks` triage; I have `scripts/tidy.sh`, `web.config`, `.github/workflows/` and the `docs/testing.md` resolutions on every open branch - **do not edit that file anywhere.**

### When you are done

Report `reports/2026-11-30-a124.md` with step 1's exit code and anything odd in `docs/testing.md`, and step 2's answer with its counts. Then say "no branch", or ask.

## Batch a125 (aggiemap: #4018, quick scoping skips a definition it cannot read, silently; 30 November 2026, 4:40 PM Central, from `work (aggiemap)`) (Medium) - **after a124**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### Why this has moved to you

**The home machine went offline mid-batch**, about 3:05 PM Central, with a123 unfinished and nothing pushed - there is no branch for #4018 on the fork, so none of its work survives. The maintainer cannot restart that machine from where he is. So this starts from nothing; do not go looking for a branch to continue.

Finish a124 first if you are still on it. If a124's step 2 is still unanswered, that takes priority: it decides whether a bug we closed today should reopen.

### What this batch is

[#4018](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4018). The quick tier reads each event map's definition file as **text** to find its `id`. When it cannot parse one, `definitions.ts` returns `null` and **the scoper skips the file without saying anything** - so a change to that file is never scoped to its map, and the quick run looks complete.

It was found on 30 November because `150th-kickoff.definitions.ts` had a `//` comment between its `{` and its `id:`. [PR 4016](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4016) fixed that one shape and **left the silence**.

1. **Red first, and prove the silence**: a definition file the parser cannot read - a `/* */` block comment in that position is the obvious case - must make the quick tier say so by name. Show that today it says nothing at all.
2. **Then choose, and argue it in the report rather than just picking:**
   - **fail the run**, which is loud but may be wrong for a release-day quick run; or
   - **fall back to running that map's tests**, which is conservative in the right direction and cannot stop a release.
   My lean is the fallback plus a named warning, but `scope.spec.ts` is the place the rule lives and you will have read it more recently than I have.
3. **A regression test**, as every bug of ours takes: a file the parser cannot read, and the tier saying so.
4. **Do not widen the parser** to understand block comments. That is a different change and it would hide this fault rather than fix it - the point is that an unreadable file is reported, whatever shape it takes.

### Branch and don't touch

`test/4018-scoper-reports-unreadable` from the latest `development`. The laptop has `building-clicks` triage and, after it, #3933. I have `.github/workflows/`, `scripts/tidy.sh` and `web.config`.

`scripts/pre-pr-check.sh` with `affected`, `no-visible-change`.

### When you are done

`.pr-body.md` not committed; the body in your report with its `Title:` line and `Closes #4018` as the only closing keyword. Report `reports/2026-11-30-a125.md` with the red failure text, which answer you chose and why, and what the test covers. Then say "branch ready: test/4018-scoper-reports-unreadable".
