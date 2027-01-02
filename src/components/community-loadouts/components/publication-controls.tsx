import { zodResolver } from "@hookform/resolvers/zod";
import {
	GlobeIcon,
	HeartIcon,
	LockKeyholeIcon,
	Share2Icon,
	UploadIcon,
} from "lucide-react";
import { nanoid } from "nanoid";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { LoadoutSnapshotMetadata } from "@/components/loadout-snapshots/components/loadout-snapshot-metadata";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import { useCommunity, useOwnPublication } from "../hooks/use-community";
import {
	type OwnedPublication,
	publicationUrl,
} from "../utils/community-contract";
import {
	makePublicBuild,
	sourceKey,
	type TeamSource,
} from "../utils/public-build";
import {
	DEFAULT_SHARING,
	sharingOptionsSchema,
} from "../utils/sharing-options";
import { CopyPublicLink, UnpublishButton } from "./public-actions";
import { PublicTeam } from "./public-team";
import { SharingFields } from "./sharing-fields";

type ControlsProps = {
	source: TeamSource;
	disabled?: boolean;
	onPublished?: (sourceId: string) => void;
};
type Review = { item?: OwnedPublication; actor: string; copy: boolean };
function useBuildInventory() {
	const charactersOwned = useAppStore((s) => s.charactersOwned);
	const monsterlingsOwned = useAppStore((s) => s.monsterlingsOwned);
	const monsterlingLinkChainLevels = useAppStore(
		(s) => s.monsterlingLinkChainLevels,
	);
	const artifactsOwned = useAppStore((s) => s.artifactsOwned);
	const elementalSanctum = useAppStore(
		(s) => s.accountProgression.elemental_sanctum,
	);
	return {
		charactersOwned,
		monsterlingsOwned,
		monsterlingLinkChainLevels,
		artifactsOwned,
		elementalSanctum,
	};
}

