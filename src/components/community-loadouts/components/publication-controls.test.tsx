// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { Tooltip } from "radix-ui";
import { type ReactNode, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LoadoutSnapshotDialog } from "@/components/loadout-snapshots/components/create-loadout-snapshot-dialog";
import { useAppStore } from "@/stores/app-store";
import type { LoadoutSnapshot } from "@/stores/loadout-snapshots-slice";
import {
	emptyLoadoutCharacterSlot,
	type LoadoutOwned,
} from "@/stores/loadouts-slice";
import {
	type CommunityAccount,
	type CommunityWrite,
	DEFAULT_FILTERS,
} from "../utils/community-contract";
import { makePublicBuild, previewBuild } from "../utils/public-build";
import { DEFAULT_SHARING } from "../utils/sharing-options";
import { CharacterFilter } from "./community-filters";
import { CommunityProvider } from "./community-provider";
import { PublicationControls } from "./publication-controls";

const { event, error, copy } = vi.hoisted(() => ({
	event: vi.fn(),
	error: vi.fn(),
	copy: vi.fn(),
}));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event }),
}));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error } }));
vi.mock("@/data/characters/CHARACTERS_DATA", () => ({
	CHARACTERS_DATA: Object.fromEntries(
		["Rose", "Violet", "Indigo", "Amber"].map((name, index) => {
			const id = 10 + index;
			return [
				id,
				{
					id,
					name,
					element_id: 1,
					tier_id: 5,
					portraitImage: "/portrait.webp",
				},
			];
		}),
	),
}));

const owned = (id: number, awakening = 0) => ({
	id,
	awakening,
	skills: { basic: 1, switch: 2, special: 3, ultimate: 4 },
});
const slot = (id: number) => ({
	...emptyLoadoutCharacterSlot(),
	characterId: id,
	stat_values: { atk: 50, hp: 12345 },
	pinned_stat_ids: ["atk" as const],
});
const loadout: LoadoutOwned = {
	id: "private-source",
	name: "Personal team",
	notes: "private team notes",
	characters: [slot(10), slot(11), slot(12)],
};
const snapshot: LoadoutSnapshot = {
	id: "private-snapshot",
	name: "First clear",
	created_at: 1,
	tag: "others",
	notes: "private notes",
	loadout,
	details: null,
	characters_owned: { 10: owned(10, 2), 11: owned(11), 12: owned(12) },
	monsterlings_owned: {},
	monsterling_link_chain_levels: {},
	artifacts_owned: {},
	elemental_sanctum: { 1: 19, 3: 42 },
};
const source = { loadout, snapshot };
const snapshotBuild = (input = snapshot) => {
	const result = makePublicBuild(
		{ loadout: input.loadout, snapshot: input },
		useAppStore.getState(),
		DEFAULT_SHARING,
	);
	if (!result) throw Error("Missing public team");
	return result;
};
const writes: CommunityWrite[] = [];
let account: CommunityAccount;
let failed = false;
function publishSnapshot(input = snapshot) {
	account.publications.push({
		id: "shared",
		kind: "snapshot",
		source_id: input.id,
		display_name: account.display_name,
		build: snapshotBuild(input),
		revision: 3,
		likes: 5,
		created_at: 1,
		updated_at: 2,
	});
}
async function openMenu() {
	const trigger = await screen.findByRole("button", {
		name: /Sharing options for/,
	});
	trigger.focus();
	fireEvent.keyDown(trigger, { key: "ArrowDown" });
	return screen.findByRole("menu");
}
async function selectSharingAction(name: string) {
	const menu = await openMenu();
	fireEvent.click(within(menu).getByRole("menuitem", { name }));
}

