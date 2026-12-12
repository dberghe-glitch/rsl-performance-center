# Source investigation — December 12, 2026

Only American Soccer Analysis has a verified, implemented and exercised network adapter. Reachability alone is not permission. Unknown availability, coverage, price or redistribution terms are marked unknown and adapters remain disabled.

Derek subsequently chose the strictly free hobby profile. ASA is the only enabled network source; paid-provider entries below are preserved research, not planned purchases or fallback integrations. Missing free data is omitted from everyday screens and retained in the coverage report.

| Candidate | Finding and integration state | Evidence |
| --- | --- | --- |
| American Soccer Analysis | Connected. Public documented API; data CC BY-SA 4.0. No API key or subscription. Live 2026 RSL response successfully imported. Summary xG/xA, passing, goalkeeper and raw Goals Added impact coverage; no general tackles/duels/injury feed through these endpoints. | [API](https://app.americansocceranalysis.com/api/v1/__docs__/), [provider client and data license](https://american-soccer-analysis.github.io/itscalledsoccer-r/) |
| MLS official statistics | Official format/schedule reference. Automated statistical feed authorization not established; no private MLS/Opta endpoint used. | [2026 schedule](https://www.mlssoccer.com/news/mls-announces-2026-regular-season-schedule) |
| RSL official | Club reference and local schedule PDF located. No authorized documented bulk API established. Official registered-roster/lineup reconciliation remains open. | [RSL](https://www.rsl.com/) |
| FotMob | Not connected. Its public page explicitly disallows automatic services and systematic/regular use. No bypass or unofficial API request attempted. | [FotMob footer](https://www.fotmob.com/) |
| SofaScore | Terms page located but usable terms text was not returned by the research tool. No permitted public data API/redistribution terms confirmed. | [Terms](https://www.sofascore.com/terms-and-conditions) |
| FBref / Sports Reference | Terms page could not be read in this environment. Current MLS advanced-stat availability and automated reuse rights unverified. No scraping adapter. | [Terms](https://www.sports-reference.com/termsofuse.html), [FBref](https://fbref.com/) |
| WhoScored | No licensed automated feed, rate agreement or redistribution right established. Coverage/cost unknown; disabled. | [WhoScored](https://www.whoscored.com/) |
| ESPN | No authorized API grant established for this project. Public endpoint availability does not establish rights. Disabled. | [ESPN](https://www.espn.com/), [Disney terms](https://disneytermsofuse.com/) |
| AS | Public reporting is a useful human reference; no licensed machine feed established. Disabled. | [AS](https://as.com/) |
| PlaymakerStats | Public player/match pages are a candidate, but permitted bulk access, rate limits and redistribution are unverified. Disabled. | [PlaymakerStats](https://www.playmakerstats.com/) |
| Football Nation | The name does not uniquely identify a provider/API from the supplied brief. No API endpoint or permission inferred. Disabled. | Provider identity unresolved |
| Statz | Provider identity, API documentation, coverage and rights unresolved. Disabled. | Provider identity unresolved |
| Transfermarkt | Public transfer/absence pages do not establish permission for automated reuse. No authorized API or bulk feed established. Disabled. | [Transfermarkt](https://www.transfermarkt.com/) |
| API-Football / API-Sports | Documented commercial API candidate. Pricing page lists free 100 requests/day with restricted seasons; Pro $16/month before tax. Current 2026 MLS entitlement and detailed-field coverage require an account/league-coverage response, not an assumption. No account, key or subscription created. | [Pricing](https://www.api-football.com/pricing), [coverage](https://www.api-football.com/coverage) |

The candidates other than ASA received a preliminary documentation/permission assessment; they were not comprehensively validated. No claim is made that all requested fields are obtainable without a licensed feed.

## ASA endpoints used

`/mls/teams`, `/mls/players`, `/mls/games`, `/mls/players/xgoals`, `/mls/players/xpass`, `/mls/goalkeepers/xgoals`, `/mls/players/goals-added` and `/mls/goalkeepers/goals-added`, under `https://app.americansocceranalysis.com/api/v1/`.

Player endpoints request `split_by_games=true`, `split_by_teams=true`, `split_by_seasons=true`. RSL ID: `a2lqR4JMr0`. The adapter preserves the string ID; no numeric coercion or name-based joins. Games use the explicit knockout flag or stage-filter binding to separate regular season and playoffs. Unknown stage is rejected. Date-range queries do not include a season filter because ASA forbids that combination.

Important definitions: minutes include added time; assists are primary assists; xG and expected assists are ASA's models. `xg_prevented` negates ASA's `goals_minus_xgoals_gk`; it is not claimed to be another provider's post-shot xG metric. A completed pass count is reconstructed from a rounded fraction only when its rounding interval uniquely identifies an integer. Saves/faced calculations use provider definitions and are not forced to reconcile to score.

## Coverage and reconciliation

Initial direct collection: 35 RSL season participants, 37 games (34 regular, 3 playoff), 575 distinct appearances (529 regular, 46 playoff). The local schedule-release PDF was visually transcribed: 33 date/opponent/home-away matches agreed directly, and the remaining Seattle away fixture agrees with RSL’s official April 12 to September 23 rescheduling notice. Kickoff times were not exhaustively compared. See data/reference-schedule-2026.json and docs/DATA_AUDIT_2026.json. These observations include departed players, but do not prove a complete registered squad or every bench player. The match table contains ASA's published results. Player goal sums may differ from score because of own goals; those differences are reported, not silently changed.

2027 and 2027–28 queries returned successful empty arrays on collection. They are not failed imports and are not evidence that no future fixtures exist elsewhere. New provider-discovered season labels are preserved and marked format-unverified. Official announcements establish the initial format, not the future API's season identifier convention.

Completeness measures known applicable fields over observed appearances. GK-specific fields apply only to goalkeeper records. Published and valid calculated values count; unavailable, inapplicable and estimated values do not. Exact participation denominator and injury-history denominator remain unknown; neither is presented as 100% complete.

## Source priority and conflict handling

ASA is the explicit default for overlapping metrics, then other source IDs in lexical order. Administrator overlays take priority and remain auditable. Distinct provider values and old raw revisions remain stored. Appearance responses include conflict details; profile source evidence surfaces the conflict count. Ratios and totals disclose partial coverage. Never combine two providers' named rating scales into a single provider rating.


## Estimated impact integration — December 12, 2026

Derek selected automatic estimated impact rather than verified error-to-shot attribution. The public Goals Added API supplied 538 RSL outfield appearances and the separate goalkeeper model supplied 37, matching all 575 existing 2026 appearances. Source bindings, archived raw hashes, all component values and original core statistics/ratings were checked by scripts/audit-impact.mjs; see IMPACT_AUDIT_2026.json.

The integration uses goals_added_raw only. It does not treat goals_added_above_avg as net harm: a negative above-average value can accompany a positive raw contribution. Each match total is calculated only when all six applicable components are present. Missing or null components do not become zero, and unknown/duplicate action types reject the batch. Negative source values and published zeroes are retained. Source-model minutes are stored with each impact metric and do not overwrite appearance minutes/roles. Aggregated per-90 impact uses minutes with that metric available; incomplete coverage is marked. Original match and season rating calculations remain separate.

Outfield categories: Dribbling, Fouling, Interrupting, Passing, Receiving and Shooting. Goalkeeper categories: Claiming, Fielding, Handling, Passing, Shotstopping and Sweeping. These are separate models and comparison fields; no g-minus, tracking-based defensive responsibility, actual error count or turnover-to-shot attribution is inferred. The shot endpoint was also inspected during research and did not supply the player responsible for a prior mistake. It is not part of the current collector.

[ASA methodology](https://www.americansocceranalysis.com/home/2020/5/4/goals-added-deep-dive-methodology) explains the possession-value interpretation. The API's CC BY-SA 4.0 terms cover the imported published outputs; attribution and raw provenance remain intact. Published model values count as source availability in the coverage report, as xG does; availability does not establish model certainty.

One initial historical-window request timed out; its failure/backoff history was preserved. The full-season seeds succeeded, and a later bounded retry imported the window successfully. Configured future-season queries returned successful empty arrays. The new resources participate in post-match checks and rotating historical reconciliation, with one-time per-season seed jobs. Completed seeds remain complete, and failed seeds retain their retry times. Existing per-run request caps and $0 hosting controls are unchanged.

## Aerial-duel source check — December 12, 2026

Derek requested aerial battles won for defenders. This requires actual aerial duels won/lost; contested totals and win percentage can then be calculated from matching covered observations. The current documented ASA endpoint schemas and imported raw responses contain no aerial-duel fields. Goals Added Interrupting and its action count must not be relabeled as aerial duels, tackles or interceptions.

| Candidate | Relevant finding | Decision |
| --- | --- | --- |
| [BALLDONTLIE MLS API](https://mls.balldontlie.io/) | Player Match Stats documents aerial_duels_won and aerial_duels_lost, but the account-tier table restricts that endpoint to the paid GOAT tier ($39.99/month at review). The free tier excludes player/team match stats. The seven-day trial requires a payment method and converts to paid. Schema presence alone does not verify populated RSL coverage. | Excluded under the $0 requirement; no account/trial created. |
| [StatsNext MLS advanced statistics](https://statsnext.com/mls/advanced) | Free-to-read page includes aerial-duel percentages. Its citation notice permits reading/linking and explicitly does not authorize dataset reproduction or redistribution. | No dataset import; free reading does not establish a reusable feed. |
| [StrikerAPI player match logs](https://strikerapi.com/docs/get-player-games), [player profiles](https://strikerapi.com/docs/get-player), [plan/terms](https://strikerapi.com/terms) | Offers 500 free monthly credits without a card. Reviewed player match-log/profile response fields cover basic participation, attacking, foul/card and goalkeeper summaries; aerial won/lost fields were not documented there. Actual current RSL aerial coverage remains unverified. | Not connected; no account/key created. A free plan alone does not establish the required fields. |

These are focused findings, not a claim that no free aerial-duel source exists anywhere. No verified source was found for this addition within the current project's cost and public-publication constraints. Keep unsupported duel UI hidden; retain real estimated defensive-action impact with its model label. Revisit only after documented field coverage and permitted public use are established.
