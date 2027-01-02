// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS } from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import { useAppStore } from "@/stores/app-store";
import type { LoadoutSnapshot } from "@/stores/loadout-snapshots-slice";
import { emptyLoadoutCharacterSlot } from "@/stores/loadouts-slice";
import { LoadoutSnapshotsList } from "./loadout-snapshots-list";

const { copyImage, event } = vi.hoisted(() => ({
	copyImage: vi.fn().mockResolvedValue(undefined),
	event: vi.fn(),
}));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event }),
}));
vi.mock("@/components/loadouts/components/loadout-image-actions", () => ({
	useLoadoutImageActions: () => ({ activeAction: null, copy: copyImage }),
}));

const snapshot = (
	id: string,
	name: string,
	tag: LoadoutSnapshot["tag"],
	created_at: number,
): LoadoutSnapshot => ({
	id,
	name,
	tag,
	created_at,
	loadout: {
		id: "source",
		name: "Source",
		characters: [
			emptyLoadoutCharacterSlot(),
			emptyLoadoutCharacterSlot(),
			emptyLoadoutCharacterSlot(),
		],
	},
	characters_owned: {},
	monsterlings_owned: {},
	monsterling_link_chain_levels: {},
	artifacts_owned: {},
});

describe("LoadoutSnapshotsList", () => {
	beforeEach(() => {
		Element.prototype.scrollIntoView = vi.fn();
		event.mockClear();
		copyImage.mockClear();
		useAppStore.setState({
			accountProgression: { conquest: {}, elemental_sanctum: {} },
			loadoutSnapshots: {
				older: {
					...snapshot("older", "Alpha clear", "conquest", 1_000),
					details: {
						boss_id: 38,
						difficulty: "normal",
						level: 1,
						clear_time: "00:12.34",
						res_element_ids: [1],
					},
				},
				newer: {
					...snapshot("newer", "Beta clear", "rift", 2_000),
					details: { level: 50, clear_time: "01:02.03", score: 12_345_678 },
					notes: "Bring fire resistance",
				},
			},
		});
	});

	it("uses the fixed Conquest metadata grid in rows and previews", () => {
		render(<LoadoutSnapshotsList />);
		const tag = screen.getByText("Conquest", { selector: "span" });
		const metadata = tag.closest('[class~="grid-cols-2"]');
		expect(metadata).toBeTruthy();
		expect(metadata?.className).toContain("grid-cols-2");
		expect(metadata?.className).toContain("sm:grid-cols-3");
		expect(metadata?.children).toHaveLength(6);
		expect(
			Array.from(metadata?.children ?? []).map((cell) => cell.textContent),
		).toEqual([
			"Conquest",
			"BossCustos",
			"RES Element",
			"DifficultyNormal",
			"Level1",
			"Clear time00:12.34",
		]);
		expect(within(metadata as HTMLElement).getByText("Boss")).toBeTruthy();
		expect(
			within(metadata as HTMLElement)
				.getByAltText("Custos icon")
				.getAttribute("alt"),
		).toBe("Custos icon");
		expect(
			within(metadata as HTMLElement).getByText("Difficulty"),
		).toBeTruthy();
		expect(
			within(metadata as HTMLElement).getByAltText("Earth RES Element icon"),
		).toBeTruthy();
		for (const value of ["Custos", "Normal", "1", "00:12.34"])
			expect(
				within(metadata as HTMLElement).getByText(value).className,
			).toContain("font-semibold");
		expect(
			within(metadata as HTMLElement).getByAltText("Earth RES Element icon")
				.parentElement?.className,
		).toContain("font-semibold");

		fireEvent.click(
			screen.getByRole("button", { name: "Preview Alpha clear snapshot row" }),
		);
		const preview = within(screen.getByRole("dialog", { name: "Alpha clear" }));
		const previewMetadata = preview
			.getByText("Conquest")
			.closest('[class~="grid-cols-2"]');
		expect(
			Array.from(previewMetadata?.children ?? []).map(
				(cell) => cell.textContent,
			),
		).toEqual(
			Array.from(metadata?.children ?? []).map((cell) => cell.textContent),
		);
		expect(preview.getByAltText("Custos icon")).toBeTruthy();
		expect(preview.getByAltText("Earth RES Element icon")).toBeTruthy();
	});

	it("reserves the Conquest RES Element grid cell when unset", () => {
		useAppStore.setState((state) => ({
			loadoutSnapshots: {
				...state.loadoutSnapshots,
				older: {
					...state.loadoutSnapshots.older,
					details: {
						boss_id: 38,
						difficulty: "normal",
						level: 1,
						clear_time: "00:12.34",
					},
				},
			},
		}));
		render(<LoadoutSnapshotsList />);
		const metadata = screen
			.getByText("Conquest", { selector: "span" })
			.closest('[class~="grid-cols-2"]');
		expect(metadata?.children).toHaveLength(6);
		expect(metadata?.children[2]?.textContent).toBe("");
	});

	it.each([
		{
			name: "Ice clear",
			tag: "elemental_sanctum",
			details: { element_id: 3, level: 30, clear_time: "04:08.31" },
			expected: ["Frozen Tundra", "30", "04:08.31"],
		},
		{
			name: "Boss clear",
			tag: "conquest",
			details: {
				boss_id: 38,
				difficulty: "normal",
				level: 10,
				clear_time: "02:35.46",
				score: 12_345_678,
			},
			expected: ["Score", "12,345,678"],
		},
	] as const)("shows $tag results on cards, previews and copied images", async ({
		name,
		tag,
		details,
		expected,
	}) => {
		useAppStore.setState({
			loadoutSnapshots: {
				saved: { ...snapshot("saved", name, tag, 1), details },
			},
			accountProgression: { conquest: {}, elemental_sanctum: { 3: 41 } },
		});
		render(<LoadoutSnapshotsList />);
		for (const value of expected) expect(screen.getByText(value)).toBeTruthy();
		if (tag === "elemental_sanctum") {
			expect(screen.getByAltText("Ice icon")).toBeTruthy();
			expect(screen.queryByText("Score")).toBeNull();
		}
		fireEvent.click(
			screen.getByRole("button", { name: `Preview ${name} snapshot row` }),
		);
		const preview = within(screen.getByRole("dialog", { name }));
		for (const value of expected) expect(preview.getByText(value)).toBeTruthy();
		fireEvent.click(
			preview.getByRole("button", { name: `Copy ${name} image` }),
		);
		await waitFor(() => expect(copyImage).toHaveBeenCalledOnce());
		const image = within(copyImage.mock.calls[0][1] as HTMLElement);
		for (const value of expected) expect(image.getByText(value)).toBeTruthy();
	});

	it("filters Sanctum clears by one or more elements and clears selections on a tag switch", () => {
		const sanctum = (name: string, element_id: 2 | 3 | 4): LoadoutSnapshot => ({
			...snapshot(name, name, "elemental_sanctum", 1),
			details: { element_id, level: 12, clear_time: "01:30.00" },
		});
		useAppStore.setState({
			loadoutSnapshots: {
				fire: sanctum("Fire run", 2),
				ice: sanctum("Ice run", 3),
				lightning: sanctum("Lightning run", 4),
			},
		});
		render(<LoadoutSnapshotsList />);
		const tag = screen.getByRole("button", { name: "Elemental Sanctum" });
		fireEvent.click(tag);
		expect(
			screen.queryByRole("combobox", { name: /by boss|by Difficulty/ }),
		).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Ice" }));
		expect(screen.queryByText("Fire run")).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Fire" }));
		expect(screen.getByText("Ice run")).toBeTruthy();
		expect(screen.getByText("Fire run")).toBeTruthy();
		expect(screen.queryByText("Lightning run")).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "All tags" }));
		fireEvent.click(tag);
		expect(screen.getByText("Lightning run")).toBeTruthy();
	});

	it("corrects a Conquest record independently of existing snapshots", async () => {
		useAppStore.setState({
			accountProgression: {
				conquest: { 38: { difficulty: "normal", level: 15 } },
				elemental_sanctum: { 3: 27 },
			},
		});
		render(<LoadoutSnapshotsList />);
		fireEvent.click(screen.getByRole("button", { name: "Conquest" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Edit highest levels" }),
		);
		fireEvent.keyDown(
			screen.getByRole("combobox", { name: "Custos highest difficulty" }),
			{ key: "ArrowDown" },
		);
		fireEvent.click(screen.getByRole("option", { name: "Abyss" }));
		expect(
			screen.getByRole("combobox", { name: "Custos highest level" })
				.textContent,
		).toBe("10");
		fireEvent.click(screen.getByRole("button", { name: "Save levels" }));
		await waitFor(() =>
			expect(useAppStore.getState().accountProgression).toEqual({
				conquest: { 38: { difficulty: "abyss", level: 10 } },
				elemental_sanctum: { 3: 27 },
			}),
		);
		expect(event).toHaveBeenCalledWith("conquest_clears_update");
		fireEvent.click(screen.getByRole("button", { name: "Edit Alpha clear" }));
		expect(
			screen.getByRole("combobox", { name: "Difficulty" }).textContent,
		).toBe("Normal");
		expect(screen.getByRole("combobox", { name: "Level" }).textContent).toBe(
			"1",
		);
	});
	it("edits highest levels independently of snapshots and only on save", async () => {
		useAppStore.setState({
			accountProgression: { conquest: {}, elemental_sanctum: { 2: 9, 3: 41 } },
			loadoutSnapshots: {},
		});
		render(<LoadoutSnapshotsList />);
		fireEvent.click(screen.getByRole("button", { name: "Elemental Sanctum" }));
		const edit = screen.getByRole("button", { name: "Edit highest levels" });
		fireEvent.click(edit);
		const ice = screen.getByRole("combobox", { name: "Ice highest level" });
		expect(ice.textContent).toBe("41");
		fireEvent.keyDown(ice, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "30" }));
		expect(useAppStore.getState().accountProgression.elemental_sanctum).toEqual(
			{
				2: 9,
				3: 41,
			},
		);
		fireEvent.click(screen.getByRole("button", { name: "Save levels" }));
		await waitFor(() =>
			expect(
				useAppStore.getState().accountProgression.elemental_sanctum,
			).toEqual({
				2: 9,
				3: 30,
			}),
		);
		expect(event).toHaveBeenCalledWith("elemental_sanctum_levels_update");
		expect(screen.getByRole("button", { name: "Ice" }).textContent).toContain(
			"30",
		);
		expect(useAppStore.getState().loadoutSnapshots).toEqual({});
	});

	it("shows the Legendary Monsterling in rows, previews, and exports", async () => {
		useAppStore.setState({
			loadoutSnapshots: {
				legendary: {
					...snapshot("legendary", "Legendary clear", "legendary_conquest", 1),
					details: {
						monsterling_id: 100_002,
						element_id: 1,
						score: 1,
					},
				},
			},
		});
		render(<LoadoutSnapshotsList />);

		expect(screen.getByText("Sorin")).toBeTruthy();
		expect(screen.getByAltText("Sorin icon")).toBeTruthy();
		fireEvent.click(
			screen.getByRole("button", {
				name: "Preview Legendary clear snapshot row",
			}),
		);
		const preview = within(
			screen.getByRole("dialog", { name: "Legendary clear" }),
		);
		expect(preview.getByText("Sorin")).toBeTruthy();
		expect(preview.getByAltText("Sorin icon")).toBeTruthy();
		fireEvent.click(
			preview.getByRole("button", { name: "Copy Legendary clear image" }),
		);
		await waitFor(() => expect(copyImage).toHaveBeenCalledOnce());
		const exportSurface = copyImage.mock.calls[0][1] as HTMLElement;
		expect(within(exportSurface).getByText("Sorin")).toBeTruthy();
		expect(within(exportSurface).getByAltText("Sorin icon")).toBeTruthy();
	});

	afterEach(cleanup);

	it("shows frozen snapshot metadata and filters by snapshot name", () => {
		render(<LoadoutSnapshotsList />);
		expect(screen.queryByRole("time")).toBeNull();
		expect(screen.queryByText(new Date(2_000).toLocaleString())).toBeNull();
		const tag = screen.getByText("Rift", { selector: "span" });
		expect(tag.parentElement?.textContent).toContain(
			"Level 50 · Clear time 01:02.03 · Score 12,345,678",
		);
		for (const value of ["50", "01:02.03", "12,345,678"])
			expect(screen.getByText(value).className).toContain("font-semibold");
		expect(screen.getByText(/Note:/).closest("p")?.textContent).toBe(
			"Note: Bring fire resistance",
		);
		fireEvent.change(
			screen.getByRole("textbox", { name: "Search loadout snapshots" }),
			{
				target: { value: "alpha" },
			},
		);
		expect(screen.getByText("Alpha clear")).toBeTruthy();
		expect(screen.queryByText("Beta clear")).toBeNull();
	});

	it("uses exclusive ordered tag buttons and resets every toolbar control", () => {
		useAppStore.setState({
			loadoutSnapshots: {
				conquest: snapshot("conquest", "Conquest clear", "conquest", 1),
				rift: snapshot("rift", "Rift clear", "rift", 2),
				legendary: snapshot(
					"legendary",
					"Legendary clear",
					"legendary_conquest",
					3,
				),
				sanctum: snapshot("sanctum", "Sanctum clear", "elemental_sanctum", 5),
				others: snapshot("others", "Other clear", "others", 4),
			},
		});
		render(<LoadoutSnapshotsList />);

		const tagGroup = screen.getByRole("group", {
			name: "Filter loadout snapshots by tag",
		});
		const tagButtons = within(tagGroup).getAllByRole("button");
		expect(tagGroup.className).toContain("max-w-full");
		expect(tagGroup.className).toContain("flex-wrap");
		expect(tagButtons.map((button) => button.textContent)).toEqual([
			"All tags",
			"Conquest",
			"Rift",
			"Legendary Conquest",
			"Elemental Sanctum",
			"Others",
		]);
		expect(screen.getAllByRole("combobox")).toHaveLength(2);

		for (const [label, visibleName] of [
			["Conquest", "Conquest clear"],
			["Rift", "Rift clear"],
			["Legendary Conquest", "Legendary clear"],
			["Elemental Sanctum", "Sanctum clear"],
			["Others", "Other clear"],
		] as const) {
			fireEvent.click(within(tagGroup).getByRole("button", { name: label }));
			expect(screen.getByText(visibleName)).toBeTruthy();
			expect(
				tagButtons.filter(
					(button) => button.getAttribute("aria-pressed") === "true",
				),
			).toEqual([within(tagGroup).getByRole("button", { name: label })]);
		}

		fireEvent.change(
			screen.getByRole("textbox", { name: "Search loadout snapshots" }),
			{ target: { value: "Other" } },
		);
		const sort = screen.getByRole("combobox", {
			name: "Sort loadout snapshots",
		});
		fireEvent.keyDown(sort, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "Created: Oldest" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Clear loadout snapshot filters" }),
		);

		expect(
			(
				screen.getByRole("textbox", {
					name: "Search loadout snapshots",
				}) as HTMLInputElement
			).value,
		).toBe("");
		expect(
			within(tagGroup)
				.getByRole("button", { name: "All tags" })
				.getAttribute("aria-pressed"),
		).toBe("true");
		expect(sort.textContent).toContain("Created: Newest");
		expect(
			screen.getByRole("group", { name: "Sort loadout snapshots" }),
		).toBeTruthy();
		expect(
			screen.getByRole("group", { name: "Clear loadout snapshot filters" }),
		).toBeTruthy();
	});

	it("uses the tag-specific badge colors in rows and previews", () => {
		useAppStore.setState({
			loadoutSnapshots: {
				conquest: snapshot("conquest", "Conquest", "conquest", 1),
				rift: snapshot("rift", "Rift", "rift", 2),
				legendary: snapshot("legendary", "Legendary", "legendary_conquest", 3),
				others: snapshot("others", "Others", "others", 4),
			},
		});
		render(<LoadoutSnapshotsList />);
		expect(
			screen
				.getAllByText("Conquest")
				.find((element) => element.tagName === "SPAN")?.className,
		).toContain("bg-rose-100");
		expect(
			screen.getAllByText("Rift").find((element) => element.tagName === "SPAN")
				?.className,
		).toContain("bg-violet-100");
		expect(
			screen
				.getAllByText("Legendary Conquest")
				.find((element) => element.tagName === "SPAN")?.className,
		).toContain("bg-amber-100");
		expect(
			screen
				.getAllByText("Others")
				.find((element) => element.tagName === "SPAN")?.className,
		).toContain("bg-slate-100");
	});

	it("shows conditional metadata filters with multi-select OR behavior", () => {
		useAppStore.setState({
			loadoutSnapshots: {
				fire: {
					...snapshot("fire", "Fire run", "legendary_conquest", 1),
					details: {
						monsterling_id: 100_001,
						element_id: 2,
						res_element_ids: [1],
						score: 1_234,
					},
				},
				earth: {
					...snapshot("earth", "Earth run", "legendary_conquest", 2),
					details: { monsterling_id: 100_002, element_id: 1, score: 1 },
				},
				missing: snapshot(
					"missing",
					"Missing element",
					"legendary_conquest",
					3,
				),
			},
		});
		render(<LoadoutSnapshotsList />);
		expect(screen.getByText("Reginula")).toBeTruthy();
		expect(screen.getByText("Sorin")).toBeTruthy();
		expect(screen.getByAltText("Fire icon").parentElement?.className).toContain(
			"font-semibold",
		);
		expect(
			screen.getByAltText("Earth RES Element icon").parentElement?.className,
		).toContain("font-semibold");
		expect(screen.getByText("1,234").className).toContain("font-semibold");

		const tagGroup = screen.getByRole("group", {
			name: "Filter loadout snapshots by tag",
		});
		fireEvent.click(
			within(tagGroup).getByRole("button", { name: "Legendary Conquest" }),
		);
		const boss = screen.getByRole("combobox", {
			name: "Filter loadout snapshots by boss",
		});
		expect(boss.textContent).toContain("All Bosses");
		fireEvent.keyDown(boss, { key: "ArrowDown" });
		expect(
			screen.getAllByRole("option").map((option) => option.textContent),
		).toEqual(["All Bosses", "Reginula", "Sorin"]);
		expect(screen.getAllByAltText("Reginula icon")).toHaveLength(2);
		expect(screen.getAllByAltText("Sorin icon")).toHaveLength(2);
		fireEvent.click(screen.getByRole("option", { name: /Sorin/ }));
		expect(screen.getByText("Earth run")).toBeTruthy();
		expect(screen.queryByText("Fire run")).toBeNull();
		fireEvent.keyDown(boss, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "All Bosses" }));
		const elementGroup = screen.getByRole("group", {
			name: "Filter loadout snapshots by element",
		});
		expect(within(elementGroup).getAllByRole("button")).toHaveLength(5);
		fireEvent.click(within(elementGroup).getByRole("button", { name: "Fire" }));
		fireEvent.click(
			within(elementGroup).getByRole("button", { name: "Earth" }),
		);
		expect(screen.getByText("Fire run")).toBeTruthy();
		expect(screen.getByText("Earth run")).toBeTruthy();
		expect(screen.queryByText("Missing element")).toBeNull();

		fireEvent.click(within(tagGroup).getByRole("button", { name: "Conquest" }));
		expect(
			screen.queryByRole("combobox", {
				name: "Filter loadout snapshots by boss",
			}),
		).toBeNull();
		expect(
			screen.queryByRole("group", {
				name: "Filter loadout snapshots by element",
			}),
		).toBeNull();
		const bossGroup = screen.getByRole("group", {
			name: "Filter loadout snapshots by boss",
		});
		expect(within(bossGroup).getAllByRole("button")).toHaveLength(
			LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.length,
		);
		fireEvent.click(
			within(tagGroup).getByRole("button", { name: "Legendary Conquest" }),
		);
		expect(
			screen.getByRole("combobox", {
				name: "Filter loadout snapshots by boss",
			}).textContent,
		).toContain("All Bosses");
		const resetElementGroup = screen.getByRole("group", {
			name: "Filter loadout snapshots by element",
		});
		expect(
			within(resetElementGroup)
				.getAllByRole("button")
				.every((button) => button.getAttribute("aria-pressed") === "false"),
		).toBe(true);
		expect(screen.getByText("Missing element")).toBeTruthy();

		fireEvent.click(
			within(resetElementGroup).getByRole("button", { name: "Fire" }),
		);
		fireEvent.click(
			screen.getByRole("button", { name: "Clear loadout snapshot filters" }),
		);
		expect(
			screen.queryByRole("group", {
				name: "Filter loadout snapshots by element",
			}),
		).toBeNull();
		fireEvent.click(
			within(tagGroup).getByRole("button", { name: "Legendary Conquest" }),
		);
		expect(
			within(
				screen.getByRole("group", {
					name: "Filter loadout snapshots by element",
				}),
			)
				.getAllByRole("button")
				.every((button) => button.getAttribute("aria-pressed") === "false"),
		).toBe(true);
		expect(screen.getByText("Missing element")).toBeTruthy();
	});

	it("keeps frozen build images out of compact snapshot rows", () => {
		const frozenSnapshot = snapshot("frozen", "Frozen team", "others", 3_000);
		frozenSnapshot.loadout.characters[0] = {
			...emptyLoadoutCharacterSlot(),
			characterId: 1,
		};
		frozenSnapshot.characters_owned = {
			1: {
				id: 1,
				awakening: 5,
				skills: { basic: 1, switch: 2, special: 3, ultimate: 4 },
			},
		};
		useAppStore.setState({ loadoutSnapshots: { frozen: frozenSnapshot } });

		render(<LoadoutSnapshotsList />);

		expect(
			screen.queryByAltText(`${CHARACTERS_DATA[1].tier_id} background`),
		).toBeNull();
		expect(screen.queryByRole("img")).toBeNull();
		expect(
			screen.queryByRole("button", {
				name: `Edit ${CHARACTERS_DATA[1].name} character`,
			}),
		).toBeNull();
	});

	it("opens preview from the row and exposes direct snapshot actions", () => {
		render(<LoadoutSnapshotsList />);
		for (const name of [
			"Preview Beta clear",
			"Edit Beta clear",
			"Copy Beta clear image",
			"Delete Beta clear",
		])
			expect(screen.getByRole("button", { name })).toBeTruthy();
		fireEvent.click(
			screen.getByRole("button", { name: "Preview Beta clear snapshot row" }),
		);
		const timestamp = screen.getByRole("time");
		expect(timestamp.textContent).toBe(
			`Created ${new Date(2_000).toLocaleString()}`,
		);
		expect(timestamp.className).toContain("text-[10px]");
		expect(timestamp.previousElementSibling?.getAttribute("data-slot")).toBe(
			"dialog-header",
		);
		expect(screen.getByText("Loadout Snapshot")).toBeTruthy();
		const previewDialog = within(
			screen.getByRole("dialog", { name: "Beta clear" }),
		);
		expect(
			previewDialog.getByRole("button", { name: "Edit Beta clear" }),
		).toBeTruthy();
		expect(
			previewDialog.getByRole("button", { name: "Copy Beta clear image" }),
		).toBeTruthy();
		expect(
			previewDialog.getByRole("button", { name: "Delete Beta clear" }),
		).toBeTruthy();
		expect(
			previewDialog.queryByRole("button", { name: "Preview Beta clear" }),
		).toBeNull();
		const previewSurface = within(screen.getByTestId("loadout-share-surface"));
		expect(previewSurface.queryByText(/Note:/)).toBeNull();
		const showNotes = screen.getByRole("checkbox", { name: "Show notes" });
		expect(showNotes.getAttribute("data-state")).toBe("unchecked");
		fireEvent.click(showNotes);
		expect(previewSurface.getByText(/Note:/).closest("p")?.textContent).toBe(
			"Note: Bring fire resistance",
		);
		fireEvent.click(
			previewDialog.getByRole("button", { name: "Edit Beta clear" }),
		);
		expect(
			screen.getByRole("heading", { name: "Edit loadout snapshot" }),
		).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		fireEvent.click(
			screen.getAllByRole("button", { name: "Delete Beta clear" })[0],
		);
		expect(
			screen.getByRole("heading", { name: "Delete loadout snapshot?" }),
		).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		expect(useAppStore.getState().loadoutSnapshots.newer).toBeUndefined();
	});

	it("uses saved preview defaults for direct snapshot exports", async () => {
		const newer = useAppStore.getState().loadoutSnapshots.newer;
		useAppStore.setState({
			loadoutPreviewPreferences: {
				hideEquipment: false,
				hideStatValues: false,
				compactMonsterlings: false,
			},
			loadoutSnapshots: {
				newer: {
					...newer,
					loadout: {
						...newer.loadout,
						characters: [
							{
								...newer.loadout.characters[0],
								characterId: 1,
								stat_values: { atk: 12345 },
								pinned_stat_ids: ["atk"],
							},
							newer.loadout.characters[1],
							newer.loadout.characters[2],
						],
					},
					characters_owned: {
						1: {
							id: 1,
							awakening: 0,
							skills: { basic: 1, switch: 1, special: 1, ultimate: 1 },
						},
					},
				},
			},
		});
		render(<LoadoutSnapshotsList />);
		fireEvent.click(
			screen.getByRole("button", { name: "Preview Beta clear snapshot row" }),
		);
		const preview = within(screen.getByRole("dialog", { name: "Beta clear" }));
		expect(preview.getByText("12,345")).toBeTruthy();
		fireEvent.click(
			preview.getByRole("checkbox", { name: "Hide stat values" }),
		);
		expect(preview.queryByText("12,345")).toBeNull();
		fireEvent.click(preview.getByRole("button", { name: "Close" }));

		fireEvent.click(
			screen.getAllByRole("button", { name: "Copy Beta clear image" })[0],
		);

		await waitFor(() => expect(copyImage).toHaveBeenCalledOnce());
		expect(copyImage.mock.calls[0][0]).toBe("Beta clear");
		expect(copyImage.mock.calls[0][1]).toBeInstanceOf(HTMLElement);
		expect(copyImage.mock.calls[0][1].textContent).toContain("12,345");
		expect(copyImage.mock.calls[0].slice(2)).toEqual([false, false]);
	});

	it("paginates sorted rows and resets the page for page size and search changes", () => {
		const snapshots = Object.fromEntries(
			Array.from({ length: 21 }, (_, index) => {
				const id = `snapshot-${index}`;
				return [id, snapshot(id, `Snapshot ${index}`, "others", index)];
			}),
		);
		useAppStore.setState({ loadoutSnapshots: snapshots });
		render(<LoadoutSnapshotsList />);
		const visibleRows = () =>
			screen
				.getAllByRole("button", { name: /snapshot row$/ })
				.map((button) => button.getAttribute("aria-label"));

		expect(screen.getByText("Page 1 of 3")).toBeTruthy();
		expect(visibleRows()).toEqual(
			Array.from(
				{ length: 10 },
				(_, index) => `Preview Snapshot ${20 - index} snapshot row`,
			),
		);
		expect(
			(screen.getByRole("button", { name: "First page" }) as HTMLButtonElement)
				.disabled,
		).toBe(true);
		expect(
			(
				screen.getByRole("button", {
					name: "Previous page",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
		fireEvent.click(screen.getByRole("button", { name: "Next page" }));
		expect(screen.getByText("Page 2 of 3")).toBeTruthy();
		expect(visibleRows()).toEqual(
			Array.from(
				{ length: 10 },
				(_, index) => `Preview Snapshot ${10 - index} snapshot row`,
			),
		);
		expect(
			(screen.getByRole("button", { name: "First page" }) as HTMLButtonElement)
				.disabled,
		).toBe(false);
		fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
		expect(screen.getByText("Page 1 of 3")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Next page" }));
		fireEvent.click(screen.getByRole("button", { name: "Last page" }));
		expect(screen.getByText("Page 3 of 3")).toBeTruthy();
		expect(visibleRows()).toEqual(["Preview Snapshot 0 snapshot row"]);
		expect(
			(screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement)
				.disabled,
		).toBe(true);
		fireEvent.click(screen.getByRole("button", { name: "First page" }));
		expect(screen.getByText("Page 1 of 3")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Last page" }));

		const pageSize = screen.getByRole("combobox", { name: "Rows per page" });
		fireEvent.keyDown(pageSize, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "20" }));
		expect(screen.getByText("Page 1 of 2")).toBeTruthy();
		expect(screen.getByText("Snapshot 20")).toBeTruthy();
		fireEvent.keyDown(pageSize, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "50" }));
		expect(screen.getByText("Page 1 of 1")).toBeTruthy();
		expect(screen.getByText("Snapshot 0")).toBeTruthy();
		fireEvent.keyDown(pageSize, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "10" }));

		fireEvent.click(screen.getByRole("button", { name: "Next page" }));
		const sort = screen.getByRole("combobox", {
			name: "Sort loadout snapshots",
		});
		fireEvent.keyDown(sort, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "Created: Oldest" }));
		expect(screen.getByText("Page 1 of 3")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Next page" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Clear loadout snapshot filters" }),
		);
		expect(screen.getByText("Page 1 of 3")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Next page" }));
		fireEvent.change(
			screen.getByRole("textbox", { name: "Search loadout snapshots" }),
			{
				target: { value: "Snapshot 0" },
			},
		);
		expect(screen.getByText("Page 1 of 1")).toBeTruthy();
		expect(screen.getByText("Snapshot 0")).toBeTruthy();
		expect(
			(screen.getByRole("button", { name: "First page" }) as HTMLButtonElement)
				.disabled,
		).toBe(true);
	});

	it("keeps the pager in view when returning from a single snapshot to a full page", () => {
		useAppStore.setState({
			loadoutSnapshots: Object.fromEntries(
				Array.from({ length: 11 }, (_, index) => {
					const id = String(index);
					return [id, snapshot(id, `Clear ${index}`, "others", index)];
				}),
			),
		});
		render(
			<main>
				<LoadoutSnapshotsList />
			</main>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Next page" }));
		expect(
			screen.getAllByRole("button", { name: /snapshot row$/ }),
		).toHaveLength(1);
		const main = screen.getByRole("main");
		main.scrollBy = vi.fn();
		const pager = screen.getByRole("group", { name: "Snapshot pagination" });
		vi.spyOn(pager, "getBoundingClientRect")
			.mockReturnValueOnce(new DOMRect(0, 404, 265, 44))
			.mockReturnValue(new DOMRect(0, 1731, 265, 44));
		fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
		expect(
			screen.getAllByRole("button", { name: /snapshot row$/ }),
		).toHaveLength(10);
		expect(main.scrollBy).toHaveBeenCalledWith(0, 1327);
	});

	it("clamps after deletion and hides pagination only for empty results", () => {
		useAppStore.setState({
			loadoutSnapshots: Object.fromEntries(
				Array.from({ length: 11 }, (_, index) => {
					const id = `snapshot-${index}`;
					return [id, snapshot(id, `Snapshot ${index}`, "others", index)];
				}),
			),
		});
		const { rerender } = render(<LoadoutSnapshotsList />);

		fireEvent.click(screen.getByRole("button", { name: "Last page" }));
		expect(screen.getByText("Page 2 of 2")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Delete Snapshot 0" }));
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		expect(screen.getByText("Page 1 of 1")).toBeTruthy();
		expect(screen.getByText("Snapshot 10")).toBeTruthy();
		for (const label of [
			"First page",
			"Previous page",
			"Next page",
			"Last page",
		])
			expect(
				(screen.getByRole("button", { name: label }) as HTMLButtonElement)
					.disabled,
			).toBe(true);

		useAppStore.setState({ loadoutSnapshots: {} });
		rerender(<LoadoutSnapshotsList />);
		expect(screen.getByText("No loadout snapshots yet")).toBeTruthy();
		expect(screen.queryByText(/Page \d+ of \d+/)).toBeNull();
		expect(
			screen.queryByRole("combobox", { name: "Rows per page" }),
		).toBeNull();
	});

	it("places and resets the Difficulty filter after bosses", () => {
		useAppStore.setState({
			loadoutSnapshots: {
				normal: {
					...snapshot("normal", "Normal clear", "conquest", 1),
					details: {
						boss_id: 38,
						difficulty: "normal",
						level: 1,
						clear_time: "00:12.34",
					},
				},
				abyss: {
					...snapshot("abyss", "Abyss clear", "conquest", 2),
					details: {
						boss_id: 38,
						difficulty: "abyss",
						level: 1,
						clear_time: "00:12.34",
					},
				},
			},
		});
		render(<LoadoutSnapshotsList />);
		const tagGroup = screen.getByRole("group", {
			name: "Filter loadout snapshots by tag",
		});
		fireEvent.click(within(tagGroup).getByRole("button", { name: "Conquest" }));
		const bossGroup = screen.getByRole("group", {
			name: "Filter loadout snapshots by boss",
		});
		const difficulty = screen.getByRole("combobox", {
			name: "Filter loadout snapshots by Difficulty",
		});
		expect(
			bossGroup.compareDocumentPosition(difficulty) &
				Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
		fireEvent.keyDown(difficulty, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: "Abyss" }));
		expect(screen.getByText("Abyss clear")).toBeTruthy();
		expect(screen.queryByText("Normal clear")).toBeNull();

		fireEvent.click(within(tagGroup).getByRole("button", { name: "All tags" }));
		fireEvent.click(within(tagGroup).getByRole("button", { name: "Conquest" }));
		expect(
			screen.getByRole("combobox", {
				name: "Filter loadout snapshots by Difficulty",
			}).textContent,
		).toContain("All difficulties");
		fireEvent.keyDown(
			screen.getByRole("combobox", {
				name: "Filter loadout snapshots by Difficulty",
			}),
			{ key: "ArrowDown" },
		);
		fireEvent.click(screen.getByRole("option", { name: "Normal" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Clear loadout snapshot filters" }),
		);
		fireEvent.click(within(tagGroup).getByRole("button", { name: "Conquest" }));
		expect(
			screen.getByRole("combobox", {
				name: "Filter loadout snapshots by Difficulty",
			}).textContent,
		).toContain("All difficulties");
	});
});
