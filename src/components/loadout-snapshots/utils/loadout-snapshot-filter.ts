import { z } from "zod";
import { matchesSearchText } from "@/lib/search";
import type { LoadoutSnapshot } from "@/stores/loadout-snapshots-slice";
import {
	CONQUEST_DIFFICULTIES,
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	LOADOUT_SNAPSHOT_ELEMENTS,
	LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS,
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotTag,
} from "./loadout-snapshot-domain-values";

export const LOADOUT_SNAPSHOT_ALL_TAGS = "all" as const;
export type LoadoutSnapshotFilterTag =
	| LoadoutSnapshotTag
	| typeof LOADOUT_SNAPSHOT_ALL_TAGS;

export const hasSnapshotElementFilter = (
	tag: LoadoutSnapshotFilterTag | null,
) =>
	tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST ||
	tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;

const ELEMENT_IDS = Object.values(LOADOUT_SNAPSHOT_ELEMENTS);
export const snapshotElementIdsSchema = z
	.array(z.literal(ELEMENT_IDS))
	.max(ELEMENT_IDS.length);

export const snapshotRunFiltersSchema = z.object({
	boss_ids: z
		.array(z.literal(LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS))
		.max(LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.length)
		.default([]),
	difficulty: z.enum(CONQUEST_DIFFICULTIES).nullable().default(null),
	legendary_boss_id: z
		.literal(LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS)
		.nullable()
		.default(null),
	run_elements: snapshotElementIdsSchema.default([]),
});
export type SnapshotRunFilters = z.infer<typeof snapshotRunFiltersSchema>;
export const DEFAULT_RUN_FILTERS = snapshotRunFiltersSchema.parse({});
export type LoadoutSnapshotFilters = SnapshotRunFilters & {
	search: string;
	tag: LoadoutSnapshotFilterTag;
};
export const DEFAULT_SNAPSHOT_FILTERS: LoadoutSnapshotFilters = {
	...DEFAULT_RUN_FILTERS,
	search: "",
	tag: LOADOUT_SNAPSHOT_ALL_TAGS,
};

export const matchesLoadoutSnapshotFilters = (
	snapshot: LoadoutSnapshot,
	filters: LoadoutSnapshotFilters,
): boolean =>
	(!filters.search || matchesSearchText(snapshot.name, filters.search)) &&
	matchesSnapshotRun(snapshot, filters);

export const matchesSnapshotRun = (
	run: Pick<LoadoutSnapshot, "tag" | "details"> | null,
	filters: SnapshotRunFilters & { tag: LoadoutSnapshotFilterTag | null },
): boolean => {
	const {
		tag,
		boss_ids: bossIds,
		difficulty,
		legendary_boss_id: legendaryBossId,
		run_elements: runElements,
	} = filters;
	if (!tag || tag === LOADOUT_SNAPSHOT_ALL_TAGS) return true;
	if (run?.tag !== tag) return false;
	const details = run.details;

	if (tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST) {
		if (!bossIds.length && !difficulty) return true;
		return (
			!!details &&
			"difficulty" in details &&
			(!difficulty || details.difficulty === difficulty) &&
			(!bossIds.length ||
				(details.boss_id !== undefined && bossIds.includes(details.boss_id)))
		);
	}
	if (
		tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST &&
		legendaryBossId !== null &&
		(!details ||
			!("monsterling_id" in details) ||
			details.monsterling_id !== legendaryBossId)
	)
		return false;
	if (hasSnapshotElementFilter(tag) && runElements.length) {
		return (
			!!details &&
			"element_id" in details &&
			runElements.includes(details.element_id)
		);
	}
	return true;
};
