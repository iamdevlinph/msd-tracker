import {
	type ElementalSanctumLevels,
	isElementalSanctumLevel,
} from "@/components/loadout-snapshots/utils/elemental-sanctum";
import { LOADOUT_SNAPSHOT_ELEMENT_OPTIONS } from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { getLoadoutCharacter } from "@/components/loadouts/utils/search-saved-loadouts";
import type { Character } from "@/data/characters/CHARACTERS_DATA";
import { ELEMENTS_DATA, type ElementId } from "@/data/elements/ELEMENTS_DATA";
import { useAppStore } from "@/stores/app-store";
import type { LoadoutOwned } from "@/stores/loadouts-slice";
import type { LoadoutRenderData } from "./loadout-render-data";

const levelForElement = (
	levels: ElementalSanctumLevels | undefined,
	elementId: ElementId,
) => {
	const element = LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.find(
		({ value }) => value === elementId,
	);
	const level = element && levels?.[element.value];
	return isElementalSanctumLevel(level) ? level : undefined;
};

export const LoadoutEditorSanctumLevel = ({
	character,
}: {
	character: Character;
}) => {
	const level = useAppStore((state) =>
		levelForElement(
			state.accountProgression.elemental_sanctum,
			character.element_id,
		),
	);
	if (level === undefined) return null;
	const element = ELEMENTS_DATA[character.element_id];
	return (
		<span className="ml-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground sm:gap-1.5 sm:text-sm">
			<img src={element.image} alt="" className="size-4 sm:size-5" />
			<span>
				<span className="max-sm:sr-only">{element.element}</span> Sanctum
			</span>{" "}
			<span className="font-bold text-foreground">Lv. {level}</span>
		</span>
	);
};

type LoadoutSanctumLevelsProps = {
	loadout: LoadoutOwned;
	charactersOwned: LoadoutRenderData["charactersOwned"];
	levels?: ElementalSanctumLevels;
};

export const LoadoutSanctumLevels = ({
	loadout,
	charactersOwned,
	levels,
}: LoadoutSanctumLevelsProps) => {
	const teamLevels = new Map<ElementId, number>();
	for (const { characterId } of loadout.characters) {
		if (characterId === null || !charactersOwned[characterId]) continue;
		const character = getLoadoutCharacter(characterId);
		if (!character) continue;
		const level = levelForElement(levels, character.element_id);
		if (level !== undefined) teamLevels.set(character.element_id, level);
	}
	if (!teamLevels.size) return null;
	return (
		<div className="mr-auto flex flex-wrap items-center gap-4 font-medium">
			Elemental Sanctum
			<ul className="flex flex-wrap gap-x-5 gap-y-2 text-foreground">
				{Array.from(teamLevels, ([id, level]) => (
					<li key={id} className="flex items-center gap-1.5 whitespace-nowrap">
						<img src={ELEMENTS_DATA[id].image} alt="" className="size-5" />
						{ELEMENTS_DATA[id].element}{" "}
						<span className="font-bold">Lv. {level}</span>
					</li>
				))}
			</ul>
		</div>
	);
};
