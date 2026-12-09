import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import { Button } from "@/components/ui/button";
import { ANALYTICS_EVENTS } from "@/lib/analytics";
import { APP_UPDATE_SNOOZE_MS } from "@/lib/app-update/app-info";
import { reloadApp } from "@/lib/app-update/app-update-client";
import { isRefreshSyncBlocked } from "@/lib/app-update/refresh-guard";
import { useAppUpdate } from "@/lib/app-update/use-app-update";
import { useAppStore } from "@/stores/app-store";

export const AppUpdateBanner = () => {
	const availableBuildId = useAppUpdate();
	const queryClient = useQueryClient();
	const ga = useGoogleAnalytics();
	const isMutating = useIsMutating() > 0;
	const isSyncBlocked = useAppStore(isRefreshSyncBlocked);
	const hasFailedSync = useAppStore((state) => state.syncStatus === "failed");
	const [snoozedBuildId, setSnoozedBuildId] = useState<string | null>(null);

	useEffect(() => {
		if (!snoozedBuildId) return;
		const timer = window.setTimeout(
			() => setSnoozedBuildId(null),
			APP_UPDATE_SNOOZE_MS,
		);
		return () => window.clearTimeout(timer);
	}, [snoozedBuildId]);

	if (!availableBuildId || availableBuildId === snoozedBuildId) return null;
	const isRefreshBlocked = isMutating || isSyncBlocked;
	const message = isSyncBlocked
		? "Finish Google Drive sync or resolve the sync conflict before refreshing."
		: isMutating
			? "Wait for your current submission to finish before refreshing."
			: hasFailedSync
				? "Google Drive sync failed. Save your work and check Account before refreshing."
				: "Save any unfinished work before refreshing.";

	const handleRefresh = () => {
		// Check the current state again in case sync began before rerender.
		if (
			queryClient.isMutating() > 0 ||
			isRefreshSyncBlocked(useAppStore.getState())
		)
			return;
		ga.event(ANALYTICS_EVENTS.APP_UPDATE_REFRESH);
		reloadApp();
	};

	const handleLater = () => {
		ga.event(ANALYTICS_EVENTS.APP_UPDATE_LATER);
		setSnoozedBuildId(availableBuildId);
	};

	return (
		<div className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-40 px-3">
			<div className="pointer-events-auto mx-auto flex max-w-2xl flex-wrap items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 shadow-lg sm:flex-nowrap">
				<RefreshCw
					className="size-4 shrink-0 text-muted-foreground"
					aria-hidden="true"
				/>
				<output aria-live="polite" className="block min-w-0 flex-1">
					<span className="block text-sm font-semibold">
						Application update available
					</span>
					<span className="block text-xs text-muted-foreground">
						{message}
					</span>
				</output>
				<div className="ml-auto flex shrink-0 items-center gap-2">
					<Button
						type="button"
						size="sm"
						variant="outline"
						onClick={handleLater}
					>
						Later
					</Button>
					<Button
						type="button"
						size="sm"
						disabled={isRefreshBlocked}
						onClick={handleRefresh}
					>
						Refresh now
					</Button>
				</div>
			</div>
		</div>
	);
};
