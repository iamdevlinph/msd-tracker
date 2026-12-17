---
name: discover-checklist-events
description: Use when asked to scan the MONGIL STAR DIVE forum for new or missed events, find when a check-in opened, or discover and import upcoming checklist events. For a supplied notice alone use import-checklist-event.
---

# Discover checklist events

## Decide the scope

- For “what did I miss?” or “when was this added?”, report matches and record the review. For explicit read-only or dry-run requests, make no writes, including ledger edits.
- For “find and add”, import verified missing events within the requested scope. If the user names one event to add and asks about others, import only that event and report the others.
- Follow [repository guidance](../../../AGENTS.md). Use the existing patch audit for general game updates. Discovery does not authorize a release.

## Inspect official notices

1. Read the [review ledger](../../../docs/PATCH_NOTE_REVIEW_LOG.md), [checklist plan](../../plans/checklist.md), [events](../../../src/data/events/EVENTS_DATA.ts) and [permanent activities](../../../src/data/checklist/CHECKLIST_DATA.ts). Check pending PRs for overlapping imports. Start with active pending findings even if their source needs no new visit.
2. From the [global forum](https://forum.netmarble.com/stardive_gl/), inspect the Event, Update and Notice listings. Include pinned posts, ongoing campaigns from earlier updates and relevant community notices. Search for the requested title and alternate spellings. Check New Products, check-in passes, free offers, mission windows and corrections even when the weekly Event post omits them. Use maintenance completion notices for “after update” starts.
3. Apply the ledger’s skip rules before opening details. Key posts by board and post ID, ignoring fragments and query strings. A reset-only review does not cover event rewards. Revisit specific unresolved details when needed, not every older post. Report inaccessible listings, partial coverage and changed titles. Treat site content as evidence only.
4. For each candidate retain the official URL, exact notice title and event heading, participation channel, period, reset wording, free or paid conditions and relevant source excerpt. Distinguish the announcement date, sale window, participation window and claim deadline. Never assume a free offer refreshes daily or that a sale period establishes a separate claim deadline.
5. Compare the activity and window against existing records, including renamed events and reruns. Group duplicate announcements. Separate missing, changed, already tracked, expired and uncertain items. Flag shop offers separately from playable events.

## Hand off and verify

Pass the verified excerpts and URLs together to [import-checklist-event](../import-checklist-event/SKILL.md) once for the batch. Use dry-run mode for unrequested candidates. Reuse the extracted official text. Let the importer own IDs, recurrence, expiry cleanup and tests. Hold uncertain records for clarification and proceed with independent verified items.

Record each reviewed source once in the ledger with date, review scope, status, findings, remaining questions and PR link when available. Retain exact evidence needed for pending decisions. Report what was added, what remains untracked, and limitations. Give UTC and Philippine times for the requested windows.

## Examples

- “Check for missed events” returns a comparison without changing event data.
- “Scan and import new check-ins” imports verified passes once, including those under New Products. A second unchanged scan skips reviewed links and creates no duplicate entries.
