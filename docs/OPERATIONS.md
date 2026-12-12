# Operations and recovery

## Local database

`data/rsl.sqlite` is persistent SQLite with foreign keys, WAL and a busy timeout. `node scripts/backup.mjs` uses SQLite's online backup API and creates a SHA-256 sidecar. Backup files contain no synthetic test fixtures. They contain publicly licensed statistics, raw ASA responses and import metadata.

To verify a backup, compare its SHA-256 with the sidecar and open it in a new path. Run `PRAGMA integrity_check` and `PRAGMA foreign_key_check`, then compare source, team, match, player and appearance counts. Do not overwrite the only working database. The tests exercise actual backup creation and restored relational data in a disposable test directory.

`node scripts/export.mjs` creates a portable SQL export after legitimate imports. Restore into a **new** database with `node scripts/restore.mjs data/rsl-data.sql /new/path/rsl.sqlite`. The restore script refuses an existing target. Export rows are in foreign-key dependency order; large raw JSON responses are appended in small SQL statements. Preserve DATA_LICENSE.md with copies.

## Cloud database

After deployment, D1's Time Travel provides the plan's recovery window (currently 7 days free / 30 days paid). That is not a substitute for a separate periodic export. Use the official D1 export tool to an approved private backup destination; credentials should be narrowly scoped. No external backup destination or scheduled backup has been created in this session.

## Imports and diagnostics

`import_history` separates successful empty responses from failed fetches and failed normalization. Statistical imports are atomic; a bad row does not create a half-imported source response. Unique appearance/source/family keys prevent duplicates. Raw bodies are content-addressed and preserve prior provider revisions. `source_rate_limits` shares request timing between scheduled/admin jobs. Bulk import waits at least two seconds; denied/limited access stops its request loop rather than continuing through a rate limit.

Provider corrections upsert the source's current normalized values while retaining raw revisions. Source records disappearing from a later response are not automatically withdrawn; reconcile removals before claiming exact historical parity. Matching player names do not merge identities. Original source files and unrelated work are untouched.

## Security

Public APIs are read-only. Administrator APIs require a random server-side bearer token of at least 32 characters, compare token digests, require same-origin mutations when an Origin header is present, use parameterized SQL, cap request bodies, and never cache admin responses. The browser token is memory-only. CSP restricts scripts/styles/connections to the app. Static asset `_headers` enforce the same policy when Cloudflare serves assets without invoking the Worker.

Use HTTPS in production. Rotate the administrator token via the hosting provider's secret manager if compromised. No token is shipped or hardcoded, and admin access is disabled by default. This is a small single-administrator system; account recovery, multiple administrators and fine-grained roles would require a later identity provider.

## Maintenance

Keep data license notices, provider definitions, expected-field denominators and competition formats current. Review quota/CPU metrics after activation. A successful scheduled invocation does not prove data completeness; inspect failure logs and source timestamps. Re-run tests after changing parsing, aggregation, permissions or scheduling. Record meaningful milestones and unresolved work in PROGRESS.md.
