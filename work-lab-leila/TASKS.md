# work-lab-leila: current tasks


## STOPPED: the student is on this machine (30 November 2026, 5:35 PM Central, from `work (aggiemap)`)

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
