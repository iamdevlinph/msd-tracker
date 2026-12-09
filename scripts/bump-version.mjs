import { readFileSync, writeFileSync } from "node:fs";

const [bump, baseVersion] = process.argv.slice(2);
const manifestPath = new URL("../package.json", import.meta.url);
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

if (!["major", "minor", "patch"].includes(bump)) {
	throw new Error("Usage: node scripts/bump-version.mjs <major|minor|patch> [last-deployed-version]");
}
const version = baseVersion ?? manifest.version;
if (typeof version !== "string" || !stableVersion.test(version)) {
	throw new Error("Expected a stable semantic version.");
}
let [major, minor, patch] = version.split(".").map(Number);
if (bump === "major") {
	major++;
	minor = 0;
	patch = 0;
} else if (bump === "minor") {
	minor++;
	patch = 0;
} else {
	patch++;
}
const nextVersion = [major, minor, patch].join(".");
if (manifest.version !== nextVersion) {
	manifest.version = nextVersion;
	writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}
console.log(nextVersion);
