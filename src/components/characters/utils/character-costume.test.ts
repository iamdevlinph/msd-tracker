import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveCharacterPortrait } from "@/components/characters/utils/character-costume";
import type { Character } from "@/data/characters/CHARACTERS_DATA";

const CHARACTER: Character = {
	id: 1,
	name: "Test Character",
	class_id: 1,
	element_id: 1,
	tier_id: 1,
	portraitImage: "/portrait.webp",
	fullImage: "/full.webp",
	costumes: [
		{ id: 1, name: "Costume 1", portraitImage: "/released.webp" },
		{
			id: 2,
			name: "Costume 2",
			portraitImage: "/hidden.webp",
			is_hidden: true,
		},
	],
};

describe("resolveCharacterPortrait", () => {
	afterEach(() => vi.unstubAllEnvs());

	it("shows released costumes and safely falls back for unknown IDs", () => {
		vi.stubEnv("VITE_NODE_ENV", "production");
		expect(resolveCharacterPortrait(CHARACTER, { costume_id: 1 })).toBe(
			"/released.webp",
		);
		expect(resolveCharacterPortrait(CHARACTER, { costume_id: 99 })).toBe(
			CHARACTER.portraitImage,
		);
	});

	it("preserves hidden selections while rendering them only in development", () => {
		vi.stubEnv("VITE_NODE_ENV", "production");
		expect(resolveCharacterPortrait(CHARACTER, { costume_id: 2 })).toBe(
			CHARACTER.portraitImage,
		);
		vi.stubEnv("VITE_NODE_ENV", "development");
		expect(resolveCharacterPortrait(CHARACTER, { costume_id: 2 })).toBe(
			"/hidden.webp",
		);
	});
});
