# RSL Player Performance Center

This project is separate from IKON and Prism. Never modify those projects for this task.

Read README.md, PROGRESS.md, docs/DATA_SOURCES.md and docs/DEPLOYMENT.md before changing the application. Maintain PROGRESS.md with evidence and unresolved limitations.

Use Node 24+ and built-in modules. No package installation is required for local development or tests. Do not spawn agents unless Derek explicitly requests delegation.

Use real source data only in data/rsl.sqlite. Synthetic test fixtures belong exclusively in isolated in-memory databases or disposable test directories. Preserve imported source history; never turn unavailable values into zeros. Keep provider ratings separate from the experimental custom rating. Do not infer injuries, starts, substitutes or current registration from match participation.

Derek's December 12, 2026 direction is a strictly free hobby project. Leave out features that would require payment. Do not enable subscriptions, trials that can bill, paid data sources, metered hosting or a paid fallback. The preferred architecture is static GitHub Pages plus public-repository standard GitHub Actions runners. Publishing and scheduled collection require the selected GitHub owner and normal account access. Keep the activation variable off until publishing is authorized. Never assume a public repository has no artifact-storage limits: keep artifacts small, remove this run's temporary Pages artifact, set one-day retention, and verify the account's Actions/Packages spending limit is $0 before activation. If a free limit blocks an operation, retain the last good site rather than increasing spend.

Secrets belong in environment variables or provider secret storage and never in source, command arguments, screenshots or chat output. The public site has no administrator login or mutation API. Local database tools are retained; do not publish the SQLite file or a secret in the static artifact. Preserve the original server implementation/history, but do not reactivate it as the preferred host.

Run `node --test tests/*.test.mjs` and `node scripts/build.mjs` for relevant changes. Browser verification uses the supported CUA tool. Update the SQL data export after legitimate production imports; keep data attribution and share-alike licensing intact.
