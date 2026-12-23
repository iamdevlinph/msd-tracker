import { Pencil, Trash2 } from "lucide-react";
import { ChecklistBadges } from "@/components/checklist/components/checklist-badges";
import { ChecklistCompletionControls } from "@/components/checklist/components/checklist-completion-controls";
import { ChecklistStatusDisplay } from "@/components/checklist/components/checklist-status";
import {
	CHECKLIST_STATUSES,
	type ChecklistOccurrence,
	formatCountdown,
	isChecklistTask,
	isEventOrSeason,
} from "@/components/checklist/utils/checklist";
import type { ChecklistTask } from "@/components/checklist/utils/checklist-task";
import type { ChecklistViewItem } from "@/components/checklist/utils/checklist-view";
import { Button } from "@/components/ui/button";
import {
	CHECKLIST_KINDS,
	CHECKLIST_MODES,
	CHECKLIST_RECURRENCES,
	type ChecklistDefinition,
} from "@/data/checklist/CHECKLIST_DATA";
import { cn } from "@/lib/utils";

const MAINTENANCE_DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	timeZone: "UTC",
});

const eventRowStyles = {
	[CHECKLIST_RECURRENCES.DAILY]: "from-teal-500/15 hover:border-teal-500/40",
	[CHECKLIST_RECURRENCES.WEEKLY]:
		"from-violet-500/15 hover:border-violet-500/40",
	[CHECKLIST_RECURRENCES.NONE]:
		"from-fuchsia-500/15 hover:border-fuchsia-500/40",
} as const;

type ChecklistItemRowProps = {
	item: ChecklistViewItem;
	now: number;
	onComplete: (key: string) => void;
	onUndo: (key: string) => void;
	onFullComplete: (key: string) => void;
	onFullUndo: (key: string) => void;
	onEdit: (task: ChecklistTask) => void;
	onDelete: (task: ChecklistTask) => void;
	onEditPermanentNote: (definition: ChecklistDefinition) => void;
};

const getAvailabilityCountdown = (
	occurrence: ChecklistOccurrence,
	now: number,
	isUnavailable: boolean,
) => {
	const { availability, nextResetAt } = occurrence;
	if (!availability) return undefined;
	if (isUnavailable) {
		const remaining = formatCountdown(availability.nextOpensAt - now);
		return { label: `Opens in ${remaining}`, text: `in ${remaining}` };
	}
	const resetsBeforeClose =
		nextResetAt !== undefined && nextResetAt < availability.closesAt;
	const boundary = resetsBeforeClose ? nextResetAt : availability.closesAt;
	const remaining = formatCountdown(boundary - now);
	return {
		label: `${resetsBeforeClose ? "Resets" : "Closes"} in ${remaining}`,
		text: remaining,
	};
};

const getCompletedCountdown = (
	item: ChecklistViewItem,
	now: number,
): { label: string; text: string } | undefined => {
	const { definition, occurrence } = item;
	if (occurrence.availability && occurrence.availability.closesAt > now) {
		return getAvailabilityCountdown(occurrence, now, false);
	}
	if (item.fullyCompleted) {
		if (!occurrence.endAt || occurrence.endAt <= now) return undefined;
		const text = formatCountdown(occurrence.endAt - now);
		return { label: `Ends in ${text}`, text };
	}
	let boundary: number | undefined;
	let action: "due" | "ends" | "resets" = "resets";

	if (
		definition.mode === CHECKLIST_MODES.AFTER_COMPLETION &&
		now < occurrence.startAt
	) {
		boundary = occurrence.startAt;
	} else if (occurrence.nextResetAt) {
		boundary = occurrence.nextResetAt;
	} else if (occurrence.endAt) {
		boundary = occurrence.endAt;
		action = isEventOrSeason(definition) ? "ends" : "due";
	}

	if (
		isEventOrSeason(definition) &&
		occurrence.endAt &&
		(!boundary || occurrence.endAt < boundary)
	) {
		boundary = occurrence.endAt;
		action = "ends";
	}
	if (!boundary || boundary <= now) return undefined;

	const remaining = formatCountdown(boundary - now);
	const actionLabel = {
		due: "Due",
		ends: "Ends",
		resets: "Resets",
	}[action];
	return {
		label: `${actionLabel} in ${remaining}`,
		text: remaining,
	};
};

