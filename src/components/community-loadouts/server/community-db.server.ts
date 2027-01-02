import { nanoid } from "nanoid";
import { characterDisplayName } from "@/components/characters/utils/character-utils";
import {
	LOADOUT_SNAPSHOT_SORTS,
	LOADOUT_SNAPSHOT_TAG_LABELS,
	LOADOUT_SNAPSHOT_TAGS,
} from "@/components/loadout-snapshots/utils/loadout-snapshot-domain-values";
import { hasSnapshotElementFilter } from "@/components/loadout-snapshots/utils/loadout-snapshot-filter";
import { CHARACTERS_DATA } from "@/data/characters/CHARACTERS_DATA";
import { normalizeSearchText } from "@/lib/search";
import type {
	CommunityAccount,
	CommunityFilters,
	CommunityPage,
	CommunityWrite,
	OwnedPublication,
	Publication,
	PublicationKind,
} from "../utils/community-contract";

// Only the prepared statement subset used by this feature is needed here.
type Parameter = string | number;
export type CommunityDatabase = {
	prepare: (sql: string) => {
		bind: (...values: Parameter[]) => {
			all: <Row>() => Promise<{ results: Row[] }>;
			first: <Row>() => Promise<Row | null>;
			run: () => Promise<{ meta: { changes: number } }>;
		};
	};
};
type Row = Omit<Publication, "build"> & { build: string };
const unpack = <T extends Row>(row: T) => ({
	...row,
	build: JSON.parse(row.build) as Publication["build"],
});
const COLUMNS = `p.id,p.kind,p.build,p.created_at,p.updated_at,u.display_name,
 (SELECT count(*) FROM community_likes WHERE publication_id=p.id) AS likes`;
const PUBLICATIONS =
	"community_publications p JOIN community_profiles u ON p.owner_key=u.owner_key";
const TITLE = "json_extract(p.build,'$.title') COLLATE NOCASE";
const ORDER: Record<CommunityFilters["sort"], string> = {
	likes: "likes DESC",
	newest: "p.created_at DESC",
	oldest: "p.created_at ASC",
	updated: "p.updated_at DESC",
	[LOADOUT_SNAPSHOT_SORTS.NAME_ASC]: `${TITLE} ASC`,
	[LOADOUT_SNAPSHOT_SORTS.NAME_DESC]: `${TITLE} DESC`,
	time: "NULLIF(json_extract(p.build,'$.run.details.clear_time'),'00:00.00') ASC NULLS LAST",
	score: "json_extract(p.build,'$.run.details.score') DESC NULLS LAST",
};

export async function feed(
	db: CommunityDatabase,
	f: CommunityFilters,
	actor: string | null,
): Promise<CommunityPage> {
	const clauses: string[] = [];
	const values: Parameter[] = [];
	const where = (clause: string, ...args: Parameter[]) => {
		clauses.push(clause);
		values.push(...args);
	};
	if (f.kind !== "all") where("p.kind=?", f.kind);
	if (f.tag) where("json_extract(p.build,'$.run.tag')=?", f.tag);
	if (f.tag === LOADOUT_SNAPSHOT_TAGS.CONQUEST) {
		if (f.boss_ids.length)
			where(
				"json_extract(p.build,'$.run.details.boss_id') IN (SELECT value FROM json_each(?))",
				JSON.stringify(f.boss_ids),
			);
		if (f.difficulty)
			where("json_extract(p.build,'$.run.details.difficulty')=?", f.difficulty);
	}
	if (
		f.tag === LOADOUT_SNAPSHOT_TAGS.LEGENDARY_CONQUEST &&
		f.legendary_boss_id !== null
	)
		where(
			"json_extract(p.build,'$.run.details.monsterling_id')=?",
			f.legendary_boss_id,
		);
	if (hasSnapshotElementFilter(f.tag) && f.run_elements.length)
		where(
			"json_extract(p.build,'$.run.details.element_id') IN (SELECT value FROM json_each(?))",
			JSON.stringify(f.run_elements),
		);
	const search = normalizeSearchText(f.query);
	if (search)
		where(
			"(instr(p.search_text,?)>0 OR instr(u.search_name,?)>0)",
			search,
			search,
		);
	if (f.mine) where("p.owner_key=?", actor ?? "");
	if (f.liked)
		where(
			"EXISTS(SELECT 1 FROM community_likes WHERE publication_id=p.id AND owner_key=?)",
			actor ?? "",
		);
	const team = "json_each(p.build,'$.team') m";
	const memberId = "json_extract(m.value,'$.character.id')";
	if (f.characters.length) {
		const required = f.match === "all" ? new Set(f.characters).size : 1;
		where(
			`(SELECT count(*) FROM ${team} WHERE ${memberId} IN (SELECT value FROM json_each(?))) >= ?`,
			JSON.stringify(f.characters),
			required,
		);
	}
	if (f.owned !== null)
		where(
			`NOT EXISTS(SELECT 1 FROM ${team} WHERE ${memberId} NOT IN (SELECT value FROM json_each(?)))`,
			JSON.stringify(f.owned),
		);
	if (f.elements.length) {
		const matching = Object.values(CHARACTERS_DATA)
			.filter((c) => f.elements.some((id) => id === c.element_id))
			.map((c) => c.id);
		where(
			`EXISTS(SELECT 1 FROM ${team} WHERE ${memberId} IN (SELECT value FROM json_each(?)))`,
			JSON.stringify(matching),
		);
	}
	const from = `FROM ${PUBLICATIONS} ${clauses.length ? `WHERE ${clauses.join(" AND ")}` : ""}`;
	const page = await db
		.prepare(`SELECT ${COLUMNS},count(*) OVER() AS total ${from}
 ORDER BY ${ORDER[f.sort]},p.created_at DESC,p.id LIMIT ? OFFSET ?`)
		.bind(...values, f.page_size, (f.page - 1) * f.page_size)
		.all<Row & { total: number }>();
	let total = page.results[0]?.total ?? 0;
	if (!total && f.page > 1)
		total =
			(
				await db
					.prepare(`SELECT count(*) AS total ${from}`)
					.bind(...values)
					.first<{ total: number }>()
			)?.total ?? 0;
	return {
		items: page.results.map(({ total: _count, ...row }) => unpack(row)),
		total,
	};
}

