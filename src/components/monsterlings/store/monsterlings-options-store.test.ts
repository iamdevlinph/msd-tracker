// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { APP_BUILD_ID } from "@/lib/app-update/app-info";

const { monsterlingsData } = vi.hoisted(() => ({
	monsterlingsData: {
		100001: { id: 100_001, name: "Reginula" },
		100002: { id: 100_002, name: "Sorin" },
		200004: { id: 200_004, name: "Holy Big Bro" },
		200005: { id: 200_005, name: "Holy Moley Mole" },
	},
}));

vi.mock("@/data/monsterlings/MONSTERLINGS_DATA", () => ({
	MONSTERLINGS_DATA: monsterlingsData,
}));

import {
	MONSTERLING_OPTIONS_CACHE,
	useMonsterOptionStore,
} from "@/components/monsterlings/store/monsterlings-options-store";

afterEach(() => {
	useMonsterOptionStore.setState(useMonsterOptionStore.getInitialState());
	localStorage.removeItem(MONSTERLING_OPTIONS_CACHE);
});

describe("monsterling options store", () => {
	it("rebuilds an older cached version so newly added Monsterlings appear", () => {
		useMonsterOptionStore.setState({
			monsterlingOptions: [{ label: "Reginula", value: "100001" }],
			version: "1.2.0",
		});

		const options = useMonsterOptionStore.getState().getMonsterlingOptions();

		expect(options).toContainEqual({ label: "Sorin", value: "100002" });
	});

	it("refreshes a returning player's saved options when the build adds event Monsterlings", async () => {
		localStorage.setItem(
			MONSTERLING_OPTIONS_CACHE,
			JSON.stringify({
				state: {
					monsterlingOptions: [
						{ label: "Reginula", value: "100001" },
						{ label: "Sorin", value: "100002" },
					],
					version: "1.4.0",
				},
				version: 0,
			}),
		);
		await useMonsterOptionStore.persist.rehydrate();

		const options = useMonsterOptionStore.getState().getMonsterlingOptions();

		expect(options).toContainEqual({ label: "Holy Big Bro", value: "200004" });
		expect(options).toContainEqual({
			label: "Holy Moley Mole",
			value: "200005",
		});
		expect(useMonsterOptionStore.getState().version).toBe(APP_BUILD_ID);
	});
});
