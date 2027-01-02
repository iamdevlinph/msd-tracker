import { z } from "zod";
import {
	LOADOUT_NAME_SORT_OPTIONS,
	LOADOUT_SNAPSHOT_TAGS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import {
	DEFAULT_RUN_FILTERS,
	snapshotElementIdsSchema,
	snapshotRunFiltersSchema,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-filter";
import { type PublicBuild, publicBuildSchema } from "./public-build";

export const COMMUNITY_API = "/api/community";
export const COMMUNITY_PATH = "/community-loadouts";
// An unbound Worker has no community content. A bound database with no
// publications still returns a regular 200 response with an empty page.
export const COMMUNITY_DISABLED_STATUS = 204;
export const PAGE_SIZES = [12, 24, 48];
export const NAME_LIMIT = 24;
export const idSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/);
const kindSchema = z.enum(["loadout", "snapshot"]);
export type PublicationKind = z.infer<typeof kindSchema>;
export const COMMUNITY_SORT_OPTIONS = [
	{ value: "likes", label: "Most liked" },
	{ value: "newest", label: "Newest" },
	{ value: "oldest", label: "Oldest" },
	{ value: "updated", label: "Recently updated" },
	...LOADOUT_NAME_SORT_OPTIONS,
	{ value: "time", label: "Fastest clear" },
	{ value: "score", label: "Highest score" },
] as const;
export const searchParams = (
	search: Record<string, unknown>,
): { loadoutId?: string; snapshotId?: string } => {
	const loadoutId = idSchema.safeParse(search.loadoutId).data;
	const snapshotId = idSchema.safeParse(search.snapshotId).data;
	return { loadoutId, snapshotId: loadoutId ? undefined : snapshotId };
};
export function publicationSearch(item: { id: string; kind: PublicationKind }) {
	return item.kind === "loadout"
		? { loadoutId: item.id }
		: { snapshotId: item.id };
}
export const publicationUrl = (item: { id: string; kind: PublicationKind }) => {
	const url = new URL(COMMUNITY_PATH, window.location.origin);
	url.searchParams.set(
		item.kind === "snapshot" ? "snapshotId" : "loadoutId",
		item.id,
	);
	return url.href;
};
const charIds = z.array(z.int().positive()).max(512);
const filtersSchema = snapshotRunFiltersSchema.extend({
	query: z.string().max(120),
	kind: z.union([kindSchema, z.literal("all")]),
	tag: z.enum(LOADOUT_SNAPSHOT_TAGS).nullable(),
	characters: charIds,
	match: z.enum(["any", "all"]),
	elements: snapshotElementIdsSchema,
	owned: charIds.nullable(),
	liked: z.boolean(),
	mine: z.boolean(),
	sort: z.enum(COMMUNITY_SORT_OPTIONS.map(({ value }) => value)),
	page: z.int().min(1).max(100000),
	page_size: z
		.int()
		.refine((size) => PAGE_SIZES.includes(size))
		.default(PAGE_SIZES[0]),
});
export type CommunityFilters = z.infer<typeof filtersSchema>;
export const DEFAULT_FILTERS: CommunityFilters = {
	...DEFAULT_RUN_FILTERS,
	query: "",
	kind: "all",
	tag: null,
	characters: [],
	match: "any",
	elements: [],
	owned: null,
	liked: false,
	mine: false,
	sort: "likes",
	page: 1,
	page_size: PAGE_SIZES[0],
};
const version = z.object({ id: idSchema, revision: z.int().positive() });
export const requestSchema = z.discriminatedUnion("action", [
	z.object({ action: z.literal("feed"), filters: filtersSchema }),
	z.object({ action: z.literal("view"), kind: kindSchema, id: idSchema }),
	z.object({ action: z.literal("account") }),
	z.object({
		action: z.literal("publish"),
		actor: idSchema,
		source_id: idSchema,
		previous: version.nullable(),
		build: publicBuildSchema,
	}),
	z.object({
		action: z.literal("like"),
		actor: idSchema,
		id: idSchema,
		liked: z.boolean(),
	}),
	z.object({
		action: z.literal("unpublish"),
		actor: idSchema,
		...version.shape,
	}),
	z.object({
		action: z.literal("profile"),
		actor: idSchema,
		display_name: z.string().trim().min(1).max(NAME_LIMIT),
	}),
]);
export type CommunityRequest = z.output<typeof requestSchema>;
export type CommunityWrite = Extract<CommunityRequest, { actor: string }>;
export type Publication = {
	sample?: true;
	id: string;
	kind: PublicationKind;
	display_name: string;
	created_at: number;
	updated_at: number;
	likes: number;
	build: PublicBuild;
};
export type OwnedPublication = Publication & {
	source_id: string;
	revision: number;
};
export type CommunityAccount = {
	actor: string;
	display_name: string;
	liked: string[];
	publications: OwnedPublication[];
};
export type CommunityPage = {
	items: Publication[];
	total: number;
	sample?: true;
};
