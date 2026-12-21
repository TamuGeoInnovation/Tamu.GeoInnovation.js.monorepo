# laptop: current tasks

## Batch b14 (aggiemap: check six Dependabot pull requests; 21 December 2026, from `work (aggiemap)`) (Medium)

**Check them. Do not merge any of them, and do not ask to.** The maintainer decided on 21 December that all eight
Dependabot pull requests are **held until the December release is on production**, so that a release run's failures
stay attributable. Your job is to have them checked and ready for the moment it is out.

Each already has a tracking issue with its own specifics - read the issue before you start that pull request.
**Post each result as a comment on its issue**, not only in your report.

| Pull request | Issue | What it moves |
| --- | --- | --- |
| 4186 | #4246 | Actions: `actions/setup-node` 7.1.0 → 7.2.0, `dorny/test-reporter` 3.2.0 → 3.3.1 |
| 4185 | #4245 | API images: `node` 24.22.3-alpine → 24.23.0-alpine in four Dockerfiles |
| 4128 | #4247 | `terser` 5.51.2 → 5.51.4 |
| 4181 | #4243 | Nx, 8 packages, 24.1.0 → 24.1.1 |
| 4183 | #4244 | `playwright` and `@playwright/test` 1.65.1 → 1.66.0 |
| 4216 | #4241 | Lint: `eslint`, `eslint-config-prettier`, `prettier`, `typescript-eslint` |

**4215 (arcgis) and 4217 (angular) are not yours** - this machine is checking those two, because they touch every map
and every application. Don't start them.

### What a check is here

Green CI is **not** the check. For each, in its own worktree, from the Dependabot branch on `TamuGeoInnovation`
(fetch it; **never push to it** - Dependabot rewrites those branches):

1. **A clean `npm ci` from the committed `package.json` and `package-lock.json`.** `scripts/check-in-volume.sh`
   does this by itself whenever either file changed, which is every one of these. CI installs this way and a local
   `npm install` hides a missing lock entry (#1345, #1347).
2. **`scripts/check-in-volume.sh <branch>`** - `affected`, no project list: a dependency change is not a bug fix.
3. **The lock diff against `development`.** Only the named packages and their own dependencies may move. Anything
   else moving is the finding, and it is the one worth catching: regenerating a conflicted lock silently reverts
   lock-only updates and every check still passes (#2112).
4. **Socket's verdict.** Its `Pull Request Alerts` check and its comment, or say plainly that it posted none.
5. **For a tool or image bump, run the thing.** Not just the suite - the tool itself (details in each issue).

### Order, and why

Go in the order of the table. It is cheapest first, so if the release lands early you have the most of them done.

Report each one as you finish it rather than saving them all for the end: `work report ready` after the last, but a
comment on each issue as you go, so nothing is lost if the batch is interrupted.

### The 7-day rule is already satisfied

`.github/dependabot.yml` sets `cooldown.default-days: 7`, so every version in these is at least a week old. Don't
re-derive it per package.

**One exception to look at, on 4128 only**: its group is `npm_and_yarn`, which is the group Dependabot uses for
**security** updates, where the cooldown does not apply. Check whether `terser` 5.51.4 is a security fix. If it is,
say so loudly - it should have been taken at once rather than sitting for two weeks, and that changes the hold.

### What not to do

- **No merging, and no merge recommendation to the maintainer.** They are held.
- Don't push to a Dependabot branch, ever.
- Don't fix anything you find in one. A fix a Dependabot pull request needs is its own small pull request, and that
  is a proposal, not something to start.
- Don't open pull requests.

### Resources

One check at a time: a check reserves 16 GiB whatever its scope. This machine is checking two of these in parallel
with you, but it is a different machine, so the defaults are fine on yours.
