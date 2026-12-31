import { zodResolver } from "@hookform/resolvers/zod";
import { PencilIcon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import { z } from "zod";
import {
	ELEMENTAL_SANCTUM_DUNGEONS,
	ELEMENTAL_SANCTUM_MAX_LEVEL,
	type ElementalSanctumLevels,
	isElementalSanctumLevel,
} from "@/components/loadout-snapshots/utils/elemental-sanctum";
import {
	getLoadoutSnapshotConquestMaxLevel,
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	LOADOUT_SNAPSHOT_ELEMENT_OPTIONS,
	LOADOUT_SNAPSHOT_TAGS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { ELEMENTS_DATA } from "@/data/elements/ELEMENTS_DATA";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { useAppStore } from "@/stores/app-store";
import {
	type ConquestClear,
	type ConquestClears,
	isConquestClear,
} from "../utils/account-progression";
import { ConquestDifficultySelect } from "./conquest-difficulty-select";
import { SnapshotLevelSelect } from "./snapshot-level-select";

const levelsSchema = z.object({
	clears: z.array(z.custom<ConquestClear>(isConquestClear).nullable()),
	levels: z.array(z.number().refine(isElementalSanctumLevel).nullable()),
});

type SnapshotProgressionDialogProps = {
	tag:
		| typeof LOADOUT_SNAPSHOT_TAGS.CONQUEST
		| typeof LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
};

export const SnapshotProgressionDialog = ({
	tag,
}: SnapshotProgressionDialogProps) => {
	const isConquest = tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST;
	const [open, setOpen] = useState(false);
	const ga = useGoogleAnalytics();
	const progression = useAppStore((state) => state.accountProgression);
	const setClears = useAppStore((state) => state.setConquestClears);
	const setLevels = useAppStore((state) => state.setElementalSanctumLevels);
	const form = useForm<z.infer<typeof levelsSchema>>({
		resolver: zodResolver(levelsSchema),
	});

	const handleOpenChange = (nextOpen: boolean) => {
		if (nextOpen) {
			form.reset({
				clears: LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.map(
					(id) => progression.conquest[id] ?? null,
				),
				levels: LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.map(
					({ value }) => progression.elemental_sanctum[value] ?? null,
				),
			});
		}
		setOpen(nextOpen);
	};

	const handleSave = form.handleSubmit(({ clears, levels: selected }) => {
		if (isConquest) {
			const next: ConquestClears = {};
			LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.forEach((id, index) => {
				const clear = clears[index];
				if (clear) next[id] = clear;
			});
			setClears(next);
			ga.event(ANALYTICS_EVENTS.CONQUEST_CLEARS_UPDATE);
		} else {
			const next: ElementalSanctumLevels = {};
			LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.forEach(({ value }, index) => {
				const level = selected[index];
				if (level !== null) next[value] = level;
			});
			setLevels(next);
			ga.event(ANALYTICS_EVENTS.ELEMENTAL_SANCTUM_LEVELS_UPDATE);
		}
		setOpen(false);
	});

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button type="button" variant="outline">
					<PencilIcon aria-hidden="true" />
					Edit highest levels
				</Button>
			</DialogTrigger>
			<DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto text-foreground">
				<DialogHeader>
					<DialogTitle>
						{isConquest ? "Conquest" : "Elemental Sanctum"}
					</DialogTitle>
					<DialogDescription>
						{isConquest
							? "Set the highest difficulty and level cleared for each boss."
							: "Set the highest level cleared for each element."}{" "}
						New snapshots start with these values. Higher clears update them
						automatically. Your saved snapshots stay unchanged.
					</DialogDescription>
				</DialogHeader>
				<form className="grid gap-4" onSubmit={handleSave}>
					{isConquest
						? LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.map((id, index) => {
								const boss = MONSTERLINGS_DATA[id];
								return (
									<Controller
										key={id}
										control={form.control}
										name={`clears.${index}`}
										render={({ field }) => {
											const clear = field.value;
											return (
												<div className="grid gap-1.5 sm:grid-cols-[1fr_15rem] sm:items-center sm:gap-2">
													<span className="mr-auto inline-flex items-center gap-1.5 text-sm font-medium">
														<img
															src={boss.image}
															alt=""
															width="24"
															height="24"
														/>
														{boss.name}
													</span>
													<div className="grid grid-cols-[minmax(0,1fr)_4.5rem] gap-2 [&>button]:w-full">
														<ConquestDifficultySelect
															ariaLabel={`${boss.name} highest difficulty`}
															emptyLabel="Not set"
															value={clear?.difficulty ?? null}
															onValueChange={(difficulty) =>
																field.onChange(
																	difficulty
																		? {
																				difficulty,
																				level: Math.min(
																					clear?.level ?? 1,
																					getLoadoutSnapshotConquestMaxLevel(
																						difficulty,
																					),
																				),
																			}
																		: null,
																)
															}
														/>
														{clear && (
															<SnapshotLevelSelect
																id={`conquest-highest-${id}`}
																label={`${boss.name} highest level`}
																maxLevel={getLoadoutSnapshotConquestMaxLevel(
																	clear.difficulty,
																)}
																value={String(clear.level)}
																onValueChange={(level) =>
																	field.onChange({
																		...clear,
																		level: Number(level),
																	})
																}
															/>
														)}
													</div>
												</div>
											);
										}}
									/>
								);
							})
						: LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.map(
								({ value, label }, index) => (
									<label
										key={value}
										htmlFor={`sanctum-highest-${value}`}
										className="flex items-center gap-2"
									>
										<img
											src={ELEMENTS_DATA[value].image}
											width="24"
											height="24"
											alt=""
										/>
										<span className="mr-auto grid gap-0.5 text-sm font-medium">
											{label}
											<span className="text-xs font-normal text-muted-foreground">
												{ELEMENTAL_SANCTUM_DUNGEONS[value]}
											</span>
										</span>
										<Controller
											control={form.control}
											name={`levels.${index}`}
											render={({ field }) => (
												<SnapshotLevelSelect
													maxLevel={ELEMENTAL_SANCTUM_MAX_LEVEL}
													id={`sanctum-highest-${value}`}
													label={`${label} highest level`}
													allowUnset
													value={String(field.value ?? "")}
													onValueChange={(level) =>
														field.onChange(level === "" ? null : Number(level))
													}
												/>
											)}
										/>
									</label>
								),
							)}
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => setOpen(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={!form.formState.isDirty}>
							Save levels
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
