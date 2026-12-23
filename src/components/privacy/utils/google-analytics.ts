import type { GoogleAnalyticsConfig } from "tanstack-router-ga4";
import { SITE_URL } from "@/lib/seo";

export const MEASUREMENT_ID = "G-H85H79E0G5";
export const ANALYTICS_CONFIG: GoogleAnalyticsConfig = {
	allow_ad_personalization_signals: false,
	allow_google_signals: false,
	cookie_domain: "none",
};

const DISABLE_KEY = `ga-disable-${MEASUREMENT_ID}`;
const SESSION_COOKIE = `_ga_${MEASUREMENT_ID.replace(/^G-/, "")}`;
export const ANALYTICS_CONSENT_DEFAULTS = {
	ad_storage: "denied",
	ad_user_data: "denied",
	ad_personalization: "denied",
	analytics_storage: "denied",
} as const;

type AnalyticsWindow = Window & {
	[DISABLE_KEY]?: boolean;
	gtag?: (
		command: "consent",
		mode: "update",
		settings: typeof ANALYTICS_CONSENT_DEFAULTS,
	) => void;
};

const discardEvent = () => {};

export const hasBrowserOptOut = () =>
	(window as AnalyticsWindow)[DISABLE_KEY] === true;

const clearAnalyticsCookies = () => {
	const expire = (name: string, domain = "") => {
		// biome-ignore lint/suspicious/noDocumentCookie: Expire only the tracker's analytics cookies.
		document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
	};
	expire("_ga");
	expire(SESSION_COOKIE);
	// Earlier versions used the parent domain. Leave its shared _ga cookie alone.
	if (location.hostname === new URL(SITE_URL).hostname) {
		expire(SESSION_COOKIE, "; Domain=debu.games");
	}
};

export const blockAnalytics = () => {
	const browser = window as AnalyticsWindow;
	if (browser[DISABLE_KEY] === false) {
		browser[DISABLE_KEY] = true;
		browser.gtag?.("consent", "update", ANALYTICS_CONSENT_DEFAULTS);
	}
	// The router library creates a queue even without its script. Discard calls
	// at the shared entry point so a later opt-in cannot replay earlier actions.
	browser.gtag = discardEvent;
	try {
		clearAnalyticsCookies();
	} catch {
		// Browsers can block cookie writes, including expiration.
	}
};

export const allowAnalytics = () => {
	const browser = window as AnalyticsWindow;
	if (browser.gtag === discardEvent) delete browser.gtag;
	browser[DISABLE_KEY] = false;
};
