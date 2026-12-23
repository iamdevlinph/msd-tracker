import { Link } from "@tanstack/react-router";
import { useLayoutEffect } from "react";
import { GoogleAnalytics, useGoogleAnalytics } from "tanstack-router-ga4";
import {
	ANALYTICS_CHOICE,
	chooseAnalytics,
	useAnalyticsConsent,
	watchAnalyticsConsent,
} from "@/components/privacy/hooks/use-analytics-consent";
import {
	ANALYTICS_CONFIG,
	ANALYTICS_CONSENT_DEFAULTS,
	MEASUREMENT_ID,
} from "@/components/privacy/utils/google-analytics";
import { Button } from "@/components/ui/button";

export const AnalyticsConsent = () => {
	const choice = useAnalyticsConsent((state) => state.choice);
	const ga = useGoogleAnalytics();
	useLayoutEffect(watchAnalyticsConsent, []);

	useLayoutEffect(() => {
		if (choice !== ANALYTICS_CHOICE.ACCEPT) return;
		ga.consent("default", ANALYTICS_CONSENT_DEFAULTS);
		ga.consent("update", { analytics_storage: "granted" });
	}, [choice, ga]);

	if (choice === ANALYTICS_CHOICE.ACCEPT) {
		return (
			<GoogleAnalytics
				measurementId={MEASUREMENT_ID}
				config={ANALYTICS_CONFIG}
			/>
		);
	}
	if (choice !== null) return null;

	return (
		<section
			aria-labelledby="analytics-consent-title"
			className="order-last max-h-[50dvh] shrink-0 overflow-y-auto px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
		>
			<div className="mx-auto flex max-w-2xl flex-wrap items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-lg sm:flex-nowrap">
				<div className="min-w-0 sm:flex-1">
					<h2 id="analytics-consent-title" className="text-sm font-semibold">
						Allow analytics cookies?
					</h2>
					<p className="mt-0.5 text-sm text-muted-foreground">
						Google Analytics helps us see which pages and features people use.
						You can change your choice in Settings.{" "}
						<Link
							to="/privacy"
							className="text-foreground underline underline-offset-2"
						>
							Privacy Policy
						</Link>
					</p>
				</div>
				<div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
					<Button
						type="button"
						variant="outline"
						onClick={() => chooseAnalytics(ANALYTICS_CHOICE.DECLINE)}
					>
						Decline
					</Button>
					<Button
						type="button"
						variant="outline"
						onClick={() => chooseAnalytics(ANALYTICS_CHOICE.ACCEPT)}
					>
						Accept
					</Button>
				</div>
			</div>
		</section>
	);
};
