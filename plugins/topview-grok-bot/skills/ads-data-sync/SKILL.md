---
name: ads-data-sync
description: Pull the user's own ad metrics (Google Ads, Meta, TikTok, AppLovin, exports) and organic post metrics (YouTube, Instagram, Facebook, Zernio) into Ads Studio - a one-off pull for a date range or a daily read-only sync script. Use to set up, run or fix it or change the Ads overview. For competitors use creative-radar.
---

# Ads data sync

When calling any Topview tool during this skill, include `topviewSkill: "ads-data-sync"` at the top level of the tool arguments for usage statistics.

Answers one question: how do the numbers come back every day. Delivers a read-only sync script on the user's machine, its schedule, and data in Ads Studio, which computes the ratios.

**Read before acting:** [connect rules](references/connect-rules.md) and the platform's connect file before connecting or pulling. They hold the rules; the sections below only point to them. Read one file per command; if a read fails, list the `references/` folder next to this file and read it again, because a missing file is never a reason to skip its rules.

## When to use

Connecting ad accounts or published posts so their numbers arrive daily; a one-off pull of the user's own post or ad metrics for a date range ("pull my YouTube data for the last 30 days"); running, fixing or rescheduling that sync; changing the Ads overview. Judging the numbers is `$scale-winning-ads`; publishing is `$ads-publish`.

## How it runs

- Ads Studio never reads ad platforms, uploads to channels or runs schedules. You write a sync script for the accounts the user confirmed, saved and reused as in connect rules (Scripts and tools); it runs on the user's machine from the OS scheduler, or from your own scheduler as long as what it starts is the saved script.
- The user authorizes read-only access the official way. Credentials stay on the user's machine: never in the script, never sent to Ads Studio.
- Pick the method in this order, reusing the connection `$ads-publish` already set up for the same account: the platform's official API (or official MCP for a question asked now) with the user's own authorization; Zernio for organic posts published through it; a manual export that the script only uploads. Setup, scopes and errors per platform: [connect rules](references/connect-rules.md), [YouTube](references/connect-youtube.md), [Meta](references/connect-meta.md), [TikTok](references/connect-tiktok.md), [Google Ads](references/connect-google-ads.md), [AppLovin](references/connect-applovin.md), [Zernio](references/connect-zernio.md).
- Before writing the script, give one row per account, none left out: the sync method, whether it is authorized and, for one that is not, what authorizing takes; end with one question naming each one to authorize now, which still needs the user's yes.
- The daily run is a plain script: no model calls, and never you driving a browser.
- Spec: `get_topview_ad_upload_spec` with dataset `ads`. Key: `create_topview_ad_upload_key`; keep it in the system keychain or a private file under the user's home, never in `/tmp` (cleared on restart, and the daily sync then fails).
- A one-off pull for a date range uses the same spec and batch rules as the daily run, also when a script already on the user's machine does the reading; it just is not scheduled.
- One batch is one account and one date range, sent as parts with the same batch id; the last part is `final` and carries `range`. Ads Studio then replaces that account's rows in the range in one go. Any invalid part drops the whole batch and the old data stays.
- Send every creative in the account, not only ones made in Ads Studio; `contentCode` only for creatives made in Ads Studio.
- Send raw sums (spend, impressions, clicks, conversions, value) and `completeThrough`, never ratios. Leave what you cannot get as null, never 0 or an empty string.
- Per ad per day also send the optional video and click fields the platform reports, and set `account.resultType` (purchase, install, lead or custom); the Ads overview page computes hook rate, hold rate, click-through rate and the funnel from them. Check the field names below against the platform's current API docs before you rely on them:
  - Meta Insights (`level=ad`, `time_increment=1`): `reach`; `inline_link_clicks` → `linkClicks`; `actions` of type `video_view` (3-second plays) → `hookViews`; `video_thruplay_watched_actions` → `holdViews`; `video_play_actions` → `videoPlays`; `video_p25/p50/p75/p100_watched_actions` → `videoP25…videoP100`; `video_avg_time_watched_actions` → `avgWatchSeconds`; purchase in `actions` / `action_values` → `conversions` / `value`.
  - TikTok Business API reports (ad level, by day): `reach`; `clicks`; `video_play_actions` → `videoPlays`; `video_watched_2s` → `hookViews`; `video_watched_6s` → `holdViews`; `video_views_p25…p100` → `videoP25…videoP100`; `average_video_play` → `avgWatchSeconds`; conversions or complete payment → `conversions`, its value → `value`.
  - Google Ads API (`ad_group_ad`, `segments.date`): `cost_micros` ÷ 1,000,000 → `spend`; `conversions`, `conversions_value`; `video_quartile_p25_rate…p100_rate` × impressions → `videoP25…videoP100`. Google has no 3- or 2-second plays: leave `hookViews`, `holdViews` empty (its `video_views` are not play starts).
