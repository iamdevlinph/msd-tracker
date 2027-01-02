import { useQuery } from "@tanstack/react-query";
import { LoadoutSnapshotMetadata } from "@/components/loadout-snapshots/components/loadout-snapshot-metadata";
import { LoadoutPreviewDialog } from "@/components/loadouts/components/loadout-preview-dialog";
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
	const handleOpenChange = (open: boolean) => {
		if (!open) onClose();
	};
	if (!item || error) {
		return (
			<Dialog open onOpenChange={handleOpenChange}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Community Loadouts</DialogTitle>
						<DialogDescription>
							{error?.message ?? "Loading team…"}
						</DialogDescription>
					</DialogHeader>
					{error && (
						<Button variant="outline" onClick={() => void refetch()}>
							Retry
						</Button>
					)}
				</DialogContent>
			</Dialog>
		);
	}
	const { build } = item;
	return (
		<LoadoutPreviewDialog
			key={item.id}
			{...previewBuild(build, item.id)}
			onOpenChange={handleOpenChange}
			target={item.kind}
			typeLabel={build.run ? "Loadout Snapshot" : "Team Loadout"}
			canShowEquipment={build.sharing.equipment}
			canShowStatValues={build.sharing.stats}
			headerTitle={<>Shared by {item.display_name}</>}
			headerDescription={
				<>
					{item.sample && "Sample team · "}
					First published {new Date(item.created_at).toLocaleDateString()} ·
					Updated {new Date(item.updated_at).toLocaleString()}
					{build.sharing.description && (
						<span className="mt-2 block max-h-[15dvh] overflow-auto whitespace-pre-wrap text-foreground">
							{build.sharing.description}
						</span>
					)}
				</>
			}
			metadata={
				build.run && (
					<LoadoutSnapshotMetadata {...build.run} showNotes={false} />
				)
			}
			showMetadataInHeader={false}
			sharingActions={
				<>
					<LikeButton item={item} />
					<CopyPublicLink item={item} />
					{own && <UnpublishButton item={own} onRemoved={onClose} />}
				</>
			}
		/>
	);
};
