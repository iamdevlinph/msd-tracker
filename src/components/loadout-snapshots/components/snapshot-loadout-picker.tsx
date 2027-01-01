import { CircleCheckIcon, CircleIcon, InfoIcon, Undo2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import { resolveCharacterPortrait } from "@/components/characters/utils/character-costume";
import { characterDisplayName } from "@/components/characters/utils/character-utils";
import { CHARACTER_SLOT_INDEXES } from "@/components/loadouts/components/loadout-slot-constants";
import {
	getLoadoutCharacter,
	matchesLoadoutSearch,
	searchSavedLoadouts,
} from "@/components/loadouts/utils/search-saved-loadouts";
import { CollectionEmptyState } from "@/components/shared/collection-empty-state";
import { TierPortrait } from "@/components/shared/tier-portrait";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { UNKNOWN_CHARACTER_PORTRAIT_IMAGE } from "@/image-constants";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import {
	replacementProblem,
	type SnapshotBuild,
	selectSnapshotBuild,
} from "../utils/snapshot-build";
import {
	type SnapshotBuildChange,
	snapshotBuildChanges,
} from "../utils/snapshot-build-changes";

type SnapshotLoadoutPickerProps = {
	snapshot: SnapshotBuild;
	selectedId: string | null;
	onSelect: (id: string | null) => void;
};

const TeamSummary = ({
	build,
	badge,
}: {
	build: SnapshotBuild;
	badge?: string | null;
}) => {
	const members = build.loadout.characters.map((slot) =>
		getLoadoutCharacter(slot.characterId),
	);
	return (
		<>
			<span
				aria-hidden="true"
				className="flex shrink-0 -space-x-2 min-[440px]:space-x-1"
			>
				{CHARACTER_SLOT_INDEXES.map((index) => {
					const character = members[index];
					return (
						<span
							key={index}
							className="relative size-8 overflow-hidden rounded-full border border-background bg-muted min-[440px]:size-10 min-[440px]:rounded-md"
						>
							{character ? (
								<TierPortrait
									name={character.name}
									tier={character.tier_id}
									portraitSize={40}
									portraitImg={resolveCharacterPortrait(
										character,
										build.characters_owned[character.id],
									)}
									portraitClassName="size-full object-contain"
									loading="lazy"
								/>
							) : (
								<img
									src={UNKNOWN_CHARACTER_PORTRAIT_IMAGE}
									alt=""
									className="size-full"
								/>
							)}
						</span>
					);
				})}
			</span>
			<span className="grid min-w-0 flex-1 gap-0.5 wrap-anywhere">
				<span className="text-sm font-semibold">
					{build.loadout.name}
					{badge && (
						<span className="ml-1.5 inline-block rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
							{badge}
						</span>
					)}
				</span>
				<span className="text-xs text-muted-foreground">
					{members
						.map((member) =>
							member ? characterDisplayName(member) : "Unavailable",
						)
						.join(" · ")}
				</span>
			</span>
		</>
	);
};

const ChangeRows = ({ changes }: { changes: SnapshotBuildChange[] }) => (
	<ul className="grid gap-1">
		{changes.map((change) => (
			<li key={change.key}>
				<span className="font-medium text-foreground">{change.label}</span>{" "}
				{change.before} → {change.after}
			</li>
		))}
	</ul>
);

const VISIBLE_CHANGES = 3;

const BuildComparison = ({
	original,
	replacement,
	changes,
}: {
	original: string;
	replacement: string;
	changes: SnapshotBuildChange[];
}) => (
	<div
		aria-live="polite"
		className="grid min-w-0 gap-1 border-l-2 border-primary pl-3 text-xs wrap-anywhere text-muted-foreground"
	>
		<span className="font-semibold text-foreground">
			{original === replacement
				? `Update ${replacement}`
				: `${original} → ${replacement}`}
		</span>
		{changes.length === 0 ? (
			"Only the loadout name changes."
		) : (
			<ChangeRows changes={changes.slice(0, VISIBLE_CHANGES)} />
		)}
		{changes.length > VISIBLE_CHANGES && (
			<details>
				<summary className="cursor-pointer py-1 font-medium text-foreground">
					All other changes ({changes.length - VISIBLE_CHANGES})
				</summary>
				<ChangeRows changes={changes.slice(VISIBLE_CHANGES)} />
			</details>
		)}
	</div>
);

export const SnapshotLoadoutPicker = ({
	snapshot,
	selectedId,
	onSelect,
}: SnapshotLoadoutPickerProps) => {
	const [search, setSearch] = useState("");
	const loadouts = useAppStore((s) => s.loadouts);
	const charactersOwned = useAppStore((s) => s.charactersOwned);
	const artifactsOwned = useAppStore((s) => s.artifactsOwned);
	const monsterlingsOwned = useAppStore((s) => s.monsterlingsOwned);
	const monsterlingLinkChainLevels = useAppStore(
		(s) => s.monsterlingLinkChainLevels,
	);
	const options = useMemo(() => {
		const inventory = {
			charactersOwned,
			artifactsOwned,
			monsterlingsOwned,
			monsterlingLinkChainLevels,
		};
		return searchSavedLoadouts(loadouts, "").map((loadout) => {
			const build = selectSnapshotBuild(loadout, inventory);
			const issue = replacementProblem(loadout, inventory);
			const sameTeam = loadout.characters.every(
				(slot, index) =>
					snapshot.loadout.characters[index].characterId === slot.characterId,
			);
			const changes =
				!issue && sameTeam ? snapshotBuildChanges(snapshot, build) : [];
			const unchanged =
				sameTeam &&
				loadout.name === snapshot.loadout.name &&
				changes.length === 0;
			const badge =
				issue ??
				(unchanged
					? "Unchanged"
					: sameTeam && changes.length
						? "Build differs"
						: null);
			return { build, changes, badge, disabled: !!issue || unchanged };
		});
	}, [
		loadouts,
		charactersOwned,
		artifactsOwned,
		monsterlingsOwned,
		monsterlingLinkChainLevels,
		snapshot,
	]);
	const selected = options.find(
		(option) => option.build.loadout.id === selectedId,
	);
	const results = options.filter(({ build }) =>
		matchesLoadoutSearch(build.loadout, search),
	);

	return (
		<div className="grid min-w-0 gap-3">
			<div className="grid gap-2">
				<h3 className="text-sm font-medium">In this snapshot</h3>
				<div className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2.5">
					<TeamSummary build={snapshot} />
				</div>
			</div>
			<div className="grid min-w-0 gap-2">
				<div className="flex min-h-7 flex-wrap items-center justify-between gap-1">
					<h3 className="text-sm font-medium">Saved loadouts</h3>
					{selectedId && (
						<Button
							type="button"
							size="sm"
							variant="ghost"
							className="h-7 px-1 text-xs"
							onClick={() => onSelect(null)}
						>
							<Undo2Icon aria-hidden="true" /> Undo selection
						</Button>
					)}
				</div>
				{options.length > 0 && (
					<SearchInput
						aria-label="Search saved loadouts"
						className="placeholder-shown:pr-3 placeholder:text-sm"
						placeholder="Team or character"
						value={search}
						onValueChange={setSearch}
					/>
				)}
				{!options.length ? (
					<CollectionEmptyState
						title="No saved loadouts"
						description="Save a team in Loadouts to replace this build."
					/>
				) : results.length === 0 ? (
					<CollectionEmptyState
						title="No loadouts match this search"
						description="Try a different loadout or character name."
					/>
				) : (
					<div className="grid max-h-60 min-w-0 gap-1.5 overflow-y-auto p-1 -m-1">
						{results.map(({ build, disabled, badge }) => {
							const id = build.loadout.id;
							const active = id === selectedId;
							return (
								<button
									key={id}
									type="button"
									aria-pressed={active}
									disabled={disabled}
									onClick={() => onSelect(active ? null : id)}
									className={cn(
										"flex min-w-0 cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-left transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:border-border",
										active && "border-primary bg-muted/50 ring-1 ring-primary",
									)}
								>
									<TeamSummary build={build} badge={badge} />
									{active ? (
										<CircleCheckIcon
											aria-hidden="true"
											className="size-4 shrink-0"
										/>
									) : (
										<CircleIcon
											aria-hidden="true"
											className="size-4 shrink-0 text-muted-foreground"
										/>
									)}
								</button>
							);
						})}
					</div>
				)}
			</div>
			{selected && !selected.disabled && (
				<BuildComparison
					key={selectedId}
					original={snapshot.loadout.name}
					replacement={selected.build.loadout.name}
					changes={
						selected.changes.length
							? selected.changes
							: snapshotBuildChanges(snapshot, selected.build)
					}
				/>
			)}
			<p className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
				<InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
				Only this snapshot will change. It will use the loadout’s current stats
				and gear.
			</p>
		</div>
	);
};