function renderSignedIn(child: ReactNode) {
	const client = new QueryClient();
	return render(
		<QueryClientProvider client={client}>
			<CommunityProvider>{child}</CommunityProvider>
		</QueryClientProvider>,
	);
}
beforeEach(() => {
	Element.prototype.scrollIntoView = vi.fn();
	vi.stubGlobal(
		"ResizeObserver",
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	);
	Object.defineProperty(navigator, "clipboard", {
		value: { writeText: copy },
		configurable: true,
	});
	useAppStore.setState({
		loadoutSharingVisibility: { stats: true, equipment: true, sanctum: true },
		charactersOwned: {
			10: owned(10, 6),
			11: owned(11),
			12: owned(12),
			13: owned(13),
		},
		loadoutSnapshots: { [snapshot.id]: snapshot },
		loadouts: {
			replacement: {
				...loadout,
				id: "replacement",
				name: "New team",
				characters: [slot(13), slot(12), slot(11)],
			},
		},
		accountProgression: { conquest: {}, elemental_sanctum: { 1: 45 } },
	});
	failed = false;
	writes.length = 0;
	account = {
		actor: "viewer",
		display_name: "Blue Star",
		liked: [],
		publications: [],
	};
	vi.stubGlobal(
		"fetch",
		vi.fn(async (_url: string, init: RequestInit) => {
			const command = JSON.parse(String(init.body));
			if (command.action === "account") return Response.json(account);
			writes.push(command);
			return failed
				? Response.json(null, { status: 409 })
				: Response.json({ ok: true, id: "shared", kind: "snapshot" });
		}),
	);
});
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});

