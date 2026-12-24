// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChecklistPage } from "@/components/checklist/components/checklist-page";
import type { ChecklistDefinition } from "@/data/checklist/CHECKLIST_DATA";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { useAppStore } from "@/stores/app-store";
import { defaultChecklistPreferences } from "@/stores/checklist-slice";

const event = vi.fn();

const { permanentEvents, eventsData } = vi.hoisted(() => ({
	permanentEvents: [
		{
			id: "fixture-rift",
			title: "Fixture Rift",
			kind: "permanent",
			startAt: "2024-01-01T00:00:00.000Z",
			recurrence: "weekly",
		},
		{
			id: "fixture-monster-race",
			title: "Fixture Monster Race",
			kind: "permanent",
			startAt: "2026-07-20T00:00:00.000Z",
			seasonal: true,
		},
		{
			id: "fixture-conquest-weekly",
			title: "Fixture Conquest Weekly",
			kind: "permanent",
			startAt: "2024-01-01T00:00:00.000Z",
			recurrence: "weekly",
		},
		{
			id: "fixture-conquest",
			title: "Fixture Conquest",
			kind: "permanent",
			startAt: "2024-01-01T00:00:00.000Z",
			recurrence: "daily",
		},
		{
			id: "fixture-dispatch",
			title: "Fixture Dispatch",
			kind: "permanent",
			startAt: "2024-01-01T00:00:00.000Z",
			recurrence: "daily",
		},
		{
			id: "fixture-request-board",
			title: "Fixture Request Board",
			kind: "permanent",
			startAt: "2024-01-01T00:00:00.000Z",
			recurrence: "daily",
		},
	] satisfies ChecklistDefinition[],
	eventsData: [
		{
			id: "fixture-gulgak",
			title: "Fixture Gulgak",
			noticeUrl:
				"https://forum.netmarble.com/stardive_gl/view/6/548#:~:text=Fixture%20Gulgak",
			kind: "event",
			startAt: "2026-07-15T00:00:00.000Z",
			endAt: "2026-07-28T23:59:00.000Z",
			recurrence: "daily",
			participation: "discord",
		},
		{
			id: "fixture-ice",
			title: "Fixture Ice",
			kind: "event",
			startAt: "2026-07-22T00:00:00.000Z",
			endAt: "2026-07-28T23:59:00.000Z",
			recurrence: "none",
		},
		{
			id: "fixture-daily-event",
			title: "Fixture Daily Event",
			kind: "event",
			startAt: "2026-07-22T00:00:00.000Z",
			endAt: "2026-08-28T23:59:00.000Z",
			recurrence: "daily",
		},
		{
			id: "fixture-weekly-event",
			title: "Fixture Weekly Event",
			kind: "event",
			startAt: "2026-07-22T00:00:00.000Z",
			endAt: "2026-08-28T23:59:00.000Z",
			recurrence: "weekly",
		},
	] satisfies ChecklistDefinition[],
}));

vi.mock("@/data/checklist/CHECKLIST_DATA", async (importOriginal) => ({
	...(await importOriginal<typeof import("@/data/checklist/CHECKLIST_DATA")>()),
	PERMANENT_EVENTS: permanentEvents,
}));
vi.mock("@/data/events/EVENTS_DATA", () => ({ EVENTS_DATA: eventsData }));

vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event }),
}));