export async function viewPublication(
	db: CommunityDatabase,
	kind: PublicationKind,
	id: string,
) {
	const row = await db
		.prepare(`SELECT ${COLUMNS} FROM ${PUBLICATIONS} WHERE p.id=? AND p.kind=?`)
		.bind(id, kind)
		.first<Row>();
	return row ? unpack(row) : null;
}

export const generatedName = (actor: string) =>
	`Diver${actor.slice(-6).toUpperCase()}`;
export async function readAccount(
	db: CommunityDatabase,
	actor: string,
): Promise<CommunityAccount> {
	const [profile, owned, liked] = await Promise.all([
		db
			.prepare("SELECT display_name FROM community_profiles WHERE owner_key=?")
			.bind(actor)
			.first<{ display_name: string }>(),
		db
			.prepare(
				`SELECT ${COLUMNS},p.source_id,p.revision FROM ${PUBLICATIONS} WHERE p.owner_key=? ORDER BY p.updated_at DESC`,
			)
			.bind(actor)
			.all<Row & Pick<OwnedPublication, "source_id" | "revision">>(),
		db
			.prepare("SELECT publication_id FROM community_likes WHERE owner_key=?")
			.bind(actor)
			.all<{ publication_id: string }>(),
	]);
	return {
		actor,
		display_name: profile?.display_name ?? generatedName(actor),
		publications: owned.results.map(unpack),
		liked: liked.results.map((r) => r.publication_id),
	};
}

export async function writeCommunity(
	db: CommunityDatabase,
	actor: string,
	action: CommunityWrite,
) {
	const name =
		action.action === "profile" ? action.display_name : generatedName(actor);
	const profile = `INSERT INTO community_profiles(owner_key,display_name,search_name) VALUES(?,?,?) ON CONFLICT(owner_key) ${action.action === "profile" ? "DO UPDATE SET display_name=excluded.display_name, search_name=excluded.search_name" : "DO NOTHING"}`;
	await db.prepare(profile).bind(actor, name, normalizeSearchText(name)).run();
	if (action.action === "profile") return { ok: true };
	if (action.action === "like") {
		if (action.liked) {
			await db
				.prepare(
					"INSERT OR IGNORE INTO community_likes(publication_id,owner_key) SELECT id,? FROM community_publications WHERE id=?",
				)
				.bind(actor, action.id)
				.run();
		} else {
			await db
				.prepare(
					"DELETE FROM community_likes WHERE publication_id=? AND owner_key=?",
				)
				.bind(action.id, actor)
				.run();
		}
		const count = await db
			.prepare(
				"SELECT count(l.owner_key) AS likes FROM community_publications p LEFT JOIN community_likes l ON p.id=l.publication_id WHERE p.id=? GROUP BY p.id",
			)
			.bind(action.id)
			.first<{ likes: number }>();
		return count ? { ok: true, ...count } : null;
	}
	if (action.action === "unpublish") {
		const removed = await db
			.prepare(
				"DELETE FROM community_publications WHERE owner_key=? AND id=? AND revision=?",
			)
			.bind(actor, action.id, action.revision)
			.run();
		return removed.meta.changes ? { ok: true } : null;
	}
	const { build, source_id, previous } = action;
	const kind = build.run ? "snapshot" : "loadout";
	const id = previous?.id ?? nanoid();
	const search = [
		build.title,
		...build.team.map((m) =>
			characterDisplayName(CHARACTERS_DATA[m.character.id]),
		),
		build.run ? LOADOUT_SNAPSHOT_TAG_LABELS[build.run.tag] : "",
	]
		.map(normalizeSearchText)
		.join(" ");
	const now = Date.now();
	// Create and update are separate so a stale tab can neither overwrite a newer
	// version nor resurrect an unpublished snapshot.
	const change = previous
		? await db
				.prepare(`UPDATE community_publications SET build=?,search_text=?,updated_at=?,revision=revision+1
 WHERE id=? AND owner_key=? AND source_id=? AND kind=? AND revision=?`)
				.bind(
					JSON.stringify(build),
					search,
					now,
					id,
					actor,
					source_id,
					kind,
					previous.revision,
				)
				.run()
		: await db
				.prepare(`INSERT INTO community_publications(id,owner_key,source_id,kind,build,search_text,created_at,updated_at)
 VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(owner_key,kind,source_id) DO NOTHING`)
				.bind(
					id,
					actor,
					source_id,
					kind,
					JSON.stringify(build),
					search,
					now,
					now,
				)
				.run();
	return change.meta.changes ? { ok: true, id, kind } : null;
}
