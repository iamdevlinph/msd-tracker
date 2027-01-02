import {
	CloudUploadIcon,
	EllipsisIcon,
	ExternalLinkIcon,
	GlobeIcon,
	GlobeLockIcon,
	HeartIcon,
	Link2Icon,
	LockKeyholeIcon,
	SettingsIcon,
	Share2Icon,
	UploadIcon,
} from "lucide-react";
import { type RefObject, useState } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useCommunity } from "../hooks/use-community";
import {
	type OwnedPublication,
	publicationUrl,
} from "../utils/community-contract";
import { UnpublishConfirmation } from "./public-actions";

type PublicationMenuProps = {
	name: string;
	item?: OwnedPublication;
	hasChanges: boolean;
	disabled?: boolean;
	triggerRef: RefObject<HTMLButtonElement | null>;
	isReviewing: boolean;
	onReview: (copy: boolean) => void;
	onRestoreFocus: (event: Event) => void;
};

export const PublicationMenu = ({
	name,
	item,
	hasChanges,
	disabled,
	triggerRef,
	isReviewing,
	onReview,
	onRestoreFocus,
}: PublicationMenuProps) => {
	const community = useCommunity();
	const [removing, setRemoving] = useState<OwnedPublication | null>(null);
	const status = hasChanges
		? "Unpublished changes"
		: item
			? "Published"
			: "Private";
	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						ref={triggerRef}
						type="button"
						variant="ghost"
						size="sm"
						className="group/sharing pointer-events-auto relative z-10 -my-2 h-9 gap-2 px-0 text-xs hover:bg-transparent max-sm:h-10"
						aria-label={`Sharing options for ${name}, ${status}`}
						title={status}
						disabled={disabled}
					>
						<span
							className={cn(
								"inline-flex items-center gap-1",
								hasChanges
									? "text-amber-700 dark:text-amber-400"
									: item
										? "text-emerald-700 dark:text-emerald-400"
										: "text-muted-foreground",
							)}
						>
							{hasChanges ? (
								<CloudUploadIcon className="size-3.5" />
							) : item ? (
								<GlobeIcon className="size-3.5" />
							) : (
								<LockKeyholeIcon className="size-3.5" />
							)}
							<span className="@max-[17rem]/sharing:hidden">
								{hasChanges ? "Changed" : status}
							</span>
						</span>
						<span className="grid size-7 place-items-center rounded-md border border-input bg-background shadow-xs transition-colors group-data-[state=open]/sharing:border-primary group-data-[state=open]/sharing:bg-accent group-data-[state=open]/sharing:text-primary group-hover/sharing:bg-accent dark:bg-input/30 max-sm:size-8">
							<EllipsisIcon className="size-4.5" />
						</span>
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					align="end"
					collisionPadding={8}
					sideOffset={2}
					className="w-56 max-w-[calc(100vw-1rem)] rounded-lg shadow-lg [&_[role=menuitem]]:min-h-10 max-sm:[&_[role=menuitem]]:min-h-11"
					onCloseAutoFocus={(event) => {
						if (isReviewing || removing) event.preventDefault();
					}}
				>
					<DropdownMenuLabel className="text-xs">
						<span className="flex items-center justify-between gap-2">
							Community Loadouts
							{item && (
								<span className="inline-flex items-center gap-1 font-normal text-muted-foreground">
									<HeartIcon className="size-3.5" />
									{item.likes.toLocaleString()}
									<span className="sr-only"> likes</span>
								</span>
							)}
						</span>
						{(hasChanges || item?.kind === "snapshot") && (
							<span className="mt-1 block font-normal text-muted-foreground">
								{hasChanges ? status : "Updates on save"}
							</span>
						)}
					</DropdownMenuLabel>
					<DropdownMenuSeparator />
					{item ? (
						<>
							<DropdownMenuItem onSelect={() => void community?.copyLink(item)}>
								<Link2Icon /> Copy public link
							</DropdownMenuItem>
							<DropdownMenuItem asChild>
								<a href={publicationUrl(item)} target="_blank" rel="noreferrer">
									<ExternalLinkIcon /> View published
								</a>
							</DropdownMenuItem>
							<DropdownMenuItem onSelect={() => onReview(false)}>
								{hasChanges ? <UploadIcon /> : <SettingsIcon />}
								{hasChanges ? "Publish changes" : "Sharing settings"}
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								variant="destructive"
								disabled={community?.isPending}
								onSelect={() => setRemoving(item)}
							>
								<GlobeLockIcon /> Unpublish
							</DropdownMenuItem>
						</>
					) : (
						<>
							<DropdownMenuItem onSelect={() => onReview(false)}>
								<UploadIcon /> Publish
							</DropdownMenuItem>
							<DropdownMenuItem onSelect={() => onReview(true)}>
								<Share2Icon /> Publish and copy link
							</DropdownMenuItem>
						</>
					)}
				</DropdownMenuContent>
			</DropdownMenu>
			{removing && (
				<AlertDialog
					open
					onOpenChange={(open) => {
						if (!open) setRemoving(null);
					}}
				>
					<UnpublishConfirmation
						item={removing}
						onCloseAutoFocus={onRestoreFocus}
					/>
				</AlertDialog>
			)}
		</>
	);
};
