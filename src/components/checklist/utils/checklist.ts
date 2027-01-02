import type { ChecklistTask } from "@/components/checklist/utils/checklist-task";
import {
	CHECKLIST_AVAILABILITY,
	CHECKLIST_KINDS,
	CHECKLIST_MODES,
	CHECKLIST_RECURRENCES,
	type ChecklistDefinition,
	type ChecklistRecurrence,
} from "@/data/checklist/CHECKLIST_DATA";

export const CHECKLIST_STATUSES = {
	UPCOMING: "upcoming",
	UNAVAILABLE: "unavailable",
	ACTIVE: "active",
	ENDING_SOON: "ending-soon",
	COMPLETED: "completed",
	EXPIRED: "expired",
	OVERDUE: "overdue",
} as const;
export type ChecklistStatus =
	(typeof CHECKLIST_STATUSES)[keyof typeof CHECKLIST_STATUSES];

export const isChecklistCompletedSectionStatus = (status: ChecklistStatus) =>
	status === CHECKLIST_STATUSES.COMPLETED;

const DAY = 86_400_000;
const WEEK = 7 * DAY;

export const isEventOrSeason = (definition: ChecklistDefinition) =>
	definition.kind === CHECKLIST_KINDS.EVENT || definition.seasonal === true;

export type ChecklistOccurrence = {
	startAt: number;
	endAt?: number;
	nextResetAt?: number;
	availability?: { opensAt: number; closesAt: number; nextOpensAt: number };
};

const getCompletionVersion = (definition: ChecklistDefinition) =>
	"scheduleVersion" in definition &&
	typeof definition.scheduleVersion === "number"
		? definition.scheduleVersion
		: definition.completionVersion;

const getInterval = (recurrence: ChecklistRecurrence, intervalDays = 1) => {
	if (recurrence === CHECKLIST_RECURRENCES.WEEKLY) return WEEK;
	if (recurrence === CHECKLIST_RECURRENCES.INTERVAL_DAYS)
		return intervalDays * DAY;
	return DAY;
};

const getWeeklyAvailability = (definition: ChecklistDefinition) =>
	definition.mode !== CHECKLIST_MODES.AFTER_COMPLETION &&
	(definition.recurrence === CHECKLIST_RECURRENCES.DAILY ||
		definition.recurrence === CHECKLIST_RECURRENCES.WEEKLY)
		? definition.weeklyAvailability
		: undefined;

const matchesWeeklyAvailability = (
	definition: ChecklistDefinition,
	preset: NonNullable<ChecklistDefinition["weeklyAvailability"]>,
) => {
	const window = getWeeklyAvailability(definition);
	return (
		window?.startOffsetDays === preset.startOffsetDays &&
		window.durationDays === preset.durationDays
	);
};

export const isWeekdayChecklistDefinition = (definition: ChecklistDefinition) =>
	matchesWeeklyAvailability(definition, CHECKLIST_AVAILABILITY.WEEKDAYS);

export const isWeekendChecklistDefinition = (definition: ChecklistDefinition) =>
	matchesWeeklyAvailability(definition, CHECKLIST_AVAILABILITY.WEEKEND);

const getUtcMidnight = (timestamp: number) => {
	const date = new Date(timestamp);
	date.setUTCHours(0, 0, 0, 0);
	return date.getTime();
};

const getUtcWeekStart = (timestamp: number) => {
	const midnight = getUtcMidnight(timestamp);
	const daysSinceMonday = (new Date(midnight).getUTCDay() + 6) % 7;
	return midnight - daysSinceMonday * DAY;
};

export function occurrenceKey(
	definition: ChecklistDefinition,
	startAt: number,
	completions?: Record<string, number>,
) {
	const version = getCompletionVersion(definition);
	const versionPrefix = version === undefined ? "" : `v${version}:`;
	const start = new Date(startAt).toISOString();
	const key = `${definition.id}:${versionPrefix}${start}`;
	if (
		!definition.seasonal ||
		version !== undefined ||
		!completions ||
		completions[key]
	) {
		return key;
	}

	// Race used to include the game build. Reuse the saved key for this window
	// so Undo removes the original check, including after a Drive restore.
	const prefix = `${definition.id}:v`;
	const suffix = `:${start}`;
	return (
		Object.keys(completions).find(
			(savedKey) => savedKey.startsWith(prefix) && savedKey.endsWith(suffix),
		) ?? key
	);
}

