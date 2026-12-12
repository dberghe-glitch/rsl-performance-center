# Cloud deployment and recurring costs

**No hosting resources, paid services, account creation or public deployment have been activated.** The checked-in configuration has no database ID, no cron triggers and `CLOUD_UPDATES_ACTIVE=false`.

The deployment target is a standard Cloudflare Worker with static assets and D1. Public visitors need only an ordinary HTTPS URL and do not need ChatGPT, Codex or database access. This target is independent of the local Mac and of Sites owner-only authentication. The Sites skill informed preparation and preview; no private Sites URL is offered as family access.

## Verified infrastructure assessment

Pricing and limits checked December 12, 2026; these are current published limits, not a guarantee of future prices or measured remote performance.

| Option | Relevant limits and assessment |
| --- | --- |
| Cloudflare Workers Free | 100,000 requests/day; 10 ms CPU per HTTP request and per scheduled invocation. Static assets can be served separately. This app's JSON processing and derived analytics may exceed 10 ms; free production suitability is **not verified**. |
| Cloudflare Workers Paid | Starts at $5/month/account; included request/CPU allowances, usage charges beyond them. Better headroom for ingestion/analytics. No paid plan has been enabled. |
| Cloudflare D1 Free | 5 million rows read/day, 100,000 rows written/day, 5 GB total account storage, **500 MB per database**, 7-day Time Travel. Indexed queries and batched writes are used. Quota exhaustion can fail operations. |
| Vercel Hobby | Legacy Cron Jobs limited to once/day and ±59-minute scheduling precision. That does not meet the requested post-match follow-up cadence. Pro or another scheduler would be needed. |
| Supabase Free | 500 MB database, 5 GB egress; free projects may pause after one week of inactivity. Pro starts at $25/month. Attractive PostgreSQL alternative, but adds cost/components for this small SQLite/D1 implementation. |
| GitHub Actions | Candidate external scheduler/backup runner, but schedules can be delayed; do not assume exact kickoff-relative execution or free unlimited private execution. Not configured or activated in this repository. |

Sources: [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [Vercel scheduling](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing), [Supabase pricing](https://supabase.com/pricing), [GitHub Actions limits](https://docs.github.com/en/actions/reference/limits).

Expected family-scale baseline: **$0/month only if free CPU/quota checks pass; otherwise approximately $5/month Cloudflare Workers plus included D1 usage**, with metered overages possible. A custom domain is optional and priced separately. ASA requires no subscription. A second statistics feed may add a separate fee; API-Football currently lists $16/month Pro before tax, with MLS entitlement to verify. Nothing paid is authorized by this estimate.

## Deployment procedure after approval

1. Obtain Derek's approval for the public URL, use of his Cloudflare account, and any paid plan. Authenticate through Cloudflare's normal login; never paste credentials into source or command arguments.
2. Install the official Cloudflare Wrangler CLI in the approved development environment. The local app deliberately needs no packages; this CLI is deployment tooling only.
3. Run `wrangler d1 create rsl-performance`, then replace `database_id` in `wrangler.jsonc` with the returned ID. Do not invent a database ID.
4. Apply `wrangler d1 migrations apply rsl-performance --remote`.
5. On an **empty** database, import `wrangler d1 execute rsl-performance --remote --file data/rsl-data.sql`. Take a backup before importing into any existing instance. The export is split so large raw responses do not create SQL statements above D1's 100 KB limit; all raw rows are under its 2 MB row limit.
6. Set `ADMIN_TOKEN` through `wrangler secret put ADMIN_TOKEN` using a fresh random token of at least 32 characters. Set PUBLIC_ORIGIN to the intended HTTPS origin if desired. Never commit `.dev.vars` or real secrets.
7. Run `node --test tests/*.test.mjs`, `node scripts/build.mjs`, and `wrangler deploy --dry-run`. Validate the remote D1 behavior and measure CPU in a non-public staging environment before calling the app production-ready. Wrangler 4.173.1 successfully bundled this app, applied its migration and imported the real SQL dataset into its local D1 emulator. Eleven HTTP smoke checks passed in the actual local Worker runtime. The live Cloudflare service, production CPU and account quotas remain unverified.
8. Deploy with `wrangler deploy` only after approval. Verify `/api/health`, all routes, HTTPS, mobile, admin denials, actual D1 records, provider fetches and backup restoration. Record the real URL and version in PROGRESS.md.
9. Enable the scheduled path only after quotas and runtime checks pass: `triggers.crons = ["*/5 * * * *", "0 8 * * *"]`, `CLOUD_UPDATES_ACTIVE = "true"`, then redeploy. Cron is UTC; 08:00 UTC is 1 a.m. Mountain Standard Time / 2 a.m. Mountain Daylight Time. It is intentionally not represented as a fixed local time year-round.

## Automatic collection behavior

The nightly planner discovers fixtures using a date range from 2026 through 550 days ahead, so it can encounter new season labels. It refreshes team/player metadata, queues kickoff-relative checks and rotates historical repair windows. Pre-match jobs refresh fixtures at two and one hours before kickoff. Post-match jobs fetch games, xG, passing and goalkeeper resources at approximately +1, +6 and +24 hours from the provider's expanded match duration (120-minute estimate when unavailable). One due job per five-minute trigger means the last of four resources normally runs about 15 minutes after the first, plus backlog/provider delays. This is approximate polling, not guaranteed real-time delivery.

Jobs have stable IDs, leases, attempt limits, backoff, Retry-After handling and failed-import records. Derived season statistics/custom ratings rebuild after statistical imports. Raw source changes are retained. Injuries, confirmed lineups and detailed event/substitution updates cannot run until a permitted adapter actually supplies them. Nightly repair is a rotating historical window, not a promise to re-download the whole archive every night.

## Production limitations still requiring validation

Live Worker/D1 CPU, memory and query performance; provider responses from the chosen cloud region; hosted admin behavior; backup retention/external backup destination; observability alerts; future split-year ASA naming; job lateness under a full backlog; and source/correction withdrawal semantics. The current adapter upserts corrections but does not automatically tombstone a previously imported player-match record that disappears from a later source response. These are explicit follow-up checks, not presumed successes.

## Local runtime evidence

`docs/WORKER_VALIDATION.json` records 11 successful local Worker/D1 HTTP checks. Wrangler 4.173.1 `deploy --dry-run` produced a roughly 49 KiB Worker bundle before final UI-only adjustments. An indicative five-run Node snapshot benchmark on this Mac averaged about 24 ms wall time / 34 ms process CPU; it is not a cloud CPU measurement, but it does not support claiming that a 10 ms free allowance is sufficient. Free production suitability remains unproven; prefer the $5/month option only after approval.
