# Current handoff — December 12, 2026

## Current result

A working first release of the RSL Player Performance Center has been implemented, populated with real ASA data, tested in Node/SQLite and Cloudflare's local Worker/D1 emulator, and prepared for deployment. **It is not publicly deployed, not automatically collecting in the cloud, and not complete across the requested detailed statistical categories.** No paid service or external account was activated.

Canonical source home: `/Users/derekvandenberghe/projects/RSL_PLAYER_PERFORMANCE_CENTER`. Initial construction used `/private/tmp/rsl-performance-center`; the permanent checkout is the handoff location. Unrelated IKON/Prism files and repositories were not modified. No other agents were spawned.

## Implemented architecture

- Zero-dependency application runtime: Node 24+ HTTP server with built-in SQLite locally; standards-based Cloudflare Worker + D1 in deployment.
- Responsive claret/navy/gold browser UI: overview, grouped/searchable/filterable squad, rankings, player and match pages, comparisons, source evidence, completeness, administrator controls and dark mode.
- Persistent SQL schema, indexes and foreign keys for all requested entity categories, including provider aliases, raw source revisions, appearances, goalkeeper statistics, separate provider ratings, injuries/availability, import history, custom ratings/configuration, completeness, corrections and leased jobs.
- Active licensed ASA adapter, idempotent transactional imports, stage separation, explicit missing states, paired percentages and source provenance. A provider-neutral normalized feed can enrich existing canonical appearances with permitted detailed statistics and separate provider ratings; replacement-provider identity discovery remains a separate adapter responsibility.
- Configurable eight-role rating model. Match gate: 30 minutes, 70% applicable weight, three dimensions. Season ratings require eligible matches covering at least 60% of observed season minutes. Sparse defensive evidence withholds ratings rather than assigning zeros. No calibration against professional judgments is claimed.
- Collection engine: pre-match fixture checks, approximate +1/+6/+24-hour follow-ups, nightly discovery/rotating historical repair, retries/leases, provider-wide rate gate and Retry-After. Cloud activation is deliberately disabled.
- SQL export, checksum-verified online backup and non-overwriting restore. PWA shell and network-first offline cache explicitly label cached data.

## Actual data and evidence

Direct network collection used the provider's documented public API and CC BY-SA 4.0 data license. ASA is the only active network provider. Do not treat a public endpoint from another service as permission.

| Scope | Season participants | Matches | Distinct appearances | Applicable observed-field coverage |
| --- | ---: | ---: | ---: | ---: |
| 2026 regular season | 35 | 34 | 529 | 7,600 / 32,148 = 23.64% |
| 2026 playoffs | 20 | 3 | 46 | 650 / 2,796 = 23.25% |
| 2026 combined | 35 | 37 | 575 | 8,250 / 34,944 = 23.61% |

ASA primary assists, expanded minutes and its expected-goal models are explicitly labeled. Missing values remain unavailable; zero means a published or legitimately calculated zero. Match W/D/L uses the imported score; shootout winner/advancement is not supplied by the adapter.

The existing local RSL schedule PDF was rendered and visually inspected. Thirty-three date/opponent/home-away bindings agree directly. The remaining Seattle away fixture agrees with RSL's [official April 12 to September 23 rescheduling notice](https://www.rsl.com/news/upcoming-real-salt-lake-match-at-seattle-sounders-fc-rescheduled). Kickoff times were not comprehensively reconciled. The PDF had no extractable text; the reference JSON is explicitly a visual transcription, not an API export. Original file untouched.

See [DATA_AUDIT_2026.json](docs/DATA_AUDIT_2026.json), [reference-schedule-2026.json](data/reference-schedule-2026.json), [source assessment](docs/DATA_SOURCES.md) and [data license](DATA_LICENSE.md). All 15 retained raw response bodies pass their SHA-256 checks. SQLite integrity is `ok`, foreign-key violations are zero, and no synthetic fixtures exist in the production database.

2027 Sprint and 2027–28 queries returned successful empty arrays. Official format documentation is recorded: 2027 regular season February 19–May 8, 14 intra-conference games and separate playoffs; 2027–28 summer–spring, 34 games, five divisions, single-table qualification and 16 playoff teams. Provider-discovered future seasons are marked format-unverified. Do not assume how ASA will encode split-year seasons until actual fixtures appear.

## Verification completed

