# Changelog

## 1.9.0 — 2027-01-03

- Open the ⋯ menu beside a loadout or snapshot’s sharing status to publish, copy its public link, change visibility or unpublish. The menu also works in the preview header and keeps cards compact on phones.
- New shares start with your last confirmed choices for pinned stats, equipment and Sanctum levels. These preferences sync with Google Drive. Each publication keeps its own settings and description.

## 1.8.0 — 2027-01-03

- Browse Community Loadouts without signing in. Sign in with Google to publish a team or snapshot, choose what to show, like builds and manage shared links.
- Saving a published snapshot updates its existing link and keeps its likes. Regular loadouts update only when you publish again. Private notes stay private.
- Filter snapshots by boss, difficulty and element. Use the same preview settings across shared and saved teams, with a more compact layout and steadier pagination on phones.

## 1.7.1 — 2027-01-02

- Limit Elemental Sanctum Daily Bonus to weekdays and keep Elemental Sanctum on weekends. Only one entry can be checked off each day. They switch at 00:00 UTC on Saturday and Monday.
- Show the next opening on inactive checklist rows and respect limited events’ start and end times.

## 1.7.0 — 2027-01-01

- See each character’s Elemental Sanctum level in the loadout editor. Previews and copied images show the highest recorded level once per team element, even when stats are hidden.
- New snapshots keep the levels recorded at capture, including when you correct the team later. Older snapshots omit levels they never recorded.

## 1.6.0 — 2027-01-01

- Choose a different saved loadout when editing a snapshot. Search by team or character, review the changes, and save a frozen copy of the current build while keeping your original clear and progression.

## 1.5.0 — 2027-01-01

- Browse all monsterlings in the new Monsterling Catalog under Assets. Filter by region or source, and search by name or exact ID in both the catalog and Monster Codex.
- Copy the catalog URL to share the open monsterling or mutation. Links include the region so event, legendary and regional monsterlings with the same display ID open correctly.

## 1.4.0 — 2026-12-31

- Record Elemental Sanctum clears by element, level (1–50) and elapsed time. Filter snapshots by element and use Notes for Trial details.
- Start new snapshots with your highest Conquest difficulty and level for each boss or your highest Sanctum level for each element. Edit these records separately from snapshots and sync them through Google Drive.
- Add an optional Conquest score with thousands separators on cards, previews and copied images.

## 1.3.1 — 2026-12-30

- Fix the Add Monsterling dropdown for returning players whose saved options were missing Holy Big Bro and Holy Moley Mole.

## 1.3.0 — 2026-12-30

- Search the Equipment catalog by set effect, set name, or piece name. For example, search for “earth” to find sets with Earth bonuses.

## 1.2.5 — 2026-12-29

- Add Monsterling Combining Missions, 10-Day Check-In Mission and Anomaly: Oblivion to the December 30 checklist. Remove the expired maintenance login reward.

## 1.2.4 — 2026-12-25

- Add Holy Big Bro and Holy Moley Mole as Events entries 4 and 5 in the Monster Codex.

## 1.2.3 — 2026-12-24

- Add Blooming Winter Daisy as a separate five-star Earth Destroyer and Penny’s first costume.
- Add five elementless five-star artifacts — Getting Through Winter, Rampart Crusher, Breath-Severing Dagger, Dawn’s Morning Star and Blazing Vanguard.

## 1.2.2 — 2026-12-24

- Patch denial-of-service vulnerabilities in the CSS and HTML parsers used during builds and tests.
- Restore Touch of Eternal Frost as the five-star gloves for Heart of Eternal Frost. Loadouts using equipment ID 82 now show these gloves.
- Correct the glove artwork for the frost, moon and fox sets across both tiers.

## 1.2.1 — 2026-12-24

- Keep Race checked through game updates until the next published Race window. Existing checks for the current window still work.
- Update the game build to `v1.06.00 p0 r370341:bb365a1c33 e0`, refreshing Dimensional Rift completion and cached Monsterling stat options.

## 1.2.0 — 2026-12-23

- Add a public Privacy Policy covering local storage, Google Drive backups and website analytics.
- Wait for opt-in before loading Google Analytics. Visitors can accept or decline analytics cookies and change their choice in Settings at any time.

## 1.1.9 — 2026-12-23

- Show countdowns for events ending at maintenance. Use midnight UTC after the listed date until the schedule is published, and show the end time on the final daily reset.

## 1.1.8 — 2026-12-23

- Add winter events, check-in passes, community deadlines and free reward reminders. Update Race availability and show published maintenance dates when closing times are pending.

## 1.1.7 — 2026-12-17

- Update TanStack Start, Vite, Zod and related dependencies to address security advisories.

## 1.1.6 — 2026-12-17

- Add the Holiday Eve Celebration and The Glitch daily check-in passes and a reminder to claim two free Conquest Entry Tickets.

## 1.1.5 — 2026-12-17

- Add Conquest: Urgent Call - Amon's Shadow to the event checklist and remove two expired events.

## 1.1.4 — 2026-12-15

- Correct Elemental Sanctum to allow separate daily clears on Saturday and Sunday, with an independent weekly availability window and countdown to the next reset or closure.

## 1.1.3 — 2026-12-15

- Match unavailable weekend countdown colors and row opacity to the existing upcoming checklist style.

## 1.1.2 — 2026-12-15

- Use the existing calendar countdown icon for unavailable weekend activities instead of a lock icon.

## 1.1.1 — 2026-12-15

- Keep weekend activities in the regular checklist order, remove the redundant weekend schedule subtitle, and use compact opening countdowns.

## 1.1.0 — 2026-12-15

- Add weekly availability windows and a Weekend checklist group for Elemental Sanctum, with locked weekday completion and opening/closing countdowns while retaining existing completion keys.

## 1.0.5 — 2026-12-15

- Add the December 16 Bonus Time Event and An Invitation to Break the Ice to the checklist with their official UTC schedules and notice links.

## 1.0.4 — 2026-12-09

- Restore the original loadout Monsterling clear-button position and portrait dimensions while preserving the standard top-right equipped-character badges.

## 1.0.3 — 2026-12-09

- Align loadout Monsterling character badges with inventory cards and keep the clear button inside each portrait.

## 1.0.2 — 2026-12-09

- Show equipped character badges on Monsterling picker cards and assigned loadout editor slots, including unsaved draft assignments.

## 1.0.1 — 2026-12-09

- Version-only production release to test the application update notification and refresh flow.

## 1.0.0 — 2026-12-09

- Introduce application release versioning and show the version in desktop and mobile navigation.
- Detect new deployed builds without caching; offer a manual refresh or five-minute reminder.
- Protect active Google Drive sync and submissions from refresh.
- Add the release skill for authorized production updates. Application versions are independent of the tracked game's version.