export const ChecklistItemRow = ({
	item,
	now,
	onComplete,
	onUndo,
	onFullComplete,
	onFullUndo,
	onEdit,
	onDelete,
	onEditPermanentNote,
}: ChecklistItemRowProps) => {
	const { definition, occurrence, fullyCompleted, status } = item;
	const customTask = isChecklistTask(definition);
	const notes = definition.maintenanceDateUtc
		? `${MAINTENANCE_DATE_FORMAT.format(Date.parse(definition.maintenanceDateUtc))} maintenance (UTC)`
		: item.notes;
	const completedCountdown =
		status === CHECKLIST_STATUSES.COMPLETED
			? getCompletedCountdown(item, now)
			: undefined;
	const resettingSoonAt =
		status === CHECKLIST_STATUSES.ENDING_SOON &&
		occurrence.nextResetAt !== undefined &&
		(occurrence.endAt === undefined ||
			occurrence.nextResetAt < occurrence.endAt)
			? occurrence.nextResetAt
			: undefined;
	const availabilityCountdown = getAvailabilityCountdown(
		occurrence,
		now,
		status === CHECKLIST_STATUSES.UNAVAILABLE,
	);
	const countdownLabel = fullyCompleted
		? "Fully completed"
		: status === CHECKLIST_STATUSES.COMPLETED
			? "Completed"
			: status === CHECKLIST_STATUSES.OVERDUE
				? "Overdue"
				: status === CHECKLIST_STATUSES.UPCOMING
					? `Starts in ${formatCountdown(occurrence.startAt - now)}`
					: resettingSoonAt !== undefined
						? `Resets in ${formatCountdown(resettingSoonAt - now)}`
						: isEventOrSeason(definition) && occurrence.endAt
							? `Ends in ${formatCountdown(occurrence.endAt - now)}`
							: customTask && occurrence.endAt
								? `Due in ${formatCountdown(occurrence.endAt - now)}`
								: occurrence.nextResetAt
									? `Resets in ${formatCountdown(occurrence.nextResetAt - now)}`
									: "Available now";
	const countdown = fullyCompleted
		? "Fully completed"
		: status === CHECKLIST_STATUSES.COMPLETED
			? "Completed"
			: status === CHECKLIST_STATUSES.UPCOMING
				? `in ${formatCountdown(occurrence.startAt - now)}`
				: countdownLabel.includes(" in ")
					? countdownLabel.slice(countdownLabel.indexOf(" in ") + 4)
					: countdownLabel;
	return (
		<li
			key={`${definition.id}-${occurrence.startAt}`}
			className={cn(
				"group relative flex min-h-14 w-full flex-col items-stretch justify-between overflow-hidden rounded-2xl border bg-card/85 p-2 shadow-sm backdrop-blur-sm transition-all hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center",
				!customTask && "bg-gradient-to-r from-primary/10 via-card/90 to-card",
				definition.kind === CHECKLIST_KINDS.EVENT &&
					eventRowStyles[
						definition.recurrence === CHECKLIST_RECURRENCES.DAILY ||
						definition.recurrence === CHECKLIST_RECURRENCES.WEEKLY
							? definition.recurrence
							: CHECKLIST_RECURRENCES.NONE
					],
				definition.kind === CHECKLIST_KINDS.EVENT &&
					definition.participation === "discord" &&
					"from-[#5865F2]/15 hover:border-[#5865F2]/40",
				status === CHECKLIST_STATUSES.ENDING_SOON &&
					"from-amber-500/15 hover:border-amber-500/40",
				status === CHECKLIST_STATUSES.OVERDUE &&
					"from-destructive/10 hover:border-destructive/40",
				status === CHECKLIST_STATUSES.COMPLETED && "opacity-70",
				(status === CHECKLIST_STATUSES.UNAVAILABLE ||
					(status === CHECKLIST_STATUSES.UPCOMING &&
						definition.kind === CHECKLIST_KINDS.EVENT)) &&
					"opacity-40",
			)}
		>
			<div className="flex w-full min-w-0 flex-1 items-center sm:w-auto">
				<ChecklistCompletionControls
					item={item}
					onComplete={onComplete}
					onFullComplete={onFullComplete}
					onFullUndo={onFullUndo}
					onUndo={onUndo}
				/>
				<div className="mr-2 flex min-w-0 flex-1 items-center gap-1.5 leading-tight">
					<ChecklistBadges definition={definition} />
					<div className="min-w-0 flex-1">
						{definition.noticeUrl ? (
							<a
								className={cn(
									"line-clamp-2 w-fit max-w-full font-semibold underline-offset-4 hover:text-primary focus-visible:outline-none",
									customTask
										? "text-sm sm:text-base"
										: "text-xs sm:text-sm md:text-base",
									status === CHECKLIST_STATUSES.COMPLETED
										? "line-through hover:[text-decoration-line:underline_line-through] focus-visible:[text-decoration-line:underline_line-through]"
										: "hover:underline focus-visible:underline",
								)}
								href={definition.noticeUrl}
								target="_blank"
								rel="noreferrer"
							>
								{definition.title}
							</a>
						) : (
							<span
								className={cn(
									"line-clamp-2 font-semibold",
									customTask
										? "text-sm sm:text-base"
										: "text-xs sm:text-sm md:text-base",
									status === CHECKLIST_STATUSES.COMPLETED && "line-through",
								)}
							>
								{definition.title}
							</span>
						)}
						{notes && (
							<p className="mt-0.5 line-clamp-2 break-words whitespace-pre-line text-xs font-normal text-muted-foreground">
								{notes}
							</p>
						)}
					</div>
				</div>
				{(customTask || definition.kind === CHECKLIST_KINDS.PERMANENT) && (
					<div className="flex shrink-0 items-center gap-1 opacity-60 transition-opacity sm:opacity-0 sm:group-hover:opacity-75 sm:group-focus-within:opacity-100">
						<Button
							aria-label={
								definition.kind === CHECKLIST_KINDS.PERMANENT
									? `Edit notes for ${definition.title}`
									: `Edit ${definition.title}`
							}
							size="icon-xs"
							variant="ghost"
							onClick={() =>
								definition.kind === CHECKLIST_KINDS.PERMANENT
									? onEditPermanentNote(definition)
									: onEdit(definition as ChecklistTask)
							}
						>
							<Pencil />
						</Button>
						{customTask && (
							<Button
								aria-label={`Delete ${definition.title}`}
								size="icon-xs"
								variant="ghost"
								onClick={() => onDelete(definition)}
							>
								<Trash2 className="text-destructive" />
							</Button>
						)}
					</div>
				)}
			</div>
			<ChecklistStatusDisplay
				completedCountdown={completedCountdown}
				countdown={
					status === CHECKLIST_STATUSES.COMPLETED
						? countdown
						: (availabilityCountdown?.text ?? countdown)
				}
				countdownLabel={
					status === CHECKLIST_STATUSES.COMPLETED
						? countdownLabel
						: (availabilityCountdown?.label ?? countdownLabel)
				}
				fullyCompleted={fullyCompleted}
				status={status}
			/>
		</li>
	);
};
