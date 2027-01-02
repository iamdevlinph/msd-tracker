import { describe, expect, it } from "vitest";
import { CURRENT_GAME_VERSION } from "@/constants";
import {
	CHECKLIST_KINDS,
	CHECKLIST_RECURRENCES,
	PERMANENT_EVENTS,
} from "@/data/checklist/CHECKLIST_DATA";

describe("CHECKLIST_DATA", () => {
	it("defines unique permanent schedules", () => {
		expect(PERMANENT_EVENTS.length).toBeGreaterThan(0);
		expect(new Set(PERMANENT_EVENTS.map(({ id }) => id)).size).toBe(
			PERMANENT_EVENTS.length,
		);
		for (const event of PERMANENT_EVENTS) {
			expect(event.kind).toBe(CHECKLIST_KINDS.PERMANENT);
			expect(Date.parse(event.startAt)).not.toBeNaN();
		}
	});

	it("resets Rift with the game version and Race with its published window", () => {
		const permanentById = Object.fromEntries(
			PERMANENT_EVENTS.map((event) => [event.id, event]),
		);
		expect(permanentById["dimensional-rift"]).toMatchObject({
			completionVersion: CURRENT_GAME_VERSION,
			recurrence: "weekly",
		});
		expect(permanentById["monster-race"]).toMatchObject({
			title: "Race",
			startAt: "2026-12-23T03:00:00.000Z",
			endAt: "2026-12-29T23:59:00.000Z",
			seasonal: true,
		});
		expect(permanentById["monster-race"]).not.toHaveProperty(
			"completionVersion",
		);
		expect(permanentById["dimensional-rift"]).not.toHaveProperty("seasonal");
		expect(permanentById["monster-race"]).not.toHaveProperty("recurrence");
		expect(permanentById["monster-race"]).not.toHaveProperty("noticeUrl");
		expect(PERMANENT_EVENTS.filter(({ seasonal }) => seasonal)).toEqual([
			permanentById["monster-race"],
		]);
	});

	it("defines the Wednesday Legendary Conquest reset", () => {
		const legendaryConquest = PERMANENT_EVENTS.find(
			({ id }) => id === "legendary-conquest",
		);
		expect(legendaryConquest).toMatchObject({
			recurrence: CHECKLIST_RECURRENCES.WEEKLY,
			recurrenceStartAt: "2026-11-18T00:00:00.000Z",
		});
		expect(legendaryConquest).not.toHaveProperty("noticeUrl");
	});

	it("splits Elemental Sanctum into weekdays and weekends with daily resets", () => {
		const permanentById = Object.fromEntries(
			PERMANENT_EVENTS.map((event) => [event.id, event]),
		);
		const sharedSchedule = {
			noticeUrl: "https://forum.netmarble.com/stardive_gl/view/8/635",
			kind: CHECKLIST_KINDS.PERMANENT,
			startAt: "2026-09-30T03:30:00.000Z",
		};

		expect(permanentById["elemental-sanctum"]).toEqual({
			id: "elemental-sanctum",
			title: "Elemental Sanctum",
			...sharedSchedule,
			weeklyAvailability: { startOffsetDays: 5, durationDays: 2 },
			recurrence: CHECKLIST_RECURRENCES.DAILY,
		});
		expect(permanentById["elemental-sanctum-daily-bonus"]).toEqual({
			id: "elemental-sanctum-daily-bonus",
			title: "Elemental Sanctum Daily Bonus",
			...sharedSchedule,
			weeklyAvailability: { startOffsetDays: 0, durationDays: 5 },
			recurrence: CHECKLIST_RECURRENCES.DAILY,
		});
	});
});
