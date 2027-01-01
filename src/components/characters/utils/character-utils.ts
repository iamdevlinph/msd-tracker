import {
	CHARACTER_SORTS,
	type CharacterFilters,
	type CharacterSort,
} from "@/components/characters/store/characters-filter-store";
import type { Character } from "@/data/characters/CHARACTERS_DATA";
import { matchesSearchText } from "@/lib/search";

export const characterDisplayName = (
	character: Pick<Character, "name" | "variant">,
) =>
	character.variant
		? `${character.name} (${character.variant})`
		: character.name;

export const isCharacterVisible = ({
	is_hidden,
}: Pick<Character, "is_hidden">) =>
	import.meta.env.VITE_NODE_ENV === "development" || !is_hidden;

export function getAwakeningBonus(awakeningBoost: number) {
	if (awakeningBoost >= 5) return 4;
	if (awakeningBoost >= 3) return 2;
	return 0;
}

export const isMaxSkill = (level: number) => {
	return level === 12;
};

export const matchesCharacterFilters = (
	character: Pick<
		Character,
		"class_id" | "element_id" | "is_hidden" | "name" | "tier_id"
	>,
	filters: CharacterFilters,
) =>
	isCharacterVisible(character) &&
	(!filters.search || matchesSearchText(character.name, filters.search)) &&
	(!filters.selectedCharacterClass.length ||
		filters.selectedCharacterClass.includes(character.class_id)) &&
	(!filters.selectedElements.length ||
		filters.selectedElements.includes(character.element_id)) &&
	(!filters.selectedTiers.length ||
		filters.selectedTiers.includes(character.tier_id));

export const sortCharacters = (
	characters: readonly Character[],
	sort: CharacterSort = CHARACTER_SORTS.NAME_ASC,
) =>
	[...characters].sort((a, b) => {
		const nameOrder = a.name.localeCompare(b.name) || a.id - b.id;
		if (sort === CHARACTER_SORTS.NAME_ASC) return nameOrder;
		if (sort === CHARACTER_SORTS.NAME_DESC)
			return -a.name.localeCompare(b.name) || a.id - b.id;
		const tierOrder = a.tier_id - b.tier_id;
		if (sort === CHARACTER_SORTS.TIER_ASC) return tierOrder || nameOrder;
		if (sort === CHARACTER_SORTS.TIER_DESC) return -tierOrder || nameOrder;
		return nameOrder;
	});
