import { useGoogleAnalytics } from "tanstack-router-ga4";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

const NAVIGATION_ITEMS = [
	{ key: "showAssets", item: "assets", label: "Assets" },
	{ key: "showArtifactCatalog", item: "artifact_catalog", label: "Artifacts" },
	{
		key: "showCharacterCatalog",
		item: "character_catalog",
		label: "Characters",
	},
	{ key: "showEquipment", item: "equipment", label: "Equipment" },
	{
		key: "showMonsterlingCatalog",
		item: "monsterling_catalog",
		label: "Monsterlings",
	},
] as const;

export const NavigationSettingsCard = () => {
	const ga = useGoogleAnalytics();
	const preferences = useAppStore((state) => state.navigationPreferences);
	const setPreferences = useAppStore((state) => state.setNavigationPreferences);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Navigation</CardTitle>
				<CardDescription>
					Choose which navigation groups and items are shown. Empty groups are
					hidden automatically.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<fieldset className="grid gap-3">
					<legend className="sr-only">Navigation visibility</legend>
					{NAVIGATION_ITEMS.map(({ key, item, label }) => {
						const id = `show-${item.replaceAll("_", "-")}-navigation`;
						return (
							<div
								key={key}
								className={cn(
									"flex items-center gap-3",
									key !== "showAssets" && "ml-7 border-l pl-4",
									!preferences[key] && "opacity-60",
								)}
							>
								<Checkbox
									id={id}
									checked={preferences[key]}
									onCheckedChange={(checked) => {
										const isVisible = checked === true;
										setPreferences({ [key]: isVisible });
										ga.event(ANALYTICS_EVENTS.NAVIGATION_VISIBILITY_TOGGLE, {
											item,
											is_visible: isVisible,
										});
									}}
								/>
								<Label
									htmlFor={id}
									className={cn(!preferences[key] && "line-through")}
								>
									{label}
								</Label>
							</div>
						);
					})}
				</fieldset>
			</CardContent>
		</Card>
	);
};
