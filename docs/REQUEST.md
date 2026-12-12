# Build the RSL Player Performance Center

Act as a senior full-stack software engineer, sports data engineer, database architect and UI/UX designer.

Build a production-ready, mobile-friendly soccer analytics website initially focused on Real Salt Lake, with the ability to expand to every MLS team in the future.

## 1. Project objectives

Create a permanent, publicly accessible website that my family and I can access from our phones, tablets and computers.

The website must automatically update throughout each season without requiring manual data entry or my MacBook Pro to remain running.

Prioritize:

- Comprehensive player statistics.
- Historical and current match statistics.
- Automatic data collection.
- Player performance ratings.
- Player comparisons.
- Mobile usability.
- Free or low-cost infrastructure.
- Long-term scalability.

Do not simply create a mockup or implementation plan. Build, test and implement the actual application.

## 2. Development environment

I am developing on a MacBook Pro.

Before beginning:

- Inspect the existing workspace for any RSL dashboard code or previously collected data.
- Preserve existing useful work.
- Do not modify unrelated IKON Media or Prism Print Shop projects.
- Create a dedicated project directory if one does not already exist.
- Use Git for version control.
- Never expose credentials or API keys.
- Do not purchase subscriptions or enable paid services without my approval.

## 3. Season coverage

Initially support:

- 2026 MLS regular season.
- 2026 MLS playoffs.
- 2027 MLS Sprint Season.
- 2027–28 MLS season.
- All subsequent seasons.

Verify official competition schedules and formats.

Keep regular-season, playoff and other competition statistics separate, with an optional combined view.

Automatically recognize new seasons, roster changes, transfers and fixtures.

Preserve historical player records after players leave the club.

## 4. Data collection engine

Build a modular data collection engine that supports multiple providers.

Investigate available data from:

- MLS official statistics
- Real Salt Lake official website
- FotMob
- SofaScore
- FBref
- WhoScored
- ESPN
- AS
- PlaymakerStats
- Football Nation
- Statz
- Transfermarkt
- American Soccer Analysis
- Other publicly accessible soccer statistics sources and APIs

These are candidate sources, not confirmed integrations. Verify availability, permissions, coverage and cost before implementing each adapter.

Prioritize obtaining as much usable information as possible. This is a personal analytics project, not an official MLS publication.

Third-party statistics are acceptable. Do not require independent confirmation of every statistic.

However:

- Never fabricate missing statistics.
- Never substitute zero for unavailable data.
- Track the source of every imported statistic.
- Track retrieval dates and competition coverage.
- Respect provider access restrictions and rate limits.
- Handle conflicting values without silently overwriting them.
- Calculate missing percentages when valid underlying totals exist.
- Keep different providers' player ratings separate.

Build interchangeable source adapters so a provider can be replaced without rebuilding the application.

## 5. Player statistics

Collect season totals, individual match statistics, averages, percentages and per-90-minute statistics wherever available.

### General performance

- Player name
- Position and actual match position
- Age
- Jersey number
- Nationality
- Appearances
- Starts
- Substitute appearances
- Minutes played
- Provider ratings
- Custom performance rating
- Goals
- Assists
- Goals plus assists
- Expected goals
- Expected assists

### Passing

- Total passes attempted
- Successful passes
- Unsuccessful passes
- Passing accuracy
- Forward passes
- Backward passes
- Progressive passes
- Key passes
- Through balls
- Long balls attempted and completed
- Crosses attempted and completed
- Chances created
- Big chances created
- Passes into the final third
- Passes into the penalty area

### Challenges and possession

- Total duels
- Duels won
- Duels lost
- Duel win percentage
- Ground duels
- Aerial duels
- Aerial duel win percentage
- Dribbles attempted
- Successful dribbles
- Dribble success percentage
- Possession lost
- Dispossessions
- Ball recoveries
- Touches
- Touches in the opposition penalty area

### Shooting and attacking

- Total shots
- Shots on target
- Shots off target
- Blocked shots
- Shooting accuracy
- Goal conversion rate
- Big chances missed
- Expected goals per 90
- Goals per 90
- Assists per 90

### Defensive performance

- Tackles attempted
- Tackles won
- Tackle success percentage
- Interceptions
- Clearances
- Blocks
- Defensive recoveries
- Errors leading to shots
- Errors leading to goals
- Fouls committed
- Fouls suffered
- Yellow cards
- Red cards

