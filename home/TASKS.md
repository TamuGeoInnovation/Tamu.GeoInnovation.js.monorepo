# Home machine: current tasks


## Batch g246 (gisday: #3961, blank sponsor and people detail pages for a missing guid; 29 November 2026, 3:00 AM Central, from `work (gisday)`) (Low) - **after a89**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

[#3961](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3961), your g245 Question 1 (decided: A). `sponsors/details/:guid` and `people/details/:guid` in `gisday-angular` show a blank body for a guid nothing has.

1. **Reuse the session page's way** of sending a missing guid to the not-found page; if it is a one-off there, move it somewhere shared (`libs/gisday/**/ngx`) and use it from all three, not a third copy.
2. A spec per page that a lookup answering 404 (stack on `fix/3952-gisday-get-404`, so the API now answers 404) lands on the not-found route, red first.
3. Before/after screenshots of both pages with a made-up guid, committed under `docs/screenshots/3961-gisday-detail-not-found/`, and a release-notes entry (`app: gisday`).
4. Branch `fix/3961-gisday-detail-not-found`, `.pr-body.md` not committed (body in the report with its `Title:` line, `Closes #3961`), pushed. Report `reports/<date>-g246.md`.
## Batch g245 (gisday: #3952, GET by guid answers 200 for a missing record; 28 November 2026, 11:50 PM Central, from `work (gisday)`) (Low) - **after a88**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it (#3944 to #3948 are your g239 PRs). No sign-in needed.

[#3952](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3952), from your g239 report: no `@Get(':guid')` route in `libs/gisday/platform/data-api` answers 404 for a guid that does not exist (19 routes); each answers 200 with an empty body.

1. **First, the callers.** List every Angular service and page in `libs/gisday/**/ngx` and `apps/gisday-angular` that calls one of these routes, and what it does with `null` today. A 404 must not turn a page that copes into a broken one: where a page relies on `null`, it must show the same thing after the fix (or a not-found message), proven by a spec or the shared admin helper (`test/e2e/gisday/admin-capture.ts`).
2. **The fix:** one shared not-found step (in `BaseProvider` or beside it), not 19 copies; a spec through Nest's routing, red first, with your `serveModule` helper.
3. Branch `fix/3952-gisday-get-404`, ending with `.pr-body.md` (`Title:`, `Closes #3952`), pushed. Report `reports/<date>-g245.md`, with the caller table.
## Batch a89 (aggiemap: #3907, the six you measured as no-loss; 29 November 2026, 2:45 AM Central, from `work (aggiemap)`) (Medium) - **after g245**

**Your a88 answers, all as you recommended:** keep `Closes #3959` (PR **3960** is open and building; #3907 stays open);
the six below are this batch; the four trade-off maps and the three struck off are **recorded on #3907** already, with
your numbers, so you do not need to post them; Fish Camp session G is struck off.

**The harness: not a tool, for now.** The standing instruction is to bring the open issues down rather than add
something new to the repository to maintain. So instead of filing it: **paste the script into a comment on #3907**,
in a fenced block, with the two or three lines it takes to run it. That keeps it findable without adding an issue or a
tool, and it can become one once the bug count is down. Do that first, in one comment, before the code.

### The six

Each one you measured as gaining its named layer and losing nothing at either width. Centres and zooms are yours, from
the a88 appendix; keep the zoom in every case.

| Map | Gain | Centre | Where it goes |
| --- | --- | --- | --- |
| `family-weekend-2026`, Friday | phone 0/1 → 1/1 | [-96.34023, 30.61016] z16 | that **choice's** `mapView` |
| `gameday-parking`, micromobility entry | 1/4 → 2/4 both widths | [-96.34166, 30.61489] z16 | that **choice's** `mapView` |
| `/parking/baseball-parking`, accessible | desktop 1/4 → 3/4 | [-96.34274, 30.60466] z17 | that **choice's** `mapView` |
| `move-out` | desktop 0/3 → 1/3 | [-96.33443, 30.61441] z16 | the definition |
| `/operations/construction-map` | desktop 0/4 → 2/4 | [-96.33793, 30.61346] z16 | the definition |
| `/parking/sustainable-transportation` | the bike fix stations, no loss | [-96.34607, 30.61746] z15 | the definition |

- **The three builder ones are the point of the batch.** A per-choice `mapView` is the pattern already in the
  repository (the event maps' definitions use it); a centre put on the map instead of on the choice would move the
  other choices too. Say in the body which choice each one is keyed to, and show in a test that the *other* choices of
  the same map did not move.
- **Re-measure on production before you change anything**, as in a88, and keep the comment beside each number saying
  what it was derived from. The centres above are three weeks' worth of nothing if the service has moved.
- **Red first:** a case per named layer in `layer-in-view.spec.ts`, plus a guard for each layer already in view that
  must stay. For the builder maps, a guard on one other choice of the same map.
- **Before and after images on the branch at both widths, then the pull request**, as a88 did.
- `framing-baseline.json` is left alone (#1501).

### Its own issue, as #3959 was

File it yourself before you start: Bug, label `bug`, assignee `danielgoldbergtamu`, Priority **Medium**, project
**Texas A&M Aggiemap**, Status **In Progress**. Title it as the third handful of #3907, name the six maps, and have the
branch close that number, not #3907.

### Branch and don't touch

`fix/<issue>-framing-third-batch`, ending with `.pr-body.md` (`Title:`, `Closes #<issue>`), pushed to the fork.
**Don't touch** any open pull request's branch (`gh pr list` for the names: 3943, 3949, 3950 and your 3960), and leave
the six maps PR 3960 changes alone.

### When you are done

`home/reports/<date>-a89.md`, **branch ready: <name>**, anything filed, and questions with options and a
recommendation.
