import { zodResolver } from "@hookform/resolvers/zod";
import { type FormEvent, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
	CONQUEST_DIFFICULTIES,
	CONQUEST_DIFFICULTY_LABELS,
	type ConquestDifficulty,
	getLoadoutSnapshotConquestMaxLevel,
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	LOADOUT_SNAPSHOT_ELEMENT_OPTIONS,
	LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS,
	LOADOUT_SNAPSHOT_TAG_LABELS,
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotConquestBossId,
	type LoadoutSnapshotElement,
	type LoadoutSnapshotTag,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { formatLoadoutSnapshotNameForTag } from "@/components/loadout-snapshots/utils/loadout-snapshot-name";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ELEMENTS_DATA } from "@/data/elements/ELEMENTS_DATA";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { useAppStore } from "@/stores/app-store";
import type {
	LoadoutSnapshot,
	LoadoutSnapshotDetails,
} from "@/stores/loadout-snapshots-slice";
import type { LoadoutOwned } from "@/stores/loadouts-slice";
import {
	type SnapshotFormValues,
	snapshotDetailsFor,
	snapshotFormSchema,
	snapshotFormValues,
} from "../utils/loadout-snapshot-form";
import { ConquestDifficultySelect } from "./conquest-difficulty-select";
import { ElementalSanctumFields } from "./elemental-sanctum-fields";
import { LoadoutSnapshotClearTimeInput } from "./loadout-snapshot-clear-time-input";
import { LoadoutSnapshotTagBadge } from "./loadout-snapshot-tag-badge";
import { SnapshotLevelSelect } from "./snapshot-level-select";

const CONQUEST_BOSS_OPTIONS = LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.map((id) => ({
	value: id,
	name: MONSTERLINGS_DATA[id].name,
	image: MONSTERLINGS_DATA[id].image,
}));
const LEGENDARY_MONSTERLING_OPTIONS =
	LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS.map((id) => ({
		value: id,
		name: MONSTERLINGS_DATA[id].name,
		image: MONSTERLINGS_DATA[id].image,
	}));

type SnapshotDialogProps = {
	loadout: LoadoutOwned | null;
	snapshot?: LoadoutSnapshot | null;
	onOpenChange: (open: boolean) => void;
	onSubmit: (value: {
		name: string;
		tag: LoadoutSnapshotTag;
		notes: string;
		details: LoadoutSnapshotDetails | null;
	}) => void;
};

