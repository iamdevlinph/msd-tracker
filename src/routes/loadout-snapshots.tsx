import { createFileRoute } from "@tanstack/react-router";
import { CommunityProvider } from "@/components/community-loadouts/components/community-provider";
import { LoadoutSnapshotsPage } from "@/components/loadout-snapshots/loadout-snapshots-page";
import { createSeoHead, PUBLIC_PAGE_TITLES } from "@/lib/seo";

export const Route = createFileRoute("/loadout-snapshots")({
	component: () => (
		<CommunityProvider>
			<LoadoutSnapshotsPage />
		</CommunityProvider>
	),
	head: () =>
		createSeoHead({
			title: PUBLIC_PAGE_TITLES.LOADOUT_SNAPSHOTS,
			description:
				"Record and share Mongil: Star Dive loadout snapshots from completed encounters.",
			path: "/loadout-snapshots",
		}),
});
