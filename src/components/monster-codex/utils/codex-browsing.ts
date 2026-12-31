import { toTitleCase } from "common-utils-pkg";
import type { SourceId } from "@/data/monsterling-sources/MONSTERLINGS_SOURCE_DATA";
import type { MonsterCodexEntry } from "@/data/monsterlings/MONSTERLINGS_DATA";
import {
	REGION_ID_BY_REGION,
	REGIONS_DATA,
	type RegionId,
} from "@/data/regions/REGIONS_DATA";
import { matchesSearchText, normalizeSearchText } from "@/lib/search";

export type CodexBrowseFilters = {
	search: string;
	region: RegionId;
	selectedSources: SourceId[];
};

export const INITIAL_CODEX_BROWSE_FILTERS: CodexBrowseFilters = {
	search: "",
	region: REGION_ID_BY_REGION.ALL,
	selectedSources: [],
};

export const matchesMonsterlingFilters = (
	monsterling: MonsterCodexEntry,
	{ search, region, selectedSources }: CodexBrowseFilters,
) => {
	if (region !== REGION_ID_BY_REGION.ALL && monsterling.region_id !== region)
		return false;
	if (
		selectedSources.length &&
		!selectedSources.some((source) => monsterling.source_id.includes(source))
	)
		return false;

	if (!search) return true;
	const idMatch = normalizeSearchText(search).match(/^(?:no)?(\d+)$/);
	if (idMatch) {
		const id = Number(idMatch[1]);
		return id === monsterling.id || id === monsterling.display_id;
	}
	return matchesSearchText(monsterling.name, search);
};

// Region records are ordered for display, so their object keys aren't region IDs.
const REGIONS_BY_ID = Object.fromEntries(
	Object.values(REGIONS_DATA).map(({ id, region }) => {
		const name = id === REGION_ID_BY_REGION.LEGENDARY ? "legendary" : region;
		return [
			id,
			{ label: toTitleCase(name), slug: name.replaceAll(" ", "-") },
		] as const;
	}),
);

export const getMonsterlingRegion = (regionId: RegionId) =>
	REGIONS_BY_ID[regionId];
