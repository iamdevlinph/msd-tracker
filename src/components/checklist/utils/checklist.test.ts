import { describe, expect, it } from "vitest";
import {
	formatCountdown,
	fullCompletionKey,
	getChecklistStatus,
	getOccurrence,
	occurrenceKey,
	sortChecklistItems,
} from "@/components/checklist/utils/checklist";
import type { ChecklistDefinition } from "@/data/checklist/CHECKLIST_DATA";
import type { ChecklistTask } from "@/stores/checklist-slice";

const daily: ChecklistDefinition = {
	id: "daily",
	title: "Daily",
	kind: "permanent",
	startAt: "2024-01-01T00:00:00.000Z",
	recurrence: "daily",
};

describe("checklist schedule utilities", () => {
	it("moves daily and weekly activities at exact UTC reset boundaries", () => {
		const dailyOccurrence = getOccurrence(
			daily,
			Date.parse("2024-01-02T00:00:00.000Z"),
		);
		expect(dailyOccurrence).toEqual({
			startAt: Date.parse("2024-01-02T00:00:00.000Z"),
			endAt: undefined,
			nextResetAt: Date.parse("2024-01-03T00:00:00.000Z"),
		});

		const weeklyOccurrence = getOccurrence(
			{ ...daily, recurrence: "weekly" },
			Date.parse("2024-01-08T00:00:00.000Z"),
		);
		expect(weeklyOccurrence.startAt).toBe(
			Date.parse("2024-01-08T00:00:00.000Z"),
		);
	});

	it("advances recurring event keys while preserving expiry", () => {
		const event: ChecklistDefinition = {
			id: "limited-event",
			title: "Limited event",
			kind: "event",
			startAt: "2024-01-01T00:00:00.000Z",
			endAt: "2024-01-03T00:00:00.000Z",
			recurrence: "daily",
		};
		const first = getOccurrence(event, Date.parse("2024-01-01T12:00:00.000Z"));
		const second = getOccurrence(event, Date.parse("2024-01-02T00:00:00.000Z"));

		expect(second.startAt).toBe(Date.parse("2024-01-02T00:00:00.000Z"));
		expect(second.endAt).toBe(Date.parse("2024-01-03T00:00:00.000Z"));
		expect(second.nextResetAt).toBe(Date.parse("2024-01-03T00:00:00.000Z"));
		expect(occurrenceKey(event, first.startAt)).not.toBe(
			occurrenceKey(event, second.startAt),
		);
		expect(
			getChecklistStatus(
				event,
				getOccurrence(event, Date.parse("2024-01-03T00:00:00.000Z")),
				Date.parse("2024-01-03T00:00:00.000Z"),
				true,
			),
		).toBe("expired");
	});

	it("advances weekly event occurrences without producing invalid resets", () => {
		const event: ChecklistDefinition = {
			id: "weekly-event",
			title: "Weekly event",
			kind: "event",
			startAt: "2024-01-01T00:00:00.000Z",
			endAt: "2024-01-22T00:00:00.000Z",
			recurrence: "weekly",
		};
		const occurrence = getOccurrence(
			event,
			Date.parse("2024-01-15T00:00:00.000Z"),
		);

		expect(occurrence.startAt).toBe(Date.parse("2024-01-15T00:00:00.000Z"));
		expect(occurrence.endAt).toBe(Date.parse("2024-01-22T00:00:00.000Z"));
		expect(occurrence.nextResetAt).toBe(Date.parse("2024-01-22T00:00:00.000Z"));
		expect(Number.isNaN(occurrence.nextResetAt)).toBe(false);
	});

	it("supports fixed N-day and rolling recurrence", () => {
		const intervalTask: ChecklistDefinition = {
			...daily,
			recurrence: "interval_days",
			intervalDays: 3,
		};
		expect(
			getOccurrence(intervalTask, Date.parse("2024-01-08T12:00:00.000Z"))
				.startAt,
		).toBe(Date.parse("2024-01-07T00:00:00.000Z"));

		expect(
			getOccurrence(
				{ ...intervalTask, mode: "after_completion" },
				Date.parse("2024-01-06T00:00:00.000Z"),
				Date.parse("2024-01-05T12:00:00.000Z"),
			).startAt,
		).toBe(Date.parse("2024-01-08T12:00:00.000Z"));
		expect(
			getOccurrence(
				{ ...intervalTask, mode: "after_completion" },
				Date.parse("2024-01-20T00:00:00.000Z"),
			).startAt,
		).toBe(Date.parse("2024-01-01T00:00:00.000Z"));
	});

	it("applies due durations to one-off custom tasks", () => {
		const task: ChecklistDefinition = {
			...daily,
			kind: "custom",
			recurrence: "none",
			dueDurationMinutes: 120,
		};

		expect(getOccurrence(task).endAt).toBe(
			Date.parse(task.startAt) + 120 * 60_000,
		);
	});

	it("warns about incomplete fixed resets using the ending-soon threshold", () => {
		const weekly: ChecklistDefinition = {
			...daily,
			title: "Weekly activity",
			recurrence: "weekly",
		};
		const warningStart = Date.parse("2026-10-25T00:00:00.000Z");
		const resetAt = Date.parse("2026-10-26T00:00:00.000Z");
		const statusAt = (
			definition: ChecklistDefinition,
			now: number,
			completed = false,
			thresholdHours = 24,
		) =>
			getChecklistStatus(
				definition,
				getOccurrence(definition, now),
				now,
				completed,
				thresholdHours,
			);

		expect(getOccurrence(weekly, warningStart).nextResetAt).toBe(resetAt);
		expect(statusAt(weekly, warningStart - 1)).toBe("active");
		expect(statusAt(weekly, warningStart)).toBe("ending-soon");
		expect(statusAt(weekly, warningStart, true)).toBe("completed");
		expect(statusAt(weekly, warningStart, false, 5)).toBe("active");
		expect(statusAt(weekly, resetAt - 5 * 3_600_000, false, 5)).toBe(
			"ending-soon",
		);
		expect(statusAt(weekly, resetAt)).toBe("active");
		expect(statusAt(daily, resetAt - 3_600_000, false, 5)).toBe("ending-soon");

		const recurringEvent: ChecklistDefinition = {
			...weekly,
			id: "recurring-event",
			kind: "event",
			endAt: "2026-11-02T00:00:00.000Z",
		};
		expect(statusAt(recurringEvent, warningStart)).toBe("ending-soon");
		expect(statusAt(recurringEvent, warningStart, true)).toBe("completed");
		expect(
			statusAt(
				{
					...daily,
					startAt: "2026-10-25T00:00:00.000Z",
					mode: "after_completion",
				},
				Date.parse("2026-10-25T19:00:00.000Z"),
			),
		).toBe("active");
	});

	it("derives boundary statuses without stored status strings", () => {
		const event: ChecklistDefinition = {
			id: "event",
			title: "Event",
			kind: "event",
			startAt: "2024-01-01T00:00:00.000Z",
			endAt: "2024-01-02T00:00:00.000Z",
		};
		const occurrence = getOccurrence(event);
		expect(
			getChecklistStatus(
				event,
				occurrence,
				Date.parse("2023-12-31T23:59:00.000Z"),
			),
		).toBe("upcoming");
		expect(
			getChecklistStatus(
				event,
				occurrence,
				Date.parse("2024-01-01T00:00:00.000Z"),
				false,
				1,
			),
		).toBe("active");
		expect(
			getChecklistStatus(
				event,
				occurrence,
				Date.parse("2024-01-01T23:30:00.000Z"),
				false,
				1,
			),
		).toBe("ending-soon");
		expect(
			getChecklistStatus(
				event,
				occurrence,
				Date.parse("2024-01-02T00:00:00.000Z"),
			),
		).toBe("expired");

		const custom = { ...event, kind: "custom" as const };
		expect(
			getChecklistStatus(
				custom,
				occurrence,
				Date.parse("2024-01-02T00:00:00.000Z"),
			),
		).toBe("overdue");
	});

	it("formats minute, hour, and day countdown boundaries", () => {
		expect(formatCountdown(59 * 60_000)).toBe("59m");
		expect(formatCountdown(60 * 60_000)).toBe("1h 0m");
		expect(formatCountdown(24 * 60 * 60_000)).toBe("1d 0h");
		expect(formatCountdown(7 * 24 * 60 * 60_000 + 13 * 60 * 60_000)).toBe(
			"7d 13h",
		);
	});

	it("isolates custom completions after a schedule version changes", () => {
		const task = {
			...daily,
			kind: "custom",
			scheduleVersion: 1,
		} as ChecklistTask;
		const first = occurrenceKey(task, Date.parse(task.startAt));
		const revisedTask: ChecklistTask = { ...task, scheduleVersion: 2 };
		const next = occurrenceKey(revisedTask, Date.parse(task.startAt));
		expect(first).not.toBe(next);
	});

	it("uses stable version-aware full-event completion keys", () => {
		const officialEvent = { ...daily, kind: "event" as const };
		const playerEvent = {
			...officialEvent,
			scheduleVersion: 2,
		} as ChecklistTask;

		expect(fullCompletionKey(officialEvent)).toBe("daily:full");
		expect(fullCompletionKey(playerEvent)).toBe("daily:v2:full");
	});

	it("prefers player schedule versions over official completion versions", () => {
		const official = {
			...daily,
			completionVersion: "1.3.0",
		};
		expect(occurrenceKey(official, 0)).toBe(
			"daily:v1.3.0:1970-01-01T00:00:00.000Z",
		);
		expect(fullCompletionKey(official)).toBe("daily:v1.3.0:full");

		const player = {
			...official,
			kind: "custom" as const,
			scheduleVersion: 3,
		};
		expect(occurrenceKey(player, 0)).toBe("daily:v3:1970-01-01T00:00:00.000Z");
		expect(fullCompletionKey(player)).toBe("daily:v3:full");
	});

	it("sorts incomplete items first, then kind, recurrence, and title", () => {
		const item = (
			title: string,
			kind: ChecklistDefinition["kind"],
			recurrence: ChecklistDefinition["recurrence"],
			status: "active" | "completed" = "active",
		) => ({
			status,
			definition: { ...daily, title, kind, recurrence },
			occurrence: { startAt: 0 },
		});
		const sorted = sortChecklistItems([
			item("Completed event", "event", "weekly", "completed"),
			item("Custom other B", "custom", "none"),
			item("Permanent daily", "permanent", "daily"),
			item("Event other", "event", "none"),
			item("Custom daily", "custom", "daily"),
			item("Event daily", "event", "daily"),
			item("Permanent weekly", "permanent", "weekly"),
			item("Custom other A", "custom", "interval_days"),
			item("Event weekly", "event", "weekly"),
			item("Completed permanent", "permanent", "weekly", "completed"),
		]);

		expect(sorted.map(({ definition }) => definition.title)).toEqual([
			"Event weekly",
			"Event daily",
			"Event other",
			"Permanent weekly",
			"Permanent daily",
			"Custom daily",
			"Custom other A",
			"Custom other B",
			"Completed event",
			"Completed permanent",
		]);
	});

	it("orders event timing within the same kind and recurrence group", () => {
		const event = (
			title: string,
			status: "upcoming" | "active" | "expired",
			startAt: number,
			endAt?: number,
			maintenanceDateUtc?: ChecklistDefinition["maintenanceDateUtc"],
		) => ({
			status,
			definition: {
				...daily,
				title,
				kind: "event" as const,
				recurrence: "none" as const,
				maintenanceDateUtc,
			},
			occurrence: { startAt, endAt },
		});

		const sorted = sortChecklistItems([
			event("Expired Zebra", "expired", 0, 10),
			event("Expired Alpha", "expired", 0, 20),
			event("Active without end", "active", 3),
			event("Active late", "active", 1, 300),
			event("With maintenance", "active", 1, undefined, "2026-07-29"),
			event("Later deadline", "active", 1, Date.parse("2026-08-01T00:00:00Z")),
			event("Upcoming late", "upcoming", 200),
			event("Active early", "active", 2, 100),
			event("Upcoming Zebra", "upcoming", 50),
			event("Upcoming Alpha", "upcoming", 50),
		]);

		expect(sorted.map(({ definition }) => definition.title)).toEqual([
			"Upcoming Alpha",
			"Upcoming Zebra",
			"Upcoming late",
			"Active early",
			"Active late",
			"With maintenance",
			"Later deadline",
			"Active without end",
			"Expired Alpha",
			"Expired Zebra",
		]);
	});
});
