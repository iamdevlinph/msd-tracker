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
	const productionBuild =
		command === "build" && process.env.WORKERS_CI_BRANCH === "main";
	const databaseId = productionBuild ? process.env.COMMUNITY_D1_ID : undefined;
	if (productionBuild && !databaseId) {
		throw new Error(
			"The production Community Loadouts database is not configured.",
		);
	}
	const { version } = JSON.parse(
		readFileSync(new URL("./package.json", import.meta.url), "utf8"),
	) as { version?: string };
	if (!version || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
		throw new Error("package.json must contain a stable semantic version.");
	}
	const buildId =
		command === "build"
			? createAppBuildId(projectRoot, {
					...loadEnv(mode, projectRoot, "VITE_"),
					APP_BUILD_MODE: mode,
				})
			: "development";
	return {
		define: {
			__APP_BUILD_ID__: JSON.stringify(buildId),
			__APP_VERSION__: JSON.stringify(version),
		},
		resolve: { tsconfigPaths: true },
		plugins: [
			devtools(),
			cloudflare({
				config: databaseId
					? {
							d1_databases: [
								{
									binding: "COMMUNITY_DB",
									database_name: "msd-tracker-community-production",
									database_id: databaseId,
								},
							],
						}
					: undefined,
				viteEnvironment: {
					name: "ssr",
					//  childEnvironments: ["rsc"]
				},
			}),
			{
				name: "exclude-local-worker-secrets",
				enforce: "post",
				generateBundle(_, bundle) {
					// Cloudflare copies local credentials into the Worker for preview.
					delete bundle[".dev.vars"];
				},
			},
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
