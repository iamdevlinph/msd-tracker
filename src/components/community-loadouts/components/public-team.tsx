import { resolveCharacterPortrait } from "@/components/characters/utils/character-costume";
import { characterDisplayName } from "@/components/characters/utils/character-utils";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import { ELEMENTS_DATA } from "@/data/elements/ELEMENTS_DATA";
import { TIERS_DATA } from "@/data/tiers/TIERS_DATA";
import type { PublicBuild } from "../utils/public-build";

export const PublicTeam = ({ build }: { build: PublicBuild }) => (
	<div className="grid grid-cols-3 gap-2">
		{build.team.map(({ character: owned }) => {
			const character = CHARACTERS_DATA[owned.id];
			if (!character) return <span key={owned.id}>Unknown</span>;
			const name = characterDisplayName(character);
			const element = ELEMENTS_DATA[character.element_id];
			return (
				<div
					className="grid min-w-0 justify-items-center gap-1"
					key={character.id}
				>
					<div
						className="relative aspect-square w-full max-w-28 rounded-md bg-cover"
						style={{
							backgroundImage: `url(${TIERS_DATA[character.tier_id].base})`,
						}}
					>
						<img
							className="size-full object-contain object-bottom"
							src={resolveCharacterPortrait(character, owned)}
							alt={name}
							loading="lazy"
						/>
						<img
							src={element.image}
							alt={element.element}
							className="absolute top-1 left-1 size-5 drop-shadow"
						/>
						<span className="absolute right-1 bottom-1 rounded bg-black/80 px-1 text-xs font-medium text-white">
							A{owned.awakening}
						</span>
					</div>
					<span
						className="w-full truncate text-center text-xs font-medium"
						title={name}
					>
						{name}
					</span>
				</div>
			);
		})}
	</div>
);
