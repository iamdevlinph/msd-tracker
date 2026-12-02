import { useState } from "react";
import { getVisibleCostumes } from "@/components/characters/utils/character-costume";
import {
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import type { Character } from "@/data/characters/CHARACTERS_DATA";

type CharacterPortraitDialogProps = {
	character: Character;
	displayName: string;
};

export const CharacterPortraitDialog = (
	props: CharacterPortraitDialogProps,
) => (
	<DialogContent
		aria-describedby={undefined}
		className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl"
	>
		<CharacterPortraitPreview {...props} />
	</DialogContent>
);

const CharacterPortraitPreview = ({
	character,
	displayName,
}: CharacterPortraitDialogProps) => {
	const [costumeId, setCostumeId] = useState<number | null>(null);
	const costumes = getVisibleCostumes(character);
	const costume = costumes.find(({ id }) => id === costumeId);
	const portrait = costume
		? (costume.fullImage ?? costume.portraitImage)
		: character.fullImage;
	const portraitName = costume
		? `${displayName} — ${costume.name}`
		: displayName;

	return (
		<>
			<DialogHeader className="pr-8">
				<DialogTitle>{displayName}</DialogTitle>
			</DialogHeader>
			<figure className="grid justify-items-center gap-2 rounded-md bg-muted/30">
				<img
					src={portrait}
					alt={`${portraitName} portrait`}
					className="max-h-[60dvh] max-w-full object-contain"
				/>
				{costume && !costume.fullImage && (
					<figcaption className="pb-2 text-sm text-muted-foreground">
						Full artwork unavailable.
					</figcaption>
				)}
			</figure>
			{costumes.length > 0 && (
				<fieldset className="grid gap-2">
					<legend className="text-sm font-medium">Costume</legend>
					<div className="flex flex-wrap gap-2">
						{[
							{
								id: null,
								name: "Default",
								portraitImage: character.portraitImage,
							},
							...costumes,
						].map((option) => (
							<button
								key={option.id ?? "default"}
								type="button"
								aria-label={option.name}
								aria-pressed={costumeId === option.id}
								onClick={() => setCostumeId(option.id)}
								className="rounded-md border p-1 aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								<img
									src={option.portraitImage}
									alt=""
									className="size-16 object-contain"
								/>
							</button>
						))}
					</div>
				</fieldset>
			)}
		</>
	);
};
