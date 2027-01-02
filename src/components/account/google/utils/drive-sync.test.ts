// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	download,
	initSync,
	keepLocalBackup,
	resolveSyncConflict,
	retrySync,
	select,
	teardownSync,
} from "@/components/account/google/utils/drive-sync";
import { G_ACCESS_TOKEN_SESSION } from "@/constants";
import { useAppStore } from "@/stores/app-store";
import { defaultChecklistPreferences } from "@/stores/checklist-slice";
import {
	emptyLoadoutCharacterSlot,
	type LoadoutOwned,
} from "@/stores/loadouts-slice";
import { DEFAULT_NAVIGATION_PREFERENCES } from "@/stores/navigation-preferences-slice";

const { driveFetch, refreshGoogleAccessToken } = vi.hoisted(() => ({
	driveFetch: vi.fn(),
	refreshGoogleAccessToken: vi.fn(),
}));
const { toast } = vi.hoisted(() => ({
	toast: Object.assign(vi.fn(), {
		loading: vi.fn(),
		success: vi.fn(),
		error: vi.fn(),
		dismiss: vi.fn(),
	}),
}));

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

vi.mock("react-hot-toast", () => ({ default: toast }));
vi.mock("@/components/account/google/utils/drive-client", () => ({
	driveFetch,
	refreshGoogleAccessToken,
}));
vi.mock("@/data/monsterlings/MONSTERLINGS_DATA", () => ({
	MONSTERLINGS_DATA: monsterlingsData,
}));

