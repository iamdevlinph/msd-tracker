// @vitest-environment jsdom
import {
	createMemoryHistory,
	createRootRoute,
	createRouter,
	RouterContextProvider,
} from "@tanstack/react-router";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAnalyticsConsent } from "@/components/privacy/hooks/use-analytics-consent";
import { MEASUREMENT_ID } from "@/components/privacy/utils/google-analytics";
import { AnalyticsSettingsCard } from "@/components/settings/components/analytics-settings-card";
import { AnalyticsConsent } from "./analytics-consent";

// Exercise the actual GA4 integration up to the browser's network boundary.
const renderPage = () => {
	const router = createRouter({
		routeTree: createRootRoute(),
		history: createMemoryHistory({ initialEntries: ["/settings"] }),
	});
	const TestPage = () => {
		const ga = useGoogleAnalytics();
		return (
			<>
				<AnalyticsConsent />
				<AnalyticsSettingsCard />
				<button type="button" onClick={() => ga.event("checklist_complete")}>
					Complete task
				</button>
			</>
		);
	};
	return render(
		<RouterContextProvider router={router}>
			<TestPage />
		</RouterContextProvider>,
	);
};

const clickButton = (name: string) =>
	fireEvent.click(screen.getByRole("button", { name }));
const analyticsSwitch = () =>
	screen.getByRole("switch", { name: "Analytics cookies" });
const tagScripts = () =>
	document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]');
const disableKey = `ga-disable-${MEASUREMENT_ID}` as const;
const browser = window as Window & {
	dataLayer?: IArguments[];
	gtag?: unknown;
	[disableKey]?: boolean;
};
const commands = () =>
	(browser.dataLayer ?? []).map((command) => Array.from(command));

const cleanupBrowser = () => {
	tagScripts().forEach((script) => {
		script.remove();
	});
	delete browser.gtag;
	delete browser.dataLayer;
	delete browser[disableKey];
	useAnalyticsConsent.setState(useAnalyticsConsent.getInitialState());
};

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	localStorage.clear();
	cleanupBrowser();
});

describe("Analytics consent", () => {
	it("preserves a browser opt-out even when this site has saved consent", () => {
		const view = renderPage();
		clickButton("Accept");
		view.unmount();
		cleanupBrowser();
		browser[disableKey] = true;
		renderPage();
		expect(browser[disableKey]).toBe(true);
		expect((analyticsSwitch() as HTMLButtonElement).disabled).toBe(true);
		expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
		clickButton("Complete task");
		expect(commands()).toEqual([]);
		expect(tagScripts()).toHaveLength(0);
	});

	it("discards earlier actions and starts with just the current page after opt-in", () => {
		renderPage();
		expect(analyticsSwitch().getAttribute("aria-checked")).toBe("false");
		expect(
			screen.getByRole("region", { name: "Allow analytics cookies?" }),
		).toBeTruthy();
		clickButton("Complete task");
		expect(tagScripts()).toHaveLength(0);
		expect(commands()).toEqual([]);

		clickButton("Accept");
		expect(screen.queryByRole("button", { name: "Decline" })).toBeNull();
		expect(tagScripts()).toHaveLength(1);
		expect(analyticsSwitch().getAttribute("aria-checked")).toBe("true");
		expect(commands().slice(0, 2)).toEqual([
			[
				"consent",
				"default",
				{
					analytics_storage: "denied",
					ad_storage: "denied",
					ad_personalization: "denied",
					ad_user_data: "denied",
				},
			],
			["consent", "update", { analytics_storage: "granted" }],
		]);
		expect(commands().filter(([command]) => command === "event")).toEqual([
			[
				"event",
				"page_view",
				expect.objectContaining({ page_path: "/settings" }),
			],
		]);
		clickButton("Complete task");
		expect(commands().at(-1)?.slice(0, 2)).toEqual([
			"event",
			"checklist_complete",
		]);
	});

	it("remembers a decline and respects an opt-in and withdrawal in Settings", () => {
		const view = renderPage();
		clickButton("Decline");
		view.unmount();
		useAnalyticsConsent.setState(useAnalyticsConsent.getInitialState());
		renderPage();
		expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
		clickButton("Complete task");
		expect(tagScripts()).toHaveLength(0);
		expect(commands()).toEqual([]);

		fireEvent.click(analyticsSwitch());
		expect(tagScripts()).toHaveLength(1);
		analyticsSwitch().focus();
		fireEvent.click(analyticsSwitch());
		expect(document.activeElement).toBe(analyticsSwitch());
		expect(browser[disableKey]).toBe(true);
		expect(commands().at(-1)).toEqual([
			"consent",
			"update",
			expect.objectContaining({ analytics_storage: "denied" }),
		]);
		const afterWithdrawal = commands();
		clickButton("Complete task");
		expect(commands()).toEqual(afterWithdrawal);
		fireEvent.click(analyticsSwitch());
		expect(tagScripts()).toHaveLength(1);
		expect(commands().some(([, name]) => name === "checklist_complete")).toBe(
			false,
		);
	});

	it("restores an opt-in and clears tracker cookies on withdrawal while preserving sign-in", () => {
		const view = renderPage();
		clickButton("Accept");
		view.unmount();
		cleanupBrowser();
		renderPage();
		expect(analyticsSwitch().getAttribute("aria-checked")).toBe("true");
		expect(tagScripts()).toHaveLength(1);
		expect(screen.queryByRole("button", { name: "Decline" })).toBeNull();
		const session = `_ga_${MEASUREMENT_ID.replace(/^G-/, "")}`;
		for (const name of ["_ga", session, "sign_in"]) {
			// biome-ignore lint/suspicious/noDocumentCookie: Simulate existing browser cookies.
			document.cookie = `${name}=fixture; Path=/`;
		}
		fireEvent.click(analyticsSwitch());
		expect(document.cookie).toBe("sign_in=fixture");
		// biome-ignore lint/suspicious/noDocumentCookie: Remove the remaining fixture.
		document.cookie = "sign_in=; Max-Age=0; Path=/";
	});

	it("stops in an open tab when another tab clears the browser preference", () => {
		renderPage();
		clickButton("Accept");
		act(() => {
			localStorage.clear();
			window.dispatchEvent(new StorageEvent("storage", { key: null }));
		});
		expect(analyticsSwitch().getAttribute("aria-checked")).toBe("false");
		expect(screen.getByRole("button", { name: "Decline" })).toBeTruthy();
		expect(browser[disableKey]).toBe(true);
	});

	it("defaults to off when storage is unavailable and still lets visitors decline", () => {
		const unavailable = () => {
			throw new DOMException("Storage unavailable", "SecurityError");
		};
		vi.spyOn(Storage.prototype, "getItem").mockImplementation(unavailable);
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(unavailable);
		vi.spyOn(document, "cookie", "set").mockImplementation(unavailable);
		renderPage();
		clickButton("Decline");
		clickButton("Complete task");
		expect(tagScripts()).toHaveLength(0);
		expect(commands()).toEqual([]);
		expect(screen.getByRole("status").textContent).toContain("couldn’t save");
	});
});
