# work-lab-leila: current tasks


## Batch a122 (aggiemap: check two resolved branches, then #4018; 30 November 2026, 2:45 PM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### You are free again

The maintainer says the student has logged off, so this machine takes work and builds again. Nothing you were given earlier is outstanding: a110's two bugs were done elsewhere and a113 (#555) went to the laptop, which finished it. **Announce yourself in `work-lab-leila/STATUS.md` first**, then take this.

### Step 1: check `test/2670-3879-3941-2716-service-faults` (PR 4014)

The maintainer merged most of today's pull requests; three were left with conflicts in `docs/testing.md`, because the five new smoke specs all added their row to the same table. **I have resolved all three and pushed them** - your job is to prove the resolution did not break anything, which is the rule `CLAUDE.md` states after merging `development`: on 15 November a clean-looking merge declared two functions twice and failed to compile.

```
scripts/check-in-volume.sh test/2670-3879-3941-2716-service-faults affected
```

Read the log's own `Exit N` line, not the wrapper's. **Report the exit code and, if it is not 0, the failing task and its output.** Do not fix anything in that branch without telling me: it is the laptop's work and I resolved it.

One thing to confirm by eye while you are there: `docs/testing.md` should hold **four** rows for the new specs - `gis-faults-structures`, `gis-faults-services`, `cache-headers` and `marker-size` - and no conflict markers. I restored the services row by hand after `--theirs` removed it, so it is the line most worth a second pair of eyes.

### Step 2: the same for `fix/555-3d-buildings-on-the-ground` (PR 4015)

```
scripts/check-in-volume.sh fix/555-3d-buildings-on-the-ground affected
```

**One at a time** - never two checks at once on one machine, 16 GiB each. Same reporting. Its own row is `three-d-buildings`.

### Step 3: then [#4018](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/4018), which is a real bug and yours to fix

The quick tier reads each event map's definition file as text to find its `id`. When it cannot parse one it returns `null` and **skips the file without saying anything** - so a change to that file is never scoped to its map, and the quick run looks complete. Found on 30 November because `150th-kickoff.definitions.ts` had a `//` comment before its `id`; [PR 4016](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/pull/4016) fixed that one shape and left the silence.

1. **Red first:** a definition file the parser cannot read (a `/* */` block comment in that position is the obvious case) must make the quick tier say so by name. Prove it silent today.
2. **Then decide and say which:** fail the run, or fall back to running that map's tests. A release-day quick run may not want to fail, and `scope.spec.ts` is where the rule lives. Argue it in the report rather than just picking.
3. Its Priority is Medium and it is a bug of ours, so it takes a regression test, as everything here does.

`test/4018-scoper-reports-unreadable` from the latest `development`. `scripts/pre-pr-check.sh` with `affected`. Home has `libs/ts/events` and the parking-faults spec; the laptop has `building-clicks` triage; I have `scripts/tidy.sh`, `web.config` and `.github/workflows/`.

### When you are done

Report `reports/2026-11-30-a122.md` with the two exit codes, anything you saw in `docs/testing.md`, and for #4018 the red failure text and which answer you chose. Then say "branch ready: test/4018-scoper-reports-unreadable".
