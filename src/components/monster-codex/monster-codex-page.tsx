import { CodexFilter } from "@/components/monster-codex/components/codex-filter";
import { CodexList } from "@/components/monster-codex/components/codex-list";
import { CodexRegions } from "@/components/monster-codex/components/codex-regions";
import { useCodexStore } from "@/components/monster-codex/store/codex-store";
import { PageTitle } from "@/components/shared/page-title";

export const MonsterCodexPage = () => {
	const region = useCodexStore((state) => state.filters.region);
	const setCodexFilters = useCodexStore((state) => state.setCodexFilters);
	return (
		<div>
			<PageTitle
				title="Monster Codex"
				description="Record cleared encounters and keep your Monster Codex progress organized."
			/>

			<div className="flex gap-5 flex-col">
				<CodexRegions region={region} onChange={setCodexFilters} />
				<CodexFilter />
				<CodexList />
			</div>
		</div>
	);
};
