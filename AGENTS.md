# Repository Guidelines

## Project Structure & Module Organization

This is a TanStack Start React/TypeScript app. Keep `src/routes` thin and organize feature-owned code under `src/components/<feature>`: React components in `components`, hooks in `hooks`, and utilities or domain types in `utils`. Keep feature-owned code there even when stores, hydration, sync, or other features consume it. Use shared directories such as `src/lib` only for genuinely feature-agnostic code; cross-feature consumption alone does not make code shared. Shared UI is in `src/components/ui`, state in `src/stores` and `src/context`, game data in `src/data`, and assets in `public`. Organize each top-level game dataset under `src/data/<domain>/<DATASET>_DATA.ts` with its colocated dataset-validation test; keep coordinated Monsterling shards beside `MONSTERLINGS_DATA.ts`. Colocate tests and do not edit generated `src/routeTree.gen.ts`.

Follow nearby architecture, naming, and file organization; keep files focused, and do not reorganize features, routes, server boundaries, schemas, state patterns, or shared modules unless requested and approved. Keep routes and page entrypoints to framework exports, loading, guards, page-level state, minimal layout wrappers, and imported child composition. Move child components, substantial UI sections, and independently testable hooks, schemas, data access, transformations, or domain logic to descriptive feature-local files when they obscure the parent’s primary responsibility. Keep established feature `components`, `hooks`, and `utils` directories focused through intent-revealing filenames rather than using them as unowned dumping grounds.

For every new or materially changed feature, implement and stabilize it, map each responsibility to its final file, extract independently understandable concerns, validate the decomposed implementation, then hand it to `code-reviewer` for structural review. Name any concrete framework or tooling exception in the handoff. Keep tiny inseparable helpers or markup inline; do not create files solely to reduce line count or broaden unrelated fixes.

## Build, Test, and Development Commands

- `pnpm dev` starts Vite on port 3000.
- `pnpm build` creates the production bundle and runs TypeScript checks.
- `pnpm test` runs the Vitest suite once.
- `pnpm run check` runs both Biome formatting and linting checks.

Select validation from the changed observable behavior and concrete failure risk. Run the smallest documented `pnpm` check that establishes correctness, then report the command and result. Run broader checks only when route, schema, server, or shared-state impact, a failure, or an explicit release requirement justifies them; availability or speed alone does not. Do not change dependencies, global tools, or the environment without approval. When dependency changes are approved, pin exact versions with `pnpm add -E` (`--save-exact`). Do not inspect, generate, migrate, or query databases unless the task requires it. Merges to `main` deploy automatically; do not deploy manually.

## Coding Style & Naming Conventions

Biome is authoritative: use tabs, double quotes, and organized imports. Follow nearby kebab-case file and directory names, preserving framework-mandated, contract-derived, and established dataset names. Use PascalCase for components, context providers and consumers, type aliases, interfaces, and enums, and follow `export const ComponentName = ...`. Name prop types after components, such as `CharacterFilterProps`, not `Props`. Keep identical configuration and behavior in one source of truth at the narrowest shared scope; create a separate implementation or instance only when scope, lifecycle, or behavior genuinely differs. Reuse existing constants, schemas, enums, shared types, domain values, Tailwind, `cn(...)`, and UI; add reusable values at their current source of truth. Forms use React Hook Form, Zod, and `Controller`. Validate form and server inputs explicitly, and refresh or invalidate relevant cached data after successful mutations.

Use intent-revealing domain names. A reader should understand what a variable contains or what a helper guarantees at the call site without opening its implementation. Avoid vague transformation names such as `normalized`, `processed`, `result`, or `data` when a value- or behavior-specific name is available.

Replace numeric literals that encode domain rules, limits, durations, units, or protocol values with descriptively named constants. Obvious structural values, such as basic indexes or empty-state values, may remain inline.

Prefer clear structure, and simplify or extract complex logic before relying on comments. Use comments to explain non-obvious purpose, constraints, invariants, tradeoffs, or workarounds, not to narrate statements.

