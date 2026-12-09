declare const __APP_BUILD_ID__: string;
declare const __APP_VERSION__: string;

export const APP_BUILD_ID = __APP_BUILD_ID__;
export const APP_VERSION = __APP_VERSION__;

export const APP_UPDATE_PATH = "/api/app-update";
export const APP_UPDATE_CHECK_INTERVAL_MS = 30_000;
export const APP_UPDATE_CONFIRMATION_MS = 5_000;
export const APP_UPDATE_TIMEOUT_MS = 3_000;
export const APP_UPDATE_SNOOZE_MS = 5 * 60_000;
