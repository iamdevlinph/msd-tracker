import { Link } from "@tanstack/react-router";
import { ChevronRightIcon } from "lucide-react";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import { LoadoutSnapshotTagBadge } from "@/components/loadout-snapshots/components/loadout-snapshot-tag-badge";
import { CONQUEST_DIFFICULTY_LABELS } from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { useCommunity } from "../hooks/use-community";
import {
	COMMUNITY_PATH,
	type Publication,
	publicationSearch,
} from "../utils/community-contract";
import { LikeButton } from "./public-actions";
import { PublicTeam } from "./public-team";

export const PublicationCard = ({ item }: { item: Publication }) => {
	const ga = useGoogleAnalytics();
	const mine = useCommunity()?.account?.publications.some(
		(p) => p.id === item.id,
	);
	const { build } = item;
	const details = build.run?.details;
	return (
		<article className="relative grid min-w-0 gap-3 rounded-lg border bg-card p-4 shadow-xs hover:border-primary focus-within:border-primary">
			<div className="flex min-w-0 items-start justify-between gap-2">
				<div className="min-w-0">
					<h2 className="truncate font-semibold">
						<Link
							to={COMMUNITY_PATH}
							title={build.title}
							search={publicationSearch(item)}
							resetScroll={false}
							onClick={() =>
								ga.event(ANALYTICS_EVENTS.COMMUNITY_VIEW, { kind: item.kind })
							}
							className="after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-primary"
						>
							{build.title}
						</Link>
					</h2>
					<div className="mt-1 truncate text-xs text-muted-foreground">
						{item.display_name}
						{mine ? " (you)" : ""} ·{" "}
						{new Date(item.updated_at).toLocaleDateString()}
					</div>
				</div>
				<LikeButton item={item} />
			</div>
			<div className="pointer-events-none self-end">
				<PublicTeam build={build} />
			</div>
			<div className="pointer-events-none flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
				{build.run ? (
					<LoadoutSnapshotTagBadge tag={build.run.tag} />
				) : (
					<span className="rounded-full border border-transparent bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
						Loadout
					</span>
				)}
				<span className="flex flex-wrap items-center gap-1 text-muted-foreground tabular-nums">
					{details
						? "level" in details
							? `${"difficulty" in details ? CONQUEST_DIFFICULTY_LABELS[details.difficulty] : "Lv."} ${details.level}${details.clear_time === "00:00.00" ? "" : ` · ${details.clear_time}`}`
							: `${details.score.toLocaleString()} pts`
						: "View build"}
					<ChevronRightIcon className="size-4" />
				</span>
			</div>
		</article>
	);
};
