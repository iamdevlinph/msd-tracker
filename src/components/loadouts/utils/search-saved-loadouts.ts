import {
	characterDisplayName,
	isCharacterVisible,
} from "@/components/characters/utils/character-utils";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import { matchesSearchText } from "@/lib/search";
import type { LoadoutOwned } from "@/stores/loadouts-slice";

export const getLoadoutCharacter = (id: number | null) => {
	const character = id === null ? null : CHARACTERS_DATA[id];
	return character && isCharacterVisible(character) ? character : null;
};

export const matchesLoadoutSearch = (loadout: LoadoutOwned, search: string) =>
	!search ||
	matchesSearchText(loadout.name, search) ||
	loadout.characters.some(({ characterId }) => {
		const character = getLoadoutCharacter(characterId);
		return (
			character && matchesSearchText(characterDisplayName(character), search)
		);
	});

export const searchSavedLoadouts = (
	loadouts: Record<string, LoadoutOwned>,
	search: string,
) =>
	Object.values(loadouts)
		.filter((loadout) => matchesLoadoutSearch(loadout, search))
		.sort((a, b) => a.name.localeCompare(b.name));
