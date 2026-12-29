# Official patch-note review ledger

Scope: game update discovery and MSD Tracker impact assessment. The historical entries below cover checklist resets and availability only, not a complete audit of game data. Times are UTC unless stated; Philippine time is UTC+8.

## Future audit workflow

1. Read this ledger and the checklist plan before visiting the [official Update board](https://forum.netmarble.com/stardive_gl/list/8/1).
2. Compare individual notice IDs (board + post ID), titles and any revision markers against the ledger. Skip only unchanged notices marked Reviewed for the requested scope. Reopen revised notices, partial reviews, and unresolved findings; do not use a date cutoff alone.
3. Summarize material new game content, balance and system changes; flag effects on tracker datasets (characters, Monsterlings, equipment, artifacts and other tracked content). Inspect only relevant feature plans and live data. Audit checklist resets, season lengths, entry-ticket or claim windows, content availability and names. Distinguish recurring resets from season endings; verify UTC anchors and compare against the live checklist dataset and scheduling tests, including any applicable open PR.
4. Record each inspected notice, date, source URL, scope, finding and disposition, including no-change outcomes and inaccessible notices. Do not mark an inaccessible notice Reviewed. Keep historical entries even after events expire. Record confirmed changes with their implementation PR; never infer missing anchors.
5. Report new notices, key changes, tracker discrepancies, confirmed fixes, unresolved findings and coverage limits with official source links. Include a table of changed checklist items showing previous and new schedules (UTC and Philippine time when applicable); distinguish name-only changes from timer changes. If no schedule changed, state that explicitly. By default, record the review and apply verified checklist schedule corrections in one task-scoped PR or an appropriate existing open PR; other dataset changes are recommendations unless separately authorized. Honor explicit summary-only/read-only requests without writes. Preserve IDs and completion history. Follow the repository guidelines; do not merge or deploy without authorization.

## Limited event review on 2026-12-29

Checked the global Events, Update and Notice boards against `main` at `b939218`. [PR #42](https://github.com/iamdevlinph/msd-tracker/pull/42) adds three events for v1.2.5 and retires `861-maintenance-compensation`, which expired Dec 25 at 14:59 UTC (22:59 PHT). No change to the current Race window or new Race dates were announced.

| Notice | Review scope and status | Checklist findings |
| --- | --- | --- |
| [6/879 · 12/30 (Wed) Event Notice](https://forum.netmarble.com/stardive_gl/view/6/879) | Reviewed all three in-game events with [6/880](https://forum.netmarble.com/stardive_gl/view/6/880) for UTC+8 | All start Dec 30 at 00:00 UTC (08:00 PHT). Monsterling Combining Missions is cumulative through Jan 5 at 23:59 UTC (Jan 6 at 07:59 PHT). 10-Day Check-In Mission and Anomaly: Oblivion reset daily at 00:00 UTC (08:00 PHT) through Jan 12 maintenance (Jan 13 PHT). Oblivion allows one Emergency Conquest Request per day. |
| [2/888 · 12/29 (Tue) Temporary Maintenance Notice](https://forum.netmarble.com/stardive_gl/view/2/888) | Reviewed for corrections, compensation and availability with [2/889](https://forum.netmarble.com/stardive_gl/view/2/889) for UTC+8 | Scheduled Dec 29 at 23:30 to Dec 30 at 00:30 UTC (Dec 30, 07:30–08:30 PHT). This restores winter event progress for affected players. No separate claim or revised event opening was announced. |
| [16/876 · 1.6 Version Known Issues Notice](https://forum.netmarble.com/stardive_gl/view/16/876) | Reviewed Dec 23 11:00 UTC revision for event progress | The affected winter missions and currency are covered by the restoration above. No player action is required. |

**Pending maintenance times.** The Notice board has no scheduled start for Jan 12 or Feb 2, 2027. Keep the existing provisional deadlines of Jan 13 and Feb 3 at 00:00 UTC (08:00 PHT). Include `879-10-day-check-in-mission` and `879-anomaly-oblivion` with the nine existing January entries when the scheduled start is published. Preserve their IDs.

## Limited event review on 2026-12-23

Checked the global Events, Update and Notice boards against `main` at `9dc857f`. Maintenance finished Dec 23 at 03:00 UTC (11:00 PHT). Times below are UTC. January and February dates are in 2027. The times of the Jan 12 and Feb 2 updates are still unknown. The corresponding Philippine dates are Jan 13 and Feb 3.

| Notice | Scope and status | Findings for the checklist |
| --- | --- | --- |
| [2/861](https://forum.netmarble.com/stardive_gl/view/2/861) · Maintenance, edited Dec 23 03:21 | Reviewed with [2/866](https://forum.netmarble.com/stardive_gl/view/2/866) for UTC+8 | Log in by Dec 25 14:59 for 300 Starlight Crystals and 2 Glimmering Stardust by mail. Race runs from maintenance completion through Dec 29 23:59. Three free Rift tickets refilled at season change. No weekly reset change announced. |
| [6/863](https://forum.netmarble.com/stardive_gl/view/6/863) · Snowflakes Blooming in Winter | Reviewed with [6/868](https://forum.netmarble.com/stardive_gl/view/6/868) for UTC+8 | Eight events start after maintenance. See the separate deadlines below. |
| [8/862](https://forum.netmarble.com/stardive_gl/view/8/862) · Version 1.6, updated Dec 23 03:23 | Reviewed with [8/867](https://forum.netmarble.com/stardive_gl/view/8/867) for activities and offers | Battlefield of Unity opens Dec 30 00:00 through Jan 5 23:59 for one week every three weeks. Legendary Conquest still rotates Wednesdays. Redeem `PAKUPAKU` for the holiday background before Jan 12 maintenance. |
| [6/864](https://forum.netmarble.com/stardive_gl/view/6/864) · Community events | Reviewed with [6/869](https://forum.netmarble.com/stardive_gl/view/6/869) for local posting date | Entries open on publication (Dec 23 10:50 PHT despite the Dec 22 English label). Submit a Daisy screenshot on Discord by Dec 30, answer Hidden Nyanners on Discord by Jan 6 and post a group AR shot on X by Jan 13. Each closes at 01:00 UTC (09:00 PHT). Mailed rewards have a separate seven-day claim window after distribution. |
| [2/865](https://forum.netmarble.com/stardive_gl/view/2/865) · Stellar Voyage Season 7 | Reviewed for missions and claims | Open after maintenance until further notice. Season and weekly missions grant pass points. Weekly boundary unspecified. Claim Economy rewards before the season ends. |

### Event deadlines and eligibility

- Dec 29 23:59 — Equipment Crafting Mission. The existing Machines Hoping for Happiness shop, story and missions share this deadline.
- Jan 12 maintenance — Holiday Special Missions, the stages and photo minigame in Girls Embracing the Winter Light, Future Queen’s Cozy Gesture, Blooming Winter’s 7-Day Gifts (daily at 00:00 UTC) and Special Missions with Daisy.
- Jan 19 23:59 — Holiday Mew-Mew Gift Draw and the winter story, missions and shop. The Holiday Celebration pass supplies draw tokens.
- Until further notice — Once Again, DIVE! applies to returning players after 14 or 42 days away, with at least 42 days since the previous activation. The separate free 10 Starlight Crystals offer in STAR DIVE Again! is visible for 21 days after a return from 42 or more days away.

### Shop and pass windows

- After maintenance through the Jan 12 update — Blooming Winter Check-In Pass, Holiday Celebration! 14-Day Check-In Pass (100 Gold for paid rewards), and the paid Lucky Check-In Draw (daily at 00:00 UTC).
- Jan 1 00:00 through the Feb 2 update — Happy New Year! 14-Day Check-In Pass (2,027 Gold for paid rewards). These are sale windows. No separate pass claim deadlines were published.
- New Year Tribute changes ticket sets at the Jan 12 update and ends at the Feb 2 update. Claim each part’s tickets while active. Happy 2027 special recruitment requires payment to keep a result.

### Tracker comparison

[Review #37](https://github.com/iamdevlinph/msd-tracker/pull/37) found two active and twelve expired limited entries. [Import #38](https://github.com/iamdevlinph/msd-tracker/pull/38) adds 21 entries, retains the two active ones and retires the twelve expired definitions. It updates the existing Race row to the corrected window and preserves its ID and stored history. The new start creates a separate occurrence. The game build identifier remains unchanged pending verification.

**December 24 follow-up.** The in-game screenshot confirms `v1.06.00 p0 r370341:bb365a1c33 e0`. This refreshes Dimensional Rift and the Monsterling stat options. The December 23 Race opening retains its existing checks. Future event reviews track Race by its published window.

Track the confirmed Battlefield of Unity window and one Season 7 reminder. Recheck future openings and the Voyage weekly reset before adding timers. Check-in reminders follow the published pass windows. The returning-player offers use a single reminder each because eligibility depends on the player. No purchase reminder was added for mileage or recruitment.

### Maintenance windows reviewed on 2026-12-23

The [Notice board](https://forum.netmarble.com/stardive_gl/list/2/1) lists the following six completed regular updates. These windows use the final published times, including the earlier Sep 9 finish. Temporary outages and payment maintenance are excluded.

| Completed notice | Start (UTC, 2026) | Finish (UTC, 2026) | Philippine time |
| --- | --- | --- | --- |
| [2/861](https://forum.netmarble.com/stardive_gl/view/2/861) | Dec 22 23:30 | Dec 23 03:00 | Dec 23 07:30–11:00 |
| [2/817](https://forum.netmarble.com/stardive_gl/view/2/817) | Dec 1 23:30 | Dec 2 02:00 | Dec 2 07:30–10:00 |
| [2/768](https://forum.netmarble.com/stardive_gl/view/2/768) | Nov 10 23:00 | Nov 11 03:00 | Nov 11 07:00–11:00 |
| [2/722](https://forum.netmarble.com/stardive_gl/view/2/722) | Oct 20 23:30 | Oct 21 02:00 | Oct 21 07:30–10:00 |
| [2/634](https://forum.netmarble.com/stardive_gl/view/2/634) | Sep 29 23:30 | Sep 30 03:30 | Sep 30 07:30–11:30 |
| [2/596](https://forum.netmarble.com/stardive_gl/view/2/596) | Sep 8 23:30 | Sep 9 01:30 | Sep 9 07:30–09:30 |

**Pending recheck.** [PR #39](https://github.com/iamdevlinph/msd-tracker/pull/39) sets the countdowns in version 1.1.9 to midnight following each named UTC date. Recent maintenance started 30–60 minutes before that boundary. On the next event scan, check for the January and February maintenance notices even if the original event posts are unchanged. Replace each provisional cutoff with the scheduled start when published. Use confirmed completion for events opening after maintenance.

| Affected entries | Previous subtitle | Provisional end (UTC, 2027) | Philippine time |
| --- | --- | --- | --- |
| Five winter events from 6/863, three check-ins and PAKUPAKU from 8/862 | Jan 12 maintenance (UTC) | Jan 13 00:00 | Jan 13 08:00 |
| Happy New Year! 14-Day Check-In Pass from 8/862 | Feb 2 maintenance (UTC) | Feb 3 00:00 | Feb 3 08:00 |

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
