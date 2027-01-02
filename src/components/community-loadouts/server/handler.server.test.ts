import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G_REFRESH_TOKEN_COOKIE } from "@/constants";
import {
	type CommunityAccount,
	type CommunityPage,
	DEFAULT_FILTERS,
} from "../utils/community-contract";
import { DEFAULT_SHARING } from "../utils/sharing-options";
import { handleCommunity } from "./handler.server";

vi.mock("./pr-46-samples.server", () => ({
	samples: [],
	sampleFeed: () => ({ sample: true, items: [], total: 0 }),
}));

vi.mock("@/data/characters/CHARACTERS_DATA", () => ({
	CHARACTERS_DATA: {
		11: { id: 11, name: "Indigo", element_id: 1 },
		12: { id: 12, name: "Rose", element_id: 2 },
		13: { id: 13, name: "Violet", element_id: 3 },
		14: { id: 14, name: "Sienna", element_id: 4 },
	},
}));
vi.mock("@/data/monsterlings/MONSTERLINGS_DATA", () => ({
	MONSTERLINGS_DATA: { 17: { region_id: 1 } },
}));
vi.mock("@/data/equipment/EQUIPMENT_DATA", () => ({
	EQUIPMENT_DATA: { 42: { part_type: "headgear" } },
	EQUIPMENT_PART_TYPES: ["headgear", "chestpiece", "gloves", "footwear"],
}));
vi.mock("@/data/artifacts/ARTIFACTS_DATA", () => ({
	ARTIFACTS_DATA: { 77: {} },
}));

let db: DatabaseSync;
const origin = "https://test.example";
const env = {
	COMMUNITY_DB: {
		prepare: (sql: string) => {
			const stmt = db.prepare(sql);
			return {
				bind: (...args: Array<number | string>) => ({
					first: async () => stmt.get(...args) ?? null,
					all: async () => ({ results: stmt.all(...args) }),
					run: async () => ({ meta: stmt.run(...args) }),
				}),
			};
		},
	},
};
const send = (
	command: unknown,
	user?: string,
	from = origin,
	bindings: Partial<typeof env> = env,
) =>
	handleCommunity(
		new Request(`${origin}/api/community`, {
			method: "POST",
			headers: {
				origin: from,
				"Content-Type": "application/json",
				cookie: user ? `${G_REFRESH_TOKEN_COOKIE}=${user}` : "",
			},
			body: JSON.stringify(command),
		}),
		bindings,
	);
async function request<T>(command: unknown, user?: string) {
	const response = await send(command, user);
	expect(response.status).toBe(200);
	return response.json() as Promise<T>;
}
const account = (user: string) =>
	request<CommunityAccount>({ action: "account" }, user);
const feed = (filters: Partial<typeof DEFAULT_FILTERS> = {}, user?: string) =>
	request<CommunityPage>(
		{ action: "feed", filters: { ...DEFAULT_FILTERS, ...filters } },
		user,
	);
