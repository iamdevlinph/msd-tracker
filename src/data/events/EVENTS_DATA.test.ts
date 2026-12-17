import { describe, expect, it } from "vitest";
import { EVENTS_DATA } from "@/data/events/EVENTS_DATA";

const ASHEN_CRADLE_NOTICE_TITLE =
	"9/29 (Tue)「Ashen Cradle Lullaby」Event Notice";
const ASHEN_CRADLE_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/637";

const DECEMBER_1_NOTICE_TITLE =
	"12/1 (Tue)「The Heart Lights the Way Back」Event Notice";
const DECEMBER_1_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/819";

const DECEMBER_9_NOTICE_TITLE = "12/9 (Wed) Event Notice";
const DECEMBER_9_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/835";

const DECEMBER_16_NOTICE_TITLE = "12/16 (Wed) Event Notice";
const DECEMBER_16_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/851";

const ASHEN_CRADLE_EVENTS = [
	{
		id: "637-unknown-conquest-mission",
		title: "「Unknown」 Conquest Mission",
		heading: "Event 9. 「Unknown」 Conquest Mission",
	},
] as const;

describe("EVENTS_DATA", () => {
	it("removes expired records and retains active records", () => {
		expect(EVENTS_DATA).toHaveLength(14);
		const eventIds = EVENTS_DATA.map(({ id }) => id);
		for (const expiredId of [
			"637-nyanners-special-missions",
			"637-mew-mew-gift-draw",
			"724-the-road-to-a-broken-heart-event-stage-intensive-training",
			"724-energetic-fighters-enthusiastic-cheer",
			"724-chloes-7-day-gifts",
			"724-special-missions-with-chloe",
			"734-nightmarch-midnight-commotion-trick-or-slash",
			"734-10-day-check-in-mission",
			"734-anomaly-fiend",
			"737-bonus-time-event",
			"737-an-invitation-to-break-the-ice",
			"637-nyanners-special-check-in-pass",
			"637-wanderers-beyond-borders-shop-story-missions",
			"724-equipment-crafting-mission",
			"725-chloe-screenshot-event",
			"734-monsterling-combining-missions",
			"638-ar-camera-update-celebration-a-snap-with-my-favorite",
			"637-wanderers-beyond-borders-event-stage-decrypt-the-code",
			"637-level-headed-engineers-research-grant",
			"637-isabellas-7-day-gifts",
			"637-special-missions-with-isabella",
			"637-anomaly-avardans-mana",
			"676-combine-monsterlings-missions",
			"676-10-day-check-in-mission",
			"707-bonus-time-event",
			"707-an-invitation-to-break-the-ice",
			"600-moonlight-bunny-show-shop-story-missions",
			"600-moonlight-bunny-show-event-stage-chase-the-bunny",
			"600-secret-fanservice-for-my-biggest-fans",
			"600-vivians-7-day-gifts",
			"600-special-missions-with-vivian",
			"600-anomaly-amons-shadow",
			"600-an-invitation-to-break-the-ice",
			"611-combine-monsterlings-missions",
			"611-10-day-check-in-mission",
			"626-moon-gazing-7-day-check-in-pass",
			"626-bonus-time-event",
			"638-isabella-arrival-celebration-character-quiz-event",
			"638-new-region-sector-3-exploration-event",
			"637-equipment-crafting-mission",
			"724-the-road-to-a-broken-heart-shop-story-missions",
			"734-nightmarch-midnight-commotion-story",
			"770-equipment-crafting-mission",
			"771-mad-arrival-in-search-of-the-perfect-blast",
			"770-a-flame-chasing-freedom-event-stages-mini-game",
			"770-boom-take-whatevers-left-after-the-explosion",
			"770-mads-7-day-gifts",
			"770-special-missions-with-mad",
			"771-a-flame-chasing-freedom-record-screenshot-event",
			"793-monsterling-combining-missions",
			"793-10-day-check-in-mission",
			"793-anomaly-gulgak",
			"809-bonus-time-event",
			"809-an-invitation-to-break-the-ice",
			"770-a-flame-chasing-freedom-shop-story-missions",
			"819-equipment-crafting-mission",
			"820-rue-arrival-celebration-character-quiz-event",
			"820-why-is-the-customer-breaking-out-in-a-cold-sweat-fill-in-the-blank-event",
			"835-monsterling-combining-missions",
		])
			expect(eventIds).not.toContain(expiredId);
		for (const event of EVENTS_DATA)
			if (event.endAt)
				expect(Date.parse(event.endAt)).toBeGreaterThan(
					Date.parse("2026-12-17T00:51:00.000Z"),
				);
	});

	it("imports the Ashen Cradle notice", () => {
		for (const event of ASHEN_CRADLE_EVENTS) {
			const { heading, ...expected } = event;
			expect(EVENTS_DATA.find(({ id }) => id === event.id)).toMatchObject({
				...expected,
				noticeTitle: ASHEN_CRADLE_NOTICE_TITLE,
				noticeUrl: `${ASHEN_CRADLE_NOTICE_URL}#:~:text=${encodeURIComponent(heading)}`,
				startAt:
					"startAt" in event ? event.startAt : "2026-09-30T03:30:00.000Z",
				recurrence: "recurrence" in event ? event.recurrence : "none",
			});
		}

		expect(
			EVENTS_DATA.find(({ id }) => id === "637-unknown-conquest-mission"),
		).not.toHaveProperty("endAt");
	});

	it("imports the December 1 in-game event windows", () => {
		for (const event of [
			{
				id: "819-machines-hoping-for-happiness-event-stages-mini-game",
				title:
					"Machines Hoping for Happiness — Event Stages/The Glitch's Business Policy",
				heading: "🌠 Event 1. Machines Hoping for Happiness",
				endAt: "2026-12-22T23:59:00.000Z",
				recurrence: "none",
			},
			{
				id: "819-machines-hoping-for-happiness-shop-story-missions",
				title: "Machines Hoping for Happiness — Shop/Story/Missions",
				heading: "🌠 Event 1. Machines Hoping for Happiness",
				endAt: "2026-12-29T23:59:00.000Z",
				recurrence: "none",
			},
			{
				id: "819-thats-not-what-you-ordered-so-what",
				title: "That's not what you ordered? So what?",
				heading: "🌠 Event 2. That's not what you ordered? So what?",
				endAt: "2026-12-22T23:59:00.000Z",
				recurrence: "none",
			},
			{
				id: "819-rues-7-day-gifts",
				title: "Rue's 7-Day Gifts",
				heading: "🌠 Event 3. Rue's 7-Day Gifts",
				endAt: "2026-12-22T23:59:00.000Z",
				recurrence: "daily",
			},
			{
				id: "819-special-missions-with-rue",
				title: "Special Missions with Rue",
				heading: "🌠 Event 4. Special Missions with Rue",
				endAt: "2026-12-22T23:59:00.000Z",
				recurrence: "none",
			},
		] as const) {
			const { heading, ...expected } = event;
			expect(EVENTS_DATA.find(({ id }) => id === event.id)).toMatchObject({
				...expected,
				noticeTitle: DECEMBER_1_NOTICE_TITLE,
				noticeUrl: `${DECEMBER_1_NOTICE_URL}#:~:text=${encodeURIComponent(heading)}`,
				kind: "event",
				startAt: "2026-12-02T02:00:00.000Z",
			});
		}
	});

	it("tracks Amon's Shadow once until the December 23 reset", () => {
		const event = EVENTS_DATA.find(
			({ id }) => id === "conquest-urgent-call-amons-shadow",
		);
		expect(event).toMatchObject({
			title: "Conquest: Urgent Call - Amon's Shadow",
			kind: "event",
			startAt: "2026-12-16T00:00:00.000Z",
			endAt: "2026-12-23T00:00:00.000Z",
			recurrence: "none",
		});
	});

	it("imports the December 9 check-in and anomaly events", () => {
		for (const event of [
			{
				id: "835-10-day-check-in-mission",
				title: "10-Day Check-In Mission",
				heading: "🌠 Event 2. 10-Day Check-In Mission",
				endAt: "2026-12-22T23:59:00.000Z",
				recurrence: "daily",
			},
			{
				id: "835-anomaly-blue-shadow",
				title: "Anomaly: Blue Shadow",
				heading: "🌠 Event 3. Anomaly: Blue Shadow",
				endAt: "2026-12-22T23:59:00.000Z",
				recurrence: "daily",
			},
		] as const) {
			const { heading, ...expected } = event;
			expect(EVENTS_DATA.find(({ id }) => id === event.id)).toMatchObject({
				...expected,
				noticeTitle: DECEMBER_9_NOTICE_TITLE,
				noticeUrl: `${DECEMBER_9_NOTICE_URL}#:~:text=${encodeURIComponent(heading)}`,
				kind: "event",
				startAt: "2026-12-09T00:00:00.000Z",
			});
		}
	});

	it("imports the December 16 bonus and mission events", () => {
		for (const event of [
			{
				id: "851-bonus-time-event",
				title: "Bonus Time Event",
				heading: "🌠 Event 1. Bonus Time Event",
				recurrence: "daily",
			},
			{
				id: "851-an-invitation-to-break-the-ice",
				title: "An Invitation to Break the Ice",
				heading: "🌠 Event 2. An Invitation to Break the Ice",
				recurrence: "none",
			},
		] as const) {
			const { heading, ...expected } = event;
			expect(EVENTS_DATA.find(({ id }) => id === event.id)).toMatchObject({
				...expected,
				noticeTitle: DECEMBER_16_NOTICE_TITLE,
				noticeUrl: `${DECEMBER_16_NOTICE_URL}#:~:text=${encodeURIComponent(heading)}`,
				kind: "event",
				startAt: "2026-12-16T00:00:00.000Z",
				endAt: "2026-12-22T23:59:00.000Z",
			});
		}
	});

	it("tracks the Holiday Eve pass for seven daily check-ins", () => {
		const heading = "▪ Holiday Eve Celebration! 7-Day Check-In Pass";
		expect(
			EVENTS_DATA.find(
				({ id }) => id === "818-holiday-eve-celebration-7-day-check-in-pass",
			),
		).toMatchObject({
			title: "Holiday Eve Celebration! 7-Day Check-In Pass",
			noticeUrl: `https://forum.netmarble.com/stardive_gl/view/8/818#:~:text=${encodeURIComponent(heading)}`,
			kind: "event",
			startAt: "2026-12-16T00:00:00.000Z",
			endAt: "2026-12-22T23:59:00.000Z",
			recurrence: "daily",
		});
	});

	it("distinguishes daily Glitch check-ins from the free ticket offer", () => {
		for (const [id, heading, startAt, recurrence] of [
			[
				"818-the-glitch-check-in-pass",
				"▪ The Glitch Check-In Pass",
				"2026-12-02T02:00:00.000Z",
				"daily",
			],
			[
				"818-free-conquest-entry-tickets",
				"▪ [Shop - Special Offers]",
				"2026-12-16T00:00:00.000Z",
				"none",
			],
		]) {
			expect(EVENTS_DATA.find((event) => event.id === id)).toMatchObject({
				kind: "event",
				noticeUrl: `https://forum.netmarble.com/stardive_gl/view/8/818#:~:text=${encodeURIComponent(heading)}`,
				startAt,
				endAt: "2026-12-22T23:59:00.000Z",
				recurrence,
			});
		}
	});

	it("uses default midnight resets for daily events", () => {
		const dailyEvents = EVENTS_DATA.filter(
			({ recurrence }) => recurrence === "daily",
		);
		expect(dailyEvents.map(({ id }) => id)).toEqual([
			"819-rues-7-day-gifts",
			"835-10-day-check-in-mission",
			"835-anomaly-blue-shadow",
			"851-bonus-time-event",
			"818-holiday-eve-celebration-7-day-check-in-pass",
			"818-the-glitch-check-in-pass",
		]);
		for (const event of dailyEvents)
			expect(event).not.toHaveProperty("recurrenceStartAt");
	});

	it("defines unique, valid UTC event periods", () => {
		expect(new Set(EVENTS_DATA.map(({ id }) => id)).size).toBe(
			EVENTS_DATA.length,
		);
		for (const event of EVENTS_DATA) {
			expect(event.startAt).toMatch(/Z$/);
			expect(Date.parse(event.startAt)).not.toBeNaN();
			if (event.endAt) {
				expect(event.endAt).toMatch(/Z$/);
				expect(Date.parse(event.startAt)).toBeLessThan(Date.parse(event.endAt));
			}
		}
	});
});