describe("ChecklistPage", () => {
	beforeEach(() => {
		vi.spyOn(Date, "now").mockReturnValue(
			Date.parse("2026-07-27T00:30:00.000Z"),
		);
		useAppStore.setState({
			checklistTasks: {},
			checklistCompletions: {},
			checklistPermanentNotes: {},
			checklistPreferences: defaultChecklistPreferences,
			isHydrated: true,
		});
	});

	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		event.mockReset();
	});

	it("keeps a versioned Race check until undo and saves the next check by window", () => {
		const oldWindow =
			"fixture-monster-race:vv1.04.00 p0 r10:abc e0:2026-06-20T00:00:00.000Z";
		const currentWindow =
			"fixture-monster-race:vv1.05.00 p0 r11:def e0:2026-07-20T00:00:00.000Z";
		const previousCheck = Date.parse("2026-06-21T00:00:00.000Z");
		useAppStore.setState({
			checklistCompletions: {
				[oldWindow]: previousCheck,
				[currentWindow]: Date.now(),
			},
		});

		render(<ChecklistPage />);
		fireEvent.click(
			screen.getByRole("button", {
				name: "Mark Fixture Monster Race incomplete",
			}),
		);
		expect(useAppStore.getState().checklistCompletions).toEqual({
			[oldWindow]: previousCheck,
		});
		fireEvent.click(
			screen.getByRole("button", {
				name: "Mark Fixture Monster Race complete",
			}),
		);
		expect(useAppStore.getState().checklistCompletions).toEqual({
			[oldWindow]: previousCheck,
			"fixture-monster-race:2026-07-20T00:00:00.000Z": Date.now(),
		});
	});

	it("keeps weekend tasks visible and disables completion outside their window", () => {
		const weekend = {
			id: "fixture-weekend",
			title: "Fixture Weekend Activity",
			kind: "permanent",
			startAt: "2026-07-27T00:00:00.000Z",
			recurrence: "daily",
			weeklyAvailability: { startOffsetDays: 5, durationDays: 2 },
		} satisfies ChecklistDefinition;
		(permanentEvents as ChecklistDefinition[]).push(weekend);
		try {
			const weekdayPage = render(<ChecklistPage />);
			const weekdayRow = screen
				.getByText(weekend.title)
				.closest("li") as HTMLElement;
			expect(within(weekdayRow).getByText("Weekend")).toBeTruthy();
			expect(screen.getAllByText("Weekend")).toHaveLength(1);
			expect(screen.queryByText("Saturday–Sunday (UTC)")).toBeNull();
			expect(within(weekdayRow).getByText("in 4d 23h")).toBeTruthy();
			expect(within(weekdayRow).getByTitle("Opens in 4d 23h")).toBeTruthy();
			expect(
				within(weekdayRow)
					.getByRole("button", { name: `Mark ${weekend.title} complete` })
					.hasAttribute("disabled"),
			).toBe(true);
			weekdayPage.unmount();

			vi.spyOn(Date, "now").mockReturnValue(
				Date.parse("2026-08-01T00:00:00.000Z"),
			);
			const saturdayPage = render(<ChecklistPage />);
			const weekendRow = screen
				.getByText(weekend.title)
				.closest("li") as HTMLElement;
			const completeButton = within(weekendRow).getByRole("button", {
				name: `Mark ${weekend.title} complete`,
			});
			expect(completeButton.hasAttribute("disabled")).toBe(false);
			expect(within(weekendRow).getByTitle("Resets in 1d 0h")).toBeTruthy();
			fireEvent.click(completeButton);
			expect(
				screen.getByRole("button", {
					name: `Mark ${weekend.title} incomplete`,
				}),
			).toBeTruthy();
			expect(within(weekendRow).getByTitle("Resets in 1d 0h")).toBeTruthy();
			saturdayPage.unmount();

			vi.spyOn(Date, "now").mockReturnValue(
				Date.parse("2026-08-02T00:00:00.000Z"),
			);
			render(<ChecklistPage />);
			const sundayRow = screen
				.getByText(weekend.title)
				.closest("li") as HTMLElement;
			expect(within(sundayRow).getByText("Weekend")).toBeTruthy();
			expect(within(sundayRow).getByTitle("Closes in 1d 0h")).toBeTruthy();
			const sundayCompleteButton = within(sundayRow).getByRole("button", {
				name: `Mark ${weekend.title} complete`,
			});
			expect(sundayCompleteButton.hasAttribute("disabled")).toBe(false);
			fireEvent.click(sundayCompleteButton);
			expect(
				screen.getByRole("button", {
					name: `Mark ${weekend.title} incomplete`,
				}),
			).toBeTruthy();
			expect(
				Object.keys(useAppStore.getState().checklistCompletions).filter((key) =>
					key.startsWith(`${weekend.id}:`),
				),
			).toHaveLength(2);
		} finally {
			permanentEvents.pop();
		}
	});

	it("filters categories and toggles the current occurrence", () => {
		render(<ChecklistPage />);

		expect(screen.getByText("Fixture Rift")).toBeTruthy();
		expect(screen.getByText("Fixture Conquest Weekly")).toBeTruthy();
		expect(screen.getByText("Fixture Conquest")).toBeTruthy();
		const allFilter = screen.getByRole("button", { name: "All" });
		expect(allFilter.getAttribute("data-size")).toBe("default");
		expect(allFilter.parentElement?.className).toContain("flex-wrap");
		const toolbar =
			allFilter.parentElement?.parentElement?.parentElement?.parentElement;
		expect(toolbar?.className).toContain("flex-col");
		expect(toolbar?.className).toContain("sm:flex-row");
		expect(toolbar?.className).toContain("sm:justify-between");
		expect(
			screen
				.getByRole("button", { name: "Checklist settings" })
				.getAttribute("data-size"),
		).toBe("default");
		expect(
			screen
				.getByRole("button", { name: "Add item" })
				.getAttribute("data-size"),
		).toBe("default");
		expect(
			screen.getByRole("button", { name: "Add item" }).className,
		).toContain("sm:w-auto");
		expect(
			allFilter.parentElement?.parentElement?.parentElement?.contains(
				screen.getByRole("button", { name: "Add item" }),
			),
		).toBe(true);
		expect(
			allFilter.parentElement?.parentElement?.parentElement?.contains(
				screen.getByRole("button", { name: "Checklist settings" }),
			),
		).toBe(false);
		expect(
			screen.getByRole("button", { name: "Checklist settings" }).parentElement
				?.parentElement,
		).toBe(toolbar);

		const conquestRow = screen.getByText("Fixture Conquest").closest("li");
		expect(conquestRow).toBeTruthy();
		expect(within(conquestRow as HTMLElement).getByText("Daily")).toBeTruthy();
		const requestBoardRow = screen
			.getByText("Fixture Request Board")
			.closest("li");
		expect(requestBoardRow).toBeTruthy();
		expect(
			within(requestBoardRow as HTMLElement).getByText("Daily"),
		).toBeTruthy();
		const completeButton = within(conquestRow as HTMLElement).getByRole(
			"button",
			{ name: "Mark Fixture Conquest complete" },
		);
		expect(screen.queryByTestId("checklist-completed-divider")).toBeNull();
		expect(
			within(conquestRow as HTMLElement).queryByRole("button", {
				name: "Mark Fixture Conquest fully complete",
			}),
		).toBeNull();
		expect(completeButton.querySelector(".lucide-check")).toBeTruthy();
		fireEvent.click(completeButton);
		expect(screen.getByTestId("checklist-completed-divider").textContent).toBe(
			"Completed",
		);
		expect(conquestRow?.parentElement?.lastElementChild).toBe(conquestRow);
		const undoButton = within(conquestRow as HTMLElement).getByRole("button", {
			name: "Mark Fixture Conquest incomplete",
		});
		expect(undoButton.querySelector(".lucide-undo-2")).toBeTruthy();
		const completedBadge = within(conquestRow as HTMLElement).getByTitle(
			"Completed",
		);
		const countdownBadge = within(conquestRow as HTMLElement).getByTitle(
			"Resets in 23h 30m",
		);
		expect(completedBadge.querySelector(".lucide-check")).toBeTruthy();
		expect(countdownBadge.nextElementSibling).toBe(completedBadge);
		expect(
			within(conquestRow as HTMLElement).getByText("23h 30m"),
		).toBeTruthy();
		expect(event).toHaveBeenLastCalledWith(ANALYTICS_EVENTS.CHECKLIST_COMPLETE);
		fireEvent.click(undoButton);
		expect(screen.queryByTestId("checklist-completed-divider")).toBeNull();
		expect(event).toHaveBeenLastCalledWith(ANALYTICS_EVENTS.CHECKLIST_UNDO);

		const anomalyRow = screen.getByText("Fixture Gulgak").closest("li");
		expect(anomalyRow).toBeTruthy();
		expect(within(anomalyRow as HTMLElement).getByText("Event")).toBeTruthy();
		expect(within(anomalyRow as HTMLElement).getByText("Daily")).toBeTruthy();
		expect(
			within(anomalyRow as HTMLElement)
				.getByRole("group", {
					name: "Fixture Gulgak completion controls",
				})
				.getAttribute("data-slot"),
		).toBe("button-group");
		expect(
			within(anomalyRow as HTMLElement)
				.getByRole("button", {
					name: "Mark Fixture Gulgak fully complete",
				})
				.querySelector(".lucide-check-check"),
		).toBeTruthy();

		const oneTimeEventRow = screen.getByText("Fixture Ice").closest("li");
		expect(
			within(oneTimeEventRow as HTMLElement).queryByRole("group", {
				name: "Fixture Ice completion controls",
			}),
		).toBeNull();
		expect(
			within(oneTimeEventRow as HTMLElement).queryByRole("button", {
				name: "Mark Fixture Ice complete",
			}),
		).toBeNull();
		expect(
			within(oneTimeEventRow as HTMLElement)
				.getByRole("button", {
					name: "Mark Fixture Ice fully complete",
				})
				.querySelector(".lucide-check-check"),
		).toBeTruthy();

		const eventsFilter = screen.getByRole("button", { name: "Events" });
		expect(eventsFilter.getAttribute("aria-pressed")).toBe("false");
		fireEvent.click(eventsFilter);
		expect(eventsFilter.getAttribute("aria-pressed")).toBe("true");
		expect(screen.getByText("Fixture Gulgak")).toBeTruthy();
		expect(screen.queryByText("Fixture Rift")).toBeNull();
	});

	it("links official event notices and leaves unlinked titles plain", () => {
		render(<ChecklistPage />);

		const linkedTitle = screen.getByRole("link", { name: "Fixture Gulgak" });
		expect(linkedTitle.getAttribute("href")).toBe(
			"https://forum.netmarble.com/stardive_gl/view/6/548#:~:text=Fixture%20Gulgak",
		);
		expect(linkedTitle.getAttribute("target")).toBe("_blank");
		expect(linkedTitle.getAttribute("rel")).toBe("noreferrer");
		expect(screen.getByText("Fixture Ice").tagName).toBe("SPAN");
	});

	it("fully completes an event without losing its occurrence completion", () => {
		render(<ChecklistPage />);

		const anomalyRow = screen.getByText("Fixture Gulgak").closest("li");
		const row = within(anomalyRow as HTMLElement);
		fireEvent.click(
			row.getByRole("button", {
				name: "Mark Fixture Gulgak complete",
			}),
		);
		fireEvent.click(
			row.getByRole("button", {
				name: "Mark Fixture Gulgak fully complete",
			}),
		);

		const occurrenceButton = row.getByRole("button", {
			name: "Mark Fixture Gulgak incomplete",
		});
		expect(occurrenceButton.hasAttribute("disabled")).toBe(true);
		expect(occurrenceButton.getAttribute("aria-pressed")).toBe("true");
		expect(
			row
				.getByRole("button", {
					name: "Mark Fixture Gulgak not fully complete",
				})
				.querySelector(".lucide-undo-2"),
		).toBeTruthy();
		expect(
			row.getByTitle("Fully completed").querySelector(".lucide-check-check"),
		).toBeTruthy();
		expect(row.getByTitle("Ends in 1d 23h")).toBeTruthy();
		expect(useAppStore.getState().checklistCompletions).toMatchObject({
			"fixture-gulgak:2026-07-27T00:00:00.000Z": expect.any(Number),
			"fixture-gulgak:full": expect.any(Number),
		});
		expect(event).toHaveBeenLastCalledWith(
			ANALYTICS_EVENTS.CHECKLIST_FULL_COMPLETE,
		);

		fireEvent.click(
			row.getByRole("button", {
				name: "Mark Fixture Gulgak not fully complete",
			}),
		);

		expect(
			row
				.getByRole("button", {
					name: "Mark Fixture Gulgak incomplete",
				})
				.hasAttribute("disabled"),
		).toBe(false);
		expect(row.getByTitle("Completed")).toBeTruthy();
		expect(
			useAppStore.getState().checklistCompletions["fixture-gulgak:full"],
		).toBeUndefined();
		expect(event).toHaveBeenLastCalledWith(
			ANALYTICS_EVENTS.CHECKLIST_FULL_UNDO,
		);
	});

	it("fully completes and undoes a non-daily event", () => {
		render(<ChecklistPage />);

		const row = within(
			screen.getByText("Fixture Ice").closest("li") as HTMLElement,
		);
		fireEvent.click(
			row.getByRole("button", {
				name: "Mark Fixture Ice fully complete",
			}),
		);

		expect(useAppStore.getState().checklistCompletions).toMatchObject({
			"fixture-ice:full": expect.any(Number),
		});
		expect(event).toHaveBeenLastCalledWith(
			ANALYTICS_EVENTS.CHECKLIST_FULL_COMPLETE,
		);

		fireEvent.click(
			row.getByRole("button", {
				name: "Mark Fixture Ice not fully complete",
			}),
		);
		expect(
			useAppStore.getState().checklistCompletions["fixture-ice:full"],
		).toBeUndefined();
		expect(event).toHaveBeenLastCalledWith(
			ANALYTICS_EVENTS.CHECKLIST_FULL_UNDO,
		);
	});

	it("shows the next reset or end beside completed status", () => {
		vi.mocked(Date.now).mockReturnValue(Date.parse("2026-07-28T23:58:00.000Z"));
		useAppStore.setState({
			checklistTasks: {
				rolling: {
					id: "rolling",
					title: "Rolling task",
					kind: "custom",
					startAt: "2026-07-27T00:00:00.000Z",
					recurrence: "daily",
					mode: "after_completion",
					scheduleVersion: 1,
				},
				"one-time-event": {
					id: "one-time-event",
					title: "One-time player event",
					kind: "event",
					source: "user",
					startAt: "2026-07-27T00:00:00.000Z",
					endAt: "2026-07-29T00:58:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
				"one-time-task": {
					id: "one-time-task",
					title: "One-time task",
					kind: "custom",
					startAt: "2026-07-27T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
			},
			checklistCompletions: {
				"fixture-conquest:2026-07-28T00:00:00.000Z": Date.parse(
					"2026-07-28T01:00:00.000Z",
				),
				"fixture-gulgak:2026-07-28T00:00:00.000Z": Date.parse(
					"2026-07-28T01:00:00.000Z",
				),
				"rolling:v1:2026-07-27T00:00:00.000Z": Date.parse(
					"2026-07-28T00:00:00.000Z",
				),
				"one-time-event:v1:2026-07-27T00:00:00.000Z": Date.parse(
					"2026-07-28T01:00:00.000Z",
				),
				"one-time-task:v1:2026-07-27T00:00:00.000Z": Date.parse(
					"2026-07-28T01:00:00.000Z",
				),
			},
		});

		render(<ChecklistPage />);

		expect(
			within(
				screen.getByText("Fixture Conquest").closest("li") as HTMLElement,
			).getByTitle("Resets in 2m"),
		).toBeTruthy();
		expect(
			within(
				screen.getByText("Rolling task").closest("li") as HTMLElement,
			).getByTitle("Resets in 2m"),
		).toBeTruthy();
		expect(
			within(
				screen.getByText("One-time player event").closest("li") as HTMLElement,
			).getByTitle("Ends in 1h 0m"),
		).toBeTruthy();
		const playerEventRow = within(
			screen.getByText("One-time player event").closest("li") as HTMLElement,
		);
		expect(
			playerEventRow.queryByRole("group", {
				name: "One-time player event completion controls",
			}),
		).toBeNull();
		expect(
			playerEventRow.queryByRole("button", {
				name: "Mark One-time player event complete",
			}),
		).toBeNull();
		expect(
			playerEventRow.getByRole("button", {
				name: "Mark One-time player event fully complete",
			}),
		).toBeTruthy();
		expect(
			within(
				screen.getByText("Fixture Gulgak").closest("li") as HTMLElement,
			).getByTitle("Ends in 1m"),
		).toBeTruthy();
		expect(
			within(
				screen.getByText("One-time task").closest("li") as HTMLElement,
			).getByTitle("Completed"),
		).toBeTruthy();
	});

	it("hides disabled category filters and returns an active filter to All", () => {
		render(<ChecklistPage />);

		fireEvent.click(screen.getByRole("button", { name: "Permanent" }));
		expect(
			screen
				.getByRole("button", { name: "Permanent" })
				.getAttribute("aria-pressed"),
		).toBe("true");
		fireEvent.click(screen.getByRole("button", { name: "Checklist settings" }));
		fireEvent.click(screen.getByLabelText("Permanent"));
		fireEvent.click(screen.getByLabelText("Events"));
		fireEvent.click(screen.getByLabelText("Custom"));
		fireEvent.click(screen.getByRole("button", { name: "Done" }));

		expect(screen.queryByRole("button", { name: "Permanent" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Events" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Custom" })).toBeNull();
		expect(
			screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed"),
		).toBe("true");
		expect(screen.getByText("No ongoing or upcoming items.")).toBeTruthy();
		expect(
			screen.getByText("Check back later for new schedules."),
		).toBeTruthy();
	});

	it("persists fully completed visibility from settings", () => {
		vi.spyOn(Date, "now").mockReturnValue(321);
		useAppStore.setState({ backupUpdatedAt: 0 });
		render(<ChecklistPage />);

		fireEvent.click(screen.getByRole("button", { name: "Checklist settings" }));
		expect(screen.queryByLabelText("Show Expired")).toBeNull();
		const fullyCompleted = screen.getByLabelText("Show fully completed");
		expect(fullyCompleted.getAttribute("data-state")).toBe("checked");
		fireEvent.click(fullyCompleted);

		expect(useAppStore.getState().checklistPreferences.showFullyCompleted).toBe(
			false,
		);
		expect(useAppStore.getState().backupUpdatedAt).toBe(321);
	});

	it("shows compact upcoming rows and inline custom-task actions", () => {
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				endingSoonHours: 5,
			},
			checklistTasks: {
				future: {
					id: "future",
					title: "Future task",
					notes: "Bring the strongest team.\nCheck equipment first.",
					kind: "custom",
					startAt: "2026-07-28T00:30:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
				"player-event": {
					id: "player-event",
					title: "Player event",
					notes: "Claim rewards before the event ends.",
					kind: "event",
					source: "user",
					startAt: "2026-07-26T00:00:00.000Z",
					endAt: "2026-08-01T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
			},
		});

		render(<ChecklistPage />);

		const seasonalBadge = within(
			screen.getByText("Fixture Monster Race").closest("li") as HTMLElement,
		).getByText("Seasonal");
		expect(seasonalBadge.style.backgroundColor).toBe("rgb(22, 163, 74)");
		expect(seasonalBadge.style.color).toBe("rgb(255, 255, 255)");
		expect(
			within(
				screen.getByText("Fixture Rift").closest("li") as HTMLElement,
			).queryByText("Seasonal"),
		).toBeNull();
		expect(
			within(
				screen.getByText("Fixture Gulgak").closest("li") as HTMLElement,
			).getByText("Discord", { selector: "span" }),
		).toBeTruthy();
		expect(seasonalBadge.className).not.toContain("amber");

		const discordRow = screen.getByText("Fixture Gulgak").closest("li");
		expect(discordRow?.className).toContain("from-[#5865F2]/15");
		expect(discordRow?.className).not.toContain("from-teal-500/15");
		expect(
			within(discordRow as HTMLElement).getByText("Event").className,
		).toContain("bg-fuchsia-700/80");
		expect(
			within(discordRow as HTMLElement).getByText("Daily").className,
		).toContain("bg-teal-700/70");

		const dailyEventRow = screen.getByText("Fixture Daily Event").closest("li");
		expect(dailyEventRow?.className).toContain("from-teal-500/15");
		const weeklyEventRow = screen
			.getByText("Fixture Weekly Event")
			.closest("li");
		expect(weeklyEventRow?.className).toContain("from-violet-500/15");
		expect(
			within(weeklyEventRow as HTMLElement).getByText("Weekly").className,
		).toContain("bg-violet-700/70");
		const oneTimeEventRow = screen.getByText("Fixture Ice").closest("li");
		expect(oneTimeEventRow?.className).toContain("from-fuchsia-500/15");

		const futureRow = screen.getByText("Future task").closest("li");
		expect(futureRow).toBeTruthy();
		expect(futureRow?.className).not.toContain("opacity-40");
		expect(futureRow?.className).toContain("flex-col");
		expect(futureRow?.className).toContain("sm:flex-row");
		expect(futureRow?.lastElementChild?.className).toContain("self-end");
		expect(futureRow?.lastElementChild?.className).toContain("sm:mt-0");
		expect(within(futureRow as HTMLElement).getByText("Custom")).toBeTruthy();
		expect(
			within(futureRow as HTMLElement).getByText(
				"Bring the strongest team. Check equipment first.",
			).className,
		).toContain("line-clamp-2");
		expect(within(futureRow as HTMLElement).getByText("in 1d 0h")).toBeTruthy();
		expect(
			within(futureRow as HTMLElement).getByRole("button", {
				name: "Edit Future task",
			}),
		).toBeTruthy();
		expect(
			within(futureRow as HTMLElement).getByRole("button", {
				name: "Delete Future task",
			}),
		).toBeTruthy();

		const playerEventRow = screen.getByText("Player event").closest("li");
		expect(playerEventRow).toBeTruthy();
		expect(
			within(playerEventRow as HTMLElement).getByText(
				"Claim rewards before the event ends.",
			).className,
		).toContain("line-clamp-2");
		expect(
			within(playerEventRow as HTMLElement)
				.getByRole("button", { name: "Delete Player event" })
				.querySelector(".lucide-trash-2")?.classList,
		).toContain("text-destructive");
		expect(
			within(futureRow as HTMLElement)
				.getByRole("button", { name: "Delete Future task" })
				.querySelector(".lucide-trash-2")?.classList,
		).toContain("text-destructive");
		expect(
			screen.queryByRole("button", { name: "Delete Fixture Gulgak" }),
		).toBeNull();

		fireEvent.click(
			within(playerEventRow as HTMLElement).getByRole("button", {
				name: "Delete Player event",
			}),
		);
		expect(
			screen.getByRole("heading", { name: "Delete “Player event”?" }),
		).toBeTruthy();
		expect(
			screen.getByText(
				"This removes the event and all of its completion records. This cannot be undone.",
			),
		).toBeTruthy();
		expect(screen.getByRole("button", { name: "Delete event" })).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		fireEvent.click(
			within(futureRow as HTMLElement).getByRole("button", {
				name: "Delete Future task",
			}),
		);
		expect(
			screen.getByRole("heading", { name: "Delete “Future task”?" }),
		).toBeTruthy();
		expect(
			screen.getByText(
				"This removes the task and all of its completion records. This cannot be undone.",
			),
		).toBeTruthy();
		expect(screen.getByRole("button", { name: "Delete task" })).toBeTruthy();
	});

	it("shows the reset countdown instead of the later expiry for recurring events", () => {
		vi.mocked(Date.now).mockReturnValue(Date.parse("2026-07-28T10:00:00.000Z"));
		render(<ChecklistPage />);

		const weeklyEventRow = screen
			.getByText("Fixture Weekly Event")
			.closest("li");
		const countdown = within(weeklyEventRow as HTMLElement).getByTitle(
			"Resets in 14h 0m",
		);
		expect(weeklyEventRow?.className).toContain("from-amber-500/15");
		expect(countdown.className).toContain("bg-amber-500");
	});

	it("highlights an incomplete weekly reset with the existing amber styles", () => {
		vi.mocked(Date.now).mockReturnValue(Date.parse("2026-10-25T10:00:00.000Z"));
		render(<ChecklistPage />);

		const weeklyRow = screen.getByText("Fixture Conquest Weekly").closest("li");
		const weekly = within(weeklyRow as HTMLElement);
		expect(weeklyRow?.className).toContain("from-amber-500/15");
		expect(weeklyRow?.className).toContain("hover:border-amber-500/40");
		expect(weekly.getByTitle("Resets in 14h 0m").className).toContain(
			"bg-amber-500",
		);

		fireEvent.click(
			weekly.getByRole("button", {
				name: "Mark Fixture Conquest Weekly complete",
			}),
		);
		expect(weeklyRow?.className).not.toContain("from-amber-500/15");
		expect(weekly.getByTitle("Completed").className).toContain(
			"bg-emerald-600",
		);
	});

	it("prioritizes ending-soon and overdue row treatments", () => {
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				endingSoonHours: 48,
			},
			checklistTasks: {
				overdue: {
					id: "overdue",
					title: "Overdue task",
					kind: "custom",
					startAt: "2026-07-25T00:00:00.000Z",
					endAt: "2026-07-26T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
			},
		});

		render(<ChecklistPage />);

		const endingSoonRow = screen.getByText("Fixture Gulgak").closest("li");
		expect(endingSoonRow?.className).toContain("from-amber-500/15");
		expect(endingSoonRow?.className).not.toContain("from-[#5865F2]/15");
		expect(endingSoonRow?.className).toContain("hover:border-amber-500/40");

		const overdueRow = screen.getByText("Overdue task").closest("li");
		expect(overdueRow?.className).toContain("from-destructive/10");
		expect(overdueRow?.className).toContain("hover:border-destructive/40");
	});

	it("adds, limits, displays, and clears permanent notes", async () => {
		render(<ChecklistPage />);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Edit notes for Fixture Conquest",
			}),
		);
		expect(
			screen.getByRole("heading", { name: "Notes for Fixture Conquest" }),
		).toBeTruthy();
		const notes = screen.getByLabelText("Notes");
		fireEvent.change(notes, { target: { value: "Unsaved draft" } });
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		fireEvent.click(
			screen.getByRole("button", {
				name: "Edit notes for Fixture Conquest",
			}),
		);
		const reopenedNotes = screen.getByLabelText("Notes");
		expect(reopenedNotes).toHaveProperty("value", "");
		expect(reopenedNotes.getAttribute("maxLength")).toBe("500");
		fireEvent.change(reopenedNotes, {
			target: { value: "  Bring support.\nCheck gear.  " },
		});
		expect(reopenedNotes).toHaveProperty(
			"value",
			"  Bring support.\nCheck gear.  ",
		);
		fireEvent.click(screen.getByRole("button", { name: "Save notes" }));

		await waitFor(() =>
			expect(useAppStore.getState().checklistPermanentNotes).toEqual({
				"fixture-conquest": "Bring support.\nCheck gear.",
			}),
		);
		expect(screen.getByText(/^Bring support\./).className).toContain(
			"line-clamp-2",
		);
		expect(event).toHaveBeenLastCalledWith(ANALYTICS_EVENTS.CHECKLIST_UPDATE);

		fireEvent.click(
			screen.getByRole("button", {
				name: "Edit notes for Fixture Conquest",
			}),
		);
		expect(screen.getByLabelText("Notes")).toHaveProperty(
			"value",
			"Bring support.\nCheck gear.",
		);
		fireEvent.change(screen.getByLabelText("Notes"), {
			target: { value: "   " },
		});
		fireEvent.click(screen.getByRole("button", { name: "Save notes" }));
		await waitFor(() =>
			expect(useAppStore.getState().checklistPermanentNotes).toEqual({}),
		);
		expect(screen.queryByText(/^Bring support\./)).toBeNull();
	});

	it("disables completion controls before an event starts and hides expired events", () => {
		useAppStore.setState({
			checklistTasks: {
				upcoming: {
					id: "upcoming",
					title: "Upcoming player event",
					kind: "event",
					source: "user",
					startAt: "2026-07-28T00:00:00.000Z",
					endAt: "2026-07-29T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
				expired: {
					id: "expired",
					title: "Expired player event",
					kind: "event",
					source: "user",
					startAt: "2026-07-25T00:00:00.000Z",
					endAt: "2026-07-26T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
			},
		});
		render(<ChecklistPage />);

		const upcomingRow = screen.getByText("Upcoming player event").closest("li");
		expect(upcomingRow?.className).toContain("opacity-40");
		for (const [row, title] of [
			[upcomingRow, "Upcoming player event"],
		] as const) {
			expect(
				within(row as HTMLElement).queryByRole("button", {
					name: `Mark ${title} complete`,
				}),
			).toBeNull();
			expect(
				within(row as HTMLElement).queryByRole("group", {
					name: `${title} completion controls`,
				}),
			).toBeNull();
			expect(
				within(row as HTMLElement)
					.getByRole("button", { name: `Mark ${title} fully complete` })
					.hasAttribute("disabled"),
			).toBe(true);
		}
		expect(screen.queryByText("Expired player event")).toBeNull();
	});

	it("shows the generic empty state for an expired-only event tab", () => {
		vi.mocked(Date.now).mockReturnValue(Date.parse("2026-08-29T00:00:00.000Z"));
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				showCompleted: false,
				showFullyCompleted: false,
			},
			checklistTasks: {
				"expired-player-event": {
					id: "expired-player-event",
					title: "Expired player event",
					kind: "event",
					source: "user",
					startAt: "2026-08-20T00:00:00.000Z",
					endAt: "2026-08-21T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
			},
		});

		render(<ChecklistPage />);
		fireEvent.click(screen.getByRole("button", { name: "Events" }));
		expect(screen.getByText("No ongoing or upcoming items.")).toBeTruthy();
		expect(
			screen.getByText("Check back later for new schedules."),
		).toBeTruthy();
		const emptyState = screen
			.getByText("No ongoing or upcoming items.")
			.closest("div");
		expect(emptyState).toBeTruthy();
		expect(emptyState?.getAttribute("data-slot")).toBeNull();
		expect(emptyState?.className).toContain("gap-1");
		expect(emptyState?.className).toContain("py-10");
		expect(screen.queryByText("Expired player event")).toBeNull();
		expect(screen.queryByTestId("checklist-completed-divider")).toBeNull();
	});

	it.each([
		["Permanent", "Fixture Monster Race"],
		["Custom", "Completed custom task"],
	])("shows the history-only state for the %s tab", (tab, itemTitle) => {
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				showCompleted: true,
				showFullyCompleted: true,
			},
			checklistTasks:
				tab === "Custom"
					? {
							custom: {
								id: "custom",
								title: itemTitle,
								kind: "custom",
								source: "user",
								startAt: "2026-07-20T00:00:00.000Z",
								recurrence: "none",
								scheduleVersion: 1,
							},
						}
					: {},
		});

		const permanentCompletions = {
			"fixture-rift:2026-07-27T00:00:00.000Z": Date.now(),
			"fixture-monster-race:2026-07-20T00:00:00.000Z": Date.now(),
			"fixture-conquest-weekly:2026-07-27T00:00:00.000Z": Date.now(),
			"fixture-conquest:2026-07-27T00:00:00.000Z": Date.now(),
			"fixture-dispatch:2026-07-27T00:00:00.000Z": Date.now(),
			"fixture-request-board:2026-07-27T00:00:00.000Z": Date.now(),
		};
		useAppStore.setState({
			checklistCompletions:
				tab === "Permanent"
					? permanentCompletions
					: tab === "Custom"
						? { "custom:v1:2026-07-20T00:00:00.000Z": Date.now() }
						: {},
		});
		render(<ChecklistPage />);
		fireEvent.click(screen.getByRole("button", { name: tab }));
		expect(screen.getByText("No ongoing or upcoming items.")).toBeTruthy();
		const historyRow = screen.getByText(itemTitle).closest("li");
		expect(historyRow).toBeTruthy();
		expect(
			screen
				.getByTestId("checklist-completed-divider")
				.compareDocumentPosition(historyRow as Node) &
				Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it("uses the collection empty state when history is hidden", () => {
		vi.mocked(Date.now).mockReturnValue(Date.parse("2026-08-29T00:00:00.000Z"));
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				showCompleted: false,
				showFullyCompleted: false,
				categories: {
					...defaultChecklistPreferences.categories,
					event: true,
					permanent: false,
					custom: false,
				},
			},
			checklistTasks: {
				expired: {
					id: "expired",
					title: "Hidden expired event",
					kind: "event",
					source: "user",
					startAt: "2026-07-20T00:00:00.000Z",
					endAt: "2026-07-21T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
			},
		});

		render(<ChecklistPage />);
		expect(screen.getByText("No ongoing or upcoming items.")).toBeTruthy();
		expect(
			screen.getByText("Check back later for new schedules."),
		).toBeTruthy();
	});

	it("shows the history-only state for the All tab", () => {
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				showCompleted: true,
				showFullyCompleted: true,
				categories: {
					...defaultChecklistPreferences.categories,
					event: false,
					permanent: false,
				},
			},
			checklistTasks: {
				completed: {
					id: "completed-all",
					title: "Completed All item",
					kind: "custom",
					source: "user",
					startAt: "2026-07-20T00:00:00.000Z",
					recurrence: "none",
					scheduleVersion: 1,
				},
			},
		});
		useAppStore.setState({
			checklistCompletions: {
				"completed-all:v1:2026-07-20T00:00:00.000Z": Date.now(),
			},
		});

		render(<ChecklistPage />);
		expect(screen.getByText("No ongoing or upcoming items.")).toBeTruthy();
		const historyRow = screen.getByText("Completed All item").closest("li");
		expect(historyRow).toBeTruthy();
		expect(
			screen
				.getByTestId("checklist-completed-divider")
				.compareDocumentPosition(historyRow as Node) &
				Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it("keeps the generic state hidden when the current category is disabled", () => {
		vi.mocked(Date.now).mockReturnValue(Date.parse("2026-08-29T00:00:00.000Z"));
		useAppStore.setState({
			checklistPreferences: {
				...defaultChecklistPreferences,
				categories: { ...defaultChecklistPreferences.categories, event: false },
			},
		});

		render(<ChecklistPage />);
		expect(screen.queryByText("No ongoing or upcoming items.")).toBeNull();
	});

	it("defaults new items to UTC midnight and shows inline validation", async () => {
		render(<ChecklistPage />);
		fireEvent.click(screen.getByRole("button", { name: "Add item" }));
		const startInput = screen.getByLabelText(
			"Start (Game Time - UTC)",
		) as HTMLInputElement;
		expect(startInput.getAttribute("type")).toBe("datetime-local");
		expect(startInput.value).toBe("2026-07-27T00:00");
		expect(
			screen
				.getByLabelText("End (optional, Game Time - UTC)")
				.getAttribute("type"),
		).toBe("datetime-local");
		const typeInput = screen.getByLabelText("Type");
		fireEvent.change(typeInput, { target: { value: "event" } });
		expect(startInput.value).toBe("2026-07-27T00:00");
		fireEvent.change(typeInput, { target: { value: "task" } });
		fireEvent.click(
			within(screen.getByRole("dialog")).getByRole("button", {
				name: "Add item",
			}),
		);

		expect(await screen.findByText("Name is required.")).toBeTruthy();
		expect(screen.queryByText("Start date and time are required.")).toBeNull();
		expect(
			screen.getByLabelText("Task name").getAttribute("aria-describedby"),
		).toBe("checklist-task-name-error");
		expect(startInput.getAttribute("aria-describedby")).toBeNull();
	});
});
