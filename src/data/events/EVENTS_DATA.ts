import {
	CHECKLIST_KINDS,
	CHECKLIST_RECURRENCES,
	type ChecklistDefinition,
} from "@/data/checklist/CHECKLIST_DATA";

type UtcISOString = `${string}Z`;

export type ChecklistEvent = Omit<
	ChecklistDefinition,
	| "kind"
	| "startAt"
	| "endAt"
	| "recurrence"
	| "intervalDays"
	| "mode"
	| "dueDurationMinutes"
> & {
	kind: typeof CHECKLIST_KINDS.EVENT;
	startAt: UtcISOString;
	endAt?: UtcISOString;
	recurrence?:
		| typeof CHECKLIST_RECURRENCES.NONE
		| typeof CHECKLIST_RECURRENCES.DAILY
		| typeof CHECKLIST_RECURRENCES.WEEKLY;
};

const ASHEN_CRADLE_NOTICE_TITLE =
	"9/29 (Tue)「Ashen Cradle Lullaby」Event Notice";
const ASHEN_CRADLE_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/637";

const DECEMBER_1_NOTICE_TITLE =
	"12/1 (Tue)「The Heart Lights the Way Back」Event Notice";
const DECEMBER_1_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/819";

const WINTER_NOTICE_TITLE =
	"12/22 (Tue)「Snowflakes Blooming in Winter」Event Notice";
const WINTER_NOTICE_URL = "https://forum.netmarble.com/stardive_gl/view/6/863";

const UPDATE_NOTICE_TITLE =
	"12/22 (Tue) 「Snowflakes Blooming in Winter」 Version 1.6 Update Notice [Updated on 12/23 03:23]";
const UPDATE_NOTICE_URL = "https://forum.netmarble.com/stardive_gl/view/8/862";

const COMMUNITY_NOTICE_TITLE =
	"12/22 (Tue) Version 1.6 Update Celebration! 3 Community Events Notice";
const COMMUNITY_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/864";

const VOYAGE_NOTICE_TITLE = "Stellar Voyage Season 7 Notice";
const VOYAGE_NOTICE_URL = "https://forum.netmarble.com/stardive_gl/view/2/865";

const DECEMBER_30_NOTICE_TITLE = "12/30 (Wed) Event Notice";
const DECEMBER_30_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/879";

const WINTER_UPDATE_START = "2026-12-23T03:00:00.000Z";
const DECEMBER_30_EVENT_START = "2026-12-30T00:00:00.000Z";
// Until the Notice board confirms the start, use midnight after the listed UTC date.
const JANUARY_MAINTENANCE_CUTOFF = "2027-01-13T00:00:00.000Z";
const FEBRUARY_MAINTENANCE_CUTOFF = "2027-02-03T00:00:00.000Z";

