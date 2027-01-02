# Community Loadouts D1 operations

The `msd-tracker` Worker serves `msd-tracker.debu.games`. D1 holds public builds, private ownership keys, display names and likes. Google Drive backs up private tracker data separately. Never use production for fixtures, publication tests or account resets.

| Environment | Storage | Anonymous feed |
| --- | --- | --- |
| `pnpm dev` | Local `COMMUNITY_DB` from `wrangler.jsonc` | 200 after migration |
| PR or feature build | No D1 binding | 204 |
| Production version on a preview hostname | Host check blocks D1 access | 204 |
| Main on the production domain | `msd-tracker-community-production` | 200, including an empty page |

## Local development

Run from the repository root with the installed Wrangler.

```sh
pnpm exec wrangler d1 migrations apply COMMUNITY_DB --env local --local
pnpm test community-loadouts
pnpm dev
```

Use local D1 for publishing, liking, snapshot updates and unpublishing. Vitest uses SQLite and simulated Google sessions. Use the dev server for local Google sign-in. Built previews exclude local credentials.

## Production migrations

The initial migration `0001_community.sql` is already recorded. Routine releases need no database creation or reconfiguration. Add a new numbered migration for schema changes. Review pending SQL, test locally and confirm compatibility with the currently deployed Worker before applying it. Stop on unexpected schema, destructive SQL or an ambiguous account.

1. Confirm Wrangler authentication and verify that the selected account owns both the Worker and its custom domain. Use browser OAuth if needed. Keep command output private.
2. Resolve the existing database by exact name. Never substitute a different database. Use a temporary configuration outside the repository because the checked-in binding is local only.
3. Run this read-only preflight in Bash from the repository root. It requires one matching database. Keep the shell open for the apply step.

```bash
set -eo pipefail
umask 077
work=$(mktemp -d)
config="$work/wrangler.json"
trap 'rm -f "$config" && rmdir "$work"' EXIT
./node_modules/.bin/wrangler d1 list --json | node -e '
  const fs = require("node:fs")
  const name = "msd-tracker-community-production"
  const matches = JSON.parse(fs.readFileSync(0, "utf8")).filter(db => db.name === name)
  if (matches.length !== 1 || !matches[0].uuid) throw Error("Check the Cloudflare account")
  fs.writeFileSync(process.argv[1], JSON.stringify({
    name: "msd-tracker",
    d1_databases: [{
      binding: "COMMUNITY_DB", database_name: name, database_id: matches[0].uuid,
      migrations_dir: process.cwd() + "/migrations"
    }]
  }), {flag: "wx"})
' "$config"
pnpm exec wrangler d1 migrations list COMMUNITY_DB --remote --config "$config"
```

Only apply reviewed pending migrations during an authorized release. Exit the temporary Bash session after verification to remove the config.

```bash
pnpm exec wrangler d1 migrations apply COMMUNITY_DB --remote --config "$config"
pnpm exec wrangler d1 execute COMMUNITY_DB --remote --config "$config" \
  --command "SELECT name FROM d1_migrations ORDER BY id"
pnpm exec wrangler d1 execute COMMUNITY_DB --remote --config "$config" \
  --command "SELECT name, sql FROM sqlite_master WHERE name LIKE 'community_%'"
```

Compare the schema with [the migrations](../migrations/). The initial tables are `community_profiles`, `community_publications` and `community_likes`. Check the unique owner/kind/source constraint, cascading like deletion and indexes `community_latest`, `community_by_category` and `community_by_viewer`. Avoid querying user content.

## Release checks

- Keep `COMMUNITY_D1_ID` masked on the main-only Workers Builds trigger. The preview trigger excludes main. Never put the ID in a `VITE_` variable, runtime secret or tracked config. Preserve Google bindings. If configuration needs repair, use Cloudflare MCP and PATCH only that build variable. Disconnect MCP after verification.
- Run the release checks and `pnpm exec wrangler deploy --dry-run`. A default local build is unbound. Only the Git integration deploys main.
- Match the successful build commit to main. Check the version label and changed `/api/app-update` build ID. Confirm the Worker binds `COMMUNITY_DB` to the intended database and review logs without printing secrets.
- Open `/community-loadouts` signed out. Check the same-origin JSON POST to `/api/community` with action `feed` in the browser network panel. Expect `items` and `total` on production. Existing publications are valid after launch. Verify both preview cases in the table.
- A 204 on production indicates a missing binding or unexpected hostname. For 503, check storage availability, migration state and, for private requests, the Google session. Preserve rows and applied migrations when troubleshooting.
