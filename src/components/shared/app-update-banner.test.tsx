// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { APP_UPDATE_SNOOZE_MS, APP_VERSION } from "@/lib/app-update/app-info";
import type { StoreState } from "@/stores/app-store";
import { AppUpdateBanner } from "./app-update-banner";
import { AppVersionLabel } from "./app-version-label";

const mocks = vi.hoisted(() => ({
	useAppUpdate: vi.fn(),
	reloadApp: vi.fn(),
	event: vi.fn(),
	sync: {
		syncStatus: "idle" as StoreState["syncStatus"],
		syncInProgress: false,
		syncConflict: null as StoreState["syncConflict"],
	},
}));

vi.mock("@/lib/app-update/use-app-update", () => ({
	useAppUpdate: mocks.useAppUpdate,
}));
vi.mock("@/lib/app-update/app-update-client", () => ({
	reloadApp: mocks.reloadApp,
}));
vi.mock("tanstack-router-ga4", () => ({
	useGoogleAnalytics: () => ({ event: mocks.event }),
}));
vi.mock("@/stores/app-store", () => ({
	useAppStore: Object.assign(
		(selector: (state: typeof mocks.sync) => unknown) => selector(mocks.sync),
		{ getState: () => mocks.sync },
	),
}));

const renderBanner = () => {
	const client = new QueryClient();
	const content = () => (
		<QueryClientProvider client={client}>
			<AppUpdateBanner />
			<input aria-label="Unsaved draft" defaultValue="original" />
		</QueryClientProvider>
	);
	const view = render(content());
	return { client, rerender: () => view.rerender(content()) };
};

beforeEach(() => {
	mocks.sync.syncStatus = "idle";
	mocks.sync.syncInProgress = false;
	mocks.sync.syncConflict = null;
	mocks.useAppUpdate.mockReturnValue("new-build");
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.clearAllMocks();
});

describe("AppUpdateBanner", () => {
	it("shows no banner when current and displays the app version separately", () => {
		mocks.useAppUpdate.mockReturnValue(null);
		renderBanner();
		render(<AppVersionLabel />);
		expect(screen.queryByText("Application update available")).toBeNull();
		expect(screen.getByText(`v${APP_VERSION}`)).toBeTruthy();
	});

	it("snoozes without losing the current draft and reminds after five minutes", () => {
		vi.useFakeTimers();
		renderBanner();
		const draft = screen.getByLabelText("Unsaved draft") as HTMLInputElement;
		fireEvent.change(draft, { target: { value: "unsaved" } });
		fireEvent.click(screen.getByRole("button", { name: "Later" }));
		expect(mocks.event).toHaveBeenCalledWith(ANALYTICS_EVENTS.APP_UPDATE_LATER);
		expect(screen.queryByText("Application update available")).toBeNull();
		act(() => {
			vi.advanceTimersByTime(APP_UPDATE_SNOOZE_MS);
		});
		expect(screen.getByText("Application update available")).toBeTruthy();
		expect(draft.value).toBe("unsaved");
		expect(mocks.reloadApp).not.toHaveBeenCalled();
	});

	it("blocks pending sync, rechecks on click, and reloads only when safe", () => {
		mocks.sync.syncStatus = "pending";
		const { rerender } = renderBanner();
		const refresh = screen.getByRole("button", {
			name: "Refresh now",
		}) as HTMLButtonElement;
		expect(refresh.disabled).toBe(true);
		mocks.sync.syncStatus = "idle";
		rerender();
		expect(refresh.disabled).toBe(false);
		mocks.sync.syncInProgress = true;
		fireEvent.click(refresh);
		expect(mocks.reloadApp).not.toHaveBeenCalled();
		mocks.sync.syncInProgress = false;
		fireEvent.click(refresh);
		expect(mocks.reloadApp).toHaveBeenCalledTimes(1);
		expect(mocks.event).toHaveBeenCalledWith(
			ANALYTICS_EVENTS.APP_UPDATE_REFRESH,
		);
	});
});
