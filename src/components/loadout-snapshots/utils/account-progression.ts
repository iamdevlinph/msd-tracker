import type {
	LoadoutSnapshot,
	LoadoutSnapshotDetails,
} from "@/stores/loadout-snapshots-slice";
import {
	type ElementalSanctumLevels,
	normalizeElementalSanctumLevels,
} from "./elemental-sanctum";
import {
	CONQUEST_DIFFICULTIES,
	type ConquestDifficulty,
	getLoadoutSnapshotConquestMaxLevel,
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	type LoadoutSnapshotConquestBossId,
	type LoadoutSnapshotElement,
} from "./loadout-snapshot-domain-values";

export type ConquestClear = { difficulty: ConquestDifficulty; level: number };
export type ConquestClears = Partial<
	Record<LoadoutSnapshotConquestBossId, ConquestClear>
>;
export type AccountProgression = {
	conquest: ConquestClears;
	elemental_sanctum: ElementalSanctumLevels;
};

// The difficulty picker is ordered from Normal to Abyss. Levels restart within each difficulty.
const difficultyOrder = Object.values(CONQUEST_DIFFICULTIES);

export const isConquestClear = (value: unknown): value is ConquestClear => {
	if (
		!value ||
		typeof value !== "object" ||
		!("difficulty" in value) ||
		!("level" in value)
	)
		return false;
	const { difficulty, level } = value;
	return (
		difficultyOrder.includes(difficulty as ConquestDifficulty) &&
		typeof level === "number" &&
		Number.isInteger(level) &&
		level >= 1 &&
		level <=
			getLoadoutSnapshotConquestMaxLevel(difficulty as ConquestDifficulty)
	);
};

export const isHigherConquestClear = (
	current: ConquestClear | undefined,
	next: ConquestClear,
) =>
	!current ||
	(current.difficulty === next.difficulty
		? next.level > current.level
		: difficultyOrder.indexOf(next.difficulty) >
			difficultyOrder.indexOf(current.difficulty));

export const isNewSanctumHigh = (
	highest: number | undefined,
	element: LoadoutSnapshotElement,
	level: number,
	previous?: LoadoutSnapshotDetails | null,
) =>
	level > (highest ?? 0) &&
	!(
		previous &&
		"element_id" in previous &&
		"level" in previous &&
		previous.element_id === element &&
		previous.level === level
	);

// Unrelated edits must never undo an explicit correction to an account record.
export const progressionAfterClear = (
	current: AccountProgression,
	details?: LoadoutSnapshotDetails | null,
	previous?: LoadoutSnapshotDetails | null,
): AccountProgression => {
	if (!details || !("level" in details)) return current;
	const { level } = details;
	if ("difficulty" in details) {
		const { boss_id, difficulty } = details;
		if (
			!boss_id ||
			!isHigherConquestClear(current.conquest[boss_id], details) ||
			(previous &&
				"difficulty" in previous &&
				previous.boss_id === boss_id &&
				previous.difficulty === difficulty &&
				previous.level === level)
		)
			return current;
		return {
			...current,
			conquest: { ...current.conquest, [boss_id]: { difficulty, level } },
		};
	}
	if ("element_id" in details) {
		const element = details.element_id;
		if (
			isNewSanctumHigh(
				current.elemental_sanctum[element],
				element,
				level,
				previous,
			)
		)
			return {
				...current,
				elemental_sanctum: { ...current.elemental_sanctum, [element]: level },
			};
	}
	return current;
};

export const normalizeConquestClears = (value: unknown): ConquestClears => {
	const result: ConquestClears = {};
	if (!value || typeof value !== "object" || Array.isArray(value))
		return result;
	for (const boss of LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS) {
		const clear = (value as Record<string, unknown>)[boss];
		if (isConquestClear(clear))
			result[boss] = { difficulty: clear.difficulty, level: clear.level };
	}
	return result;
};

export const normalizeAccountProgression = (
	value: unknown,
	snapshots: Record<string, LoadoutSnapshot>,
): AccountProgression => {
	const saved = (value ?? {}) as Partial<AccountProgression>;
	const progression = {
		conquest: normalizeConquestClears(saved.conquest),
		elemental_sanctum: normalizeElementalSanctumLevels(saved.elemental_sanctum),
	};
	// Only older saves need backfilling. Explicitly cleared records must stay cleared.
	if (saved.conquest !== undefined && saved.elemental_sanctum !== undefined)
		return progression;
	let legacy: AccountProgression = { conquest: {}, elemental_sanctum: {} };
	for (const snapshot of Object.values(snapshots)) {
		legacy = progressionAfterClear(legacy, snapshot.details);
	}
	return {
		conquest:
			saved.conquest === undefined ? legacy.conquest : progression.conquest,
		elemental_sanctum:
			saved.elemental_sanctum === undefined
				? legacy.elemental_sanctum
				: progression.elemental_sanctum,
	};
};
