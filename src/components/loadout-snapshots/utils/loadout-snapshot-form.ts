import { z } from "zod";
import {
	CONQUEST_DIFFICULTIES,
	type ConquestDifficulty,
	DEFAULT_LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_ID,
	LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS,
	LOADOUT_SNAPSHOT_ELEMENT_OPTIONS,
	LOADOUT_SNAPSHOT_ELEMENTS,
	LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS,
	LOADOUT_SNAPSHOT_TAGS,
	type LoadoutSnapshotConquestBossId,
	type LoadoutSnapshotElement,
	type LoadoutSnapshotLegendaryMonsterlingId,
	type LoadoutSnapshotTag,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { formatNewLoadoutSnapshotName } from "@/components/loadout-snapshots/utils/loadout-snapshot-name";
import {
	isValidLoadoutSnapshotClearTime,
	type LoadoutSnapshot,
	type LoadoutSnapshotDetails,
} from "@/stores/loadout-snapshots-slice";
import type { LoadoutOwned } from "@/stores/loadouts-slice";
import { isConquestClear } from "./account-progression";
import { isElementalSanctumLevel } from "./elemental-sanctum";

export const snapshotFormSchema = z
	.object({
		name: z.string().trim().min(1),
		tag: z.enum(LOADOUT_SNAPSHOT_TAGS),
		notes: z.string().max(2000),
		difficulty: z.string(),
		level: z.string(),
		clear_time: z.string(),
		boss_id: z.string(),
		monsterling_id: z.string(),
		element_id: z.string(),
		res_element_ids: z.array(z.string()),
		score: z.string(),
	})
	.superRefine((value, context) => {
		const level = Number(value.level);
		const score = Number(value.score);
		if (value.tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST) {
			if (
				!LOADOUT_SNAPSHOT_CONQUEST_BOSS_IDS.some(
					(id) => String(id) === value.boss_id,
				)
			)
				context.addIssue({
					code: "custom",
					path: ["boss_id"],
					message: "Select a boss",
				});
			if (!isConquestClear({ difficulty: value.difficulty, level }))
				context.addIssue({
					code: "custom",
					path: ["level"],
					message: "Select a valid difficulty and level",
				});
		}
		if (value.tag === LOADOUT_SNAPSHOT_TAGS.RIFT) {
			if (!Number.isInteger(level) || level < 1 || level > 50)
				context.addIssue({
					code: "custom",
					path: ["level"],
					message: "Enter a level from 1 to 50",
				});
		}
		const isSanctum = value.tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
		const isLegendary = value.tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST;
		const hasOptionalScore =
			value.tag === LOADOUT_SNAPSHOT_TAGS.RIFT ||
			value.tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST;
		if (isSanctum && !isElementalSanctumLevel(level)) {
			context.addIssue({
				code: "custom",
				path: ["level"],
				message: "Select the level you cleared",
			});
		}
		if (
			(hasOptionalScore || isSanctum) &&
			!isValidLoadoutSnapshotClearTime(value.clear_time, value.tag)
		) {
			context.addIssue({
				code: "custom",
				path: ["clear_time"],
				message:
					isSanctum && value.clear_time === "00:00.00"
						? "Enter the clear time"
						: "Use MM:SS.cc",
			});
		}
		if (
			(isLegendary || (hasOptionalScore && value.score !== "")) &&
			(value.score === "" || !Number.isSafeInteger(score) || score < 0)
		) {
			context.addIssue({
				code: "custom",
				path: ["score"],
				message: "Enter a nonnegative whole number",
			});
		}
		if (isLegendary) {
			if (
				!LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_IDS.some(
					(id) => String(id) === value.monsterling_id,
				)
			)
				context.addIssue({
					code: "custom",
					path: ["monsterling_id"],
					message: "Select a Monsterling",
				});
		}
		if (isLegendary || isSanctum) {
			if (
				!LOADOUT_SNAPSHOT_ELEMENT_OPTIONS.some(
					({ value: id }) => String(id) === value.element_id,
				)
			)
				context.addIssue({
					code: "custom",
					path: ["element_id"],
					message: "Select an element",
				});
		}
	});
export type SnapshotFormValues = z.input<typeof snapshotFormSchema>;

export const snapshotFormValues = (
	loadout: LoadoutOwned | null,
	snapshot?: LoadoutSnapshot | null,
	tag: LoadoutSnapshotTag = snapshot?.tag ?? LOADOUT_SNAPSHOT_TAGS.OTHERS,
): SnapshotFormValues => {
	const details = (snapshot?.tag === tag ? snapshot : null)?.details;
	const isSanctum = tag === LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM;
	return {
		name:
			snapshot?.name ??
			(loadout ? formatNewLoadoutSnapshotName(loadout.name) : ""),
		tag,
		notes: snapshot?.notes ?? "",
		difficulty:
			details && "difficulty" in details
				? details.difficulty
				: CONQUEST_DIFFICULTIES.NORMAL,
		level:
			details && "level" in details
				? String(details.level)
				: isSanctum
					? ""
					: "1",
		clear_time:
			details && "clear_time" in details ? details.clear_time : "00:00.00",
		boss_id:
			details && "boss_id" in details && details.boss_id !== undefined
				? String(details.boss_id)
				: "",
		monsterling_id:
			details && "monsterling_id" in details
				? String(details.monsterling_id)
				: String(DEFAULT_LOADOUT_SNAPSHOT_LEGENDARY_MONSTERLING_ID),
		element_id:
			details && "element_id" in details
				? String(details.element_id)
				: isSanctum
					? ""
					: String(LOADOUT_SNAPSHOT_ELEMENTS.EARTH),
		res_element_ids:
			details && "res_element_ids" in details
				? (details.res_element_ids ?? []).map(String)
				: [],
		score:
			details && "score" in details && details.score !== undefined
				? String(details.score)
				: "",
	};
};

export const snapshotDetailsFor = (
	value: SnapshotFormValues,
): LoadoutSnapshotDetails | null => {
	const level = Number(value.level);
	const elementId = Number(value.element_id) as LoadoutSnapshotElement;
	const optionalScore =
		value.score === "" ? {} : { score: Number(value.score) };
	switch (value.tag) {
		case LOADOUT_SNAPSHOT_TAGS.ELEMENTAL_SANCTUM:
			return { element_id: elementId, level, clear_time: value.clear_time };
		case LOADOUT_SNAPSHOT_TAGS.CONQUEST:
			return {
				difficulty: value.difficulty as ConquestDifficulty,
				level,
				clear_time: value.clear_time,
				boss_id: Number(value.boss_id) as LoadoutSnapshotConquestBossId,
				res_element_ids: value.res_element_ids.map(
					Number,
				) as LoadoutSnapshotElement[],
				...optionalScore,
			};
		case LOADOUT_SNAPSHOT_TAGS.RIFT:
			return { level, clear_time: value.clear_time, ...optionalScore };
		case LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST:
			return {
				monsterling_id: Number(
					value.monsterling_id,
				) as LoadoutSnapshotLegendaryMonsterlingId,
				element_id: elementId,
				score: Number(value.score),
				res_element_ids: value.res_element_ids.map(
					Number,
				) as LoadoutSnapshotElement[],
			};
		case LOADOUT_SNAPSHOT_TAGS.OTHERS:
			return null;
	}
};
