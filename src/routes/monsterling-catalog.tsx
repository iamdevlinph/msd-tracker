import { createFileRoute } from "@tanstack/react-router";
import { MonsterlingCatalogPage } from "@/components/monster-codex/monsterling-catalog-page";
import { monsterlingCatalogSearch } from "@/components/monster-codex/utils/monsterling-catalog-search";
import { createSeoHead, PUBLIC_PAGE_TITLES } from "@/lib/seo";

export const Route = createFileRoute("/monsterling-catalog")({
	validateSearch: monsterlingCatalogSearch,
	component: MonsterlingCatalogPage,
	head: () =>
		createSeoHead({
			title: PUBLIC_PAGE_TITLES.MONSTERLING_CATALOG,
			description:
				"Find Mongil: Star Dive monsterlings by name, ID, region, or source and explore their abilities and mutation combinations.",
			path: "/monsterling-catalog",
		}),
});
