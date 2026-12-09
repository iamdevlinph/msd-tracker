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
				className="grid size-full grid-cols-1 place-items-center overflow-hidden rounded-md border border-dashed p-1 text-center text-[10px] text-muted-foreground hover:bg-accent"
			>
				{info && tier ? (
					<PortraitWithName
						name={info.name}
						className="aspect-square w-full max-w-28 overflow-hidden rounded-sm"
					>
						<EquippedCharacterBadge characters={equippedCharacters} />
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
				<div className="pointer-events-none absolute inset-0 grid grid-cols-1 place-items-center border border-transparent p-1">
					<div className="relative aspect-square w-full max-w-28">
						<Button
							type="button"
							size="icon-sm"
							variant="destructive"
							className="pointer-events-auto absolute top-1 left-1 z-30 size-6"
							aria-label="Clear monsterling"
							onClick={onClear}
						>
							<Trash2Icon />
						</Button>
					</div>
				</div>
			)}
		</div>
	);
};
