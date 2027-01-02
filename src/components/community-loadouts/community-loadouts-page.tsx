import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { CollectionEmptyState } from "@/components/shared/collection-empty-state";
import { PageTitle } from "@/components/shared/page-title";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";
import { CommunityFilters } from "./components/community-filters";
import { CommunityProfile } from "./components/community-profile";
import { PreviewSettingsDialog } from "./components/preview-settings-dialog";
import { PublicationCard } from "./components/publication-card";
import { PublicationDialog } from "./components/publication-dialog";
import {
	COMMUNITY_QUERY,
	CommunityDisabledError,
	communityQueryOptions,
	communityRequest,
	useCommunity,
} from "./hooks/use-community";
import {
	COMMUNITY_PATH,
	type CommunityPage,
	DEFAULT_FILTERS,
	PAGE_SIZE,
} from "./utils/community-contract";

const route = getRouteApi(COMMUNITY_PATH);
export const CommunityLoadoutsPage = () => {
	const { loadoutId, snapshotId } = route.useSearch();
	const navigate = route.useNavigate();
	const id = loadoutId ?? snapshotId;
	const account = useCommunity()?.account;
	const roster = useAppStore((s) => s.charactersOwned);
	const ownedIds = Object.keys(roster).map(Number);
	const [filters, setFilters] = useState(DEFAULT_FILTERS);
	const [query, setQuery] = useState("");
	useEffect(() => {
		const delay = setTimeout(() => setQuery(filters.query), 250);
		return () => clearTimeout(delay);
	}, [filters.query]);
	const requestFilters = {
		...filters,
		query,
		owned: filters.owned !== null ? ownedIds : null,
		liked: !!account && filters.liked,
		mine: !!account && filters.mine,
	};
	const { data, error, isPending, refetch } = useQuery({
		...communityQueryOptions,
		queryKey: [
			COMMUNITY_QUERY,
			"feed",
			requestFilters,
			requestFilters.mine || requestFilters.liked ? account?.actor : null,
		],
		queryFn: ({ signal }) =>
			communityRequest<CommunityPage>(
				{ action: "feed", filters: requestFilters },
				signal,
			),
	});
	const sharingDisabled = error instanceof CommunityDisabledError;
	const pages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));
	useEffect(() => {
		if (data && filters.page > pages)
			setFilters((f) => ({ ...f, page: pages }));
	}, [data, pages, filters.page]);
	return (
		<div className="min-w-0">
			<PageTitle
				title="Community Loadouts"
				aside={<PreviewSettingsDialog />}
				description="Explore shared builds and snapshots from other players."
			/>
			<div className="grid min-w-0 gap-5">
				{!sharingDisabled && (
					<div className="flex flex-wrap items-center justify-between gap-2">
						{data?.sample ? (
							<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
								<span className="rounded-full bg-primary/10 px-2 py-1 font-medium text-primary">
									Sample teams
								</span>
								Publishing and likes are off in this preview.
							</div>
						) : (
							<CommunityProfile key={account?.actor} />
						)}
						<span className="text-sm text-muted-foreground" aria-live="polite">
							{data && `${data.total} ${data.total === 1 ? "team" : "teams"}`}
						</span>
					</div>
				)}
				<CommunityFilters
					filters={filters}
					onChange={(patch) =>
						setFilters((current) => ({ ...current, ...patch, page: 1 }))
					}
					signedIn={!!account}
					ownedIds={ownedIds}
				/>
				{sharingDisabled ? (
					<CollectionEmptyState
						title="Community sharing is off"
						description="You can still create and edit private loadouts and snapshots. Publishing and likes are unavailable here."
					/>
				) : error ? (
					<div role="alert" className="grid justify-items-center gap-2 py-10">
						<p>Couldn’t load shared teams.</p>
						<Button variant="outline" onClick={() => void refetch()}>
							Retry
						</Button>
					</div>
				) : isPending ? (
					<output>Loading shared teams…</output>
				) : data?.items.length ? (
					<div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-3">
						{data.items.map((item) => (
							<PublicationCard key={item.id} item={item} />
						))}
					</div>
				) : (
					<CollectionEmptyState
						title={
							filters.kind === "all"
								? "No matching loadouts or snapshots"
								: `No matching ${filters.kind}s`
						}
						description="Try a different team or clear the filters."
					/>
				)}
				{!sharingDisabled && pages > 1 && (
					<nav
						aria-label="Community pages"
						className="flex flex-wrap items-center justify-center gap-3"
					>
						<Button
							variant="outline"
							disabled={filters.page <= 1}
							onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
						>
							<ChevronLeftIcon />
							Previous
						</Button>
						<span className="text-sm">
							Page {filters.page} of {pages}
						</span>
						<Button
							variant="outline"
							disabled={filters.page >= pages}
							onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
						>
							Next
							<ChevronRightIcon />
						</Button>
					</nav>
				)}
			</div>
			{id && !sharingDisabled && (
				<PublicationDialog
					id={id}
					kind={loadoutId ? "loadout" : "snapshot"}
					onClose={() =>
						void navigate({
							search: { loadoutId: undefined, snapshotId: undefined },
							replace: true,
							resetScroll: false,
						})
					}
				/>
			)}
		</div>
	);
};
