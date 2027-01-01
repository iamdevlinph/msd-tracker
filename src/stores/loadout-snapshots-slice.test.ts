import { afterEach, describe, expect, it, vi } from "vitest";
import {
	CONQUEST_DIFFICULTIES,
	LOADOUT_SNAPSHOT_ELEMENTS,
	LOADOUT_SNAPSHOT_TAGS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { migrateAppStore, useAppStore } from "@/stores/app-store";
import {
	normalizeLoadoutSnapshotDetails,
	normalizeLoadoutSnapshots,
} from "@/stores/loadout-snapshots-slice";
import {
	emptyLoadoutCharacterSlot,
	type LoadoutOwned,
} from "@/stores/loadouts-slice";

const loadout: LoadoutOwned = {
	id: "team",
	name: "Team",
	characters: [
		{
			...emptyLoadoutCharacterSlot(),
			characterId: 1,
			monsterlingIds: ["monster", "missing", null],
			artifactInstanceId: "artifact",
			stat_values: { atk: 1200 },
		},
		emptyLoadoutCharacterSlot(),
		emptyLoadoutCharacterSlot(),
	],
};

describe("loadout snapshots store", () => {
	afterEach(() => vi.restoreAllMocks());

	it("normalizes valid records and rejects malformed records", () => {
		const source = {
			bad: { name: "Bad", created_at: "y", loadout },
			ok: { name: "  Saved  ", tag: "invalid", created_at: 10, loadout },
			existing: {
				name: "Others - Existing",
				tag: LOADOUT_SNAPSHOT_TAGS.RIFT,
				created_at: 10,
				elemental_sanctum: { 1: 0, 2: 51, 3: 28, 4: "5", 9: 32 },
				loadout,
			},
		};
		const normalized = normalizeLoadoutSnapshots(source);
		expect(normalized.bad).toBeUndefined();
		expect(normalized.ok.name).toBe("Saved");
		expect(normalized.ok.tag).toBe(LOADOUT_SNAPSHOT_TAGS.OTHERS);
		expect(normalized.existing.name).toBe("Others - Existing");
		expect(normalized.existing.elemental_sanctum).toEqual({ 3: 28 });
		expect(normalized.ok.elemental_sanctum).toEqual({});
		expect(normalized.ok.loadout.characters).toHaveLength(3);
		normalized.ok.loadout.characters[0].stat_values = { atk: 9 };
		expect(source.ok.loadout.characters[0].stat_values).toEqual({ atk: 1200 });
	});

	it("normalizes notes and validates category details", () => {
		const normalized = normalizeLoadoutSnapshots({
			conquest: {
				name: "Conquest",
				tag: LOADOUT_SNAPSHOT_TAGS.CONQUEST,
				created_at: 1,
				loadout,
				notes: "n".repeat(2100),
				details: {
					monsterling_id: 100_002,
					boss_id: 192,
					difficulty: CONQUEST_DIFFICULTIES.NORMAL,
					level: 10,
					clear_time: "09:59.99",
					res_element_ids: [1, 2, 2, 8],
				},
			},
			unknown_boss: {
				name: "Legacy Conquest",
				tag: LOADOUT_SNAPSHOT_TAGS.CONQUEST,
				created_at: 1,
				loadout,
				details: {
					boss_id: 999,
					difficulty: CONQUEST_DIFFICULTIES.NORMAL,
					level: 1,
					clear_time: "00:00.00",
				},
			},
			rift: {
				name: "Rift",
				tag: LOADOUT_SNAPSHOT_TAGS.RIFT,
				created_at: 1,
				loadout,
				details: { level: 50, clear_time: "01:02.03", score: 12345678 },
			},
			legacy_rift: {
				name: "Legacy Rift",
				tag: LOADOUT_SNAPSHOT_TAGS.RIFT,
				created_at: 1,
				loadout,
				details: { level: 1 },
			},
			malformed_rift: {
				name: "Malformed Rift",
				tag: LOADOUT_SNAPSHOT_TAGS.RIFT,
				created_at: 1,
				loadout,
				details: { level: 1, clear_time: "1:00.00" },
			},
			normal_fifteen: {
				name: "Normal 15",
				tag: LOADOUT_SNAPSHOT_TAGS.CONQUEST,
				created_at: 1,
				loadout,
				details: {
					boss_id: 38,
					difficulty: CONQUEST_DIFFICULTIES.NORMAL,
					level: 15,
					clear_time: "00:00.00",
				},
			},
			raging_fifteen: {
				name: "Raging 15",
				tag: LOADOUT_SNAPSHOT_TAGS.CONQUEST,
				created_at: 1,
				loadout,
				details: {
					boss_id: 38,
					difficulty: CONQUEST_DIFFICULTIES.RAGING,
					level: 15,
					clear_time: "00:00.00",
				},
			},
			legendary: {
				name: "Legendary",
				tag: LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST,
				created_at: 1,
				loadout,
				details: {
					monsterling_id: 100_002,
					element_id: LOADOUT_SNAPSHOT_ELEMENTS.WIND,
					score: 0,
					res_element_ids: [5],
				},
			},
			legacy_legendary: {
				name: "Legacy Legendary",
				tag: LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST,
				created_at: 1,
				loadout,
				details: {
					element_id: LOADOUT_SNAPSHOT_ELEMENTS.EARTH,
					score: 1,
				},
			},
			invalid_legendary: {
				name: "Invalid Legendary",
				tag: LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST,
				created_at: 1,
				loadout,
				details: {
					monsterling_id: 999,
					element_id: LOADOUT_SNAPSHOT_ELEMENTS.EARTH,
					score: 1,
				},
			},
			invalid: {
				name: "Invalid",
				tag: LOADOUT_SNAPSHOT_TAGS.CONQUEST,
				created_at: 1,
				loadout,
				details: { difficulty: "Normal", level: 1, clear_time: "1:00.00" },
			},
		});
		expect(normalized.conquest.notes).toHaveLength(2000);
		expect(normalized.conquest.details).toEqual({
			boss_id: 192,
			difficulty: "normal",
			level: 10,
			clear_time: "09:59.99",
			res_element_ids: [1, 2],
		});
		expect(normalized.unknown_boss.details).toEqual({
			difficulty: "normal",
			level: 1,
			clear_time: "00:00.00",
			res_element_ids: [],
		});
		expect(normalized.rift.details).toEqual({
			level: 50,
			clear_time: "01:02.03",
			score: 12345678,
		});
		expect(normalized.legacy_rift.details).toEqual({
			level: 1,
			clear_time: "00:00.00",
		});
		expect(normalized.malformed_rift.details).toBeNull();
		expect(normalized.normal_fifteen.details).toEqual(
			expect.objectContaining({ level: 15 }),
		);
		expect(normalized.raging_fifteen.details).toBeNull();
		expect(normalized.legendary.details).toEqual({
			monsterling_id: 100_002,
			element_id: 5,
			score: 0,
			res_element_ids: [5],
		});
		expect(normalized.legacy_legendary.details).toEqual({
			monsterling_id: 100_001,
			element_id: 1,
			score: 1,
			res_element_ids: [],
		});
		expect(normalized.invalid_legendary.details).toBeNull();
		expect(normalized.invalid.details).toBeNull();
	});

	it("captures only referenced mutable records and remains independent", () => {
		vi.spyOn(Date, "now").mockReturnValue(123);
		useAppStore.setState({
			backupUpdatedAt: 1,
			loadouts: { team: loadout },
			loadoutSnapshots: {},
			charactersOwned: {
				1: {
					id: 1,
					awakening: 2,
					skills: { basic: 1, switch: 2, special: 3, ultimate: 4 },
				},
				2: {
					id: 2,
					awakening: 0,
					skills: { basic: 1, switch: 1, special: 1, ultimate: 1 },
				},
			},
			monsterlingsOwned: {
				monster: {
					monsterling_id: 67,
					tier_id: 5,
					traits: [{ tier_id: 5, stat_id: 7 }],
					usedBy: [1],
				},
				extra: { monsterling_id: 1, tier_id: 4, traits: [] },
			},
			monsterlingLinkChainLevels: { 67: 5, 1: 3 },
			artifactsOwned: {
				artifact: { artifact_id: 1, fusion_level: 3 },
				extra: { artifact_id: 2, fusion_level: 1 },
			},
		});

		const id = useAppStore.getState().createLoadoutSnapshot({
			loadoutId: "team",
			name: " Clear ",
			tag: LOADOUT_SNAPSHOT_TAGS.CONQUEST,
		});
		expect(id).not.toBeNull();
		const snapshot = useAppStore.getState().loadoutSnapshots[id as string];
		expect(snapshot.name).toBe("Clear");
		expect(snapshot.created_at).toBe(123);
		expect(snapshot.characters_owned).toEqual({
			1: expect.objectContaining({ awakening: 2 }),
		});
		expect(snapshot.monsterlings_owned).toEqual({
			monster: {
				monsterling_id: 67,
				tier_id: 5,
				traits: [{ tier_id: 5, stat_id: 7 }],
			},
		});
		expect(snapshot.monsterling_link_chain_levels).toEqual({ 67: 5 });
		expect(snapshot.artifacts_owned).toEqual({
			artifact: { artifact_id: 1, fusion_level: 3 },
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(123);

		loadout.characters[0].stat_values = { atk: 1 };
		expect(snapshot.loadout.characters[0].stat_values).toEqual({ atk: 1200 });
		useAppStore.getState().deleteLoadoutSnapshot(id as string);
		expect(useAppStore.getState().loadoutSnapshots).toEqual({});
		expect(useAppStore.getState().backupUpdatedAt).toBe(124);
	});

	it("keeps newly-created names unprefixed for every tag", () => {
		useAppStore.setState({ loadouts: { team: loadout }, loadoutSnapshots: {} });
		for (const tag of Object.values(LOADOUT_SNAPSHOT_TAGS)) {
			const id = useAppStore.getState().createLoadoutSnapshot({
				loadoutId: "team",
				name: "  Clear  ",
				tag,
			});
			expect(id).not.toBeNull();
			expect(useAppStore.getState().loadoutSnapshots[id as string].name).toBe(
				"Clear",
			);
		}
	});

	it("prefixes an existing name only when its tag changes", () => {
		useAppStore.setState({ loadouts: { team: loadout }, loadoutSnapshots: {} });
		const id = useAppStore.getState().createLoadoutSnapshot({
			loadoutId: "team",
			name: "Clear",
			tag: LOADOUT_SNAPSHOT_TAGS.OTHERS,
		});
		useAppStore.getState().updateLoadoutSnapshot(id as string, {
			name: "  Clear  ",
			tag: LOADOUT_SNAPSHOT_TAGS.RIFT,
		});
		expect(useAppStore.getState().loadoutSnapshots[id as string].name).toBe(
			"Rift - Clear",
		);
	});

	it("updates only editable metadata and preserves frozen fields", () => {
		vi.spyOn(Date, "now").mockReturnValue(10);
		useAppStore.setState({ backupUpdatedAt: 0 });
		useAppStore.setState({ loadouts: { team: loadout }, loadoutSnapshots: {} });
		const id = useAppStore.getState().createLoadoutSnapshot({
			loadoutId: "team",
			name: "Before",
			tag: LOADOUT_SNAPSHOT_TAGS.RIFT,
			details: { level: 1, clear_time: "00:00.00" },
		});
		const before = useAppStore.getState().loadoutSnapshots[id as string];
		vi.spyOn(Date, "now").mockReturnValue(20);
		useAppStore.getState().updateLoadoutSnapshot(id as string, {
			name: " After ",
			tag: LOADOUT_SNAPSHOT_TAGS.RIFT,
			notes: "note",
			details: { level: 50, clear_time: "00:00.00", score: 0 },
		});
		const after = useAppStore.getState().loadoutSnapshots[id as string];
		expect(after.name).toBe("After");
		expect(after.notes).toBe("note");
		expect(after.details).toEqual({
			level: 50,
			clear_time: "00:00.00",
			score: 0,
		});
		expect(after.id).toBe(before.id);
		expect(after.created_at).toBe(before.created_at);
		expect(after.loadout).toEqual(before.loadout);
		expect(useAppStore.getState().backupUpdatedAt).toBe(20);
	});
});

describe("Elemental Sanctum progression", () => {
	const iceClear = {
		name: "Ice team",
		tag: LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM,
		details: { element_id: 3, level: 30, clear_time: "04:08.31" },
	};

	afterEach(() => {
		vi.restoreAllMocks();
		useAppStore.setState({
			loadoutSnapshots: {},
			accountProgression: { conquest: {}, elemental_sanctum: {} },
		});
	});

	it("keeps each element's high independently of lower runs, snapshot edits and removal", () => {
		vi.spyOn(Date, "now").mockReturnValue(10);
		useAppStore.setState({ backupUpdatedAt: 10, loadouts: { team: loadout } });
		const store = useAppStore.getState();
		store.setElementalSanctumLevels({ 2: 9, 3: 27 });
		expect(useAppStore.getState().backupUpdatedAt).toBe(11);

		const id = store.createLoadoutSnapshot({
			loadoutId: "team",
			...iceClear,
		}) as string;
		expect(
			useAppStore.getState().loadoutSnapshots[id].elemental_sanctum,
		).toEqual({ 2: 9, 3: 27 });
		expect(useAppStore.getState().accountProgression.elemental_sanctum).toEqual(
			{
				2: 9,
				3: 30,
			},
		);
		expect(useAppStore.getState().backupUpdatedAt).toBe(12);
		const lower = store.createLoadoutSnapshot({
			loadoutId: "team",
			...iceClear,
			details: { ...iceClear.details, level: 25 },
		}) as string;
		expect(useAppStore.getState().accountProgression.elemental_sanctum[3]).toBe(
			30,
		);
		store.updateLoadoutSnapshot(lower, {
			...iceClear,
			details: { ...iceClear.details, element_id: 2, level: 50 },
		});
		expect(
			useAppStore.getState().loadoutSnapshots[lower].elemental_sanctum,
		).toEqual({ 2: 9, 3: 30 });
		expect(useAppStore.getState().accountProgression.elemental_sanctum).toEqual(
			{
				2: 50,
				3: 30,
			},
		);
		expect(useAppStore.getState().loadoutSnapshots[id].details).toEqual(
			iceClear.details,
		);
		store.deleteLoadoutSnapshot(lower);
		expect(useAppStore.getState().accountProgression.elemental_sanctum[2]).toBe(
			50,
		);
		store.setElementalSanctumLevels({ 3: 27 });
		store.updateLoadoutSnapshot(id, {
			...iceClear,
			notes: "Frosty Glass Sheet",
		});
		expect(useAppStore.getState().accountProgression.elemental_sanctum).toEqual(
			{ 3: 27 },
		);
		store.resetLoadoutSnapshots();
		expect(useAppStore.getState().loadoutSnapshots).toEqual({});
		expect(useAppStore.getState().accountProgression.elemental_sanctum).toEqual(
			{ 3: 27 },
		);
		expect(useAppStore.getState().backupUpdatedAt).toBe(18);
	});

	it("requires a supported element, a cleared level and a real elapsed time", () => {
		for (const invalid of [
			{ level: 0 },
			{ level: 51 },
			{ level: 4.5 },
			{ element_id: 6 },
			{ clear_time: "00:00.00" },
			{ clear_time: "02:70.10" },
			{ clear_time: undefined },
		]) {
			expect(
				normalizeLoadoutSnapshotDetails(iceClear.tag, {
					...iceClear.details,
					...invalid,
				}),
			).toBeNull();
		}
		expect(
			normalizeLoadoutSnapshotDetails(iceClear.tag, {
				...iceClear.details,
				level: 1,
				score: 20,
			}),
		).toEqual({ ...iceClear.details, level: 1 });
	});
});

it("preserves optional Conquest scores, including zero, without losing legacy details", () => {
	const details = {
		difficulty: "abyss",
		level: 10,
		clear_time: "02:35.46",
		boss_id: 38,
		res_element_ids: [],
	};
	for (const score of [0, 12_345_678]) {
		expect(
			normalizeLoadoutSnapshotDetails("conquest", { ...details, score }),
		).toEqual({ ...details, score });
	}
	for (const score of [undefined, -1, 0.5]) {
		expect(
			normalizeLoadoutSnapshotDetails("conquest", { ...details, score }),
		).toEqual(details);
	}
});

describe("Conquest account progression", () => {
	const record = (boss_id: number, difficulty: string, level: number) => ({
		loadoutId: "team",
		name: "Conquest clear",
		tag: LOADOUT_SNAPSHOT_TAGS.CONQUEST,
		details: {
			boss_id,
			difficulty,
			level,
			clear_time: "02:35.46",
			score: 1200,
		},
	});
	it("seeds prior clears by boss once and respects later manual corrections", () => {
		const old = (boss: number, difficulty: string, level: number) => ({
			...record(boss, difficulty, level),
			created_at: 5,
			loadout,
		});
		const legacy = {
			backupUpdatedAt: 100,
			loadoutSnapshots: {
				normal: old(38, "normal", 15),
				hard: old(38, "awakened", 3),
				lower: old(38, "raging", 10),
				lowerLevel: old(38, "awakened", 1),
				other: old(192, "void", 6),
				missing: old(777, "abyss", 10),
			},
		};
		const migrated = migrateAppStore(legacy);
		expect(migrated.accountProgression.conquest).toEqual({
			38: { difficulty: "awakened", level: 3 },
			192: { difficulty: "void", level: 6 },
		});
		expect(migrated.backupUpdatedAt).toBe(100);
		const corrected = {
			...legacy,
			accountProgression: {
				conquest: {
					38: { difficulty: "normal", level: 12 },
					67: { difficulty: "abyss", level: 11 },
					192: { difficulty: "unknown", level: 1 },
				},
				elemental_sanctum: {},
			},
		};
		expect(migrateAppStore(corrected).accountProgression.conquest).toEqual({
			38: { difficulty: "normal", level: 12 },
		});
	});
	it("advances on a harder clear or higher same-tier level, including edits, without lowering on delete or reset", () => {
		useAppStore.setState({
			loadouts: { team: loadout },
			loadoutSnapshots: {},
			accountProgression: { conquest: {}, elemental_sanctum: { 3: 30 } },
		});
		const store = useAppStore.getState();
		store.createLoadoutSnapshot(record(38, "normal", 15));
		const id = store.createLoadoutSnapshot(record(38, "raging", 2)) as string;
		store.createLoadoutSnapshot(record(192, "abyss", 4));
		store.updateLoadoutSnapshot(id, record(38, "raging", 5));
		store.createLoadoutSnapshot(record(38, "raging", 3));
		store.createLoadoutSnapshot(record(38, "normal", 15));
		store.deleteLoadoutSnapshot(id);
		store.resetLoadoutSnapshots();
		expect(useAppStore.getState().accountProgression).toEqual({
			conquest: {
				38: { difficulty: "raging", level: 5 },
				192: { difficulty: "abyss", level: 4 },
			},
			elemental_sanctum: { 3: 30 },
		});
	});
});
