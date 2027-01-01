import { isArtifactVisible } from "@/components/artifacts/utils/artifact-utils";
import { getVisibleCostumes } from "@/components/characters/utils/character-costume";
import { CHARACTER_SKILLS } from "@/components/characters/utils/character-domain-values";
import {
	characterDisplayName,
	getAwakeningBonus,
} from "@/components/characters/utils/character-utils";
import { getLoadoutStatLabel } from "@/components/loadouts/components/loadout-stat-utils";
import { getLoadoutCharacter } from "@/components/loadouts/utils/search-saved-loadouts";
import { getMonsterlingLinkChainLevel } from "@/components/monsterlings/components/monsterling-link-chain-utils";
import { ARTIFACTS_DATA } from "@/data/artifacts/ARTIFACTS_DATA";
import {
	EQUIPMENT_DATA,
	EQUIPMENT_PART_TYPES,
} from "@/data/equipment/EQUIPMENT_DATA";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { STAT_DATA } from "@/data/stats/STAT_DATA";
import {
	LOADOUT_STAT_KEYS,
	type LoadoutCharacterSlot,
	normalizePinnedStats,
} from "@/stores/loadouts-slice";
import type { SnapshotBuild } from "./snapshot-build";

const numberFormat = new Intl.NumberFormat("en-US", {
	maximumFractionDigits: 20,
});

const artifactLabel = (build: SnapshotBuild, id: string | null) => {
	if (!id) return "None";
	const item = build.artifacts_owned[id];
	if (!item) return "Unavailable";
	const artifact = ARTIFACTS_DATA[item.artifact_id];
	const name =
		artifact && isArtifactVisible(artifact)
			? artifact.name
			: "Unknown artifact";
	return `${name} · Fusion ${item.fusion_level}`;
};

const monsterlingLabel = (build: SnapshotBuild, id?: string | null) => {
	if (!id) return "None";
	const owned = build.monsterlings_owned[id];
	if (!owned) return "Unavailable";
	const species = MONSTERLINGS_DATA[owned.monsterling_id];
	const labels = [species?.name ?? "Unknown Monsterling", `T${owned.tier_id}`];
	const level = getMonsterlingLinkChainLevel(
		owned.monsterling_id,
		build.monsterling_link_chain_levels,
	);
	if (species?.linkChain || level > 1) labels.push(`Link Chain Lv. ${level}`);
	for (const trait of owned.traits ?? []) {
		const stat = trait.stat_id && STAT_DATA[trait.stat_id];
		if (stat) labels.push(`${stat.label} T${trait.tier_id}`);
	}
	return labels.join(" · ");
};

const slotFields = (build: SnapshotBuild, slot: LoadoutCharacterSlot) => {
	const character = getLoadoutCharacter(slot.characterId);
	const owned =
		slot.characterId === null ? null : build.characters_owned[slot.characterId];
	const fields: Record<string, string> = {
		Awakening: owned ? `A${owned.awakening}` : "Unavailable",
		Costume:
			(character &&
				getVisibleCostumes(character).find(
					(costume) => costume.id === owned?.costume_id,
				)?.name) ??
			"Default",
	};
	for (const skill of Object.values(CHARACTER_SKILLS)) {
		const level = owned?.skills?.[skill];
		fields[`${skill[0].toUpperCase()}${skill.slice(1)} skill`] =
			level && owned
				? `Lv. ${level + getAwakeningBonus(owned.awakening)}`
				: "—";
	}
	for (const key of LOADOUT_STAT_KEYS) {
		const value = slot.stat_values?.[key];
		fields[getLoadoutStatLabel(key)] =
			value === undefined ? "—" : numberFormat.format(value);
	}
	fields["Pinned stats"] = normalizePinnedStats(slot.pinned_stat_ids)
		.map(getLoadoutStatLabel)
		.join(", ");
	fields.Artifact = artifactLabel(build, slot.artifactInstanceId);
	EQUIPMENT_PART_TYPES.forEach((part, index) => {
		const id = slot.equipment_ids?.[index];
		fields[part[0].toUpperCase() + part.slice(1)] = id
			? (EQUIPMENT_DATA[id]?.name ?? "Unknown equipment")
			: "None";
	});
	slot.monsterlingIds.forEach((id, index) => {
		fields[`Monsterling ${index + 1}`] = monsterlingLabel(build, id);
	});
	fields["Legendary Monsterling"] = monsterlingLabel(
		build,
		slot.legendaryMonsterlingId,
	);
	return fields;
};

export type SnapshotBuildChange = {
	key: string;
	label: string;
	before: string;
	after: string;
};

export const snapshotBuildChanges = (
	original: SnapshotBuild,
	replacement: SnapshotBuild,
) => {
	const team: SnapshotBuildChange[] = [];
	const changes: SnapshotBuildChange[] = [];
	replacement.loadout.characters.forEach((slot, index) => {
		const previous = original.loadout.characters[index];
		const character = getLoadoutCharacter(slot.characterId);
		const name = character ? characterDisplayName(character) : "Unavailable";
		if (previous.characterId !== slot.characterId) {
			const previousCharacter = getLoadoutCharacter(previous.characterId);
			team.push({
				key: `${index}-character`,
				label: `Slot ${index + 1}`,
				before: previousCharacter
					? characterDisplayName(previousCharacter)
					: "Unavailable",
				after: name,
			});
		}
		const before = slotFields(original, previous);
		const after = slotFields(replacement, slot);
		for (const [field, value] of Object.entries(after)) {
			if (before[field] !== value) {
				changes.push({
					key: `${index}-${field}`,
					label: `${previous.characterId !== slot.characterId ? `Slot ${index + 1}` : name} · ${field}`,
					before: before[field] ?? "—",
					after: value,
				});
			}
		}
	});
	return [...team, ...changes];
};
