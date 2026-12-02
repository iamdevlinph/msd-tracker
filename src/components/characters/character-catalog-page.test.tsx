// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CharacterCatalogPage } from "@/components/characters/character-catalog-page";

const { event } = vi.hoisted(() => ({ event: vi.fn() }));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event }),
}));

vi.mock("@/data/characters/CHARACTERS_DATA", () => ({
	CHARACTERS_DATA: {
		1: {
			id: 1,
			name: "Zeta",
			class_id: 1,
			element_id: 2,
			portraitImage: "/zeta.webp",
			fullImage: "/zeta-full.webp",
			tier_id: 4,
		},
		2: {
			id: 2,
			name: "Alpha",
			class_id: 2,
			element_id: 1,
			portraitImage: "/alpha.webp",
			fullImage: "/alpha-full.webp",
			tier_id: 5,
		},
		3: {
			id: 3,
			name: "Hidden",
			class_id: 3,
			element_id: 3,
			portraitImage: "/hidden.webp",
			fullImage: "/hidden-full.webp",
			tier_id: 5,
			is_hidden: true,
		},
		4: {
			id: 4,
			name: "Alpha",
			class_id: 4,
			element_id: 4,
			portraitImage: "/alpha-variant.webp",
			fullImage: "/alpha-variant-full.webp",
			tier_id: 4,
			variant: "Summer Dive!",
			costumes: [
				{
					id: 1,
					name: "Costume Portrait",
					portraitImage: "/costume.webp",
				},
				{
					id: 2,
					name: "Full Costume",
					portraitImage: "/skin.webp",
					fullImage: "/skin-full.webp",
				},
				{
					id: 3,
					name: "Hidden Costume",
					portraitImage: "/hidden-skin.webp",
					is_hidden: true,
				},
			],
		},
	},
}));

const cardNames = () =>
	screen
		.getAllByRole("img", { name: /portrait$/ })
		.map((image) => image.getAttribute("alt")?.replace(" portrait", ""));

const cardPortraits = () =>
	screen
		.getAllByRole("img", { name: /portrait$/ })
		.map((image) => image.getAttribute("src"));

