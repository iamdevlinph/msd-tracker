# Repository Guidelines

MSD Tracker uses TanStack Start, React and TypeScript. Keep routes thin, code feature-owned and changes minimal and local to the request. Never edit generated `src/routeTree.gen.ts`.

## Agent Workflow

Before planning, check the root-to-directory instruction chain and classify work and validation. Read only matching guidance before work. Combine routes for mixed tasks and reassess when scope expands.

- Product work and feature behavior tests require `PLANS.md`, relevant global decisions, affected plans and applicable dependencies.
- For application code, related scripts and datasets (edits or reviews), read `.agents/references/application.md`. Skip for standalone tests. Never send PII, user text, tokens, search terms or raw errors to analytics.
- Test changes, automated regression work and validation needing tests require `.agents/references/testing.md`. Visible UI or interaction changes require `.agents/skills/ui-style-preflight/SKILL.md`. Visual regression requires both. Otherwise test-only and data-only work skip UI guidance, styling alone skips testing detail and unrelated tooling or documentation skips both.
- For reusable entity card, grid, picker or skill-strip sizing, read the rules and exclusions in `.agents/plans/site-experience.md`.

Before coding, inspect manifests, configuration, scripts and nearby files. Follow stronger local rules and existing conventions. Reuse the narrowest shared owner. Major reorganization, core refactors, new frameworks, abstractions, architecture or paradigm changes need explicit approval. Escalate blockers. If architecture prevents safe work, explain why, propose the smallest viable change and wait for approval.

Review every completed feature for structure, correctness, maintainability and project conventions. Require independent review for high-risk changes under the global delegation policy.

## Build, Test, and Development Commands

`pnpm dev` starts Vite on port 3000. `pnpm build` bundles production and checks types. `pnpm test` runs Vitest once. `pnpm run check` checks Biome formatting and lint.

Run the smallest existing check that verifies changed behavior and concrete risks. Test changed contracts and regressions through the narrowest real production path. Run focused tests after changing tested behavior. Source reads, string or regex matches, snapshots, symbol counts and copied logic cannot prove functionality. Assert text only when it is the contract. Broaden checks only for shared impact, failures or explicit release requirements.

## Instruction Maintenance

Treat `TEMPLATE_AGENTS.md` as staged. For initialization, template refresh, `reconciliation required` status, explicit rechecks, sync or mark-applied requests, first read `.agents/references/instructions.md` and use global `$codex-kit-reconcile-agents`. Validate before marking only the active kit applied. Otherwise read that reference only before instruction or skill changes or reusable proposals.

## Official Game Updates

For new, upcoming or missed event checks, follow [discover-checklist-events](.agents/skills/discover-checklist-events/SKILL.md) even if an update is mentioned. By default these checks authorize verified checklist imports and batch release to `main`. Respect narrower scope, write and merge limits.

For supplied notices, corrections, dry runs or expiry cleanup, follow [import-checklist-event](.agents/skills/import-checklist-event/SKILL.md). Respect read-only scope.

“Check for updates”, “what’s new in the updates” and latest patch requests mean the official Netmarble Update board unless another subject is explicit. Follow [the review ledger](docs/PATCH_NOTE_REVIEW_LOG.md) first for audits and schedule reports. Default writes cover only the audit and confirmed checklist corrections in a task PR. Other dataset edits require separate authorization. Honor summary-only and read-only limits. Never merge or deploy without authorization.

## Persistence & Drive Sync

Google Drive backups are manually allowlisted in `src/components/account/google/utils/drive-sync.ts`; Zustand fields do not sync automatically. For durable user data changes, backup selection, normalization, timestamps or sync conflicts, follow `.agents/skills/google-drive-backup/SKILL.md`. If sync intent is unclear, ask the user before including or omitting the field.

## Commit & Pull Request Guidelines

Only for requested or required releases or deployments, read `.agents/skills/release/SKILL.md` and the Release Checklist in `PLANS.md`. This includes authorized `main` updates, routine checklist/data releases and explicitly requested direct commits to `main`. No development branch required. Never bump application versions for unmerged work or conflate them with `CURRENT_GAME_VERSION`.

Use short imperative commits. Reference issues with `Close #<number>` or `(#<number>)`. PRs should explain changes, link issues, list verification, and include evidence for visible UI work.

## Security & Agent Workflow

Copy `.env.sample` locally; never commit secrets. Preserve user changes and unrelated dirty state; never revert them without an explicit request. Never run destructive Git commands such as `git reset --hard` or `git checkout --` without explicit approval. Use approved editing and search tools.

Do not change dependencies, global tools or the environment without approval. Pin approved dependencies with `pnpm add -E` (`--save-exact`). Do not inspect, generate, migrate or query databases unless required by the task. Update schemas before generating migrations or derived types. Never manually edit generated migrations or snapshots unless requested. Merges to `main` deploy automatically. Never deploy manually.

## Completion

After substantial tasks, quietly review avoidable investigation, repeated checks, excess context, delegation and fragmented commits. Reuse evidence while inputs and environment match unless risk or required validation warrants a rerun. Consider cheaper models or effort only within policy and user settings while preserving quality, reviews, checks and safety. Apply lessons going forward. Consolidate proven improvements in the owning guidance when in scope, otherwise propose them. Skip routine logs and guidance edits. Report only actionable or requested findings. Use reliable task-level time, token or cost data only. Label estimates and their basis. Never guess or run extra measurements.

Concisely report changed files and behavior, approved verification commands and results or suggested manual checks, relevant `PLANS.md` status and whether changes are template-level. For reusable changes give the canonical section, exact addition or replacement and publication steps per Instruction Maintenance.

## Image Assets

Paste game PNGs into `assets/images-source/` and run `pnpm images:convert`; generated WebP files belong in `public/images/` and are referenced with `.webp` paths. Run `pnpm images:check` before committing or building. Do not edit the manifest or generated WebPs manually; PNG loadout exports are intentionally preserved.
