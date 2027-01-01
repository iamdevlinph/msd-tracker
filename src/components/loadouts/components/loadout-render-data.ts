import type { ElementalSanctumLevels } from "@/components/loadout-snapshots/utils/elemental-sanctum";
import type { StoreState } from "@/stores/app-store";

export type LoadoutRenderData = Pick<
	StoreState,
	| "charactersOwned"
	| "monsterlingsOwned"
	| "monsterlingLinkChainLevels"
	| "artifactsOwned"
> & {
	elementalSanctum?: ElementalSanctumLevels;
};
