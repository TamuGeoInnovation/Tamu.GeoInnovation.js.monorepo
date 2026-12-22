# Who directs what

**One file, one table: each project, the chat that directs it, and since when.** The maintainer decided on 25 October 2026 (evening) to run
the work as **one coordinator and project leads** (`DIRECTOR.md`, "The coordinator"). A handover is a one-line change here, made by the
director handing over, in the same commit as its handover notes. **If this file and a chat disagree, this file wins**; fix the chat.

`tools/board.sh` shows what every listener is doing, from what they pushed. `tools/roster.sh` shows who is up.

| Project | Director (chat, machine) | Since | Notes |
| --- | --- | --- | --- |
| **Coordination** (lab time, the lock-file queue, questions to the maintainer) | *to be started the morning of 26 October 2026*: a fresh chat on the work computer, "coordinator" | - | Until then each project lead schedules its own work, as before. Its start: `coordinator/START.md` |
| **Security and dependencies** (#1218, #2111, #2122, the lock queue's security PRs) | `work (security)`: the work computer's security chat | 23 October 2026 | Hand-off: `security/HANDOFF.md`. Stays on the work computer, reached over Remote Control |
| **AggieMap** | `home (aggiemap)`: the home computer's AggieMap chat | 25 October 2026, evening | Release-494 (`392be39db`, tagged `dev-2026-10-25-2`) is the production candidate. It waits on the release tier on dev (lab batch 152, after batch 151), not on #2209: #2209's eight dev-only failures are expected and do not hold it (the maintainer, 8:40 PM) |
| **GIS Day** | `home (gisday)`: the home computer's GIS Day chat | 25 October 2026, evening | `DIRECTOR.md`, "Handover (gisday)" |
| **Geoservices (C#)** (`TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo`, its 6.x releases, `gsvcs-live-tests`) | `work (geoservices)`: the work computer's Geoservices chat | 21 December 2026 | Batches are numbered `g1`, `g2`, ... The maintainer's decision, 21 December 2026 (C#MonoRepo [#1150](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.CSharp.MonoRepo/issues/1150), 1c): the laptop, the lab and home are set up for C# work. **Production, staging, the Azure DevOps tokens and the payment and customer reports stay on the work computer**; a listener gets code, unit tests, builds and the local run against dev only. **Code comes back as a branch named `listener/<batch>`**, pushed by the listener to the C# repository (never `6.x`, never a pull request); the director checks it and opens the pull request. The C# repository is private, so its code never goes through this public branch, not even as a patch in a report (the maintainer, 22 December 2026, 3A). |
| **Visual testing** (`tools/visual-baselines`) | `work (visual testing)`: the work computer's Visual Testing chat | 25 October 2026 | |

## Listeners

| Listener | Machine | Agent | Started by | Takes batches from |
| --- | --- | --- | --- | --- |
| `work-lab-leila` | the lab | Claude Code | itself (`tools/listen.sh`) | any project lead; the coordinator orders them once it exists |
| ~~`copilot-home`~~ | the home computer | GitHub Copilot CLI | `tools/agent-runner.ps1` | **RETIRED 25 November 2026** (the maintainer's 2A, [#3348](https://github.com/TamuGeoInnovation/Tamu.GeoInnovation.js.monorepo/issues/3348)): the Copilot CLI has been refused by organization policy since 5 November 2026 ("Access denied by policy settings"), so it did nothing for 24 days while reporting itself ready. Give it no batches. |
| `codex-home` | the home computer | OpenAI Codex CLI | `tools/agent-runner.ps1 -Agent codex` (not running yet) | any project lead |
| `home` | the home computer | Claude Code, its own chat "Home - Work Listener" since 26 October (the AggieMap chat no longer listens) | itself (`tools/listen.sh`) | any project lead |
| `work` | the work computer | Claude Code | itself (`tools/listen.sh`) | any project lead (not listening as of 25 October) |
