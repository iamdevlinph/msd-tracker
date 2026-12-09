import type { StoreState } from "@/stores/app-store";

type RefreshSyncState = Pick<
	StoreState,
	"syncStatus" | "syncInProgress" | "syncConflict"
>;

export const isRefreshSyncBlocked = (state: RefreshSyncState) =>
	state.syncInProgress ||
	state.syncStatus === "pending" ||
	state.syncStatus === "syncing" ||
	state.syncConflict !== null;
