import { useMemo, useState } from "react";
import { CodexDetailsDialog } from "@/components/monster-codex/components/codex-details-dialog";
import { CodexFilterFields } from "@/components/monster-codex/components/codex-filter";
import { CodexRegions } from "@/components/monster-codex/components/codex-regions";
import { MonsterlingCatalogCard } from "@/components/monster-codex/components/monsterling-catalog-card";
import { useMonsterlingCatalogDetails } from "@/components/monster-codex/hooks/use-monsterling-catalog-details";
import {
	type CodexBrowseFilters,
	INITIAL_CODEX_BROWSE_FILTERS,
	matchesMonsterlingFilters,
} from "@/components/monster-codex/utils/codex-browsing";
import { CollectionEmptyState } from "@/components/shared/collection-empty-state";
import { EntityCardGrid } from "@/components/shared/entity-card-grid";
import { PageTitle } from "@/components/shared/page-title";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";

export const MonsterlingCatalogPage = () => {
	const [filters, setFilters] = useState(INITIAL_CODEX_BROWSE_FILTERS);
	const handleFilterChange = (changes: Partial<CodexBrowseFilters>) =>
		setFilters((current) => ({ ...current, ...changes }));
	const monsterlings = useMemo(
		() =>
			Object.values(MONSTERLINGS_DATA).filter((entry) =>
				matchesMonsterlingFilters(entry, filters),
			),
		[filters],
	);
	const details = useMonsterlingCatalogDetails();

	return (
		<div>
			<PageTitle
				title="Monsterling Catalog"
				description="Open a monsterling and copy the URL to share its details."
			/>
			<div className="flex flex-col gap-5">
				<CodexRegions region={filters.region} onChange={handleFilterChange} />
				<CodexFilterFields
					filters={filters}
					onChange={handleFilterChange}
					onReset={() => setFilters(INITIAL_CODEX_BROWSE_FILTERS)}
					searchRef={details.searchRef}
				/>
				{monsterlings.length ? (
					<EntityCardGrid>
						{monsterlings.map((monsterling) => (
							<MonsterlingCatalogCard
								key={monsterling.id}
								monsterling={monsterling}
								onOpen={details.handleOpen}
							/>
						))}
					</EntityCardGrid>
				) : (
					<CollectionEmptyState
						title="No monsterlings found"
						description="Adjust or clear the filters to see monsterlings."
					/>
				)}
			</div>
			<CodexDetailsDialog
				monsterlingId={details.monsterlingId}
				onClose={details.handleClose}
				onRestoreFocus={details.handleRestoreFocus}
				onMonsterlingChange={details.handleMonsterlingChange}
			/>
		</div>
	);
};
