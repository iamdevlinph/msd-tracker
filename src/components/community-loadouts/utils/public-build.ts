import { z } from "zod";
import { ELEMENTAL_SANCTUM_MAX_LEVEL } from "@/components/loadout-snapshots/utils/elemental-sanctum";
import {
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotElement,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import type { LoadoutRenderData } from "@/components/loadouts/components/loadout-render-data";
import { LINK_CHAIN_LEVELS } from "@/components/monsterlings/components/monsterling-link-chain-utils";
import { ARTIFACTS_DATA } from "@/data/artifacts/ARTIFACTS_DATA";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import {
	EQUIPMENT_DATA,
	EQUIPMENT_PART_TYPES,
} from "@/data/equipment/EQUIPMENT_DATA";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { REGION_ID_BY_REGION } from "@/data/regions/REGIONS_DATA";
import { STAT_ID_BY_STAT } from "@/data/stats/STAT_DATA";
import { TIER_ID_BY_TIER } from "@/data/tiers/TIERS_DATA";
import {
	type LoadoutSnapshot,
	normalizeLoadoutSnapshotDetails,
} from "@/stores/loadout-snapshots-slice";
import {
	LOADOUT_STAT_KEYS,
	type LoadoutOwned,
	normalizePinnedStats,
} from "@/stores/loadouts-slice";
import { type SharingOptions, sharingOptionsSchema } from "./sharing-options";

const catalogId = (catalog: Record<number, unknown>) =>
	z
		.int()
		.positive()
		.refine((id) => Object.hasOwn(catalog, id));
const skill = z.int().min(1).max(12);
const tier = z.literal(Object.values(TIER_ID_BY_TIER));
const monsterling = z
	.object({
		monsterling_id: catalogId(MONSTERLINGS_DATA),
		tier_id: tier,
		traits: z
			.array(
				z.object({
					tier_id: tier,
					stat_id: z.literal(Object.values(STAT_ID_BY_STAT)),
				}),
			)
			.min(1)
			.max(4)
			.refine(
				(rows) => new Set(rows.map((row) => row.stat_id)).size === rows.length,
			),
		level: z.literal(LINK_CHAIN_LEVELS),
	})
	.nullable();
const statKey = z.enum(LOADOUT_STAT_KEYS);
const equipment = catalogId(EQUIPMENT_DATA).nullable();
const member = z.object({
	character: z.object({
		id: catalogId(CHARACTERS_DATA),
		awakening: z.int().min(0).max(6),
		costume_id: z.int().positive().nullish(),
		skills: z.object({
			basic: skill,
			special: skill,
			switch: skill,
			ultimate: skill,
		}),
	}),
	artifact: z
		.object({
			artifact_id: catalogId(ARTIFACTS_DATA),
			fusion_level: z.int().min(1).max(5),
		})
		.nullable(),
	monsterlings: z
		.tuple([monsterling, monsterling, monsterling, monsterling])
		.refine((slots) =>
			slots.every(
				(item, i) =>
					!item ||
					(MONSTERLINGS_DATA[item.monsterling_id]?.region_id ===
						REGION_ID_BY_REGION.LEGENDARY) ===
						(i === 3),
			),
		),
	equipment: z
		.tuple([equipment, equipment, equipment, equipment])
		.refine((ids) =>
			ids.every(
				(id, i) =>
					id === null ||
					EQUIPMENT_DATA[id]?.part_type === EQUIPMENT_PART_TYPES[i],
			),
		)
		.optional(),
	stats: z
		.object({
			values: z.partialRecord(statKey, z.number().nonnegative()),
			pinned: z.array(statKey).max(5),
		})
		.transform(({ values, pinned }) => {
			const visible = normalizePinnedStats(pinned);
			const selected: typeof values = {};
			for (const key of visible)
				if (values[key] !== undefined) selected[key] = values[key];
			return { values: selected, pinned: visible };
		})
		.optional(),
	sanctum: z.int().min(1).max(ELEMENTAL_SANCTUM_MAX_LEVEL).optional(),
});
const run = z
	.object({ tag: z.enum(LOADOUT_SNAPSHOT_TAGS), details: z.unknown() })
	.transform(({ tag, details }, ctx) => {
		const parsed = normalizeLoadoutSnapshotDetails(tag, details);
		if (details != null && !parsed)
			ctx.addIssue({ code: "custom", message: "Invalid run details" });
		return { tag, details: parsed };
	});
// This is the public wire format. Parsing on both sides removes extra inventory
// fields and verifies the visibility switches independently of the caller.
export const publicBuildSchema = z
	.object({
		title: z.string().trim().min(1).max(160),
		sharing: sharingOptionsSchema,
		team: z
			.tuple([member, member, member])
			.refine((t) => new Set(t.map((m) => m.character.id)).size === 3),
		run: run.nullable(),
	})
	.superRefine(({ team, sharing }, ctx) => {
		for (const m of team) {
			if (
				(!sharing.stats && m.stats) ||
				(!sharing.equipment && m.equipment) ||
				(!sharing.sanctum && m.sanctum)
			)
				ctx.addIssue({ code: "custom", message: "Hidden data included" });
		}
	});
export type PublicBuild = z.output<typeof publicBuildSchema>;
export type TeamSource = { loadout: LoadoutOwned; snapshot?: LoadoutSnapshot };
export const sourceKey = ({ loadout, snapshot }: TeamSource) => ({
	kind: snapshot ? ("snapshot" as const) : ("loadout" as const),
	source_id: snapshot?.id ?? loadout.id,
});

export function makePublicBuild(
	{ loadout, snapshot }: TeamSource,
	inventory: LoadoutRenderData,
	sharing: SharingOptions,
) {
	const teamLoadout = snapshot?.loadout ?? loadout;
	const owned = snapshot
		? snapshot.characters_owned
		: inventory.charactersOwned;
	const monsters = snapshot
		? snapshot.monsterlings_owned
		: inventory.monsterlingsOwned;
	const artifacts = snapshot
		? snapshot.artifacts_owned
		: inventory.artifactsOwned;
	const levels = snapshot
		? snapshot.monsterling_link_chain_levels
		: inventory.monsterlingLinkChainLevels;
	const sanctum = snapshot
		? snapshot.elemental_sanctum
		: inventory.elementalSanctum;
	const team = teamLoadout.characters.map((slot) => {
		const id = slot.characterId;
		if (id === null || !owned[id] || !CHARACTERS_DATA[id]) return null;
		const element = CHARACTERS_DATA[id].element_id as LoadoutSnapshotElement;
		return {
			character: owned[id],
			artifact: slot.artifactInstanceId
				? artifacts[slot.artifactInstanceId]
				: null,
			monsterlings: [...slot.monsterlingIds, slot.legendaryMonsterlingId].map(
				(key) => {
					if (!key) return null;
					const monster = monsters[key];
					if (!monster) return undefined;
					return { ...monster, level: levels[monster.monsterling_id] ?? 1 };
				},
			),
			equipment: sharing.equipment
				? (slot.equipment_ids ?? [null, null, null, null])
				: undefined,
			stats: sharing.stats
				? {
						values: slot.stat_values ?? {},
						pinned: normalizePinnedStats(slot.pinned_stat_ids),
					}
				: undefined,
			sanctum: sharing.sanctum ? sanctum?.[element] : undefined,
		};
	});
	const parsed = publicBuildSchema.safeParse({
		title: snapshot?.name ?? teamLoadout.name,
		sharing,
		team,
		run: snapshot
			? { tag: snapshot.tag, details: snapshot.details ?? null }
			: null,
	});
	return parsed.success ? parsed.data : null;
}

// The read-only preview needs slot references. Generate them locally instead
// of exposing the original inventory keys or consulting the viewer's inventory.
export function previewBuild(build: PublicBuild, id: string) {
	const renderData: LoadoutRenderData = {
		charactersOwned: {},
		monsterlingsOwned: {},
		artifactsOwned: {},
		monsterlingLinkChainLevels: {},
		elementalSanctum: {},
	};
	const characters = build.team.map(
		({ character, monsterlings, artifact, equipment, stats, sanctum }, i) => {
			renderData.charactersOwned[character.id] = character;
			if (sanctum && renderData.elementalSanctum)
				renderData.elementalSanctum[
					CHARACTERS_DATA[character.id].element_id as LoadoutSnapshotElement
				] = sanctum;
			const artifactId = String(i);
			if (artifact) renderData.artifactsOwned[artifactId] = artifact;
			const [first, second, third, legendary] = monsterlings.map(
				(monster, j) => {
					if (!monster) return null;
					const key = `${i}-${j}`;
					const { level, ...owned } = monster;
					renderData.monsterlingsOwned[key] = owned;
					renderData.monsterlingLinkChainLevels[owned.monsterling_id] = level;
					return key;
				},
			);
			return {
				characterId: character.id,
				monsterlingIds: [first, second, third],
				legendaryMonsterlingId: legendary,
				artifactInstanceId: artifact ? artifactId : null,
				equipment_ids: equipment,
				stat_values: stats?.values,
				pinned_stat_ids: stats?.pinned,
			};
		},
	) as LoadoutOwned["characters"];
	return { loadout: { id, name: build.title, characters }, renderData };
}
