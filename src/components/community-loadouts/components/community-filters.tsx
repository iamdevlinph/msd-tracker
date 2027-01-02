import {
	CheckIcon,
	ChevronDownIcon,
	ChevronUpIcon,
	HeartIcon,
	UsersIcon,
	XIcon,
} from "lucide-react";
import { Tooltip } from "radix-ui";
import { useRef, useState } from "react";
import {
	characterDisplayName,
	isCharacterVisible,
} from "@/components/characters/utils/character-utils";
import { LoadoutSnapshotRunFilters } from "@/components/loadout-snapshots/components/loadout-snapshot-run-filters";
import { LoadoutSnapshotTagFilter } from "@/components/loadout-snapshots/components/loadout-snapshot-tag-filter";
import {
	LOADOUT_SNAPSHOT_ELEMENTS,
	LOADOUT_SNAPSHOT_TAGS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import {
	DEFAULT_RUN_FILTERS,
	hasSnapshotElementFilter,
	LOADOUT_SNAPSHOT_ALL_TAGS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-filter";
import { SortSelect } from "@/components/shared/sort-select";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	FilterButtonGroup,
	FilterToggleButton,
} from "@/components/ui/filter-button-group";
import { SearchInput } from "@/components/ui/search-input";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import { ELEMENTS_DATA } from "@/data/elements/ELEMENTS_DATA";
import { TIERS_DATA } from "@/data/tiers/TIERS_DATA";
import { cn } from "@/lib/utils";
import {
	COMMUNITY_SORT_OPTIONS,
	DEFAULT_FILTERS,
	type CommunityFilters as Filters,
} from "../utils/community-contract";

const toggle = <T,>(items: T[], id: T) =>
	items.includes(id) ? items.filter((item) => item !== id) : [...items, id];
const characters = Object.values(CHARACTERS_DATA)
	.filter(isCharacterVisible)
	.sort((a, b) =>
		characterDisplayName(a).localeCompare(characterDisplayName(b), "en", {
			ignorePunctuation: true,
			sensitivity: "base",
		}),
	);
type FilterProps = {
	filters: Filters;
	onChange: (patch: Partial<Filters>) => void;
};
export const CharacterFilter = ({
	filters: f,
	onChange,
}: {
	filters: Filters;
	onChange: FilterProps["onChange"];
}) => {
	const [open, setOpen] = useState(false);
	const trigger = useRef<HTMLButtonElement>(null);
	const close = () => {
		setOpen(false);
		trigger.current?.focus();
	};
	const count = f.characters.length;
	return (
		<div className="grid min-w-0 gap-2">
			<div className="flex flex-wrap items-center gap-2">
				<Button
					ref={trigger}
					className="max-sm:h-10 max-sm:flex-1 max-sm:gap-1 max-sm:px-2! max-sm:text-xs"
					variant={count || open ? "secondary" : "outline"}
					aria-expanded={open}
					onClick={() => setOpen(!open)}
				>
					<UsersIcon />
					Characters{count ? ` (${count})` : ""}
					{open ? <ChevronUpIcon /> : <ChevronDownIcon />}
				</Button>
				<div className="flex flex-wrap items-center justify-between gap-2 max-sm:grow">
					{hasSnapshotElementFilter(f.tag) && (
						<span className="text-sm text-muted-foreground max-sm:w-25 max-sm:text-xs">
							Team element
						</span>
					)}
					<FilterButtonGroup
						aria-label="Team elements"
						className="max-sm:min-w-45 max-sm:flex-1 max-sm:flex-nowrap"
					>
						{Object.values(LOADOUT_SNAPSHOT_ELEMENTS).map((id) => (
							<FilterToggleButton
								key={id}
								size="icon"
								className="max-sm:h-10 max-sm:flex-1"
								aria-label={ELEMENTS_DATA[id].element}
								title={ELEMENTS_DATA[id].element}
								isSelected={f.elements.includes(id)}
								onClick={() => onChange({ elements: toggle(f.elements, id) })}
							>
								<img className="size-6" src={ELEMENTS_DATA[id].image} alt="" />
							</FilterToggleButton>
						))}
					</FilterButtonGroup>
				</div>
				{(open || count > 1) && (
					<FilterButtonGroup aria-label="Character matching">
						{(["any", "all"] as const).map((mode) => (
							<FilterToggleButton
								key={mode}
								size="sm"
								isSelected={f.match === mode}
								onClick={() => onChange({ match: mode })}
							>
								Match {mode}
							</FilterToggleButton>
						))}
					</FilterButtonGroup>
				)}
			</div>
			{(open || count > 0) && (
				<div
					className={cn("grid gap-3", open && "rounded-lg border bg-card p-3")}
				>
					<FilterButtonGroup
						aria-label="Characters A to Z"
						className="gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-[repeat(auto-fit,minmax(2.75rem,1fr))]"
					>
						{characters
							.filter((c) => open || f.characters.includes(c.id))
							.map((c) => {
								const name = characterDisplayName(c),
									selected = f.characters.includes(c.id);
								return (
									<Tooltip.Root key={c.id}>
										<Tooltip.Trigger asChild>
											<FilterToggleButton
												isSelected={selected}
												onKeyDown={(e) => {
													if (open && e.key === "Escape") close();
												}}
												aria-label={open ? name : `Remove ${name}`}
												onClick={() =>
													onChange({ characters: toggle(f.characters, c.id) })
												}
												className={cn(
													"relative rounded-md! border-0! p-0! bg-cover hover:ring-2 hover:ring-ring focus-visible:ring-offset-2",
													open
														? "size-12 max-sm:aspect-square max-sm:size-auto max-sm:max-w-14"
														: "size-10",
													selected &&
														"ring-2 ring-primary ring-offset-2 ring-offset-background",
												)}
												style={{
													backgroundImage: `url(${TIERS_DATA[c.tier_id].base})`,
												}}
											>
												<img
													src={c.portraitImage}
													alt=""
													className="size-full rounded-md object-contain object-bottom"
												/>
												{selected && (
													<span className="absolute -right-1 -bottom-1 rounded-full bg-primary p-0.5 text-primary-foreground">
														{open ? (
															<CheckIcon className="size-3" />
														) : (
															<XIcon className="size-3" />
														)}
													</span>
												)}
											</FilterToggleButton>
										</Tooltip.Trigger>
										<Tooltip.Portal>
											<Tooltip.Content
												sideOffset={6}
												className="z-50 rounded bg-foreground px-2 py-1 text-xs text-background"
											>
												{name}
											</Tooltip.Content>
										</Tooltip.Portal>
									</Tooltip.Root>
								);
							})}
					</FilterButtonGroup>
					{open && (
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="text-xs text-muted-foreground">
								{count
									? `${count} selected`
									: `${characters.length} characters`}
							</span>
							<div className="flex gap-2">
								<Button
									size="sm"
									variant="ghost"
									disabled={!count}
									onClick={() => onChange({ characters: [] })}
								>
									Clear characters
								</Button>
								<Button size="sm" onClick={close}>
									Done
								</Button>
							</div>
						</div>
					)}
				</div>
			)}
		</div>
	);
};
export const CommunityFilters = ({
	filters: f,
	onChange,
	ownedIds,
	signedIn,
}: FilterProps & { ownedIds: number[]; signedIn: boolean }) => {
	const isTime =
		f.tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST ||
		f.tag === LOADOUT_SNAPSHOT_TAGS.RIFT ||
		f.tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
	const isScore = f.tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST;
	const commonSort = f.sort === "time" || f.sort === "score" ? "likes" : f.sort;
	const handleCategoryChange = (
		kind: Filters["kind"],
		tag: Filters["tag"] = null,
	) => onChange({ ...DEFAULT_RUN_FILTERS, kind, tag, sort: commonSort });
	return (
		<div className="grid min-w-0 gap-3">
			<div className="flex flex-wrap items-center gap-2">
				<div className="min-w-48 flex-1 max-sm:basis-full">
					<SearchInput
						aria-label="Search community"
						placeholder="Title, character or player"
						className="max-sm:placeholder:text-xs max-sm:placeholder-shown:pr-2"
						maxLength={120}
						value={f.query}
						onValueChange={(query) => onChange({ query })}
					/>
				</div>
				<FilterButtonGroup
					aria-label="Publication type"
					className="max-sm:w-full max-sm:[&>button]:h-10 max-sm:[&>button]:flex-1 max-sm:[&>button]:px-2"
				>
					{(["all", "loadout", "snapshot"] as const).map((kind, i) => (
						<FilterToggleButton
							key={kind}
							isSelected={f.kind === kind}
							onClick={() => handleCategoryChange(kind)}
						>
							{["All", "Loadouts", "Snapshots"][i]}
						</FilterToggleButton>
					))}
				</FilterButtonGroup>
				<ButtonGroup
					aria-label="Sort publications"
					className="max-sm:min-w-0 max-sm:flex-1 max-sm:[&>button]:h-10 max-sm:[&>button]:w-full"
				>
					<SortSelect
						ariaLabel="Sort publications"
						value={f.sort}
						options={COMMUNITY_SORT_OPTIONS.filter(({ value }) =>
							value === "time" ? isTime : value === "score" ? isScore : true,
						)}
						onValueChange={(sort) => onChange({ sort })}
					/>
				</ButtonGroup>
				<ButtonGroup aria-label="Reset filters">
					<Button
						type="button"
						variant="secondary"
						size="icon"
						title="Clear filters"
						className="max-sm:size-10"
						aria-label="Clear filters"
						onClick={() =>
							onChange({ ...DEFAULT_FILTERS, page_size: f.page_size })
						}
					>
						<XIcon />
					</Button>
				</ButtonGroup>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				{f.kind !== "loadout" && (
					<LoadoutSnapshotTagFilter
						tag={f.tag ?? LOADOUT_SNAPSHOT_ALL_TAGS}
						onChange={(tag) =>
							tag === LOADOUT_SNAPSHOT_ALL_TAGS
								? handleCategoryChange(f.kind)
								: handleCategoryChange("snapshot", tag)
						}
					/>
				)}
				<FilterButtonGroup
					aria-label="Team ownership"
					className="max-sm:flex-1"
				>
					<FilterToggleButton
						className="max-sm:h-10 max-sm:flex-1"
						isSelected={f.owned !== null}
						onClick={() =>
							onChange({ owned: f.owned === null ? ownedIds : null })
						}
					>
						Only characters I own
					</FilterToggleButton>
				</FilterButtonGroup>
				{signedIn && (
					<FilterButtonGroup aria-label="Personal filters">
						<FilterToggleButton
							isSelected={f.liked}
							onClick={() => onChange({ liked: !f.liked })}
						>
							<HeartIcon />
							Liked
						</FilterToggleButton>
						<FilterToggleButton
							isSelected={f.mine}
							onClick={() => onChange({ mine: !f.mine })}
						>
							Mine
						</FilterToggleButton>
					</FilterButtonGroup>
				)}
			</div>
			<div className="flex flex-wrap items-center gap-2 empty:hidden max-sm:[&>button]:h-10 max-sm:[&>button]:w-full">
				<LoadoutSnapshotRunFilters filters={f} onChange={onChange} />
			</div>
			<CharacterFilter filters={f} onChange={onChange} />
		</div>
	);
};
