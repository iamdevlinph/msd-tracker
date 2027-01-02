import { type ReactNode, useEffect, useRef, useState } from "react";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import { LoadoutActions } from "@/components/loadouts/components/loadout-actions";
import { useLoadoutImageActions } from "@/components/loadouts/components/loadout-image-actions";
import { LoadoutPreviewSurface } from "@/components/loadouts/components/loadout-preview-surface";
import { LOADOUT_ACTION_SOURCES } from "@/components/loadouts/loadout-constants";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import type { LoadoutOwned } from "@/stores/loadouts-slice";
import type { LoadoutRenderData } from "./loadout-render-data";

type LoadoutPreviewDialogProps = {
	loadout: LoadoutOwned | null;
	onOpenChange: (open: boolean) => void;
	onEdit?: () => void;
	onEditCharacter?: (id: number) => void;
	onEditMonsterling?: (id: string) => void;
	onEditArtifact?: (id: string) => void;
	onDuplicate?: () => void;
	onDelete?: () => void;
	onNotes?: () => void;
	onCreateSnapshot?: () => void;
	renderData?: LoadoutRenderData;
	headerTitle?: ReactNode;
	headerDescription?: ReactNode;
	canShowEquipment?: boolean;
	canShowStatValues?: boolean;
	metadata?: ReactNode;
	metadataWithNotes?: ReactNode;
	headerSupplement?: ReactNode;
	headerActions?: ReactNode;
	sharingActions?: ReactNode;
	showMetadataInHeader?: boolean;
	typeLabel?: string;
	target?: "loadout" | "snapshot";
};

