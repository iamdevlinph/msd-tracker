---
name: import-checklist-event
description: Import or update official limited checklist events and seasonal Race windows in MSD Tracker from pasted notices or official event-page URLs. Use for verified additions, corrections, dry runs and expiry cleanup.
---

# Import Checklist Event

Convert official notices into validated `ChecklistEvent` records. Use published times and the date-only maintenance rule below.

## Gather evidence

1. Read `AGENTS.md`, the root `PLANS.md` index, `.agents/plans/checklist.md`, `src/data/events/EVENTS_DATA.ts`, `src/data/checklist/CHECKLIST_DATA.ts`, and the focused dataset and UTC scheduling tests. Do not load unrelated feature plans; also read `.agents/plans/account.md` only when the import changes durable or Drive-backed checklist behavior.
   For forum discovery, use [discover-checklist-events](../discover-checklist-events/SKILL.md) first. When it hands off extracted notices, use the supplied evidence directly without restarting discovery. For standalone imports, consult and update the [notice review ledger](../../../docs/PATCH_NOTE_REVIEW_LOG.md) for the specific scope reviewed. Keep dry runs read-only.
2. Use pasted notice text directly. For an official URL, retrieve the official page with the web browser first. If the browser cannot read it, make at most one direct `curl -L <notice-url>` fallback using the existing narrow curl approval; do not probe forum JavaScript bundles or issue a chain of differently shaped curl commands. Ask for the pasted notice when that direct fetch is inaccessible or omits required details.
3. Extract and keep distinct:
   - notice title;
   - separately trackable event title;
   - the exact visible notice heading for each separately trackable event;
   - the exact start instant and the published end condition (an exact UTC instant, a named maintenance date in UTC, or explicit open-ended wording such as “until further notice”);
   - participation channel, including Discord when published;
   - each recurring participation or claim window.
4. Stop for clarification when the year, timezone, inclusive boundary, recurrence, or grouping into independently trackable records is ambiguous. Never guess from similar events.

## Derive records

For Race (formerly Monster Race), update only the verified `startAt` and `endAt` on the existing seasonal `monster-race` entry in `CHECKLIST_DATA.ts` and its dataset test. Keep its permanent kind and ID. Do not duplicate it in `EVENTS_DATA`, add a notice link to the row, set a recurrence or `completionVersion`, or change `CURRENT_GAME_VERSION` during event imports. Preserve an active window until it closes. A new opening gives a fresh check. A closing-time correction preserves completion. Flag corrections to an existing opening time because they change the completion key.

For limited events in `EVENTS_DATA`, follow these rules.

- Use `daily` only for published daily participation or claim windows and `weekly` only when explicitly published. Otherwise use `none`.
- For fixed daily or weekly events explicitly limited to Monday–Friday or Saturday–Sunday UTC, set `weeklyAvailability` to `CHECKLIST_AVAILABILITY.WEEKDAYS` or `CHECKLIST_AVAILABILITY.WEEKEND` from `CHECKLIST_DATA.ts`. Keep the published reset cadence and event dates. The window controls the badge and which days allow completion.
- Omit `recurrenceStartAt` for the default `00:00 UTC` daily boundary. Set it to a full UTC ISO instant when the published recurring boundary differs. Preserve the event's separately published `startAt` and `endAt`.
- Check the [Notice board](https://forum.netmarble.com/stardive_gl/list/2/1) for the matching maintenance window, including revisions. For events that end at maintenance, use the scheduled start as `endAt`. For “after maintenance” openings, use confirmed completion as `startAt`. Preserve separately published exact times.
- If only the closing maintenance date is known, set `endAt` to midnight immediately **after** the named UTC date (Jan 12 UTC → Jan 13 00:00 UTC, 08:00 PHT). Use the normal countdown, with no maintenance subtitle. Record the provisional cutoff in the review ledger. Recheck the Notice board on subsequent scans and replace the cutoff with the published start time without changing the ID. Never use this fallback for openings. Omit `endAt` only for explicitly open-ended events.
- Keep check-in passes distinct from other shop products. Mark paid-only and returning-player reminders clearly. Use the published pass window for reminders without inferring a separate claim period.
- Preserve an existing record's `id` when updating it.
- When the official notice URL is known, set `noticeUrl` to that URL with a
  `#:~:text=` fragment containing the percent-encoded exact visible event heading
  so the event-name link scrolls to its section on anchorless notice pages. Use
  the plain notice URL only when the page has no trustworthy exact heading.
- For a new record, derive a stable unique ID from the official URL identifier when available; otherwise slugify the event title. Check uniqueness in the complete dataset.
- Keep one record per separately completable checklist concern. Do not split a notice solely because it has multiple prose sections.
- Do not add a dated event whose `endAt` is less than or equal to the current UTC instant unless the user explicitly requests historical retention.

## Maintain expiry

On every import, compare the current UTC instant with every dated record in `EVENTS_DATA`. Remove records whose `endAt` is less than or equal to now. Keep explicitly open-ended records. Report each removed record's ID, title and deadline, identifying any provisional cutoff.

Apply this cleanup only to official limited events in `EVENTS_DATA`. Never remove permanent activities or player-created events, and never modify completion records; completion keys for removed definitions remain inert.

## Apply or dry-run

Default to editing `src/data/events/EVENTS_DATA.ts`. If the user explicitly requests a dry run, make no edits and report proposed additions, updates, and removals as complete `ChecklistEvent` objects or concise diffs, plus any unresolved questions.

After editing:

1. Update focused dataset and synthetic scheduling tests when the imported schedule introduces a new contract. Do not bind scheduling behavior tests to live limited records.
2. Update `.agents/plans/checklist.md` only when the import changes durable product behavior or an existing decision. Update the root `PLANS.md` only when cross-feature status, dependencies, priorities, or release verification change. Do not add milestones for routine one-time event additions, updates, expiry removals, or corrections.
3. Run the focused event/checklist tests, then the repository checks required by `AGENTS.md`.
4. Report source evidence, added or updated IDs, every expiry removal, verification, and whether any completion key may need to be checked again after a corrected reset anchor.
