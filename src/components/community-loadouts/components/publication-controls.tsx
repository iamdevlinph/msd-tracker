import { zodResolver } from "@hookform/resolvers/zod";
import {
	GlobeIcon,
	HeartIcon,
	LockKeyholeIcon,
	UploadIcon,
} from "lucide-react";
import { nanoid } from "nanoid";
import { useRef, useState } from "react";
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
	normalizeSharingVisibility,
	sharingOptionsSchema,
} from "../utils/sharing-options";
import { CopyPublicLink, UnpublishButton } from "./public-actions";
import { PublicTeam } from "./public-team";
import { PublicationMenu } from "./publication-menu";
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
	onCloseAutoFocus,
}: ControlsProps & {
	review: Review;
	onClose: () => void;
	onCloseAutoFocus: (event: Event) => void;
}) {
	const community = useCommunity();
	const { item, actor, copy } = review;
	const visibility = useAppStore((state) => state.loadoutSharingVisibility);
	const { control, watch, handleSubmit } = useForm({
		resolver: zodResolver(sharingOptionsSchema),
		defaultValues: item?.build.sharing ?? {
			description: "",
			...normalizeSharingVisibility(visibility),
		},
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
			<DialogContent
				onCloseAutoFocus={onCloseAutoFocus}
				className="max-h-[calc(100dvh-2rem)] min-w-0 grid-cols-1 overflow-y-auto"
			>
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
	const triggerRef = useRef<HTMLButtonElement>(null);
	const open = (copy: boolean) => setReview({ copy, item, actor });
	const restoreFocus = (event: Event) => {
		event.preventDefault();
		triggerRef.current?.focus();
	};
	return (
		<>
			{onPublished ? (
				<div className="relative z-10 mt-4 flex flex-wrap items-center gap-1 rounded-lg border p-3 text-xs">
					{!item ? (
						<Label className="mr-auto flex items-center gap-2 text-sm font-medium">
							<Checkbox
								checked={enabled}
								onCheckedChange={(state) => setEnabled(state === true)}
							/>
							Share globally
						</Label>
					) : (
						<>
							<span
								className={cn(
									"mr-auto inline-flex items-center gap-1 font-medium",
									pending
										? "text-amber-700 dark:text-amber-400"
										: "text-emerald-700 dark:text-emerald-400",
								)}
							>
								<GlobeIcon className="size-3.5" />
								{pending ? "Unpublished changes" : "Published"}
							</span>
							<span
								title={`${item.likes} likes`}
								className="mr-1 inline-flex items-center gap-1 text-muted-foreground"
							>
								<HeartIcon className="size-3.5" />
								{item.likes}
							</span>
							<CopyPublicLink item={item} />
						</>
					)}
					{(item || enabled) && (
						<Button
							ref={triggerRef}
							type="button"
							size="sm"
							disabled={disabled}
							onClick={() => open(false)}
						>
							<UploadIcon />
							Save & publish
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
					<p className="w-full text-muted-foreground">
						{item
							? "Update saves your edits privately. Publishing keeps the current link and likes."
							: enabled
								? "Saving keeps a private draft. Review and confirm before sharing."
								: "Only you can see this loadout."}
					</p>
				</div>
			) : (
				<PublicationMenu
					name={source.snapshot?.name ?? source.loadout.name}
					item={item}
					hasChanges={!!pending}
					disabled={disabled}
					triggerRef={triggerRef}
					isReviewing={!!review}
					onReview={open}
					onRestoreFocus={restoreFocus}
				/>
			)}
			{review && (
				<PublishReview
					{...props}
					review={review}
					onClose={() => setReview(null)}
					onCloseAutoFocus={restoreFocus}
				/>
			)}
		</>
	);
}

export const PublicationControls = (props: ControlsProps) => {
	const community = useCommunity();
	if (!community || community.isLoading) return null;
	if (community.sharingDisabled)
		return (
			<span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
				<LockKeyholeIcon className="size-3.5" />
				Sharing off
			</span>
		);
	if (community.hasError)
		return (
			<Button
				className="pointer-events-auto relative z-10 @max-[17rem]/sharing:px-1 @max-[17rem]/sharing:text-xs"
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
				className="pointer-events-auto relative z-10 inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground hover:underline max-sm:min-h-10 max-sm:-my-2"
				href="/account"
				target="_blank"
				rel="noreferrer"
			>
				<LockKeyholeIcon className="size-3.5" />
				<span>
					Sign in<span className="@max-[17rem]/sharing:sr-only"> to share</span>
				</span>
			</a>
		);
	return <SignedInControls {...props} actor={community.account.actor} />;
};