Keep naming conventions consistent within each code-owned object, schema, type, and module. Use `snake_case` for app-owned domain/data record fields and serialized form/store records; use `camelCase` for functions, variables, React/framework props and APIs, state, other code-owned object properties, and ordinary local `const` bindings; use `PascalCase` for types/components; and use `UPPER_SNAKE_CASE` for module-level constants, enum members, and lookup keys. Preserve externally defined names at the boundary, then map them once to the project's internal convention.

Name custom hooks as `useThing`, higher-order components as `withThing`, local event-handler functions as `handleThing`, and code-owned callback props with an `onThing` prefix. Prefix boolean props, state, and variables with `is`, `has`, or `should` when the prefix accurately describes their meaning.

Promote repeated closed-set domain strings used in production control flow to feature-owned readonly `as const` constants and derive their union types from those constants; keep incidental presentation, browser, protocol, route, environment, and test-contract strings inline.

## Reusable Entity Cards

Use `ENTITY_CARD_SIZE` from `src/components/shared/entity-card-constants.ts` for reusable CharacterCard and ArtifactCard 120×120 outer dimensions and MonsterlingCard 120px portrait/height. Monsterling full and compact widths remain 330px and 162px. Use the shared `EntityCardGrid` for applicable collection grids, add dialogs, and entity pickers; it keeps fixed card-width columns, 12px (`gap-3`) spacing, and left-aligned partial rows, with explicit `itemWidth` for full Monsterling cards. Character skill strips align to the 120px card width, including exports. Preserve badges, focus rings, and trait columns. Exclude specialized 112px saved-loadout/editor tiles, Codex and link-chain tiles, 50px dialog thumbnails, and equipment cards from this sizing contract.

## Agent Workflow

Before planning, classify the requested work and required validation, then load only the matching project guidance. Reclassify when discovery expands the affected domains. Test changes, automated-regression work, or validation that requires tests must read `.agents/references/testing.md` and must not load UI guidance unless visible UI is also affected. Visible UI work must follow `.agents/skills/ui-style-preflight/SKILL.md` and must not load testing guidance unless tests or automated regression work are in scope. Visual-regression work loads both. Unrelated documentation or tooling loads neither. Load detailed release or deployment guidance only when that operation is requested or required.

Before code changes, inspect manifests, configuration, scripts, and nearby files for the actual stack and conventions. Keep changes minimal, localized, and limited to the request; do not introduce frameworks, abstractions, architecture changes, or project paradigms without approval. Work within existing architecture. If it prevents safe completion, explain the blocker, propose the smallest viable change, and wait for approval rather than bypassing it. Update schemas before generating migrations or derived types, and do not manually edit generated migrations or snapshots unless requested.

When UI appearance or interaction changes, follow `.agents/skills/ui-style-preflight/SKILL.md` to inspect and reuse the closest shipped analogue, resolve unclear or conflicting precedent with the user, and compare rendered behavior when tooling permits.

For new or materially changed user-facing interfaces, preserve accessibility as a baseline and verify changed interaction paths with practical accessibility tooling and manual keyboard/focus checks when available. Report unavailable checks and known limitations.

Keep `AGENTS.md` focused on durable, always-applicable repository guidance. Add project skills under `.agents/skills/<skill-name>/SKILL.md` only for concrete, repeatable task-specific workflows, and avoid duplicating detailed instructions between this file and a skill. Keep critical safety, authorization, destructive-operation, database, and deployment restrictions here. Every project skill must have valid YAML frontmatter with a clear `name` and trigger-focused `description`, and must be validated after creation or modification.

Account for the complete root-to-working-directory instruction chain. Do not add nested `AGENTS.md` files merely to reduce root size; use them only for guidance that genuinely applies to that subtree. Keep each detailed rule in one authoritative document where practical, with concise root routing rather than duplicated procedures.

`TEMPLATE_AGENTS.md` is a staged codex-kit reference, not active guidance. When it is refreshed or `codex-kit project status` requires reconciliation, use the global `$codex-kit-reconcile-agents` skill; preserve local rules, keep project-specific content out of the template, avoid managed markers, and mark applied only after validation. Updating `AGENTS.md` does not update the packaged template automatically.

## Official Game Updates

