// @vitest-environment jsdom
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	RouterProvider,
} from "@tanstack/react-router";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/monsterling-catalog";

const { event } = vi.hoisted(() => ({ event: vi.fn() }));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event }),
}));

vi.mock("@/data/monsterlings/MONSTERLINGS_DATA", () => {
	const entry = (
		id: number,
		name: string,
		region_id: number,
		source: number,
		display_id?: number,
	) => ({
		id,
		name,
		region_id,
		source_id: [source],
		display_id,
		image: `/${id}.webp`,
		element_id: 1,
		ability: `Ability ${id}`,
	});
	return {
		MONSTERLINGS_DATA: {
			1: entry(1, "Leaf", 1, 1),
			2: entry(2, "Frost-Wing", 6, 3),
			11: entry(11, "Sky", 9, 1),
			100001: entry(100001, "Sun", 7, 5, 1),
			200001: entry(200001, "Leaf: Summer!", 8, 6, 1),
		},
	};
});
vi.mock("@/data/monsterling-mutations/MONSTERLING_MUTATIONS_DATA", () => ({
	MONSTERLING_MUTATIONS_DATA: [{ result_id: 2, ingredient_ids: [1, 11] }],
}));

const renderCatalog = async (query = "") => {
	const root = createRootRoute();
	const catalog = createRoute({
		getParentRoute: () => root,
		path: "/monsterling-catalog",
		validateSearch: Route.options.validateSearch,
		component: Route.options.component,
	});
	const history = createMemoryHistory({
		initialEntries: [`/monsterling-catalog${query}`],
	});
	const router = createRouter({
		routeTree: root.addChildren([catalog]),
		history,
	});
	render(<RouterProvider router={router} />);
	await screen.findByRole("heading", {
		name: "Monsterling Catalog",
		hidden: true,
	});
	return history;
};

const search = (value: string) =>
	fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
		target: { value },
	});

const card = (name: RegExp) => screen.getByRole("link", { name });

describe("Monsterling Catalog", () => {
	beforeEach(() => {
		vi.stubGlobal("scrollTo", vi.fn());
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
		event.mockClear();
		vi.unstubAllGlobals();
	});

	it("shows every species with a Tier 5 portrait and no collection controls", async () => {
		await renderCatalog();
		expect(screen.getAllByRole("link")).toHaveLength(5);
		expect(screen.getAllByAltText("5 background")).toHaveLength(5);
		expect(screen.queryByRole("combobox")).toBeNull();
		expect(
			screen.queryByRole("button", { name: /favorite|completed|incomplete/i }),
		).toBeNull();
		expect(screen.queryByText("Completed")).toBeNull();

		search("No. 1");
		expect(screen.getAllByRole("link")).toHaveLength(3);
		expect(card(/Leaf details/).getAttribute("href")).toBe(
			"/monsterling-catalog?id=1&region=elendor",
		);
		expect(card(/Sun details/).getAttribute("href")).toBe(
			"/monsterling-catalog?id=1&region=legendary",
		);
		expect(card(/Summer! details/).getAttribute("href")).toBe(
			"/monsterling-catalog?id=1&region=events",
		);

		fireEvent.click(screen.getByRole("button", { name: "Events" }));
		expect(screen.getAllByRole("link")).toEqual([card(/Summer! details/)]);
		search("Frost wing");
		expect(screen.getByText("No monsterlings found")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "All" }));
		expect(screen.getAllByRole("link")).toEqual([card(/Frost-Wing/)]);
		fireEvent.click(screen.getByRole("button", { name: "Reset Filters" }));
		expect(screen.getAllByRole("link")).toHaveLength(5);
	});

	it("combines source selections with exact ID search and preserves filters on close", async () => {
		const history = await renderCatalog();
		search("1");
		fireEvent.pointerDown(screen.getByRole("button", { name: "Source" }), {
			button: 0,
			ctrlKey: false,
		});
		fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Events" }));
		fireEvent.click(
			screen.getByRole("menuitemcheckbox", { name: "Legendary Conquest" }),
		);
		fireEvent.keyDown(document, { key: "Escape" });
		expect(screen.getAllByRole("link")).toHaveLength(2);

		const link = card(/Sun details/);
		fireEvent.click(link);
		await screen.findByRole("dialog", { name: "Sun" });
		expect(history.location.search).toBe("?id=1&region=legendary");
		expect(event).toHaveBeenCalledWith("monsterling_catalog_details_open", {
			monsterling_id: 100001,
		});
		fireEvent.keyDown(document, { key: "Escape" });
		await waitFor(() => expect(document.activeElement).toBe(link));
		expect(history.location.search).toBe("");
		expect(screen.getAllByRole("link")).toHaveLength(2);
	});

	it("resolves a shared event link and clears only detail parameters on close", async () => {
		const history = await renderCatalog("?ref=guide&id=1&region=events");
		await screen.findByRole("dialog", { name: "Leaf: Summer!" });
		expect(screen.getByText("Ability 200001")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
		expect(history.location.href).toBe("/monsterling-catalog?ref=guide");
		expect(screen.getAllByRole("link")).toHaveLength(5);
	});

	it("shares the active mutation, restores the parent and follows browser history", async () => {
		const history = await renderCatalog();
		fireEvent.click(card(/Frost-Wing/));
		await screen.findByRole("dialog", { name: "Frost-Wing" });
		fireEvent.click(screen.getByRole("button", { name: "Sky" }));
		await screen.findByRole("dialog", { name: "Sky" });
		expect(history.location.search).toBe("?id=11&region=sector-3");
		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		await screen.findByRole("dialog", { name: "Frost-Wing" });
		expect(history.location.search).toBe("?id=2&region=varhine");
		act(() => history.back());
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
		act(() => history.forward());
		await screen.findByRole("dialog", { name: "Frost-Wing" });
	});

	it("also accepts a unique internal ID by itself", async () => {
		await renderCatalog("?id=100001");
		expect(await screen.findByRole("dialog", { name: "Sun" })).toBeTruthy();
	});

	it.each([
		"?id=2&region=events",
		"?id=1&region=unknown",
		"?id=invalid",
		"?id=1&region=7",
	])("keeps the catalog usable for an invalid link %s", async (query) => {
		await renderCatalog(query);
		expect(screen.queryByRole("dialog")).toBeNull();
		expect(screen.getAllByRole("link")).toHaveLength(5);
	});
});
