# RSL Player Performance Center

A free fan project for a closer look at Real Salt Lake: player statistics, match history, comparisons, experimental ratings and charts. It is built for phones, tablets and computers, using real American Soccer Analysis data.

**Budget: $0.** Features that require payment are left out. The preferred host is GitHub Pages with scheduled GitHub Actions updates. Publishing status and the verified live URL are recorded in [PROGRESS.md](PROGRESS.md).

**[Open the RSL Player Performance Center](https://dberghe-glitch.github.io/rsl-performance-center/)**

The site is live under dberghe-glitch, with roughly hourly cloud update checks. The account's Actions and Packages budgets were verified at $0 with paid usage blocked before activation. [Source code](https://github.com/dberghe-glitch/rsl-performance-center).

## What is included

- Overview, goal/assist/passing leaders and recent goals/xG trends.
- Grouped roster, player search, statistic filters, minimum-minute rankings and totals/per-90 views.
- Player profiles, source evidence and game-by-game statistics.
- Estimated impact from ASA Goals Added: signed components, totals/per-90 views, rankings and comparisons, with a separate goalkeeper model.
- Match center with results, recorded RSL participants and their available statistics.
- Two-to-four-player comparisons, radar charts and role applicability benchmarks.
- A Share button with native phone sharing and a copy-link fallback.
- Dark mode, a mobile layout and an installable PWA with clearly labeled cached offline records.
- A coverage page explaining where data is missing and when it was collected.
- A [Help page](https://dberghe-glitch.github.io/rsl-performance-center/#help) with iPhone/Android setup, a complete site walkthrough, stat definitions and update troubleshooting. Open Help in the top bar on every screen.

Everyday screens focus on available statistics. Unavailable tackles, duels, detailed defense, injuries, confirmed lineups and third-party ratings are not offered as empty features. Source gaps remain documented, and absent values are never changed to zero. The custom rating is experimental and withheld when role-specific evidence or rated season minutes are insufficient.

## Run locally

Requires Node 24 or later; no npm packages are needed.

```sh
# Only if the working database does not already exist:
node scripts/restore.mjs data/rsl-data.sql data/rsl.sqlite
node scripts/build.mjs
node scripts/preview-static.mjs
```

Open `http://127.0.0.1:4173/`. On this Mac, `Launch RSL.command` restores if needed, builds and starts the local preview. Open the site through the preview URL rather than double-clicking index.html; browser security blocks local-file module/data loading.

## Automatic free updates

The supplied workflow restores the database, runs a bounded ASA collection job, commits the updated SQL archive, prepares browser data and deploys to GitHub Pages. It is scheduled roughly hourly; GitHub delays and provider publication times can make it later. After activation, your Mac does not need to be running.

Publishing requires the selected public GitHub repository and an account-level **$0 paid-spending control**. The workflow is inactive until `RSL_FREE_PUBLISH_ENABLED=true` is set. It refuses private repositories, uses a standard public runner, caps data requests and output sizes, removes its temporary Pages artifact and has no paid fallback. See [free deployment instructions](docs/DEPLOYMENT.md).

```sh
# Exercise one bounded free update locally; no scheduler is installed.
node scripts/update-free.mjs --max-requests 8
node scripts/export.mjs
node scripts/build.mjs
node scripts/check-free-policy.mjs

# Verification and backup:
node --test tests/*.test.mjs
node scripts/backup.mjs
node scripts/audit-impact.mjs
```

## Current data

The initial 2026 import contains **35 season participants, 34 regular-season matches, 3 playoff matches and 575 distinct appearances**. Regular season, playoffs and combined views remain separate. Departed players remain in the archive. Registered rosters, bench status, substitutions and injuries are not inferred from appearances.

Estimated impact is available for all 575 recorded 2026 appearances: 538 outfield records and 37 goalkeeper records. Values use the published raw model components and combine helpful and harmful actions; they are separate from custom ratings and verified mistake counts. Impact per 90 uses minutes with that impact metric available, and partial coverage is marked. Explore it from Overview or open a player profile.

Available data includes ASA expanded minutes (with stoppage time), goals, primary assists, xG/xA, shots/on-target shots, key passes, attempted/completed passes, passing accuracy and passes above expected. Goalkeepers add saves, shots faced, conceded goals and ASA expected goals prevented. Percentages require valid paired inputs; per-90 values disclose the expanded-minute denominator.

2027 Sprint and 2027–28 are configured from official competition announcements, with honest empty states until the source publishes records. See [data sources](docs/DATA_SOURCES.md), [data audit](docs/DATA_AUDIT_2026.json), [rating configuration](src/ratings.mjs), and [data attribution/license](DATA_LICENSE.md).

## Architecture and persistence

SQLite remains the relational collection database. Its versioned SQL export is the persistent archive in Git; temporary SQLite journals and backups are ignored. The collection engine preserves raw licensed source revisions, provider IDs, retrieval dates and normalized facts. Synthetic test fixtures stay in isolated test databases.

`src/static-site.mjs` prepares immutable data packets and a manifest. `public/data-client.js` implements the browser's read views using those files, including profiles, matches and comparisons. Revision checks prevent mixing snapshots from different publications. The website deploys **only browser assets and prepared JSON**; it has no hosted database, server process, secret or administrator endpoint.

The original server version remains in Git/history and its local tools/tests are preserved, but it is not the current hosting recommendation. Source/adaptor, dataset and hosting limitations are documented rather than replaced with invented records.

## Additional teams

The schema and stable IDs support more MLS clubs. The current site intentionally selects RSL. Collect another team's ASA ID with the existing importer, then add that team's scopes and a selector to the static publisher. Keep request/storage caps and free-source permissions in place; do not introduce payment to expand coverage.

This is an independent personal project, not an official RSL or MLS publication. Data is adapted from ASA under CC BY-SA 4.0; retain attribution and the data license when sharing it.
