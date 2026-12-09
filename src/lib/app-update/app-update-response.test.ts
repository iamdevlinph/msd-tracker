import { describe, expect, it } from "vitest";
import {
	createAppUpdateResponse,
	prepareDocumentResponse,
} from "./app-update-response.server";

const url = "https://msd-tracker.debu.games/api/app-update";

describe("application update responses", () => {
	it("serves the deployed build identity without caching", async () => {
		const response = createAppUpdateResponse(new Request(url), "new-build");
		expect(response.status).toBe(200);
		expect(response.headers.get("Cache-Control")).toContain("no-store");
		expect(await response.json()).toEqual({ buildId: "new-build" });
		const head = createAppUpdateResponse(
			new Request(url, { method: "HEAD" }),
			"new-build",
		);
		expect(await head.text()).toBe("");
		expect(
			createAppUpdateResponse(
				new Request(url, { method: "POST" }),
				"new-build",
			).status,
		).toBe(405);
	});

	it("makes documents reloadable without altering other responses", async () => {
		const request = new Request("https://msd-tracker.debu.games/checklist");
		const html = new Response("<html>tracker</html>", {
			headers: { "Content-Type": "text/html", "X-Test": "preserved" },
		});
		const prepared = prepareDocumentResponse(request, html);
		expect(prepared.headers.get("Cache-Control")).toBe("private, no-store");
		expect(prepared.headers.get("X-Test")).toBe("preserved");
		expect(await prepared.text()).toBe("<html>tracker</html>");
		const asset = new Response("asset", {
			headers: { "Content-Type": "application/javascript" },
		});
		expect(prepareDocumentResponse(request, asset)).toBe(asset);
	});
});
