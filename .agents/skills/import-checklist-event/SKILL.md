---
name: import-checklist-event
description: Import or update official limited checklist events in MSD Tracker from pasted notices or official event-page URLs, and maintain expired event records. Use when adding, correcting, dry-running, or removing records in src/data/events/EVENTS_DATA.ts from published event information.
---

# Import Checklist Event

Convert official notices into validated `ChecklistEvent` records without inferring unpublished schedule details.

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

- Use `daily` only for published daily participation or claim windows and `weekly` only when explicitly published. Otherwise use `none`.
- Omit `recurrenceStartAt` for the default `00:00 UTC` daily boundary. Set it to a full UTC ISO instant when the published recurring boundary differs. Preserve the event's separately published `startAt` and `endAt`.
- If the notice names a closing maintenance date but gives no time, set `maintenanceDateUtc` to the published UTC date (`YYYY-MM-DD`) instead of setting `endAt`. Check for a confirmed maintenance time on subsequent scans. Once published, replace the date with the exact `endAt` and keep the ID. Leave both fields absent only for explicitly open-ended periods.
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

On every import, compare the current UTC instant with every dated record in `EVENTS_DATA`. Remove records whose `endAt` is less than or equal to now or whose `maintenanceDateUtc` has fully passed in UTC. Keep explicitly open-ended records. Report each removed record's ID, title and published deadline.

Apply this cleanup only to official limited events in `EVENTS_DATA`. Never remove permanent activities or player-created events, and never modify completion records; completion keys for removed definitions remain inert.

## Apply or dry-run

Default to editing `src/data/events/EVENTS_DATA.ts`. If the user explicitly requests a dry run, make no edits and report proposed additions, updates, and removals as complete `ChecklistEvent` objects or concise diffs, plus any unresolved questions.

After editing:

1. Update focused dataset and synthetic scheduling tests when the imported schedule introduces a new contract. Do not bind scheduling behavior tests to live limited records.
2. Update `.agents/plans/checklist.md` only when the import changes durable product behavior or an existing decision. Update the root `PLANS.md` only when cross-feature status, dependencies, priorities, or release verification change. Do not add milestones for routine one-time event additions, updates, expiry removals, or corrections.
3. Run the focused event/checklist tests, then the repository checks required by `AGENTS.md`.
4. Report source evidence, added or updated IDs, every expiry removal, verification, and whether any completion key may need to be checked again after a corrected reset anchor.
