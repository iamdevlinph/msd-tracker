// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useAppStore } from "@/stores/app-store";
import {
	emptyLoadoutCharacterSlot,
	type LoadoutOwned,
} from "@/stores/loadouts-slice";
import { LoadoutSnapshotsList } from "./loadout-snapshots-list";

const { event } = vi.hoisted(() => ({ event: vi.fn() }));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event }),
}));
vi.mock("react-hot-toast", () => ({
	default: { success: vi.fn(), error: vi.fn() },
}));
vi.mock("@/data/characters/CHARACTERS_DATA", () => ({
	CHARACTERS_DATA: Object.fromEntries(
		["Aria", "Luna", "Fern", "Robin", "Fern"].map((name, i) => [
			i + 1,
			{
				id: i + 1,
				name,
				portraitImage: `/${name}.webp`,
				...(i === 4 ? { variant: "Summer Dive!" } : {}),
				tier_id: 5,
				element_id: 1,
				class_id: 1,
			},
		]),
	),
}));
vi.mock("@/data/artifacts/ARTIFACTS_DATA", () => ({
	ARTIFACTS_DATA: {
		1: { id: 1, name: "Test compass", tier_id: 5, image: "/compass.webp" },
	},
}));
vi.mock("@/data/equipment/EQUIPMENT_DATA", () => ({
	EQUIPMENT_PART_TYPES: ["headgear", "chestpiece", "gloves", "footwear"],
	EQUIPMENT_DATA: { 1: { name: "Test helmet" } },
}));

const team = (id: string, name: string, third: number): LoadoutOwned => ({
	id,
	name,
	characters: [
		{
			...emptyLoadoutCharacterSlot(),
			characterId: 1,
			stat_values: { atk: 1000 },
		},
		{ ...emptyLoadoutCharacterSlot(), characterId: 2 },
		{ ...emptyLoadoutCharacterSlot(), characterId: third },
	],
});
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const switchTab = (name: string) =>
	fireEvent.mouseDown(screen.getByRole("tab", { name }), { button: 0 });
const read = () => Object.values(useAppStore.getState().loadoutSnapshots)[0];

beforeEach(() => {
	event.mockClear();
	const original = team("original", "Sustain", 3);
	const alternate = team("burst", "Burst", 4);
	useAppStore.setState({
		loadoutSnapshots: {},
		loadouts: { original, burst: alternate },
		charactersOwned: Object.fromEntries(
			[1, 2, 3, 4, 5].map((id) => [
				id,
				{
					id,
					awakening: 1,
					skills: { basic: 1, switch: 1, special: 1, ultimate: 1 },
				},
			]),
		),
		monsterlingsOwned: {},
		monsterlingLinkChainLevels: {},
		artifactsOwned: {},
		accountProgression: { conquest: {}, elemental_sanctum: {} },
	});
	useAppStore.getState().createLoadoutSnapshot({
		loadoutId: "original",
		name: "Best run",
		notes: "Original notes",
		tag: "rift",
		details: { level: 50, score: 0, clear_time: "01:18.42" },
	});
});
afterEach(cleanup);

it("searches by character, previews a swap, and discards drafts on undo and cancel", () => {
	const before = read();
	const revision = useAppStore.getState().backupUpdatedAt;
	render(<LoadoutSnapshotsList />);
	fireEvent.click(button("Edit Best run"));
	expect(
		screen.getByRole("tab", { name: "Details" }).getAttribute("aria-selected"),
	).toBe("true");
	switchTab("Loadout");
	expect(button(/Sustain/).hasAttribute("disabled")).toBe(true);
	const search = screen.getByRole("textbox", { name: "Search saved loadouts" });
	fireEvent.change(search, { target: { value: "ROBin" } });
	expect(screen.queryByRole("button", { name: /Sustain/ })).toBeNull();
	fireEvent.click(button(/Burst/));
	expect(screen.getByText(/Fern → Robin/)).toBeTruthy();
	expect(read()).toBe(before);
	fireEvent.click(button("Undo selection"));
	expect(button("Save changes").hasAttribute("disabled")).toBe(true);
	fireEvent.click(button(/Burst/));
	fireEvent.click(button("Cancel"));
	expect(read()).toBe(before);
	expect(useAppStore.getState().backupUpdatedAt).toBe(revision);
	fireEvent.click(button("Edit Best run"));
	switchTab("Loadout");
	expect(button(/Burst/).getAttribute("aria-pressed")).toBe("false");
	expect(event).not.toHaveBeenCalledWith("loadout_snapshot_replace_loadout");
});

