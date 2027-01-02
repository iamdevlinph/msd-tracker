import { create } from "zustand";
import { persist, subscribeWithSelector } from "zustand/middleware";
import { normalizeChecklistPersistedState } from "@/components/checklist/utils/checklist-persistence";
import { normalizeSharingVisibility } from "@/components/community-loadouts/utils/sharing-options";
import {
	type AccountProgression,
	normalizeAccountProgression,
} from "@/components/loadout-snapshots/utils/account-progression";
import { consolidateMonsterlingLinkChainLevels } from "@/components/monsterlings/components/monsterling-link-chain-utils";
import {
	type ArtifactsOwnedSlice,
	createArtifactsOwnedSlice,
} from "@/stores/artifacts-owned-slice";
import {
	type CharactersOwnedSlice,
	createCharactersOwnedSlice,
} from "@/stores/characters-owned-slice";
import {
	type ChecklistSlice,
	createChecklistSlice,
} from "@/stores/checklist-slice";
import {
	type CompletedCodexSlice,
	createMonsterCodexSlice,
} from "@/stores/completed-monster-codex-slice";
import {
	createLoadoutSnapshotsSlice,
	type LoadoutSnapshotsSlice,
	normalizeLoadoutSnapshots,
} from "@/stores/loadout-snapshots-slice";
import {
	createLoadoutsSlice,
	type LoadoutsSlice,
	normalizeLoadoutCardPreferences,
	normalizeLoadoutPreviewPreferences,
	normalizeLoadouts,
} from "@/stores/loadouts-slice";
import {
	createMonsterlingsSlice,
	type MonsterlingsSlice,
	normalizeMonsterlingLinkChainPinnedIds,
} from "@/stores/monsterlings-slice";
import {
	createNavigationPreferencesSlice,
	type NavigationPreferencesSlice,
	normalizeNavigationPreferences,
} from "@/stores/navigation-preferences-slice";

export type StoreState = {
	logout: () => void;

	backupUpdatedAt: number;
	syncInProgress: boolean;
	setSyncInProgress: (flag: boolean) => void;
	syncStatus: "idle" | "pending" | "syncing" | "failed";
	syncError: string | null;
	setSyncStatus: (
		status: StoreState["syncStatus"],
		error?: string | null,
	) => void;
	syncRecovery: "invalid-remote" | null;
	setSyncRecovery: (recovery: StoreState["syncRecovery"]) => void;
	syncConflict: {
		local: {
			updatedAt: number;
			size: number;
			metadata: {
				charactersOwned: number;
				monsterlingsOwned: number;
				loadouts: number;
				snapshots?: number;
				accountProgression?: AccountProgression;
				codexCompleted: number;
				codexFavorites: number;
				linkChainsUpgraded: number;
				linkChainsPinned?: number;
				checklistTasks?: number;
				checklistCompletions?: number;
				artifactsOwned?: number;
			};
		};
		remote: {
			updatedAt: number;
			size: number;
			metadata: {
				charactersOwned: number;
				monsterlingsOwned: number;
				loadouts: number;
				snapshots?: number;
				accountProgression?: AccountProgression;
				codexCompleted: number;
				codexFavorites: number;
				linkChainsUpgraded: number;
				linkChainsPinned?: number;
				checklistTasks?: number;
				checklistCompletions?: number;
				artifactsOwned?: number;
			};
		};
	} | null;
	setSyncConflict: (c: StoreState["syncConflict"]) => void;

	isHydrated: boolean;
	setHasHydrated: (flag: boolean) => void;
} & CompletedCodexSlice &
	CharactersOwnedSlice &
	MonsterlingsSlice &
	LoadoutsSlice &
	ChecklistSlice &
	ArtifactsOwnedSlice &
	LoadoutSnapshotsSlice &
	NavigationPreferencesSlice;

const initialState = {
	backupUpdatedAt: Date.now(),
	syncInProgress: false,
	syncStatus: "idle" as const,
	syncError: null,
	syncRecovery: null,
	syncConflict: null,
	isHydrated: false,
};

