# Current handoff — December 12, 2026

## Current direction

Derek chose a strictly free hobby version and explicitly selected **dberghe-glitch** as the owner of the public website/source. Leave out paid features rather than adding charges. The original server implementation and handoff are preserved in Git and docs/history; they are no longer the preferred deployment path.

Preferred architecture: static **GitHub Pages**, a **public** repository, standard GitHub Actions runners and the free licensed ASA feed. Budget is **$0** with no paid fallback. Approved public source: [dberghe-glitch/rsl-performance-center](https://github.com/dberghe-glitch/rsl-performance-center). Publication/activation results are recorded below.

## Implemented changes

- A static publisher creates nine scope packets (three seasons × regular/playoff/combined) and a versioned manifest. The browser resolves player, match, comparison and coverage views from JSON, with no hosted API/database process.
- Relative asset, manifest and service-worker paths support a GitHub Pages project subfolder. Revision checks reject mixed publications, cached records are labeled offline, and the UI warns after two days without a successful source collection.
- The everyday UI now focuses on useful free statistics. Empty injury/provider-rating sections, missing-only statistic filters, unavailable lineup fields and empty paid-feed suggestions were removed. Missing values remain in the underlying data/coverage report; no zero substitutions.
- The free update engine processes at most eight requests by default (hard cap twelve), permits only ASA, honors the shared provider gate and preserves job leases/backoff/history. A real run completed six source jobs and reached an empty due queue without a paid service or key.
- The supplied hourly workflow restores SQLite from its tracked SQL archive, tests, collects, preserves the archive in Git, builds and publishes. It refuses a private repository or activation without RSL_FREE_PUBLISH_ENABLED=true. It uses pinned official actions and a standard ubuntu-24.04 runner.
- Free-policy checks cap the published site at 12 MB and SQL archive at 40 MB. Pages artifacts have one-day retention and a cleanup step removes this run’s temporary artifact. Account paid-spending controls must remain $0; no budget will be raised to bypass a limit.
- The local launcher now builds and previews the static profile. Original local API/database tools and tests remain preserved for diagnosis, but no administrator token or hosted mutation endpoint is part of the public site.

## Evidence

- **45 automated tests passed**, including the original data/security/rating/scheduling tests plus static read views, subfolder routing, publication revision isolation, offline labels, free request caps and output contents.
- **10 static HTTP smoke checks passed** at a GitHub-style /rsl/ subfolder with no API server. See docs/FREE_VALIDATION.json.
- Browser verified overview, roster search, filtered statistics, profiles, four comparison selectors, per-90 comparison and match pages. At 390 px and 320 px, inspected pages had no page-level overflow. No browser console errors/warnings were observed.
- Workflow YAML parsed successfully. Official checkout/setup/Pages action tag-to-commit bindings were verified on December 12, 2026. The hosted workflow has not been called successful until a real run is observed.
- Current static output is about 5.96 MB; SQL archive about 3.34 MB, within the local hobby caps.
- A real free maintenance run imported 37 fixtures, refreshed 31 team identities and 35 player identities, and reconciled one historical match’s attacking/passing/GK data. It preserved the same **35 RSL participants, 37 matches and 575 appearances**.
- SQLite integrity, foreign keys, raw-body hashes and the 34-fixture schedule audit remain valid. Full data attribution is retained under CC BY-SA 4.0.

## Costs and limits

Only free hosting/data are authorized. Public standard GitHub runner compute is free; artifact storage has account-level limits. Verify a $0 hard stop (or no payment method with blocked overages) before activating publishing. If verification needs GitHub sign-in, ask for that account access rather than assuming a plan or enabling paid use.

Hourly checks are approximate. GitHub can delay/drop schedules or disable public schedules after repository inactivity. Committed data updates are genuine archive activity, but indefinite scheduler availability is not promised. Keep the last good site if a free quota or source failure blocks an update.

## Remaining data limitations

ASA supplies the available attacking/passing/GK summaries. Detailed duels/tackles/possession, verified starts/substitutions, injuries and third-party ratings remain unavailable; this version omits their empty browsing features. Season participants are not a verified registered/bench roster. Shootout advancement is not supplied. The custom rating remains experimental and role/season-coverage gated. Future ASA split-year naming and withdrawal of old source records still need validation.

## Reproduce

```sh
node --test tests/*.test.mjs
node scripts/build.mjs
node scripts/check-free-policy.mjs
node scripts/preview-static.mjs
# Open http://127.0.0.1:4173/

# Bounded real free collection, then preserve and rebuild:
node scripts/update-free.mjs --max-requests 8
node scripts/export.mjs
node scripts/build.mjs
```

The initial server record is preserved in docs/history/PROGRESS_SERVER_V0.1.md. README.md and docs/DEPLOYMENT.md describe the preferred free profile. Original files and unrelated IKON/Prism projects remain untouched.

## Publication checkpoint

Free source/build is complete and verified locally. The approved public repository was created under **dberghe-glitch** and main was pushed at 26401a5. Its initial [workflow run](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49022922155) completed **skipped**, as intended: the activation variable is absent. No Pages deployment is claimed and no paid setting was enabled.

GitHub CLI is authenticated as dberghe-glitch, but the connected GitHub app uses jessvdbpro. The chosen account's billing page is signed out in the browser. Personal billing budgets cannot be read using the available documented organization-only REST budgets API. Required next input: owner sign-in as dberghe-glitch in the prepared GitHub browser tab, then return control. Do not request or copy passwords/tokens into chat.

After sign-in: verify an existing $0 hard stop (or no payment method with blocked overages), enable Pages with GitHub Actions as build source, set RSL_FREE_PUBLISH_ENABLED=true and dispatch free-site.yml. Monitor the actual hosted run, fix within the free profile, verify its returned Pages URL and inspect the live dashboard. Record the real live URL only after successful verification. Do not increase a budget if GitHub rejects a free operation.

Canonical source is /Users/derekvandenberghe/projects/RSL_PLAYER_PERFORMANCE_CENTER; this session's isolated checkout is /private/tmp/rsl-free-hosting. The canonical pre-migration database is preserved at backups/rsl-before-free-migration-20261212.sqlite and its server build at backups/server-build-before-free-20261212. The refreshed database and static output were copied to the canonical checkout after checking the original database had no intervening edits. Local preview is temporary and should be stopped at this checkpoint; no local collection scheduler is installed.
