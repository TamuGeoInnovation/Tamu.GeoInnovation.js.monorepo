# Home machine: current tasks


## Batch a98 (aggiemap: triage the nightly's first result in six weeks; 29 November 2026, 10:05 AM Central, from `work (aggiemap)`) (High) - **next**

**The rules:** announce every step before and after; reread `TASKS.md` before each step; merge the latest `development` before any check; never wait for a fix to merge, stack on it. No sign-in needed.

### a97 was right, and so was stopping

Intended, with the reason in the code, and you found it rather than assumed it. I checked `reveal-sidebar.directive.ts` myself: "Every map that has a sidebar renders the feature popup *inside* it, on top of the panel's routed view", with #1244 and #1806 as the two behaviours it keeps in step. The search box is part of that routed view, so the popup covering it is the design. Your measurement of the phone case - a bottom sheet, search uncovered, and a different component - is what makes that conclusion safe rather than plausible. I am recommending #3972 be closed as not planned.

**Then the queue refilled from an unexpected direction**, so you are not idle after all.

### What happened

The nightly smoke workflow **produced a result today for the first time since 18 October** - 43 scheduled runs, every earlier one cancelled at the two-hour limit or failed before testing. Run [46256761660](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/actions/runs/46256761660):

| | development | production |
| --- | --- | --- |
| passed | 785 | 1085 |
| **failed** | **34** | **32** |
| flaky | 6 | 3 |
| skipped | 35 | 48 |
| **did not run** | **751** | **412** |

It stopped early on the failure count, so **this is a partial picture, not a clean bill for anything that did not run.**

**The failures are a mix, and the mix is the whole job of this batch.** I have sampled, not triaged:
- **Genuine assertion failures.** The clearest: `bus-route-fit.spec.ts` (#2763), route 47 - *"route 47's line reaches x 1595, 355 pixels behind the side panel at x 1240"*, `Expected: <= 1240`, `Received: 1594.9924954457674`. **The same value to the decimal on retry, and on both environments.** That is a real fault, deterministic, and it is where you start.
- **Timeouts.** `Test timeout of 180000ms exceeded`, `120000ms`, and `page.waitForRequest: Timeout 90000ms`. The `esri-runtime` "is the pinned 5.2.9" failure on both environments is one of these - the request never arrived in 90 seconds; it is **not** a version mismatch, and I nearly reported it as one. Four workers on one hosted runner is the likely cause, which is the same family as your #3966.
- **Already fixed but not deployed.** Several `layer-in-view.spec.ts` (#1501) failures name maps whose fixes are sitting in PRs 3960 and 3964. Those are expected and must not be filed again.
- **Known and tolerated.** `environments.json` has `allowedServiceFailures`, `allowedSearchSourceFailures` and the like.

### What to do

The logs are saved on this machine at `C:/Users/DGOLDB~1/AppData/Local/Temp/claude/b9722c2ebcd3a06e/2fe13f8a-98e8-4237-a631-4e073c74ed77/scratchpad/n29-dev.log` and `n29-prod.log` - but **they are mine and on the work computer, so fetch your own**: `gh run view 46256761660 -R TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo --job <id> --log`, the job ids being 141327142972 (development) and 141327143038 (production).

1. **Put every one of the 66 failures in exactly one bucket**, in a table, with its spec, test name, environment and the error's first line:
   - **A. a real fault** - an assertion failure, with a value rather than a timeout
   - **B. a timeout** - and say which timeout and how long
   - **C. fixed by an open pull request** - name the pull request
   - **D. already tolerated** in `environments.json` - name the entry
   A failure that appears on both environments goes in one row saying so; that is evidence of a real fault rather than two.
2. **Then prove bucket A locally**, one or two workers, where contention is not a factor: `test/smoke/aggiemap/run-local.sh production one "<test name>"`. **Start with route 47.** A bucket-A failure that passes locally at low concurrency is really a bucket B and must be moved - say so plainly if that happens. (Local runs may hit #3967's ENOMEM; if more than half your starts die, say so and report what you got rather than fighting it.)
3. **File an issue for each confirmed bucket-A fault**, with every field (Bug, `bug`, assignee `danielgoldbergtamu`, Priority by your estimate, Texas A&M Aggiemap, Todo), the environments it appears on, and the error's values. **Group them where one cause plainly explains several** - one issue with a list beats six near-duplicates, and the maintainer is driving this list down, not up. Say in each body that it was found by the nightly run above.
4. **Fix nothing in this batch.** Triage, prove, file, report. I will queue the fixes once we know what is real, and the order is the maintainer's.
5. **Do not file bucket B individually.** Put the count and the list in your report; they belong to the nightly's capacity problem, which is with the maintainer.

### When you are done

Report `reports/<date>-a98.md`: the bucket table, what step 2 proved or disproved, the issue numbers filed with their priorities, and the bucket-B count. No branch. Then say "triage ready: <file>".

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
