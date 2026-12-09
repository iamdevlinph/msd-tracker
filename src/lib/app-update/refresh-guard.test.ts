import { describe, expect, it } from "vitest";
import { isRefreshSyncBlocked } from "./refresh-guard";

describe("refresh sync guard", () => {
	it("protects queued and active Drive operations", () => {
		const idle = {
			syncStatus: "idle",
			syncInProgress: false,
			syncConflict: null,
		} as const;
		expect(isRefreshSyncBlocked(idle)).toBe(false);
		expect(isRefreshSyncBlocked({ ...idle, syncStatus: "pending" })).toBe(true);
		expect(isRefreshSyncBlocked({ ...idle, syncStatus: "syncing" })).toBe(true);
		expect(isRefreshSyncBlocked({ ...idle, syncInProgress: true })).toBe(true);
		expect(isRefreshSyncBlocked({ ...idle, syncStatus: "failed" })).toBe(false);
	});
});
