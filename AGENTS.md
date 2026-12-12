# RSL Player Performance Center

This project is separate from IKON and Prism. Never modify those projects for this task.

Read README.md, PROGRESS.md, docs/DATA_SOURCES.md and docs/DEPLOYMENT.md before changing the application. Maintain PROGRESS.md with evidence and unresolved limitations.

Use Node 24+ and built-in modules. No package installation is required for local development or tests. Do not spawn agents unless Derek explicitly requests delegation.

Use real source data only in data/rsl.sqlite. Synthetic test fixtures belong exclusively in isolated in-memory databases or disposable test directories. Preserve imported source history; never turn unavailable values into zeros. Keep provider ratings separate from the experimental custom rating. Do not infer injuries, starts, substitutes or current registration from match participation.

Deployments, public hosting, cloud schedules and paid services require Derek's approval. Current cloud scheduler is intentionally disabled. Secrets belong in environment variables or provider secret storage and never in source, command arguments, screenshots or chat output.

Run `node --test tests/*.test.mjs` and `node scripts/build.mjs` for relevant changes. Browser verification uses the supported CUA tool. Update the SQL data export after legitimate production imports; keep data attribution and share-alike licensing intact.
