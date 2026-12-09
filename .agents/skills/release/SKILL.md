---
name: release
description: Prepare and complete authorized MSD Tracker main-branch production updates, automatically assign one semantic application version and update the changelog, and reuse versions for failed deployment retries.
---

# Release

Invoke for requests authorizing production changes, such as "merge to main", "promote to main", "apply to main", "release to production", or explicit direct commits to main. Do not invoke for ordinary development, open-PR-only work, or game update queries without production authorization.

MSD Tracker uses main as the production branch. Do not introduce a develop branch, a release service, tags, or a second deployment pipeline. Use the existing task branch/PR when present; for explicitly authorized direct commits, include version preparation in the task commit where possible. Follow AGENTS.md and never bypass branch protection or force-push.

## Prepare the release

1. Read live main and candidate refs, inspect the complete intended diff, and reconcile any main changes before promoting. Check open PRs for the task; do not include unrelated changes.
2. Read package.json and CHANGELOG.md. Inspect GitHub and Cloudflare production deployment evidence to identify the last successfully deployed application version and its commit. A preview build or merged commit alone is not proof of production deployment.
3. Classify the entire unreleased product batch using the highest applicable bump: major for breaking changes, minor for backward-compatible features, patch for bug fixes, UI refinements and official game-data/checklist updates. Documentation, tests and formatting alone require no bump. If no changes and no failed deployment exist, do not create a release. The initial versioned release is 1.0.0.
4. Use package.json as the sole application version source. Run `node scripts/bump-version.mjs <major|minor|patch> [last-deployed-version]` on the candidate, choosing the bump automatically from the diff. If no shell is available, apply the same SemVer arithmetic directly to package.json. Update CHANGELOG.md once for the assigned version with date and concise release summary. Never change CURRENT_GAME_VERSION or persisted-store schema versions for an application release.
5. Run the smallest relevant focused tests, then required release checks under AGENTS.md. Review the version/changelog diff and the application build, including the candidate's deployed build-identity endpoint and version label when practical. Use existing CI as verification when available. Do not bypass required checks or promote known failing application code. Report missing verification or other blockers.
6. Complete the authorized merge or non-force main update in the same task where safe. Recheck the exact candidate and main HEAD before promotion, and verify that the main result includes the version and intended changes. Main automatically deploys through Cloudflare; do not deploy manually. Report the version, commit, merge status, verification and production deployment status separately.

## Retry failed releases

- If the assigned version has never successfully deployed, reuse it and update its existing changelog entry. Do not automatically bump it again for corrections.
- If newly added scope requires a higher bump, calculate from the last successfully deployed version using the optional script base version.
- If the assigned version already deployed successfully, subsequent product changes require a new version.
- If production release evidence is uncertain, report the uncertainty instead of guessing or incrementing unnecessarily.

Keep build detection independent of SemVer: changes to deployed application inputs can produce a new build ID even at the same application version. No automatic reload of open pages.