const build = (ids = [11, 12, 13]) => ({
	title: "Team One",
	sharing: DEFAULT_SHARING,
	notes: "private",
	run: null,
	team: ids.map((id) => ({
		character: {
			id,
			awakening: 2,
			skills: { basic: 1, special: 2, switch: 3, ultimate: 4 },
			email: "private",
		},
		artifact: { artifact_id: 77, fusion_level: 2, id: "private" },
		equipment: [42, null, null, null],
		monsterlings: [
			{
				monsterling_id: 17,
				tier_id: 5,
				traits: [{ tier_id: 5, stat_id: 1 }],
				level: 3,
				usedBy: "private",
			},
			null,
			null,
			null,
		],
		stats: { pinned: ["atk"], values: { atk: 100, hp: 500 } },
	})),
});
const publish = (actor: string) => ({
	action: "publish",
	actor,
	previous: null,
	source_id: "private-id",
	build: build(),
});
beforeEach(() => {
	db = new DatabaseSync(":memory:");
	db.exec(readFileSync("migrations/0001_community.sql", "utf8"));
	vi.stubGlobal(
		"fetch",
		vi.fn(async (url: string, options: RequestInit) => {
			if (url === "https://oauth2.googleapis.com/token") {
				const token = (options.body as URLSearchParams).get("refresh_token");
				return token === "expired"
					? Response.json({}, { status: 400 })
					: Response.json({ access_token: token, refresh_token: "rotated" });
			}
			if (url !== "https://openidconnect.googleapis.com/v1/userinfo")
				throw Error("Unexpected request");
			return Response.json({
				sub: new Headers(options.headers).get("Authorization")?.slice(7),
				name: "private",
				email: "private@example.test",
			});
		}),
	);
});
afterEach(() => {
	db.close();
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("Community API using the D1 migration", () => {
	it("limits public examples to the unbound feature preview", async () => {
		const preview =
			"https://feature-community-loadouts-msd-tracker.iamdevlinph.workers.dev";
		const read = (host: string, bindings: Partial<typeof env> = {}) =>
			handleCommunity(
				new Request(`${host}/api/community`, {
					method: "POST",
					headers: { origin: host, "Content-Type": "application/json" },
					body: JSON.stringify({ action: "feed", filters: DEFAULT_FILTERS }),
				}),
				bindings,
			);
		vi.stubEnv("COMMUNITY_PR_46", "");
		expect((await read(preview)).status).toBe(204);
		vi.stubEnv("COMMUNITY_PR_46", "true");
		expect(await (await read(preview)).json()).toMatchObject({ sample: true });
		expect((await read("https://msd-tracker.debu.games")).status).toBe(204);
		expect(await (await read(preview, env)).json()).toEqual({
			total: 0,
			items: [],
		});
		expect(fetch).not.toHaveBeenCalled();
	});

	it("reports disabled reads and rejects writes without a database or a Google request", async () => {
		const unbound = (command: unknown) => send(command, "viewer", origin, {});
		expect((await unbound({ action: "account" })).status).toBe(204);
		expect(
			(await unbound({ action: "feed", filters: DEFAULT_FILTERS })).status,
		).toBe(204);
		expect((await unbound(publish("viewer"))).status).toBe(503);
		expect(fetch).not.toHaveBeenCalled();
	});

	it("serves anonymous reads and checks the current Google session for every private action", async () => {
		expect(await feed()).toEqual({ total: 0, items: [] });
		expect(await request({ action: "account" })).toBeNull();
		expect(fetch).not.toHaveBeenCalled();
		expect((await send(publish("owner"))).status).toBe(401);
		expect((await send(publish("owner"), "expired")).status).toBe(401);
		expect((await send(publish("owner"), "other")).status).toBe(403);
		expect(
			(await send(publish("owner"), "owner", "https://wrong.example")).status,
		).toBe(403);
		expect(
			(
				await send({
					action: "feed",
					filters: { ...DEFAULT_FILTERS, mine: true },
				})
			).status,
		).toBe(401);
		expect(
			(
				await send({
					action: "feed",
					filters: { ...DEFAULT_FILTERS, liked: true },
				})
			).status,
		).toBe(401);
		const signed = await send({ action: "account" }, "owner");
		expect(signed.headers.get("set-cookie")).toContain("rotated");
		expect(signed.headers.get("cache-control")).toContain("no-store");
		expect(JSON.stringify(await signed.json())).not.toContain("owner");
	});
	it("keeps the link and likes on edits, rejects stale or unauthorized writes and removes likes on unpublish", async () => {
		const { actor } = await account("owner");
		const { actor: viewer } = await account("reader");
		const command = publish(actor);
		const { id } = await request<{ id: string }>(command, "owner");
		expect((await send(command, "owner")).status).toBe(409);
		const previous = { id, revision: 1 };
		const update = {
			...command,
			previous,
			build: { ...build(), title: "Updated team" },
		};
		expect((await send({ ...update, actor: viewer }, "reader")).status).toBe(
			409,
		);
		const remove = { action: "unpublish", ...previous, actor };
		expect((await send({ ...remove, actor: viewer }, "reader")).status).toBe(
			409,
		);
		const like = { action: "like", actor: viewer, id, liked: true };
		for (let i = 0; i < 2; i++)
			expect(await request(like, "reader")).toMatchObject({ likes: 1 });
		expect((await feed({ liked: true }, "reader")).total).toBe(1);
		expect((await feed({ mine: true }, "reader")).total).toBe(0);
		const [first] = (await feed()).items;
		expect(JSON.stringify(first)).not.toMatch(
			/private|source_id|owner_key|actor|revision|email|usedBy/,
		);
		expect(first.build.team[0].stats?.values).toEqual({ atk: 100 });
		await request(update, "owner");
		expect((await send(update, "owner")).status).toBe(409);
		expect((await send(remove, "owner")).status).toBe(409);
		const view = { action: "view", id, kind: "loadout" };
		expect(await request(view)).toMatchObject({
			id,
			likes: 1,
			created_at: first.created_at,
			build: { title: "Updated team" },
		});
		expect((await send({ ...view, kind: "snapshot" })).status).toBe(404);
		expect(await request({ ...like, liked: false }, "reader")).toMatchObject({
			likes: 0,
		});
		await request(like, "reader");
		await request({ ...remove, revision: 2 }, "owner");
		expect((await account("reader")).liked).toEqual([]);
		expect((await send(view)).status).toBe(404);
		expect(
			(await send({ ...update, previous: { id, revision: 2 } }, "owner"))
				.status,
		).toBe(409);
	});
	it("filters the full catalog, supports partial or complete matches and sorts timed clears before missing times", async () => {
		const { actor } = await account("owner");
		await request(
			{ action: "profile", actor, display_name: "Sun Rider" },
			"owner",
		);
		await request(publish(actor), "owner");
		for (const time of ["00:00.00", "01:10.00", "00:09.30"]) {
			await request(
				{
					...publish(actor),
					source_id: time.replace(/\D/g, ""),
					build: {
						...build([11, 13, 14]),
						title: time,
						run: { tag: "rift", details: { level: 3, clear_time: time } },
					},
				},
				"owner",
			);
		}
		expect((await feed({ characters: [12, 14] })).total).toBe(4);
		expect((await feed({ characters: [12, 14], match: "all" })).total).toBe(0);
		expect((await feed({ characters: [11, 12], match: "all" })).total).toBe(1);
		expect((await feed({ owned: [11, 12, 13] })).total).toBe(1);
		expect((await feed({ owned: [] })).total).toBe(0);
		expect((await feed({ elements: [4] })).total).toBe(3);
		expect((await feed({ query: "rose" })).total).toBe(1);
		expect((await feed({ query: "sun rider" })).total).toBe(4);
		expect(
			(await feed({ kind: "snapshot", tag: "rift", sort: "time" })).items.map(
				(item) => item.build.title,
			),
		).toEqual(["00:09.30", "01:10.00", "00:00.00"]);
	});
	it("orders filtered titles alphabetically or by first publication", async () => {
		const { actor } = await account("owner");
		const now = vi.spyOn(Date, "now");
		const titles = ["Rose build", "zulu", "alpha"];
		for (const [index, title] of titles.entries()) {
			now.mockReturnValue(1000 + index);
			await request(
				{
					...publish(actor),
					source_id: String(index),
					build: { ...build(), title },
				},
				"owner",
			);
		}
		const sorted = async (sort: typeof DEFAULT_FILTERS.sort) =>
			(await feed({ sort, query: "rose" })).items.map(
				(item) => item.build.title,
			);
		expect(await sorted("name-asc")).toEqual(["alpha", "Rose build", "zulu"]);
		expect(await sorted("name-desc")).toEqual(["zulu", "Rose build", "alpha"]);
		expect(await sorted("oldest")).toEqual(titles);
	});

	it("combines boss and run filters before counting the results, independently of team elements", async () => {
		const { actor } = await account("owner");
		const clear = { level: 3, clear_time: "00:25.00" };
		const runs = [
			{
				tag: "conquest",
				details: { ...clear, boss_id: 38, difficulty: "abyss" },
			},
			{
				tag: "conquest",
				details: { ...clear, boss_id: 67, difficulty: "void" },
			},
			{ tag: "conquest", details: { ...clear, difficulty: "void" } },
			{
				tag: "legendary_conquest",
				details: { monsterling_id: 100_001, element_id: 4, score: 100 },
			},
			{
				tag: "legendary_conquest",
				details: { monsterling_id: 100_002, element_id: 5, score: 200 },
			},
			{ tag: "elemental_sanctum", details: { ...clear, element_id: 4 } },
		];
		for (const [index, run] of runs.entries()) {
			await request(
				{
					...publish(actor),
					source_id: String(index),
					build: { ...build(), run },
				},
				"owner",
			);
		}
		const conquest: Partial<typeof DEFAULT_FILTERS> = {
			tag: "conquest",
			boss_ids: [38, 67],
		};
		expect((await feed({ tag: "conquest" })).total).toBe(3);
		expect((await feed(conquest)).total).toBe(2);
		expect(await feed({ ...conquest, difficulty: "void" })).toMatchObject({
			total: 1,
			items: [{ build: { run: { details: { boss_id: 67 } } } }],
		});
		const legendary = {
			tag: "legendary_conquest",
			legendary_boss_id: 100_002,
		} as const;
		expect((await feed({ ...legendary, run_elements: [4] })).total).toBe(0);
		expect(
			await feed({ ...legendary, run_elements: [4, 5], elements: [1] }),
		).toMatchObject({
			total: 1,
			items: [{ build: { run: { details: { monsterling_id: 100_002 } } } }],
		});
		expect(
			(await feed({ tag: "elemental_sanctum", run_elements: [1] })).total,
		).toBe(0);
		expect(
			(await feed({ tag: "elemental_sanctum", run_elements: [4] })).total,
		).toBe(1);
	});

	it("rejects boss IDs from the wrong category and unknown run values", async () => {
		for (const filters of [
			{ tag: "conquest", boss_ids: [100_001] },
			{ tag: "conquest", difficulty: "impossible" },
			{ tag: "legendary_conquest", legendary_boss_id: 38 },
			{ tag: "elemental_sanctum", run_elements: [999] },
		]) {
			expect(
				(
					await send({
						action: "feed",
						filters: { ...DEFAULT_FILTERS, ...filters },
					})
				).status,
			).toBe(400);
		}
	});

	it("paginates without gaps and rejects unsupported page sizes", async () => {
		const { actor } = await account("owner");
		for (let i = 0; i < 13; i++) {
			await request({ ...publish(actor), source_id: String(i) }, "owner");
		}
		const first = await feed();
		const last = await feed({ page: 2 });
		expect(first.items).toHaveLength(12);
		expect(last.items).toHaveLength(1);
		expect(last.total).toBe(13);
		const combined = await feed({ page_size: 24 });
		expect(combined.items).toEqual([...first.items, ...last.items]);
		expect(
			(
				await send({
					action: "feed",
					filters: { ...DEFAULT_FILTERS, page_size: 999 },
				})
			).status,
		).toBe(400);
	});

	it("rejects invalid teams, hidden data, oversized and malformed requests before authentication", async () => {
		const command = publish("actor");
		for (const data of [
			build([11, 11, 12]),
			build([11, 12, 999]),
			{ ...build(), sharing: { ...DEFAULT_SHARING, stats: false } },
			{ ...build(), title: " ".repeat(33000) },
		]) {
			expect((await send({ ...command, build: data }, "user")).status).toBe(
				400,
			);
		}
		expect(fetch).not.toHaveBeenCalled();
	});
});
