# Free publishing

This is a hobby project with a **$0 spending limit**. Use GitHub Pages, a public repository, standard public-repository GitHub Actions runners and the free licensed ASA feed. Do not activate paid hosting, a paid statistics feed, an expiring paid trial or a custom domain purchase. Missing free data stays unavailable.

## How the site works

The browser loads small prepared JSON files and renders the dashboard, profiles, match statistics, rankings and comparisons. A Node 24 collection job runs in GitHub Actions, restores the persistent SQLite database from its SQL archive, retrieves bounded source updates, preserves the new archive in Git, prepares static files and publishes them to GitHub Pages. Your Mac can be off. Visitors need no GitHub, ChatGPT or Codex account.

There is no hosted API server, cloud database, administrator login or website mutation endpoint in the preferred build. Local database tools remain available. The former Worker deployment is preserved in Git/history but is no longer the recommended path.

## Publication and activation

Derek selected **dberghe-glitch** as the owner of the public site and source on December 12, 2026. The [public repository](https://github.com/dberghe-glitch/rsl-performance-center) and [HTTPS site](https://dberghe-glitch.github.io/rsl-performance-center/) are live. The account's existing Actions and Packages budgets both showed $0.00 with Usage blocked before activation; no spending setting was increased. Pages uses the workflow build source, HTTPS is enforced and RSL_FREE_PUBLISH_ENABLED=true. The [first real publishing run](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49024011019) succeeded, including all tests, collection, archive export, deployment and temporary-artifact cleanup. The ten static HTTP checks also passed against the live address.

The [final application run](https://github.com/dberghe-glitch/rsl-performance-center/actions/runs/49024486308) also succeeded, including 46 tests, content-versioned browser assets, publishing and cleanup. The run-specific artifact list is empty afterward. Mobile browser checks and all ten live HTTP checks passed. See PROGRESS.md and docs/LIVE_VALIDATION.json for the handoff evidence.

The following steps document the setup for recovery or another approved account; this selected deployment is already activated.

1. Keep Actions/Packages paid spending at **$0 with usage blocked at the limit**, or verify that the account has no payment method and therefore blocks overages. Do not increase a budget to make a failed build run. Personal-account billing settings may require the owner to sign in; do not infer them from a masked CLI token or a public account profile.
2. Create the approved **public** repository under dberghe-glitch and push reviewed source. GitHub Pages on GitHub Free requires a public source repository. Do not put credentials, original personal files, SQLite journals or unrelated projects in it.
3. In Settings → Pages, select **GitHub Actions** as the build source. Use the provided github.io address; no domain purchase is needed.
4. After the zero-spend control is verified, set the repository Actions variable `RSL_FREE_PUBLISH_ENABLED=true`. The workflow refuses private repositories and remains skipped without this variable.
5. Run **Free RSL dashboard** with workflow_dispatch. Verify the workflow, its data commit and the actual returned Pages URL. Then inspect mobile navigation, player/match pages, comparisons and data dates on that URL.

## Cost controls in code

- Only a standard `ubuntu-24.04` GitHub-hosted runner is configured, with a public-repository guard. No larger, private or self-hosted runner fallback is selected.
- No dependency installation is required for the application, tests or build. Official checkout/setup/Pages actions are pinned to verified commit SHAs.
- Each collection run makes at most eight requests by default, with a hard limit of twelve. ASA is the only permitted network provider in this profile. HTTP 429 and Retry-After block other queued requests until the provider permits them.
- Website output must remain below **12 MB** and the SQL archive below **40 MB**, or publishing stops for review. There is no paid fallback.
- The temporary Pages artifact uses one-day retention and is deleted after the deployment attempt. The committed SQL archive and deployed site remain. This keeps artifact storage small; it does not replace the account-level $0 spending control.
- Runtime secrets are not published. The workflow uses only its short-lived, repository-scoped GitHub token for database commits, Pages deployment and cleanup of its own temporary artifact.

## Update cadence and limitations

The workflow is scheduled at minute 17 of each hour. It processes due pre-match, post-match and nightly-maintenance jobs within the request budget, so updates are approximate and can arrive later than the +1/+6/+24-hour targets. GitHub may delay or drop scheduled jobs; public-repository schedules can be disabled after 60 days without repository activity. Successful data imports produce archive commits, but do not assume that these commits guarantee indefinite scheduler availability. The site shows actual collection/build dates and warns when collection is stale.

This project deliberately leaves out live-score guarantees, online administration, paid detailed-statistics feeds, injury histories and other data the free source does not supply. A lack of an injury record does not imply fitness. The source archive preserves departed players and original observations. The coverage page continues to disclose missing fields even though everyday screens show only useful available statistics.

## Sources checked December 12, 2026

[Pages availability and limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [scheduled-workflow rules](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [official Pages workflow setup](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [ASA API and data license](https://american-soccer-analysis.github.io/itscalledsoccer-r/).

The original server-hosting assessment is retained in `docs/history/DEPLOYMENT_SERVER_V0.1.md` as historical evidence, not an instruction to spend money.


The estimated-impact addition uses the same free ASA source and existing request caps. Its outfield and goalkeeper resources are collected separately. One-time per-season seed jobs initialize history; post-match jobs and rotating reconciliation maintain it afterward. Successful empty future-season queries remain empty. No paid data source or cloud service was added. The current publisher remains within the 12 MB site and 40 MB SQL caps.
