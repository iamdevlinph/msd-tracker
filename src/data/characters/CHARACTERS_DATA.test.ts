import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
	CHARACTER_CLASS_DATA,
	CLASS_ID_BY_CLASS,
} from "@/data/character-classes/CHARACTER_CLASS_DATA";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import {
	ELEMENT_ID_BY_ELEMENT,
	ELEMENTS_DATA,
} from "@/data/elements/ELEMENTS_DATA";
import { TIER_ID_BY_TIER, TIERS_DATA } from "@/data/tiers/TIERS_DATA";

describe("CHARACTERS_DATA", () => {
	it("includes Brisshell with her catalog classifications and images", () => {
		expect(CHARACTERS_DATA[24]).toEqual({
			id: 24,
			name: "Brisshell",
			class_id: CLASS_ID_BY_CLASS.ASSASSIN,
			element_id: ELEMENT_ID_BY_ELEMENT.EARTH,
			portraitImage: "/images/Character_Portrait/portrait_Brisshell_01.webp",
			fullImage: "/images/Character_Full/Img_CharacterIllust_Brisshell.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
		});
	});

	it("includes Isabella as a Tier 5 Ice Destroyer with her catalog images", () => {
		expect(CHARACTERS_DATA[26]).toEqual({
			id: 26,
			name: "Isabella",
			class_id: CLASS_ID_BY_CLASS.DESTROYER,
			element_id: ELEMENT_ID_BY_ELEMENT.ICE,
			portraitImage: "/images/Character_Portrait/portrait_Isabella_01.webp",
			fullImage: "/images/Character_Full/Img_CharacterIllust_Isabella.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
		});
	});

	it("includes Chloe as a Tier 5 Wind Fighter with her catalog images", () => {
		expect(CHARACTERS_DATA[27]).toEqual({
			id: 27,
			name: "Chloe",
			class_id: CLASS_ID_BY_CLASS.FIGHTER,
			element_id: ELEMENT_ID_BY_ELEMENT.WIND,
			portraitImage: "/images/Character_Portrait/portrait_Chloe_01.webp",
			fullImage: "/images/Character_Full/Img_CharacterIllust_Chloe.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			costumes: [
				{
					id: 1,
					name: "Costume 1",
					portraitImage:
						"/images/Character_Portrait/portrait_Chloe_Costume_01.webp",
					fullImage: "/images/Icon_Costume/Costume_Chloe_01.webp",
				},
			],
		});
	});

	it("includes M.A.D as a Tier 5 Fire Assassin with catalog images", () => {
		expect(CHARACTERS_DATA[28]).toEqual({
			id: 28,
			name: "M.A.D",
			class_id: CLASS_ID_BY_CLASS.ASSASSIN,
			element_id: ELEMENT_ID_BY_ELEMENT.FIRE,
			portraitImage: "/images/Character_Portrait/portrait_Mad_01.webp",
			fullImage: "/images/Character_Full/Img_CharacterIllust_MAD.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
		});
	});

	it("offers the new Esther and Sangun costume portraits", () => {
		expect(CHARACTERS_DATA[10].costumes).toEqual([
			{
				id: 1,
				name: "Costume 1",
				portraitImage:
					"/images/Character_Portrait/portrait_Esde_Costume_01.webp",
				fullImage: "/images/Icon_Costume/Costume_Esde_01.webp",
			},
		]);
		expect(CHARACTERS_DATA[19].costumes).toEqual([
			{
				id: 1,
				name: "Costume 1",
				portraitImage:
					"/images/Character_Portrait/portrait_Sangun_Costume_01.webp",
				fullImage: "/images/Icon_Costume/Costume_Sangun_01.webp",
			},
		]);
	});

	it("includes published Vivian with her confirmed classifications and images", () => {
		expect(CHARACTERS_DATA[25]).toEqual({
			id: 25,
			name: "Vivian",
			class_id: CLASS_ID_BY_CLASS.SUPPORT,
			element_id: ELEMENT_ID_BY_ELEMENT.FIRE,
			portraitImage: "/images/Character_Portrait/portrait_Vivian_01.webp",
			fullImage: "/images/Character_Full/Img_CharacterIllust_Vivian.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
		});
	});

	it("publishes Blooming Winter separately from the original Daisy", () => {
		expect(CHARACTERS_DATA[21]).toMatchObject({
			name: "Daisy",
			class_id: CLASS_ID_BY_CLASS.SUPPORT,
			tier_id: TIER_ID_BY_TIER.CHOICE_4,
		});
		expect(CHARACTERS_DATA[30]).toEqual({
			id: 30,
			name: "Daisy",
			internal_name: "Daisy: Blooming Winter",
			variant: "Blooming Winter",
			class_id: CLASS_ID_BY_CLASS.DESTROYER,
			element_id: ELEMENT_ID_BY_ELEMENT.EARTH,
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			portraitImage: "/images/Character_Portrait/portrait_Daisyholiday_01.webp",
			fullImage: "/images/Character_Full/Img_CharacterIllust_Daisyholiday.webp",
		});
	});

	it("offers Penny's first costume with portrait and full artwork", () => {
		expect(CHARACTERS_DATA[8].costumes).toEqual([
			{
				id: 1,
				name: "Costume 1",
				portraitImage:
					"/images/Character_Portrait/portrait_Penny_Costume_01.webp",
				fullImage: "/images/Icon_Costume/Costume_Penny_01.webp",
			},
		]);
	});

	it("has unique identities and valid references", () => {
		const characters = Object.values(CHARACTERS_DATA);
		expect(new Set(characters.map(({ id }) => id)).size).toBe(
			characters.length,
		);
		expect(
			new Set(
				characters.map(({ internal_name, name }) => internal_name ?? name),
			).size,
		).toBe(characters.length);
		for (const character of characters) {
			expect(CHARACTER_CLASS_DATA[character.class_id]).toBeDefined();
			expect(ELEMENTS_DATA[character.element_id]).toBeDefined();
			expect(TIERS_DATA[character.tier_id]).toBeDefined();
			expect(character.portraitImage).toMatch(/^\/images\/.+\.webp$/);
			expect(character.fullImage).toMatch(/^\/images\/.+\.webp$/);
			expect(
				existsSync(resolve("public", character.portraitImage.slice(1))),
			).toBe(true);
			expect(existsSync(resolve("public", character.fullImage.slice(1)))).toBe(
				true,
			);
			for (const costume of character.costumes ?? []) {
				if (costume.fullImage) {
					expect(costume.fullImage).toMatch(/^\/images\/.+\.webp$/);
					expect(
						existsSync(resolve("public", costume.fullImage.slice(1))),
					).toBe(true);
				}
				expect(costume.name).toMatch(/^Costume \d+$/);
				expect(costume.portraitImage).toMatch(/^\/images\/.+\.webp$/);
				expect(
					existsSync(resolve("public", costume.portraitImage.slice(1))),
				).toBe(true);
			}
		}
		const costumes = characters.flatMap(({ costumes = [] }) => costumes);
		expect(
			new Set(costumes.map(({ portraitImage }) => portraitImage)).size,
		).toBe(costumes.length);
		expect(CHARACTERS_DATA[3].costumes?.[0]?.is_hidden).toBeUndefined();
		expect(CHARACTERS_DATA[7].costumes?.[0]?.is_hidden).toBeUndefined();
		expect(CHARACTERS_DATA[9].costumes?.[0]?.is_hidden).toBeUndefined();
		expect(CHARACTERS_DATA[10].costumes?.[0]?.is_hidden).toBeUndefined();
	});
});
