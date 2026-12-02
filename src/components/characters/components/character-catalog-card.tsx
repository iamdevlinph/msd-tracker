import { useGoogleAnalytics } from "tanstack-router-ga4";
import CharacterCard from "@/components/characters/components/character-card";
import { CharacterPortraitDialog } from "@/components/characters/components/character-portrait-dialog";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import type { Character } from "@/data/characters/CHARACTERS_DATA";
import { ANALYTICS_EVENTS } from "@/lib/analytics";

type CharacterCatalogCardProps = { character: Character };

export const CharacterCatalogCard = ({
	character,
}: CharacterCatalogCardProps) => {
	const ga = useGoogleAnalytics();
	const displayName = character.variant
		? `${character.name} (${character.variant})`
		: character.name;

	return (
		<Dialog
			onOpenChange={(isOpen) => {
				if (isOpen) {
					ga.event(ANALYTICS_EVENTS.CHARACTER_CATALOG_PORTRAIT_OPEN, {
						character_id: character.id,
					});
				}
			}}
		>
			<div className="relative">
				<CharacterCard {...character} showAwakening={false} />
				<DialogTrigger asChild>
					<button
						type="button"
						aria-label={`View ${displayName} portrait`}
						className="absolute inset-0 z-10 cursor-pointer rounded border border-transparent hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					/>
				</DialogTrigger>
			</div>
			<CharacterPortraitDialog
				character={character}
				displayName={displayName}
			/>
		</Dialog>
	);
};
