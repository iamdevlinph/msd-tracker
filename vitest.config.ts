import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
	define: {
		__APP_BUILD_ID__: JSON.stringify("test-build"),
		__APP_VERSION__: JSON.stringify("1.0.0"),
	},
	resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
	test: { environment: "node", maxWorkers: 4 },
});
