import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BUILD_CONFIG_FILES = [
	"package.json",
	"pnpm-lock.yaml",
	"pnpm-workspace.yaml",
	"scripts/app-build-id.ts",
	"tsconfig.json",
	"vite.config.ts",
	"wrangler.jsonc",
];

const listBuildFiles = (root: string, directory: string): string[] =>
	readdirSync(join(root, directory), { withFileTypes: true }).flatMap(
		(entry) => {
			const path = `${directory}/${entry.name}`;
			if (entry.name.startsWith(".") || entry.name.endsWith(".local"))
				return [];
			if (entry.isDirectory()) return listBuildFiles(root, path);
			if (
				!entry.isFile() ||
				path === "src/routeTree.gen.ts" ||
				/\.(test|spec)\.[cm]?[jt]sx?$/.test(path)
			)
				return [];
			return [path];
		},
	);

export const createAppBuildId = (
	root: string,
	publicBuildEnv: Record<string, string>,
) => {
	const paths = [
		...BUILD_CONFIG_FILES,
		...listBuildFiles(root, "src"),
		...listBuildFiles(root, "public"),
	].sort();
	const hash = createHash("sha256");
	for (const path of paths) {
		const bytes = readFileSync(join(root, path));
		hash.update(JSON.stringify([path, bytes.length]));
		hash.update(bytes);
	}
	// Only public Vite variables contribute to the fingerprint.
	hash.update(JSON.stringify(Object.entries(publicBuildEnv).sort()));
	return hash.digest("hex");
};
