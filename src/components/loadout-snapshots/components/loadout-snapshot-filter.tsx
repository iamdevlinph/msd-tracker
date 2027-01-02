import { XIcon } from "lucide-react";
import { SortSelect } from "@/components/shared/sort-select";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { SearchInput } from "@/components/ui/search-input";
import { useAppStore } from "@/stores/app-store";
import {
	LOADOUT_NAME_SORT_OPTIONS,
	LOADOUT_SNAPSHOT_SORTS,
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotSort,
} from "../utils/loadout-snapshot-domain-values";
import {
	DEFAULT_RUN_FILTERS,
	type LoadoutSnapshotFilters,
} from "../utils/loadout-snapshot-filter";
import { LoadoutSnapshotRunFilters } from "./loadout-snapshot-run-filters";
import { LoadoutSnapshotTagFilter } from "./loadout-snapshot-tag-filter";
import { SnapshotProgressionDialog } from "./snapshot-progression-dialog";

const SORT_OPTIONS: { label: string; value: LoadoutSnapshotSort }[] = [
	...LOADOUT_NAME_SORT_OPTIONS,
	{ label: "Created: Oldest", value: LOADOUT_SNAPSHOT_SORTS.CREATED_ASC },
	{ label: "Created: Newest", value: LOADOUT_SNAPSHOT_SORTS.CREATED_DESC },
];

type LoadoutSnapshotFilterProps = {
	filters: LoadoutSnapshotFilters;
	sort: LoadoutSnapshotSort;
	onFiltersChange: (filters: LoadoutSnapshotFilters) => void;
	onSortChange: (sort: LoadoutSnapshotSort) => void;
	onClear: () => void;
};

export const LoadoutSnapshotFilter = ({
	filters,
	sort,
	onFiltersChange,
	onSortChange,
	onClear,
}: LoadoutSnapshotFilterProps) => {
	const { tag } = filters;
	const isSanctum = tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
	const levels = useAppStore(
		(state) => state.accountProgression.elemental_sanctum,
	);
	const isConquest = tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST;
	return (
		<div className="grid gap-3">
			<SearchInput
				aria-label="Search loadout snapshots"
				placeholder="Search loadout snapshots"
				className="max-sm:placeholder:text-xs max-sm:placeholder-shown:pr-2"
				value={filters.search}
				onValueChange={(search) => onFiltersChange({ ...filters, search })}
			/>
			<div className="flex flex-wrap gap-2">
				<LoadoutSnapshotTagFilter
					tag={tag}
					onChange={(value) =>
						onFiltersChange({
							...filters,
							...DEFAULT_RUN_FILTERS,
							tag: value,
						})
					}
				/>
				<LoadoutSnapshotRunFilters
					filters={filters}
					levels={levels}
					onChange={(patch) => onFiltersChange({ ...filters, ...patch })}
				/>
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
