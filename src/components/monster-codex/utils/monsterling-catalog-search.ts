import { z } from "zod";
import { getMonsterlingRegion } from "@/components/monster-codex/utils/codex-browsing";
import type {
	MonsterCodexData,
	MonsterCodexEntry,
} from "@/data/monsterlings/MONSTERLINGS_DATA";

export const monsterlingCatalogSearch = z
	.object({
		id: z.int().positive().optional(),
		region: z.string().optional(),
	})
	.catch({ id: undefined, region: undefined });

export const getMonsterlingCatalogSearch = (
	monsterling: MonsterCodexEntry,
) => ({
	id: monsterling.display_id ?? monsterling.id,
	region: getMonsterlingRegion(monsterling.region_id).slug,
});

export const resolveMonsterlingId = (
	{ id, region }: z.infer<typeof monsterlingCatalogSearch>,
	monsterlings: MonsterCodexData,
) => {
	if (id === undefined) return null;
	if (region === undefined) return monsterlings[id]?.id ?? null;

	return (
		Object.values(monsterlings).find(
			(monsterling) =>
				(monsterling.display_id ?? monsterling.id) === id &&
				getMonsterlingRegion(monsterling.region_id).slug === region,
		)?.id ?? null
	);
};
