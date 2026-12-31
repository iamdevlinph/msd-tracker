import {
	LOADOUT_SNAPSHOT_TAG_LABELS,
	type LoadoutSnapshotTag,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";

const SNAPSHOT_TAG_PREFIXES = Object.values(LOADOUT_SNAPSHOT_TAG_LABELS).map(
	(label) => `${label} - `,
);

/** Trim the source loadout name for a newly-created snapshot. */
export const formatNewLoadoutSnapshotName = (loadoutName: string): string =>
	loadoutName.trim();

/** Replace a canonical category prefix while retaining the editable name suffix. */
export const formatLoadoutSnapshotNameForTag = (
	name: string,
	tag: LoadoutSnapshotTag,
): string => {
	const trimmedName = name.trim();
	const prefix = SNAPSHOT_TAG_PREFIXES.find((item) =>
		trimmedName.startsWith(item),
	);
	const suffix = trimmedName.slice(prefix?.length ?? 0);
	return `${LOADOUT_SNAPSHOT_TAG_LABELS[tag]} - ${suffix}`;
};
