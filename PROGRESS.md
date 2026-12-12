# Current handoff — December 12, 2026

## Current direction

Derek chose a strictly free hobby version and explicitly selected **dberghe-glitch** as the owner of the public website/source. Leave out paid features rather than adding charges. The original server implementation and handoff are preserved in Git and docs/history; they are no longer the preferred deployment path.

Preferred architecture: static **GitHub Pages**, a **public** repository, standard GitHub Actions runners and the free licensed ASA feed. Budget is **$0** with no paid fallback. Approved public source: [dberghe-glitch/rsl-performance-center](https://github.com/dberghe-glitch/rsl-performance-center). Publication/activation results are recorded below.

## Implemented changes

- A static publisher creates nine scope packets (three seasons × regular/playoff/combined) and a versioned manifest. The browser resolves player, match, comparison and coverage views from JSON, with no hosted API/database process.
- Relative asset, manifest and service-worker paths support a GitHub Pages project subfolder. Browser assets and their imports use a content revision in their URLs, so code updates refresh cached scripts/styles; data-only updates keep those URLs stable. Revision checks reject mixed data publications, cached records are labeled offline, and the UI warns after two days without a successful source collection.
- The everyday UI now focuses on useful free statistics. Empty injury/provider-rating sections, missing-only statistic filters, unavailable lineup fields and empty paid-feed suggestions were removed. Missing values remain in the underlying data/coverage report; no zero substitutions.
- The free update engine processes at most eight requests by default (hard cap twelve), permits only ASA, honors the shared provider gate and preserves job leases/backoff/history. A real run completed six source jobs and reached an empty due queue without a paid service or key.
- The supplied hourly workflow restores SQLite from its tracked SQL archive, tests, collects, preserves the archive in Git, builds and publishes. It refuses a private repository or activation without RSL_FREE_PUBLISH_ENABLED=true. It uses pinned official actions and a standard ubuntu-24.04 runner.
- Free-policy checks cap the published site at 12 MB and SQL archive at 40 MB. Pages artifacts have one-day retention and a cleanup step removes this run’s temporary artifact. Account paid-spending controls must remain $0; no budget will be raised to bypass a limit.
- The local launcher now builds and previews the static profile. Original local API/database tools and tests remain preserved for diagnosis, but no administrator token or hosted mutation endpoint is part of the public site.

## Evidence

- **46 automated tests passed locally and in the final hosted run**, including the original data/security/rating/scheduling tests plus static read views, subfolder routing, publication revision isolation, offline labels, free request caps, output contents and browser-asset cache invalidation.
- **10 static HTTP smoke checks passed** at a GitHub-style /rsl/ subfolder with no API server. See docs/FREE_VALIDATION.json.
- Browser verified overview, roster search, filtered statistics, profiles, four comparison selectors, per-90 comparison and match pages. At 390 px and 320 px, inspected pages had no page-level overflow. No browser console errors/warnings were observed.
- Workflow YAML parsed successfully. Official checkout/setup/Pages action tag-to-commit bindings were verified on December 12, 2026. The first hosted workflow succeeded, including the 45 tests and complete deployment/cleanup sequence. All ten HTTP smoke checks also passed against the live HTTPS site; see docs/LIVE_VALIDATION.json.
- Current static output is about 5.96 MB; SQL archive about 3.34 MB, within the local hobby caps.
- A real free maintenance run imported 37 fixtures, refreshed 31 team identities and 35 player identities, and reconciled one historical match’s attacking/passing/GK data. It preserved the same **35 RSL participants, 37 matches and 575 appearances**.
- SQLite integrity, foreign keys, raw-body hashes and the 34-fixture schedule audit remain valid. Full data attribution is retained under CC BY-SA 4.0.

## Costs and limits

Only free hosting/data are authorized. Public standard GitHub runner compute is free; artifact storage has account-level limits. After Derek signed in and authorized completion, the GitHub billing UI showed GitHub Free and existing account-wide Actions and Packages budgets of $0.00 with Usage blocked. These controls were verified before activation; no budget or payment setting was changed. Keep that hard stop in place.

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

The [public RSL website](https://dberghe-glitch.github.io/rsl-performance-center/) is live under **dberghe-glitch**. GitHub Pages uses build_type=workflow with HTTPS enforced; the repository is public and RSL_FREE_PUBLISH_ENABLED=true. The hourly cron at minute 17 is active. No local computer or paid service is required for those checks.

The [first deployed run](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49024011019) succeeded on December 12, 2026. Tests, bounded collection, restore/export, static preparation, free-policy caps, Pages publication and artifact cleanup all succeeded. The run-specific artifact API returned zero artifacts afterward. Its collection found no new due jobs, so no data commit was needed. The live data manifest identifies github-actions and budget 0; 35 participants, 37 matches and 575 appearances are preserved.

During final review, a match table was found to inherit the season comparison's per-90 selection, which could show fractional goals on a match page. Match tables now explicitly display match totals regardless of that selection, and their subtitle states Match totals. The live navigation regression was verified after selecting Per 90 in comparisons: Sergi Solans and Zach Booth each showed the actual one goal in the LA Galaxy match, rather than fractional rates. Content-versioned asset URLs ensure browsers receive the correction.

The [final application deployment](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49024486308) succeeded at source commit a9dd57d. Hosted logs confirm 46 tests passed, budget 0, no due source jobs and no paid fallback. The run-specific artifact list is empty after cleanup. Site size was 5,955,270 bytes and SQL archive 3,334,098 bytes. All ten live HTTP checks passed again after this deployment.

Final browser checks verified the real overview, Diego Luna search/profile, two-player totals/per-90 comparison, corrected match totals, coverage reporting, GitHub data builds status, mobile navigation at 390 px and 320 px, and dark mode. Inspected mobile pages had no page-level overflow, and no console warnings/errors were observed. The viewport was restored and the live overview left open. GitHub emits an upstream Node 20 deprecation annotation for pinned Pages/upload actions forced to Node 24; all steps passed. Follow official compatible releases when updating those pins.

GitHub CLI is authenticated as dberghe-glitch; the connected GitHub app uses jessvdbpro, so this deployment used the CLI for the selected account. Browser sign-in was used only to verify billing controls. No password or token was copied into source or chat. Continue maintenance through the selected repository, monitor real source collection dates and retain the last good site if a free limit blocks an update. Do not increase spend.

Canonical source is /Users/derekvandenberghe/projects/RSL_PLAYER_PERFORMANCE_CENTER; this session's isolated checkout is /private/tmp/rsl-free-hosting. The canonical pre-migration database is preserved at backups/rsl-before-free-migration-20261212.sqlite and its server build at backups/server-build-before-free-20261212. The refreshed database and static output were copied to the canonical checkout after checking the original database had no intervening edits. Local preview is temporary and should be stopped at this checkpoint; no local collection scheduler is installed.

Setup is complete. The local preview is stopped; GitHub handles scheduled checks. The canonical checkout tracks github/main. Next maintenance action: inspect Actions/source timestamps if the site reports stale collection or a run fails, and address the cause within the existing free limits. A successful scheduled check can have zero due jobs and does not imply a newly published source record. No further user setup input is required.


## Help guide — December 12, 2026

Derek requested a permanent Help page containing the chat walkthrough and phone setup steps. Implemented the #help route with shareable topic routes (#help/phone, #help/walkthrough, #help/glossary and #help/updates). The top bar and footer link to Help on every screen; the desktop sidebar also includes it. The phone bottom bar retains its six primary sections, with Help available in the top bar and footer.

public/help.js contains iPhone Safari and Android Chrome installation steps with official support links, the full section-by-section tour, totals/per-90 explanations, stat definitions, rating limitations, free-source gaps, update cadence, stale-data guidance and offline behavior. The guide renders independently of successful statistical loading. Its links open the corresponding site screens, and topic links scroll to the matching section. Public assets and the service worker include the guide with content-versioned URLs. Help body text is 16 px and uses the established light/dark panel palette.

Changed public/app.js, public/help.js, public/index.html, public/styles.css, public/sw.js, src/static-site.mjs, scripts/build.mjs and README.md. No dependency, paid feature, data import or billing change was added.

Validation before publishing: all 46 tests, static build and free-profile size checks passed. Browser verified the Help route, iPhone/Android steps, topic scrolling, a walkthrough link to Squad, return through header/footer Help links, and light/dark rendering. At 320 px and 390 px the inspected pages had no page-wide overflow; the top Help button remained visible and separate from the breadcrumb. No browser console errors/warnings were observed. The viewport was restored. The temporary local preview used port 4183 and was stopped after publication verification.

Published source commit 51d81af through the existing free workflow. The [Help deployment run](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49025776203) succeeded, including tests and artifact cleanup; the run-specific artifact list is empty afterward. The [live Help page](https://dberghe-glitch.github.io/rsl-performance-center/#help) was verified in the browser. All four topic links scrolled to the correct sections; the iPhone and Android steps, header/footer Help access and 320 px / 390 px layouts were verified. No console warnings/errors were observed, the viewport was reset, and Help was left open as the deliverable. The canonical checkout is synchronized with github/main. No unfinished Help work remains; continue routine source/update monitoring within the existing free limits. The account's $0 paid-usage block remains unchanged.


## Site sharing — December 12, 2026

Derek requested an easy way to share the public site with friends and family. Added a Share button in the top bar on every screen. It opens an accessible dialog with the fixed public home address, Copy link and Close; supporting browsers also offer Share with an app through the Web Share API. A selected, read-only text area provides manual copying when clipboard permission is unavailable. The dialog always remains available even if a browser's native sharing integration is unavailable or slow. Cancelling native sharing is handled quietly. The button shares the public home URL, including from local previews or filtered/player/Help views; it does not share local addresses, query parameters or private state. No message is sent automatically.

Changed public/app.js, public/index.html, public/styles.css, public/help.js and README.md. The Help guide now explains sharing. No dependencies, paid services, data imports or billing changes were introduced. The existing content-versioned publisher refreshes these browser assets.

Pre-publication checks: 46 tests, static build, size-cap check and Git whitespace check passed. Browser verified dialog opening from Overview and Help, the public URL in a local preview, copy action success feedback, Close/Escape and reopening, dark mode, and a 320 px layout without page-wide overflow. Native sharing was invoked during inspection, but its OS sheet could not be inspected in the embedded browser; physical iPhone/Android sharing remains unverified. The browser Clipboard API resolved successfully and showed copied feedback; the automation clipboard reader did not expose the resulting text, so no system-clipboard content verification is claimed. Copy and the visible manual selection remain available independently of native sharing. The full public URL wraps in the read-only field on narrow phones.

Published source commit aee751c. The [Share deployment run](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49026519531) succeeded, including all tests, collection, free-policy checks, Pages publication and artifact cleanup; the run-specific artifact list is empty afterward. Browser verified the live Share button, canonical public URL, wrapped manual-copy field, native-app/copy/close choices, copy success feedback, Help sharing instructions, and Close/Escape behavior at 320 px and 390 px with no page-wide overflow. No browser console warnings/errors were observed. The viewport was restored and the live overview left open. A refresh was needed to replace the previously cached HTML. The temporary local preview on port 4183 was stopped and the canonical checkout synchronized. No unfinished sharing implementation remains; physical-device native sharing and external clipboard inspection retain the verification limits above. The $0 paid-usage block is unchanged.


## Estimated impact — December 12, 2026

Derek approved a free automatic estimated-impact view after discussing the distinction from verified mistake-to-shot events. Integrated ASA Goals Added raw components for outfield players and the separate goalkeeper model. There are 538 outfield and 37 goalkeeper model records, covering all 575 existing 2026 appearances. Original player/match identities, appearance roles/minutes, existing core statistics and custom ratings were verified unchanged against the preserved pre-import baseline. See docs/IMPACT_AUDIT_2026.json.

The UI adds a prominent Estimated impact panel to player profiles, positive/negative component values, totals/per-90 controls and explicit covered appearances/minutes. Rankings and comparisons include model metrics, with separate fields for goalkeepers. Rankings use covered model minutes for their minimum when an impact metric is selected. Overview includes Explore impact; match pages include raw match impact totals and player match rows open source evidence. Help and Methodology explain net values, model scope, missing data, per-90 denominators and the separation from custom ratings. Exact errors, conceded goals attributable to a player and turnover-to-shot chains are not inferred.

Implementation: src/impact-definitions.mjs and src/impact.mjs define and normalize the two six-component models. Normalization preserves signed raw values, rejects unknown/duplicate/malformed actions, and withholds totals for incomplete components. Source-model minutes do not replace appearance minutes. src/metrics.mjs and src/analytics.mjs handle applicability, availability and covered-minute aggregation. src/providers/asa.mjs, src/importer.mjs, src/jobs.mjs and scripts/collect.mjs integrate collection, provenance and idempotent per-season initialization. Failed seed jobs retain backoff; completed seeds are not reopened. No rating weights, paid dependencies or spending settings changed.

Evidence: 54 tests passed, including eight impact tests covering raw-vs-above-average selection, negative/zero/missing values, separate models, per-90 coverage, unchanged ratings/core data, atomic rollback, stage filtering and seed idempotence/backoff. A zero-rounding edge case caught by tests was corrected; the full suite passed afterward. scripts/audit-impact.mjs verifies every stored component against its bound raw source, raw hashes, totals, baseline preservation, integrity and foreign keys. All ten static HTTP checks passed. The static site is about 8.55 MB and SQL archive about 4.68 MB, within the existing caps.

A real bounded eight-request run initialized both models and successful empty future scopes. One historical-window request timed out, remained retryable, and a later one-request run succeeded with 15 records; no pending jobs remain. All failures/raw history were retained. Original pre-impact database backup in the isolated checkout: backups/rsl-2026-12-12T21-34-32.080Z.sqlite (SHA-256 7828ef7f4be250e482ccc71a03b8df441a8e754510b259bc54b070f49ada010b). The baseline evidence is evidence/before-impact.json; preserve both in the canonical project for reproduction.

Browser preview checks: Diego Luna impact total +4.0072 and per-90 +0.2671 in regular season, signed negative passing values in ascending rankings, separate goalkeeper components, cross-role comparison withholding, model values outside the role-benchmark percentage transform, raw match totals despite prior Per 90 selection, source-evidence popup, regular/combined/future scope behavior, and 320/390 px light/dark layouts. No page-wide overflow or console errors/warnings were observed. A small font inheritance issue in the main impact total was corrected after visual review.

Reproduce: node --test tests/*.test.mjs; node scripts/audit-impact.mjs --baseline evidence/before-impact.json; node scripts/export.mjs; node scripts/build.mjs; node scripts/check-free-policy.mjs. The preferred entry remains the public site and canonical checkout at /Users/derekvandenberghe/projects/RSL_PLAYER_PERFORMANCE_CENTER.

Published application commit 313478c through the existing free workflow. The [estimated-impact deployment](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49030394754) succeeded, including all 54 hosted tests, collection, policy checks, publication and artifact cleanup. The run-specific artifact API returned zero artifacts afterward. Hosted collection had zero due requests; logs confirm budget 0 and no paid fallback. Published site size was 8,549,370 bytes and SQL archive 4,679,129 bytes. All ten live HTTP checks passed; see docs/IMPACT_LIVE_VALIDATION.json.

Live browser checks confirmed Luna's signed total/per-90 values, negative passing rankings, separate goalkeeper values, cross-role missing cells, source evidence, match totals after a Per 90 selection, future-season empty behavior, and 320/390 px layouts in light/dark themes. No page-wide overflow or console warnings/errors were observed. The viewport and light theme were restored, and the live Luna profile was left open.

The canonical checkout was fast-forwarded, its original database was checked against the pre-impact backup to exclude intervening data edits, and the refreshed database, original backup/checksum and baseline evidence were synchronized. A fresh canonical audit at 21:52 UTC verified all 575 applicable model records, unchanged core observations/ratings, source bindings/hashes/components, integrity, foreign keys and zero pending jobs; report: evidence/canonical-impact-validation.json. The canonical build and free-policy checks passed. The temporary port-4183 preview is stopped. No estimated-impact implementation or publication work remains.

## Aerial duels and defender statistics — December 12, 2026

Derek requested aerial battles won for defenders. Desired observations are aerial duels won/lost, contested total and win percentage, with per-match and covered-minute context. The implemented ASA endpoints and archived source responses do not provide those observations. Goals Added Interrupting is an aggregate modeled action-value component; neither its value nor count_actions is a count of aerial duels won. Keep these concepts separate.

Focused source research found no verified free feed for current 2026 RSL aerial-duel observations with suitable public-site reuse. BALLDONTLIE documents aerial won/lost fields in Player Match Stats, but that endpoint requires its paid GOAT tier; its trial requires a payment method and converts to paid. StatsNext has free-to-read aerial percentages but explicitly says its notice does not authorize dataset reproduction/redistribution. StrikerAPI offers 500 free monthly credits without a card, but its documented player match-log/profile fields do not include aerial duels; this is unverified coverage, not proof that no other endpoint could ever supply them. See docs/DATA_SOURCES.md for primary links.

No new account, subscription, trial, key, scraper or provider adapter was enabled, and no aerial statistics were fabricated. Following Derek's preference to omit unavailable features, the site retains its real defensive-action estimated impact and hides unsupported duel filters. Aerial-duel implementation remains source-limited. Next action if revisited: establish a documented free source with actual RSL match-level won/lost values and public redistribution permission before adding a collector/UI. Routine site maintenance remains within the existing $0 limits.
