# Repository Guidelines

MSD Tracker uses TanStack Start, React and TypeScript. Keep routes thin, code feature-owned and changes minimal and local to the request. Never edit generated `src/routeTree.gen.ts`.

## Agent Workflow

Before planning, check the full instruction chain and classify the task and validation. Read only matching guidance before work. Combine routes for mixed tasks and reassess when scope expands.

- Product work, including feature behavior tests, starts with `PLANS.md`, relevant global decisions, affected plans and named dependencies. Implement only the request. Preserve and semantically merge existing plans during initialization and reconciliation.
- For application code, related scripts and dataset edits or reviews, read `.agents/references/application.md` for structure, naming, forms and analytics. Skip for standalone test work. Never send PII, user text, tokens, search terms or raw errors to analytics.
- Test changes, automated regressions and validation requiring tests use `.agents/references/testing.md`. Visible UI or interaction changes use `.agents/skills/ui-style-preflight/SKILL.md` for precedent, accessibility and rendered checks. Visual regression requires both. Test-only and data-only work skip UI guidance. Styling alone skips testing detail. Unrelated tooling and documentation skip both.
- For reusable entity card, grid, picker or skill-strip sizing, read the shared UI rules and exclusions in `.agents/plans/site-experience.md`.

Before coding, inspect manifests, configuration, scripts and nearby files. Match existing conventions and reuse the narrowest shared owner. Do not introduce frameworks, abstractions, architectural changes or new paradigms without approval. If blocked by architecture, explain the constraint, propose the smallest viable change and wait for approval.

Review every completed feature for structure, correctness, maintainability and project conventions. Require independent review for high-risk changes under the global delegation policy.

## Build, Test, and Development Commands

- `pnpm dev` starts Vite on port 3000.
- `pnpm build` creates the production bundle and runs TypeScript checks.
- `pnpm test` runs the Vitest suite once.
- `pnpm run check` runs both Biome formatting and linting checks.

Select the smallest documented check for the changed behavior and concrete risks. Run focused tests after changing tested behavior. Exercise real production paths. Source text, string or regex matches, snapshots, symbol counts and copied decision logic cannot prove functionality. Assert text only when it is the contract. Broaden checks only for route, schema, server or shared-state impact, failures or explicit release requirements.

## Instruction Maintenance

Keep universal rules, critical safeguards and concise routing here. Use nested instructions only for genuine subtree rules. Give conditional detail one owner and route by trigger, exact path, timing, exclusions and dependencies. Reserve `.agents/skills/<skill-name>/SKILL.md` for repeatable Codex workflows. Require valid YAML with `name` and trigger-focused `description`, explicit read conditions for each owned reference and validation after skill changes.

`TEMPLATE_AGENTS.md` is a staged reference. On refresh, reconciliation required, sync or mark-applied requests, use the global `$codex-kit-reconcile-agents` skill. Preserve local exceptions and other tools' routes and state. Merge shared guidance once without managed markers. Validate before marking only the active kit applied. Keep tool settings global and project rules out of the template.

## Official Game Updates

When the user asks to check for new, upcoming or missed events, follow [discover-checklist-events](.agents/skills/discover-checklist-events/SKILL.md) even if they mention a recent update. These requests authorize importing verified checklist events and releasing the batch to `main` by default. Honor any narrower scope or limits on writes or merging.

For supplied notices, corrections, dry runs or expiry cleanup, follow [import-checklist-event](.agents/skills/import-checklist-event/SKILL.md). Respect read-only scope.

“Check for updates”, “what’s new in the updates” and latest patch requests mean the official Netmarble Update board unless another subject is explicit. Read [the review ledger](docs/PATCH_NOTE_REVIEW_LOG.md) first and follow its audit and schedule reporting workflow. Default writes cover the audit and confirmed checklist corrections in a task PR only. Other dataset edits require separate authorization. Honor summary-only or read-only limits. Never merge or deploy without authorization.

## Persistence & Drive Sync

Google Drive backups are manually allowlisted in `src/components/account/google/utils/drive-sync.ts`; Zustand fields do not sync automatically. For durable user data changes, backup selection, normalization, timestamps or sync conflicts, follow `.agents/skills/google-drive-backup/SKILL.md`. If sync intent is unclear, ask the user before including or omitting the field.

## Commit & Pull Request Guidelines

Read `.agents/skills/release/SKILL.md` only for requested or required release or deployment work. Follow it for every authorized production update to `main`, including routine checklist/data releases and explicitly requested direct commits. No separate development branch is needed. Never bump application versions for unmerged work or conflate them with `CURRENT_GAME_VERSION`.

Use short imperative commits. Reference issues with `Close #<number>` or `(#<number>)`. PRs should explain changes, link issues, list verification, and include evidence for visible UI work.

## Security & Agent Workflow

Copy `.env.sample` locally; never commit secrets. Preserve user changes and unrelated dirty state; never revert them without an explicit request. Never run destructive Git commands such as `git reset --hard` or `git checkout --` without explicit approval. Use approved editing and search tools.

Do not change dependencies, global tools or the environment without approval. Pin approved dependencies with `pnpm add -E` (`--save-exact`). Do not inspect, generate, migrate or query databases unless required by the task. Update schemas before generating migrations or derived types. Never manually edit generated migrations or snapshots unless requested. Merges to `main` deploy automatically. Never deploy manually.

## Completion

After substantial tasks, quietly review avoidable investigation, repeated checks, excess context, delegation and fragmented commits. Reuse unchanged evidence unless risk or required validation warrants a rerun. Consider cheaper models or effort only within policy and user settings while preserving quality, reviews, checks and safety. Apply proven improvements in scope or propose them. Skip routine logs and guidance edits. Report findings only if actionable or requested. Use reliable task-level time, token or cost data only. Label estimates and their basis. Never guess or run extra measurements.

Completion reports must concisely state changed files and behavior, verification commands and results or suggested manual checks, relevant `PLANS.md` status, and whether the change is template-level; for template-level changes, identify the target section in the canonical `iamdevlinph/codex-kit` root `TEMPLATE_AGENTS.md` and exact addition or replacement. Explain the change and flag publication before adoption elsewhere.

## Image Assets

Paste game PNGs into `assets/images-source/` and run `pnpm images:convert`; generated WebP files belong in `public/images/` and are referenced with `.webp` paths. Run `pnpm images:check` before committing or building. Do not edit the manifest or generated WebPs manually; PNG loadout exports are intentionally preserved.