export const migrateAppStore = (persistedState: unknown) => {
	const state = (persistedState ?? {}) as Partial<StoreState> & {
		lastSyncCompletedAt?: unknown;
	};
	const {
		syncInProgress: _syncInProgress,
		syncStatus: _syncStatus,
		syncError: _syncError,
		syncRecovery: _syncRecovery,
		lastSyncCompletedAt: _lastSyncCompletedAt,
		syncConflict: _syncConflict,
		isHydrated: _isHydrated,
		setSyncInProgress: _setSyncInProgress,
		setSyncStatus: _setSyncStatus,
		setSyncRecovery: _setSyncRecovery,
		setSyncConflict: _setSyncConflict,
		setHasHydrated: _setHasHydrated,
		logout: _logout,
		...durableState
	} = state;
	const loadoutSnapshots = normalizeLoadoutSnapshots(state.loadoutSnapshots);
	return {
		...durableState,
		loadouts: normalizeLoadouts(state.loadouts),
		loadoutCardPreferences: normalizeLoadoutCardPreferences(
			state.loadoutCardPreferences,
		),
		loadoutPreviewPreferences: normalizeLoadoutPreviewPreferences(
			state.loadoutPreviewPreferences,
		),
		loadoutSharingVisibility: normalizeSharingVisibility(
			state.loadoutSharingVisibility,
		),
		showEquipmentSetNames: state.showEquipmentSetNames === true,
		loadoutSnapshots,
		accountProgression: normalizeAccountProgression(
			state.accountProgression,
			loadoutSnapshots,
		),
		navigationPreferences: normalizeNavigationPreferences(
			state.navigationPreferences,
		),
		artifactsOwned: state.artifactsOwned ?? {},
		...normalizeChecklistPersistedState(state),
		...consolidateMonsterlingLinkChainLevels(
			state.monsterlingsOwned as Parameters<
				typeof consolidateMonsterlingLinkChainLevels
			>[0],
			state.monsterlingLinkChainLevels,
		),
		monsterlingLinkChainPinnedIds: normalizeMonsterlingLinkChainPinnedIds(
			state.monsterlingLinkChainPinnedIds,
		),
	};
};

export const useAppStore = create<StoreState>()(
	subscribeWithSelector(
		persist(
			(set, get, api) => ({
				...initialState,

				logout: () => set({ ...initialState }),

				setSyncInProgress: (flag) => set({ syncInProgress: flag }),
				setSyncStatus: (status, error = null) =>
					set({ syncStatus: status, syncError: error }),
				setSyncRecovery: (recovery) => set({ syncRecovery: recovery }),

				setHasHydrated: (state) => set({ isHydrated: state }),

				setSyncConflict: (conflict) => set({ syncConflict: conflict }),

				...createMonsterCodexSlice(set, get, api),
				...createCharactersOwnedSlice(set, get, api),
				...createMonsterlingsSlice(set, get, api),
				...createLoadoutsSlice(set, get, api),
				...createLoadoutSnapshotsSlice(set, get, api),
				...createChecklistSlice(set, get, api),
				...createArtifactsOwnedSlice(set, get, api),
				...createNavigationPreferencesSlice(set, get, api),
			}),
			{
				name: "msd-tracker",
				version: 13,
				migrate: migrateAppStore,
				partialize: (state) => {
					const {
						syncInProgress: _syncInProgress,
						syncStatus: _syncStatus,
						syncError: _syncError,
						syncRecovery: _syncRecovery,
						syncConflict: _syncConflict,
						isHydrated: _isHydrated,
						setSyncInProgress: _setSyncInProgress,
						setSyncStatus: _setSyncStatus,
						setSyncRecovery: _setSyncRecovery,
						setSyncConflict: _setSyncConflict,
						setHasHydrated: _setHasHydrated,
						logout: _logout,
						...durableState
					} = state;
					return durableState;
				},
				onRehydrateStorage: (_state) => {
					// NOTE: In the `google-section.tsx` I get hydration error
					// when setting `disabled={!authenticatedGithub}` for the Login with Google button
					console.log("Hydration started");

					// 2. Return a callback function
					// This inner function executes immediately AFTER hydration finishes
					return (hydratedState, error) => {
						if (!error && hydratedState) {
							// Option A: Call an action function defined on your store
							hydratedState.setHasHydrated(true);
							console.log("Hydration completed");

							// Option B: If you passed 'set' into your config, you can use it directly:
							// set({ hasHydrated: true })
						}
					};
				},
			},
		),
	),
);
