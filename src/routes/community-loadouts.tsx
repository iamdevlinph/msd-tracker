import { createFileRoute } from "@tanstack/react-router";
import { CommunityLoadoutsPage } from "@/components/community-loadouts/community-loadouts-page";
import { CommunityProvider } from "@/components/community-loadouts/components/community-provider";
import { searchParams } from "@/components/community-loadouts/utils/community-contract";
import { createSeoHead, PUBLIC_PAGE_TITLES } from "@/lib/seo";

export const Route = createFileRoute("/community-loadouts")({
	validateSearch: searchParams,
	component: () => (
		<CommunityProvider>
			<CommunityLoadoutsPage />
		</CommunityProvider>
	),
	head: () =>
		createSeoHead({
			title: PUBLIC_PAGE_TITLES.COMMUNITY_LOADOUTS,
			description:
				"Browse shared Mongil: Star Dive teams and snapshots by character, element or encounter.",
			path: "/community-loadouts",
		}),
});