export function fullCompletionKey(definition: ChecklistDefinition) {
	const version = getCompletionVersion(definition);
	const versionPrefix = version === undefined ? "" : `v${version}:`;
	return `${definition.id}:${versionPrefix}full`;
}

export function latestCompletion(
	definition: ChecklistDefinition,
	completions: Record<string, number>,
) {
	const version = getCompletionVersion(definition);
	const versionPrefix = version === undefined ? "" : `v${version}:`;
	const prefix = `${definition.id}:${versionPrefix}`;
	return Object.entries(completions)
		.filter(([key]) => key.startsWith(prefix) && !key.endsWith(":full"))
		.sort(([, a], [, b]) => b - a)[0];
}

export function getOccurrence(
	definition: ChecklistDefinition,
	now = Date.now(),
	completedAt?: number,
): ChecklistOccurrence {
	const start = Date.parse(definition.startAt);
	const recurrence = definition.recurrence ?? CHECKLIST_RECURRENCES.NONE;
	if (recurrence === CHECKLIST_RECURRENCES.NONE) {
		return {
			startAt: start,
			endAt: definition.endAt
				? Date.parse(definition.endAt)
				: definition.dueDurationMinutes
					? start + definition.dueDurationMinutes * 60_000
					: undefined,
		};
	}

	const interval = getInterval(recurrence, definition.intervalDays);
	let occurrenceStart = start;
	let nextResetAt: number | undefined;
	const recurrenceStart = definition.recurrenceStartAt
		? Date.parse(definition.recurrenceStartAt)
		: recurrence === CHECKLIST_RECURRENCES.DAILY &&
				definition.mode !== CHECKLIST_MODES.AFTER_COMPLETION
			? getUtcMidnight(start)
			: start;
	if (definition.mode === CHECKLIST_MODES.AFTER_COMPLETION) {
		occurrenceStart = completedAt ? completedAt + interval : start;
	} else if (now >= start) {
		const cycle = Math.floor((now - recurrenceStart) / interval);
		occurrenceStart = Math.max(start, recurrenceStart + cycle * interval);
		nextResetAt = recurrenceStart + (cycle + 1) * interval;
	}

	const window = getWeeklyAvailability(definition);
	let availability: ChecklistOccurrence["availability"];
	if (window && now >= start) {
		const cycleStart = getUtcWeekStart(now);
		const opensAt = cycleStart + window.startOffsetDays * DAY;
		const closesAt = opensAt + window.durationDays * DAY;
		availability = {
			opensAt: Math.max(start, opensAt),
			closesAt,
			nextOpensAt: now < opensAt ? opensAt : opensAt + WEEK,
		};
	}

	return {
		startAt: occurrenceStart,
		...(availability && { availability }),
		endAt:
			definition.kind === CHECKLIST_KINDS.EVENT && definition.endAt
				? Date.parse(definition.endAt)
				: definition.dueDurationMinutes
					? occurrenceStart + definition.dueDurationMinutes * 60_000
					: undefined,
		nextResetAt: nextResetAt ?? occurrenceStart + interval,
	};
}

export function getChecklistStatus(
	definition: ChecklistDefinition,
	occurrence: ChecklistOccurrence,
	now = Date.now(),
	completed = false,
	thresholdHours = 24,
): ChecklistStatus {
	if (
		isEventOrSeason(definition) &&
		occurrence.endAt !== undefined &&
		now >= occurrence.endAt
	) {
		return CHECKLIST_STATUSES.EXPIRED;
	}
	const { availability } = occurrence;
	if (
		availability &&
		(now < availability.opensAt || now >= availability.closesAt)
	) {
		return CHECKLIST_STATUSES.UNAVAILABLE;
	}
	if (completed) return CHECKLIST_STATUSES.COMPLETED;
	if (now < occurrence.startAt) return CHECKLIST_STATUSES.UPCOMING;
	if (occurrence.endAt !== undefined && now >= occurrence.endAt) {
		return definition.kind === CHECKLIST_KINDS.CUSTOM
			? CHECKLIST_STATUSES.OVERDUE
			: CHECKLIST_STATUSES.EXPIRED;
	}
	if (
		isEventOrSeason(definition) &&
		occurrence.endAt !== undefined &&
		occurrence.endAt - now <= thresholdHours * 3_600_000
	) {
		return CHECKLIST_STATUSES.ENDING_SOON;
	}
	if (availability) {
		const nextBoundary = Math.min(
			availability.closesAt,
			occurrence.nextResetAt ?? availability.closesAt,
		);
		return nextBoundary - now <= thresholdHours * 3_600_000
			? CHECKLIST_STATUSES.ENDING_SOON
			: CHECKLIST_STATUSES.ACTIVE;
	}
	if (
		definition.mode !== CHECKLIST_MODES.AFTER_COMPLETION &&
		occurrence.nextResetAt !== undefined &&
		occurrence.nextResetAt > now &&
		occurrence.nextResetAt - now <= thresholdHours * 3_600_000
	) {
		return CHECKLIST_STATUSES.ENDING_SOON;
	}
	return CHECKLIST_STATUSES.ACTIVE;
}

