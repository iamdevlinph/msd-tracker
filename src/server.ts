import { handleCommunity } from "@/components/community-loadouts/server/handler.server";
import { COMMUNITY_API } from "@/components/community-loadouts/utils/community-contract";
import { APP_BUILD_ID, APP_UPDATE_PATH } from "@/lib/app-update/app-info";
import {
	createAppUpdateResponse,
	prepareDocumentResponse,
} from "@/lib/app-update/app-update-response.server";

let cachedFetch:
	| ((req: Request, env: unknown, ctx: unknown) => Promise<Response>)
	| null = null;

async function getFetch() {
	if (cachedFetch) return cachedFetch;
	const mod = await import("@tanstack/react-start/server");
	cachedFetch = mod.createStartHandler(mod.defaultStreamHandler) as (
		req: Request,
		env: unknown,
		ctx: unknown,
	) => Promise<Response>;
	return cachedFetch;
}

if (import.meta.hot) {
	import.meta.hot.accept(() => {
		cachedFetch = null;
	});
}

export default {
	async fetch(request: Request, env: unknown, ctx: unknown) {
		if (new URL(request.url).pathname === COMMUNITY_API)
			return handleCommunity(request, env);
		if (new URL(request.url).pathname === APP_UPDATE_PATH) {
			return createAppUpdateResponse(request, APP_BUILD_ID);
		}
		const fn = await getFetch();
		return prepareDocumentResponse(request, await fn(request, env, ctx));
	},
};
