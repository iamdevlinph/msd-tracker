import { Trash2Icon } from "lucide-react";
import type { EquippedCharacter } from "@/components/loadouts/utils/equipped-character-usage";
import { PortraitWithName } from "@/components/shared/portrait-with-name";
import { TierPortrait } from "@/components/shared/tier-portrait";
import { Button } from "@/components/ui/button";
import type { MonsterCodexEntry } from "@/data/monsterlings/MONSTERLINGS_DATA";
import type { TierId } from "@/data/tiers/TIERS_DATA";
import { EquippedCharacterBadge } from "./equipped-character-badge";

type LoadoutEditorMonsterlingSelectorProps = {
	info: MonsterCodexEntry | null;
	tier: TierId | null;
	id: string | null;
	equippedCharacters?: EquippedCharacter[];
	monsterIndex: number | "legendary";
	onOpen: () => void;
	onClear: () => void;
};

export const LoadoutEditorMonsterlingSelector = ({
	info,
	tier,
	id,
	equippedCharacters,
	monsterIndex,
	onOpen,
	onClear,
}: LoadoutEditorMonsterlingSelectorProps) => {
	const legendary = monsterIndex === "legendary";
	return (
		<div className="relative aspect-square min-w-0">
			<button
				type="button"
				aria-label={
					info
						? info.name
						: legendary
							? "Legendary"
							: monsterIndex === 0
								? "Link Chain"
								: `Monsterling ${Number(monsterIndex) + 1}`
				}
				onClick={onOpen}
				className="grid size-full place-items-center overflow-hidden rounded-md border border-dashed p-1 text-center text-[10px] text-muted-foreground hover:bg-accent"
			>
				{info && tier ? (
					<PortraitWithName
						name={info.name}
						className="size-28 overflow-hidden rounded-sm"
					>
						<EquippedCharacterBadge
							characters={equippedCharacters}
							className="right-auto left-1"
						/>
						<TierPortrait
							tier={tier}
							portraitImg={info.image}
							portraitSize={112}
							name={info.name}
							portraitClassName="size-full object-contain"
						/>
					</PortraitWithName>
				) : legendary ? (
					"Legendary"
				) : monsterIndex === 0 ? (
					"Link Chain"
				) : (
					`Monsterling ${Number(monsterIndex) + 1}`
				)}
			</button>
			{id && (
				<Button
					type="button"
					size="icon-sm"
					variant="destructive"
					className="absolute -right-1 -top-1 size-6"
					aria-label="Clear monsterling"
					onClick={onClear}
				>
					<Trash2Icon />
				</Button>
			)}
		</div>
	);
};
