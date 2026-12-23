---
name: creative-radar
description: Run a daily creative radar for an Ads Studio project - a scheduled collector gathers hit videos and new competitor ads, you pick the daily, track rising trends. Use to watch trends, competitors, set accounts or rival sites daily, or change schedules. Not for a one-off search.
---

# Creative radar

When calling any Topview tool during this skill, include `topviewSkill: "creative-radar"` at the top level of the tool arguments for usage statistics.

**Read before acting:** library skill `choose-data-tools` (`search_skills` with that `skillName`, then `read_skill` with every section in `items`) before the first platform page or video file, and [research records](references/research-records.md) before the first write. They hold the rules; the sections below only point to them. Read one file per command; if a read fails, list the `references/` folder next to this file and read it again, because a missing file is never a reason to skip its rules. When the library does not have a skill named here, do the step with the lookups listed in this conversation and the platforms' public pages, ask for the file when a video cannot be opened, and say what could not be covered.

**While browsing:** Asking ends your turn: a question tool that returns before the user answers is not an answer. Evidence comes only from Topview data and the platforms' own pages, such as the Meta Ad Library, the Google Ads Transparency Center and the trend lists; web search and third-party sites only point where to look and never supply a row, date or number. Search the market the user named; never switch it. A signed-in account the page does not name is no reason to stop: say it is not shown and go on with public pages unless the user objects.

## When to use

"Watch this for me every day": a scheduled radar of hit videos, competitor ads and rising trends, its daily issue and its schedules. A one-off search is library skill `catch-trends-early`, library skill `spy-on-competitors` or `$find-viral-videos`; one video is `$breakdown-viral-ad`.

## How it runs

