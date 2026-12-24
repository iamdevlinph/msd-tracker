import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ARTIFACTS_DATA } from "@/data/artifacts/ARTIFACTS_DATA";
import {
	CHARACTER_CLASS_DATA,
	CLASS_ID_BY_CLASS,
} from "@/data/character-classes/CHARACTER_CLASS_DATA";
import {
	ELEMENT_ID_BY_ELEMENT,
	ELEMENTS_DATA,
} from "@/data/elements/ELEMENTS_DATA";
import { TIER_ID_BY_TIER, TIERS_DATA } from "@/data/tiers/TIERS_DATA";

describe("artifacts data", () => {
	it("includes Brisshell's signature artifact", () => {
		expect(ARTIFACTS_DATA[38]).toEqual({
			id: 38,
			name: "Monstrous Longing",
			image: "/images/Icon_Artifact/ArtifactBrisshell.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			class_id: CLASS_ID_BY_CLASS.ASSASSIN,
			element_effect_id: ELEMENT_ID_BY_ELEMENT.EARTH,
		});
	});

	it("includes Isabella's signature artifact", () => {
		expect(ARTIFACTS_DATA[40]).toEqual({
			id: 40,
			name: "Stabilized Superconductor",
			image: "/images/Icon_Artifact/ArtifactIsabella.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			class_id: CLASS_ID_BY_CLASS.DESTROYER,
			element_effect_id: ELEMENT_ID_BY_ELEMENT.ICE,
		});
	});

	it("includes Vivian's published signature artifact", () => {
		expect(ARTIFACTS_DATA[39]).toEqual({
			id: 39,
			name: "Unending Finale",
			image: "/images/Icon_Artifact/ArtifactVivian.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			class_id: CLASS_ID_BY_CLASS.SUPPORT,
			element_effect_id: ELEMENT_ID_BY_ELEMENT.FIRE,
		});
	});

	it("includes Celestial Halo of Protection with its shared artwork", () => {
		expect(ARTIFACTS_DATA[41]).toEqual({
			id: 41,
			name: "Celestial Halo of Protection",
			image: "/images/Icon_Artifact/ArtifactSupport4A.webp",
			tier_id: TIER_ID_BY_TIER.CHOICE_4,
			class_id: CLASS_ID_BY_CLASS.SUPPORT,
		});
		expect(ARTIFACTS_DATA[41].image).toBe(ARTIFACTS_DATA[31].image);
	});

	it("includes Chloe's signature artifact", () => {
		expect(ARTIFACTS_DATA[42]).toEqual({
			id: 42,
			name: "Runaway Train Crash",
			image: "/images/Icon_Artifact/ArtifactChloe.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			class_id: CLASS_ID_BY_CLASS.FIGHTER,
			element_effect_id: ELEMENT_ID_BY_ELEMENT.WIND,
		});
	});

	it("includes M.A.D's signature artifact", () => {
		expect(ARTIFACTS_DATA[43]).toEqual({
			id: 43,
			name: "Out-of-Control Bomb Maniac",
			image: "/images/Icon_Artifact/ArtifactMad.webp",
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			class_id: CLASS_ID_BY_CLASS.ASSASSIN,
			element_effect_id: ELEMENT_ID_BY_ELEMENT.FIRE,
		});
	});

	it.each([
		[
			45,
			"Getting Through Winter",
			"ArtifactDaisyholiday.webp",
			CLASS_ID_BY_CLASS.DESTROYER,
		],
		[
			46,
			"Rampart Crusher",
			"ArtifactDestroyer5B.webp",
			CLASS_ID_BY_CLASS.DESTROYER,
		],
		[
			47,
			"Breath-Severing Dagger",
			"ArtifactSlayer5B.webp",
			CLASS_ID_BY_CLASS.ASSASSIN,
		],
		[
			48,
			"Dawn's Morning Star",
			"ArtifactSupport5B.webp",
			CLASS_ID_BY_CLASS.SUPPORT,
		],
		[
			49,
			"Blazing Vanguard",
			"ArtifactBrawler5B.webp",
			CLASS_ID_BY_CLASS.FIGHTER,
		],
	] as const)("publishes artifact %i (%s) without an element", (id, name, file, classId) => {
		expect(ARTIFACTS_DATA[id]).toStrictEqual({
			id,
			name,
			image: `/images/Icon_Artifact/${file}`,
			tier_id: TIER_ID_BY_TIER.PRIME_5,
			class_id: classId,
		});
	});

	it("contains all local artifact images with stable unique ids", () => {
		const artifacts = Object.values(ARTIFACTS_DATA);
		expect(artifacts).toHaveLength(49);
		expect(new Set(artifacts.map((a) => a.id)).size).toBe(artifacts.length);
		for (const artifact of artifacts) {
			expect(TIERS_DATA[artifact.tier_id]).toBeDefined();
			expect(CHARACTER_CLASS_DATA[artifact.class_id]).toBeDefined();
			if (artifact.element_effect_id) {
				expect(ELEMENTS_DATA[artifact.element_effect_id]).toBeDefined();
			}
			expect(artifact.image).toMatch(/^\/images\/.+\.webp$/);
			expect(existsSync(resolve("public", artifact.image.slice(1)))).toBe(true);
		}
	});
});
