---
name: import-checklist-event
description: Import or update official limited checklist events in MSD Tracker from pasted notices or official event-page URLs, and maintain expired event records. Use when adding, correcting, dry-running, or removing records in src/data/events/EVENTS_DATA.ts from published event information.
---

# Import Checklist Event

Convert official notices into validated `ChecklistEvent` records without inferring unpublished schedule details.

## Gather evidence

1. Read `AGENTS.md`, the root `PLANS.md` index, `.agents/plans/checklist.md`, `src/data/events/EVENTS_DATA.ts`, `src/data/checklist/CHECKLIST_DATA.ts`, and the focused dataset and UTC scheduling tests. Do not load unrelated feature plans; also read `.agents/plans/account.md` only when the import changes durable or Drive-backed checklist behavior.
   Read [the notice review ledger](../../../docs/PATCH_NOTE_REVIEW_LOG.md) before searching. For discovery, compare board/post IDs, titles and revision markers. Skip unchanged notices reviewed for the same scope, including links with different text fragments. Reopen partial, revised or unresolved notices and explicit recheck requests. Use recorded evidence for pending imports only when it covers every required detail. Record each reviewed notice in the ledger with its link, date, scope, status, findings and disposition, including no-change outcomes. Keep history after expiry. For dry runs, report proposed ledger entries without writing them.
2. Use pasted notice text directly. For an official URL, retrieve the official page with the web browser first. If the browser cannot read it, make at most one direct `curl -L <notice-url>` fallback using the existing narrow curl approval; do not probe forum JavaScript bundles or issue a chain of differently shaped curl commands. Ask for the pasted notice when that direct fetch is inaccessible or omits required details.
3. Extract and keep distinct:
   - notice title;
   - separately trackable event title;
   - the exact visible notice heading for each separately trackable event;
   - the exact start instant and either the exact end instant in UTC or explicit published open-ended wording such as “until further notice”;
   - participation channel, including Discord when published;
   - each recurring participation or claim window.
4. Stop for clarification when the year, timezone, inclusive boundary, recurrence, or grouping into independently trackable records is ambiguous. Never guess from similar events.

## Derive records

- Use `daily` only for published daily participation or claim windows and `weekly` only when explicitly published. Otherwise use `none`.
- Omit `recurrenceStartAt` for the default `00:00 UTC` daily boundary. Set it to a full UTC ISO instant when the published recurring boundary differs. Preserve the event's separately published `startAt` and `endAt`. Omit `endAt` only when the notice explicitly publishes an open-ended period; never infer one from a missing or unclear date.
- Preserve an existing record's `id` when updating it.
- When the official notice URL is known, set `noticeUrl` to that URL with a
  `#:~:text=` fragment containing the percent-encoded exact visible event heading
  so the event-name link scrolls to its section on anchorless notice pages. Use
  the plain notice URL only when the page has no trustworthy exact heading.
- For a new record, derive a stable unique ID from the official URL identifier when available; otherwise slugify the event title. Check uniqueness in the complete dataset.
- Keep one record per separately completable checklist concern. Do not split a notice solely because it has multiple prose sections.
- Do not add a dated event whose `endAt` is less than or equal to the current UTC instant unless the user explicitly requests historical retention.

## Maintain expiry

On every import, compare the current UTC instant with every dated record in `EVENTS_DATA`. Remove records whose `endAt` is less than or equal to now, keep explicitly open-ended records, and report each removed record's ID, title, and end time.

Apply this cleanup only to official limited events in `EVENTS_DATA`. Never remove permanent activities or player-created events, and never modify completion records; completion keys for removed definitions remain inert.

## Apply or dry-run

Default to editing `src/data/events/EVENTS_DATA.ts`. If the user explicitly requests a dry run, make no edits and report proposed additions, updates, and removals as complete `ChecklistEvent` objects or concise diffs, plus any unresolved questions.

After editing:

1. Update focused dataset and synthetic scheduling tests when the imported schedule introduces a new contract. Do not bind scheduling behavior tests to live limited records.
2. Update `.agents/plans/checklist.md` only when the import changes durable product behavior or an existing decision. Update the root `PLANS.md` only when cross-feature status, dependencies, priorities, or release verification change. Do not add milestones for routine one-time event additions, updates, expiry removals, or corrections.
3. Run the focused event/checklist tests, then the repository checks required by `AGENTS.md`.
4. Report source evidence, added or updated IDs, every expiry removal, verification, and whether any completion key may need to be checked again after a corrected reset anchor.
