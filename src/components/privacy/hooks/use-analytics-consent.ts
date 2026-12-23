import { create } from "zustand";
import {
	allowAnalytics,
	blockAnalytics,
	hasBrowserOptOut,
} from "@/components/privacy/utils/google-analytics";

export const ANALYTICS_CHOICE = {
	ACCEPT: "accepted",
	DECLINE: "declined",
} as const;

type Choice = (typeof ANALYTICS_CHOICE)[keyof typeof ANALYTICS_CHOICE];
const STORAGE_KEY = "msd-tracker:analytics-consent:v1";

type ConsentState = {
	choice: Choice | null | undefined;
	isTemporary: boolean;
	isBlockedByBrowser: boolean;
};

// This choice belongs to the browser, independently of any synced player data.
export const useAnalyticsConsent = create<ConsentState>(() => ({
	choice: undefined,
	isTemporary: false,
	isBlockedByBrowser: false,
}));

const applyChoice = (choice: Choice | null, isTemporary = false) => {
	if (choice === ANALYTICS_CHOICE.ACCEPT) allowAnalytics();
	else blockAnalytics();
	useAnalyticsConsent.setState({ choice, isTemporary });
};

export const chooseAnalytics = (choice: Choice) => {
	if (useAnalyticsConsent.getState().isBlockedByBrowser) return;
	try {
		localStorage.setItem(STORAGE_KEY, choice);
	} catch {
		// A failed write should never leave an old opt-in active on reload.
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {
			// Storage may be inaccessible in this browser.
		}
		applyChoice(choice, true);
		return;
	}
	applyChoice(choice);
};

const restoreChoice = () => {
	let saved: string | null = null;
	try {
		saved = localStorage.getItem(STORAGE_KEY);
	} catch {
		// Ask again if this browser has no readable preference.
	}
	applyChoice(
		saved === ANALYTICS_CHOICE.ACCEPT || saved === ANALYTICS_CHOICE.DECLINE
			? saved
			: null,
	);
};

export const watchAnalyticsConsent = () => {
	// Respect a browser opt-out present before this app controls the tag.
	const { choice, isBlockedByBrowser } = useAnalyticsConsent.getState();
	if (isBlockedByBrowser) return;
	if (choice === undefined && hasBrowserOptOut()) {
		blockAnalytics();
		useAnalyticsConsent.setState({
			isBlockedByBrowser: true,
			choice: ANALYTICS_CHOICE.DECLINE,
		});
		return;
	}
	restoreChoice();
	const handleStorage = (event: StorageEvent) => {
		if (event.key === STORAGE_KEY || event.key === null) restoreChoice();
	};
	const handlePageShow = (event: PageTransitionEvent) => {
		if (event.persisted) restoreChoice();
	};
	window.addEventListener("storage", handleStorage);
	window.addEventListener("pageshow", handlePageShow);
	return () => {
		window.removeEventListener("storage", handleStorage);
		window.removeEventListener("pageshow", handlePageShow);
	};
};
