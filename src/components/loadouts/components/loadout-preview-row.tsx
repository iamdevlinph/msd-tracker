import { resolveCharacterPortrait } from "@/components/characters/utils/character-costume";
import { isCharacterVisible } from "@/components/characters/utils/character-utils";
import {
	MONSTERLING_CARD_WIDTH,
	MONSTERLING_COMPACT_CARD_WIDTH,
} from "@/components/monsterlings/components/monsterling-constants";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import { EQUIPMENT_PART_TYPES } from "@/data/equipment/EQUIPMENT_DATA";
import { cn } from "@/lib/utils";
import type { StoreState } from "@/stores/app-store";
import type { LoadoutCharacterSlot } from "@/stores/loadouts-slice";
import { deriveActiveEquipmentSets } from "../utils/equipment-set-effects";
import { LoadoutPreviewArtifact } from "./loadout-preview-artifact-slot";
import { LoadoutPreviewCharacter } from "./loadout-preview-character-slot";
import {
	LOADOUT_PREVIEW_CHARACTER_SLOT_HIDDEN_STATS_WIDTH,
	LOADOUT_PREVIEW_CHARACTER_SLOT_WIDTH,
	LOADOUT_PREVIEW_PORTRAIT_SIZE,
} from "./loadout-preview-constants";
import { LoadoutPreviewEquipment } from "./loadout-preview-equipment-slot";
import { LoadoutPreviewMonsterling } from "./loadout-preview-monsterling-slot";
import { LoadoutPreviewPlaceholder } from "./loadout-preview-placeholder-slot";
import { MONSTERLING_SLOT_INDEXES } from "./loadout-slot-constants";

type LoadoutPreviewRowProps = {
	slot: LoadoutCharacterSlot;
	characterOwned?: StoreState["charactersOwned"][number];
	monsterlingsOwned: StoreState["monsterlingsOwned"];
	artifactsOwned: StoreState["artifactsOwned"];
	monsterlingLinkChainLevels: StoreState["monsterlingLinkChainLevels"];
	monsterlingStatsDisplay: "icons" | "full";
	hideEquipment: boolean;
	hideStatValues: boolean;
	onEditCharacter?: (id: number) => void;
	onEditMonsterling?: (id: string) => void;
	onEditArtifact?: (id: string) => void;
	showEquipmentSetNames: boolean;
};

export const LoadoutPreviewRow = ({
	slot,
	characterOwned,
	monsterlingsOwned,
	artifactsOwned,
	monsterlingLinkChainLevels,
	monsterlingStatsDisplay,
	hideEquipment,
	hideStatValues,
	onEditCharacter,
	onEditMonsterling,
	onEditArtifact,
	showEquipmentSetNames,
}: LoadoutPreviewRowProps) => {
	const catalogCharacter =
		slot.characterId === null ? null : CHARACTERS_DATA[slot.characterId];
	const character =
		catalogCharacter && isCharacterVisible(catalogCharacter)
			? catalogCharacter
			: null;
	const monsterlingCardWidth =
		monsterlingStatsDisplay === "icons"
			? MONSTERLING_COMPACT_CARD_WIDTH
			: MONSTERLING_CARD_WIDTH;
	const characterSlotWidth = hideStatValues
		? LOADOUT_PREVIEW_CHARACTER_SLOT_HIDDEN_STATS_WIDTH
		: LOADOUT_PREVIEW_CHARACTER_SLOT_WIDTH;
	const gridTemplateColumns = hideEquipment
		? `${characterSlotWidth}px ${LOADOUT_PREVIEW_PORTRAIT_SIZE}px repeat(4, ${monsterlingCardWidth}px)`
		: `${characterSlotWidth}px repeat(4, ${monsterlingCardWidth}px)`;
	const equipmentIds = slot.equipment_ids ?? [null, null, null, null];
	const activeEquipmentSets = deriveActiveEquipmentSets(equipmentIds);

	return (
		<section
			className="grid items-center gap-3 border-b border-border/70 pb-4 last:border-0 last:pb-0 @max-5xl/preview:grid-cols-1! @max-5xl/preview:justify-items-center"
			style={{ gridTemplateColumns }}
		>
			<div
				className="contents items-center gap-3 @max-5xl/preview:grid @max-[26rem]/preview:grid-cols-[178px_120px]! @max-[20.5rem]/preview:[zoom:0.9]"
				style={{
					gridTemplateColumns: `${characterSlotWidth}px ${LOADOUT_PREVIEW_PORTRAIT_SIZE}px`,
				}}
			>
				{character && characterOwned ? (
					<LoadoutPreviewCharacter
						character={
							character && {
								...character,
								portraitImage: resolveCharacterPortrait(
									character,
									characterOwned,
								),
							}
						}
						owned={characterOwned}
						statValues={slot.stat_values ?? {}}
						pinnedStatIds={slot.pinned_stat_ids ?? []}
						hideStatValues={hideStatValues}
						onEdit={onEditCharacter}
					/>
				) : (
					<LoadoutPreviewPlaceholder label="Character unavailable" />
				)}
				<div
					className={cn(
						"flex justify-end",
						!hideEquipment &&
							"col-start-1 row-start-2 @max-5xl/preview:col-auto @max-5xl/preview:row-auto",
					)}
				>
					<LoadoutPreviewArtifact
						id={slot.artifactInstanceId}
						owned={artifactsOwned}
						onEdit={onEditArtifact}
					/>
				</div>
			</div>
			<div
				className={cn(
					"contents gap-3 @max-5xl/preview:grid @max-[22rem]/preview:[zoom:0.9] @max-[20rem]/preview:[zoom:0.84]",
					monsterlingStatsDisplay === "icons"
						? "@max-[44rem]/preview:grid-cols-2!"
						: "@max-[44rem]/preview:grid-cols-1!",
				)}
				style={{
					gridTemplateColumns: `repeat(${monsterlingStatsDisplay === "icons" ? 4 : 2}, ${monsterlingCardWidth}px)`,
				}}
			>
				{MONSTERLING_SLOT_INDEXES.map((index) => (
					<LoadoutPreviewMonsterling
						key={index}
						id={slot.monsterlingIds[index]}
						owned={monsterlingsOwned}
						levels={monsterlingLinkChainLevels}
						label={
							index === 0
								? "Link Chain unavailable"
								: `Monsterling ${index + 1} unavailable`
						}
						statsDisplay={monsterlingStatsDisplay}
						onEdit={onEditMonsterling}
					/>
				))}
				<div>
					<LoadoutPreviewMonsterling
						id={slot.legendaryMonsterlingId ?? null}
						owned={monsterlingsOwned}
						levels={monsterlingLinkChainLevels}
						label="Legendary unavailable"
						statsDisplay={monsterlingStatsDisplay}
						onEdit={onEditMonsterling}
					/>
				</div>
			</div>
			{!hideEquipment && (
				<div className="contents gap-3 @max-5xl/preview:grid @max-5xl/preview:grid-cols-4 @max-[34rem]/preview:grid-cols-2 @max-5xl/preview:[&>div]:w-[120px]">
					{equipmentIds.map((equipmentId, index) => (
						<div key={EQUIPMENT_PART_TYPES[index]}>
							<LoadoutPreviewEquipment
								id={equipmentId}
								activeSets={activeEquipmentSets}
								showSetName={showEquipmentSetNames}
							/>
						</div>
					))}
				</div>
			)}
		</section>
	);
};