- **37 automated tests passed:** real import behavior with isolated synthetic fixtures; duplicate prevention; raw-revision preservation; absent versus zero values; transaction rollback; identity aliases; season discovery/stages; source conflicts and default-source preservation; separate provider ratings; coverage/percentages/estimates; position and season rating gates; administrator authentication/origin/read-only/security headers; corrections; job planning/rescheduling/leasing/backoff/provider throttling; one/six/24-hour scheduling; online backup recovery.
- Build and JavaScript syntax checks passed. Wrangler **4.173.1**, workerd **1.20261208.1**: deployment dry run passed, local D1 migration applied, 2,824 SQL export statements imported successfully. No remote resource used. Official registry tooling was isolated in `/private/tmp/rsl-build-tools`; telemetry was disabled for Wrangler checks.
- **11 HTTP smoke checks passed** against the actual local Worker at 127.0.0.1:4174: real snapshots/stages/future emptiness, player and match routes, comparisons, unauthorized administrator denial/no caching, public mutation denial, CSP, static assets and manifest. See [WORKER_VALIDATION.json](docs/WORKER_VALIDATION.json).
- Browser checks: desktop overview, roster search, profile details and source evidence dialog; phone comparisons and role-benchmark mode; 2027 empty state; stage switching; dark mode. At 390 px and 320 px, inspected screens had no page-level horizontal overflow. Tables scroll within their containers. No browser console errors/warnings in the final local Worker pass.
- Found and fixed a stale-snapshot race during season switching. Previous asynchronous renders are invalidated before a new scope loads. Default initial breadcrumb now resolves Overview. Added dark-mode contrast, numeric min/max filters for any selected statistic, position grouping and season rating coverage gating.
- Online SQLite backup + checksum passed. SQL export/restore passed locally and through local D1. Production hosted restore/retention is not verified.

## Hosting decision and limits

Cloudflare Worker + D1 is prepared for an ordinary public HTTPS URL and unattended operation. The free plan has a 10 ms CPU allowance. An indicative Node benchmark of five regular-season snapshots on this Mac averaged approximately 24 ms wall / 34 ms process CPU. This is **not a Cloudflare CPU benchmark** and does not justify promising free production operation. Recommend Workers Paid at approximately $5/month plus usage within the published included allowances, only after Derek approves. No paid plan has been enabled. Domain and an optional detailed-statistics feed are separate.

Wrangler warns that Cloudflare now recommends its newer `cf` CLI. The existing Wrangler workflow was exercised successfully; no CLI migration or additional global install was made. See [deployment guide](docs/DEPLOYMENT.md) for pricing sources and exact commands.

## Remaining gaps and production gates

1. Public deployment, authenticated Cloudflare account access, remote D1 verification, actual production CPU/quota checks and activation of cloud schedules need approval and account setup. Config retains `CLOUD_UPDATES_ACTIVE=false`, no cron triggers, and a database-ID placeholder.
2. Detailed tackles, duels, interceptions, possession, lineups/substitutions, third-party ratings and injuries are unavailable from this adapter. Never fill them with zero. API-Football is a possible second feed, but its current-season MLS entitlement/terms require an account response; free seasons are restricted and Pro currently lists $16/month before tax. No key/subscription created.
3. Thirty-five observed participants are not proof of complete official registrations, bench/unused substitutes or injury history. Historical transfer records remain preserved through season participation; current registrations are unverified.
4. ASA source withdrawal/removal is not automatically tombstoned; changed records upsert and previous raw bodies remain. Explicit alias reassignment, exact lineup completeness and withdrawal reconciliation need review before claiming full historical parity.
5. The normalized enrichment adapter requires existing canonical appearances. Additional network providers must implement identity/fixture discovery and explicit mappings, not fuzzy name matching.
6. Scheduled timings are approximate, subject to provider publication, five-minute execution cadence and backlog. The 120-minute end estimate is used when expanded duration is unavailable. The nightly repair rotates history; it does not claim a complete re-download every night.
7. No end-to-end hosted authentication, external backup schedule, alert destination, multiple-admin identity system, real-device iOS installation or remote-region ASA fetch has been verified.

## Reproduce

```sh
cd /Users/derekvandenberghe/projects/RSL_PLAYER_PERFORMANCE_CENTER
node --test tests/*.test.mjs
node scripts/audit-data.mjs
node scripts/build.mjs
node scripts/dev.mjs
# Open http://127.0.0.1:4173

# Recollect real ASA data only when needed:
node scripts/collect.mjs --seasons 2026
# Regenerate the tracked data export after legitimate imports:
node scripts/export.mjs
node scripts/backup.mjs
```

The full original requested scope is retained in [REQUEST.md](docs/REQUEST.md). README.md is the entry point; docs/DEPLOYMENT.md contains cloud setup/costs and docs/OPERATIONS.md contains recovery/security notes. Preview processes used ports 4173 (Node) and 4174 (local Worker); stop them at handoff, and use `Launch RSL.command` to relaunch the application.

## Exact next action

Obtain approval for public deployment and the approximately $5/month Cloudflare option, then authenticate the chosen Cloudflare account normally. Create the actual D1 database, set its returned ID and a private administrator secret, stage/test the hosted runtime, and deploy/activate the cron configuration only within that authorization. Preserve the real data, source notices and the explicit remaining coverage gaps. Do not call the system fully production-ready until those remote checks and the outstanding source limitations have been addressed.

Final browser checks also confirmed numeric filtering (goals ≥5: four players; goals exactly 5: Morgan Guilavogui and Diego Luna), position grouping, source coverage and the higher-contrast dark accent. Preview servers are stopped at handoff. The permanent repository contains the SQLite database, SQL export, backups and local QA evidence; `.wrangler` emulator state is not part of the handoff.
