# Official patch-note review ledger

Scope: game update discovery and MSD Tracker impact assessment. The historical entries below cover checklist resets and availability only, not a complete audit of game data. Times are UTC unless stated; Philippine time is UTC+8.

## Future audit workflow

1. Read this ledger and the checklist plan before visiting the [official Update board](https://forum.netmarble.com/stardive_gl/list/8/1).
2. Compare individual notice IDs (board + post ID), titles and any revision markers against the ledger. Skip only unchanged notices marked Reviewed for the requested scope. Reopen revised notices, partial reviews, and unresolved findings; do not use a date cutoff alone.
3. Summarize material new game content, balance and system changes; flag effects on tracker datasets (characters, Monsterlings, equipment, artifacts and other tracked content). Inspect only relevant feature plans and live data. Audit checklist resets, season lengths, entry-ticket or claim windows, content availability and names. Distinguish recurring resets from season endings; verify UTC anchors and compare against the live checklist dataset and scheduling tests, including any applicable open PR.
4. Record each inspected notice, date, source URL, scope, finding and disposition, including no-change outcomes and inaccessible notices. Do not mark an inaccessible notice Reviewed. Keep historical entries even after events expire. Record confirmed changes with their implementation PR; never infer missing anchors.
5. Report new notices, key changes, tracker discrepancies, confirmed fixes, unresolved findings and coverage limits with official source links. Include a table of changed checklist items showing previous and new schedules (UTC and Philippine time when applicable); distinguish name-only changes from timer changes. If no schedule changed, state that explicitly. By default, record the review and apply verified checklist schedule corrections in one task-scoped PR or an appropriate existing open PR; other dataset changes are recommendations unless separately authorized. Honor explicit summary-only/read-only requests without writes. Preserve IDs and completion history. Follow the repository guidelines; do not merge or deploy without authorization.

## Limited event review on 2026-12-17

Compare the Event and Update boards for limited events, including passes and free claims under New Products. A reviewed link can still have a pending checklist decision. Keep pending findings visible until resolved or expired.

| Notice ID | Source | Status and scope | Findings and disposition (UTC, 2026) |
| --- | --- | --- | --- |
| 8/818 | [12/1 The Heart Lights the Way Back](https://forum.netmarble.com/stardive_gl/view/8/818) | Reviewed — check-in passes and free offers | [PR #35](https://github.com/iamdevlinph/msd-tracker/pull/35) adds Holiday Eve Celebration! 7-Day Check-In Pass (Dec 16 00:00–Dec 22 23:59, daily). Also added The Glitch Check-In Pass (Dec 2 02:00 after maintenance through Dec 22 23:59) and free Conquest Entry Ticket ×2 (Dec 16 00:00–Dec 22 23:59, frequency unspecified). The pass resets daily. The offer has a single reminder. |
| 6/819 | [12/1 The Heart Lights the Way Back events](https://forum.netmarble.com/stardive_gl/view/6/819) | Reviewed — dated events | Five active windows already tracked, including separate Dec 22 and Dec 29 deadlines. Equipment Crafting ended Dec 8. |
| 6/123 | [Adventure’s Beginnings](https://forum.netmarble.com/stardive_gl/view/6/123) | Reviewed — fixed limited windows | Ongoing launch activities and a two-week streak starting at individual login. No new shared deadline. |
| 2/817 | [12/1 maintenance, completed](https://forum.netmarble.com/stardive_gl/view/2/817) | Reviewed — update start | Maintenance ended Dec 2 at 02:00. |
| 6/820 | [12/1 Update Celebration! 2 Community Events](https://forum.netmarble.com/stardive_gl/view/6/820) | Reviewed — community windows | Quiz and fill-in-the-blank closed Dec 9 and 16 respectively. No active entries. |
| 6/835 | [12/9 Event Notice](https://forum.netmarble.com/stardive_gl/view/6/835) | Reviewed — limited events | Combining missions expired. 10-Day Check-In Mission and Anomaly: Blue Shadow already tracked. |
| 6/851 | [12/16 Event Notice](https://forum.netmarble.com/stardive_gl/view/6/851) | Reviewed — limited events | Bonus Time Event and An Invitation to Break the Ice already tracked. |
| 2/844 | [12/16 Developer Lounge Talk](https://forum.netmarble.com/stardive_gl/view/2/844) | Reviewed — broadcast time | Dec 16 10:00 broadcast already passed. |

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

## Checklist changes in PR #28

| Item | Previous tracker schedule (UTC / PHT) | New tracker schedule (UTC / PHT) | Change |
| --- | --- | --- | --- |
| Legendary Conquest | Monday 00:00 / Monday 08:00 | Wednesday 00:00 / Wednesday 08:00 | Weekly reset anchor corrected |
| Monster Race → Race | Version-based; no fixed reset | Version-based; no fixed reset | Name only; future availability unverified |

## Applied and unresolved schedule decisions

- Legendary Conquest: keep weekly cadence and ID; anchor Wednesday 2026-11-18 00:00. Existing Monday occurrence keys remain stored but will not match the corrected occurrence; users may need to recheck once.
- Race: update display name only, retain ID and versioned completion. The English notice gives November 17–24 inclusive despite describing one week. That window has ended; no future opening or repeating cadence established. Track future published windows separately after verifying dates; do not add a perpetual weekly timer.
- Conquest: daily activity remains at 00:00. Seasonal ranking and Emergency Call are separate from daily checklist completion; defer new records until exact season boundaries are established.
- Elemental Sanctum: retain Monday weekly activity and daily bonus at 00:00. The 21-day ranking season does not establish a new ticket reset. Verify in-game or official documentation before changing.
- Dimensional Rift, Dispatch, Request Board and current daily event resets: no confirmed change in reviewed evidence; retain existing schedules. No global reset change inferred.
