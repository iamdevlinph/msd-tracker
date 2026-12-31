import { TrendingUpIcon } from "lucide-react";
import {
	ELEMENTAL_SANCTUM_DUNGEONS,
	ELEMENTAL_SANCTUM_MAX_LEVEL,
} from "@/components/loadout-snapshots/utils/elemental-sanctum";
import type { LoadoutSnapshotElement } from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import type { LoadoutSnapshotDetails } from "@/stores/loadout-snapshots-slice";
import { isNewSanctumHigh } from "../utils/account-progression";
import { SnapshotLevelSelect } from "./snapshot-level-select";

type ElementalSanctumFieldsProps = {
	elementId?: LoadoutSnapshotElement;
	highest?: number;
	previous?: LoadoutSnapshotDetails | null;
	level: string;
	onLevelChange: (level: string) => void;
};

export const ElementalSanctumFields = ({
	elementId,
	highest,
	previous,
	level,
	onLevelChange,
}: ElementalSanctumFieldsProps) => {
	return (
		<div className="grid gap-3">
			<div
				aria-live="polite"
				className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"
			>
				{elementId ? (
					<>
						<span className="font-semibold text-foreground">
							{ELEMENTAL_SANCTUM_DUNGEONS[elementId]}
						</span>
						<span>
							Highest clear · {highest ? `Lv. ${highest}` : "Not set"}
						</span>
						{isNewSanctumHigh(highest, elementId, Number(level), previous) && (
							<span className="inline-flex items-center gap-1 font-medium text-teal-800 dark:text-teal-300">
								<TrendingUpIcon className="size-3.5" aria-hidden="true" />
								New highest level
							</span>
						)}
					</>
				) : (
					"Select the element you cleared."
				)}
			</div>
			<label
				htmlFor="snapshot-sanctum-level"
				className="grid gap-2 text-sm font-medium"
			>
				Element level
				<SnapshotLevelSelect
					maxLevel={ELEMENTAL_SANCTUM_MAX_LEVEL}
					id="snapshot-sanctum-level"
					label="Element level"
					value={level}
					onValueChange={onLevelChange}
				/>
			</label>
		</div>
	);
};
