import type { ReactNode, Ref } from "react";
import { LoadoutPreviewRow } from "@/components/loadouts/components/loadout-preview-row";
import { SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import type { LoadoutOwned } from "@/stores/loadouts-slice";
import {
	LOADOUT_PREVIEW_COMPACT_HIDDEN_EQUIPMENT_WIDTH,
	LOADOUT_PREVIEW_COMPACT_WIDTH,
	LOADOUT_PREVIEW_DETAILED_HIDDEN_EQUIPMENT_WIDTH,
	LOADOUT_PREVIEW_DETAILED_WIDTH,
	LOADOUT_PREVIEW_HIDDEN_STATS_WIDTH_REDUCTION,
} from "./loadout-preview-constants";
import type { LoadoutRenderData } from "./loadout-render-data";
import { LoadoutSanctumLevels } from "./loadout-sanctum-levels";

const SLOTS = [0, 1, 2] as const;

type LoadoutPreviewSurfaceProps = {
	ref?: Ref<HTMLDivElement>;
	loadout: LoadoutOwned;
	monsterlingStatsDisplay?: "icons" | "full";
	compactMonsterlings?: boolean;
	hideEquipment: boolean;
	hideStatValues: boolean;
	className?: string;
	onEditCharacter?: (id: number) => void;
	onEditMonsterling?: (id: string) => void;
	onEditArtifact?: (id: string) => void;
	renderData?: LoadoutRenderData;
	metadata?: ReactNode;
	typeLabel?: string;
};

export const LoadoutPreviewSurface = ({
	ref,
	loadout,
	monsterlingStatsDisplay,
	compactMonsterlings,
	hideEquipment,
	hideStatValues,
	className,
	onEditCharacter,
	onEditMonsterling,
	onEditArtifact,
	renderData,
	metadata,
	typeLabel = "Team Loadout",
}: LoadoutPreviewSurfaceProps) => {
	const statsDisplay =
		monsterlingStatsDisplay ??
		(compactMonsterlings === false ? "full" : "icons");
	const liveCharactersOwned = useAppStore((state) => state.charactersOwned);
	const liveMonsterlingsOwned = useAppStore((state) => state.monsterlingsOwned);
	const liveArtifactsOwned = useAppStore((state) => state.artifactsOwned);
	const showEquipmentSetNames = useAppStore(
		(state) => state.showEquipmentSetNames,
	);
	const liveMonsterlingLinkChainLevels = useAppStore(
		(state) => state.monsterlingLinkChainLevels,
	);
	const sanctumLevels = useAppStore((state) =>
		renderData
			? renderData.elementalSanctum
			: state.accountProgression.elemental_sanctum,
	);
	const charactersOwned = renderData?.charactersOwned ?? liveCharactersOwned;
	const monsterlingsOwned =
		renderData?.monsterlingsOwned ?? liveMonsterlingsOwned;
	const artifactsOwned = renderData?.artifactsOwned ?? liveArtifactsOwned;
	const monsterlingLinkChainLevels =
		renderData?.monsterlingLinkChainLevels ?? liveMonsterlingLinkChainLevels;
	const width =
		(statsDisplay === "icons"
			? hideEquipment
				? LOADOUT_PREVIEW_COMPACT_HIDDEN_EQUIPMENT_WIDTH
				: LOADOUT_PREVIEW_COMPACT_WIDTH
			: hideEquipment
				? LOADOUT_PREVIEW_DETAILED_HIDDEN_EQUIPMENT_WIDTH
				: LOADOUT_PREVIEW_DETAILED_WIDTH) -
		(hideStatValues ? LOADOUT_PREVIEW_HIDDEN_STATS_WIDTH_REDUCTION : 0);

	return (
		<div
			ref={ref}
			data-testid="loadout-share-surface"
			className={cn(
				"grid gap-4 bg-background p-3 text-foreground @max-5xl/preview:mx-auto @max-5xl/preview:w-full! @max-5xl/preview:max-w-3xl @max-5xl/preview:grid-cols-1 @max-5xl/preview:px-2",
				className,
			)}
			style={{ width }}
		>
			<header className="flex items-baseline justify-between gap-4 border-b border-primary/60 px-1 pb-3 @max-lg/preview:flex-col-reverse @max-lg/preview:items-stretch @max-lg/preview:gap-1">
				<div className="min-w-0 flex-1">
					<h2
						className="min-w-0 flex-1 truncate text-2xl font-bold @max-lg/preview:text-xl @max-lg/preview:whitespace-normal @max-lg/preview:wrap-anywhere"
						title={loadout.name}
					>
						{loadout.name}
					</h2>
					{metadata}
				</div>
				<span className="shrink-0 text-sm text-muted-foreground">
					{typeLabel}
				</span>
			</header>
			{SLOTS.map((index) => (
				<LoadoutPreviewRow
					key={`${loadout.id}-character-${index + 1}`}
					slot={loadout.characters[index]}
					characterOwned={
						loadout.characters[index].characterId === null
							? undefined
							: charactersOwned[loadout.characters[index].characterId]
					}
					monsterlingsOwned={monsterlingsOwned}
					artifactsOwned={artifactsOwned}
					monsterlingLinkChainLevels={monsterlingLinkChainLevels}
					monsterlingStatsDisplay={statsDisplay}
					hideEquipment={hideEquipment}
					hideStatValues={hideStatValues}
					onEditCharacter={onEditCharacter}
					onEditMonsterling={onEditMonsterling}
					onEditArtifact={onEditArtifact}
					showEquipmentSetNames={showEquipmentSetNames}
				/>
			))}
			<footer className="flex flex-wrap items-center justify-end gap-4 px-1 pb-1 pt-2 text-sm text-muted-foreground">
				<LoadoutSanctumLevels
					loadout={loadout}
					charactersOwned={charactersOwned}
					levels={sanctumLevels}
				/>
				<a href={SITE_URL} target="_blank" rel="noreferrer">
					{SITE_URL}
				</a>
			</footer>
		</div>
	);
};
