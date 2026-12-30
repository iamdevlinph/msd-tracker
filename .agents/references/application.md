# Application code

## Feature structure

Keep `src/routes` thin and organize feature-owned code under `src/components/<feature>`: React components in `components`, hooks in `hooks`, and utilities or domain types in `utils`. Keep feature-owned code there even when stores, hydration, sync, or other features consume it. Use shared directories such as `src/lib` only for genuinely feature-agnostic code; cross-feature consumption alone does not make code shared. Shared UI is in `src/components/ui`, state in `src/stores` and `src/context`, game data in `src/data`, and assets in `public`. Organize each top-level game dataset under `src/data/<domain>/<DATASET>_DATA.ts` with its colocated dataset-validation test; keep coordinated Monsterling shards beside `MONSTERLINGS_DATA.ts`. Colocate tests and do not edit generated `src/routeTree.gen.ts`.

Do not reorganize features, routes, server boundaries, schemas, state patterns, or shared modules unless requested and approved. Keep entrypoints, controllers and commands to orchestration and composition. Pages and routes may keep framework exports, metadata, loading, guards, page-level state, minimal layout wrappers and imported child composition. Put child components, substantial sections and independently changeable UI such as filters, tables, forms and dialogs in descriptive feature-local component files. Keep domain logic out of pages. Extract hooks, schemas, data access, transformations and domain logic from presentation when independently testable **or** when they obscure the component's purpose. Name files for owned behavior. Avoid catch-all modules. Share UI only for cross-feature reuse or explicitly global primitives.

For every new or materially changed feature, implement and stabilize it, map each responsibility to its final file, extract independently understandable concerns, validate the decomposed implementation, then review the result under `AGENTS.md`. Identify concrete framework or tooling exceptions in the review. Keep tiny inseparable helpers or markup inline; do not create files solely to reduce line count or broaden unrelated fixes.

## Coding Style & Naming Conventions

Biome is authoritative: use tabs, double quotes, and organized imports. Follow nearby kebab-case file and directory names, preserving framework-mandated, contract-derived, and established dataset names. Use PascalCase for components, context providers and consumers, type aliases, interfaces, and enums, and follow `export const ComponentName = ...`. Name prop types after components, such as `CharacterFilterProps`, not `Props`. Keep identical configuration and behavior in one source of truth at the narrowest shared scope; create a separate implementation or instance only when scope, lifecycle, or behavior genuinely differs. Reuse existing constants, schemas, enums, shared types, domain values, Tailwind, `cn(...)`, and UI; add reusable values at their current source of truth. Forms use React Hook Form, Zod, and `Controller`. Validate form and server inputs explicitly, and refresh or invalidate relevant cached data after successful mutations.

Use intent-revealing domain names. A reader should understand what a variable contains or what a helper guarantees at the call site without opening its implementation. Avoid vague transformation names such as `normalized`, `processed`, `result`, or `data` when a value- or behavior-specific name is available.

Replace numeric literals that encode domain rules, limits, durations, units, or protocol values with descriptively named constants. Obvious structural values, such as basic indexes or empty-state values, may remain inline.

Prefer clear structure, and simplify or extract complex logic before relying on comments. Use comments to explain non-obvious purpose, constraints, invariants, tradeoffs, or workarounds, not to narrate statements.

Keep naming conventions consistent within each code-owned object, schema, type, and module. Use `snake_case` for app-owned domain/data record fields and serialized form/store records; use `camelCase` for functions, variables, React/framework props and APIs, state, other code-owned object properties, and ordinary local `const` bindings; use `PascalCase` for types/components; and use `UPPER_SNAKE_CASE` for module-level constants, enum members, and lookup keys. Preserve externally defined names at the boundary, then map them once to the project's internal convention.

Name custom hooks as `useThing`, higher-order components as `withThing`, local event-handler functions as `handleThing`, and code-owned callback props with an `onThing` prefix. Prefix boolean props, state, and variables with `is`, `has`, or `should` when the prefix accurately describes their meaning.

Promote repeated closed-set domain values used in production control flow to feature-owned readonly `as const` constants and derive their union types from those constants. Keep incidental presentation, browser, protocol, route, environment, and test-contract strings inline.

## Analytics

GA4 page views are automatic. For meaningful user actions, add a normalized name to `ANALYTICS_EVENTS` in `src/lib/analytics.ts` and call `ga.event(...)` at the action boundary. Track CRUD, resets, and high-signal feature use; async workflows emit attempt plus success or failure. Never send PII, user-authored text, tokens, search terms, or raw errors. Add behavioral tests for new events.
