// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ChecklistItemRow } from "@/components/checklist/components/checklist-item-row";
import {
	getChecklistStatus,
	getOccurrence,
} from "@/components/checklist/utils/checklist";
import {
	CHECKLIST_AVAILABILITY,
	type ChecklistDefinition,
} from "@/data/checklist/CHECKLIST_DATA";

afterEach(cleanup);

const renderRow = (
	definition: ChecklistDefinition,
	completed = false,
	now = Date.parse("2026-07-28T22:00:00Z"),
) => {
	const occurrence = getOccurrence(definition, now);
	const status = getChecklistStatus(definition, occurrence, now, completed);
	if (status === "expired") throw new Error("Expired rows are hidden");
	render(
		<ChecklistItemRow
			now={now}
			item={{
				definition,
				occurrence,
				completionKey: "fixture",
				fullCompletionKey: "fixture:full",
				occurrenceCompleted: completed,
				fullyCompleted: false,
				status,
			}}
			onComplete={vi.fn()}
			onUndo={vi.fn()}
			onFullComplete={vi.fn()}
			onFullUndo={vi.fn()}
			onEdit={vi.fn()}
			onDelete={vi.fn()}
			onEditPermanentNote={vi.fn()}
		/>,
	);
};

const midnightEvent = {
	id: "fixture-midnight",
	title: "Winter missions",
	kind: "event",
	startAt: "2026-07-27T03:00:00Z",
	endAt: "2026-07-29T00:00:00Z",
	recurrence: "none",
} satisfies ChecklistDefinition;

it("shows the midnight countdown without a maintenance subtitle", () => {
	renderRow(midnightEvent);

	expect(screen.getByTitle("Ends in 2h 0m")).toBeTruthy();
	expect(screen.queryByText(/maintenance \(UTC\)/)).toBeNull();
});

it.each([
	{
		badge: "Weekdays",
		window: CHECKLIST_AVAILABILITY.WEEKDAYS,
		now: "2026-07-28T22:00:00Z",
		countdown: "Resets in 2h 0m",
		disabled: false,
	},
	{
		badge: "Weekdays",
		window: CHECKLIST_AVAILABILITY.WEEKDAYS,
		now: "2026-08-01T00:00:00Z",
		countdown: "Opens in 2d 0h",
		disabled: true,
	},
	{
		badge: "Weekend",
		window: CHECKLIST_AVAILABILITY.WEEKEND,
		now: "2026-07-28T22:00:00Z",
		countdown: "Opens in 3d 2h",
		disabled: true,
	},
])("shows Event and $badge with the correct controls at $now", ({
	badge,
	window,
	now,
	countdown,
	disabled,
}) => {
	renderRow(
		{
			...midnightEvent,
			recurrence: "daily",
			weeklyAvailability: window,
			endAt: "2026-08-10T00:00:00Z",
		},
		false,
		Date.parse(now),
	);

	expect(screen.getByText("Event")).toBeTruthy();
	expect(screen.getByText(badge)).toBeTruthy();
	expect(screen.queryByText("Daily")).toBeNull();
	expect(screen.getByTitle(countdown)).toBeTruthy();
	const controls = screen.getAllByRole("button");
	expect(controls).toHaveLength(2);
	for (const button of controls) {
		expect(button.hasAttribute("disabled")).toBe(disabled);
	}
});

it("waits for a midweek launch before applying weekday availability", () => {
	renderRow({
		...midnightEvent,
		startAt: "2026-07-29T03:00:00Z",
		endAt: "2026-08-10T00:00:00Z",
		recurrence: "daily",
		weeklyAvailability: CHECKLIST_AVAILABILITY.WEEKDAYS,
	});

	expect(screen.getByTitle("Starts in 5h 0m")).toBeTruthy();
});

it.each([
	false,
	true,
])("honors an event deadline before the next weekday reset (completed %s)", (completed) => {
	renderRow(
		{
			...midnightEvent,
			recurrence: "daily",
			weeklyAvailability: CHECKLIST_AVAILABILITY.WEEKDAYS,
			endAt: "2026-07-28T23:00:00Z",
		},
		completed,
	);

	expect(screen.getByTitle("Ends in 1h 0m")).toBeTruthy();
});

it.each([
	false,
	true,
])("shows a daily reset before the closing date (completed %s)", (completed) => {
	renderRow(
		{
			...midnightEvent,
			recurrence: "daily",
			endAt: "2026-07-30T00:00:00Z",
		},
		completed,
	);

	expect(screen.getByTitle("Resets in 2h 0m")).toBeTruthy();
	expect(screen.queryByTitle(/^Ends in/)).toBeNull();
});

it.each([
	false,
	true,
])("shows the end when it coincides with a daily reset (completed %s)", (completed) => {
	renderRow({ ...midnightEvent, recurrence: "daily" }, completed);

	expect(screen.getByTitle("Ends in 2h 0m")).toBeTruthy();
	expect(screen.queryByTitle(/^Resets in/)).toBeNull();
});

it.each([
	false,
	true,
])("labels the seasonal close even when completed (%s)", (completed) => {
	renderRow(
		{
			id: "fixture-season",
			title: "Timed challenge",
			kind: "permanent",
			startAt: "2026-07-27T03:00:00Z",
			endAt: "2026-07-28T23:00:00Z",
			seasonal: true,
		},
		completed,
	);

	expect(screen.getByTitle("Ends in 1h 0m")).toBeTruthy();
});