describe("Personal and public builds", () => {
	it("distinguishes disabled sharing from a temporary outage", async () => {
		vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 204 }));
		const view = renderSignedIn(<PublicationControls source={source} />);
		await screen.findByText("Sharing off");
		expect(screen.queryByRole("button", { name: "Retry sharing" })).toBeNull();
		view.unmount();
		vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 503 }));
		renderSignedIn(<PublicationControls source={source} />);
		fireEvent.click(
			await screen.findByRole("button", { name: "Retry sharing" }),
		);
		await screen.findByRole("button", {
			name: /Sharing options for First clear, Private/,
		});
	});

	it("requires confirmation on first Share, publishes only visible frozen data, and then copies the link", async () => {
		renderSignedIn(<PublicationControls source={source} />);
		await selectSharingAction("Publish and copy link");
		expect(writes).toHaveLength(0);
		expect(copy).not.toHaveBeenCalled();
		fireEvent.change(screen.getByLabelText("Public description"), {
			target: { value: "My rotation" },
		});
		fireEvent.click(screen.getByRole("checkbox", { name: "Equipment" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Publish and copy link" }),
		);
		await waitFor(() =>
			expect(copy).toHaveBeenCalledWith(
				expect.stringContaining("/community-loadouts?snapshotId=shared"),
			),
		);
		const [command] = writes;
		if (command.action !== "publish") throw Error("Expected publish");
		expect(command).toMatchObject({
			source_id: snapshot.id,
			actor: "viewer",
			previous: null,
			build: {
				title: "First clear",
				sharing: { description: "My rotation", equipment: false },
			},
		});
		expect(command.build.team[0]).toMatchObject({
			character: { awakening: 2 },
			sanctum: 19,
			stats: { values: { atk: 50 } },
		});
		expect(command.build.team[0]).not.toHaveProperty("equipment");
		expect(JSON.stringify(command.build)).not.toMatch(/private|12345|42/);
		const preview = previewBuild(command.build, "shared");
		expect(preview.renderData.charactersOwned[10].awakening).toBe(2);
		expect(preview.renderData.elementalSanctum).toEqual({ 1: 19 });
		expect(JSON.stringify(event.mock.calls)).not.toMatch(
			/private|First clear|My rotation|Blue Star/,
		);
	});
	it("reuses confirmed checkboxes across new loadouts and snapshots without copying descriptions", async () => {
		const team = renderSignedIn(<PublicationControls source={{ loadout }} />);
		await selectSharingAction("Publish");
		fireEvent.change(screen.getByLabelText("Public description"), {
			target: { value: "This team only" },
		});
		fireEvent.click(screen.getByRole("checkbox", { name: "Pinned stats" }));
		fireEvent.click(screen.getByRole("checkbox", { name: "Sanctum levels" }));
		fireEvent.click(screen.getByRole("button", { name: "Publish loadout" }));
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
		expect(useAppStore.getState().loadoutSharingVisibility).toEqual({
			stats: false,
			equipment: true,
			sanctum: false,
		});
		team.unmount();
		const first = renderSignedIn(<PublicationControls source={source} />);
		await selectSharingAction("Publish");
		expect(screen.getByLabelText("Public description")).toHaveProperty(
			"value",
			"",
		);
		expect(
			screen.getByRole("checkbox", { name: "Pinned stats", checked: false }),
		).toBeTruthy();
		expect(
			screen.getByRole("checkbox", { name: "Equipment", checked: true }),
		).toBeTruthy();
		expect(
			screen.getByRole("checkbox", { name: "Sanctum levels", checked: false }),
		).toBeTruthy();
		fireEvent.click(screen.getByRole("checkbox", { name: "Equipment" }));
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(writes).toHaveLength(1);
		expect(useAppStore.getState().loadoutSharingVisibility.equipment).toBe(
			true,
		);
		first.unmount();
		publishSnapshot();
		renderSignedIn(<PublicationControls source={source} />);
		await selectSharingAction("Sharing settings");
		expect(
			screen.getByRole("checkbox", { name: "Pinned stats", checked: true }),
		).toBeTruthy();
		expect(
			screen.getByRole("checkbox", { name: "Sanctum levels", checked: true }),
		).toBeTruthy();
		fireEvent.click(screen.getByRole("checkbox", { name: "Equipment" }));
		failed = true;
		fireEvent.click(
			screen.getByRole("button", { name: "Update public snapshot" }),
		);
		await waitFor(() => expect(error).toHaveBeenCalled());
		expect(useAppStore.getState().loadoutSharingVisibility).toEqual({
			stats: false,
			equipment: true,
			sanctum: false,
		});
	});

	it("keeps public actions in the menu and requires confirmation before unpublishing", async () => {
		publishSnapshot();
		renderSignedIn(<PublicationControls source={source} />);
		const trigger = await screen.findByRole("button", {
			name: "Sharing options for First clear, Published",
		});
		expect(screen.queryByText("Unpublish")).toBeNull();
		const menu = await openMenu();
		expect(within(menu).getByText("Updates on save")).toBeTruthy();
		expect(
			within(menu)
				.getByRole("menuitem", { name: "View published" })
				.getAttribute("href"),
		).toContain("?snapshotId=shared");
		fireEvent.click(within(menu).getByRole("menuitem", { name: "Unpublish" }));
		expect(writes).toHaveLength(0);
		const confirm = await screen.findByRole("alertdialog");
		fireEvent.click(within(confirm).getByRole("button", { name: "Cancel" }));
		await waitFor(() => expect(document.activeElement).toBe(trigger));
		expect(writes).toHaveLength(0);
		await selectSharingAction("Unpublish");
		fireEvent.click(screen.getByRole("button", { name: "Unpublish" }));
		await waitFor(() =>
			expect(writes).toMatchObject([
				{ action: "unpublish", id: "shared", revision: 3 },
			]),
		);
	});

	it("finishes publishing and copying the link even when local storage is full", async () => {
		renderSignedIn(<PublicationControls source={source} />);
		await selectSharingAction("Publish and copy link");
		fireEvent.click(screen.getByRole("checkbox", { name: "Equipment" }));
		const storage = vi
			.spyOn(Storage.prototype, "setItem")
			.mockImplementationOnce(() => {
				throw new DOMException("Quota exceeded", "QuotaExceededError");
			});
		try {
			fireEvent.click(
				screen.getByRole("button", { name: "Publish and copy link" }),
			);
			await waitFor(() => expect(copy).toHaveBeenCalledOnce());
			expect(error).toHaveBeenCalledWith(
				expect.stringContaining("could not save your sharing preferences"),
			);
			expect(screen.queryByRole("dialog")).toBeNull();
		} finally {
			storage.mockRestore();
		}
	});

	it("copies the published loadout URL without exposing pending private edits", async () => {
		account.publications = [
			{
				id: "stable",
				kind: "loadout",
				source_id: loadout.id,
				display_name: account.display_name,
				build: { ...snapshotBuild(), run: null, title: "Earlier" },
				revision: 1,
				likes: 3,
				created_at: 1,
				updated_at: 1,
			},
		];
		renderSignedIn(<PublicationControls source={{ loadout }} />);
		const menu = await openMenu();
		expect(within(menu).getByText("Unpublished changes")).toBeTruthy();
		expect(
			within(menu).getByRole("menuitem", { name: "Publish changes" }),
		).toBeTruthy();
		fireEvent.click(
			within(menu).getByRole("menuitem", { name: "Copy public link" }),
		);
		expect(copy).toHaveBeenCalledWith(
			expect.stringContaining("?loadoutId=stable"),
		);
		expect(writes).toHaveLength(0);
	});
	it("updates an already published snapshot on Save without recapturing live inventory", async () => {
		publishSnapshot();
		useAppStore.setState({
			loadoutSharingVisibility: {
				stats: false,
				equipment: false,
				sanctum: false,
			},
		});
		const onSubmit = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={snapshot}
				loadout={null}
				onOpenChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		const save = await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		fireEvent.change(screen.getByLabelText("Name"), {
			target: { value: "Better title" },
		});
		expect(writes).toHaveLength(0);
		fireEvent.click(save);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(writes).toMatchObject([
			{
				action: "publish",
				previous: { id: "shared", revision: 3 },
				build: { ...snapshotBuild(), title: "Better title" },
			},
		]);
		expect(useAppStore.getState().loadoutSharingVisibility).toEqual({
			stats: false,
			equipment: false,
			sanctum: false,
		});
	});
	it("publishes the explicit replacement build and preserves the existing run", async () => {
		publishSnapshot();
		const onSubmit = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={snapshot}
				loadout={null}
				onOpenChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		const save = await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		fireEvent.mouseDown(screen.getByRole("tab", { name: "Loadout" }), {
			button: 0,
		});
		fireEvent.click(screen.getByRole("button", { name: /New team/ }));
		expect(writes).toHaveLength(0);
		fireEvent.click(save);
		await waitFor(() =>
			expect(onSubmit).toHaveBeenCalledWith({
				replacementLoadoutId: "replacement",
			}),
		);
		const [command] = writes;
		if (command.action !== "publish") throw Error("Expected publish");
		expect(command.build.team.map((m) => m.character.id)).toEqual([13, 12, 11]);
		expect(command.build.run).toEqual(snapshotBuild().run);
	});
	it("saves visibility changes on the existing public snapshot", async () => {
		publishSnapshot();
		const onSubmit = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={snapshot}
				loadout={null}
				onOpenChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		const save = await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		fireEvent.click(screen.getByText("Public sharing settings"));
		fireEvent.click(screen.getByRole("checkbox", { name: "Pinned stats" }));
		fireEvent.change(screen.getByLabelText("Public description"), {
			target: { value: "Rotate skills" },
		});
		fireEvent.click(save);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		const [command] = writes;
		if (command.action !== "publish") throw Error("Expected publish");
		expect(command.previous).toEqual({ id: "shared", revision: 3 });
		expect(command.build.sharing.description).toBe("Rotate skills");
		expect(useAppStore.getState().loadoutSharingVisibility).toEqual({
			stats: false,
			equipment: true,
			sanctum: true,
		});
		expect(command.build.team[0]).not.toHaveProperty("stats");
	});

	it("keeps the editor on the saving snapshot until its public update finishes", async () => {
		publishSnapshot();
		const onSubmit = vi.fn();
		const onOpenChange = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={snapshot}
				loadout={null}
				onOpenChange={onOpenChange}
				onSubmit={onSubmit}
			/>,
		);
		const save = await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		let finish!: (response: Response) => void;
		vi.mocked(fetch).mockReturnValueOnce(
			new Promise<Response>((resolve) => {
				finish = resolve;
			}),
		);
		fireEvent.change(screen.getByLabelText("Name"), {
			target: { value: "New title" },
		});
		fireEvent.click(save);
		await screen.findByRole("button", { name: "Saving…" });
		fireEvent.keyDown(document, { key: "Escape" });
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(onOpenChange).not.toHaveBeenCalled();
		expect(onSubmit).not.toHaveBeenCalled();
		expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
		finish(Response.json({ ok: true, id: "shared", kind: "snapshot" }));
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(onSubmit).toHaveBeenCalledWith(
			expect.objectContaining({ name: "New title" }),
		);
	});

	it("lets owners hide stats on older Conquest snapshots without supplying a missing boss", async () => {
		const legacy: LoadoutSnapshot = {
			...snapshot,
			tag: "conquest",
			details: { difficulty: "normal", level: 4, clear_time: "01:24.12" },
		};
		useAppStore.setState({ loadoutSnapshots: { [legacy.id]: legacy } });
		publishSnapshot(legacy);
		const onSubmit = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={legacy}
				loadout={null}
				onOpenChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		const save = await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		fireEvent.click(screen.getByText("Public sharing settings"));
		fireEvent.click(screen.getByRole("checkbox", { name: "Pinned stats" }));
		fireEvent.click(save);
		await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
		expect(writes[0]).toMatchObject({
			action: "publish",
			build: {
				sharing: { stats: false },
				run: { tag: "conquest", details: legacy.details },
			},
		});
		expect(onSubmit).toHaveBeenCalledWith(
			expect.objectContaining({ details: legacy.details }),
		);
	});

	it("never posts private note edits or updates the published timestamp for them", async () => {
		publishSnapshot();
		const onSubmit = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={snapshot}
				loadout={null}
				onOpenChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		const save = await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		fireEvent.change(screen.getByLabelText(/Notes/), {
			target: { value: "Personal memo" },
		});
		expect(save.textContent).toBe("Save private notes");
		fireEvent.click(save);
		expect(onSubmit).toHaveBeenCalledWith(
			expect.objectContaining({ notes: "Personal memo" }),
		);
		expect(writes).toHaveLength(0);
	});
	it("preserves missing run data on private note edits to a published legacy Rift", async () => {
		const legacy: LoadoutSnapshot = { ...snapshot, tag: "rift", details: null };
		useAppStore.setState({ loadoutSnapshots: { [legacy.id]: legacy } });
		publishSnapshot(legacy);
		const onSubmit = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={legacy}
				loadout={null}
				onOpenChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		fireEvent.change(screen.getByLabelText(/Notes/), {
			target: { value: "Keep this local" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Save private notes" }));
		expect(onSubmit).toHaveBeenCalledWith(
			expect.objectContaining({
				notes: "Keep this local",
				details: null,
				tag: "rift",
			}),
		);
		expect(writes).toHaveLength(0);
	});
	it("keeps the edit form intact after a version conflict", async () => {
		publishSnapshot();
		failed = true;
		const onSubmit = vi.fn();
		renderSignedIn(
			<LoadoutSnapshotDialog
				snapshot={snapshot}
				loadout={null}
				onOpenChange={vi.fn()}
				onSubmit={onSubmit}
			/>,
		);
		const save = await screen.findByRole("button", {
			name: "Save & update public snapshot",
		});
		fireEvent.change(screen.getByLabelText("Name"), {
			target: { value: "Newer title" },
		});
		fireEvent.click(save);
		await waitFor(() =>
			expect(error).toHaveBeenCalledWith(expect.stringContaining("changed")),
		);
		expect(onSubmit).not.toHaveBeenCalled();
		expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe(
			"Newer title",
		);
	});
});

it("offers every catalog icon alphabetically, keeps selected icons visible and lets users change match mode", () => {
	const TestFilter = () => {
		const [current, set] = useState(DEFAULT_FILTERS);
		return (
			<Tooltip.Provider>
				<CharacterFilter
					filters={current}
					onChange={(patch) => set({ ...current, ...patch })}
				/>
			</Tooltip.Provider>
		);
	};
	render(<TestFilter />);
	fireEvent.click(screen.getByRole("button", { name: "Characters" }));
	const group = screen.getByRole("group", { name: "Characters A to Z" });
	expect(
		within(group)
			.getAllByRole("button")
			.map((node) => node.getAttribute("aria-label")),
	).toEqual(["Amber", "Indigo", "Rose", "Violet"]);
	fireEvent.click(screen.getByRole("button", { name: "Amber" }));
	fireEvent.click(screen.getByRole("button", { name: "Violet" }));
	fireEvent.click(screen.getByRole("button", { name: "Match all" }));
	fireEvent.click(screen.getByRole("button", { name: "Done" }));
	expect(
		screen
			.getByRole("button", { name: "Match all" })
			.getAttribute("aria-pressed"),
	).toBe("true");
	expect(screen.getByRole("button", { name: "Remove Amber" })).toBeTruthy();
	expect(screen.queryByRole("button", { name: "Indigo" })).toBeNull();
});
