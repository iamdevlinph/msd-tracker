import { APP_VERSION } from "@/lib/app-update/app-info";

export const AppVersionLabel = () => (
	<p className="mt-0.5 text-xs text-muted-foreground">v{APP_VERSION}</p>
);