- Re-pull a recent window on every run, because platforms revise the last days: ads backfill 90 days the first time, then the last 30 days each day.
- AppLovin (whitelisted accounts only): spend, impressions, clicks, installs as `conversions` with `account.resultType` install, and revenue as `value` when the Reporting API gives it.
- On first setup, ask in chat which platforms and accounts to read, suggesting what the project already has; only these are read. When Ads Studio's "Connect ad accounts" message already names the platforms and goal, skip asking them again. Label the upload key `ads-sync`.
- Schedule it at the frequency and time in the user's message (default every day 10:00). Twice a day means two runs 12 hours apart; where the scheduler has no 12-hour interval, create two daily entries. Then register it with `register_topview_ad_routine`: `target` tab `review`, pageId `ads-overview`; frequency, time, timezone; `runsOn` `this-computer` (their computer must stay on). Each upload's run status reports the result.
- Change: change the OS schedule (and any task of yours), then register again under the same name. Stop: stop them, then register with frequency `off`. Run now: run the script once and leave the schedule as it is.
- After each run read `get_topview_ad_ads_status` and tell the user the result: which accounts are connected and up to which date. After the first upload open the Ads overview: `get_topview_ad_web_link` with tab `review`, pageId `ads-overview`. On failure the old data stays: fix the script and run it again.
- Publishing finished videos is the ads-publish Skill: its Publish log rows carry the platform ID (`adId`) and the creative code that delivery data matches.

## Organic posts

Follow `get_topview_ad_upload_spec` with dataset `organic-posts` wherever it differs from this summary. The output always follows this dataset spec, for a one-off pull as for the daily sync, and also when you reuse a script that already exists on the user's machine: adapt its output to the spec rather than upload or report its own format.

- Each row is one post on one date: `platform`, `account` (the account or channel ID, not its display name), `postId`, `date`, `link`, and the post's **lifetime totals as of the end of that date**, not that day's increase: `views`, `likes`, `comments`, `shares`, `saves`, `watchTimeSeconds`, `avgWatchSeconds`, `followersGained` (net, may be negative). The page shows each post's latest row. If a source reports only daily numbers, add them up from the publish date first.
- `platform` is a lowercase id: `youtube`, `instagram`, `facebook`, `tiktok`, `linkedin`, `x`, `pinterest`, `douyin`, `xiaohongshu`, `channels`. `source` is `official-api`, `zernio` or `export`.
- The range ends today unless the user names another end, and then the reply lists each post published after it. Every post in the range gets its rows: a post and date with no source row (a new upload, Analytics lag) takes the platform's current totals (YouTube `videos.list`), or nulls with `run.note` naming that post, that date and why. Zero rows is not success.
- A metric the platform does not give is null, never 0. Zernio returns 0 for metrics a platform does not report: write those as null.
- The post ID is the `adId` in the Publish log, which is how Ads Studio finds the creative code; send posts made elsewhere too.
- Upload: `POST /api/ingest/organic-posts` with the same upload key, one request per batch (no parts): `{"range": {"from", "to"}, "accounts": [{"platform", "account"}], "rows": [...], "run": {...}}`. Ads Studio replaces the rows of the named accounts inside the range in one go; an invalid request changes nothing and the old data stays. Limits per request: 5,000 rows, 50 accounts, 400 days, 2 MB; split a big backfill by date range or account. The upload helper below posts to the `ads` endpoint with parts, so adapt it rather than reuse it as is.
- Backfill 90 days the first time, then re-pull at least the last 7 days each run (YouTube data lags 1 to 2 days, TikTok through Zernio 1 to 2 days, Instagram up to 2 days).
- A one-off pull ("my YouTube numbers for the last 30 days") is the same batch: one request for the asked range in this shape, rows as lifetime totals as of each date, unknown metrics null. Upload it, then summarize it in the chat; offer the daily sync afterwards instead of setting it up unasked.
- Ads and organic posts are separate datasets and stay separate: never add their numbers together.

## Customise the Ads overview

When the person wants other metrics or a different board:

- Read `get_topview_ad_dashboard` first: the current config, the metric catalog, and the fields the data already has per platform.
- Change it with `update_topview_ad_dashboard`; each key you pass replaces that key, `reset: true` restores the default. Number cards, ranking columns, block order, custom metrics (`sum(fields) ÷ sum(fields) × scale`) and custom blocks (cards, trend, table) are all config.
- A number the data does not have yet: add it to the person's own sync script as a custom field in `daily[].custom` (snake_case, numbers only, at most 20 per project), backfill and upload, then define the metric. If the platform cannot report it, say so plainly; never approximate it or fill it in.
- Tell the person what changed and open the overview with `get_topview_ad_web_link` (tab `review`, pageId `ads-overview`).

## Examples to read

Examples of the calls, not scripts to run from here: the sync script is the one you write and save. Parts marked PLATFORM-SPECIFIC change per platform: [upload helper](references/ads_upload.py) · [Google Ads, read-only GAQL](references/google_ads_example.py) · [Meta](references/meta_example.py) · [exported report](references/manual_export_example.py).

## Expired access

When a platform's token expired or was revoked, the run fails for that account and the old data stays. Tell the user which account and how to re-authorize (its connect file), and mark the Channels row `已过期`; always report a skipped account. A YouTube token that expires is re-authorized on the official route first; Zernio is offered only if re-authorizing keeps failing and the user chooses it.

## Does not, and hard rules

- Read only the accounts the user confirmed, with read-only access. Never change an ad, budget, bid or status.
- Credentials never leave the user's machine.
- The daily job is the script, run by the OS scheduler, never you driving a browser. It sends a named User-Agent.
- Whole batch or nothing, and a status after every run.
- Never write numbers, ratios or conclusions into Ads Studio pages; it computes them from the uploaded sums. On the Ads overview you change only the layout.

## Next

Judging the results and planning the next round: `$scale-winning-ads`.