export const LoadoutPreviewDialog = ({
	loadout,
	onOpenChange,
	onEdit,
	onEditCharacter,
	onEditMonsterling,
	onEditArtifact,
	onDuplicate,
	onDelete,
	onNotes,
	onCreateSnapshot,
	renderData,
	headerTitle,
	headerDescription,
	canShowEquipment = true,
	canShowStatValues = true,
	metadata,
	metadataWithNotes,
	headerSupplement,
	headerActions,
	sharingActions,
	showMetadataInHeader = true,
	typeLabel = "Team Loadout",
	target = "loadout",
}: LoadoutPreviewDialogProps) => {
	const surfaceRef = useRef<HTMLDivElement>(null);
	const [compactMonsterlings, setCompactMonsterlings] = useState(true);
	const [preferHiddenEquipment, setHideEquipment] = useState(true);
	const [preferHiddenStats, setHideStatValues] = useState(true);
	const hideEquipment = !canShowEquipment || preferHiddenEquipment;
	const hideStatValues = !canShowStatValues || preferHiddenStats;
	const [showNotes, setShowNotes] = useState(false);
	const ga = useGoogleAnalytics();
	const imageActions = useLoadoutImageActions(
		LOADOUT_ACTION_SOURCES.PREVIEW,
		target,
	);
	useEffect(() => {
		if (!loadout?.id) return;
		const preferences = useAppStore.getState().loadoutPreviewPreferences;
		setCompactMonsterlings(preferences.compactMonsterlings);
		setHideEquipment(preferences.hideEquipment);
		setHideStatValues(preferences.hideStatValues);
	}, [loadout?.id]);

	return (
		<Dialog
			open={!!loadout}
			onOpenChange={(open) => {
				if (!open) {
					if (target === "loadout")
						ga.event(ANALYTICS_EVENTS.LOADOUT_PREVIEW_CLOSE);
					setCompactMonsterlings(
						useAppStore.getState().loadoutPreviewPreferences
							.compactMonsterlings,
					);
					setHideEquipment(
						useAppStore.getState().loadoutPreviewPreferences.hideEquipment,
					);
					setHideStatValues(
						useAppStore.getState().loadoutPreviewPreferences.hideStatValues,
					);
					setShowNotes(false);
				}
				onOpenChange(open);
			}}
		>
			<DialogContent
				className={cn(
					"grid grid-cols-1 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-none gap-0 overflow-hidden p-0",
					"max-lg:block max-lg:h-dvh max-lg:max-h-dvh max-lg:w-full max-lg:max-w-none! max-lg:rounded-none max-lg:border-0 max-lg:[&>[data-slot=dialog-close]]:z-40 max-lg:[&>[data-slot=dialog-close]]:-m-3 max-lg:[&>[data-slot=dialog-close]]:p-3",
					headerSupplement
						? "grid-rows-[auto_auto_auto_minmax(0,1fr)]"
						: "grid-rows-[auto_auto_minmax(0,1fr)]",
					compactMonsterlings
						? "sm:max-w-max"
						: hideEquipment
							? hideStatValues
								? "sm:max-w-[calc(100%-2rem)] 2xl:max-w-[1682px]"
								: "sm:max-w-[calc(100%-2rem)] 2xl:max-w-[1772px]"
							: hideStatValues
								? "sm:max-w-[calc(100%-2rem)] 2xl:max-w-[1550px]"
								: "sm:max-w-[calc(100%-2rem)] 2xl:max-w-[1640px]",
				)}
			>
				<div className="contents max-lg:block max-lg:h-full max-lg:overflow-y-auto max-lg:overscroll-contain">
					<DialogHeader className="min-w-0 border-b p-4 pr-14 wrap-anywhere [contain:inline-size] max-lg:contents max-lg:text-left">
						<div className="max-lg:sticky max-lg:top-0 max-lg:z-30 max-lg:border-b max-lg:bg-background max-lg:py-3.5 max-lg:pr-12 max-lg:pl-3">
							<div className="@container/sharing flex min-w-0 items-center justify-between gap-2">
								<DialogTitle className="min-w-0 max-lg:line-clamp-2 max-lg:text-base">
									{headerTitle ?? loadout?.name ?? "Loadout preview"}
								</DialogTitle>
								{headerActions}
							</div>
							{showMetadataInHeader && metadata}
						</div>
						<DialogDescription className="max-lg:border-b max-lg:px-3 max-lg:py-2 max-lg:text-xs">
							{headerDescription ??
								"Share-ready character, Monsterling, artifact, and equipment overview."}
						</DialogDescription>
					</DialogHeader>
					{headerSupplement}
					<div className="flex flex-wrap items-center justify-between gap-3 border-b p-3 max-lg:gap-2 max-lg:py-2">
						<div className="flex flex-wrap items-center gap-3 max-lg:gap-x-3 max-lg:gap-y-0 max-lg:[&>label]:min-h-9 max-lg:[&>label]:text-xs">
							<Label
								htmlFor="hide-equipment"
								className="cursor-pointer"
								title={
									canShowEquipment ? undefined : "Equipment was not shared"
								}
							>
								<Checkbox
									id="hide-equipment"
									aria-label="Hide equipment"
									checked={hideEquipment}
									disabled={!canShowEquipment}
									onCheckedChange={(checked) => {
										const shouldHideEquipment = checked === true;
										ga.event(
											ANALYTICS_EVENTS.LOADOUT_PREVIEW_EQUIPMENT_TOGGLE,
											{
												hide_equipment: shouldHideEquipment,
												control_location: "preview",
											},
										);
										setHideEquipment(shouldHideEquipment);
									}}
								/>
								Hide equipment
							</Label>
							<Label
								htmlFor="hide-stat-values"
								className="cursor-pointer"
								title={
									canShowStatValues ? undefined : "Stat values were not shared"
								}
							>
								<Checkbox
									id="hide-stat-values"
									aria-label="Hide stat values"
									checked={hideStatValues}
									disabled={!canShowStatValues}
									onCheckedChange={(checked) => {
										const shouldHideStatValues = checked === true;
										ga.event(
											ANALYTICS_EVENTS.LOADOUT_PREVIEW_STAT_VALUES_TOGGLE,
											{
												hide_stat_values: shouldHideStatValues,
												control_location: "preview",
											},
										);
										setHideStatValues(shouldHideStatValues);
									}}
								/>
								Hide stat values
							</Label>
							<Label htmlFor="compact-monsterlings" className="cursor-pointer">
								<Checkbox
									id="compact-monsterlings"
									aria-label="Compact monsterlings"
									checked={compactMonsterlings}
									onCheckedChange={(checked) => {
										const isCompact = checked === true;
										ga.event(ANALYTICS_EVENTS.LOADOUT_PREVIEW_COMPACT_TOGGLE, {
											compact_monsterlings: isCompact,
											control_location: "preview",
										});
										setCompactMonsterlings(isCompact);
									}}
								/>
								Compact monsterlings
							</Label>
							{metadataWithNotes && (
								<Label htmlFor="show-notes" className="cursor-pointer">
									<Checkbox
										id="show-notes"
										aria-label="Show notes"
										checked={showNotes}
										onCheckedChange={(checked) =>
											setShowNotes(checked === true)
										}
									/>
									Show notes
								</Label>
							)}
						</div>
						<div className="flex min-w-0 flex-wrap items-center gap-2">
							{loadout && (
								<LoadoutActions
									loadoutName={loadout.name}
									onEdit={onEdit}
									onDuplicate={onDuplicate}
									onCopy={() =>
										void imageActions.copy(
											loadout.name,
											surfaceRef.current,
											compactMonsterlings,
											hideEquipment,
										)
									}
									onDelete={onDelete}
									onNotes={onNotes}
									hasNotes={
										target === "loadout" && Boolean(loadout.notes?.trim())
									}
									onCreateSnapshot={onCreateSnapshot}
									activeImageAction={imageActions.activeAction}
									itemType={
										target === "snapshot" ? "loadout snapshot" : undefined
									}
								/>
							)}
							{sharingActions}
						</div>
					</div>
					<div className="min-h-0 min-w-0 overflow-auto bg-muted/30 p-4 max-lg:@container/preview max-lg:overflow-visible max-lg:p-0">
						{loadout && (
							<LoadoutPreviewSurface
								ref={surfaceRef}
								loadout={loadout}
								monsterlingStatsDisplay={compactMonsterlings ? "icons" : "full"}
								hideEquipment={hideEquipment}
								hideStatValues={hideStatValues}
								onEditCharacter={onEditCharacter}
								onEditMonsterling={onEditMonsterling}
								onEditArtifact={onEditArtifact}
								renderData={renderData}
								metadata={showNotes ? metadataWithNotes : metadata}
								typeLabel={typeLabel}
							/>
						)}
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
