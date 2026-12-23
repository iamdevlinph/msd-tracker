// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ChecklistItemRow } from "@/components/checklist/components/checklist-item-row";
import { getOccurrence } from "@/components/checklist/utils/checklist";
import type { ChecklistDefinition } from "@/data/checklist/CHECKLIST_DATA";

afterEach(cleanup);

const renderRow = (definition: ChecklistDefinition, completed = false) => {
	const now = Date.parse("2026-07-28T22:00:00Z");
	render(
		<ChecklistItemRow
			now={now}
			item={{
				definition,
				occurrence: getOccurrence(definition, now),
				completionKey: "fixture",
				fullCompletionKey: "fixture:full",
				occurrenceCompleted: completed,
				fullyCompleted: false,
				status: completed ? "completed" : "active",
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

it("shows a UTC maintenance date alongside the known daily reset", () => {
	renderRow({
		id: "fixture-daily",
		title: "Daily gifts",
		kind: "event",
		startAt: "2026-07-27T03:00:00Z",
		recurrence: "daily",
		maintenanceDateUtc: "2026-07-29",
	});

	expect(screen.getByText("Jul 29 maintenance (UTC)")).toBeTruthy();
	expect(screen.getByTitle("Resets in 2h 0m")).toBeTruthy();
	expect(screen.queryByTitle(/^Ends in/)).toBeNull();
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
