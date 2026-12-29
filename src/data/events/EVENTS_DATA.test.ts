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

const ASHEN_CRADLE_EVENTS = [
	{
		id: "637-unknown-conquest-mission",
		title: "「Unknown」 Conquest Mission",
		heading: "Event 9. 「Unknown」 Conquest Mission",
	},
] as const;

describe("EVENTS_DATA", () => {
	it("removes expired records and retains active records", () => {
		expect(EVENTS_DATA).toHaveLength(25);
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
			"819-machines-hoping-for-happiness-event-stages-mini-game",
			"819-thats-not-what-you-ordered-so-what",
			"819-rues-7-day-gifts",
			"819-special-missions-with-rue",
			"835-10-day-check-in-mission",
			"835-anomaly-blue-shadow",
			"851-bonus-time-event",
			"851-an-invitation-to-break-the-ice",
			"conquest-urgent-call-amons-shadow",
			"818-holiday-eve-celebration-7-day-check-in-pass",
			"818-the-glitch-check-in-pass",
			"818-free-conquest-entry-tickets",
			"861-maintenance-compensation",
		])
			expect(eventIds).not.toContain(expiredId);
		for (const event of EVENTS_DATA)
			if (event.endAt)
				expect(Date.parse(event.endAt)).toBeGreaterThan(
					Date.parse("2026-12-29T08:00:00.000Z"),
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

	it("keeps the Rue shop, story and missions available after the stages close", () => {
		const heading = "🌠 Event 1. Machines Hoping for Happiness";
		expect(
			EVENTS_DATA.find(
				({ id }) =>
					id === "819-machines-hoping-for-happiness-shop-story-missions",
			),
		).toMatchObject({
			title: "Machines Hoping for Happiness — Shop/Story/Missions",
			noticeTitle: DECEMBER_1_NOTICE_TITLE,
			noticeUrl: `${DECEMBER_1_NOTICE_URL}#:~:text=${encodeURIComponent(heading)}`,
			kind: "event",
			startAt: "2026-12-02T02:00:00.000Z",
			endAt: "2026-12-29T23:59:00.000Z",
			recurrence: "none",
		});
	});

	it("separates the winter activities by their published deadlines", () => {
		const events = EVENTS_DATA.filter(({ id }) => id.startsWith("863-"));
		expect(events).toHaveLength(9);
		for (const event of events) {
			expect(event.startAt).toBe("2026-12-23T03:00:00.000Z");
			expect(event.noticeTitle).toBe(
				"12/22 (Tue)「Snowflakes Blooming in Winter」Event Notice",
			);
			expect(event.noticeUrl).toContain(
				"https://forum.netmarble.com/stardive_gl/view/6/863#:~:text=",
			);
		}
		const stageHeading = encodeURIComponent(
			"🌠 Event 3. Girls Embracing the Winter Light",
		);
		expect(
			events
				.filter((event) => event.noticeUrl?.endsWith(stageHeading))
				.map(({ endAt }) => endAt),
		).toEqual(["2027-01-13T00:00:00.000Z", "2027-01-19T23:59:00.000Z"]);
		expect(
			events.find(({ id }) => id === "863-equipment-crafting-mission")?.endAt,
		).toBe("2026-12-29T23:59:00.000Z");
		expect(
			events.find(({ id }) => id === "863-holiday-mew-mew-gift-draw")?.endAt,
		).toBe("2027-01-19T23:59:00.000Z");
	});

	it("links the December 30 missions to their own notice sections and schedules", () => {
		const notice = "https://forum.netmarble.com/stardive_gl/view/6/879";
		const missions = [
			["879-monsterling-combining-missions", "Monsterling Combining Missions"],
			["879-10-day-check-in-mission", "10-Day Check-In Mission"],
			["879-anomaly-oblivion", "Anomaly: Oblivion"],
		] as const;
		for (const [index, [id, title]] of missions.entries()) {
			const heading = `🌠 Event ${index + 1}. ${title}`;
			expect(EVENTS_DATA.find((event) => event.id === id)).toMatchObject({
				title,
				noticeTitle: "12/30 (Wed) Event Notice",
				noticeUrl: `${notice}#:~:text=${encodeURIComponent(heading)}`,
				kind: "event",
				startAt: "2026-12-30T00:00:00.000Z",
			});
		}
		expect(
			EVENTS_DATA.find(({ id }) => id === "879-monsterling-combining-missions"),
		).toMatchObject({
			endAt: "2027-01-05T23:59:00.000Z",
			recurrence: "none",
		});
	});

	it("uses midnight after the listed UTC date for all pending maintenance deadlines", () => {
		const endingAt = (time: string) =>
			EVENTS_DATA.filter(({ endAt }) => endAt === time).map(({ id }) => id);
		expect(endingAt("2027-01-13T00:00:00.000Z")).toEqual([
			"863-holiday-special-missions",
			"863-girls-embracing-the-winter-light-event-stages-mini-game",
			"863-future-queens-cozy-gesture",
			"863-blooming-winters-7-day-gifts",
			"863-special-missions-with-daisy-blooming-winter",
			"862-blooming-winter-check-in-pass",
			"862-holiday-celebration-14-day-check-in-pass",
			"862-lucky-check-in-draw",
			"862-pakupaku",
			"879-10-day-check-in-mission",
			"879-anomaly-oblivion",
		]);
		expect(endingAt("2027-02-03T00:00:00.000Z")).toEqual([
			"862-happy-new-year-14-day-check-in-pass",
		]);
	});

	it("keeps published start times and midnight UTC resets for daily events", () => {
		const daily = EVENTS_DATA.filter(
			({ recurrence }) => recurrence === "daily",
		);
		const winterStart = "2026-12-23T03:00:00.000Z";
		expect(daily.map(({ id, startAt }) => [id, startAt])).toEqual([
			["863-blooming-winters-7-day-gifts", winterStart],
			["862-blooming-winter-check-in-pass", winterStart],
			["862-holiday-celebration-14-day-check-in-pass", winterStart],
			["862-happy-new-year-14-day-check-in-pass", "2027-01-01T00:00:00.000Z"],
			["862-lucky-check-in-draw", winterStart],
			["879-10-day-check-in-mission", "2026-12-30T00:00:00.000Z"],
			["879-anomaly-oblivion", "2026-12-30T00:00:00.000Z"],
		]);
		for (const event of daily)
			expect(event).not.toHaveProperty("recurrenceStartAt");
	});

	it("uses published community entry deadlines and channels", () => {
		for (const [id, participation, endAt] of [
			[
				"864-daisy-blooming-winter-screenshot",
				"discord",
				"2026-12-30T01:00:00.000Z",
			],
			["864-find-the-hidden-nyanners", "discord", "2027-01-06T01:00:00.000Z"],
			["864-a-snap-with-everyone", "x", "2027-01-13T01:00:00.000Z"],
		]) {
			expect(EVENTS_DATA.find((event) => event.id === id)).toMatchObject({
				participation,
				startAt: "2026-12-23T02:50:00.000Z",
				endAt,
				recurrence: "none",
				noticeUrl: expect.stringContaining("/view/6/864#:~:text="),
			});
		}
	});

	it("keeps the redemption and challenge windows distinct", () => {
		expect(EVENTS_DATA.find(({ id }) => id === "862-pakupaku")).toMatchObject({
			endAt: "2027-01-13T00:00:00.000Z",
			recurrence: "none",
		});
		expect(
			EVENTS_DATA.find(({ id }) => id === "862-battlefield-of-unity"),
		).toMatchObject({
			startAt: "2026-12-30T00:00:00.000Z",
			endAt: "2027-01-05T23:59:00.000Z",
			recurrence: "none",
		});
	});

	it("only leaves explicitly open-ended events without an end time", () => {
		const openEvents = EVENTS_DATA.filter((event) => !event.endAt);
		expect(openEvents.map(({ id }) => id)).toEqual([
			"637-unknown-conquest-mission",
			"863-once-again-dive",
			"862-star-dive-again-free-starlight-crystals",
			"865-stellar-voyage-season-7",
		]);
		for (const event of openEvents) expect(event.recurrence).toBe("none");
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
