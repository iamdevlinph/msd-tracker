# Product Plans

This index owns global decisions, cross-feature status, priorities, dependencies, major milestones and release verification. Before product-facing work, read the affected feature plans and only applicable dependencies below. Skip feature plans for unrelated documentation or tooling.

## Feature Plans

- [Inventory](.agents/plans/inventory.md): Characters and Monsterlings are available; Artifacts are available; owned Equipment inventory is pending.
- [Assets](.agents/plans/assets.md): public Artifact, Character, and Equipment catalogs are available independently of owned inventory.
- [Loadouts](.agents/plans/loadouts.md): Loadouts and inventory integration are available; portable loadout code sharing is deferred.
- [Checklist](.agents/plans/checklist.md): checklist and event tracking are available.
- [Account](.agents/plans/account.md): account and Google Drive behavior are available, with automated verification of destructive confirmation behavior still pending.
- [Site Experience](.agents/plans/site-experience.md): Home, SEO, and configurable navigation are available; application update detection and release versioning are implemented, with deployed verification pending; collection-grid standardization is pending.

## Cross-Feature Dependencies

- Durable feature data or Google Drive changes require the [Account plan](.agents/plans/account.md) and every affected feature plan.
- Loadout inventory integration requires both the [Loadouts plan](.agents/plans/loadouts.md) and [Inventory plan](.agents/plans/inventory.md).
- Shared UI or navigation work requires the [Site Experience plan](.agents/plans/site-experience.md) and every affected feature plan.
- Owned Equipment work requires both the [Inventory plan](.agents/plans/inventory.md) and [Assets plan](.agents/plans/assets.md).
- Visual-regression work follows the testing and UI routing in `AGENTS.md` in addition to the affected feature plan.

## Plan maintenance

Create a plan only when repository evidence contains real roadmap items, durable decisions, or resume-worthy completed work; never invent or backfill speculative history. Record durable requirements and product, workflow, permission, priority, scope, deferral, or implementation decisions in the owning feature plan. Update this index only when its global scope changes. Link new feature plans here. After product work, mark the item implemented, verified, deferred, or pending; check items only after implementation and verification, and allow manual testing to revert them. Record major resume-worthy milestones with concise technical scope and value, without invented impact or metrics. Keep durable context for a fresh session, but omit transient handoff state, command output, debugging notes, and scratch work. If plan guidance conflicts with the current request, follow the request and update the owning plan.

## Release Checklist

- [x] Update this roadmap and relevant tests in the implementation change.
- [x] Verify `pnpm test`, `pnpm run check`, and `pnpm build`.
