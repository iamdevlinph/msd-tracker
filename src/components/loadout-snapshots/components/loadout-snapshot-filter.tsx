import { arrayRemoveItem } from "common-utils-pkg";
import { XIcon } from "lucide-react";
import { ConquestDifficultySelect } from "@/components/loadout-snapshots/components/conquest-difficulty-select";
import {
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	LOADOUT_SNAPSHOT_ELEMENT_OPTIONS,
	LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS,
	LOADOUT_SNAPSHOT_SORTS,
	LOADOUT_SNAPSHOT_TAG_LABELS,
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotConquestBossId,
	type LoadoutSnapshotLegendaryMonsterlingId,
	type LoadoutSnapshotSort,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import {
	LOADOUT_SNAPSHOT_ALL_TAGS,
	type LoadoutSnapshotFilters,
	type LoadoutSnapshotFilterTag,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-filter";
import { SortSelect } from "@/components/shared/sort-select";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	FilterButtonGroup,
	FilterToggleButton,
} from "@/components/ui/filter-button-group";
import { SearchInput } from "@/components/ui/search-input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { ELEMENTS_DATA } from "@/data/elements/ELEMENTS_DATA";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { useAppStore } from "@/stores/app-store";
import { SnapshotProgressionDialog } from "./snapshot-progression-dialog";

const SORT_OPTIONS: { label: string; value: LoadoutSnapshotSort }[] = [
	{ label: "Name: A–Z", value: LOADOUT_SNAPSHOT_SORTS.NAME_ASC },
	{ label: "Name: Z–A", value: LOADOUT_SNAPSHOT_SORTS.NAME_DESC },
	{ label: "Created: Oldest", value: LOADOUT_SNAPSHOT_SORTS.CREATED_ASC },
	{ label: "Created: Newest", value: LOADOUT_SNAPSHOT_SORTS.CREATED_DESC },
];

const TAG_OPTIONS: {
	label: string;
	value: LoadoutSnapshotFilterTag;
}[] = [
	{ label: "All tags", value: LOADOUT_SNAPSHOT_ALL_TAGS },
	...Object.values(LOADOUT_SNAPSHOT_TAGS).map((value) => ({
		label: LOADOUT_SNAPSHOT_TAG_LABELS[value],
		value,
	})),
];

const ALL_LEGENDARY_MONSTERLINGS = "all" as const;
const LEGENDARY_MONSTERLING_OPTIONS =
	LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS.map((id) => ({
		value: id,
		name: MONSTERLINGS_DATA[id].name,
		image: MONSTERLINGS_DATA[id].image,
	}));

type LoadoutSnapshotFilterProps = {
	filters: LoadoutSnapshotFilters;
	sort: LoadoutSnapshotSort;
	onFiltersChange: (filters: LoadoutSnapshotFilters) => void;
	onSortChange: (sort: LoadoutSnapshotSort) => void;
	onClear: () => void;
};

const toggleValue = <T extends string | number>(values: T[], value: T): T[] =>
	values.includes(value) ? arrayRemoveItem(values, value) : [...values, value];

export const LoadoutSnapshotFilter = ({
	filters,
	sort,
	onFiltersChange,
	onSortChange,
	onClear,
}: LoadoutSnapshotFilterProps) => {
	const { tag } = filters;
	const isLegendaryConquest = tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST;
	const isSanctum = tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
	const levels = useAppStore(
		(state) => state.accountProgression.elemental_sanctum,
	);
	const isConquest = tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST;
	const selectedLegendaryMonsterling =
		filters.selectedMonsterlingId === null
			? null
			: MONSTERLINGS_DATA[filters.selectedMonsterlingId];

	return (
		<div className="grid gap-3">
			<SearchInput
				aria-label="Search loadout snapshots"
				placeholder="Search loadout snapshots"
				value={filters.search}
				onValueChange={(search) => onFiltersChange({ ...filters, search })}
			/>
			<div className="flex flex-wrap gap-2">
				<FilterButtonGroup aria-label="Filter loadout snapshots by tag">
					{TAG_OPTIONS.map(({ label, value }) => (
						<FilterToggleButton
							key={value}
							isSelected={tag === value}
							type="button"
							onClick={() =>
								onFiltersChange({
									...filters,
									tag: value,
									selectedElementIds: [],
									selectedBossIds: [],
									selectedMonsterlingId: null,
									difficulty: null,
								})
							}
						>
							{label}
						</FilterToggleButton>
					))}
				</FilterButtonGroup>
				{isLegendaryConquest && (
					<Select
						value={
							filters.selectedMonsterlingId === null
								? ALL_LEGENDARY_MONSTERLINGS
								: String(filters.selectedMonsterlingId)
						}
						onValueChange={(value) =>
							onFiltersChange({
								...filters,
								selectedMonsterlingId:
									value === ALL_LEGENDARY_MONSTERLINGS
										? null
										: (Number(value) as LoadoutSnapshotLegendaryMonsterlingId),
							})
						}
					>
						<SelectTrigger
							aria-label="Filter loadout snapshots by Monsterling"
							className="min-w-40"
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
								) : (
									"All Monsterlings"
								)}
							</SelectValue>
						</SelectTrigger>
						<SelectContent>
							<SelectItem value={ALL_LEGENDARY_MONSTERLINGS}>
								All Monsterlings
							</SelectItem>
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
				)}
				{(isLegendaryConquest || isSanctum) && (
					<FilterButtonGroup aria-label="Filter loadout snapshots by element">
						{LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.map(
							({ value: id, label: element }) => (
								<FilterToggleButton
									key={id}
									type="button"
									isSelected={filters.selectedElementIds.includes(id)}
									aria-label={element}
									aria-description={
										isSanctum
											? `Highest clear ${levels[id] ?? "not set"}`
											: undefined
									}
									title={
										isSanctum
											? `${element} · Highest clear ${levels[id] ?? "not set"}`
											: element
									}
									className={isSanctum ? "gap-1 px-2 sm:px-3" : undefined}
									onClick={() =>
										onFiltersChange({
											...filters,
											selectedElementIds: toggleValue(
												filters.selectedElementIds,
												id,
											),
										})
									}
								>
									<img
										src={ELEMENTS_DATA[id].image}
										width="25"
										height="25"
										alt={`${element} icon`}
									/>
									{isSanctum && (
										<span className="text-xs tabular-nums">
											{levels[id] ?? "—"}
										</span>
									)}
								</FilterToggleButton>
							),
						)}
					</FilterButtonGroup>
				)}

				{isConquest && (
					<>
						<FilterButtonGroup aria-label="Filter loadout snapshots by boss">
							{LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.map((id) => {
								const boss = MONSTERLINGS_DATA[id];
								return (
									<FilterToggleButton
										key={id}
										type="button"
										isSelected={filters.selectedBossIds.includes(id)}
										aria-label={boss.name}
										title={boss.name}
										onClick={() =>
											onFiltersChange({
												...filters,
												selectedBossIds: toggleValue(
													filters.selectedBossIds,
													id as LoadoutSnapshotConquestBossId,
												),
											})
										}
									>
										<img
											src={boss.image}
											width="25"
											height="25"
											alt={`${boss.name} icon`}
										/>
									</FilterToggleButton>
								);
							})}
						</FilterButtonGroup>
						<ConquestDifficultySelect
							ariaLabel="Filter loadout snapshots by Difficulty"
							allowAll
							value={filters.difficulty}
							onValueChange={(difficulty) =>
								onFiltersChange({ ...filters, difficulty })
							}
						/>
					</>
				)}
				{(isSanctum || isConquest) && <SnapshotProgressionDialog tag={tag} />}
				<ButtonGroup aria-label="Sort loadout snapshots">
					<SortSelect
						ariaLabel="Sort loadout snapshots"
						options={SORT_OPTIONS}
						value={sort}
						onValueChange={onSortChange}
					/>
				</ButtonGroup>
				<ButtonGroup aria-label="Clear loadout snapshot filters">
					<Button
						type="button"
						variant="secondary"
						size="icon"
						aria-label="Clear loadout snapshot filters"
						onClick={onClear}
					>
						<XIcon />
					</Button>
				</ButtonGroup>
			</div>
		</div>
	);
};
