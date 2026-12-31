import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useRef } from "react";
import { useGoogleAnalytics } from "tanstack-router-ga4";
import {
	getMonsterlingCatalogSearch,
	resolveMonsterlingId,
} from "@/components/monster-codex/utils/monsterling-catalog-search";
import { MONSTERLINGS_DATA } from "@/data/monsterlings/MONSTERLINGS_DATA";
import { ANALYTICS_EVENTS } from "@/lib/analytics";

const catalogRoute = getRouteApi("/monsterling-catalog");

export const useMonsterlingCatalogDetails = () => {
	const router = useRouter();
	const navigate = catalogRoute.useNavigate();
	const search = catalogRoute.useSearch();
	const ga = useGoogleAnalytics();
	const searchRef = useRef<HTMLInputElement>(null);
	const triggerRef = useRef<HTMLAnchorElement>(null);

	const handleOpen = (id: number, link: HTMLAnchorElement) => {
		triggerRef.current = link;
		ga.event(ANALYTICS_EVENTS.MONSTERLING_CATALOG_DETAILS_OPEN, {
			monsterling_id: id,
		});
	};

	// The dialog owns the mutation stack. Keep one browser entry for the open dialog.
	const handleMonsterlingChange = (id: number | null) => {
		void navigate({
			search: (previous) => ({
				...previous,
				...(id === null
					? { id: undefined, region: undefined }
					: getMonsterlingCatalogSearch(MONSTERLINGS_DATA[id])),
			}),
			replace: true,
			resetScroll: false,
		});
	};

	const handleClose = () => {
		if (triggerRef.current) {
			router.history.back();
		} else {
			// A shared link can be the first page in this tab.
			handleMonsterlingChange(null);
		}
	};

	const handleRestoreFocus = () => {
		(triggerRef.current ?? searchRef.current)?.focus({ preventScroll: true });
		triggerRef.current = null;
	};

	return {
		monsterlingId: resolveMonsterlingId(search, MONSTERLINGS_DATA),
		searchRef,
		handleOpen,
		handleClose,
		handleRestoreFocus,
		handleMonsterlingChange,
	};
};
