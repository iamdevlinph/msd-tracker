import { SettingsIcon } from "lucide-react";
import { LoadoutPreviewDefaults } from "@/components/loadouts/components/loadout-preview-defaults";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";

export const PreviewSettingsDialog = () => (
	<Dialog>
		<DialogTrigger asChild>
			<Button
				type="button"
				variant="outline"
				size="icon"
				className="ml-3"
				aria-label="Loadout preview settings"
				title="Loadout preview settings"
			>
				<SettingsIcon />
			</Button>
		</DialogTrigger>
		<DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
			<DialogHeader>
				<DialogTitle>Loadout preview settings</DialogTitle>
				<DialogDescription>
					These defaults also apply to your own previews and exports. Community
					teams only show details the author shared.
				</DialogDescription>
			</DialogHeader>
			<LoadoutPreviewDefaults />
			<DialogFooter>
				<DialogClose asChild>
					<Button type="button">Done</Button>
				</DialogClose>
			</DialogFooter>
		</DialogContent>
	</Dialog>
);
