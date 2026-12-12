# RSL Player Performance Center

A working, mobile-friendly Real Salt Lake analytics application with a persistent relational database, real 2026 match statistics, source history, comparisons, an experimental role-based rating engine and a supervised collection system.

**Built locally; not publicly deployed. Cloud schedules and paid services are inactive.** This is an implemented first release with known data gaps, not a claim of complete production coverage.

## Start locally

Requires Node.js 24 or newer. No npm packages or installation are needed for the application or tests.

```sh
cd /Users/derekvandenberghe/projects/RSL_PLAYER_PERFORMANCE_CENTER
# Only if data/rsl.sqlite does not already exist:
node scripts/restore.mjs data/rsl-data.sql data/rsl.sqlite
node scripts/dev.mjs
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). `Launch RSL.command` also starts the local server. The launcher can use the Node runtime already installed with ChatGPT on this Mac. For a long-lived independent development setup, install Node 24+ from its official distribution.

The supplied SQLite file is ignored by Git; the licensed SQL export is tracked so a fresh checkout can reproduce the data. Backups are local and ignored. Nothing in the unrelated IKON or Prism projects is modified.

## Included

- Overview: results, W/D/L, goal and assist leaders, passing accuracy, recent goals/xG, availability and rating status.
- Season-participant roster: search, position filters, any-metric sorting, totals/per-90, comparisons and rankings with minimum minutes.
- Player profiles: match roles, game-by-game statistics, source evidence, category summaries and trend charts.
- Match center: score, recorded RSL participants, available source statistics and explicit lineup/substitution limitations.
- Two-to-four-player comparisons: full statistical table, radar, per-90 output, role applicability benchmarks and recent performance graphs.
- Public completeness dashboard: category, match, player, source status and import history; unavailable values stay missing.
- Secure administrator controls: targeted re-import queue and audited manual corrections. Admin access is disabled unless a strong secret is configured.
- Separate regular season, playoffs and optional combined views; 2027 Sprint and 2027–28 records configured from official announcements.
- Dark mode, responsive navigation, installable PWA manifest and network-first offline caching with a stale-data notice.

## Data currently collected

The initial ASA collection on December 12, 2026 contains **35 season participants, 34 regular-season matches, 3 playoff matches and 575 distinct player-match appearances**. The regular-season view has 529 appearances; the playoff view has 46. These counts describe ASA observations, not independently confirmed current registrations or a complete official lineup ledger.

Imported fields include minutes (with stoppage time), goals, primary assists, xG, expected primary assists, shots, shots on target, key passes, attempted passes, pass completion and passes above expected. Goalkeeper records add shots faced, saves, conceded goals and ASA expected goals prevented. Applicable percentages and per-90 values are calculated transparently.

At first release, approximately 23.6% of the broad requested statistical field set is available across observed appearances. Zero is never used for an unavailable field. Tackles, duels, detailed possession/defense, provider ratings, confirmed starters/substitution times and injury history require another permitted source. The ASA API currently returns no 2027 or 2027–28 records; the site shows honest empty states.

[Data sources and limitations](docs/DATA_SOURCES.md) · [Data license](DATA_LICENSE.md) · [Current progress](PROGRESS.md)

## Collect and maintain data

```sh
# Real licensed ASA data. Defaults to 2026, 2027 and 2027-28 for RSL.
node scripts/collect.mjs
node scripts/collect.mjs --seasons 2026 --team asa:a2lqR4JMr0

# Plan jobs, then execute one due job. Does not install a scheduler.
node scripts/run-jobs.mjs --plan
node scripts/run-jobs.mjs

# Build a portable Worker source package without deploying it.
node scripts/build.mjs

# Verify behavior; fixtures use isolated test databases only.
node --test tests/*.test.mjs

# Online SQLite backup + SHA-256 checksum.
node scripts/backup.mjs
node scripts/export.mjs
```

The ASA adapter uses an explicit 2-second minimum interval in the bulk collector. Scheduled jobs enforce a shared provider rate gate and honor HTTP 429 Retry-After. Failed responses are recorded, retried with exponential backoff, or stopped on denied access. Source imports are atomic and idempotent. Raw response revisions are retained and current normalized facts are upserted.

## Administrator access

Generate a random token locally with `openssl rand -hex 32`, set it privately as `ADMIN_TOKEN`, and restart the server. Do not paste secrets into source or chat. Open the Data coverage page and select Administrator access. The browser keeps the entered token only in memory; admin endpoints use bearer authentication, deny cross-origin mutations, reject oversized/invalid input and disable response caching. The production deployment must use HTTPS. Public visitors never need a token or a ChatGPT account.

Corrections overlay imported values and retain a reason and timestamp. Provider values and raw revisions remain intact. The public read API recalculates from source records and overlays. The season-statistics/custom-rating SQL tables are rebuildable caches; rebuild after corrections if using them outside the read API.

## Architecture

The same standards-based Request/Response API runs in a local Node HTTP server with built-in SQLite and in a Cloudflare Worker with D1. The browser uses plain JavaScript and CSS; there is no frontend dependency chain. `src/local-db.mjs` is the local D1 interface implementation. SQLite foreign keys, unique constraints, indexes and an initial migration define the model.

`player_match_statistics.values_json` stores typed metric evidence (`value`, `state`, optional documented inputs), with source, raw response and retrieval time on the record. This avoids making a new database column for every provider-specific metric. Provider ratings have their own table and never overwrite custom ratings. Stable provider aliases map explicitly to canonical team/player/match IDs; names are not identity keys.

Read [adapter contract](docs/ADAPTERS.md), [rating definitions](src/ratings.mjs), [deployment and cost assessment](docs/DEPLOYMENT.md), and [backup/recovery](docs/OPERATIONS.md).

## Add another MLS club

1. Find its stable ASA team ID in `teams` (all ASA MLS team identities are imported).
2. Run `node scripts/collect.mjs --team asa:TEAM_ID --seasons 2026`. This imports matches first, includes every observed participant, then fills player metadata.
3. The API already accepts `?team=asa:TEAM_ID&season=2026&competition=regular`. The first UI release intentionally brands and selects RSL; add a club selector wired to that parameter when expanding the audience.
4. Pass that team ID to `planJobs` for unattended collection. Cross-team matches keep one canonical match record; appearances and rosters are keyed by team and season. Budget and license review must cover the expanded request volume.

## Next release gates

Complete the chosen Cloudflare account setup and remote runtime checks after approval; verify quotas/CPU before enabling schedules; reconcile official roster and lineup history; connect an additional permitted detailed-statistics feed; and verify future ASA season naming when it begins publishing Sprint/split-year fixtures. See PROGRESS.md for the exact current handoff.
