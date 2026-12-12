# Free-site operations and recovery

The preferred production profile is GitHub Pages with bounded public-repository GitHub Actions collection. The budget is **$0**. Use only the free ASA feed and standard public runners. If free usage is blocked, keep the last good site; never raise a spending limit or enable a paid fallback. The former server operations are preserved in docs/history/OPERATIONS_SERVER_V0.1.md.

## Publication and spending

The approved public source is [dberghe-glitch/rsl-performance-center](https://github.com/dberghe-glitch/rsl-performance-center). PROGRESS.md records the observed deployment state. The workflow stays skipped until RSL_FREE_PUBLISH_ENABLED=true. Before activation, verify a $0 paid-spending hard stop or that the account has no payment method and blocks overages. CLI authentication does not expose this billing setting.

Keep the selected repository public. The workflow enforces 12 MB of published files and a 40 MB SQL archive. Its temporary Pages artifact has one-day retention and is removed after the deployment attempt. Investigate cleanup failures; artifact cleanup supplements the billing hard stop. Do not introduce larger/private runners, paid APIs, custom domains or subscriptions.

## Local database

`data/rsl.sqlite` is persistent SQLite with foreign keys, WAL and a busy timeout. `node scripts/backup.mjs` uses SQLite's online backup API and creates a SHA-256 sidecar. Backup files contain no synthetic test fixtures. They contain publicly licensed statistics, raw ASA responses and import metadata.

To verify a backup, compare its SHA-256 with the sidecar and open it in a new path. Run `PRAGMA integrity_check` and `PRAGMA foreign_key_check`, then compare source, team, match, player and appearance counts. Do not overwrite the only working database. The tests exercise actual backup creation and restored relational data in a disposable test directory.

`node scripts/export.mjs` creates a portable SQL export after legitimate imports. Restore into a **new** database with `node scripts/restore.mjs data/rsl-data.sql /new/path/rsl.sqlite`. The restore script refuses an existing target. Export rows are in foreign-key dependency order; large raw JSON responses are appended in small SQL statements. Preserve DATA_LICENSE.md with copies.

## Hosted persistence and recovery

Git tracks data/rsl-data.sql, including normalized facts, licensed raw source revisions, retrieval dates, import history and queued jobs. Each hosted run restores fresh SQLite, imports bounded updates, exports and commits the archive before deploying browser assets. Visitors cannot edit the database. To recover, select a known good Git revision and restore its archive into a new database using the restore command above. Do not overwrite the only working database or discard newly imported history merely to roll back browser code.

The deployed website contains only prepared JSON and browser assets. SQLite files, journals and local backups are not published. There is no active cloud database in this profile.

## Imports and diagnostics

`import_history` separates successful empty responses from failed fetches and failed normalization. Statistical imports are atomic; a bad row does not create a half-imported source response. Unique appearance/source/family keys prevent duplicates. Raw bodies are content-addressed and preserve prior provider revisions. `source_rate_limits` shares request timing between scheduled/admin jobs. Bulk import waits at least two seconds; denied/limited access stops its request loop rather than continuing through a rate limit.

Provider corrections upsert the source's current normalized values while retaining raw revisions. Source records disappearing from a later response are not automatically withdrawn; reconcile removals before claiming exact historical parity. Matching player names do not merge identities. Original source files and unrelated work are untouched.

## Website security

There is no public administrator login, hosted mutation API or runtime secret. GitHub account security controls source changes and deployment. The workflow uses its short-lived repository token for archive commits, Pages publishing and cleanup of its own artifact. Never paste that token into the website or source. The HTML CSP restricts scripts/styles/connections to the app.

Use the HTTPS github.io address. Local server/admin code is retained for diagnostics and historical compatibility but is not deployed. Offline records are explicitly labeled; a cached snapshot is not fresh data.

## Maintenance

The workflow checks roughly hourly, with eight source requests by default and a hard cap of twelve. ASA is the only permitted network provider. Due jobs, leases, retries and rate limits persist in the SQL archive. Inspect Actions logs and actual source timestamps; a successful build does not prove complete or new statistics. The site warns after two days without a successful collection.

If an update fails, retain the last deployed site and correct the failing step within the free profile. Set RSL_FREE_PUBLISH_ENABLED=false to skip collection/publishing while leaving the current site available. Public schedules can be delayed or disabled after repository inactivity; do not promise live scores or an exact hourly deadline.

Keep data licenses, provider definitions and competition formats current. Re-run relevant tests and build after changing parsing, aggregation, scheduling or publication. Record meaningful milestones and unresolved work in PROGRESS.md.
