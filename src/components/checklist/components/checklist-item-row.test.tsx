// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ChecklistItemRow } from "@/components/checklist/components/checklist-item-row";
import {
	getChecklistStatus,
	getOccurrence,
} from "@/components/checklist/utils/checklist";
import type { ChecklistDefinition } from "@/data/checklist/CHECKLIST_DATA";

afterEach(cleanup);

const renderRow = (definition: ChecklistDefinition, completed = false) => {
	const now = Date.parse("2026-07-28T22:00:00Z");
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
