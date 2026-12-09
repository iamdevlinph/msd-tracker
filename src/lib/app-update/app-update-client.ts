import { APP_UPDATE_PATH, APP_UPDATE_TIMEOUT_MS } from "./app-info";

// undefined: unavailable; null: current; string: different build.
export const checkAppUpdate = async (
	loadedBuildId: string,
): Promise<string | null | undefined> => {
	try {
		const response = await fetch(APP_UPDATE_PATH, {
			cache: "no-store",
			credentials: "same-origin",
			redirect: "error",
			signal: AbortSignal.timeout(APP_UPDATE_TIMEOUT_MS),
		});
		if (
			!response.ok ||
			!response.headers.get("Content-Type")?.includes("application/json")
		)
			return;
		const payload: unknown = await response.json();
		if (
			!payload ||
			typeof payload !== "object" ||
			!("buildId" in payload) ||
			typeof payload.buildId !== "string" ||
			!/^[a-f0-9]{64}$/.test(payload.buildId)
		)
			return;
		return payload.buildId === loadedBuildId ? null : payload.buildId;
	} catch {
		return undefined;
	}
};

export const reloadApp = () => window.location.reload();
