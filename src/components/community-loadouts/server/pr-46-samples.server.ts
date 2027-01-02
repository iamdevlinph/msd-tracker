// Temporary, read-only public examples for the feature/community-loadouts PR.
import { characterDisplayName } from "@/components/characters/utils/character-utils";
import {
	LOADOUT_SNAPSHOT_SORTS,
	LOADOUT_SNAPSHOT_TAG_LABELS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { matchesSnapshotRun } from "@/components/loadout-snapshots/utils/loadout-snapshot-filter";
import { ARTIFACTS_DATA } from "@/data/artifacts/ARTIFACTS_DATA";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import { matchesSearchText } from "@/lib/search";
import { DEFAULT_PINNED_STAT_IDS } from "@/stores/loadouts-slice";
import type {
	CommunityFilters,
	CommunityPage,
	Publication,
} from "../utils/community-contract";
import { type PublicBuild, publicBuildSchema } from "../utils/public-build";

const monsters = [3, 16, 20, 4, 15, 17, 21, 22, 34, 35, 36, 37, 38, 39];
function member(id: number, slot: number) {
	const hero = CHARACTERS_DATA[id];
	const artifacts = Object.values(ARTIFACTS_DATA).filter(
		(a) => !a.is_hidden && a.class_id === hero.class_id,
	);
	const artifact =
		artifacts.find((a) => a.element_effect_id === hero.element_id) ??
		artifacts.find((a) => !a.element_effect_id);
	const piece = slot * 4 + 1;
	const species = [0, 1, 2].map(
		(offset) => monsters[(id + offset) % monsters.length],
	);
	return {
		character: {
			id,
			awakening: (id + slot) % 7,
			skills: { basic: 9, switch: 8, special: 12, ultimate: 11 },
		},
		artifact: artifact
			? { artifact_id: artifact.id, fusion_level: (id % 5) + 1 }
			: null,
		monsterlings: [...species, slot === 1 ? 100_002 : 100_001].map(
			(monsterling_id, i) => ({
				monsterling_id,
				tier_id: 5,
				level: 3 + (monsterling_id % 3),
				traits: [
					{ stat_id: 7, tier_id: 5 },
					{ stat_id: 10, tier_id: 4 },
					{ stat_id: i === 1 ? 18 : 11, tier_id: 5 },
				],
			}),
		),
		equipment: [piece, piece + 1, piece + 2, piece + 3],
		sanctum: 27 + 2 * hero.element_id,
		stats: {
			pinned: DEFAULT_PINNED_STAT_IDS,
			values: {
				atk: 11320 + id * 83,
				crit_rate: 54 + (id % 16),
				crit_dmg: 152 + id,
				special_skill_cd: 16 + slot,
				element_atk: 30 + (id % 11) * 1.5,
			},
		},
	};
}

function example(
	id: string,
	title: string,
	display_name: string,
	likes: number,
	hoursAgo: number,
	team: [number, number, number],
	description: string,
	run: PublicBuild["run"] = null,
): Publication {
	const updated_at = Date.UTC(2027, 0, 2) - hoursAgo * 3_600_000;
	return {
		id,
		sample: true,
		kind: run ? "snapshot" : "loadout",
		display_name,
		likes,
		updated_at,
		created_at: updated_at - (likes % 5) * 86_400_000,
		build: publicBuildSchema.parse({
			title,
			team: team.map(member),
			run,
			sharing: { description, stats: true, equipment: true, sanctum: true },
		}),
	};
}

export const samples = [
	example(
		"wind-rift",
		"Rift 40 · Wind clear",
		"SkyDiver",
		128,
		4,
		[10, 22, 9],
		"Open with Jiwon and switch to Esther when the second wave groups up.",
		{ tag: "rift", details: { level: 40, clear_time: "01:18.25" } },
	),
	example(
		"fire-burst",
		"Fire burst rotation",
		"Ember",
		112,
		12,
		[3, 6, 1],
		"Save Mina’s ultimate for the second wave. Flare opens the fight.",
	),
	example(
		"custos",
		"Custos · No revives",
		"Koru",
		97,
		30,
		[30, 24, 11],
		"Switch to Daisy as soon as the shield breaks.",
		{
			tag: "conquest",
			details: {
				boss_id: 38,
				difficulty: "abyss",
				level: 5,
				clear_time: "02:06.05",
				res_element_ids: [2, 3],
			},
		},
	),
	example(
		"sorin",
		"Sorin · Ice control",
		"Selene",
		86,
		6,
		[4, 12, 7],
		"Group the adds before using the ultimate.",
		{
			tag: "legendary_conquest",
			details: {
				monsterling_id: 100_002,
				element_id: 3,
				score: 1384620,
				res_element_ids: [1],
			},
		},
	),
	example(
		"lightning",
		"Lightning burst",
		"Lumi",
		72,
		44,
		[14, 13, 29],
		"Keep Rue on the field between cooldowns.",
	),
	example(
		"gale",
		"Gale Corridor · Lv. 32",
		"Noel",
		61,
		9,
		[19, 15, 27],
		"Bonnie opens each rotation. Switch to Sangun for the last wave.",
		{
			tag: "elemental_sanctum",
			details: { element_id: 5, level: 32, clear_time: "00:39.84" },
		},
	),
	example(
		"double-support",
		"Double support",
		"Koru",
		54,
		17,
		[10, 9, 5],
		"Jiwon and Francis keep Esther in the fight for longer.",
	),
	example(
		"reginula",
		"Reginula · Fire team",
		"Ember",
		47,
		2,
		[16, 20, 25],
		"Save a switch for the final phase.",
		{
			tag: "legendary_conquest",
			details: {
				monsterling_id: 100_001,
				element_id: 2,
				score: 1624100,
				res_element_ids: [5],
			},
		},
	),
	example(
		"storm-rift",
		"Lightning speed clear",
		"Lumi",
		38,
		26,
		[23, 8, 2],
		"Start the second wave with a full ultimate gauge.",
		{ tag: "rift", details: { level: 40, clear_time: "00:55.80" } },
	),
	example(
		"earth",
		"Earth counterattack",
		"Terra",
		27,
		64,
		[17, 21, 11],
		"Keep Daisy available for heavy hits.",
	),
	example(
		"frozen",
		"Frozen Tundra · Lv. 35",
		"Selene",
		19,
		1,
		[26, 18, 4],
		"Save Narae’s support skill for the boss.",
		{
			tag: "elemental_sanctum",
			details: { element_id: 3, level: 35, clear_time: "01:04.36" },
		},
	),
	example(
		"mixed",
		"Mixed elements · Trial run",
		"Noel",
		8,
		20,
		[3, 10, 15],
		"Trying a shorter rotation with Bonnie and two damage dealers.",
		{ tag: "others", details: null },
	),
	example(
		"ash",
		"Ashen Ridge",
		"Ash",
		45,
		23,
		[6, 16, 28],
		"Open with Flare and save a switch for the second wave.",
		{
			tag: "elemental_sanctum",
			details: { element_id: 2, level: 33, clear_time: "01:08.64" },
		},
	),
	example(
		"penny",
		"Penny quick swap",
		"Nova",
		42,
		11,
		[8, 29, 14],
		"Alternate Penny and Rue between Reina’s attacks.",
	),
	example(
		"evergreen",
		"Earth endurance",
		"Terra",
		35,
		55,
		[5, 17, 24],
		"Keep Francis ready for the last wave.",
		{ tag: "rift", details: { level: 38, clear_time: "01:33.09" } },
	),
	example(
		"chloe",
		"Chloe opener",
		"Grove",
		32,
		27,
		[27, 9, 19],
		"Switch to Sangun after the first group is clear.",
	),
	example(
		"frost",
		"Amon · Frost break",
		"Mist",
		26,
		72,
		[12, 18, 26],
		"Save Sera’s ultimate for the final phase.",
		{
			tag: "conquest",
			details: {
				boss_id: 67,
				difficulty: "void",
				level: 6,
				clear_time: "01:49.02",
			},
		},
	),
	example(
		"night",
		"Rift night run",
		"Koru",
		24,
		46,
		[21, 1, 2],
		"Swap to Angel for the last wave.",
		{ tag: "rift", details: { level: 36, clear_time: "02:01.40" } },
	),
	example(
		"spark",
		"Lightning corridor",
		"Nova",
		21,
		7,
		[2, 23, 13],
		"Start with Benjamin and switch to Mabel.",
		{
			tag: "elemental_sanctum",
			details: { element_id: 4, level: 31, clear_time: "00:56.72" },
		},
	),
	example(
		"duo",
		"Bonnie and Sera",
		"Mist",
		17,
		61,
		[15, 18, 11],
		"Try Bonnie’s opener before switching to Sera.",
	),
	example(
		"rally",
		"Gabi rally",
		"Terra",
		15,
		42,
		[11, 5, 21],
		"Save Gabi’s ultimate until the boss appears.",
		{
			tag: "elemental_sanctum",
			details: { element_id: 1, level: 34, clear_time: "01:20.38" },
		},
	),
	example(
		"summer",
		"Fire relay",
		"Ash",
		10,
		19,
		[20, 25, 3],
		"Use Vivian before switching back to Mina.",
		{ tag: "rift", details: { level: 39, clear_time: "01:11.90" } },
	),
	example(
		"tailwind",
		"Tailwind",
		"Grove",
		6,
		32,
		[9, 27, 15],
		"Jiwon leads the first rotation.",
	),
	example(
		"practice",
		"The Great Unknown · Practice",
		"SkyDiver",
		3,
		13,
		[19, 5, 6],
		"Try the rotation without spending the first ultimate.",
		{
			tag: "conquest",
			details: {
				boss_id: 192,
				difficulty: "normal",
				level: 12,
				clear_time: "02:22.36",
			},
		},
	),
];

function clearTime({ build }: Publication) {
	const details = build.run?.details;
	return details && "clear_time" in details ? details.clear_time : "99:99.99";
}
function score({ build }: Publication) {
	const details = build.run?.details;
	return details && "score" in details ? (details.score ?? -1) : -1;
}
const sortBy: Record<
	CommunityFilters["sort"],
	(a: Publication, b: Publication) => number
> = {
	likes: (a, b) => b.likes - a.likes,
	newest: (a, b) => b.created_at - a.created_at,
	oldest: (a, b) => a.created_at - b.created_at,
	updated: (a, b) => b.updated_at - a.updated_at,
	[LOADOUT_SNAPSHOT_SORTS.NAME_ASC]: (a, b) =>
		a.build.title.localeCompare(b.build.title),
	[LOADOUT_SNAPSHOT_SORTS.NAME_DESC]: (a, b) =>
		b.build.title.localeCompare(a.build.title),
	time: (a, b) => clearTime(a).localeCompare(clearTime(b)),
	score: (a, b) => score(b) - score(a),
};

export function sampleFeed(f: CommunityFilters): CommunityPage {
	const filtered = samples.filter(({ build, kind, display_name }) => {
		if (f.kind !== "all" && f.kind !== kind) return false;
		if (!matchesSnapshotRun(build.run, f)) return false;
		const team = build.team.map((m) => CHARACTERS_DATA[m.character.id]);
		if (f.owned && !team.every((c) => f.owned?.includes(c.id))) return false;
		if (
			f.elements.length &&
			!team.some((c) => f.elements.some((e) => e === c.element_id))
		)
			return false;
		const memberSelected = (id: number) => team.some((c) => c.id === id);
		if (
			f.characters.length &&
			!(f.match === "all"
				? f.characters.every(memberSelected)
				: f.characters.some(memberSelected))
		)
			return false;
		return [
			build.title,
			display_name,
			...team.map(characterDisplayName),
			build.run ? LOADOUT_SNAPSHOT_TAG_LABELS[build.run.tag] : "",
		].some((label) => matchesSearchText(label, f.query));
	});
	filtered.sort(
		(a, b) =>
			sortBy[f.sort](a, b) ||
			b.created_at - a.created_at ||
			a.id.localeCompare(b.id),
	);
	const start = (f.page - 1) * f.page_size;
	return {
		sample: true,
		items: filtered.slice(start, start + f.page_size),
		total: filtered.length,
	};
}