When the user asks to check for new or missed events, follow [discover-checklist-events](.agents/skills/discover-checklist-events/SKILL.md) even if they mention a recent update. These requests authorize importing verified checklist events and releasing the batch to `main` by default. Honor any narrower scope or limits on writes or merging.

In MSD Tracker, requests such as "check for updates", "what's new in the updates", "check the latest patch notes", or equivalent wording refer to official game update notices on the [Netmarble Update board](https://forum.netmarble.com/stardive_gl/list/8/1), unless the user explicitly refers to software dependencies or another subject. Read [the patch-note review ledger](docs/PATCH_NOTE_REVIEW_LOG.md) first and follow its audit workflow. Review new, revised, incomplete, or relevant unresolved notices; summarize new game changes and their impact on tracked data, especially checklist resets, availability, and season boundaries. Record the audit and apply confirmed checklist schedule corrections in a task-scoped PR (reuse an appropriate open PR); report other dataset changes as recommendations unless separately authorized. Include a before/after schedule table for changed checklist items, with UTC and Philippine time where applicable. An explicit summary-only or read-only request overrides the default writes. Never merge or deploy without authorization.

## Planning

Read the root `PLANS.md` index before product-facing work, then load only the owning feature plan and named cross-feature dependencies. Implement only the current request. Preserve the root index and feature plans during initialization and template reconciliation, semantically merging durable content instead of replacing it. Create a plan only when repository evidence contains real roadmap items, durable decisions, or resume-worthy completed work; never invent or backfill speculative history. Record durable requirements and product, workflow, permission, priority, scope, deferral, or implementation decisions in the owning feature plan. Update the root only for cross-feature context, status, dependencies, priorities, or release verification. After product work, mark the item implemented, verified, deferred, or pending; check items only after implementation and verification, and allow manual testing to revert them. Record major resume-worthy milestones with concise technical scope and value, without invented impact or metrics. Keep durable context for a fresh session, but omit transient handoff state, command output, debugging notes, and scratch work. If plan guidance conflicts with the current request, follow the request and update the owning plan.

## Persistence & Drive Sync

Google Drive backups are manually allowlisted in `src/components/account/google/utils/drive-sync.ts`; Zustand fields do not sync automatically. For new or changed durable user data, follow `.agents/skills/google-drive-backup/SKILL.md`. If sync intent is unclear, ask the user before including or omitting the field.

## Analytics

GA4 page views are automatic. For meaningful user actions, add a normalized name to `ANALYTICS_EVENTS` in `src/lib/analytics.ts` and call `ga.event(...)` at the action boundary. Track CRUD, resets, and high-signal feature use; async workflows emit attempt plus success or failure. Never send PII, user-authored text, tokens, search terms, or raw errors. Add behavioral tests for new events.

## Commit & Pull Request Guidelines

For every authorized production update to `main` (including routine checklist/data releases and explicitly requested direct commits), follow `.agents/skills/release/SKILL.md` for semantic versioning, changelog, safe branch updates, and deployment verification. Do not bump application versions for unmerged work or conflate them with `CURRENT_GAME_VERSION`. No separate development branch or manual deployment is required.

Use short imperative commits. Reference issues with `Close #<number>` or `(#<number>)`. PRs should explain changes, link issues, list verification, and include evidence for visible UI work.

## Security & Agent Workflow

Copy `.env.sample` locally; never commit secrets. Preserve user changes and unrelated dirty state; never revert them without an explicit request. Never run destructive Git commands such as `git reset --hard` or `git checkout --` without explicit approval. Use `apply_patch` for manual edits, and prefer `rg` and `rg --files` for searches.

Completion reports must concisely state changed files and behavior, verification commands and results or suggested manual checks, relevant `PLANS.md` status, and whether the change is template-level; for template-level changes, identify the packaged template section and exact addition or replacement.

## Image Assets

Paste game PNGs into `assets/images-source/` and run `pnpm images:convert`; generated WebP files belong in `public/images/` and are referenced with `.webp` paths. Run `pnpm images:check` before committing or building. Do not edit the manifest or generated WebPs manually; PNG loadout exports are intentionally preserved.
