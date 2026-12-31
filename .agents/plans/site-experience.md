# Site Experience Plan

Read this plan for Home, SEO, navigation-wide presentation, or Shared UI behavior. Do not load it for feature-local work that does not change these cross-site concerns. Also read each affected feature plan when Shared UI or navigation changes alter feature behavior or presentation.

## Home Dashboard: Available

- [x] Welcome users and link the available tracker features.
- [x] Show linked counts for owned characters, owned monsterlings, cleared codex entries, and loadouts.
- [x] Hide the optional roadmap section when no upcoming features are configured.
- [x] Link the public Artifact, Character, Equipment, and Monsterling catalogs from the Home feature grid without adding ownership statistics.

## SEO: Available

- [x] Add player-focused titles, descriptions, canonicals, social metadata, and visible H1 copy for public tracker pages.
- [x] Use `<Page> - Mongil: Star Dive Tracker` route titles with concise page-specific H1 copy.
- [x] Prevent unfinished and account routes from being indexed.
- [x] Publish a sitemap, crawler directive, branded manifest, and home WebSite structured data.
- [x] Publish the Artifact, Character, Equipment, and Monsterling catalogs through public metadata and the sitemap.

## Navigation: Available

- [x] Group the public Artifact, Character, Equipment, and Monsterling catalogs under Assets after Monsterlings and before Others.
- [x] Let users hide the Assets group or any catalog child from Settings, retain child choices independently, visually mark unchecked options, and suppress groups with no visible children.

- [x] Standardize reusable entity cards at 120px and adopt one `EntityCardGrid` for owned collections, public catalogs, add dialogs, and loadout pickers, with consistent 12px gaps and 20px filter-to-grid spacing; preserve Codex and link-chain specializations.
  - Use `ENTITY_CARD_SIZE` from `src/components/shared/entity-card-constants.ts` for reusable CharacterCard and ArtifactCard 120×120 outer dimensions and MonsterlingCard 120px portrait/height. Monsterling full and compact widths remain 330px and 162px. Use the shared `EntityCardGrid` for applicable collection grids, add dialogs, and entity pickers; it keeps fixed card-width columns, 12px (`gap-3`) spacing, and left-aligned partial rows, with explicit `itemWidth` for full Monsterling cards. Character skill strips align to the 120px card width, including exports. Preserve badges, focus rings, and trait columns. Exclude specialized 112px saved-loadout/editor tiles, Codex and link-chain tiles, 50px dialog thumbnails, and equipment cards from this sizing contract.

## Shared UI: Available

- [x] Publish a public privacy policy at `/privacy` linked from the sidebar, Account, Settings and the analytics prompt. Keep GA4 off until explicit browser opt-in, discard earlier actions and let visitors withdraw in Settings. Consent is local to the browser and independent of Drive sync.
- [ ] Verify the implemented application update banner and release version label in a deployed build, including desktop/mobile visibility, five-minute snooze, stable build confirmation, explicit refresh, and protection of active Drive sync/submissions. Keep application versioning independent of game versioning and use the main-branch release skill.
- [x] Ignore punctuation, symbols, spacing, and letter case consistently across user-facing searches while preserving Unicode letters and numbers.
- [x] Provide clear buttons and Escape-to-clear behavior for standalone search inputs.
- [x] Use reusable `FilterButtonGroup` and `FilterToggleButton` controls for selectable collection dimensions, with labelled plain button groups for sort and standalone Clear actions.
- [x] Focus the active collection or picker search with Ctrl+K or Cmd+K and show the platform shortcut in its placeholder.
- [x] Copy or download fixed-layout images of the filtered Characters, Monsterlings, Artifacts, and pinned Link Chains collections with filter context and site branding.
- [ ] Standardize character, Monsterling, codex, and picker collections on fixed-width, left-to-right product grids with consistent gaps and left-aligned incomplete rows across breakpoints.