### Goalkeepers

- Saves
- Save percentage
- Shots faced
- Goals conceded
- Clean sheets
- Expected goals prevented
- Penalties faced and saved
- Crosses claimed
- Distribution accuracy
- Long-ball accuracy
- Sweeper actions

### Injuries and availability

- Injury type
- Injury date
- Return date
- Games missed
- Injury status
- Suspensions
- International duty
- Unused substitute status
- Other documented absences

Injury tracking should supplement the primary statistical collection without delaying it.

## 6. Historical data recovery

Backfill the entire 2026 Real Salt Lake season.

Previous research identified a provisional roster of 35 players, with appearances and minutes available for most players. Detailed statistics were also located for several regular-season and playoff matches.

The previous dashboard was incomplete and was not a persistent database.

Search for any existing exports or project files before attempting to recover the data.

Do not assume previously reported statistics are verified or complete.

Reconcile the complete roster and match schedule against available sources.

Collect every participating player's statistics, including substitutes and players who transferred during the season.

Prioritize filling these existing gaps:

1. Individual passing accuracy.
2. Challenges and duels won and lost.
3. Shooting accuracy.
4. Tackles and interceptions.
5. Individual match ratings.
6. Complete game-by-game statistics.
7. Injury history.

Do not limit the historical collection to players currently on the roster.

## 7. Automatic updates

Build a cloud-compatible automated collection system.

### Before matches

- Update schedules.
- Update rosters.
- Update injuries and availability.
- Retrieve confirmed lineups when available.

### After matches

- Import match results.
- Import starting lineups and substitutions.
- Import every participating player's available statistics.
- Recalculate season totals.
- Recalculate custom ratings.
- Update rankings and performance graphs.

### Follow-up collection

Check for updated or corrected statistics approximately one hour, six hours and 24 hours after matches, subject to provider limits.

### Nightly maintenance

- Search for missing statistics.
- Retry failed imports.
- Check for source corrections.
- Update injury records.
- Reconcile season totals.
- Record collection errors.
- Update data completeness indicators.

Ensure collection jobs are idempotent and do not create duplicate records.

The system must eventually operate independently of my MacBook Pro.

## 8. Database architecture

Create a persistent relational database with appropriate relationships, indexes and migrations.

Include tables for:

- Teams
- Players
- Seasons
- Competitions
- Matches
- Rosters
- Player appearances
- Player match statistics
- Player season statistics
- Goalkeeper statistics
- Injuries
- Availability
- Data sources
- Import history
- Custom ratings
- Rating configurations
- Data completeness

Use stable player and match identifiers to reconcile records across providers.

Store raw source records where permitted, alongside normalized statistics.

Clearly distinguish missing, unavailable, estimated, calculated and published values.

Design the schema to support all MLS teams eventually.

## 9. Website design

Create a polished, professional sports analytics interface inspired by modern soccer statistics platforms.

Use an RSL-inspired color palette:

- Claret red
- Deep navy blue
- Gold accents
- Clean neutral backgrounds

Include responsive desktop and mobile layouts, with optional dark mode.

Do not make the interface feel like a generic spreadsheet.

### Main dashboard

Display:

- Latest match result.
- Upcoming match.
- Team performance overview.
- Highest-rated players.
- Current player form.
- Goals and assists leaders.
- Passing accuracy leaders.
- Challenges won leaders.
- Defensive performance leaders.
- Injury overview.
- Recent performance trends.
- Last successful data update.

### Roster

Organize players by:

- Goalkeepers
- Defenders
- Midfielders
- Forwards

Allow sorting, searching and filtering by every available statistic.

Include season, competition, total and per-90 filters.

### Player profiles

Each player should have an individual page containing:

- Player information.
- Season performance.
- Custom rating.
- Match-by-match statistics.
- Passing performance.
- Attacking performance.
- Defensive performance.
- Challenge statistics.
- Performance graphs.
- Injury history.
- Recent form.

### Match center

Include every match in the selected season.

Each match page should display:

- Score.
- Lineups.
- Formations when available.
- Substitutions.
- Team statistics.
- Individual player statistics.
- Player ratings.
- Match leaders.
- Available historical data.

### Player comparisons

Allow users to compare two or more players.

Include:

