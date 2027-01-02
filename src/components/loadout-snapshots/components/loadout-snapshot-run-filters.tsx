import { arrayRemoveItem } from "common-utils-pkg";
import {
	FilterButtonGroup,
	FilterToggleButton,
} from "@/components/ui/filter-button-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { ELEMENTS_DATA } from "@/data/elements/ELEMENTS_DATA";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import type { ElementalSanctumLevels } from "../utils/elemental-sanctum";
import {
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	LOADOUT_SNAPSHOT_ELEMENT_OPTIONS,
	LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS,
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotLegendaryMonsterlingId,
} from "../utils/loadout-snapshot-domain-values";
import {
	hasSnapshotElementFilter,
	type LoadoutSnapshotFilterTag,
	type SnapshotRunFilters,
} from "../utils/loadout-snapshot-filter";
import { ConquestDifficultySelect } from "./conquest-difficulty-select";

const ALL_BOSSES = "all";
const LEGENDARY_BOSS_OPTIONS = LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS.map(
	(id) => MONSTERLINGS_DATA[id],
);
const toggleValue = <T extends number>(values: T[], value: T): T[] =>
	values.includes(value) ? arrayRemoveItem(values, value) : [...values, value];

type LoadoutSnapshotRunFiltersProps = {
	filters: SnapshotRunFilters & { tag: LoadoutSnapshotFilterTag | null };
	onChange: (patch: Partial<SnapshotRunFilters>) => void;
	levels?: ElementalSanctumLevels;
};

export const LoadoutSnapshotRunFilters = ({
	filters,
	onChange,
	levels,
}: LoadoutSnapshotRunFiltersProps) => {
	const isLegendaryConquest =
		filters.tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST;
	const isSanctum = filters.tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
	const isConquest = filters.tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST;
	const showLevels = isSanctum && levels !== undefined;
	const selectedBoss =
		filters.legendary_boss_id === null
			? null
			: MONSTERLINGS_DATA[filters.legendary_boss_id];

	return (
		<>
			{isLegendaryConquest && (
				<Select
					value={
						filters.legendary_boss_id === null
							? ALL_BOSSES
							: String(filters.legendary_boss_id)
					}
					onValueChange={(value) =>
						onChange({
							legendary_boss_id:
								value === ALL_BOSSES
									? null
									: (Number(value) as LoadoutSnapshotLegendaryMonsterlingId),
						})
					}
				>
					<SelectTrigger
						aria-label="Filter loadout snapshots by boss"
						className="min-w-40"
					>
						<SelectValue>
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
							) : (
								"All Bosses"
							)}
						</SelectValue>
					</SelectTrigger>
					<SelectContent>
						<SelectItem value={ALL_BOSSES}>All Bosses</SelectItem>
						{LEGENDARY_BOSS_OPTIONS.map((option) => (
							<SelectItem key={option.id} value={String(option.id)}>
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
			{hasSnapshotElementFilter(filters.tag) && (
				<div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:justify-between">
					{!levels && (
						<span className="text-sm text-muted-foreground max-sm:w-25 max-sm:text-xs">
							{isSanctum ? "Sanctum element" : "Boss element"}
						</span>
					)}
					<FilterButtonGroup
						aria-label="Filter loadout snapshots by element"
						className="max-sm:min-w-45 max-sm:flex-1 max-sm:flex-nowrap"
					>
						{LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.map(
							({ value: id, label: element }) => (
								<FilterToggleButton
									key={id}
									type="button"
									isSelected={filters.run_elements.includes(id)}
									aria-label={element}
									aria-description={
										showLevels
											? `Highest clear ${levels[id] ?? "not set"}`
											: undefined
									}
									title={
										showLevels
											? `${element} · Highest clear ${levels[id] ?? "not set"}`
											: element
									}
									className={
										showLevels
											? "gap-1 px-2 sm:px-3 max-sm:min-w-0 max-sm:flex-1 max-sm:px-0"
											: "max-sm:h-10 max-sm:min-w-0 max-sm:flex-1 max-sm:px-0"
									}
									onClick={() =>
										onChange({
											run_elements: toggleValue(filters.run_elements, id),
										})
									}
								>
									<img
										src={ELEMENTS_DATA[id].image}
										width="25"
										height="25"
										alt={`${element} icon`}
									/>
									{showLevels && (
										<span className="text-xs tabular-nums">
											{levels[id] ?? "—"}
										</span>
									)}
								</FilterToggleButton>
							),
						)}
					</FilterButtonGroup>
				</div>
			)}

			{isConquest && (
				<>
					<FilterButtonGroup
						aria-label="Filter loadout snapshots by boss"
						className="max-sm:w-full max-sm:flex-nowrap"
					>
						{LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.map((id) => {
							const boss = MONSTERLINGS_DATA[id];
							return (
								<FilterToggleButton
									key={id}
									type="button"
									isSelected={filters.boss_ids.includes(id)}
									aria-label={boss.name}
									title={boss.name}
									className="max-sm:h-10 max-sm:min-w-0 max-sm:flex-1 max-sm:px-0"
									onClick={() =>
										onChange({
											boss_ids: toggleValue(filters.boss_ids, id),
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
						onValueChange={(difficulty) => onChange({ difficulty })}
					/>
				</>
			)}
		</>
	);
};
