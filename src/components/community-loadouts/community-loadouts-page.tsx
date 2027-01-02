import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CollectionEmptyState } from "@/components/shared/collection-empty-state";
import { CollectionPagination } from "@/components/shared/collection-pagination";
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
	PAGE_SIZES,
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
	const grid = useRef<HTMLElement>(null);
	const pageBottom = useRef<number | undefined>(undefined);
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
	const actor =
		requestFilters.mine || requestFilters.liked ? account?.actor : null;
	const { data, error, isPending, isPlaceholderData, refetch } =
		useQuery<CommunityPage>({
			...communityQueryOptions,
			queryKey: [COMMUNITY_QUERY, "feed", actor, requestFilters],
			placeholderData: (previous, previousQuery) =>
				previousQuery?.queryKey[2] === actor ? previous : undefined,
			queryFn: ({ signal }) =>
				communityRequest({ action: "feed", filters: requestFilters }, signal),
		});
	const handlePageChange = (page: number, pageSize = filters.page_size) => {
		pageBottom.current = grid.current?.getBoundingClientRect().bottom;
		setFilters((f) => ({ ...f, page, page_size: pageSize }));
	};
	// Keep the pager under the pointer when the number of rows changes.
	useLayoutEffect(() => {
		if (isPlaceholderData) return;
		const current = grid.current;
		if (data?.items.length && current && pageBottom.current !== undefined) {
			const shift = current.getBoundingClientRect().bottom - pageBottom.current;
			if (shift) current.closest("main")?.scrollBy(0, shift);
		}
		pageBottom.current = undefined;
	}, [data, isPlaceholderData]);
	const sharingDisabled = error instanceof CommunityDisabledError;
	const pages = Math.max(1, Math.ceil((data?.total ?? 0) / filters.page_size));
	useEffect(() => {
		if (data && !isPlaceholderData && filters.page > pages)
			setFilters((f) => ({ ...f, page: pages }));
	}, [data, isPlaceholderData, pages, filters.page]);
	return (
		<div className="min-w-0">
			<PageTitle
				title="Community Loadouts"
				aside={<PreviewSettingsDialog />}
				description="Explore shared builds and snapshots from other players."
			/>
			<div className="@container grid min-w-0 gap-5">
				{!sharingDisabled && (
					<div className="flex flex-wrap items-center justify-between gap-2">
						{data?.sample ? (
							<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground max-sm:contents">
								<span className="rounded-full bg-primary/10 px-2 py-1 font-medium text-primary">
									Sample teams
								</span>
								<span className="max-sm:order-last max-sm:basis-full">
									Publishing and likes are off in this preview.
								</span>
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
					onChange={(patch) => {
						pageBottom.current = undefined;
						setFilters((current) => ({ ...current, ...patch, page: 1 }));
					}}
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
					<div className="grid min-w-0 gap-2">
						<section
							ref={grid}
							aria-label="Shared teams"
							aria-busy={isPlaceholderData}
							className="grid min-w-0 grid-cols-1 gap-3 aria-busy:opacity-60 @xl:grid-cols-2 @4xl:grid-cols-3 @min-[75rem]:grid-cols-4 @min-[112rem]:grid-cols-6"
						>
							{data.items.map((item) => (
								<PublicationCard key={item.id} item={item} />
							))}
						</section>
						<CollectionPagination
							label="Community pagination"
							pageSizeLabel="Teams per page"
							pageSizeOptions={PAGE_SIZES}
							page={Math.min(filters.page, pages)}
							pageCount={pages}
							pageSize={filters.page_size}
							onPageChange={handlePageChange}
							onPageSizeChange={(pageSize) => handlePageChange(1, pageSize)}
						/>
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
