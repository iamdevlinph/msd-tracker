# Account Plan

Read this plan for account, authentication, Google Drive backup, sync, conflict, or recovery behavior. Do not load it for unrelated feature work that does not affect persistence or accounts. Also read every affected feature plan when Drive or account work changes that feature's durable data or behavior.

## Account

- [x] Reuse the server-verified Google session for Community Loadouts. Store a separate display name and private account key. Community publications and likes stay in D1, independent of Drive sync, restores and progress resets.
- [x] Include only the three loadout sharing visibility preferences in local settings and Drive backups. Older copies default to including all three. Publication descriptions, ownership and links stay outside the backup.
- [x] Require the same Google grant for Drive and publication ownership. Reject an incomplete sign-in before replacing the session.
- [x] Link the privacy policy beside Google Drive sign-in and explain the tracker’s private app folder, local storage, backup removal and the separate analytics choice.
- [x] Serialize Google Drive uploads with latest-state-wins queuing, bounded retry, recoverable failure status, monotonic local revisions, unload protection, and generation-safe conflict handling.
- [x] Renew expired Google access tokens for Drive requests, replay one unauthorized request, refresh before manual Retry Sync, harden invalid session responses, and expose the Cloudflare diagnostic marker in Account failure state (verified with focused sync/auth tests and repository checks).
- [x] Isolate MSD Google Drive backups under `msd-tracker-state.json`, migrate legacy `state.json` files in place, prefer the canonical file, and surface safe Drive operation/status failures in Account.
- [x] Highlight the newer backup date and larger serialized size independently when choosing between local and Google Drive copies during a sync conflict.
- [x] Resolve Google Drive conflicts atomically with transient conflict state, guarded Drive responses, deduplicated sync lifecycle, and exact remote-copy restoration.
- [x] Offer an explicit Keep Local recovery upload when the canonical Drive backup is unreadable, preserving the local dataset and retrying safely on upload failure.
- [x] Confirmation dialogs for destructive data-clearing actions are implemented; automated behavior verification is pending.
- [x] Link to the public GitHub repository from the Account page.
- [x] Sync Assets, Artifact, Character, Equipment, and Monsterling navigation visibility preferences through Google Drive with visible legacy defaults and exact remote-conflict restoration.
- [x] Persist `accountProgression` locally and in Google Drive for each Conquest boss and Sanctum element. Seed missing records from older snapshots on migration, keep records through snapshot deletion and show them when resolving backup conflicts.