it("distinguishes variants with the same character name and rejects a missing item at save time", () => {
	const before = read();
	const alternate = team("summer", "Sunny", 5);
	useAppStore.setState({ loadouts: { summer: alternate } });
	render(<LoadoutSnapshotsList />);
	fireEvent.click(button("Edit Best run"));
	switchTab("Loadout");
	fireEvent.change(
		screen.getByRole("textbox", { name: "Search saved loadouts" }),
		{ target: { value: "summer dive" } },
	);
	fireEvent.click(button(/Sunny.*Fern .Summer Dive!/));
	expect(screen.getByText(/Fern → Fern \(Summer Dive!\)/)).toBeTruthy();
	const missing = team("summer", "Sunny", 5);
	missing.characters[0].artifactInstanceId = "gone";
	act(() => useAppStore.setState({ loadouts: { summer: missing } }));
	expect(button(/Missing artifact/).hasAttribute("disabled")).toBe(true);
	expect(button("Save changes").hasAttribute("disabled")).toBe(true);
	expect(
		useAppStore
			.getState()
			.updateLoadoutSnapshot(before.id, { replacementLoadoutId: "summer" }),
	).toBe(false);
	expect(read()).toBe(before);
});

it("allows the same team with changed stats, gear and Monsterlings and saves pending details together", () => {
	const original = team("original", "Sustain", 3);
	Object.assign(original.characters[0], {
		stat_values: { atk: 1400 },
		equipment_ids: [1, null, null, null],
		artifactInstanceId: "a",
		monsterlingIds: ["m", null, null],
	});
	useAppStore.setState({
		loadouts: { original },
		artifactsOwned: { a: { artifact_id: 1, fusion_level: 2 } },
		monsterlingsOwned: { m: { monsterling_id: 67, tier_id: 5, traits: [] } },
		monsterlingLinkChainLevels: { 67: 4 },
	});
	render(<LoadoutSnapshotsList />);
	fireEvent.click(button("Edit Best run"));
	fireEvent.change(screen.getByRole("textbox", { name: /^Notes/ }), {
		target: { value: "Corrected notes" },
	});
	switchTab("Loadout");
	fireEvent.click(button(/Sustain/));
	expect(screen.getByText(/1,000 → 1,400/)).toBeTruthy();
	expect(screen.getByText(/Test helmet/)).toBeTruthy();
	expect(screen.getByText(/Test compass · Fusion 2/)).toBeTruthy();
	expect(screen.getByText(/Link Chain Lv. 4/)).toBeTruthy();
	switchTab("Details");
	expect(
		(screen.getByRole("textbox", { name: /^Notes/ }) as HTMLTextAreaElement)
			.value,
	).toBe("Corrected notes");
	fireEvent.click(button("Save changes"));
	expect(read().notes).toBe("Corrected notes");
	expect(read().loadout.characters[0].stat_values).toEqual({ atk: 1400 });
	expect(read().details).toEqual({
		level: 50,
		clear_time: "01:18.42",
		score: 0,
	});
	expect(event).toHaveBeenCalledWith("loadout_snapshot_replace_loadout");
});

it("returns to the updated preview and keeps the captured characters after the source changes", () => {
	render(<LoadoutSnapshotsList />);
	fireEvent.click(button("Preview Best run snapshot row"));
	fireEvent.click(button("Edit Best run"));
	switchTab("Loadout");
	fireEvent.click(button(/Burst/));
	fireEvent.click(button("Save changes"));
	act(() => useAppStore.getState().deleteLoadout("burst"));
	const preview = within(screen.getByRole("dialog", { name: "Best run" }));
	expect(preview.getByAltText("Robin portrait")).toBeTruthy();
	expect(preview.queryByAltText("Fern portrait")).toBeNull();
	expect(read().name).toBe("Best run");
});

it("blocks a deleted selection and still allows a legacy run to replace its team without inventing a boss", () => {
	const original = {
		...read(),
		tag: "conquest" as const,
		details: {
			difficulty: "normal" as const,
			level: 3,
			clear_time: "00:25.00",
		},
	};
	useAppStore.setState({ loadoutSnapshots: { [original.id]: original } });
	render(<LoadoutSnapshotsList />);
	fireEvent.click(button("Edit Best run"));
	switchTab("Loadout");
	fireEvent.click(button(/Burst/));
	act(() => useAppStore.getState().deleteLoadout("burst"));
	expect(button("Save changes").hasAttribute("disabled")).toBe(true);
	expect(screen.getByRole("alert").textContent).toContain(
		"no longer available",
	);
	act(() =>
		useAppStore.setState({ loadouts: { burst: team("burst", "Burst", 4) } }),
	);
	fireEvent.click(button("Save changes"));
	expect(read().details).toEqual(original.details);
	expect(read().loadout.name).toBe("Burst");
});
