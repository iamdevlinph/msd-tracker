// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { migrateAppStore, useAppStore } from "@/stores/app-store";
import { DEFAULT_NAVIGATION_PREFERENCES } from "@/stores/navigation-preferences-slice";

const { monsterlingsData } = vi.hoisted(() => ({
	monsterlingsData: {
		1: {
			id: 1,
			name: "Fixture Ineligible",
		},
		67: {
			id: 67,
			name: "Fixture Linker",
			linkChain: { unlock_level: 1, name: "Fixture Link Chain" },
		},
		68: {
			id: 68,
			name: "Fixture Second Linker",
			linkChain: { unlock_level: 1, name: "Fixture Second Link Chain" },
		},
	},
}));

vi.mock("@/data/monsterlings/MONSTERLINGS_DATA", () => ({
	MONSTERLINGS_DATA: monsterlingsData,
}));

const ownedMonsterling = {
	monsterling_id: 67,
	tier_id: 5 as const,
	traits: [],
};

afterEach(() => {
	vi.restoreAllMocks();
	useAppStore.setState({
		monsterlingsOwned: {},
		monsterlingLinkChainLevels: {},
		loadouts: {},
		loadoutCardPreferences: { showArtifactsAndEquipment: true },
		loadoutSharingVisibility: { stats: true, equipment: true, sanctum: true },
		loadoutPreviewPreferences: {
			hideEquipment: true,
			hideStatValues: true,
			compactMonsterlings: true,
		},
		navigationPreferences: { ...DEFAULT_NAVIGATION_PREFERENCES },
	});
});

