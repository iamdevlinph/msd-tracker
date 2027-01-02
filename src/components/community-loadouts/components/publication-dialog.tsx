import { useQuery } from "@tanstack/react-query";
import { LoadoutSnapshotMetadata } from "@/components/loadout-snapshots/components/loadout-snapshot-metadata";
import { LoadoutPreviewSurface } from "@/components/loadouts/components/loadout-preview-surface";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	COMMUNITY_QUERY,
	communityQueryOptions,
	communityRequest,
	useCommunity,
} from "../hooks/use-community";
import type { Publication, PublicationKind } from "../utils/community-contract";
import { previewBuild } from "../utils/public-build";
import { CopyPublicLink, LikeButton, UnpublishButton } from "./public-actions";

type PublicationDialogProps = {
	kind: PublicationKind;
	id: string;
	onClose: () => void;
};
export const PublicationDialog = ({
	id,
	kind,
	onClose,
}: PublicationDialogProps) => {
	const own = useCommunity()?.account?.publications.find((p) => p.id === id);
	const {
		data: item,
		error,
		refetch,
	} = useQuery({
		...communityQueryOptions,
		queryKey: [COMMUNITY_QUERY, "view", kind, id],
		queryFn: ({ signal }) =>
			communityRequest<Publication>({ action: "view", kind, id }, signal),
	});
	const build = item?.build;
	return (
		<Dialog
			open
			onOpenChange={(next) => {
				if (!next) onClose();
			}}
		>
			<DialogContent className="max-h-[calc(100dvh-2rem)] min-w-0 grid-cols-1 overflow-y-auto p-4 sm:max-w-[min(76rem,96vw)]">
				<DialogHeader className="pr-8 text-left">
					<DialogTitle className="wrap-anywhere">
						{build?.title ?? "Community Loadouts"}
					</DialogTitle>
					<DialogDescription className="wrap-anywhere">
						{item?.sample && "Sample team · "}
						{item
							? `${item.display_name} · First published ${new Date(item.created_at).toLocaleDateString()} · Updated ${new Date(item.updated_at).toLocaleString()}`
							: error
								? error.message
								: "Loading team…"}
					</DialogDescription>
				</DialogHeader>
				{error ? (
					<Button variant="outline" onClick={() => void refetch()}>
						Retry
					</Button>
				) : (
					item &&
					build && (
						<>
							<div className="flex flex-wrap items-center gap-2">
								<LikeButton item={item} />
								<CopyPublicLink item={item} />
								{own && <UnpublishButton item={own} onRemoved={onClose} />}
							</div>
							{build.sharing.description && (
								<p className="whitespace-pre-wrap text-sm wrap-anywhere">
									{build.sharing.description}
								</p>
							)}
							{build.run && (
								<LoadoutSnapshotMetadata {...build.run} showNotes={false} />
							)}
							<div className="min-w-0 overflow-auto rounded-lg border">
								<LoadoutPreviewSurface
									{...previewBuild(build, id)}
									compactMonsterlings
									hideEquipment={!build.sharing.equipment}
									hideStatValues={!build.sharing.stats}
									typeLabel={build.run ? "Loadout Snapshot" : "Team Loadout"}
								/>
							</div>
						</>
					)
				)}
			</DialogContent>
		</Dialog>
	);
};