export const LoadoutSnapshotDialog = ({
	loadout,
	snapshot = null,
	onOpenChange,
	onSubmit,
}: SnapshotDialogProps) => {
	const form = useForm<SnapshotFormValues>({
		resolver: zodResolver(snapshotFormSchema),
		mode: "onChange",
		defaultValues: snapshotFormValues(loadout, snapshot),
	});
	const tag = useWatch({ control: form.control, name: "tag" });
	const isLegendary = tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST;
	const isSanctum = tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
	const hasOptionalScore =
		tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST ||
		tag === LOADOUT_SNAPSHOT_TAGS.RIFT;
	const notes = useWatch({ control: form.control, name: "notes" });
	const resElementIds = useWatch({
		control: form.control,
		name: "res_element_ids",
	});
	const bossId = useWatch({ control: form.control, name: "boss_id" });
	const monsterlingId = useWatch({
		control: form.control,
		name: "monsterling_id",
	});
	const clearTime = useWatch({ control: form.control, name: "clear_time" });
	const difficulty = useWatch({ control: form.control, name: "difficulty" });
	const { conquest: conquestClears, elemental_sanctum: sanctumLevels } =
		useAppStore((state) => state.accountProgression);
	const handleElementChange = (element: LoadoutSnapshotElement) => {
		if (form.getValues("element_id") === String(element)) return;
		form.setValue("element_id", String(element), { shouldValidate: true });
		if (isSanctum && !snapshot)
			form.setValue("level", String(sanctumLevels[element] ?? ""), {
				shouldValidate: true,
			});
	};
	const handleBossChange = (value: string) => {
		form.setValue("boss_id", value, { shouldValidate: true });
		if (snapshot) return;
		const best = conquestClears[Number(value) as LoadoutSnapshotConquestBossId];
		form.setValue(
			"difficulty",
			best?.difficulty ?? CONQUEST_DIFFICULTIES.NORMAL,
			{ shouldValidate: true },
		);
		form.setValue("level", String(best?.level ?? 1), { shouldValidate: true });
	};
	const highestClear =
		conquestClears[Number(bossId) as LoadoutSnapshotConquestBossId];
	const selectedBoss = bossId ? MONSTERLINGS_DATA[Number(bossId)] : undefined;
	const selectedLegendaryMonsterling = monsterlingId
		? MONSTERLINGS_DATA[Number(monsterlingId)]
		: undefined;
	const open = loadout !== null || snapshot !== null;
	useEffect(() => {
		if (open) form.reset(snapshotFormValues(loadout, snapshot));
	}, [form, loadout, open, snapshot]);
	const watchedValues = form.watch();
	const selectedElement = watchedValues.element_id
		? (Number(watchedValues.element_id) as LoadoutSnapshotElement)
		: undefined;
	const isValid = snapshotFormSchema.safeParse(watchedValues).success;
	const toggleResElement = (elementId: LoadoutSnapshotElement) => {
		const value = String(elementId);
		form.setValue(
			"res_element_ids",
			resElementIds.includes(value)
				? resElementIds.filter((id) => id !== value)
				: [...resElementIds, value],
			{ shouldDirty: true, shouldValidate: true },
		);
	};
	const resElementPicker = (
		<fieldset className="grid gap-2">
			<legend className="text-sm font-medium">RES Element</legend>
			<ButtonGroup className="flex flex-wrap" aria-label="RES Element">
				{LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.map((option) => {
					const selected = resElementIds.includes(String(option.value));
					return (
						<Button
							key={option.value}
							type="button"
							className="border"
							variant={selected ? "default" : "outline"}
							aria-label={`${option.label} RES Element`}
							aria-pressed={selected}
							onClick={() => toggleResElement(option.value)}
						>
							<img
								src={ELEMENTS_DATA[option.value].image}
								width="25"
								height="25"
								alt={`${option.label} icon`}
							/>
						</Button>
					);
				})}
			</ButtonGroup>
		</fieldset>
	);
	const setClampedInteger = (
		field: "level" | "score",
		rawValue: string,
		minimum: number,
		maximum?: number,
	) => {
		if (rawValue === "") {
			form.setValue(field, "", { shouldDirty: true, shouldValidate: true });
			return;
		}
		const numericValue = Number(rawValue);
		if (!Number.isFinite(numericValue)) return;
		const wholeValue = Math.trunc(numericValue);
		const clampedValue = Math.min(
			maximum ?? Number.POSITIVE_INFINITY,
			Math.max(minimum, wholeValue),
		);
		form.setValue(field, String(clampedValue), {
			shouldDirty: true,
			shouldValidate: true,
		});
	};
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const parsed = snapshotFormSchema.safeParse(form.getValues());
		if (!parsed.success) return;
		const value = parsed.data;
		onSubmit({
			name:
				snapshot && snapshot.tag !== value.tag
					? formatLoadoutSnapshotNameForTag(value.name, value.tag)
					: value.name.trim(),
			tag: value.tag,
			notes: value.notes,
			details: snapshotDetailsFor(value),
		});
	};
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto text-foreground sm:max-w-md">
				<form className="grid gap-4" onSubmit={submit}>
					<DialogHeader>
						<DialogTitle>
							{snapshot
								? "Edit loadout snapshot"
								: `${loadout?.name ?? "Loadout"} Snapshot`}
						</DialogTitle>
						<DialogDescription className="flex items-center">
							<LoadoutSnapshotTagBadge tag={tag} />
						</DialogDescription>
					</DialogHeader>
					<label
						htmlFor="snapshot-name"
						className="grid gap-2 text-sm font-medium"
					>
						Name
						<Input id="snapshot-name" autoFocus {...form.register("name")} />
					</label>
					<label
						htmlFor="snapshot-tag"
						className="grid gap-2 text-sm font-medium"
					>
						Tag
						<Select
							value={tag}
							onValueChange={(value) => {
								form.reset({
									...snapshotFormValues(
										loadout,
										snapshot,
										value as LoadoutSnapshotTag,
									),
									name: form.getValues("name"),
									notes: form.getValues("notes"),
								});
							}}
						>
							<SelectTrigger id="snapshot-tag" aria-label="Snapshot tag">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{Object.entries(LOADOUT_SNAPSHOT_TAG_LABELS).map(
									([value, label]) => (
										<SelectItem key={value} value={value}>
											{label}
										</SelectItem>
									),
								)}
							</SelectContent>
						</Select>
					</label>
					{tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST && (
						<>
							<label
								htmlFor="snapshot-conquest-boss"
								className="grid gap-2 text-sm font-medium"
							>
								<span className="flex flex-wrap items-center gap-x-3 gap-y-1">
									<span>Boss</span>
									<span
										className="text-xs font-normal text-muted-foreground"
										aria-live="polite"
									>
										{highestClear &&
											`Highest clear · ${CONQUEST_DIFFICULTY_LABELS[highestClear.difficulty]} Lv. ${highestClear.level}`}
									</span>
								</span>
								<Select value={bossId} onValueChange={handleBossChange}>
									<SelectTrigger id="snapshot-conquest-boss" aria-label="Boss">
										<SelectValue placeholder="Select a boss">
											{selectedBoss ? (
												<>
													<img
														src={selectedBoss.image}
														width="24"
														height="24"
														alt={`${selectedBoss.name} icon`}
													/>
													{selectedBoss.name}
												</>
											) : undefined}
										</SelectValue>
									</SelectTrigger>
									<SelectContent>
										{CONQUEST_BOSS_OPTIONS.map((option) => (
											<SelectItem
												key={option.value}
												value={String(option.value)}
											>
												<img
													src={option.image}
													width="24"
													height="24"
													alt={`${option.name} icon`}
												/>
												{option.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</label>
							<div className="flex flex-wrap gap-3">
								<label
									htmlFor="snapshot-difficulty"
									className="grid gap-2 text-sm font-medium"
								>
									Difficulty
									<ConquestDifficultySelect
										id="snapshot-difficulty"
										ariaLabel="Difficulty"
										value={difficulty as ConquestDifficulty}
										onValueChange={(value) => {
											if (!value) return;
											form.setValue("difficulty", value, {
												shouldValidate: true,
											});
											const maxLevel =
												getLoadoutSnapshotConquestMaxLevel(value);
											if (Number(form.getValues("level")) > maxLevel)
												form.setValue("level", String(maxLevel), {
													shouldDirty: true,
													shouldValidate: true,
												});
										}}
									/>
								</label>

								<label
									htmlFor="snapshot-conquest-level"
									className="grid gap-2 text-sm font-medium"
								>
									Level
									<SnapshotLevelSelect
										id="snapshot-conquest-level"
										label="Level"
										value={watchedValues.level}
										maxLevel={getLoadoutSnapshotConquestMaxLevel(
											difficulty as ConquestDifficulty,
										)}
										onValueChange={(value) =>
											form.setValue("level", value, { shouldValidate: true })
										}
									/>
								</label>
							</div>
							{resElementPicker}
						</>
					)}
					{tag === LOADOUT_SNAPSHOT_TAGS.RIFT && (
						<label
							htmlFor="snapshot-rift-level"
							className="grid gap-2 text-sm font-medium"
						>
							Level
							<Input
								id="snapshot-rift-level"
								type="number"
								min={1}
								max={50}
								{...form.register("level")}
								onChange={(event) =>
									setClampedInteger("level", event.currentTarget.value, 1, 50)
								}
							/>
						</label>
					)}
					{isLegendary && (
						<label
							htmlFor="snapshot-legendary-monsterling"
							className="grid gap-2 text-sm font-medium"
						>
							Monsterling
							<Select
								value={monsterlingId}
								onValueChange={(value) =>
									form.setValue("monsterling_id", value, {
										shouldValidate: true,
									})
								}
							>
								<SelectTrigger
									id="snapshot-legendary-monsterling"
									aria-label="Monsterling"
								>
									<SelectValue>
										{selectedLegendaryMonsterling ? (
											<>
												<img
													src={selectedLegendaryMonsterling.image}
													width="24"
													height="24"
													alt={`${selectedLegendaryMonsterling.name} icon`}
												/>
												{selectedLegendaryMonsterling.name}
											</>
										) : undefined}
									</SelectValue>
								</SelectTrigger>
								<SelectContent>
									{LEGENDARY_MONSTERLING_OPTIONS.map((option) => (
										<SelectItem key={option.value} value={String(option.value)}>
											<img
												src={option.image}
												width="24"
												height="24"
												alt={`${option.name} icon`}
											/>
											{option.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</label>
					)}
					{(isLegendary || isSanctum) && (
						<fieldset className="grid gap-2">
							<legend className="text-sm font-medium">Element</legend>
							<ButtonGroup className="flex flex-wrap" aria-label="Element">
								{LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.map((option) => (
									<Button
										key={option.value}
										type="button"
										className="border"
										title={option.label}
										variant={
											watchedValues.element_id === String(option.value)
												? "default"
												: "outline"
										}
										aria-pressed={
											watchedValues.element_id === String(option.value)
										}
										onClick={() => handleElementChange(option.value)}
									>
										<img
											src={ELEMENTS_DATA[option.value].image}
											width="25"
											height="25"
											alt={`${option.label} icon`}
										/>
									</Button>
								))}
							</ButtonGroup>
						</fieldset>
					)}
					{isLegendary && resElementPicker}
					{isSanctum && (
						<ElementalSanctumFields
							previous={snapshot?.details}
							elementId={selectedElement}
							highest={
								selectedElement ? sanctumLevels[selectedElement] : undefined
							}
							level={watchedValues.level}
							onLevelChange={(level) =>
								form.setValue("level", level, { shouldValidate: true })
							}
						/>
					)}
					{(isSanctum || hasOptionalScore) && (
						<LoadoutSnapshotClearTimeInput
							value={clearTime}
							onChange={(value) =>
								form.setValue("clear_time", value, {
									shouldDirty: true,
									shouldValidate: true,
								})
							}
							error={form.formState.errors.clear_time?.message}
						/>
					)}
					{(isLegendary || hasOptionalScore) && (
						<label
							htmlFor="snapshot-score"
							className="grid gap-2 text-sm font-medium"
						>
							{isLegendary ? "Score" : "Score (optional)"}
							<Input
								id="snapshot-score"
								type="number"
								inputMode="numeric"
								min={0}
								step={1}
								{...form.register("score")}
								onChange={(event) =>
									setClampedInteger("score", event.currentTarget.value, 0)
								}
							/>
						</label>
					)}
					<label
						htmlFor="snapshot-notes"
						className="grid gap-2 text-sm font-medium"
					>
						Notes
						<Textarea
							id="snapshot-notes"
							placeholder={
								isSanctum ? "Optional Trial details or run notes" : undefined
							}
							maxLength={2000}
							{...form.register("notes")}
						/>
						<span className="text-right text-xs text-muted-foreground">
							{notes.length}/2000
						</span>
					</label>
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={!isValid}>
							{snapshot ? "Save changes" : "Create snapshot"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};

type CreateLoadoutSnapshotDialogProps = Omit<
	SnapshotDialogProps,
	"snapshot" | "onSubmit"
> & {
	onCreate: (
		name: string,
		tag: LoadoutSnapshotTag,
		notes: string,
		details: LoadoutSnapshotDetails | null,
	) => void;
};
export const CreateLoadoutSnapshotDialog = ({
	onCreate,
	...props
}: CreateLoadoutSnapshotDialogProps) => (
	<LoadoutSnapshotDialog
		{...props}
		onSubmit={({ name, tag, notes, details }) =>
			onCreate(name, tag, notes, details)
		}
	/>
);
