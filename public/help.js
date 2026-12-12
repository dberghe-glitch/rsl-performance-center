// Static help stays available even when statistics cannot be loaded.
export function helpView(){return `
<div class="help-guide">
  <div class="panel help-intro help-body">
    <span class="pill gold">YOUR RSL FIELD GUIDE</span>
    <h2>A place to come back to.</h2>
    <p>Add the dashboard to your phone, explore the season, and get comfortable with the numbers. This fan project is free to use and needs no account.</p>
    <nav class="help-jumps" aria-label="Help topics">
      <a class="button secondary" href="#help/phone">Phone setup</a>
      <a class="button secondary" href="#help/walkthrough">Site walkthrough</a>
      <a class="button secondary" href="#help/glossary">Stat definitions</a>
      <a class="button secondary" href="#help/updates">Updates &amp; troubleshooting</a>
    </nav>
  </div>

  <section class="section-space help-section" id="help-phone" aria-labelledby="help-phone-title">
    <h2 id="help-phone-title">Add it to your phone</h2>
    <p class="help-section-note">Start with this website open on your phone. Installation is free; the icon opens the dashboard in its own app-style window.</p>
    <div class="grid-equal">
      <article class="panel help-body">
        <h3>iPhone · Safari</h3>
        <ol>
          <li>Open the <a href="./#overview">RSL Performance Center</a> in <strong>Safari</strong> on your iPhone. If you opened it inside another app, use its menu to open the link in Safari.</li>
          <li>Tap <strong>Share</strong>, the square with an upward arrow. Depending on your Safari layout, first tap the <strong>More</strong> or page menu button.</li>
          <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
          <li>Turn on <strong>Open as Web App</strong>, if shown, and name it <strong>RSL Performance</strong>.</li>
          <li>Tap <strong>Add</strong>. Open the new Home Screen icon whenever you want to check the team.</li>
        </ol>
        <p>If Add to Home Screen is missing, scroll to <strong>Edit Actions</strong> in the Share menu and add it there. Menu wording can vary with your iOS version.</p>
        <a href="https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27" target="_blank" rel="noreferrer">Apple’s phone setup instructions</a>
      </article>
      <article class="panel help-body">
        <h3>Android · Chrome</h3>
        <ol>
          <li>Open the <a href="./#overview">RSL Performance Center</a> in <strong>Chrome</strong> on your Android phone.</li>
          <li>Tap the <strong>three-dot menu</strong> beside the address bar.</li>
          <li>Choose <strong>Install and create shortcut → Install</strong>. On some versions, this is labeled <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
          <li>Follow the prompts, then open the new <strong>RSL Performance</strong> icon.</li>
        </ol>
        <p>If an <strong>Install app</strong> button appears on this website, you can use it to open your browser’s installation prompt.</p>
        <a href="https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&amp;hl=en" target="_blank" rel="noreferrer">Google’s phone setup instructions</a>
      </article>
    </div>
  </section>

  <section class="panel help-body section-space help-section" id="help-walkthrough" aria-labelledby="help-walkthrough-title">
    <h2 id="help-walkthrough-title">Your tour of the site</h2>
    <h3>Start with the controls at the top</h3>
    <p>Choose a <strong>season</strong>, then <strong>Regular season</strong>, <strong>Playoffs</strong>, or <strong>Combined</strong>. These selections control the records you browse. Start with <strong>2026 · Regular season</strong> for the initial collection. Future-season choices fill when the source publishes records.</p>
    <p>Navigation is along the bottom on a phone and on the left on a computer. Wide tables scroll sideways on your phone. The <strong>moon/sun button</strong> switches light and dark mode. Your season, theme and comparison selections are remembered in that browser when storage is available.</p>
    <h3><a href="#overview">Overview</a></h3>
    <p>Your season dashboard: wins, draws, losses, goals scored and conceded, passing accuracy, and recorded season participants. See the latest result, an upcoming fixture when available, recent form, and the goals-versus-xG chart.</p>
    <p>Explore leaders for goals, assists, passing, chances created, shots on target, xG and custom ratings. Tap a player to open their profile, or <strong>All players</strong> to open the relevant rankings.</p>
    <h3><a href="#squad">Squad</a></h3>
    <p>Browse recorded season participants, including players who later left the club. Search by name, filter by position, group players by position, and choose a statistic to sort. The statistic minimum and maximum boxes narrow the list further.</p>
    <p><strong>Totals</strong> shows accumulated production. <strong>Per 90</strong> adjusts counting statistics for playing time: two goals in 180 minutes becomes one goal per 90. Percentages remain percentages, and minutes remain actual minutes. ASA minutes include stoppage time.</p>
    <h3>Estimated impact</h3>
    <p>Open a player profile to find <strong>Estimated impact</strong>, or choose an impact statistic in Squad, Rankings or Compare. Positive values mean net modelled value gained; negative values mean net value lost, measured in goal units. Switch totals and Per 90 to compare playing time. The figures combine helpful and harmful actions and are separate from the custom rating and verified mistake counts.</p>
    <p>ASA’s outfield model separates passing, receiving, carrying/dribbling, shooting, foul-related actions and defensive interventions. Goalkeepers use a separate model with their own fields. Per-90 impact uses minutes with that metric available; an asterisk marks partial coverage. On Rankings, the minimum becomes <strong>Min. impact minutes</strong> when an impact statistic is selected. Use <strong>Lowest first</strong> to explore negative values.</p>
    <h3>Player profiles</h3>
    <p>Tap any player’s name for their available identity information, position, appearances, minutes, goals, assists and custom rating when enough evidence exists. Explore the performance chart, match-by-match record, and available attacking and passing statistics. Goalkeepers have additional goalkeeper statistics.</p>
    <p>Tap a match to open its match center. Tap a statistic in the profile’s match-by-match table to inspect its source, evidence state and retrieval information.</p>
    <h3><a href="#matches">Matches</a></h3>
    <p>The season calendar lists opponents, dates, scores, competition stages and match status. Tap a match for its result, recorded RSL participants, individual statistics and summed available team contributions. Match pages show actual match totals even after you select Per 90 elsewhere. Dates use your device’s time zone.</p>
    <h3><a href="#compare">Compare</a></h3>
    <p>Choose <strong>two to four players</strong> using the dropdowns. You can also use the <strong>+</strong> buttons beside players elsewhere to select them; tap the check mark to remove a selection.</p>
    <p>Compare the radar chart, detailed table and recent performance charts. Switch between totals and Per 90. <strong>Show role benchmark %</strong> compares applicable statistics with the configured benchmarks for each position. The radar has a capped visual scale; use the table for exact values. Missing data leaves gaps in the shape.</p>
    <h3><a href="#rankings">Rankings</a></h3>
    <p>Choose a statistic, position, sorting direction, totals or Per 90, and a minimum number of minutes. This is useful for questions such as “Who creates the most chances?” or “Who scores most often relative to playing time?”</p>
    <p>Try a <strong>450-minute minimum</strong> when comparing rates so very short appearances do not dominate the leaderboard.</p>
    <h3><a href="#coverage">Data coverage</a></h3>
    <p>See collected players, matches and appearances, available and missing statistical fields, source collection dates and recent import results. Coverage percentages count available fields against the broader statistics wishlist. Inspect coverage by category, player, match and source.</p>
    <h3><a href="#sources">Methodology</a></h3>
    <p>Read the source attribution, definitions, calculations, season formats, rating rules and position weights. You can open Methodology here on a phone even though it is outside the six main bottom navigation tabs.</p>
    <p class="help-tip"><strong>A first lap:</strong> open Squad, search for Diego, open Diego Luna, and tap one of his matches. Then compare Luna and Sergi Solans using Per 90.</p>
  </section>

  <section class="panel help-body section-space help-section" id="help-glossary" aria-labelledby="help-glossary-title">
    <h2 id="help-glossary-title">Reading the numbers</h2>
    <dl class="help-glossary">
      <div><dt>xG · expected goals</dt><dd>ASA’s estimate of the quality of a player’s shooting chances. It describes the chances rather than guaranteeing a goal.</dd></div>
      <div><dt>xA · expected assists</dt><dd>ASA’s estimate of the attacking value of chances created for teammates.</dd></div>
      <div><dt>Primary assists</dt><dd>The direct assists published by ASA, using its definition.</dd></div>
      <div><dt>Key passes</dt><dd>Passes that lead to a shot.</dd></div>
      <div><dt>Passes completed above expected</dt><dd>Completed passing compared with ASA’s model expectation. Positive values mean more completions than the model expected.</dd></div>
      <div><dt>Impact (g+)</dt><dd>ASA Goals Added: estimated net goal value from on-ball actions. Positive indicates a gain and negative a loss. It combines good and bad actions; individual mistakes and resulting opponent shots are not linked by this data.</dd></div>
      <div><dt>Goalkeeper statistics</dt><dd>Available records include saves, shots faced, save percentage, conceded goals and ASA expected goals prevented. Read the source definitions in Methodology.</dd></div>
      <div><dt>— · unavailable</dt><dd>The connected source does not supply a usable value. Published zeroes appear as zero.</dd></div>
      <div><dt>* · partial coverage</dt><dd>The displayed statistic has incomplete observed coverage. Check the source evidence before comparing it.</dd></div>
    </dl>
    <h3>About the custom rating</h3>
    <p>The custom RSL rating is experimental. It applies different weights by position and requires enough minutes and relevant data. Some players, especially defenders with missing defensive statistics, have their rating withheld. Coverage percentages describe the available evidence. These ratings are separate from third-party ratings.</p>
    <p>For a match rating, the current rules require at least 30 minutes, 70% of the position’s configured metric weight and three available inputs. A season rating requires eligible match ratings covering at least 60% of that player’s observed season minutes. <a href="#sources">See the full rating rules</a>.</p>
  </section>

  <section class="panel help-body section-space help-section" id="help-updates" aria-labelledby="help-updates-title">
    <h2 id="help-updates-title">Updates &amp; troubleshooting</h2>
    <h3>When do new statistics appear?</h3>
    <p>The website checks for updates roughly hourly, including while your Mac is off. New statistics appear when American Soccer Analysis publishes them and a collection succeeds. This is a free fan dashboard; exact update times and live scores are not guaranteed.</p>
    <h3>Why is a season or statistic empty?</h3>
    <p>The free source supplies attacking, passing and goalkeeper summaries. Detailed tackles and duels, injuries, confirmed starting lineups, substitution times and third-party ratings remain unavailable. Future seasons may be empty until ASA publishes records. Season participation does not establish current registration or health.</p>
    <h3>What if the page looks out of date?</h3>
    <p>Check the <strong>Collected</strong> date near the season controls and the source dates on <a href="#coverage">Data coverage</a>. Reconnect to the internet and reload the page, or close and reopen the Home Screen app. A new build can use the same records if the source has no updates. A warning appears when collection is more than two days old.</p>
    <h3>Can I use it offline?</h3>
    <p>Previously viewed records may be available from your browser’s cache. Cached data is labeled offline. Pages you have not loaded may need an internet connection; reconnect for fresh records.</p>
    <h3>How do I share it with friends and family?</h3>
    <p>Tap <strong>Share</strong> in the top bar on any screen. Choose <strong>Share with an app</strong> when available to open your device’s menu for Messages, Mail and other apps. Or choose <strong>Copy link</strong>, then paste it into your message. If copying is blocked, select and copy the displayed website link yourself.</p>
    <p>The button shares the public home page. Friends need no account and can open <a href="#help/phone">Phone setup</a> to add it to their own Home Screen.</p>
    <h3>Does it cost anything?</h3>
    <p>Using and installing this site is free. Hosting and collection use the free setup, paid usage is blocked at $0, and features requiring paid data are left out. Visitors need no GitHub account or subscription.</p>
    <p><a href="#help">Back to the start of Help</a></p>
  </section>
</div>`;}
