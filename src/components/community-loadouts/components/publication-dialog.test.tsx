// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "@/stores/app-store";
import type { PublicationKind } from "../utils/community-contract";
import { CommunityProvider } from "./community-provider";
import { PreviewSettingsDialog } from "./preview-settings-dialog";
import { PublicationDialog } from "./publication-dialog";

vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event: vi.fn() }),
}));
vi.mock("@/data/characters/CHARACTERS_DATA", () => ({
	CHARACTERS_DATA: Object.fromEntries(
		["Rose", "Indigo", "Violet"].map((name, i) => [
			i + 1,
			{
				id: i + 1,
				name,
				element_id: 1,
				tier_id: 5,
				portraitImage: "/portrait.webp",
			},
		]),
	),
}));
vi.mock("@/data/equipment/EQUIPMENT_DATA", () => ({
	EQUIPMENT_PART_TYPES: ["headgear", "chestpiece", "gloves", "footwear"],
	EQUIPMENT_DATA: {
		1: {
			id: 1,
			part_type: "headgear",
			tier_id: 5,
			set_name: "Test Set",
			name: "Test Helmet",
			image: "/helm.webp",
		},
	},
}));

async function openTeam(kind: PublicationKind, shared: boolean) {
	const item = {
		id: "team",
		kind,
		display_name: "Kai",
		likes: 7,
		created_at: 1,
		updated_at: 2,
		build: {
			title: "Amber rush",
			sharing: {
				stats: shared,
				equipment: shared,
				sanctum: true,
				description: "Try this setup.",
			},
			team: [1, 2, 3].map((id) => ({
				character: {
					id,
					awakening: 0,
					skills: { basic: 1, special: 2, switch: 3, ultimate: 4 },
				},
				artifact: null,
				monsterlings: [null, null, null, null],
				sanctum: 19,
				equipment: shared ? [1, null, null, null] : undefined,
				stats: shared ? { pinned: ["atk"], values: { atk: 12345 } } : undefined,
			})),
			run:
				kind === "snapshot"
					? { tag: "rift", details: { level: 40, clear_time: "01:18.25" } }
					: null,
		},
	};
	vi.stubGlobal("fetch", async (_url: string, init: RequestInit) =>
		Response.json(
			JSON.parse(String(init.body)).action === "view" ? item : null,
		),
	);
	const onClose = vi.fn();
	render(
		<QueryClientProvider client={new QueryClient()}>
			<CommunityProvider>
				<PublicationDialog id={item.id} kind={kind} onClose={onClose} />
			</CommunityProvider>
		</QueryClientProvider>,
	);
	await screen.findByText("Shared by Kai");
	return onClose;
}
const checkbox = (name: string) => screen.getByRole("checkbox", { name });
const initialPreferences = useAppStore.getState().loadoutPreviewPreferences;

describe("Community Loadouts preview", () => {
	beforeEach(() => {
		useAppStore.setState({
			loadoutPreviewPreferences: {
				hideEquipment: false,
				hideStatValues: false,
				compactMonsterlings: true,
			},
		});
		vi.stubGlobal(
			"ResizeObserver",
			class {
				observe() {}
				unobserve() {}
				disconnect() {}
			},
		);
	});
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		useAppStore.setState({ loadoutPreviewPreferences: initialPreferences });
	});

	it("uses the page gear defaults, with temporary overrides inside the shared preview", async () => {
		render(<PreviewSettingsDialog />);
		fireEvent.click(
			screen.getByRole("button", { name: "Loadout preview settings" }),
		);
		fireEvent.click(checkbox("Hide equipment by default"));
		fireEvent.click(checkbox("Hide stat values by default"));
		fireEvent.click(screen.getByRole("button", { name: "Done" }));
		const onClose = await openTeam("loadout", true);
		expect(screen.getByText("Amber rush")).toBeTruthy();
		expect(screen.getByText("Try this setup.")).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "Copy Amber rush image" }),
		).toBeTruthy();
		expect(screen.getByRole("button", { name: "Share" })).toBeTruthy();
		expect(
			screen.queryByRole("button", {
				name: /edit|delete|duplicate|unpublish/i,
			}),
		).toBeNull();
		expect(screen.queryByAltText("Test Helmet portrait")).toBeNull();
		expect(screen.queryByText("12,345")).toBeNull();
		fireEvent.click(checkbox("Hide equipment"));
		fireEvent.click(checkbox("Hide stat values"));
		fireEvent.click(checkbox("Compact monsterlings"));
		expect(screen.getAllByText("12,345")).toHaveLength(3);
		expect(screen.getAllByAltText("Test Helmet portrait")).toHaveLength(3);
		expect(useAppStore.getState().loadoutPreviewPreferences).toEqual({
			hideEquipment: true,
			hideStatValues: true,
			compactMonsterlings: true,
		});
		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("shows run details once and locks fields omitted by the snapshot author", async () => {
		await openTeam("snapshot", false);
		expect(screen.getByText("Loadout Snapshot")).toBeTruthy();
		expect(screen.getByText("01:18.25")).toBeTruthy();
		for (const name of ["Hide equipment", "Hide stat values"]) {
			const control = checkbox(name);
			expect(control.hasAttribute("disabled")).toBe(true);
			expect(control.getAttribute("aria-checked")).toBe("true");
		}
		expect(screen.queryByText("Show notes")).toBeNull();
	});
});
