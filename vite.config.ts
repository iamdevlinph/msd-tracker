import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { createAppBuildId } from "./scripts/app-build-id";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

const config = defineConfig(({ command, mode }) => {
	const { version } = JSON.parse(
		readFileSync(new URL("./package.json", import.meta.url), "utf8"),
	) as { version?: string };
	if (!version || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
		throw new Error("package.json must contain a stable semantic version.");
	}
	const pr46Samples =
		process.env.WORKERS_CI_BRANCH === "feature/community-loadouts";
	const buildId =
		command === "build"
			? createAppBuildId(projectRoot, {
					...loadEnv(mode, projectRoot, "VITE_"),
					APP_BUILD_MODE: mode,
					...(pr46Samples && { COMMUNITY_PR_46: "true" }),
				})
			: "development";
	return {
		define: {
			"import.meta.env.COMMUNITY_PR_46": JSON.stringify(pr46Samples),
			__APP_BUILD_ID__: JSON.stringify(buildId),
			__APP_VERSION__: JSON.stringify(version),
		},
		resolve: { tsconfigPaths: true },
		plugins: [
			devtools(),
			cloudflare({
				viteEnvironment: {
					name: "ssr",
					//  childEnvironments: ["rsc"]
				},
			}),
			tailwindcss(),
			tanstackStart({
				// rsc: {
				// 	enabled: true,
				// },
			}),
			// nitro(),
			// rsc(),
			viteReact(),
			babel({
				presets: [reactCompilerPreset()],
			}),
		],
	};
});

export default config;
