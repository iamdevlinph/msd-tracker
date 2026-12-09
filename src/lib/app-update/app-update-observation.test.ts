import { describe, expect, it } from "vitest";
import { APP_UPDATE_CONFIRMATION_MS } from "./app-info";
import {
	type AppUpdateObservation,
	observeAppUpdate,
} from "./app-update-observation";

const initial: AppUpdateObservation = {
	availableBuildId: null,
	candidate: null,
};

describe("observeAppUpdate", () => {
	it("confirms a different deployment before displaying the banner", () => {
		const candidate = observeAppUpdate(initial, "new", 100);
		expect(candidate.availableBuildId).toBeNull();
		expect(
			observeAppUpdate(candidate, "new", 100 + APP_UPDATE_CONFIRMATION_MS - 1)
				.availableBuildId,
		).toBeNull();
		expect(
			observeAppUpdate(candidate, "new", 100 + APP_UPDATE_CONFIRMATION_MS)
				.availableBuildId,
		).toBe("new");
	});

	it("preserves a confirmed update across failed and transient old-build checks", () => {
		const confirmed: AppUpdateObservation = {
			availableBuildId: "new",
			candidate: null,
		};
		const oldCandidate = observeAppUpdate(confirmed, null, 100);
		expect(oldCandidate.availableBuildId).toBe("new");
		expect(observeAppUpdate(oldCandidate, undefined, 200)).toEqual(confirmed);
		expect(observeAppUpdate(oldCandidate, "new", 300)).toEqual(confirmed);
		expect(
			observeAppUpdate(oldCandidate, null, 100 + APP_UPDATE_CONFIRMATION_MS)
				.availableBuildId,
		).toBeNull();
	});
});
