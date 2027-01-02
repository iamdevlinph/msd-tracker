import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardListIcon, UsersIcon } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { SharingFields } from "@/components/community-loadouts/components/sharing-fields";
import { useCommunity } from "@/components/community-loadouts/hooks/use-community";
import { useSnapshotPublication } from "@/components/community-loadouts/hooks/use-snapshot-publication";
import {
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotTag,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { formatLoadoutSnapshotNameForTag } from "@/components/loadout-snapshots/utils/loadout-snapshot-name";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { preventSearchInputDismissOnEscape } from "@/components/ui/search-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/stores/app-store";
import type {
	LoadoutSnapshot,
	LoadoutSnapshotDetails,
} from "@/stores/loadout-snapshots-slice";
import type { LoadoutOwned } from "@/stores/loadouts-slice";
import {
	type SnapshotFormValues,
	snapshotDetailsFor,
	snapshotFormSchema,
	snapshotFormValues,
} from "../utils/loadout-snapshot-form";
import { replacementProblem } from "../utils/snapshot-build";
import { LoadoutSnapshotTagBadge } from "./loadout-snapshot-tag-badge";
import { SnapshotDetailsFields } from "./snapshot-details-fields";
import { SnapshotLoadoutPicker } from "./snapshot-loadout-picker";

type SnapshotDialogProps = {
	loadout: LoadoutOwned | null;
	snapshot?: LoadoutSnapshot | null;
	onOpenChange: (open: boolean) => void;
	onSubmit: (
		value:
			| { replacementLoadoutId: string }
			| {
					replacementLoadoutId?: string;
					name: string;
					tag: LoadoutSnapshotTag;
					notes: string;
					details: LoadoutSnapshotDetails | null;
			  },
	) => void;
};

const EDIT_TABS = { DETAILS: "details", LOADOUT: "loadout" } as const;

export const LoadoutSnapshotDialog = (props: SnapshotDialogProps) => {
	const pendingId = useCommunity()?.pendingSnapshotId;
	const isSaving = !!props.snapshot && pendingId === props.snapshot.id;
	return (
		<Dialog
			open={!!(props.loadout || props.snapshot)}
			onOpenChange={(open) => {
				if (!isSaving) props.onOpenChange(open);
			}}
		>
			<DialogContent
				aria-busy={isSaving}
				showCloseButton={!isSaving}
				onEscapeKeyDown={preventSearchInputDismissOnEscape}
				className="max-h-[calc(100dvh-2rem)] min-w-0 grid-cols-1 overflow-y-auto p-4 text-foreground sm:max-w-md sm:p-6"
			>
				<SnapshotForm
					key={props.snapshot?.id ?? props.loadout?.id}
					{...props}
					isSaving={isSaving}
				/>
			</DialogContent>
		</Dialog>
	);
};

const SnapshotForm = ({
	loadout,
	snapshot = null,
	onOpenChange,
	onSubmit,
	isSaving,
}: SnapshotDialogProps & { isSaving: boolean }) => {
	const formId = useId();
	const { community, item, busy, save, sharingChanged, control } =
		useSnapshotPublication(snapshot, onSubmit);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const replacement = useAppStore((s) =>
		selectedId ? s.loadouts[selectedId] : undefined,
	);
	const problem = useAppStore((s) =>
		replacement ? replacementProblem(replacement, s) : null,
	);
	const missing = selectedId !== null && (!replacement || !!problem);
	const form = useForm<SnapshotFormValues>({
		resolver: zodResolver(snapshotFormSchema),
		mode: "onChange",
		defaultValues: snapshotFormValues(loadout, snapshot),
	});
	const watchedValues = form.watch();
	const { tag, clear_time: clearTime } = watchedValues;
	const showClear =
		tag === LOADOUT_SNAPSHOT_TAGS.RIFT ||
		tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST ||
		tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
	const { isDirty, dirtyFields } = form.formState;
	const hasRunChanges = Object.keys(dirtyFields).some(
		(field) => field !== "name" && field !== "notes",
	);
	const notesOrSharingOnly =
		!selectedId &&
		!dirtyFields.name &&
		!hasRunChanges &&
		(!!dirtyFields.notes || sharingChanged);
	const onlyNotes = notesOrSharingOnly && !sharingChanged;
	const buildOnly = !!snapshot && !!selectedId && !isDirty;
	const isValid =
		!missing &&
		(buildOnly ||
			(!!snapshot && notesOrSharingOnly) ||
			((!snapshot || isDirty || sharingChanged) &&
				snapshotFormSchema.safeParse(watchedValues).success));
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!isValid || busy) return;
		if (snapshot && notesOrSharingOnly) {
			// Older clears may have no run data. Form defaults are not recorded results.
			const unchangedRun = {
				name: snapshot.name,
				tag: snapshot.tag,
				notes: form.getValues("notes"),
				details: snapshot.details ?? null,
			};
			if (onlyNotes) onSubmit(unchangedRun);
			else void save(unchangedRun);
			return;
		}
		if (buildOnly && selectedId) {
			void save({ replacementLoadoutId: selectedId });
			return;
		}
		const parsed = snapshotFormSchema.safeParse(form.getValues());
		if (!parsed.success) return;
		const value = parsed.data;
		void save({
			...(selectedId && { replacementLoadoutId: selectedId }),
			name:
				snapshot && snapshot.tag !== value.tag
					? formatLoadoutSnapshotNameForTag(value.name, value.tag)
					: value.name.trim(),
			tag: value.tag,
			notes: value.notes,
			details:
				snapshot && !hasRunChanges
					? (snapshot.details ?? null)
					: snapshotDetailsFor(value),
		});
	};
	const details = (
		<form id={formId} className="grid min-w-0 gap-4" onSubmit={submit}>
			<SnapshotDetailsFields
				form={form}
				watchedValues={watchedValues}
				loadout={loadout}
				snapshot={snapshot}
			/>
			{item && (
				<details className="min-w-0 rounded-lg border p-3">
					<summary className="cursor-pointer text-sm font-medium">
						Public sharing settings
					</summary>
					<div className="mt-3 grid gap-4">
						<SharingFields control={control} />
					</div>
				</details>
			)}
		</form>
	);
	return (
		<>
			<DialogHeader className="text-left">
				<DialogTitle className="pr-6 wrap-anywhere">
					{snapshot
						? "Edit loadout snapshot"
						: `${loadout?.name ?? "Loadout"} Snapshot`}
				</DialogTitle>
				<DialogDescription className="flex min-w-0 flex-wrap items-center gap-2">
					<LoadoutSnapshotTagBadge tag={tag} />
					{snapshot && (
						<strong className="min-w-0 font-medium wrap-anywhere text-foreground">
							{watchedValues.name}
						</strong>
					)}
					{snapshot && watchedValues.level && showClear && (
						<small className="text-xs tabular-nums">
							Lv. {watchedValues.level} · {clearTime}
						</small>
					)}
				</DialogDescription>
			</DialogHeader>

			{snapshot ? (
				<Tabs
					inert={isSaving}
					defaultValue={EDIT_TABS.DETAILS}
					className="min-w-0 gap-4"
				>
					<TabsList aria-label="Edit snapshot" className="w-full">
						<TabsTrigger value={EDIT_TABS.DETAILS}>
							<ClipboardListIcon aria-hidden="true" />
							Details
						</TabsTrigger>
						<TabsTrigger value={EDIT_TABS.LOADOUT}>
							<UsersIcon aria-hidden="true" />
							Loadout
							{selectedId && (
								<span
									aria-hidden="true"
									className="size-1.5 rounded-full bg-current"
								/>
							)}
						</TabsTrigger>
					</TabsList>
					<TabsContent
						value={EDIT_TABS.DETAILS}
						forceMount
						className="min-w-0 data-[state=inactive]:hidden"
					>
						{details}
						{replacement && (
							<p className="mt-3 text-sm wrap-anywhere text-muted-foreground">
								Pending loadout change · {replacement.name}
							</p>
						)}
					</TabsContent>
					<TabsContent value={EDIT_TABS.LOADOUT} className="min-w-0">
						<SnapshotLoadoutPicker
							snapshot={snapshot}
							selectedId={selectedId}
							onSelect={setSelectedId}
						/>
						{isDirty && !isValid && !missing && (
							<p className="mt-2 text-sm text-destructive" role="alert">
								Check the required fields in Details.
							</p>
						)}
					</TabsContent>
				</Tabs>
			) : (
				details
			)}
			{missing && (
				<p role="alert" className="text-sm text-destructive">
					The selected loadout is no longer available. Choose another loadout or
					undo the selection.
				</p>
			)}
			{item ? (
				<p className="rounded-md bg-muted p-3 text-sm">
					{onlyNotes
						? "Only your private notes will change."
						: "Saving updates this public snapshot immediately. Its link and likes stay the same. Notes stay private."}
				</p>
			) : snapshot && community && !busy && !community.account ? (
				<p className="text-sm text-muted-foreground">
					This save only changes your personal copy.{" "}
					{community.hasError
						? "Community Loadouts is unavailable."
						: "Sign in to update public snapshots."}
				</p>
			) : null}
			<DialogFooter className="flex-row flex-wrap justify-end">
				<Button
					type="button"
					variant="outline"
					disabled={isSaving}
					onClick={() => onOpenChange(false)}
				>
					Cancel
				</Button>
				<Button type="submit" form={formId} disabled={!isValid || busy}>
					{isSaving
						? "Saving…"
						: item
							? onlyNotes
								? "Save private notes"
								: "Save & update public snapshot"
							: snapshot
								? "Save changes"
								: "Create snapshot"}
				</Button>
			</DialogFooter>
		</>
	);
};

type CreateLoadoutSnapshotDialogProps = Omit<
	SnapshotDialogProps,
	"snapshot" | "onSubmit"
> & {
	onCreate: (
		name: string,
		tag: LoadoutSnapshotTag,
		notes: string,
		details: LoadoutSnapshotDetails | null,
	) => void;
};
export const CreateLoadoutSnapshotDialog = ({
	onCreate,
	...props
}: CreateLoadoutSnapshotDialogProps) => (
	<LoadoutSnapshotDialog
		{...props}
		onSubmit={(value) => {
			if ("name" in value)
				onCreate(value.name, value.tag, value.notes, value.details);
		}}
	/>
);