describe("CharacterCatalogPage", () => {
	beforeEach(() => {
		vi.stubEnv("VITE_NODE_ENV", "production");
		Element.prototype.scrollIntoView = vi.fn();
	});

	afterEach(() => {
		cleanup();
		vi.unstubAllEnvs();
	});

	it("shows every published character and standalone variant without ownership controls", () => {
		render(<CharacterCatalogPage />);

		expect(
			screen.getByRole("heading", { level: 1, name: "Character Catalog" }),
		).toBeTruthy();
		expect(cardNames()).toEqual(["Alpha", "Alpha", "Zeta"]);
		expect(cardPortraits()).toEqual([
			"/alpha.webp",
			"/alpha-variant.webp",
			"/zeta.webp",
		]);
		const card = screen.getByAltText("Zeta portrait").parentElement
			?.parentElement as HTMLElement;
		expect(card.style.width).toBe("120px");
		expect(card.style.height).toBe("120px");
		expect(card.parentElement?.parentElement?.style.gridTemplateColumns).toBe(
			"repeat(auto-fill, 120px)",
		);
		expect(card.parentElement?.parentElement?.className).toContain("gap-3");
		expect(screen.getByText("Summer Dive!")).toBeTruthy();
		expect(screen.queryByText("Hidden")).toBeNull();
		expect(screen.queryByText("Costume Portrait")).toBeNull();
		expect(screen.queryByRole("button", { name: "Add Character" })).toBeNull();
		expect(screen.queryByRole("img", { name: "awakening icon" })).toBeNull();
	});

	it("opens artwork, switches visible costumes, and resets on reopen", async () => {
		render(<CharacterCatalogPage />);
		const trigger = screen.getByRole("button", {
			name: "View Alpha (Summer Dive!) portrait",
		});
		fireEvent.click(trigger);
		expect(
			screen.getByRole("dialog", { name: "Alpha (Summer Dive!)" }),
		).toBeTruthy();
		expect(event).toHaveBeenCalledTimes(1);
		expect(event).toHaveBeenCalledWith("character_catalog_portrait_open", {
			character_id: 4,
		});
		expect(
			screen
				.getByRole("img", { name: "Alpha (Summer Dive!) portrait" })
				.getAttribute("src"),
		).toBe("/alpha-variant-full.webp");
		expect(screen.queryByRole("button", { name: "Hidden Costume" })).toBeNull();
		const fullCostume = screen.getByRole("button", { name: "Full Costume" });
		fireEvent.click(fullCostume);
		expect(fullCostume.getAttribute("aria-pressed")).toBe("true");
		expect(
			screen
				.getByRole("img", { name: /— Full Costume portrait/ })
				.getAttribute("src"),
		).toBe("/skin-full.webp");
		fireEvent.click(screen.getByRole("button", { name: "Costume Portrait" }));
		expect(
			screen
				.getByRole("img", { name: /— Costume Portrait portrait/ })
				.getAttribute("src"),
		).toBe("/costume.webp");
		expect(screen.getByText("Full artwork unavailable.")).toBeTruthy();
		fireEvent.keyDown(document, { key: "Escape" });
		expect(screen.queryByRole("dialog")).toBeNull();
		await waitFor(() => expect(document.activeElement).toBe(trigger));
		fireEvent.click(trigger);
		expect(
			screen
				.getByRole("button", { name: "Default" })
				.getAttribute("aria-pressed"),
		).toBe("true");
		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		fireEvent.click(screen.getByRole("button", { name: "View Zeta portrait" }));
		expect(screen.queryByRole("group", { name: "Costume" })).toBeNull();
	});

	it("filters, sorts, and resets the catalog", () => {
		render(<CharacterCatalogPage />);
		const sort = screen.getByRole("combobox", {
			name: "Sort catalog characters",
		});

		fireEvent.keyDown(sort, { key: "ArrowDown" });
		expect(
			screen.queryByRole("option", { name: "Awakening: Low–High" }),
		).toBeNull();
		fireEvent.click(screen.getByRole("option", { name: "Name: Z–A" }));
		expect(cardPortraits()).toEqual([
			"/zeta.webp",
			"/alpha.webp",
			"/alpha-variant.webp",
		]);

		fireEvent.keyDown(sort, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: /Tier: 4–5/ }));
		expect(cardNames()).toEqual(["Alpha", "Zeta", "Alpha"]);
		expect(cardPortraits()).toEqual([
			"/alpha-variant.webp",
			"/zeta.webp",
			"/alpha.webp",
		]);

		fireEvent.keyDown(sort, { key: "ArrowDown" });
		fireEvent.click(screen.getByRole("option", { name: /Tier: 5–4/ }));
		expect(cardPortraits()).toEqual([
			"/alpha.webp",
			"/alpha-variant.webp",
			"/zeta.webp",
		]);

		fireEvent.click(screen.getByRole("button", { name: "Fire icon" }));
		expect(cardNames()).toEqual(["Zeta"]);
		fireEvent.click(
			screen.getByRole("button", { name: "Clear character filters" }),
		);
		expect(sort.textContent).toContain("Name: A–Z");
		expect(cardNames()).toEqual(["Alpha", "Alpha", "Zeta"]);

		fireEvent.click(screen.getByRole("button", { name: "Assassin icon" }));
		expect(cardPortraits()).toEqual(["/alpha.webp"]);
		fireEvent.click(
			screen.getByRole("button", { name: "Clear character filters" }),
		);
		fireEvent.click(screen.getByRole("button", { name: "Tier 5" }));
		expect(cardNames()).toEqual(["Alpha"]);
	});

	it("shows the shared empty state when filters have no matches", () => {
		render(<CharacterCatalogPage />);
		fireEvent.change(
			screen.getByRole("textbox", { name: "Search characters" }),
			{ target: { value: "missing" } },
		);

		expect(screen.getByText("No characters found")).toBeTruthy();
		expect(
			screen.getByText("Adjust or clear the filters to see characters."),
		).toBeTruthy();
	});
});
