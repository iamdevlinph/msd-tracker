import { Link } from "@tanstack/react-router";
import { Switch } from "radix-ui";
import {
	ANALYTICS_CHOICE,
	chooseAnalytics,
	useAnalyticsConsent,
} from "@/components/privacy/hooks/use-analytics-consent";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export const AnalyticsSettingsCard = () => {
	const { choice, isTemporary, isBlockedByBrowser } = useAnalyticsConsent();
	return (
		<Card>
			<CardHeader>
				<CardTitle>Privacy</CardTitle>
				<CardDescription id="analytics-description">
					Allow Google Analytics to use cookies to measure page visits and
					feature use. This setting applies only to this browser.{" "}
					<Link
						to="/privacy"
						className="text-foreground underline underline-offset-2"
					>
						Privacy Policy
					</Link>
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="flex items-center gap-3">
					<Switch.Root
						id="analytics-cookies"
						aria-describedby="analytics-description"
						checked={choice === ANALYTICS_CHOICE.ACCEPT}
						disabled={choice === undefined || isBlockedByBrowser}
						onCheckedChange={(isChecked) =>
							chooseAnalytics(
								isChecked ? ANALYTICS_CHOICE.ACCEPT : ANALYTICS_CHOICE.DECLINE,
							)
						}
						className="h-6 w-11 shrink-0 rounded-full border border-muted-foreground bg-input p-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card data-[state=checked]:border-primary data-[state=checked]:bg-primary"
					>
						<Switch.Thumb className="block size-[18px] rounded-full bg-foreground transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground" />
					</Switch.Root>
					<Label htmlFor="analytics-cookies">Analytics cookies</Label>
				</div>
				{isBlockedByBrowser && (
					<p className="mt-3 text-sm text-muted-foreground">
						Your browser has disabled Google Analytics.
					</p>
				)}
				{isTemporary && (
					<output className="mt-3 block text-sm text-muted-foreground">
						This browser couldn’t save your choice. It applies only until you
						reload.
					</output>
				)}
			</CardContent>
		</Card>
	);
};
