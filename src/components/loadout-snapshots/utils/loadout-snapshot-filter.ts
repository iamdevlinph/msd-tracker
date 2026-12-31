import {
	type ConquestDifficulty,
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotConquestBossId,
	type LoadoutSnapshotElement,
	type LoadoutSnapshotLegendaryMonsterlingId,
	type LoadoutSnapshotTag,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { matchesSearchText } from "@/lib/search";
import type { LoadoutSnapshot } from "@/stores/loadout-snapshots-slice";

export const LOADOUT_SNAPSHOT_ALL_TAGS = "all" as const;
export type LoadoutSnapshotFilterTag =
	| LoadoutSnapshotTag
	| typeof LOADOUT_SNAPSHOT_ALL_TAGS;

export type LoadoutSnapshotFilters = {
	search: string;
	tag: LoadoutSnapshotFilterTag;
	selectedElementIds: LoadoutSnapshotElement[];
	selectedBossIds: LoadoutSnapshotConquestBossId[];
	selectedMonsterlingId: LoadoutSnapshotLegendaryMonsterlingId | null;
	difficulty: ConquestDifficulty | null;
};

export const matchesLoadoutSnapshotFilters = (
	snapshot: LoadoutSnapshot,
	filters: LoadoutSnapshotFilters,
): boolean => {
	if (filters.search && !matchesSearchText(snapshot.name, filters.search))
		return false;
	if (filters.tag !== LOADOUT_SNAPSHOT_ALL_TAGS && snapshot.tag !== filters.tag)
		return false;

	if (
		(filters.tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST ||
			filters.tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM) &&
		filters.selectedElementIds.length > 0
	) {
		if (
			!snapshot.details ||
			!("element_id" in snapshot.details) ||
			!filters.selectedElementIds.includes(snapshot.details.element_id)
		)
			return false;
	}
	if (
		filters.tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST &&
		filters.selectedMonsterlingId !== null &&
		(!snapshot.details ||
			!("monsterling_id" in snapshot.details) ||
			snapshot.details.monsterling_id !== filters.selectedMonsterlingId)
	)
		return false;
	if (
		filters.tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST &&
		filters.selectedBossIds.length > 0
	) {
		if (
			!snapshot.details ||
			!("difficulty" in snapshot.details) ||
			snapshot.details.boss_id === undefined ||
			!filters.selectedBossIds.includes(snapshot.details.boss_id)
		)
			return false;
	}
	if (
		filters.tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST &&
		filters.difficulty !== null &&
		(!snapshot.details ||
			!("difficulty" in snapshot.details) ||
			snapshot.details.difficulty !== filters.difficulty)
	)
		return false;

	return true;
};
