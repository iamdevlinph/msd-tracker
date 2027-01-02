import { CURRENT_GAME_VERSION } from "@/constants";

export const CHECKLIST_KINDS = {
	EVENT: "event",
	PERMANENT: "permanent",
	CUSTOM: "custom",
} as const;
export type ChecklistKind =
	(typeof CHECKLIST_KINDS)[keyof typeof CHECKLIST_KINDS];

export const CHECKLIST_RECURRENCES = {
	NONE: "none",
	DAILY: "daily",
	WEEKLY: "weekly",
	INTERVAL_DAYS: "interval_days",
} as const;
export type ChecklistRecurrence =
	(typeof CHECKLIST_RECURRENCES)[keyof typeof CHECKLIST_RECURRENCES];
export const CHECKLIST_RECURRENCE_VALUES = [
	CHECKLIST_RECURRENCES.NONE,
	CHECKLIST_RECURRENCES.DAILY,
	CHECKLIST_RECURRENCES.WEEKLY,
	CHECKLIST_RECURRENCES.INTERVAL_DAYS,
] as const;
export const CHECKLIST_EVENT_RECURRENCE_VALUES = [
	CHECKLIST_RECURRENCES.NONE,
	CHECKLIST_RECURRENCES.DAILY,
	CHECKLIST_RECURRENCES.WEEKLY,
] as const;

export const CHECKLIST_MODES = {
	FIXED: "fixed",
	AFTER_COMPLETION: "after_completion",
} as const;
export type ChecklistMode =
	(typeof CHECKLIST_MODES)[keyof typeof CHECKLIST_MODES];
export const CHECKLIST_MODE_VALUES = [
	CHECKLIST_MODES.FIXED,
	CHECKLIST_MODES.AFTER_COMPLETION,
] as const;

/** Monday-based UTC windows for fixed daily or weekly resets. */
export const CHECKLIST_AVAILABILITY = {
	WEEKDAYS: { startOffsetDays: 0, durationDays: 5 },
	WEEKEND: { startOffsetDays: 5, durationDays: 2 },
} as const;

export type ChecklistDefinition = {
	id: string;
	title: string;
	description?: string;
	noticeTitle?: string;
	noticeUrl?: string;
	kind: ChecklistKind;
	startAt: string;
	/**
	 * Optional UTC anchor for recurring resets after the initial launch. Fixed
	 * daily schedules default to the UTC midnight containing startAt; this value
	 * overrides that anchor when a schedule needs a different reset boundary.
	 */
	recurrenceStartAt?: string;
	/** Availability within a Monday-anchored UTC week, independent of completion resets. */
	weeklyAvailability?: { startOffsetDays: number; durationDays: number };
	endAt?: string;
	recurrence?: ChecklistRecurrence;
	intervalDays?: number;
	mode?: ChecklistMode;
	dueDurationMinutes?: number;
	completionVersion?: string;
	participation?: "discord" | "x";
	seasonal?: boolean;
};

export const PERMANENT_EVENTS: ChecklistDefinition[] = [
	{
		id: "dimensional-rift",
		title: "Dimensional Rift",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2024-01-01T00:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.WEEKLY,
		completionVersion: CURRENT_GAME_VERSION,
	},
	{
		id: "monster-race",
		title: "Race",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2026-12-23T03:00:00.000Z",
		endAt: "2026-12-29T23:59:00.000Z",
		seasonal: true,
	},
	{
		id: "legendary-conquest",
		title: "Legendary Conquest",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2024-01-01T00:00:00.000Z",
		recurrenceStartAt: "2026-11-18T00:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.WEEKLY,
	},
	{
		id: "elemental-sanctum",
		title: "Elemental Sanctum",
		noticeUrl: "https://forum.netmarble.com/stardive_gl/view/8/635",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2026-09-30T03:30:00.000Z",
		weeklyAvailability: CHECKLIST_AVAILABILITY.WEEKEND,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "conquest-daily",
		title: "Conquest",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2024-01-01T00:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "elemental-sanctum-daily-bonus",
		title: "Elemental Sanctum Daily Bonus",
		noticeUrl: "https://forum.netmarble.com/stardive_gl/view/8/635",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2026-09-30T03:30:00.000Z",
		weeklyAvailability: CHECKLIST_AVAILABILITY.WEEKDAYS,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "dispatch",
		title: "Dispatch",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2024-01-01T00:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "request-board",
		title: "Request Board",
		kind: CHECKLIST_KINDS.PERMANENT,
		startAt: "2024-01-01T00:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
];
