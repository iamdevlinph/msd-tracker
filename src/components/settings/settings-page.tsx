import { PageTitle } from "@/components/shared/page-title";
import { AnalyticsSettingsCard } from "./components/analytics-settings-card";
import { LoadoutSettingsCard } from "./components/loadout-settings-card";
import { NavigationSettingsCard } from "./components/navigation-settings-card";

export const SettingsPage = () => {
	return (
		<>
			<PageTitle
				title="Settings"
				description="Manage privacy, navigation and how loadout details are shown."
			/>
			<div className="grid gap-6">
				<AnalyticsSettingsCard />
				<NavigationSettingsCard />
				<LoadoutSettingsCard />
			</div>
		</>
	);
};
