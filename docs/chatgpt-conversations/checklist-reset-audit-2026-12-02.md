# Checklist reset audit — 2026-12-02

## Current state

- Repository: iamdevlinph/msd-tracker
- Branch: fix/checklist-reset-audit-2026-12-02; base: main at 21dca5174884e38e21990af4f15074269bcb1a45
- PR: [#28](https://github.com/iamdevlinph/msd-tracker/pull/28), open; verify latest head and CI on GitHub.
- Goal: fix verified checklist timers and document reviewed official notices.
- Changes: Wednesday Legendary Conquest anchor, Race name, focused dataset and UTC scheduling regression tests, checklist plan and [review ledger](../PATCH_NOTE_REVIEW_LOG.md).
- Verification: source and schedule inspected; focused Vitest, Biome and image checks require repository runtime/CI. Do not treat this as a passing test result.
- Follow-up: root AGENTS.md now routes natural-language update checks to the review ledger, including before/after schedule tables. The preceding commit e8e690e passed [autofix.ci run 248](https://github.com/iamdevlinph/msd-tracker/actions/runs/46686775290); this documentation commit still requires its own status inspection. Full Vitest verification is not established.
- Follow-up: removed noticeUrl from Race and Legendary Conquest at user request; retain source URLs in the review ledger and all reset anchors. The user explicitly authorized merging PR #28 into main after the changes are complete.
- Pending: review PR checks and manually verify Wednesday countdown; Race availability, seasonal anchors, and weekly Sanctum tickets remain unresolved in ledger.
- Preserve IDs and completion records; do not merge or deploy without explicit approval. Recheck latest PR head and actual CI before continuing.