- Side-by-side statistics.
- Radar charts.
- Performance graphs.
- Total and per-90 comparisons.
- Position-adjusted comparisons.
- Custom ratings.
- Recent form.

### Rankings

Create sortable leaderboards for individual statistics and custom player ratings.

Include minimum-minute filters to avoid misleading rankings.

## 10. Custom player rating system

Develop an original, transparent player performance rating system.

Use different statistical weights for:

- Goalkeepers
- Central defenders
- Fullbacks and wingbacks
- Defensive midfielders
- Central midfielders
- Attacking midfielders
- Wingers
- Strikers

A defender should not receive a poor rating simply because they score fewer goals than a striker.

Consider:

- Position-specific responsibilities.
- Passing efficiency.
- Challenges won and lost.
- Possession retention.
- Defensive contributions.
- Attacking contributions.
- Chance creation.
- Shooting efficiency.
- Minutes played.
- Available match context.

Use a familiar 0–10 rating scale.

Keep the formula configurable and documented.

Do not penalize players for unavailable statistics or injury-related absences.

Include a data confidence indicator and withhold custom ratings when coverage is insufficient.

Preserve third-party ratings separately.

## 11. Data completeness dashboard

Build an administrative data coverage dashboard showing:

- Players collected.
- Matches collected.
- Player-match records collected.
- Available versus missing statistics.
- Completion percentage by statistical category.
- Completion percentage by match.
- Completion percentage by player.
- Source coverage.
- Failed imports.
- Last successful update.

Calculate completion percentages against expected records and applicable statistical fields.

Do not count unavailable or inapplicable statistics as successfully collected.

Allow manual corrections and targeted re-imports.

## 12. Hosting and family access

The website must be accessible through a normal web URL.

My family should not need:

- ChatGPT accounts.
- Codex accounts.
- Developer tools.
- Access to my computer.
- Database credentials.

Support:

- Public read-only viewing.
- Secure administrator access.
- Mobile-friendly navigation.
- Add-to-home-screen functionality.
- Progressive Web App features where practical.

Evaluate suitable free or low-cost infrastructure, including Cloudflare, Vercel, Supabase and GitHub Actions.

Choose an architecture based on verified current pricing, scheduled-job support, database limits and long-term maintainability.

Do not assume that any particular provider's free tier supports every requirement.

Do not deploy publicly or activate paid infrastructure without my approval.

## 13. Testing

Test:

- Historical data imports.
- Match imports.
- Duplicate prevention.
- Missing statistics.
- Provider failures.
- Player identity reconciliation.
- Season transitions.
- Rating calculations.
- Mobile layouts.
- Player comparisons.
- Automatic update scheduling.
- Administrator security.
- Database backup and recovery.

Use clearly labeled test fixtures where real data is unavailable.

Never mix fabricated test data into the production database.

## 14. Implementation priorities

Execute in this order:

**Phase 1:** Inspect existing work and establish the project, database and source adapters.

**Phase 2:** Import the existing available RSL statistics and begin historical backfill.

**Phase 3:** Build the mobile-friendly dashboard, roster, match center and player profiles.

**Phase 4:** Implement automatic data collection, retries and data completeness monitoring.

**Phase 5:** Add custom ratings, comparisons, rankings and performance graphs.

**Phase 6:** Test the application and prepare cloud deployment.

**Phase 7:** After my approval, deploy the website and activate cloud-based automatic updates.

**Phase 8:** Expand historical coverage and prepare for future MLS seasons.

## 15. Final deliverables

Provide:

- Working application source code.
- Persistent database schema.
- Historical data importer.
- Automatic match update engine.
- Configurable player rating engine.
- Mobile-friendly website.
- Data completeness dashboard.
- Automated tests.
- Local development instructions.
- Deployment instructions.
- Estimated recurring operating costs.
- A list of unavailable statistics and remaining limitations.
- A clear explanation of how to add additional MLS teams.

Maintain a README and progress document throughout development.

## Begin implementation

Start by inspecting the workspace and identifying any existing RSL project files or statistical exports.

Then establish the project architecture and begin building the application.

Make reasonable technical decisions independently. Only interrupt me when credentials, permissions, deployment approval, paid services or consequential decisions are required.

Do not stop after creating a plan. Proceed with implementation, testing and actual data collection wherever possible.

The ultimate goal is a permanent, automatically updated RSL analytics website that my family can use after every match for years to come.