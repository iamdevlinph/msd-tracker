// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { CommunityLoadoutsPage } from "./community-loadouts-page";
import type { CommunityFilters } from "./utils/community-contract";

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({ useSearch: () => ({}), useNavigate: () => vi.fn() }),
	Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event: vi.fn() }),
}));
vi.mock("@/data/characters/CHARACTERS_DATA", () => ({ CHARACTERS_DATA: {} }));

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

it("keeps the community grid and pager mounted during a page change and resets to page one when the page size changes", async () => {
	Element.prototype.scrollIntoView = vi.fn();
	const items = Array.from({ length: 13 }, (_, i) => ({
		id: String(i),
		kind: "loadout",
		display_name: "Sky",
		updated_at: 1,
		likes: 0,
		sample: true,
		build: {
			title: `Team ${i + 1}`,
			team: [1, 2, 3].map((id) => ({ character: { id } })),
			run: null,
		},
	}));
	const page = (teams: typeof items) =>
		Response.json({ items: teams, total: items.length, sample: true });
	let finishNext!: (response: Response) => void;
	const nextPage = new Promise<Response>((resolve) => {
		finishNext = resolve;
	});
	const requests: CommunityFilters[] = [];
	vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
		const { filters } = JSON.parse(String(init.body));
		requests.push(filters);
		if (filters.page === 2) return nextPage;
		return page(filters.page_size === 24 ? items : items.slice(0, 12));
	});
	render(
		<QueryClientProvider client={new QueryClient()}>
			<CommunityLoadoutsPage />
		</QueryClientProvider>,
	);

	await screen.findByText("Team 1");
	const pager = screen.getByRole("group", { name: "Community pagination" });
	fireEvent.click(screen.getByRole("button", { name: "Next page" }));
	expect(requests.at(-1)).toMatchObject({ page: 2, page_size: 12 });
	expect(screen.getAllByRole("article")).toHaveLength(12);
	expect(screen.getByText("Team 1")).toBeTruthy();
	expect(screen.getByText("Sample teams")).toBeTruthy();
	expect(pager.isConnected).toBe(true);

	finishNext(page(items.slice(12)));
	await screen.findByText("Team 13");
	expect(screen.getByText("Page 2 of 2")).toBeTruthy();
	expect(screen.getAllByRole("article")).toHaveLength(1);
	expect(pager.isConnected).toBe(true);
	fireEvent.keyDown(screen.getByRole("combobox", { name: "Teams per page" }), {
		key: "ArrowDown",
	});
	fireEvent.click(screen.getByRole("option", { name: "24" }));
	await screen.findByText("Team 1");
	expect(requests.at(-1)).toMatchObject({ page: 1, page_size: 24 });
	expect(screen.getAllByRole("article")).toHaveLength(13);
	expect(screen.getByText("Page 1 of 1")).toBeTruthy();
});

it("limits clear-time sorting to the appropriate snapshot categories", async () => {
	Element.prototype.scrollIntoView = vi.fn();
	const requests: CommunityFilters[] = [];
	vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
		requests.push(JSON.parse(String(init.body)).filters);
		return Response.json({ items: [], total: 0, sample: true });
	});
	render(
		<QueryClientProvider client={new QueryClient()}>
			<CommunityLoadoutsPage />
		</QueryClientProvider>,
	);
	await screen.findByText("Sample teams");
	fireEvent.click(screen.getByRole("button", { name: "Rift" }));
	const select = screen.getByRole("combobox", { name: "Sort publications" });
	fireEvent.keyDown(select, { key: "ArrowDown" });
	fireEvent.click(screen.getByRole("option", { name: "Fastest clear" }));
	expect(requests.at(-1)).toMatchObject({
		kind: "snapshot",
		tag: "rift",
		sort: "time",
	});
	fireEvent.click(screen.getByRole("button", { name: "Loadouts" }));
	expect(requests.at(-1)).toMatchObject({
		kind: "loadout",
		tag: null,
		sort: "likes",
	});
	fireEvent.keyDown(select, { key: "ArrowDown" });
	expect(screen.queryByRole("option", { name: "Fastest clear" })).toBeNull();
});
