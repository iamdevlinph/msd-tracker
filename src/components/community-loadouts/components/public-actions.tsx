import { GlobeLockIcon, HeartIcon, Share2Icon } from "lucide-react";
import toast from "react-hot-toast";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCommunity } from "../hooks/use-community";
import type {
	OwnedPublication,
	Publication,
} from "../utils/community-contract";

export const LikeButton = ({ item }: { item: Publication }) => {
	const community = useCommunity();
	const liked = community?.account?.liked.includes(item.id) ?? false;
	return (
		<Button
			variant={liked ? "secondary" : "outline"}
			size="sm"
			aria-label={`${liked ? "Unlike" : "Like"} ${item.build.title}, ${item.likes} likes`}
			aria-pressed={liked}
			className={cn(
				"relative z-10 tabular-nums",
				liked && "text-rose-600 dark:text-rose-400",
			)}
			disabled={community?.isPending || community?.isLoading}
			onClick={() =>
				void community?.write({ action: "like", id: item.id, liked: !liked })
			}
		>
			<HeartIcon className={liked ? "fill-current" : ""} />
			{item.likes.toLocaleString()}
		</Button>
	);
};
export const CopyPublicLink = ({ item }: { item: Publication }) => {
	const community = useCommunity();
	return (
		<Button
			variant="outline"
			type="button"
			size="sm"
			title="Copy public link"
			onClick={() => void community?.copyLink(item)}
		>
			<Share2Icon />
			Share
		</Button>
	);
};
export const UnpublishButton = ({
	item,
	onRemoved,
}: {
	item: OwnedPublication;
	onRemoved?: () => void;
}) => {
	const community = useCommunity();
	return (
		<AlertDialog>
			<AlertDialogTrigger asChild>
				<Button
					variant="ghost"
					type="button"
					size="sm"
					disabled={community?.isPending}
				>
					<GlobeLockIcon />
					Unpublish
				</Button>
			</AlertDialogTrigger>
			<UnpublishConfirmation item={item} onRemoved={onRemoved} />
		</AlertDialog>
	);
};

export const UnpublishConfirmation = ({
	item,
	onRemoved,
	onCloseAutoFocus,
}: {
	item: OwnedPublication;
	onRemoved?: () => void;
	onCloseAutoFocus?: (event: Event) => void;
}) => {
	const community = useCommunity();
	return (
		<AlertDialogContent size="sm" onCloseAutoFocus={onCloseAutoFocus}>
			<AlertDialogHeader>
				<AlertDialogTitle>Unpublish {item.kind}?</AlertDialogTitle>
				<AlertDialogDescription>
					This removes “{item.build.title}” and its likes from Community
					Loadouts. The link will stop working. Your personal copy stays
					private.
				</AlertDialogDescription>
			</AlertDialogHeader>
			<AlertDialogFooter>
				<AlertDialogCancel>Cancel</AlertDialogCancel>
				<AlertDialogAction
					variant="destructive"
					onClick={async () => {
						const removed = await community?.write({
							action: "unpublish",
							id: item.id,
							revision: item.revision,
						});
						if (removed) {
							toast.success("Publication removed");
							onRemoved?.();
						}
					}}
				>
					Unpublish
				</AlertDialogAction>
			</AlertDialogFooter>
		</AlertDialogContent>
	);
};
