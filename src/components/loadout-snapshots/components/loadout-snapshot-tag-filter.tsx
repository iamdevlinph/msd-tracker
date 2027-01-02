import {
	FilterButtonGroup,
	FilterToggleButton,
} from "@/components/ui/filter-button-group";
import {
	LOADOUT_SNAPSHOT_TAG_LABELS,
	LOADOUT_SNAPSHOT_TAGS,
} from "../utils/loadout-snapshot-domain-values";
import {
	LOADOUT_SNAPSHOT_ALL_TAGS,
	type LoadoutSnapshotFilterTag,
} from "../utils/loadout-snapshot-filter";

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

type LoadoutSnapshotTagFilterProps = {
	tag: LoadoutSnapshotFilterTag;
	onChange: (tag: LoadoutSnapshotFilterTag) => void;
};

export const LoadoutSnapshotTagFilter = ({
	tag,
	onChange,
}: LoadoutSnapshotTagFilterProps) => (
	<FilterButtonGroup
		aria-label="Filter loadout snapshots by tag"
		className="max-sm:grid max-sm:w-full max-sm:grid-cols-3 max-sm:gap-1"
	>
		{TAG_OPTIONS.map(({ label, value }) => (
			<FilterToggleButton
				key={value}
				type="button"
				className="max-sm:h-auto max-sm:min-h-10 max-sm:rounded-md! max-sm:border-l! max-sm:px-1 max-sm:py-1 max-sm:text-xs max-sm:leading-4 max-sm:whitespace-normal"
				isSelected={tag === value}
				onClick={() => onChange(value)}
			>
				{label}
			</FilterToggleButton>
		))}
	</FilterButtonGroup>
);
