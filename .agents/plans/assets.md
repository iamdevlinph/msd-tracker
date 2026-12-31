# Assets Plan

Read this plan for public game-asset catalogs that are independent of player ownership. Read the Inventory plan as well when adding owned-state behavior.

- [x] Standardize public Character, Artifact, and Monsterling catalog cards at 120×120 through the shared 12px-gap, left-aligned fixed-width entity grid, independent of Equipment card sizing.

## Artifact Catalog: Available

- [x] Publish the five elementless Tier 5 artifacts added with Blooming Winter Daisy.
- [x] Add M.A.D's Tier 5 Fire Assassin artifact, Out-of-Control Bomb Maniac.
- [x] Show every available artifact in a responsive fixed-card grid, including the Tier 4 Support artifact Celestial Halo of Protection with its intentionally shared Celestial Halo artwork.
- [x] Reuse artifact search, element, class, and tier filters; sort by name A–Z/Z–A or tier 3–5/5–3 with A–Z name tie-breaking and Tier 5–3 as the default.
- [x] Publish the catalog through the Assets navigation group, Home, SEO metadata, and the sitemap.
- [x] Keep the catalog independent of owned-artifact inventory and persistence.

## Character Catalog: Available

- [x] Show Blooming Winter alongside the original Daisy and include Penny's first costume portrait and full artwork.
- [x] Open full character and costume artwork from catalog cards, with a portrait fallback when full costume artwork is unavailable.

- [x] Add Chloe's first costume portrait and M.A.D as a Tier 5 Fire Assassin.
- [x] Show every published character and standalone variant in a fixed-card, left-aligned catalog while keeping costumes as alternate portraits.
- [x] Reuse character search, element, class, and Tier 4/5 filters; sort by name A–Z/Z–A or tier 4–5/5–4 with deterministic name and ID tie-breaking and name A–Z as the default.
- [x] Publish the catalog through the Assets navigation group, Home, SEO metadata, and the sitemap.
- [x] Keep the catalog independent of owned-character inventory and persistence.

## Monsterling Catalog

- [x] List every species at `/monsterling-catalog` with its number and region. Use the Monsterling card portrait with a uniform Tier 5 background for display only. Keep ownership, favorites, completion, and personal progress filters out of the catalog.
- [x] Share the Codex region tabs, multi-source filter, name and exact ID search, and details dialog. Keep the two pages’ filters independent.
- [x] Link to the displayed number and region, such as `?id=1&region=events` or `?id=1&region=legendary`. An ID alone selects the unique internal ID. A mismatched region leaves the catalog open. Mutation navigation updates the link and closing the dialog returns to the filtered list.
- [x] Include the catalog in Assets, navigation settings, Home, SEO metadata, and the sitemap.

## Equipment Catalog: Available

- [x] Complete Heart of Eternal Frost as the five-star variant of Ice Heart. Touch of Eternal Frost (ID 82) shares the Touch of Frost artwork. Great Sage's Touch remains ID 95.
- [x] Add the Tier 5 Lord of Scrap Mountain and Ironblood Enforcer sets, including both published Ironblood 2-piece effects.
- [x] Show every equipment set in one responsive row with its pieces in canonical slot order and its published set effects.
- [x] Search by set name, piece name, or any set effect description, filter by Tier 4 or Tier 5, and sort sets by name A–Z/Z–A or tier 4–5/5–4 with A–Z set-name tie-breaking.
- [x] Publish the catalog through the Assets navigation group, Home, SEO metadata, and the sitemap.
- [x] Show Assets, Artifacts, Characters, and Equipment in navigation by default, with independent persisted visibility controls in Settings.
- [x] Keep the catalog independent of owned-equipment inventory and persistence.
