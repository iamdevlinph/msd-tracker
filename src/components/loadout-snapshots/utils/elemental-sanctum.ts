import {
	LOADOUT_SNAPSHOT_ELEMENTS,
	type LoadoutSnapshotElement,
} from "./loadout-snapshot-domain-values";

export const ELEMENTAL_SANCTUM_MAX_LEVEL = 50;
export const ELEMENTAL_SANCTUM_DUNGEONS: Record<
	LoadoutSnapshotElement,
	string
> = {
	[LOADOUT_SNAPSHOT_ELEMENTS.FIRE]: "Altar of Crimson Flame",
	[LOADOUT_SNAPSHOT_ELEMENTS.ICE]: "Frozen Tundra",
	[LOADOUT_SNAPSHOT_ELEMENTS.LIGHTNING]: "Thunder Peak",
	[LOADOUT_SNAPSHOT_ELEMENTS.WIND]: "Gale Corridor",
	[LOADOUT_SNAPSHOT_ELEMENTS.EARTH]: "Sanctuary of Earth",
};

export type ElementalSanctumLevels = Partial<
	Record<LoadoutSnapshotElement, number>
>;

export const isElementalSanctumLevel = (level: unknown): level is number =>
	typeof level === "number" &&
	Number.isInteger(level) &&
	level >= 1 &&
	level <= ELEMENTAL_SANCTUM_MAX_LEVEL;

export const normalizeElementalSanctumLevels = (
	value: unknown,
): ElementalSanctumLevels => {
	const levels: ElementalSanctumLevels = {};
	if (!value || typeof value !== "object" || Array.isArray(value))
		return levels;
	for (const element of Object.values(LOADOUT_SNAPSHOT_ELEMENTS)) {
		const level = (value as Record<string, unknown>)[element];
		if (isElementalSanctumLevel(level)) levels[element] = level;
	}
	return levels;
};