describe("Monsterling Link Chain persistence", () => {
	it("drops transient sync state from migrations and persistence", () => {
		const migrated = migrateAppStore({
			backupUpdatedAt: 123,
			syncInProgress: true,
			syncConflict: { local: {}, remote: {} },
			isHydrated: true,
		});
		expect(migrated.backupUpdatedAt).toBe(123);
		expect(migrated).not.toHaveProperty("syncInProgress");
		expect(migrated).not.toHaveProperty("syncConflict");
		expect(migrated).not.toHaveProperty("isHydrated");

		const partialize = useAppStore.persist.getOptions().partialize;
		const persisted = partialize?.({
			...useAppStore.getState(),
			syncInProgress: true,
			syncConflict: { local: {}, remote: {} } as never,
			isHydrated: true,
		});
		expect(persisted).not.toHaveProperty("syncInProgress");
		expect(persisted).not.toHaveProperty("syncConflict");
		expect(persisted).not.toHaveProperty("isHydrated");
	});

	it("normalizes legacy loadout artifact assignments", () => {
		const migrated = migrateAppStore({
			loadouts: {
				team: {
					id: "team",
					name: "Team",
					characters: [
						{ characterId: 1, monsterlingIds: [null, null, null] },
						{
							characterId: 2,
							monsterlingIds: [null, null, null],
							artifactInstanceId: "artifact-copy",
						},
						{ characterId: 3, monsterlingIds: [null, null, null] },
					],
				},
			},
		});

		expect(
			migrated.loadouts.team.characters.map(
				({ artifactInstanceId }) => artifactInstanceId,
			),
		).toEqual([null, "artifact-copy", null]);
	});

	it("defaults legacy loadout card preferences and preserves explicit values", () => {
		expect(migrateAppStore({}).loadoutCardPreferences).toEqual({
			showArtifactsAndEquipment: true,
		});
		expect(
			migrateAppStore({
				loadoutCardPreferences: { showArtifactsAndEquipment: false },
			}).loadoutCardPreferences,
		).toEqual({ showArtifactsAndEquipment: false });
	});

	it("defaults preview preferences and skips no-op timestamp changes", () => {
		vi.spyOn(Date, "now").mockReturnValue(123);
		expect(migrateAppStore({}).loadoutPreviewPreferences).toEqual({
			hideEquipment: true,
			hideStatValues: true,
			compactMonsterlings: true,
		});
		expect(
			migrateAppStore({
				loadoutPreviewPreferences: { hideStatValues: false },
			}).loadoutPreviewPreferences,
		).toEqual({
			hideEquipment: true,
			hideStatValues: false,
			compactMonsterlings: true,
		});
		useAppStore.setState({
			backupUpdatedAt: 0,
			loadoutPreviewPreferences: {
				hideEquipment: true,
				hideStatValues: true,
				compactMonsterlings: true,
			},
		});
		useAppStore.getState().setLoadoutPreviewPreferences({
			hideStatValues: true,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(0);
		useAppStore.getState().setLoadoutPreviewPreferences({
			hideStatValues: false,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(123);
		useAppStore.getState().setLoadoutPreviewPreferences({
			hideStatValues: false,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(123);
	});

	it("persists only confirmed sharing flags and updates the backup time only when they change", () => {
		const defaults = { stats: true, equipment: true, sanctum: true };
		const visibility = { stats: false, equipment: false, sanctum: true };
		const sharing = { ...visibility, description: "Only for this team" };
		expect(migrateAppStore({}).loadoutSharingVisibility).toEqual(defaults);
		expect(
			migrateAppStore({ loadoutSharingVisibility: sharing })
				.loadoutSharingVisibility,
		).toEqual(visibility);
		useAppStore.setState({
			backupUpdatedAt: 10,
			loadoutSharingVisibility: defaults,
		});
		vi.spyOn(Date, "now").mockReturnValue(99);
		const { setLoadoutSharingVisibility } = useAppStore.getState();
		setLoadoutSharingVisibility(sharing);
		expect(useAppStore.getState().backupUpdatedAt).toBe(99);
		expect(
			JSON.parse(localStorage.getItem("msd-tracker") ?? "{}").state
				.loadoutSharingVisibility,
		).toEqual(visibility);
		setLoadoutSharingVisibility(sharing);
		expect(useAppStore.getState().backupUpdatedAt).toBe(99);
	});

	it("updates the backup timestamp when card visibility changes", () => {
		vi.spyOn(Date, "now").mockReturnValue(123);
		useAppStore.setState({
			backupUpdatedAt: 0,
			loadoutCardPreferences: { showArtifactsAndEquipment: true },
		});

		useAppStore.getState().setLoadoutCardPreferences({
			showArtifactsAndEquipment: false,
		});
		expect(useAppStore.getState().loadoutCardPreferences).toEqual({
			showArtifactsAndEquipment: false,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(123);

		useAppStore.getState().setLoadoutCardPreferences({
			showArtifactsAndEquipment: false,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(123);
	});

	it("defaults navigation visibility and skips no-op timestamp changes", () => {
		const now = vi.spyOn(Date, "now").mockReturnValue(123);
		expect(migrateAppStore({}).navigationPreferences).toEqual({
			showAssets: true,
			showArtifactCatalog: true,
			showCharacterCatalog: true,
			showEquipment: true,
			showMonsterlingCatalog: true,
		});
		expect(
			migrateAppStore({
				navigationPreferences: {
					showAssets: false,
					showArtifactCatalog: false,
					showEquipment: false,
				},
			}).navigationPreferences,
		).toEqual({
			showAssets: false,
			showArtifactCatalog: false,
			showCharacterCatalog: true,
			showEquipment: false,
			showMonsterlingCatalog: true,
		});
		expect(
			migrateAppStore({
				navigationPreferences: {
					showAssets: false,
					showArtifactCatalog: false,
					showCharacterCatalog: false,
					showEquipment: false,
					showMonsterlingCatalog: false,
				},
			}).navigationPreferences,
		).toEqual({
			showAssets: false,
			showArtifactCatalog: false,
			showCharacterCatalog: false,
			showEquipment: false,
			showMonsterlingCatalog: false,
		});

		useAppStore.setState({
			backupUpdatedAt: 0,
			navigationPreferences: { ...DEFAULT_NAVIGATION_PREFERENCES },
		});
		useAppStore.getState().setNavigationPreferences({ showAssets: true });
		expect(useAppStore.getState().backupUpdatedAt).toBe(0);
		useAppStore.getState().setNavigationPreferences({ showAssets: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(123);
		useAppStore.getState().setNavigationPreferences({ showAssets: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(123);

		now.mockReturnValue(456);
		useAppStore
			.getState()
			.setNavigationPreferences({ showArtifactCatalog: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(456);
		useAppStore
			.getState()
			.setNavigationPreferences({ showArtifactCatalog: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(456);

		now.mockReturnValue(789);
		useAppStore
			.getState()
			.setNavigationPreferences({ showCharacterCatalog: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(789);
		useAppStore
			.getState()
			.setNavigationPreferences({ showCharacterCatalog: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(789);

		now.mockReturnValue(900);
		useAppStore
			.getState()
			.setNavigationPreferences({ showMonsterlingCatalog: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(900);
		now.mockReturnValue(901);
		useAppStore
			.getState()
			.setNavigationPreferences({ showMonsterlingCatalog: false });
		expect(useAppStore.getState().backupUpdatedAt).toBe(900);
	});

	it("migrates the highest existing level and strips legacy instance fields", () => {
		const migrated = migrateAppStore({
			monsterlingsOwned: {
				lower: { ...ownedMonsterling, link_chain_level: 3 },
				higher: { ...ownedMonsterling, link_chain_level: 5 },
				invalid: {
					...ownedMonsterling,
					monsterling_id: 68,
					link_chain_level: 8,
				},
				ineligible: {
					...ownedMonsterling,
					monsterling_id: 1,
					link_chain_level: 5,
				},
			},
			monsterlingLinkChainLevels: { 67: 4, 68: 2, 1: 5 },
		});

		expect(migrated.monsterlingLinkChainLevels).toEqual({ 67: 5, 68: 2 });
		for (const monsterling of Object.values(migrated.monsterlingsOwned)) {
			expect(monsterling).not.toHaveProperty("link_chain_level");
		}
		expect(migrateAppStore(migrated)).toEqual(migrated);
	});

	it("saves one shared level, retains it on delete and reset", () => {
		vi.spyOn(Date, "now").mockReturnValue(123);
		useAppStore.setState({ backupUpdatedAt: 0 });
		const store = useAppStore.getState();

		store.setMonsterlingLinkChainLevel(67, 4);
		store.setMonsterlingOwned(ownedMonsterling, undefined);
		store.setMonsterlingOwned({ ...ownedMonsterling, tier_id: 4 }, undefined);

		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			67: 4,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(125);
		for (const monsterling of Object.values(
			useAppStore.getState().monsterlingsOwned,
		)) {
			expect(monsterling).not.toHaveProperty("link_chain_level");
		}

		const [firstId, lastId] = Object.keys(
			useAppStore.getState().monsterlingsOwned,
		);
		useAppStore.getState().deleteMonsterlingOwned(firstId);
		useAppStore
			.getState()
			.setMonsterlingOwned({ ...ownedMonsterling, monsterling_id: 1 }, lastId);
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			67: 4,
		});
		useAppStore.getState().deleteMonsterlingOwned(lastId);
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			67: 4,
		});

		useAppStore.getState().resetMonsterlingSlice();
		expect(useAppStore.getState().monsterlingsOwned).toEqual({});
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			67: 4,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(129);
	});

	it("allows exact shared-level downgrades, including clearing to implicit level one", () => {
		useAppStore.setState({
			monsterlingLinkChainLevels: { 1: 5, 67: 5 } as never,
		});

		useAppStore.getState().setMonsterlingLinkChainLevel(67, 3);
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			1: 5,
			67: 3,
		});

		useAppStore.getState().setMonsterlingLinkChainLevel(1, 1);

		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			1: 5,
			67: 3,
		});

		useAppStore.getState().setMonsterlingLinkChainLevel(67, 1);
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({ 1: 5 });
	});

	it("retains a downgraded non-one level after deleting copies and resetting owned data", () => {
		useAppStore.getState().setMonsterlingLinkChainLevel(67, 5);
		useAppStore.getState().setMonsterlingLinkChainLevel(67, 3);
		useAppStore.getState().setMonsterlingOwned(ownedMonsterling, undefined);

		const ownedIds = Object.keys(useAppStore.getState().monsterlingsOwned);
		for (const id of ownedIds) {
			useAppStore.getState().deleteMonsterlingOwned(id);
		}

		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			67: 3,
		});
		useAppStore.getState().resetMonsterlingSlice();
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			67: 3,
		});
	});

	it("keeps a first-time level-one species implicit and stores exact later levels", () => {
		useAppStore.getState().setMonsterlingLinkChainLevel(67, 1);
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({});

		useAppStore.getState().setMonsterlingLinkChainLevel(67, 3);
		useAppStore.getState().setMonsterlingLinkChainLevel(67, 2);
		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({
			67: 2,
		});
	});

	it("ignores invalid levels and species without Link Chains", () => {
		useAppStore.getState().setMonsterlingLinkChainLevel(67, 8 as never);
		useAppStore.getState().setMonsterlingLinkChainLevel(1, 5);

		expect(useAppStore.getState().monsterlingLinkChainLevels).toEqual({});
	});
});

it("migrates only valid per-element Sanctum levels without changing the backup time", () => {
	expect(migrateAppStore({}).accountProgression.elemental_sanctum).toEqual({});
	const migrated = migrateAppStore({
		backupUpdatedAt: 70,
		accountProgression: {
			conquest: {},
			elemental_sanctum: { 1: 1, 2: 0, 3: 50, 4: 51, 5: "30", 6: 20 },
		},
	});
	expect(migrated.accountProgression.elemental_sanctum).toEqual({
		1: 1,
		3: 50,
	});
	expect(migrated.backupUpdatedAt).toBe(70);
});