export const EVENTS_DATA: ChecklistEvent[] = [
	// Fixed daily schedules reset at 00:00Z unless recurrenceStartAt is set.
	{
		id: "637-unknown-conquest-mission",
		title: "「Unknown」 Conquest Mission",
		noticeTitle: ASHEN_CRADLE_NOTICE_TITLE,
		noticeUrl: `${ASHEN_CRADLE_NOTICE_URL}#:~:text=Event%209.%20%E3%80%8CUnknown%E3%80%8D%20Conquest%20Mission`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-09-30T03:30:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "819-machines-hoping-for-happiness-shop-story-missions",
		title: "Machines Hoping for Happiness — Shop/Story/Missions",
		description:
			"Complete the story and regular/challenge missions, and exchange Rue's Data Chip Tokens in the event shop.",
		noticeTitle: DECEMBER_1_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_1_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%201.%20Machines%20Hoping%20for%20Happiness`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-02T02:00:00.000Z",
		endAt: "2026-12-29T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-holiday-special-missions",
		title: "[Holiday] Special Missions!",
		description:
			"Collect Holiday Points from Nyanners’ missions for Holy Moly and Cozy Leather.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%201.%20%5BHoliday%5D%20Special%20Missions!`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-holiday-mew-mew-gift-draw",
		title: "[Holiday] Mew-Mew Gift Draw",
		description:
			"Use Cozy Footprints from the Holiday Celebration check-in pass to draw rewards.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%202.%20%5BHoliday%5D%20Mew-Mew%20Gift%20Draw`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: "2027-01-19T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-girls-embracing-the-winter-light-event-stages-mini-game",
		title: "Girls Embracing the Winter Light — Event Stages/Say Cheese, Snow!",
		description:
			"Clear stages and photograph Daisy to earn Snow Flower Tokens.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%203.%20Girls%20Embracing%20the%20Winter%20Light`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-girls-embracing-the-winter-light-shop-story-missions",
		title: "Girls Embracing the Winter Light — Shop/Story/Missions",
		description:
			"Finish the story and missions, then exchange Snow Flower Tokens in the shop.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%203.%20Girls%20Embracing%20the%20Winter%20Light`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: "2027-01-19T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-future-queens-cozy-gesture",
		title: "Future Queen's Cozy Gesture",
		description:
			"Claim Compass of Memory rewards when you obtain Daisy: Blooming Winter.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%204.%20Future%20Queen's%20Cozy%20Gesture`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-blooming-winters-7-day-gifts",
		title: "Blooming Winter's 7-Day Gifts",
		description: "Claim seven login rewards. Daily reset at 00:00 UTC.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%205.%20Blooming%20Winter's%207-Day%20Gifts`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "863-special-missions-with-daisy-blooming-winter",
		title: "Special Missions with Daisy: Blooming Winter",
		description:
			"Complete Daisy’s special missions for tickets, compasses and a Monsterling selection chest.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%206.%20Special%20Missions%20with%20Daisy%3A%20Blooming%20Winter`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-equipment-crafting-mission",
		title: "Equipment Crafting Mission",
		description:
			"Craft four 5★ pieces and power them up to level 18 for all rewards.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%207.%20Equipment%20Crafting%20Mission`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: "2026-12-29T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "863-once-again-dive",
		title: "Once Again, DIVE! (returning players)",
		description:
			"For players returning after 14 or 42 days away, at least 42 days after the previous activation.",
		noticeTitle: WINTER_NOTICE_TITLE,
		noticeUrl: `${WINTER_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%208.%20Once%20again%2C%20DIVE!`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "862-blooming-winter-check-in-pass",
		title: "Blooming Winter Check-In Pass",
		description:
			"Check in during the advertised pass period. Paid rewards are optional.",
		noticeTitle: UPDATE_NOTICE_TITLE,
		noticeUrl: `${UPDATE_NOTICE_URL}#:~:text=%E2%96%AA%20Blooming%20Winter%20Check-In%20Pass`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "862-holiday-celebration-14-day-check-in-pass",
		title: "Holiday Celebration! 14-Day Check-In Pass",
		description:
			"Collect Cozy Footprints for the gift draw. Paid rewards unlock for 100 Gold.",
		noticeTitle: UPDATE_NOTICE_TITLE,
		noticeUrl: `${UPDATE_NOTICE_URL}#:~:text=%E2%96%AA%20Holiday%20Celebration!%2014-Day%20Check-In%20Pass`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "862-happy-new-year-14-day-check-in-pass",
		title: "Happy New Year! 14-Day Check-In Pass",
		description:
			"Check in during the advertised pass period. Paid rewards unlock for 2,027 Gold.",
		noticeTitle: UPDATE_NOTICE_TITLE,
		noticeUrl: `${UPDATE_NOTICE_URL}#:~:text=%E2%96%AA%20Happy%20New%20Year!%2014-Day%20Check-In%20Pass`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2027-01-01T00:00:00.000Z",
		endAt: FEBRUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "862-lucky-check-in-draw",
		title: "Lucky Check-In Draw (paid)",
		description:
			"After purchase, select one reward slot each day at 00:00 UTC.",
		noticeTitle: UPDATE_NOTICE_TITLE,
		noticeUrl: `${UPDATE_NOTICE_URL}#:~:text=%E2%96%AA%20Lucky%20Check-In%20Draw`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "862-star-dive-again-free-starlight-crystals",
		title: "Free Starlight Crystals ×10 (returning players)",
		description:
			"Check STAR DIVE Again! within 21 days of returning after at least 42 days away.",
		noticeTitle: UPDATE_NOTICE_TITLE,
		noticeUrl: `${UPDATE_NOTICE_URL}#:~:text=%E2%96%AA%20%5BShop%20-%20STAR%20DIVE%20Again!%5D`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "862-battlefield-of-unity",
		title: "Battlefield of Unity",
		description:
			"Complete season missions during the published one-week challenge window.",
		noticeTitle: UPDATE_NOTICE_TITLE,
		noticeUrl: `${UPDATE_NOTICE_URL}#:~:text=%E2%9C%A8%20New%20Content%20'Battlefield%20of%20Unity'`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-30T00:00:00.000Z",
		endAt: "2027-01-05T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "862-pakupaku",
		title: "Redeem PAKUPAKU — Holiday Background",
		description: "Redeem the code for the Holiday Special Animated Background.",
		noticeTitle: UPDATE_NOTICE_TITLE,
		noticeUrl: `${UPDATE_NOTICE_URL}#:~:text=%E2%80%BB%20Redeem%20Code%3A%20PAKUPAKU`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "865-stellar-voyage-season-7",
		title: "Stellar Voyage Season 7",
		description:
			"Complete weekly and season missions. Claim Economy Class rewards before the season ends.",
		noticeTitle: VOYAGE_NOTICE_TITLE,
		noticeUrl: `${VOYAGE_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Stellar%20Voyage%20Season%207`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: WINTER_UPDATE_START,
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "864-daisy-blooming-winter-screenshot",
		title: "Daisy: Blooming Winter Screenshot Event",
		description:
			"Post a Daisy screenshot with your Friend Code in the official Discord screenshots channel.",
		noticeTitle: COMMUNITY_NOTICE_TITLE,
		noticeUrl: `${COMMUNITY_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%201.%20%E3%80%8CThe%20Girl%20Who%20Blossoms%20Amidst%20the%20Cold%E3%80%8D%20Daisy%3A%20Blooming%20Winter%20Screenshot%20Event`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-23T02:50:00.000Z",
		endAt: "2026-12-30T01:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
		participation: "discord",
	},
	{
		id: "864-find-the-hidden-nyanners",
		title: "Find the Hidden Nyanners! Emoji Participation Event",
		description:
			"Count the hidden Nyanners on Discord and react with the matching number emoji.",
		noticeTitle: COMMUNITY_NOTICE_TITLE,
		noticeUrl: `${COMMUNITY_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%202.%20Find%20the%20Hidden%20Nyanners!%20Emoji%20Participation%20Event`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-23T02:50:00.000Z",
		endAt: "2027-01-06T01:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
		participation: "discord",
	},
	{
		id: "864-a-snap-with-everyone",
		title: "AR Camera — A Snap with Everyone!",
		description:
			"Follow @Stardive_EN and post an AR shot of at least two characters with your Friend Code, #NEW_AR and #MONGILSTARDIVE.",
		noticeTitle: COMMUNITY_NOTICE_TITLE,
		noticeUrl: `${COMMUNITY_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%203.%20AR%20Camera%20Update%20Celebration%20Part%202!%20%E3%80%8CA%20Snap%20with%20Everyone!%E3%80%8D`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-23T02:50:00.000Z",
		endAt: "2027-01-13T01:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
		participation: "x",
	},
	{
		id: "879-monsterling-combining-missions",
		title: "Monsterling Combining Missions",
		description:
			"Combine Monsterlings 700 times to complete all seven milestones and claim the bonus reward.",
		noticeTitle: DECEMBER_30_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_30_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%201.%20Monsterling%20Combining%20Missions`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: DECEMBER_30_EVENT_START,
		endAt: "2027-01-05T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "879-10-day-check-in-mission",
		title: "10-Day Check-In Mission",
		description:
			"Log in each day, complete the missions and claim the rewards.",
		noticeTitle: DECEMBER_30_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_30_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%202.%2010-Day%20Check-In%20Mission`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: DECEMBER_30_EVENT_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "879-anomaly-oblivion",
		title: "Anomaly: Oblivion",
		description:
			"Accept one Emergency Conquest Request each day and defeat Oblivion.",
		noticeTitle: DECEMBER_30_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_30_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%203.%20Anomaly%3A%20Oblivion`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: DECEMBER_30_EVENT_START,
		endAt: JANUARY_MAINTENANCE_CUTOFF,
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
];
