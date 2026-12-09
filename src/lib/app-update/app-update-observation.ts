import { APP_UPDATE_CONFIRMATION_MS } from "./app-info";

export type AppUpdateObservation = {
	availableBuildId: string | null;
	candidate: { buildId: string | null; since: number } | null;
};

// Adjacent requests can reach different releases during edge propagation.
export const observeAppUpdate = (
	current: AppUpdateObservation,
	deployedBuild: string | null | undefined,
	now: number,
): AppUpdateObservation => {
	if (
		deployedBuild === undefined ||
		deployedBuild === current.availableBuildId
	) {
		return { availableBuildId: current.availableBuildId, candidate: null };
	}
	if (!current.candidate || current.candidate.buildId !== deployedBuild) {
		return {
			availableBuildId: current.availableBuildId,
			candidate: { buildId: deployedBuild, since: now },
		};
	}
	if (now - current.candidate.since < APP_UPDATE_CONFIRMATION_MS)
		return current;
	return { availableBuildId: deployedBuild, candidate: null };
};
