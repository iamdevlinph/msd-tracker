// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { Tooltip } from "radix-ui";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LoadoutSnapshotsList } from "@/components/loadout-snapshots/components/loadout-snapshots-list";
import { useAppStore } from "@/stores/app-store";
import {
	emptyLoadoutCharacterSlot,
	type LoadoutOwned,
} from "@/stores/loadouts-slice";
import { LoadoutPreviewSurface } from "./loadout-preview-surface";
import { LoadoutsDialog } from "./loadouts-dialog";

const copy = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event: vi.fn() }),
}));
vi.mock("./loadout-image-actions", () => ({
	useLoadoutImageActions: () => ({ activeAction: null, copy }),
}));
vi.mock("@/data/characters/CHARACTERS_DATA", () => ({
	CHARACTERS_DATA: Object.fromEntries(
		[5, 5, 1, 3].map((element_id, index) => [
			index + 1,
			{
				id: index + 1,
				name: `Ally ${index + 1}`,
				portraitImage: "/portrait.webp",
				tier_id: 5,
				class_id: 1,
				element_id,
			},
		]),
	),
}));

const slot = (characterId: number) => ({
	...emptyLoadoutCharacterSlot(),
	characterId,
});
const team: LoadoutOwned = {
	id: "team",
	name: "Team",
	characters: [slot(1), slot(2), slot(3)],
};

beforeEach(() => {
	copy.mockClear();
	useAppStore.setState({
		loadouts: { team },
		loadoutSnapshots: {},
		charactersOwned: Object.fromEntries(
			[1, 2, 3, 4].map((id) => [
				id,
				{
					id,
					awakening: 1,
					skills: { basic: 1, switch: 1, special: 1, ultimate: 1 },
				},
			]),
		),
		accountProgression: {
			conquest: {},
			elemental_sanctum: { 1: 24, 3: 17, 5: 32 },
		},
	});
});
afterEach(cleanup);

const displayedLevels = (surface: HTMLElement) =>
	within(surface)
		.getAllByRole("listitem", { hidden: true })
		.map((item) => item.textContent);

it("shows the selected character's live level and omits unrecorded elements", () => {
	render(
		<Tooltip.Provider>
			<LoadoutsDialog open setOpen={vi.fn()} loadoutToEdit="team" />
		</Tooltip.Provider>,
	);
	expect(
		screen.getByRole("button", { name: "Ally 1 Wind Sanctum Lv. 32" }),
	).toBeTruthy();
	fireEvent.mouseDown(screen.getByRole("tab", { name: "Ally 3" }), {
		button: 0,
	});
	expect(
		screen.getByRole("button", { name: "Ally 3 Earth Sanctum Lv. 24" }),
	).toBeTruthy();
	act(() => useAppStore.getState().setElementalSanctumLevels({ 5: 40 }));
	expect(screen.getByRole("button", { name: "Ally 3" })).toBeTruthy();
});

it("lists each team element once in slot order even with stats hidden", () => {
	render(<LoadoutPreviewSurface loadout={team} hideEquipment hideStatValues />);
	const footer = screen.getByRole("contentinfo");
	expect(displayedLevels(footer)).toEqual(["Wind Lv. 32", "Earth Lv. 24"]);
	act(() => useAppStore.getState().setElementalSanctumLevels({ 1: 35 }));
	expect(displayedLevels(footer)).toEqual(["Earth Lv. 35"]);
	act(() => useAppStore.getState().setElementalSanctumLevels({}));
	expect(footer.textContent).not.toContain("Elemental Sanctum");
	expect(screen.getByRole("link")).toBeTruthy();
});

it("uses the original run's levels for a corrected team in preview and copy", async () => {
	const store = useAppStore.getState();
	const id = store.createLoadoutSnapshot({
		loadoutId: "team",
		name: "Run",
	}) as string;
	store.setElementalSanctumLevels({ 1: 50, 3: 46, 5: 40 });
	useAppStore.setState({
		loadouts: {
			other: { ...team, id: "other", characters: [slot(4), slot(1), slot(2)] },
		},
	});
	store.updateLoadoutSnapshot(id, { replacementLoadoutId: "other" });
	render(<LoadoutSnapshotsList />);
	await act(async () => {
		fireEvent.click(screen.getByRole("button", { name: "Copy Run image" }));
	});
	const image = copy.mock.calls[0][1] as HTMLElement;
	fireEvent.click(
		screen.getByRole("button", { name: "Preview Run snapshot row" }),
	);
	for (const surface of [image, screen.getByTestId("loadout-share-surface")]) {
		expect(
			displayedLevels(
				within(surface).getByRole("contentinfo", { hidden: true }),
			),
		).toEqual(["Ice Lv. 17", "Wind Lv. 32"]);
	}
});

it("never substitutes current account levels for a legacy snapshot", () => {
	const store = useAppStore.getState();
	const id = store.createLoadoutSnapshot({
		loadoutId: "team",
		name: "Old",
	}) as string;
	const legacy = { ...useAppStore.getState().loadoutSnapshots[id] };
	delete legacy.elemental_sanctum;
	useAppStore.setState({ loadoutSnapshots: { [id]: legacy } });
	render(<LoadoutSnapshotsList />);
	fireEvent.click(
		screen.getByRole("button", { name: "Preview Old snapshot row" }),
	);
	expect(screen.getByRole("contentinfo").textContent).not.toContain("Sanctum");
});
