import { afterEach, describe, expect, it, vi } from "vitest";
import { APP_UPDATE_PATH } from "./app-info";
import { checkAppUpdate } from "./app-update-client";

const loaded = "a".repeat(64);
const deployed = "b".repeat(64);

afterEach(() => vi.unstubAllGlobals());

describe("checkAppUpdate", () => {
	it("compares the loaded build with the uncached deployed identity", async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(Response.json({ buildId: loaded }))
			.mockResolvedValueOnce(Response.json({ buildId: deployed }));
		vi.stubGlobal("fetch", fetchMock);
		expect(await checkAppUpdate(loaded)).toBeNull();
		expect(await checkAppUpdate(loaded)).toBe(deployed);
		expect(fetchMock).toHaveBeenCalledWith(
			APP_UPDATE_PATH,
			expect.objectContaining({ cache: "no-store", redirect: "error" }),
		);
	});

	it("treats invalid or unavailable responses as unknown, not a new release", async () => {
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockResolvedValueOnce(Response.json({ buildId: "invalid" }))
				.mockResolvedValueOnce(new Response("<html>error</html>"))
				.mockRejectedValueOnce(new Error("offline")),
		);
		expect(await checkAppUpdate(loaded)).toBeUndefined();
		expect(await checkAppUpdate(loaded)).toBeUndefined();
		expect(await checkAppUpdate(loaded)).toBeUndefined();
	});
});