function PublishReview({
	source,
	onPublished,
	review,
	onClose,
}: ControlsProps & { review: Review; onClose: () => void }) {
	const community = useCommunity();
	const { item, actor, copy } = review;
	const { control, watch, handleSubmit } = useForm({
		resolver: zodResolver(sharingOptionsSchema),
		defaultValues: item?.build.sharing ?? DEFAULT_SHARING,
	});
	const build = makePublicBuild(source, useBuildInventory(), watch());
	const { kind, source_id } = sourceKey(source);
	const changed = JSON.stringify(build) !== JSON.stringify(item?.build);
	const current = useOwnPublication(source);
	const stale =
		current?.id !== item?.id ||
		current?.revision !== item?.revision ||
		actor !== community?.account?.actor;
	const title = item
		? source.snapshot
			? "Update public snapshot"
			: "Publish changes"
		: copy
			? "Publish and copy link"
			: onPublished
				? "Save & publish"
				: `Publish ${kind}`;
	const publish = handleSubmit(async () => {
		if (
			!community?.account ||
			community.isPending ||
			!build ||
			!changed ||
			stale
		)
			return;
		const sourceId = source_id || nanoid();
		const result = await community.write({
			action: "publish",
			source_id: sourceId,
			previous: item ? { id: item.id, revision: item.revision } : null,
			build,
		});
		if (!result?.id) return;
		if (copy) await community.copyLink({ id: result.id, kind });
		else
			toast.success(
				item ? "Published changes" : "Published to Community Loadouts",
			);
		onClose();
		onPublished?.(sourceId);
	});
	return (
		<Dialog
			open
			onOpenChange={(open) => {
				if (!open && !community?.isPending) onClose();
			}}
		>
			<DialogContent className="max-h-[calc(100dvh-2rem)] min-w-0 grid-cols-1 overflow-y-auto">
				<DialogHeader>
					<DialogTitle>{title}?</DialogTitle>
					<DialogDescription className="wrap-anywhere">
						Anyone can see this {kind} on Community Loadouts under{" "}
						<strong>{community?.account?.display_name}</strong>. Your Google
						profile and private notes stay hidden.
					</DialogDescription>
				</DialogHeader>
				<form className="grid min-w-0 gap-4" onSubmit={publish}>
					{stale ? (
						<p role="alert">
							This publication or account changed. Close and review the latest
							version.
						</p>
					) : !build ? (
						<p role="alert">
							Choose three different owned characters and check their gear and
							skills. The title must be 1–160 characters.
						</p>
					) : (
						<div className="grid min-w-0 gap-2 rounded-lg border bg-muted/30 p-3">
							{item && (
								<p className="text-xs wrap-anywhere text-muted-foreground">
									Replacing “{item.build.title}” · {item.likes} likes · First
									published {new Date(item.created_at).toLocaleDateString()}
								</p>
							)}
							<strong className="wrap-anywhere">{build.title}</strong>
							{build.run && (
								<LoadoutSnapshotMetadata {...build.run} showNotes={false} />
							)}
							<PublicTeam build={build} />
						</div>
					)}
					<SharingFields control={control} />
					<p className="text-sm text-muted-foreground">
						Characters, skills, artifacts and Monsterlings are always visible.{" "}
						{source.snapshot
							? "Saving future snapshot edits updates this link immediately. Inventory changes leave the snapshot frozen."
							: "Your personal edits stay private until you publish again."}{" "}
						{item &&
							"The link, likes and first publication date stay the same."}
					</p>
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							disabled={community?.isPending}
							onClick={onClose}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							disabled={!build || stale || !changed || community?.isPending}
						>
							<GlobeIcon />
							{community?.isPending ? "Publishing…" : title}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}

function SignedInControls(props: ControlsProps & { actor: string }) {
	const { source, disabled, onPublished, actor } = props;
	const [review, setReview] = useState<Review | null>(null);
	const [enabled, setEnabled] = useState(false);
	const item = useOwnPublication(source);
	const inventory = useBuildInventory();
	const pending =
		item &&
		JSON.stringify(makePublicBuild(source, inventory, item.build.sharing)) !==
			JSON.stringify(item.build);
	const editor = !!onPublished;
	const open = (copy: boolean) => setReview({ copy, item, actor });
	return (
		<div
			className={cn(
				"relative z-10 flex cursor-auto flex-wrap items-center gap-1 text-xs",
				editor ? "mt-4 rounded-lg border p-3" : "border-t pt-2",
			)}
		>
			{editor && !item ? (
				<Label className="mr-auto flex items-center gap-2 text-sm font-medium">
					<Checkbox
						checked={enabled}
						onCheckedChange={(state) => setEnabled(state === true)}
					/>
					Share globally
				</Label>
			) : (
				<span
					className={cn(
						"mr-auto inline-flex items-center gap-1 font-medium",
						pending
							? "text-amber-700 dark:text-amber-400"
							: item
								? "text-emerald-700 dark:text-emerald-400"
								: "text-muted-foreground",
					)}
				>
					{item ? (
						<GlobeIcon className="size-3.5" />
					) : (
						<LockKeyholeIcon className="size-3.5" />
					)}
					{pending
						? "Unpublished changes"
						: item
							? source.snapshot
								? "Published · Updates on save"
								: "Published"
							: "Private"}
				</span>
			)}
			{item && (
				<span
					title={`${item.likes} likes`}
					className="mr-1 inline-flex items-center gap-1 text-muted-foreground"
				>
					<HeartIcon className="size-3.5" />
					{item.likes}
				</span>
			)}
			{item ? (
				<CopyPublicLink item={item} />
			) : (
				!editor && (
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={disabled}
						onClick={() => open(true)}
					>
						<Share2Icon />
						Share
					</Button>
				)
			)}
			{(!editor || item || enabled) && (
				<Button
					type="button"
					size="sm"
					variant={pending || editor ? "default" : "outline"}
					disabled={disabled}
					onClick={() => open(false)}
				>
					<UploadIcon />
					{editor
						? "Save & publish"
						: pending
							? "Publish changes"
							: item
								? "Sharing settings"
								: "Publish"}
				</Button>
			)}
			{item && (
				<div className="flex w-full flex-wrap items-center justify-between gap-1">
					<a
						className="text-primary underline underline-offset-4"
						href={publicationUrl(item)}
						target="_blank"
						rel="noreferrer"
					>
						View published
					</a>
					<UnpublishButton item={item} />
				</div>
			)}
			{editor && (
				<p className="w-full text-muted-foreground">
					{item
						? "Update saves your edits privately. Publishing keeps the current link and likes."
						: enabled
							? "Saving keeps a private draft. Review and confirm before sharing."
							: "Only you can see this loadout."}
				</p>
			)}
			{review && (
				<PublishReview
					{...props}
					review={review}
					onClose={() => setReview(null)}
				/>
			)}
		</div>
	);
}

export const PublicationControls = (props: ControlsProps) => {
	const community = useCommunity();
	if (!community || community.isLoading) return null;
	if (community.sharingDisabled)
		return (
			<span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
				<LockKeyholeIcon className="size-3.5" />
				Sharing off
			</span>
		);
	if (community.hasError)
		return (
			<Button
				className="relative z-10"
				size="sm"
				variant="ghost"
				type="button"
				onClick={() => void community.retry()}
			>
				Retry sharing
			</Button>
		);
	if (!community.account)
		return (
			<a
				className="relative z-10 inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline"
				href="/account"
				target="_blank"
				rel="noreferrer"
			>
				<LockKeyholeIcon className="size-3.5" />
				Sign in to share
			</a>
		);
	return <SignedInControls {...props} actor={community.account.actor} />;
};
