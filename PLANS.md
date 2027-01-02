# Product Plans

MSD Tracker helps Mongil: Star Dive players track collections, loadouts and checklist progress. This index owns global decisions, feature status, priorities, sequencing, dependencies, major milestones and release verification. Before product-facing work, read the affected feature plans and only applicable dependencies below. Skip feature plans for unrelated documentation or tooling.

## Feature Plans

- [Inventory](.agents/plans/inventory.md): Characters and Monsterlings are available; Artifacts are available; owned Equipment inventory is pending.
- [Assets](.agents/plans/assets.md): public Artifact, Character, Equipment, and Monsterling catalogs are available independently of owned inventory.
- [Loadouts](.agents/plans/loadouts.md): Community Loadouts adds opt-in D1 publishing for saved teams and snapshots. Portable code sharing remains deferred.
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

Create a plan only for evidenced roadmap items, durable decisions or resume-worthy completed work. Never invent or backfill history. Keep cross-feature rules concise here. Update this index only when its scope above or the roadmap changes. Avoid per-change logs.

Update the owning feature plan for substantial requirements, work state and durable product, workflow, permission, priority, scope, deferral or implementation decisions. Reuse existing plans. Link justified new ones here by exact path. Keep small standalone decisions in the relevant index entry. Follow the current request over conflicting plans and update them.

After product work, mark the item implemented, verified, deferred or pending. Check items only after implementation and verification. Manual testing may reopen them. Record major resume-worthy milestones here in a milestones section with concise technical scope and value, without inflated impact or invented metrics. Keep durable context for a fresh session. Omit transient handoffs, command output, debugging notes and scratch work.

## Release Checklist

- [x] Update this roadmap and relevant tests in the implementation change.
- [x] Verify `pnpm test`, `pnpm run check`, and `pnpm build`.
