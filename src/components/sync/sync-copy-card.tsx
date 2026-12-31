import { readableBytes } from "common-utils-pkg";
import {
	CONQUEST_DIFFICULTY_LABELS,
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	LOADOUT_SNAPSHOT_ELEMENT_OPTIONS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import type { StoreState } from "@/stores/app-store";

type SyncCopy = NonNullable<StoreState["syncConflict"]>["local"];

type SyncCopyCardProps = {
	title: string;
	copy: SyncCopy;
	isNewer: boolean;
	isLarger: boolean;
};

export const SyncCopyCard = ({
	title,
	copy,
	isNewer,
	isLarger,
}: SyncCopyCardProps) => (
	<div className="min-w-0 max-w-full rounded border p-3">
		<div className="font-medium">{title}</div>
		<div>
			Last updated:{" "}
			<span
				className={isNewer ? "text-green-600 dark:text-green-400" : undefined}
			>
				{new Date(copy.updatedAt).toLocaleString()}
			</span>
		</div>
		<div>
			Size:{" "}
			<span
				className={isLarger ? "text-green-600 dark:text-green-400" : undefined}
			>
				{readableBytes(copy.size, { decimals: 2, minUnit: "kB" })}
			</span>
		</div>
		{copy.metadata.accountProgression &&
			Object.keys(copy.metadata.accountProgression.conquest).length > 0 && (
				<div className="mt-1 flex flex-wrap gap-x-2 text-xs">
					<span className="font-medium">Conquest</span>
					{LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.map((id) => {
						const clear = copy.metadata.accountProgression?.conquest[id];
						return (
							clear && (
								<span key={id}>
									{MONSTERLINGS_DATA[id].name} ·{" "}
									{CONQUEST_DIFFICULTY_LABELS[clear.difficulty]} Lv.{" "}
									{clear.level}
								</span>
							)
						);
					})}
				</div>
			)}
		{copy.metadata.accountProgression?.elemental_sanctum &&
			Object.keys(copy.metadata.accountProgression?.elemental_sanctum).length >
				0 && (
				<div className="mt-1 flex flex-wrap gap-x-2 text-xs">
					<span className="font-medium">Elemental Sanctum</span>
					{LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.map(({ value, label }) => {
						const level =
							copy.metadata.accountProgression?.elemental_sanctum?.[value];
						return (
							level && (
								<span key={value}>
									{label} Lv. {level}
								</span>
							)
						);
					})}
				</div>
			)}
		<Table className="min-w-[30rem]">
			<TableHeader>
				<TableRow>
					<TableHead scope="col">Characters</TableHead>
					<TableHead scope="col">Monsterlings</TableHead>
					<TableHead scope="col">Loadouts</TableHead>
					<TableHead scope="col">Snapshots</TableHead>
					<TableHead scope="col">Codex</TableHead>
					<TableHead scope="col">Artifacts</TableHead>
					<TableHead scope="col">Pinned Links</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				<TableRow>
					<TableCell>{copy.metadata.charactersOwned}</TableCell>
					<TableCell>{copy.metadata.monsterlingsOwned}</TableCell>
					<TableCell>{copy.metadata.loadouts}</TableCell>
					<TableCell>{copy.metadata.snapshots ?? 0}</TableCell>
					<TableCell>{copy.metadata.codexCompleted}</TableCell>
					<TableCell>{copy.metadata.artifactsOwned ?? 0}</TableCell>
					<TableCell>{copy.metadata.linkChainsPinned ?? 0}</TableCell>
				</TableRow>
			</TableBody>
		</Table>
	</div>
);