- Ads Studio does not collect data, run schedules or take platform credentials. You write the collector for the sources in Where to look, run it, and set the schedule in their environment.
- The scheduled script collects, dedupes and uploads on its own: no model calls, and no browser driving unless the user chose the page-collection script in Where to look.
- Upload key: `create_topview_ad_upload_key`. Fields, limits and endpoints: `get_topview_ad_upload_spec`. Keep the key in the system keychain or a private file under the user's home, never in `/tmp` (cleared on restart, and the schedule then fails). Never put platform credentials into Ads Studio.
- Winning ads: `list_topview_ad_library_ads` lists TikTok ads running now, with views, engagement, revenue, ROAS and a playable video (filter by `searchContent`, `region`, `publishTime`, `sortBy`). It is an MCP tool, so the trial and your own scheduled task read it and add the picks as candidates.
- The script downloads covers and videos itself, sends them to the files endpoint (they land in the user's Library, so teammates see them), puts the returned `ref` in `cover` / `video`, uploads rows to `radar`, `radar-brief` and `competitor-ads`, and sends a `run` status every time.
- The script uploads raw candidates without `section`. You read only the new ones (tab `refs`, page `ref-trending`, card `ref-radar-table`), read each from its transcript, cover and numbers (label what you did not watch "from transcript and data, not watched"; for a pick you did not watch, leave `visual` and `framesChecked` empty or describe the cover only), then for the ones that make the daily write: `section` (主榜 / 补位 / 仍在爆 / 小而美 / 趋势 / 同类还在火 / 不收（查过）), `rank`, `chips`, `genre`, `pattern`, a one-sentence `title` of what happens, `brand` when the video is for a brand (the page groups found videos by brand), the numbers, and the read in sections — `hook`, `whyHeat` + `whyCraft`, `visual` (+ `framesChecked`), `commentsRead`, `diff` — then `borrow` and `direction`. Field details: `get_topview_ad_upload_spec`.
- Per issue and market, `radar-brief` rows: 要点, 热点, 新形式, YT 主题 (with `evidence`), YT 说明, 竞品动态 per region, 竞品段落 per competitor. The page computes every count itself.
- `competitor-ads`: one row per series (same competitor + series), every version in `versions`, each version counted by its own first-shown date. Meta: official pages and creator-partnership ads only. The script compares with its previous scan and writes `change` (新开投 / 新系列 / 加量 with `deltaN`; empty when nothing changed), `impersonation` for ads imitating our product, and `badge` 今日未扫到 for series missing from today's scan.
- Rising trends (tab `refs`, page `kb-market`, card `trend-hot`) has no script. Your own scheduled task runs library skill `catch-trends-early` per platform (by default TikTok, Instagram Reels and YouTube Shorts in the markets from the delivery settings), writes rows with the fields and `key` in [research records](references/research-records.md), and on each run updates `stage` and `growth` of existing rows; never delete rows. Radar daily stays the user's category and Competitor tracking their competitors. Upcoming dates go in `trend-calendar`.

## Where to look

- The tool order, which lookup to call, how to browse and how to fetch a video are in library skill `choose-data-tools`. Follow it for the trial issue and every run you do yourself.
- Read Knowledge base › Research method › High-yield sources first. If it is empty, use these defaults and write them there: the Topview TikTok ad library (`list_topview_ad_library_ads`), Meta ads (`social_meta_ads_by_page`, page IDs from `social_meta_ads_find_page`) and Google ads (`social_google_ads_by_advertiser`, advertiser IDs from `social_google_ads_advertisers`). Like `list_topview_ad_library_ads`, these are MCP tools: the trial and your own scheduled task read them, the script does not.
- Never ask a beginner which sources or ad libraries to use. On first setup, ask in chat only which accounts (YouTube channel, TikTok or Instagram links) and competitor websites to watch, your suggestion from the knowledge base first; skip what the project already has. Sources the user names (X accounts, YouTube channels, any site) go into the table; sources they drop come out.
- Write startedAt, lastShown and versions when the source shows them.
- Watched accounts: the collector finds their new posts (YouTube through the channel's public RSS, `https://www.youtube.com/feeds/videos.xml?channel_id=<ID>`, against the IDs seen last time) and fetches existing YouTube captions with `youtube-transcript-api` on the user's machine; transcribing audio needs a yes. New posts go to `ref-peer-videos`, and the issue's 要点 says which took off, what they said and how they opened.
- Competitor websites: once a week the collector reads each site's public sitemap.xml or sitemap index, never the whole site, and diffs it against the last snapshot; the first run is the baseline, and a URL counts as removed only after two runs without it. When a sitemap redirects to another region or domain, say so in the report and ask there for the right sitemap URL or domain; never switch region to force it. New pages and their title keywords go to the issue's 竞品动态 and a competitor sites page ([research records](references/research-records.md)).
- Scheduled runs: TikTok through the MCP tool in your own scheduled task; Meta through the official Ad Library API only for EU markets after the user confirms their identity (it returns commercial ads only when they reached the EU); Google through a low-frequency script reading the Transparency Center. Other Meta ads are read when the user asks.
- End your trial-issue reply with one yes/no question: should you write a script that collects the Meta and Google ad-library pages every day? Before it, one line on the upside (every market, runs by itself) and one on the risk (Meta's terms forbid automated collection without permission, so the account or IP may be blocked; page changes break it). Ask even when you collected nothing there. Write it only if the user says yes; record the choice in the iteration log.

## Schedules

- Run one trial issue and show it before scheduling. In that reply, link the Meta and Google searches you could not open and end with the collection-script question from Where to look. Use the frequency and time in the user's message; otherwise the page defaults: radar daily every day 08:00, competitor tracking every day 09:00, rising trends every day 08:30.
- Twice a day means two runs 12 hours apart; where the scheduler has no 12-hour interval, create two daily entries.
- Register each page with `register_topview_ad_routine`: `target` tab `overview` with pageId `ref-trending`, `kb-competitors` or `kb-market`; frequency, time, weekday, timezone; `runsOn` `this-computer` (their computer must stay on), `cloud` or `mixed`. After each run of a part you run yourself, register again with `lastRun`.
- Change: change the OS schedule and your own scheduled task, then register again under the same name. Stop: stop both, then register with frequency `off`. Run now: run once and leave the schedule as it is.

## Hard rules

- Our product is the hero: every `direction` lands on the user's product.
- Retell plots accurately, from the video or its transcript; label what you did not watch "from transcript and data, not watched". Check each link matches its description and cover.
- Separate borrowed heat (`whyHeat`: IP, news, big-account repost, series fans) from repeatable traits (`whyCraft`).
- X: `views` is video plays; post impressions go in `impressions`.
- 10万+ views with comments/views under 0.01%: chip 疑似投流 and rank it lower.
- Prefer clips of 60 s or less; drop clips over about 90 s before ranking (they can go to 趋势 as technique-only).
- Heat is the threshold; rank by what we can borrow: a novel or clear technique, doable with our product, fits our audience, model or offer news, upcoming dates.
- One card per pattern family on the main board within 7 days; the rest go to 同类还在火.
- At most one animal piece; at least two main-board items outside entertainment (`fun` marks entertainment pieces).
- Secondary-market daily (such as Korea): aim for 5, at least 4; label fillers 补位; at most 4 drama pieces.
- Real-person celebrity and IP parodies are watch-only (趋势), never on the main board.
- New competitor ads only when first shown within 7 days.
- Never invent numbers, quotes or facts; leave them empty.
- The hard rules on Knowledge base › Research method belong to the user and cannot be changed by you. Record your own adjustments in the iteration log there.
