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
const DECEMBER_1_COMMUNITY_NOTICE_TITLE =
	"12/1 (Tue) Update Celebration! 2 Community Events Notice";
const DECEMBER_1_COMMUNITY_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/820";

const DECEMBER_9_NOTICE_TITLE = "12/9 (Wed) Event Notice";
const DECEMBER_9_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/835";

const DECEMBER_16_NOTICE_TITLE = "12/16 (Wed) Event Notice";
const DECEMBER_16_NOTICE_URL =
	"https://forum.netmarble.com/stardive_gl/view/6/851";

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
		id: "819-machines-hoping-for-happiness-event-stages-mini-game",
		title:
			"Machines Hoping for Happiness — Event Stages/The Glitch's Business Policy",
		description:
			"Clear event stages and The Glitch's Business Policy mini-game to earn Rue's Data Chip Tokens.",
		noticeTitle: DECEMBER_1_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_1_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%201.%20Machines%20Hoping%20for%20Happiness`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-02T02:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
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
		id: "819-thats-not-what-you-ordered-so-what",
		title: "That's not what you ordered? So what?",
		description:
			"Obtain Rue to receive Compass of Memory support and claim event rewards.",
		noticeTitle: DECEMBER_1_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_1_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%202.%20That's%20not%20what%20you%20ordered%3F%20So%20what%3F`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-02T02:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "819-rues-7-day-gifts",
		title: "Rue's 7-Day Gifts",
		description:
			"Log in and claim seven days of gifts. Daily reset: 00:00 UTC.",
		noticeTitle: DECEMBER_1_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_1_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%203.%20Rue's%207-Day%20Gifts`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-02T02:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "819-special-missions-with-rue",
		title: "Special Missions with Rue",
		description:
			"Complete Rue's special missions for Compasses, entry tickets, and a Mutant Monsterling Selection Chest.",
		noticeTitle: DECEMBER_1_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_1_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%204.%20Special%20Missions%20with%20Rue`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-02T02:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "820-why-is-the-customer-breaking-out-in-a-cold-sweat-fill-in-the-blank-event",
		title:
			"Why is the Customer Breaking Out in a Cold Sweat? Fill-in-the-Blank Event!",
		description:
			"Follow @Stardive_EN and post a menu name, Friend Code, #FILL_EVENT and #MONGILSTARDIVE on X for a chance to win.",
		noticeTitle: DECEMBER_1_COMMUNITY_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_1_COMMUNITY_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%202.%20Why%20is%20the%20Customer%20Breaking%20Out%20in%20a%20Cold%20Sweat%3F%20Fill-in-the-Blank%20Event!`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-02T01:45:00.000Z",
		endAt: "2026-12-16T01:00:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
		participation: "x",
	},
	{
		id: "835-monsterling-combining-missions",
		title: "Monsterling Combining Missions",
		description:
			"Combine Monsterlings 100, 200, 300, 400, 500, 600, and 700 times to earn milestone rewards, then claim the all-missions reward.",
		noticeTitle: DECEMBER_9_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_9_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%201.%20Monsterling%20Combining%20Missions`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-09T00:00:00.000Z",
		endAt: "2026-12-15T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
	{
		id: "835-10-day-check-in-mission",
		title: "10-Day Check-In Mission",
		description:
			"Log in every day, complete check-in missions, and claim rewards. Daily reset: 00:00 UTC.",
		noticeTitle: DECEMBER_9_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_9_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%202.%2010-Day%20Check-In%20Mission`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-09T00:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "835-anomaly-blue-shadow",
		title: "Anomaly: Blue Shadow",
		description:
			"Conquer Blue Shadow and accept one Emergency Conquest Request per day. Daily reset: 00:00 UTC.",
		noticeTitle: DECEMBER_9_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_9_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%203.%20Anomaly%3A%20Blue%20Shadow`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-09T00:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "851-bonus-time-event",
		title: "Bonus Time Event",
		description:
			"Earn 2x rewards five times daily from the EXP Dungeon, Gold Dungeon, Breakthrough Material Dungeon, and Skill Path. Daily reset: 00:00 UTC.",
		noticeTitle: DECEMBER_16_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_16_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%201.%20Bonus%20Time%20Event`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-16T00:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.DAILY,
	},
	{
		id: "851-an-invitation-to-break-the-ice",
		title: "An Invitation to Break the Ice",
		description:
			"Complete missions to earn Compass of Memory, Starlight Crystal, and various power-up materials.",
		noticeTitle: DECEMBER_16_NOTICE_TITLE,
		noticeUrl: `${DECEMBER_16_NOTICE_URL}#:~:text=%F0%9F%8C%A0%20Event%202.%20An%20Invitation%20to%20Break%20the%20Ice`,
		kind: CHECKLIST_KINDS.EVENT,
		startAt: "2026-12-16T00:00:00.000Z",
		endAt: "2026-12-22T23:59:00.000Z",
		recurrence: CHECKLIST_RECURRENCES.NONE,
	},
];