describe("Drive Monsterling backups", () => {
	afterEach(() => {
		vi.useRealTimers();
		sessionStorage.removeItem(G_ACCESS_TOKEN_SESSION);
		teardownSync();
		driveFetch.mockReset();
		refreshGoogleAccessToken.mockReset();
		refreshGoogleAccessToken.mockResolvedValue("token");
		toast.loading.mockReset();
		toast.success.mockReset();
		toast.error.mockReset();
		toast.dismiss.mockReset();
		useAppStore.setState({
			monsterlingsOwned: {},
			monsterlingLinkChainLevels: {},
			monsterlingLinkChainPinnedIds: [],
			loadoutSnapshots: {},
			accountProgression: { conquest: {}, elemental_sanctum: {} },
			loadoutCardPreferences: { showArtifactsAndEquipment: true },
			loadoutSharingVisibility: { stats: true, equipment: true, sanctum: true },
			checklistTasks: {},
			checklistCompletions: {},
			checklistPermanentNotes: {},
			checklistPreferences: defaultChecklistPreferences,
			syncConflict: null,
			syncRecovery: null,
			navigationPreferences: { ...DEFAULT_NAVIGATION_PREFERENCES },
		});
	});

	it("prefers the canonical MSD file and ignores legacy and PN backups", async () => {
		const remoteBackup = {
			backupUpdatedAt: useAppStore.getState().backupUpdatedAt,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [
						{ id: "pn", name: "pn-tracker-state.json" },
						{ id: "legacy", name: "state.json" },
						{ id: "msd", name: "msd-tracker-state.json" },
					],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup });

		await initSync();

		expect(driveFetch).toHaveBeenNthCalledWith(
			2,
			"https://www.googleapis.com/drive/v3/files/msd?alt=media",
			expect.anything(),
		);
	});

	it("checks every Drive result page before falling back to legacy", async () => {
		const remoteBackup = {
			backupUpdatedAt: useAppStore.getState().backupUpdatedAt,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "legacy", name: "state.json" }],
					nextPageToken: "next",
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "msd", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup });

		await initSync();

		expect(String(driveFetch.mock.calls[1]?.[0])).toContain("pageToken=next");
		expect(driveFetch).toHaveBeenNthCalledWith(
			3,
			"https://www.googleapis.com/drive/v3/files/msd?alt=media",
			expect.anything(),
		);
	});

	it("renames a legacy backup in place before downloading it", async () => {
		const remoteBackup = {
			backupUpdatedAt: useAppStore.getState().backupUpdatedAt,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ files: [{ id: "legacy", name: "state.json" }] }),
			})
			.mockResolvedValueOnce({ ok: true })
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup });

		await initSync();

		expect(driveFetch).toHaveBeenNthCalledWith(
			2,
			"https://www.googleapis.com/drive/v3/files/legacy",
			expect.objectContaining({
				method: "PATCH",
				body: JSON.stringify({ name: "msd-tracker-state.json" }),
			}),
		);
		expect(driveFetch).toHaveBeenNthCalledWith(
			3,
			"https://www.googleapis.com/drive/v3/files/legacy?alt=media",
			expect.anything(),
		);
	});

	it("creates an MSD backup when only unrelated files exist", async () => {
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "pn", name: "pn-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => ({ id: "msd" }) });

		await initSync();

		const form = driveFetch.mock.calls[1]?.[1]?.body as FormData;
		expect(await (form.get("metadata") as Blob).text()).toBe(
			JSON.stringify({
				name: "msd-tracker-state.json",
				parents: ["appDataFolder"],
			}),
		);
	});

	it("reports safe list and rename failures with HTTP status", async () => {
		driveFetch.mockResolvedValueOnce({ ok: false, status: 503 });

		await initSync();
		expect(useAppStore.getState().syncError).toBe(
			"Google Drive finding remote file failed (HTTP 503)",
		);

		teardownSync();
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ files: [{ id: "legacy", name: "state.json" }] }),
			})
			.mockResolvedValueOnce({ ok: false, status: 403 });
		await initSync();
		expect(useAppStore.getState().syncError).toBe(
			"Google Drive renaming remote file failed (HTTP 403)",
		);
	});

	it("serializes edits during an upload and sends the latest snapshot last", async () => {
		sessionStorage.setItem(G_ACCESS_TOKEN_SESSION, "token");
		useAppStore.setState({ backupUpdatedAt: 20, isHydrated: true });
		const remoteBackup = {
			backupUpdatedAt: 20,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
		};
		let finishFirstUpload: (() => void) | undefined;
		let activeUploads = 0;
		let maximumActiveUploads = 0;
		const uploadedRevisions: number[] = [];
		const uploadedShowFullyCompleted: boolean[] = [];
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup })
			.mockImplementation(async (_input, init) => {
				activeUploads += 1;
				maximumActiveUploads = Math.max(maximumActiveUploads, activeUploads);
				const uploadedBackup = JSON.parse(String(init?.body));
				uploadedRevisions.push(uploadedBackup.backupUpdatedAt);
				uploadedShowFullyCompleted.push(
					uploadedBackup.checklistPreferences.showFullyCompleted,
				);
				if (uploadedRevisions.length === 1) {
					await new Promise<void>((resolve) => {
						finishFirstUpload = resolve;
					});
				}
				activeUploads -= 1;
				return { ok: true };
			});

		await initSync();
		useAppStore.setState({
			backupUpdatedAt: 21,
			checklistPreferences: {
				...defaultChecklistPreferences,
				showFullyCompleted: false,
			},
		});
		expect(uploadedRevisions).toEqual([21]);
		expect(uploadedShowFullyCompleted).toEqual([false]);
		expect(toast.success).not.toHaveBeenCalledWith("Sync success", {
			id: "google-drive-sync",
		});

		useAppStore.setState({ backupUpdatedAt: 22 });
		useAppStore.setState({
			backupUpdatedAt: 23,
			checklistPreferences: {
				...defaultChecklistPreferences,
				showFullyCompleted: true,
			},
		});
		expect(uploadedRevisions).toEqual([21]);
		finishFirstUpload?.();
		await vi.waitFor(() => expect(uploadedRevisions).toEqual([21, 23]));

		expect(maximumActiveUploads).toBe(1);
		expect(uploadedShowFullyCompleted).toEqual([false, true]);
		expect(toast.success).toHaveBeenCalledWith("Sync success", {
			id: "google-drive-sync",
		});
	});

	it("retains a failed snapshot for manual retry", async () => {
		sessionStorage.setItem(G_ACCESS_TOKEN_SESSION, "token");
		useAppStore.setState({ backupUpdatedAt: 20, isHydrated: true });
		const uploadedRevisions: number[] = [];
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					backupUpdatedAt: 20,
					monsterCodexCompleted: [],
					charactersOwned: {},
					monsterlingsOwned: {},
					loadouts: {},
				}),
			})
			.mockImplementationOnce(async (_input, init) => {
				uploadedRevisions.push(JSON.parse(String(init?.body)).backupUpdatedAt);
				return { ok: false, status: 400 };
			})
			.mockImplementationOnce(async (_input, init) => {
				uploadedRevisions.push(JSON.parse(String(init?.body)).backupUpdatedAt);
				return { ok: true };
			});

		await initSync();
		useAppStore.setState({ backupUpdatedAt: 21 });
		await vi.waitFor(() =>
			expect(useAppStore.getState().syncStatus).toBe("failed"),
		);
		expect(uploadedRevisions).toEqual([21]);
		useAppStore.setState({ backupUpdatedAt: 22 });
		await Promise.resolve();
		expect(uploadedRevisions).toEqual([21]);

		retrySync();
		await vi.waitFor(() => expect(uploadedRevisions).toEqual([21, 22]));
		await vi.waitFor(() =>
			expect(useAppStore.getState().syncStatus).toBe("idle"),
		);
		expect(toast.success).toHaveBeenCalledWith("Sync success", {
			id: "google-drive-sync",
		});
	});

	it("refreshes before retrying after initialization failed", async () => {
		useAppStore.setState({ backupUpdatedAt: 20, isHydrated: true });
		driveFetch
			.mockResolvedValueOnce({ ok: false, status: 500 })
			.mockResolvedValueOnce({ ok: false, status: 500 });

		await initSync();
		expect(useAppStore.getState().syncStatus).toBe("failed");

		retrySync();
		await vi.waitFor(() =>
			expect(refreshGoogleAccessToken).toHaveBeenCalledWith(
				"manual-retry",
				expect.anything(),
			),
		);
		expect(useAppStore.getState().syncStatus).toBe("failed");
	});

	it("does not upload when retry initialization discovers a conflict", async () => {
		useAppStore.setState({ backupUpdatedAt: 20, isHydrated: true });
		driveFetch
			.mockResolvedValueOnce({ ok: false, status: 500 })
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					backupUpdatedAt: 21,
					monsterCodexCompleted: [],
					charactersOwned: {},
					monsterlingsOwned: {},
					loadouts: {},
				}),
			});

		await initSync();
		retrySync();
		await vi.waitFor(() =>
			expect(useAppStore.getState().syncConflict).not.toBeNull(),
		);

		expect(driveFetch).toHaveBeenCalledTimes(3);
		expect(driveFetch.mock.calls[2][1]?.method).toBeUndefined();
	});

	it("aborts a pending manual refresh during teardown", async () => {
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					backupUpdatedAt: 20,
					monsterCodexCompleted: [],
					charactersOwned: {},
					monsterlingsOwned: {},
					loadouts: {},
				}),
			});
		await initSync();
		refreshGoogleAccessToken.mockImplementationOnce(
			async (_reason, signal?: AbortSignal) =>
				await new Promise<string>((_resolve, reject) => {
					signal?.addEventListener("abort", () =>
						reject(new DOMException("Aborted", "AbortError")),
					);
				}),
		);

		retrySync();
		teardownSync();
		await Promise.resolve();
		expect(driveFetch).toHaveBeenCalledTimes(2);
	});

	it("aborts an active upload during teardown", async () => {
		sessionStorage.setItem(G_ACCESS_TOKEN_SESSION, "token");
		useAppStore.setState({ backupUpdatedAt: 20, isHydrated: true });
		let wasAborted = false;
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					backupUpdatedAt: 20,
					monsterCodexCompleted: [],
					charactersOwned: {},
					monsterlingsOwned: {},
					loadouts: {},
				}),
			})
			.mockImplementationOnce(
				async (_input, init) =>
					await new Promise((_resolve, reject) => {
						init?.signal?.addEventListener("abort", () => {
							wasAborted = true;
							reject(new DOMException("Aborted", "AbortError"));
						});
					}),
			);

		await initSync();
		useAppStore.setState({ backupUpdatedAt: 21 });
		await vi.waitFor(() =>
			expect(useAppStore.getState().syncStatus).toBe("syncing"),
		);
		teardownSync();

		await vi.waitFor(() => expect(wasAborted).toBe(true));
		expect(useAppStore.getState().syncStatus).toBe("idle");
		expect(toast.dismiss).toHaveBeenCalledWith("google-drive-sync");
		expect(toast.success).not.toHaveBeenCalledWith("Sync success", {
			id: "google-drive-sync",
		});
	});

	it("selects canonical levels and strips legacy instance values", () => {
		const monsterling = {
			monsterling_id: 67,
			tier_id: 5 as const,
			traits: [],
		};
		useAppStore.setState({
			monsterlingsOwned: {
				lower: { ...monsterling, link_chain_level: 3 } as never,
				current: { ...monsterling, link_chain_level: 5 } as never,
				ineligible: {
					...monsterling,
					monsterling_id: 1,
					link_chain_level: 5,
				} as never,
			},
			monsterlingLinkChainLevels: { 67: 4, 68: 2 },
			monsterlingLinkChainPinnedIds: [68, 67, 68, 1],
			loadoutSnapshots: { saved: { id: "saved" } as never },
			loadoutCardPreferences: { showArtifactsAndEquipment: false },
			navigationPreferences: {
				showAssets: false,
				showArtifactCatalog: false,
				showCharacterCatalog: false,
				showEquipment: false,
				showMonsterlingCatalog: false,
			},
		});

		const selected = select(useAppStore.getState());
		expect(selected.monsterlingLinkChainLevels).toEqual({ 67: 5, 68: 2 });
		expect(selected.monsterlingsOwned.lower).not.toHaveProperty(
			"link_chain_level",
		);
		expect(selected.monsterlingsOwned.current).not.toHaveProperty(
			"link_chain_level",
		);
		expect(selected.monsterlingLinkChainLevels).not.toHaveProperty("1");
		expect(selected.monsterlingLinkChainPinnedIds).toEqual([68, 67]);
		expect(selected.loadoutSnapshots).toEqual({
			saved: { id: "saved" },
		});
		expect(selected.loadoutCardPreferences).toEqual({
			showArtifactsAndEquipment: false,
		});
		expect(selected.navigationPreferences).toEqual({
			showAssets: false,
			showArtifactCatalog: false,
			showCharacterCatalog: false,
			showEquipment: false,
			showMonsterlingCatalog: false,
		});
		expect(selected.loadoutPreviewPreferences).toEqual({
			hideEquipment: true,
			hideStatValues: true,
			compactMonsterlings: true,
		});
		expect(selected).not.toHaveProperty("syncInProgress");
		expect(selected.checklistTasks).toEqual({});
		expect(selected.checklistCompletions).toEqual({});
		expect(selected.checklistPermanentNotes).toEqual({});
		expect(selected.checklistPreferences).toEqual(defaultChecklistPreferences);
	});

	it("selects retained levels without owned copies", () => {
		useAppStore.setState({
			monsterlingsOwned: {},
			monsterlingLinkChainLevels: { 67: 4 },
			monsterlingLinkChainPinnedIds: [67],
		});

		expect(select(useAppStore.getState()).monsterlingLinkChainLevels).toEqual({
			67: 4,
		});
		expect(
			select(useAppStore.getState()).monsterlingLinkChainPinnedIds,
		).toEqual([67]);
	});

	it("strips legacy expired visibility from selected preferences", () => {
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				showExpired: false,
			} as never,
		});

		expect(select(useAppStore.getState()).checklistPreferences).toEqual(
			defaultChecklistPreferences,
		);
	});

	it("downloads retained levels without owned copies", async () => {
		const backup = {
			backupUpdatedAt: 1,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			monsterlingLinkChainLevels: { 67: 4 },
			monsterlingLinkChainPinnedIds: [67, 1],
			loadouts: {
				team: {
					id: "team",
					name: "Team",
					characters: [
						{
							characterId: 1,
							monsterlingIds: [null, null, null],
							equipment_ids: [1, 2, null, null],
						},
						{ characterId: 2, monsterlingIds: [null, null, null] },
						{ characterId: 3, monsterlingIds: [null, null, null] },
					],
				},
			},
		};
		driveFetch
			.mockResolvedValueOnce({
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ json: async () => backup });

		await initSync();
		driveFetch.mockResolvedValueOnce({ json: async () => backup });

		const downloaded = await download();
		expect(downloaded?.monsterlingsOwned).toEqual({});
		expect(downloaded?.monsterlingLinkChainLevels).toEqual({ 67: 4 });
		expect(downloaded?.monsterlingLinkChainPinnedIds).toEqual([67]);
		expect(downloaded?.loadoutSnapshots).toEqual({});
		expect(downloaded?.accountProgression.elemental_sanctum).toEqual({});
		expect(downloaded?.loadoutCardPreferences).toEqual({
			showArtifactsAndEquipment: true,
		});
		expect(downloaded?.loadoutSharingVisibility).toEqual({
			stats: true,
			equipment: true,
			sanctum: true,
		});
		expect(downloaded?.loadoutPreviewPreferences).toEqual({
			hideEquipment: true,
			hideStatValues: true,
			compactMonsterlings: true,
		});
		expect(
			downloaded?.loadouts.team.characters.map(
				({ artifactInstanceId }) => artifactInstanceId,
			),
		).toEqual([null, null, null]);
		expect(
			downloaded?.loadouts.team.characters.map(
				({ equipment_ids }) => equipment_ids,
			),
		).toEqual([
			[1, 2, null, null],
			[null, null, null, null],
			[null, null, null, null],
		]);
		expect(downloaded?.loadouts.team.characters[0].pinned_stat_ids).toEqual([
			"atk",
			"crit_rate",
			"crit_dmg",
			"special_skill_cd",
			"element_atk",
		]);
	});

	it("migrates existing levels when downloading a legacy backup", async () => {
		const legacyBackup = {
			backupUpdatedAt: 1,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {
				lower: {
					monsterling_id: 67,
					tier_id: 5,
					link_chain_level: 3,
					traits: [],
				},
				higher: {
					monsterling_id: 67,
					tier_id: 4,
					link_chain_level: 5,
					traits: [],
				},
				invalid: {
					monsterling_id: 68,
					tier_id: 5,
					link_chain_level: 8,
					traits: [],
				},
			},
			loadouts: {},
			checklistPreferences: { showExpired: false, showUpcoming: false },
			loadoutCardPreferences: { showArtifactsAndEquipment: false },
			navigationPreferences: {
				showAssets: false,
				showArtifactCatalog: false,
				showEquipment: false,
			},
		};
		driveFetch
			.mockResolvedValueOnce({
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ json: async () => legacyBackup });

		await initSync();
		expect(
			useAppStore.getState().syncConflict?.local.metadata.checklistTasks,
		).toBe(0);
		expect(
			useAppStore.getState().syncConflict?.remote.metadata.checklistCompletions,
		).toBe(0);
		driveFetch.mockResolvedValueOnce({ json: async () => legacyBackup });

		const downloaded = await download();

		expect(downloaded?.monsterlingLinkChainLevels).toEqual({ 67: 5 });
		expect(downloaded?.monsterlingsOwned.lower).not.toHaveProperty(
			"link_chain_level",
		);
		expect(downloaded?.monsterlingsOwned.higher).not.toHaveProperty(
			"link_chain_level",
		);
		expect(downloaded?.checklistTasks).toEqual({});
		expect(downloaded?.checklistCompletions).toEqual({});
		expect(downloaded?.checklistPermanentNotes).toEqual({});
		expect(downloaded?.checklistPreferences).toEqual({
			...defaultChecklistPreferences,
			showUpcoming: false,
		});
		expect(downloaded?.checklistPreferences).not.toHaveProperty("showExpired");
		expect(downloaded?.checklistPreferences.showFullyCompleted).toBe(true);
		expect(downloaded?.loadoutCardPreferences).toEqual({
			showArtifactsAndEquipment: false,
		});
		expect(downloaded?.navigationPreferences).toEqual({
			showAssets: false,
			showArtifactCatalog: false,
			showCharacterCatalog: true,
			showEquipment: false,
			showMonsterlingCatalog: true,
		});
	});

	it("normalizes checklist tasks and event metadata without changing the local backup timestamp", async () => {
		useAppStore.setState({ backupUpdatedAt: 77 });
		const legacyBackup = {
			backupUpdatedAt: 1,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
			checklistTasks: {
				legacy: {
					title: "Legacy",
					kind: "custom",
					startAt: "2026-07-27T00:00:00+08:00",
					recurrence: "daily",
					scheduleVersion: 1,
				},
				anniversary: {
					title: "Anniversary check-in",
					noticeTitle: "MONGIL: STAR DIVE 100-Day Anniversary Events Notice",
					kind: "event",
					startAt: "2026-07-22T00:00:00.000Z",
					endAt: "2026-08-11T23:59:00.000Z",
					recurrence: "daily",
					scheduleVersion: 1,
				},
			},
			checklistPermanentNotes: {
				"missing-definition": "  Remote note  ",
				blank: " ",
			},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => legacyBackup })
			.mockResolvedValueOnce({ ok: true, json: async () => legacyBackup });

		await initSync();

		const downloaded = await download();
		expect(downloaded?.checklistTasks.legacy.startAt).toBe(
			"2026-07-27T00:00:00.000Z",
		);
		expect(downloaded?.checklistTasks.legacy.scheduleVersion).toBe(2);
		expect(downloaded?.checklistTasks.anniversary).toMatchObject({
			kind: "event",
			source: "user",
			noticeTitle: "MONGIL: STAR DIVE 100-Day Anniversary Events Notice",
			endAt: "2026-08-11T23:59:00.000Z",
		});
		expect(downloaded?.checklistPermanentNotes).toEqual({
			"missing-definition": "Remote note",
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(77);
	});

	it("restores a corrected frozen build with the same run, even without the source inventory", async () => {
		const characters = [1, 2, 3].map((characterId) => ({
			...emptyLoadoutCharacterSlot(),
			characterId,
		})) as LoadoutOwned["characters"];
		const original: LoadoutOwned = {
			id: "original",
			name: "Original",
			characters,
		};
		const corrected = {
			...original,
			id: "corrected",
			name: "Corrected",
			characters: structuredClone(characters),
		};
		corrected.characters[0] = {
			...characters[0],
			artifactInstanceId: "orb",
			equipment_ids: [1, null, null, null],
			legendaryMonsterlingId: "legend",
			monsterlingIds: ["m", null, null],
			stat_values: { atk: 900 },
		};
		const clear = { element_id: 3 as const, level: 30, clear_time: "01:20.13" };
		useAppStore.setState({
			loadouts: { original, corrected },
			accountProgression: { conquest: {}, elemental_sanctum: { 2: 15, 3: 27 } },
			charactersOwned: Object.fromEntries(
				[1, 2, 3, 4].map((id) => [
					id,
					{
						id,
						awakening: 2,
						skills: { basic: 1, switch: 2, special: 3, ultimate: 4 },
					},
				]),
			),
			artifactsOwned: { orb: { artifact_id: 5, fusion_level: 2 } },
			monsterlingsOwned: {
				m: {
					monsterling_id: 67,
					tier_id: 5,
					traits: [{ tier_id: 5, stat_id: 7 }],
					usedBy: [1],
				},
				legend: { monsterling_id: 100001, tier_id: 5, traits: [] },
			},
			monsterlingLinkChainLevels: { 67: 3, 68: 4 },
		});
		const store = useAppStore.getState();
		const id = store.createLoadoutSnapshot({
			loadoutId: "original",
			name: "Clear",
			tag: "elemental_sanctum",
			details: clear,
			notes: "Keep me",
		}) as string;
		store.setElementalSanctumLevels({ 3: 10 });
		const before = useAppStore.getState();
		expect(
			store.updateLoadoutSnapshot(id, { replacementLoadoutId: "corrected" }),
		).toBe(true);
		const after = useAppStore.getState();
		expect(after.backupUpdatedAt).toBeGreaterThan(before.backupUpdatedAt);
		expect(after.loadouts).toBe(before.loadouts);
		expect(after.accountProgression).toEqual(before.accountProgression);
		expect(after.loadoutSnapshots[id].loadout.characters).not.toBe(
			corrected.characters,
		);
		useAppStore.setState({
			loadouts: {},
			charactersOwned: {},
			monsterlingsOwned: {},
			monsterlingLinkChainLevels: {},
			artifactsOwned: {},
		});
		const backup = JSON.parse(JSON.stringify(select(useAppStore.getState())));
		useAppStore.setState({ loadoutSnapshots: {}, backupUpdatedAt: 1 });
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => backup });
		await initSync();
		await resolveSyncConflict("remote");
		const restored = useAppStore.getState().loadoutSnapshots[id];
		expect(restored).toMatchObject({
			id,
			name: "Clear",
			tag: "elemental_sanctum",
			created_at: before.loadoutSnapshots[id].created_at,
			notes: "Keep me",
			details: clear,
			elemental_sanctum: { 2: 15, 3: 27 },
			loadout: { name: "Corrected", characters: corrected.characters },
			artifacts_owned: { orb: { artifact_id: 5, fusion_level: 2 } },
		});
		expect(Object.keys(restored.characters_owned)).toEqual(["1", "2", "3"]);
		expect(restored.monsterlings_owned).toEqual({
			m: {
				monsterling_id: 67,
				tier_id: 5,
				traits: [{ tier_id: 5, stat_id: 7 }],
			},
			legend: { monsterling_id: 100001, tier_id: 5, traits: [] },
		});
		expect(restored.monsterling_link_chain_levels).toEqual({ 67: 3 });
		expect(useAppStore.getState().accountProgression.elemental_sanctum).toEqual(
			{ 3: 10 },
		);
	});

	it("applies the exact remote conflict snapshot without uploading it", async () => {
		useAppStore.setState({
			backupUpdatedAt: 10,
			checklistTasks: {},
			accountProgression: { conquest: {}, elemental_sanctum: { 2: 9, 3: 27 } },
		});
		const remoteBackup = {
			backupUpdatedAt: 20,
			accountProgression: { elemental_sanctum: { 3: 30, 5: 65 } },
			loadoutSnapshots: {
				ice: {
					name: "Ice clear",
					tag: "elemental_sanctum",
					created_at: 2,
					loadout: { characters: [] },
					details: { element_id: 3, level: 30, clear_time: "04:08.31" },
				},
				boss: {
					name: "Conquest",
					tag: "conquest",
					created_at: 1,
					loadout: { characters: [] },
					details: {
						boss_id: 38,
						difficulty: "normal",
						level: 1,
						clear_time: "01:23.45",
						score: 12345678,
					},
				},
			},
			loadoutSharingVisibility: {
				stats: false,
				equipment: true,
				sanctum: false,
				description: "Not transferable",
			},
			loadoutPreviewPreferences: {
				hideEquipment: false,
				hideStatValues: false,
				compactMonsterlings: false,
			},
			navigationPreferences: {
				showAssets: false,
				showArtifactCatalog: false,
				showCharacterCatalog: false,
				showEquipment: false,
				showMonsterlingCatalog: false,
			},
			syncInProgress: true,
			setSyncConflict: "corrupted",
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
			checklistTasks: {
				remote: {
					id: "remote",
					title: "Remote task",
					kind: "custom",
					startAt: "2026-08-06T00:00:00.000Z",
					scheduleVersion: 2,
				},
			},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup });

		await initSync();
		expect(useAppStore.getState().syncConflict).not.toBeNull();

		expect(
			useAppStore.getState().syncConflict?.local.metadata.accountProgression
				?.elemental_sanctum,
		).toEqual({ 2: 9, 3: 27 });
		expect(
			useAppStore.getState().syncConflict?.remote.metadata.accountProgression
				?.elemental_sanctum,
		).toEqual({ 3: 30 });
		await resolveSyncConflict("remote");

		expect(useAppStore.getState().accountProgression.elemental_sanctum).toEqual(
			{ 3: 30 },
		);
		expect(useAppStore.getState().accountProgression.conquest).toEqual({
			38: { difficulty: "normal", level: 1 },
		});
		expect(useAppStore.getState().loadoutSnapshots.ice.details).toEqual(
			remoteBackup.loadoutSnapshots.ice.details,
		);
		expect(
			useAppStore.getState().loadoutSnapshots.ice.elemental_sanctum,
		).toEqual({});
		expect(useAppStore.getState().loadoutSnapshots.boss.details).toMatchObject({
			score: 12345678,
		});
		expect(useAppStore.getState().backupUpdatedAt).toBe(20);
		expect(useAppStore.getState().loadoutSharingVisibility).toEqual({
			stats: false,
			equipment: true,
			sanctum: false,
		});
		expect(useAppStore.getState().loadoutPreviewPreferences).toEqual({
			hideEquipment: false,
			hideStatValues: false,
			compactMonsterlings: false,
		});
		expect(useAppStore.getState().navigationPreferences).toEqual({
			showAssets: false,
			showArtifactCatalog: false,
			showCharacterCatalog: false,
			showEquipment: false,
			showMonsterlingCatalog: false,
		});
		expect(useAppStore.getState().checklistTasks.remote.title).toBe(
			"Remote task",
		);
		expect(useAppStore.getState().syncConflict).toBeNull();
		expect(useAppStore.getState().syncInProgress).toBe(false);
		expect(typeof useAppStore.getState().setSyncConflict).toBe("function");
		expect(toast.loading).toHaveBeenCalledWith("Downloading data", {
			id: "google-drive-sync",
		});
		expect(toast.success).toHaveBeenCalledWith("Data downloaded", {
			id: "google-drive-sync",
		});
		expect(driveFetch).toHaveBeenCalledTimes(2);
	});

	it("keeps the conflict open when keeping local fails to upload", async () => {
		useAppStore.setState({ backupUpdatedAt: 10 });
		const remoteBackup = {
			backupUpdatedAt: 20,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup })
			.mockResolvedValue({ ok: false, status: 500 });

		await initSync();
		await expect(resolveSyncConflict("local")).rejects.toThrow(
			"Failed uploading remote file",
		);
		expect(useAppStore.getState().syncConflict).not.toBeNull();
		expect(toast.loading).toHaveBeenCalledWith("Uploading data", {
			id: "google-drive-sync",
		});
		expect(toast.error).toHaveBeenCalledWith(
			"Google Drive uploading remote file failed (HTTP 500)",
			{
				id: "google-drive-sync",
			},
		);
	}, 12000);

	it("reports the upload lifecycle when keeping local conflict data", async () => {
		useAppStore.getState().setLoadoutSharingVisibility({
			stats: false,
			equipment: false,
			sanctum: true,
		});
		const slot = emptyLoadoutCharacterSlot();
		useAppStore.setState({
			loadouts: {
				saved: { id: "saved", name: "Saved", characters: [slot, slot, slot] },
			},
			navigationPreferences: {
				...DEFAULT_NAVIGATION_PREFERENCES,
				showMonsterlingCatalog: false,
			},
			backupUpdatedAt: 10,
			accountProgression: {
				conquest: { 38: { difficulty: "raging", level: 5 } },
				elemental_sanctum: { 3: 41 },
			},
		});
		const snapshotId = useAppStore.getState().createLoadoutSnapshot({
			loadoutId: "saved",
			name: "Local clear",
		}) as string;
		const remoteBackup = {
			backupUpdatedAt: 20,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup })
			.mockResolvedValueOnce({ ok: true });

		await initSync();
		await resolveSyncConflict("local");
		const uploaded = JSON.parse(String(driveFetch.mock.calls[2]?.[1]?.body));
		expect(uploaded.loadoutSharingVisibility).toEqual({
			stats: false,
			equipment: false,
			sanctum: true,
		});
		expect(uploaded.navigationPreferences.showMonsterlingCatalog).toBe(false);
		expect(uploaded.accountProgression.conquest).toEqual({
			38: { difficulty: "raging", level: 5 },
		});
		expect(uploaded.accountProgression.elemental_sanctum).toEqual({ 3: 41 });
		expect(uploaded.loadoutSnapshots[snapshotId].elemental_sanctum).toEqual({
			3: 41,
		});
		expect(uploaded).not.toHaveProperty("syncConflict");

		expect(toast.loading).toHaveBeenCalledWith("Uploading data", {
			id: "google-drive-sync",
		});
		expect(toast.success).toHaveBeenCalledWith("Data uploaded", {
			id: "google-drive-sync",
		});
		expect(useAppStore.getState().syncConflict).toBeNull();
	});

	it("does not upload local data when the remote download fails", async () => {
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: false, status: 401 });

		await initSync();

		expect(driveFetch).toHaveBeenCalledTimes(2);
		expect(useAppStore.getState().syncConflict).toBeNull();
		expect(useAppStore.getState().syncError).toBe(
			"Google Drive downloading remote file failed (HTTP 401)",
		);
	});

	it("rejects malformed durable collection fields", async () => {
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					backupUpdatedAt: 20,
					charactersOwned: [],
				}),
			});

		await initSync();

		expect(driveFetch).toHaveBeenCalledTimes(2);
		expect(useAppStore.getState().syncConflict).toBeNull();
		expect(useAppStore.getState().syncRecovery).toBe("invalid-remote");
		expect(useAppStore.getState().syncError).toBe(
			"Google Drive validating remote backup failed",
		);
	});

	it("keeps the canonical file ID and replaces an invalid remote backup on confirmation", async () => {
		useAppStore.setState({ backupUpdatedAt: 77 });
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ invalid: true }),
			})
			.mockResolvedValueOnce({ ok: true });

		await initSync();
		expect(useAppStore.getState().syncRecovery).toBe("invalid-remote");

		await keepLocalBackup();

		expect(driveFetch).toHaveBeenNthCalledWith(
			3,
			"https://www.googleapis.com/upload/drive/v3/files/file?uploadType=media",
			expect.objectContaining({ method: "PATCH" }),
		);
		expect(
			JSON.parse(String(driveFetch.mock.calls[2]?.[1]?.body)).backupUpdatedAt,
		).toBe(77);
		expect(useAppStore.getState().syncRecovery).toBeNull();
		expect(useAppStore.getState().syncStatus).toBe("idle");
		expect(toast.success).toHaveBeenCalledWith("Data uploaded", {
			id: "google-drive-sync",
		});
	});

	it("keeps recovery available when replacing an invalid remote backup fails", async () => {
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ invalid: true }),
			})
			.mockResolvedValueOnce({ ok: false, status: 400 });

		await initSync();
		await expect(keepLocalBackup()).rejects.toThrow(
			"Failed uploading remote file",
		);

		expect(useAppStore.getState().syncRecovery).toBe("invalid-remote");
		expect(useAppStore.getState().syncStatus).toBe("failed");
	});

	it("uploads a concurrent local edit before reporting invalid-backup recovery success", async () => {
		useAppStore.setState({ backupUpdatedAt: 77 });
		let finishFirstUpload: (() => void) | undefined;
		const uploadedRevisions: number[] = [];
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ invalid: true }),
			})
			.mockImplementation(async (_input, init) => {
				uploadedRevisions.push(JSON.parse(String(init?.body)).backupUpdatedAt);
				if (uploadedRevisions.length === 1) {
					await new Promise<void>((resolve) => {
						finishFirstUpload = resolve;
					});
				}
				return { ok: true };
			});

		await initSync();
		const recovery = keepLocalBackup();
		await vi.waitFor(() => expect(uploadedRevisions).toEqual([77]));
		useAppStore.setState({ backupUpdatedAt: 78 });
		finishFirstUpload?.();
		await recovery;

		expect(uploadedRevisions).toEqual([77, 78]);
		expect(toast.success).toHaveBeenCalledWith("Data uploaded", {
			id: "google-drive-sync",
		});
	});

	it("aborts invalid-backup recovery during teardown without stale state writes", async () => {
		let wasAborted = false;
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ invalid: true }),
			})
			.mockImplementationOnce(
				async (_input, init) =>
					await new Promise((_resolve, reject) => {
						init?.signal?.addEventListener("abort", () => {
							wasAborted = true;
							reject(new DOMException("Aborted", "AbortError"));
						});
					}),
			);

		await initSync();
		const recovery = keepLocalBackup();
		await vi.waitFor(() =>
			expect(useAppStore.getState().syncStatus).toBe("syncing"),
		);
		teardownSync();
		await expect(recovery).rejects.toThrow("Sync stopped");

		expect(wasAborted).toBe(true);
		expect(useAppStore.getState().syncRecovery).toBeNull();
		expect(useAppStore.getState().syncStatus).toBe("idle");
	});

	it("deduplicates repeated initialization", async () => {
		const remoteBackup = {
			backupUpdatedAt: 20,
			monsterCodexCompleted: [],
			charactersOwned: {},
			monsterlingsOwned: {},
			loadouts: {},
		};
		driveFetch
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					files: [{ id: "file", name: "msd-tracker-state.json" }],
				}),
			})
			.mockResolvedValueOnce({ ok: true, json: async () => remoteBackup });

		await Promise.all([initSync(), initSync()]);
		await initSync();

		expect(driveFetch).toHaveBeenCalledTimes(2);
	});
});
