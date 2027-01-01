import type { LoadoutRenderData } from "@/components/loadouts/components/loadout-render-data";
import type { LoadoutOwned } from "@/stores/loadouts-slice";

export type SnapshotBuild = {
	loadout: LoadoutOwned;
	characters_owned: LoadoutRenderData["charactersOwned"];
	monsterlings_owned: LoadoutRenderData["monsterlingsOwned"];
	monsterling_link_chain_levels: LoadoutRenderData["monsterlingLinkChainLevels"];
	artifacts_owned: LoadoutRenderData["artifactsOwned"];
};

// The picker reads these references. Only clone them when committing a snapshot.
export const selectSnapshotBuild = (
	loadout: LoadoutOwned,
	inventory: LoadoutRenderData,
): SnapshotBuild => {
	const build: SnapshotBuild = {
		loadout,
		characters_owned: {},
		monsterlings_owned: {},
		monsterling_link_chain_levels: {},
		artifacts_owned: {},
	};
	for (const slot of loadout.characters) {
		const { characterId, artifactInstanceId } = slot;
		if (characterId !== null && inventory.charactersOwned[characterId]) {
			build.characters_owned[characterId] =
				inventory.charactersOwned[characterId];
		}
		if (artifactInstanceId && inventory.artifactsOwned[artifactInstanceId]) {
			build.artifacts_owned[artifactInstanceId] =
				inventory.artifactsOwned[artifactInstanceId];
		}
		for (const id of [...slot.monsterlingIds, slot.legendaryMonsterlingId]) {
			if (!id || !inventory.monsterlingsOwned[id]) continue;
			const { usedBy: _usedBy, ...monsterling } =
				inventory.monsterlingsOwned[id];
			build.monsterlings_owned[id] = monsterling;
			const species = monsterling.monsterling_id;
			const level = inventory.monsterlingLinkChainLevels[species];
			if (level) build.monsterling_link_chain_levels[species] = level;
		}
	}
	return build;
};

export const replacementProblem = (
	loadout: LoadoutOwned,
	inventory: LoadoutRenderData,
) => {
	for (const slot of loadout.characters) {
		if (
			slot.characterId === null ||
			!inventory.charactersOwned[slot.characterId]
		)
			return "Missing character";
		if (
			slot.artifactInstanceId &&
			!inventory.artifactsOwned[slot.artifactInstanceId]
		)
			return "Missing artifact";
		if (
			[...slot.monsterlingIds, slot.legendaryMonsterlingId].some(
				(id) => id && !inventory.monsterlingsOwned[id],
			)
		)
			return "Missing Monsterling";
	}
	return null;
};
