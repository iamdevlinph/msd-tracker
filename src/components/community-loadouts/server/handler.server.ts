import {
	COMMUNITY_DISABLED_STATUS,
	requestSchema,
} from "../utils/community-contract";
import {
	type CommunityDatabase,
	feed,
	readAccount,
	viewPublication,
	writeCommunity,
} from "./community-db.server";
import { googleIdentity } from "./google-identity.server";

const MAX_BODY_BYTES = 32 * 1024;
async function readBody(request: Request) {
	const reader = request.body?.getReader();
	if (!reader) return null;
	const decoder = new TextDecoder();
	let bytes = 0,
		text = "";
	for (;;) {
		const { value, done } = await reader.read();
		if (done) break;
		bytes += value.byteLength;
		if (bytes > MAX_BODY_BYTES) {
			await reader.cancel();
			return null;
		}
		text += decoder.decode(value, { stream: true });
	}
	return JSON.parse(text + decoder.decode());
}
export async function handleCommunity(request: Request, env: unknown) {
	const headers = new Headers({ "Cache-Control": "private, no-store" });
	const respond = (value: unknown, status = 200) =>
		Response.json(value, { status, headers });
	if (request.method !== "POST") return respond(null, 405);
	if (request.headers.get("origin") !== new URL(request.url).origin)
		return respond(null, 403);
	if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
		return respond(null, 415);
	const parsed = requestSchema.safeParse(
		await readBody(request).catch(() => null),
	);
	if (!parsed.success) return respond(null, 400);
	const db = (env as { COMMUNITY_DB?: CommunityDatabase })?.COMMUNITY_DB;
	const command = parsed.data;
	if (!db) {
		// Never acknowledge a write when storage is unavailable.
		if ("actor" in command) return respond(null, 503);
		// PR #46 only. The branch alias and immutable commit links can read
		// samples. Never serve them from a production origin or a bound Worker.
		if (
			import.meta.env.COMMUNITY_PR_46 &&
			command.action !== "account" &&
			/^(feature-community-loadouts|[a-f0-9]{8})-msd-tracker\.iamdevlinph\.workers\.dev$/.test(
				new URL(request.url).hostname,
			)
		) {
			const { samples, sampleFeed } = await import("./pr-46-samples.server");
			if (command.action === "feed") {
				if (command.filters.mine || command.filters.liked)
					return respond(null, 401);
				return respond(sampleFeed(command.filters));
			}
			const item = samples.find(
				(p) => p.id === command.id && p.kind === command.kind,
			);
			return respond(item ?? null, item ? 200 : 404);
		}
		return new Response(null, { status: COMMUNITY_DISABLED_STATUS, headers });
	}
	try {
		if (command.action === "view") {
			const item = await viewPublication(db, command.kind, command.id);
			return respond(item, item ? 200 : 404);
		}
		if (
			command.action === "feed" &&
			!command.filters.liked &&
			!command.filters.mine
		)
			return respond(await feed(db, command.filters, null));
		const actor = await googleIdentity(request, headers);
		if (command.action === "account")
			return respond(actor ? await readAccount(db, actor) : null);
		if (!actor) return respond(null, 401);
		if (command.action === "feed")
			return respond(await feed(db, command.filters, actor));
		if (command.actor !== actor) return respond(null, 403);
		const outcome = await writeCommunity(db, actor, command);
		return outcome ? respond(outcome) : respond(null, 409);
	} catch {
		return respond(null, 503);
	}
}
