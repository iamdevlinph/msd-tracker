import { useEffect, useState } from "react";
import {
	APP_BUILD_ID,
	APP_UPDATE_CHECK_INTERVAL_MS,
	APP_UPDATE_CONFIRMATION_MS,
} from "./app-info";
import { checkAppUpdate } from "./app-update-client";
import {
	type AppUpdateObservation,
	observeAppUpdate,
} from "./app-update-observation";

export const useAppUpdate = () => {
	const [availableBuildId, setAvailableBuildId] = useState<string | null>(null);

	useEffect(() => {
		if (!import.meta.env.PROD) return;
		let stopped = false;
		let checking = false;
		let confirmationTimer: number | undefined;
		let observation: AppUpdateObservation = {
			availableBuildId: null,
			candidate: null,
		};

		const check = async () => {
			if (
				stopped ||
				checking ||
				document.visibilityState !== "visible" ||
				!navigator.onLine
			)
				return;
			checking = true;
			window.clearTimeout(confirmationTimer);
			try {
				const deployedBuild = await checkAppUpdate(APP_BUILD_ID);
				if (stopped) return;
				observation = observeAppUpdate(
					observation,
					deployedBuild,
					Date.now(),
				);
				setAvailableBuildId(observation.availableBuildId);
				if (observation.candidate) {
					const remaining =
						APP_UPDATE_CONFIRMATION_MS -
						(Date.now() - observation.candidate.since);
					confirmationTimer = window.setTimeout(
						() => void check(),
						Math.max(1, remaining),
					);
				}
			} finally {
				checking = false;
			}
		};

		const handleCheck = () => {
			void check();
		};
		document.addEventListener("visibilitychange", handleCheck);
		window.addEventListener("focus", handleCheck);
		window.addEventListener("online", handleCheck);
		const timer = window.setInterval(handleCheck, APP_UPDATE_CHECK_INTERVAL_MS);
		handleCheck();

		return () => {
			stopped = true;
			window.clearInterval(timer);
			window.clearTimeout(confirmationTimer);
			document.removeEventListener("visibilitychange", handleCheck);
			window.removeEventListener("focus", handleCheck);
			window.removeEventListener("online", handleCheck);
		};
	}, []);

	return availableBuildId;
};
