import { create } from "zustand";
import {
	type CodexBrowseFilters,
	INITIAL_CODEX_BROWSE_FILTERS,
} from "@/components/monster-codex/utils/codex-browsing";

export const CODEX_VIEWS = [
	"all",
	"favorite",
	"completed",
	"incomplete",
] as const;
export const CODEX_VIEW = {
	ALL: CODEX_VIEWS[0],
	FAVORITE: CODEX_VIEWS[1],
	COMPLETED: CODEX_VIEWS[2],
	INCOMPLETE: CODEX_VIEWS[3],
} as const;
export type CodexView = (typeof CODEX_VIEWS)[number];

export type CodexFilters = CodexBrowseFilters & { view: CodexView };

export const initialCodexFilters: CodexFilters = {
	...INITIAL_CODEX_BROWSE_FILTERS,
	view: CODEX_VIEW.ALL,
};

export type CodexStoreState = {
	filters: CodexFilters;
	setCodexFilters: (filters: Partial<CodexFilters>) => void;
	resetCodexFilters: () => void;
};

export const useCodexStore = create<CodexStoreState>()((set) => ({
	filters: initialCodexFilters,
	setCodexFilters: (filters) =>
		set((state) => ({ filters: { ...state.filters, ...filters } })),
	resetCodexFilters: () => set({ filters: initialCodexFilters }),
}));
