# Checklist Plan

Read this plan for checklist behavior, permanent activities, limited events, player-created tasks/events, scheduling, completion, or checklist event imports. Do not load it for unrelated inventory, loadout, account, or site-experience work. Also read the account plan when durable checklist or Drive behavior changes.

Before auditing official update notices, consult [the patch-note review ledger](../../docs/PATCH_NOTE_REVIEW_LOG.md). It records reviewed notice IDs, scope, outcomes, and unresolved follow-ups; skip unchanged reviewed notices only within their recorded scope.

## Chunk 1: Checklist and Event Tracking

- [x] Verify the Wednesday 00:00 UTC Legendary Conquest reset.
- [x] Check official Race windows during event discovery. Keep one seasonal `monster-race` row and track completion by opening time. Honor older versioned checks for the same opening, including Undo. A new window starts unchecked. Hide the row at the published close, even when completed.
- [x] Import and release verified entries on routine new or missed event checks. Respect explicit report-only, dry-run and PR-only requests. Reconcile active and upcoming notices with the dataset even after a review has been recorded.
- [x] Use the usual countdown for maintenance deadlines. When only the UTC date is published, use the following midnight as a provisional `endAt`. Keep daily resets until the last day, when the end takes precedence even on completed rows. Recheck the Notice board for scheduled starts and confirmed completions.

- [x] Keep checklist orchestration, focused row and page components, task-form conversion, fixed-daily reset anchors at 00:00 UTC by default with published reset exceptions, and persisted normalization colocated under the checklist feature without changing rolling, weekly, interval, sync, completion, analytics, or accessibility behavior (verified with focused tests, repository checks, and a production build).
- [x] Use single-check completion indicators, switch completed actions to undo, hide disabled category filters while keeping All available, and align toolbar controls with shared page button styling.

- [x] Define typed official events with non-displayed notice-title metadata, UTC source timestamps, explicitly published open-ended periods, recurring reset schedules, expiry behavior for dated records, and player-created UTC Start/End times verified across daily and weekly UTC boundaries.
- [x] Version completion keys independently from schedule changes and preserve Discord participation and X screenshot-event channel metadata on official notice entries.
- [x] Use the verified full game build for Dimensional Rift's additional reset and the Monsterling stat-options cache. Keep Rift's weekly reset. Only show a seasonal countdown for a published window.
- [x] Default new player-created Task and Event starts to the current UTC date at 00:00 while preserving saved times when editing.
- [x] Add the 100-Day Anniversary Check-In Pass and Bonus Time daily event schedules using their published UTC periods.
- [x] Add the First Summer Dive event set and Cool Summer Vacation login reward using their published UTC periods and explicit daily-reset behavior.
- [x] Retire the July 28 event set and add the Mabel and Discord events using the completed maintenance time and published UTC periods.
- [x] Import official checklist notices, including the Brisshell event set with official source links and verified metadata, using the project skill; preserve published non-midnight reset boundaries; and remove expired limited events during each import without changing completion records.
- [x] Show Event alongside Daily or Weekly badges when an event also has a recurring reset, and hide expired events at the shared checklist view boundary.
- [x] Distinguish event rows with daily teal, weekly violet, one-time fuchsia, and Discord blue gradients; align their badges; dim upcoming official and player-created events to 40% opacity without dimming upcoming custom tasks; and reserve amber row styling for ending-soon status and destructive styling for overdue items (verified with focused checklist tests).
- [x] Show player-created Task and Event notes beneath item names with a compact two-line limit.
- [x] Add editable 500-character notes to permanent checklist items, persisted locally and through Google Drive.
- [x] Track Request Board as a permanent daily activity resetting at 00:00 UTC.
- [x] Use the Weekdays window for Elemental Sanctum Daily Bonus and Weekend for Elemental Sanctum. Switch at Saturday and Monday 00:00 UTC. Keep separate daily completion keys, including Saturday and Sunday. Retain historical weekly checks without applying them to daily clears.
- [x] Reuse `CHECKLIST_AVAILABILITY.WEEKDAYS` and `.WEEKEND` on fixed daily or weekly activities and limited events. Show the window badge in place of the reset badge. Keep closed rows visible with disabled controls and the next opening countdown. Respect published event start and end times.
- [ ] Confirm the in-game Elemental Sanctum hours against an official schedule. The UTC boundaries follow the player-reported schedule.
- [x] Keep single occurrence checks and grouped full-event checks, sort non-completed before completed and then by event > permanent > custom and weekly > daily > other, and show reset/End countdowns beside status.
- [x] Sort same-group checklist events by upcoming start time, then active or ending-soon end time, before alphabetical fallback.
- [x] Reuse the configurable ending-soon threshold and amber styling for incomplete fixed recurring checklist items nearing their next reset, with reset countdowns taking priority over later event expiry; retain existing expiry and completed-item behavior.
- [x] Show occurrence and full-event completion controls for daily events, while non-daily events use only one full-event completion control for their full duration.
- [x] Design the durable checklist data model and evaluate local and Google Drive persistence.
- [x] Build an accessible, responsive Checklist page with compact horizontal event and task rows, plus relevant tests.
- [x] Separate incomplete and completed checklist items with a labeled divider that follows the Show completed preference.
- [x] Hide expired official and player-created events at the shared checklist view boundary while preserving stored tasks and completion keys.
- [x] Independently control ordinary and fully completed checklist visibility, with legacy local and Drive preferences defaulting to visible.
- [x] Expose the Checklist navigation item after the feature is release-ready.
- [x] Use the shared compact collection empty state titled “No ongoing or upcoming items.” for history-only, hidden-history, and disabled-category empty results, with a visible “Completed” separator before retained completed history.