export function formatCountdown(milliseconds: number) {
	const seconds = Math.max(0, Math.floor(milliseconds / 1000));
	const days = Math.floor(seconds / 86400);
	const hours = Math.floor((seconds % 86400) / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	if (days) return `${days}d ${hours}h`;
	if (hours) return `${hours}h ${minutes}m`;
	return `${minutes}m`;
}

export function sortChecklistItems<
	T extends {
		status: ChecklistStatus;
		definition: ChecklistDefinition;
		occurrence: ChecklistOccurrence;
	},
>(items: T[]) {
	const kindRank: Record<ChecklistDefinition["kind"], number> = {
		[CHECKLIST_KINDS.EVENT]: 0,
		[CHECKLIST_KINDS.PERMANENT]: 1,
		[CHECKLIST_KINDS.CUSTOM]: 2,
	};
	const recurrenceRank: Record<ChecklistRecurrence, number> = {
		[CHECKLIST_RECURRENCES.WEEKLY]: 0,
		[CHECKLIST_RECURRENCES.DAILY]: 1,
		[CHECKLIST_RECURRENCES.NONE]: 2,
		[CHECKLIST_RECURRENCES.INTERVAL_DAYS]: 2,
	};
	const getRecurrenceRank = (definition: ChecklistDefinition) =>
		recurrenceRank[
			isWeekendChecklistDefinition(definition)
				? CHECKLIST_RECURRENCES.WEEKLY
				: (definition.recurrence ?? CHECKLIST_RECURRENCES.NONE)
		];
	const getEventSortTime = (item: T) => {
		if (item.status === CHECKLIST_STATUSES.UPCOMING)
			return item.occurrence.startAt;
		if (
			item.status !== CHECKLIST_STATUSES.ACTIVE &&
			item.status !== CHECKLIST_STATUSES.ENDING_SOON
		)
			return undefined;
		return item.occurrence.endAt;
	};
	return [...items].sort((a, b) => {
		const completionOrder =
			Number(isChecklistCompletedSectionStatus(a.status)) -
			Number(isChecklistCompletedSectionStatus(b.status));
		if (completionOrder) return completionOrder;
		const kindOrder = kindRank[a.definition.kind] - kindRank[b.definition.kind];
		if (kindOrder) return kindOrder;
		const recurrenceOrder =
			getRecurrenceRank(a.definition) - getRecurrenceRank(b.definition);
		if (recurrenceOrder) return recurrenceOrder;
		if (
			a.definition.kind === CHECKLIST_KINDS.EVENT &&
			b.definition.kind === CHECKLIST_KINDS.EVENT
		) {
			const upcomingOrder =
				Number(b.status === CHECKLIST_STATUSES.UPCOMING) -
				Number(a.status === CHECKLIST_STATUSES.UPCOMING);
			if (upcomingOrder) return upcomingOrder;
			const aTime = getEventSortTime(a);
			const bTime = getEventSortTime(b);
			if (aTime !== bTime) {
				if (aTime === undefined) return 1;
				if (bTime === undefined) return -1;
				return aTime - bTime;
			}
		}
		return a.definition.title.localeCompare(b.definition.title);
	});
}

export const isChecklistTask = (
	definition: ChecklistDefinition,
): definition is ChecklistTask =>
	("scheduleVersion" in definition &&
		typeof definition.scheduleVersion === "number") ||
	("source" in definition && definition.source === "user");
