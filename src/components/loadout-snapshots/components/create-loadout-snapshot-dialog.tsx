import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardListIcon, UsersIcon } from "lucide-react";
import { type FormEvent, useId, useState } from "react";
import { useForm } from "react-hook-form";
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

export const LoadoutSnapshotDialog = (props: SnapshotDialogProps) => (
	<Dialog
		open={!!(props.loadout || props.snapshot)}
		onOpenChange={props.onOpenChange}
	>
		<DialogContent
			onEscapeKeyDown={preventSearchInputDismissOnEscape}
			className="max-h-[calc(100dvh-2rem)] min-w-0 grid-cols-1 overflow-y-auto p-4 text-foreground sm:max-w-md sm:p-6"
		>
			<SnapshotForm key={props.snapshot?.id ?? props.loadout?.id} {...props} />
		</DialogContent>
	</Dialog>
);

const SnapshotForm = ({
	loadout,
	snapshot = null,
	onOpenChange,
	onSubmit,
}: SnapshotDialogProps) => {
	const formId = useId();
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
	const { isDirty } = form.formState;
	const buildOnly = !!snapshot && !!selectedId && !isDirty;
	const isValid =
		!missing &&
		(buildOnly ||
			((!snapshot || isDirty) &&
				snapshotFormSchema.safeParse(watchedValues).success));
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!isValid) return;
		if (buildOnly && selectedId) {
			onSubmit({ replacementLoadoutId: selectedId });
			return;
		}
		const parsed = snapshotFormSchema.safeParse(form.getValues());
		if (!parsed.success) return;
		const value = parsed.data;
		onSubmit({
			...(selectedId && { replacementLoadoutId: selectedId }),
			name:
				snapshot && snapshot.tag !== value.tag
					? formatLoadoutSnapshotNameForTag(value.name, value.tag)
					: value.name.trim(),
			tag: value.tag,
			notes: value.notes,
			details: snapshotDetailsFor(value),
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
				<Tabs defaultValue={EDIT_TABS.DETAILS} className="min-w-0 gap-4">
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
			<DialogFooter className="flex-row flex-wrap justify-end">
				<Button
					type="button"
					variant="outline"
					onClick={() => onOpenChange(false)}
				>
					Cancel
				</Button>
				<Button type="submit" form={formId} disabled={!isValid}>
					{snapshot ? "Save changes" : "Create snapshot"}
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
