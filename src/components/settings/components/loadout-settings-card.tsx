import { LoadoutPreviewDefaults } from "@/components/loadouts/components/loadout-preview-defaults";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export const LoadoutSettingsCard = () => {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Loadouts</CardTitle>
				<CardDescription>
					Choose how loadouts and loadout snapshots appear in previews and
					exports, including Community Loadouts. You can still change the layout
					within each preview.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<LoadoutPreviewDefaults />
			</CardContent>
		</Card>
	);
};
