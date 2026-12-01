# Official patch-note review ledger

Scope: MSD Tracker checklist resets and availability, not a complete audit of game data. Times are UTC; Philippine time is UTC+8.

## Future audit workflow

1. Read this ledger and the checklist plan before visiting the [official Update board](https://forum.netmarble.com/stardive_gl/list/8/1).
2. Compare individual notice IDs (board + post ID), titles and any revision markers against the ledger. Skip only unchanged notices marked Reviewed for the requested scope. Reopen revised notices, partial reviews, and unresolved findings; do not use a date cutoff alone.
3. Review new notices and amendments for checklist-relevant resets, season lengths, entry-ticket or claim windows, content availability and names. Distinguish recurring resets from season endings. Compare against the live default-branch dataset and scheduling tests.
4. Record each inspected notice, date, source URL, scope, finding and disposition, including no-change outcomes and inaccessible notices. Do not mark an inaccessible notice Reviewed. Keep historical entries even after events expire. Record confirmed changes with their implementation PR; never infer missing anchors.
5. Use a single task-scoped PR for the audit and confirmed changes; preserve IDs and completion history. Follow the repository guidelines.

## Review on 2026-12-02

| Notice ID | Update date | Source | Status | Checklist findings / disposition |
| --- | --- | --- | --- | --- |
| 8/326 | 2026-05-26 | [Version 1.1](https://forum.netmarble.com/stardive_gl/view/8/326) | Reviewed — reset scope | Original Legendary Conquest weekly Monday 00:00; superseded by 8/769. |
| 8/723 | 2026-10-20 | [Full Speed Runaway Train Crash](https://forum.netmarble.com/stardive_gl/view/8/723) | Reviewed — reset scope | Announces Wednesday change in November; superseded by implemented schedule in 8/769. |
| 8/769 | 2026-11-10 | [Version 1.5](https://forum.netmarble.com/stardive_gl/view/8/769) | Reviewed — reset scope; follow-ups below | Legendary Conquest Wednesday 00:00 (first regular boundary November 18); regular Conquest season 42 to 21 days, Emergency Call final week; Elemental Sanctum rankings reset per 21-day season; Race duration 21 to 7 days, limited entry windows. |
| 6/793 | 2026-11-18 | [Event notice](https://forum.netmarble.com/stardive_gl/view/6/793) | Partial — indexed reset evidence | Daily reset at 00:00; no confirmed change to existing event anchors. |
| 6/770 | 2026-11-10 | [Event notice](https://forum.netmarble.com/stardive_gl/view/6/770) | Partial — indexed event-period evidence | Existing event definitions retained; no comprehensive fresh review. |
| 8/635 | 2026-09-29 | [Version 1.4](https://forum.netmarble.com/stardive_gl/view/8/635) | Pending — existing dataset source | Verify weekly Elemental Sanctum tickets and independent daily bonus. |
| 6/809 | 2026-11-25 | [Event notice](https://forum.netmarble.com/stardive_gl/view/6/809) | Pending — existing dataset source | Recheck daily bonus event if needed. |

The update board returned no readable listing. Indexed individual notices supplied evidence; coverage is not exhaustive. Revisit the board and any December update when readable, including notices missing from this ledger. Related official announcement: [July 1 Developer Lounge](https://forum.netmarble.com/stardive_gl/view/2/429) confirms daily Dispatch at 00:00; [September 22 Developer Lounge](https://forum.netmarble.com/stardive_gl/view/4/631) describes the superseded Monday Legendary Conquest schedule.

## Applied and unresolved schedule decisions

- Legendary Conquest: keep weekly cadence and ID; anchor Wednesday 2026-11-18 00:00. Existing Monday occurrence keys remain stored but will not match the corrected occurrence; users may need to recheck once.
- Race: update display name only, retain ID and versioned completion. The English notice gives November 17–24 inclusive despite describing one week. That window has ended; no future opening or repeating cadence established. Track future published windows separately after verifying dates; do not add a perpetual weekly timer.
- Conquest: daily activity remains at 00:00. Seasonal ranking and Emergency Call are separate from daily checklist completion; defer new records until exact season boundaries are established.
- Elemental Sanctum: retain Monday weekly activity and daily bonus at 00:00. The 21-day ranking season does not establish a new ticket reset. Verify in-game or official documentation before changing.
- Dimensional Rift, Dispatch, Request Board and current daily event resets: no confirmed change in reviewed evidence; retain existing schedules. No global reset change inferred.
