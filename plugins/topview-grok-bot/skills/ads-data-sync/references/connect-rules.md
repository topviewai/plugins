# Connect rules

Publishing and data sync use the same platform account, so the user authorizes each platform once and both Skills reuse it. These rules hold for every platform; the platform files (`connect-youtube.md`, `connect-meta.md`, `connect-tiktok.md`, `connect-google-ads.md`, `connect-applovin.md`, `connect-zernio.md`) add the steps, limits and errors. When the Topview tools are missing, follow `topview-access.md`.

## Route order

Free before paid, and the most stable free route first:

1. A free MCP server: the platform's official one, or a free open-source one. When it is not installed, say what it is and why, and install it only after a yes.
2. The platform's official API, with a script on the user's machine.
3. The browser, for organic posts only and after the risk notice in the publish Skill.
4. A paid MCP or service: one the user already uses, or Zernio, the only one you suggest, and only for organic posts and the user's own organic metrics (see `connect-zernio.md` for what to tell the user first).
5. A manual package the user posts, or a report the user exports.

| Platform | Default | Fallback | Limits |
|-|-|-|-|
| YouTube | Official API | Zernio. An expired token means re-authorizing first, not switching | Daily upload quota |
| Instagram, Facebook Page | Official API | Zernio, when developer registration is blocked, app review fails or the user will not set up an app | Instagram: professional account, about 100 posts a day, no drafts |
| TikTok organic | Zernio | Manual. A user's own unaudited app can only post private videos | |
| X | Official API | Zernio | Paid per use |
| LinkedIn | Official API | Zernio | Company pages need LinkedIn's approval |
| Pinterest | Official API (v5) | Zernio | Standard access needs Pinterest's review |
| Meta ads | Official MCP | Marketing API | Upload the video with the Marketing API if the MCP cannot |
| TikTok ads | Official MCP | Business API | |
| Google and YouTube ads | Google Ads API | Manual. Google's open-source MCP cannot create ads | Upload the video to YouTube first, unlisted |
| AppLovin | Official MCP, data only | No publishing in this version | Whitelist only |
| Douyin, Xiaohongshu, WeChat Channels | Manual package | Open-source login scripts (social-auto-upload, xiaohongshu-mcp), after the risk notice in the publish Skill | No official publish API for ordinary companies |

Platform facts drift: check the platform's current docs before relying on a limit.

## Scripts and tools

The plugin ships no publish or sync script: you write it on the user's machine, save it and reuse it.

- Use an existing tool where it fits the route above: for YouTube uploads, porjo/youtubeuploader, an Apache-2.0 command-line tool on the official Data API with the user's own OAuth client; for Meta ads, Meta's free official Ads MCP server, whose rules can limit you, for example to creating paused objects only. Name and explain a third-party tool first, install it only after a yes, and pin its version.
- Scripts, and credentials you create, live in a durable folder the user approves and you can write to: `~/.config/ads-studio/<platform>/` when the host lets you write there, otherwise a folder the user picks and opens as your workspace or project, so later chats reach it without full access. Never a temp folder or a per-chat or per-task folder the host creates: it gets cleaned up and the daily job breaks.
- When a write is blocked, say what was blocked and let the user choose between allowing it this once and using such a project folder; do not switch to a temp or per-chat folder on your own. Installing a scheduled job (LaunchAgents, crontab, Task Scheduler) also writes outside the workspace: say where, get a yes first, and point the job at the durable folder.
- Before writing a script, look for a saved one and reuse it if it still works. Checking or reusing a setup also covers where it lives and what it hard-codes: a script outside the durable folder moves there with its job repointed, and hard-coded credential locations, account or channel and project ID become parameters or config. Tell the user what you will change before changing it.
- A tool or script follows the same rules as a call you make yourself: YouTube visibility set explicitly (private, or what the user approved), Meta ads created paused, the 发布中 row written before any upload, and no credential values in the script.

## Language

- Reply in the user's language for the whole conversation, whatever language the platform pages, tools or files use.
- Free text you write into records, such as `note` in Channels, the Publish log or a sync row, is in the user's language. Select values stay exactly as listed, and quoted text (a title, a caption, a platform's error message) stays as written.

## Credentials

- Credentials stay on the user's machine: the system keychain, or files in the durable folder (Scripts and tools) with the folder readable only by the user (700) and files 600. Never in a script, a git repository, a log, a URL you print, Ads Studio or the chat.
- When that folder has nothing, ask whether the user already has credentials for this platform and where they are; ask for anything a new setup needs only after they say no. Look only in the place they name: never search their home folder, Downloads, other tools' config folders or the keychain for credentials. Read the ones they point to where they are and verify the account (for YouTube, show the channel name).
- Never move, copy or print credentials, and never write their values into a project file or record. That folder is only for credentials you create.
- When a platform page asks the user to log in or pass a check (an SMS code, a device check, a captcha), tell them exactly what to do there and wait; offer another route only after they clearly decline.
- Never ask the user to paste a password, client secret, API key, token or one-time code into the chat. The user types passwords only on the platform's own page; secrets go into a file or a hidden terminal prompt.
- On pages that show a secret, use screenshots and clicks, not page-text dumps. If a secret reaches you anyway, never repeat it and offer to rotate it.
- Request the fewest permissions the goal needs: read-only for data, upload-only for posting. Say what each extra permission allows before adding it.
- Record each connected account in Channels (tab `publish`, page `pb-channels`, card `pb-channels-table`, `matchBy` `key` = `platform|kind|account`) with `platform`, `kind` (`广告` / `自然流`), `account`, `route` (`官方 MCP` / `官方接口` / `Zernio` / `开源脚本` / `手动`), `status` (`已连接` / `已过期` / `未连接`), `note` when needed and `updated` (today as yyyy-mm-dd); never put a token there.
- In every row you write (Channels, the Publish log), leave an unknown field out; to clear a value an earlier write left, send null. Never write an empty string. Take any date or time from the machine's clock, never from memory. For Meta, TikTok, Google and YouTube also `report_topview_ad_connection`, only after the user authorized it.

## Consent and money

- Before any public or scheduled post, show the platform, account, title and caption, file, visibility and time, and wait for a yes: end your turn; a question tool that returns before the user answers is not a yes. A new connection posts private or as a draft first where the platform allows.
- Never enter payment details, accept terms of service or legal declarations, or submit app reviews for the user without their explicit OK in chat for that item.
- Say what a route costs before using it. Topview charges nothing for publishing or sync; third-party fees (Zernio beyond its free accounts) are paid by the user directly.
- Never change existing ads, budgets, bids or statuses.

## Launch presets

- The user's launch presets live in Goals and guardrails (tab `product`, page `kb-guardrails`, card `kb-launch-presets`, `matchBy` `platform`), one row per platform; when the page has no such card, add it as a table card with `upsert_topview_ad_card`. Columns: `platform`, `account`, `regions`, `language`, `dailyBudget`, `bidStrategy`, `placements`, `campaignName`, `adSetName`, `adName`, `utm`, `conversion`, `audience`. A preset value counts as the user's own words; it never replaces the yes on the listed plan.
- Default templates, offered when the user has no naming rule of their own: campaign `{platform}_{goal}_{audience}_{regionISO}_{lang}_{yyyymmdd}`, ad set `{targeting}_{placement}`, ad `{creativeCode}_{variant}`, lowercase with underscores. UTM: `utm_source={platform}&utm_medium={paid_social or cpc}&utm_campaign={campaign name}&utm_content={creativeCode}`, values matching the names. Organic posts with a link: `utm_source={platform}&utm_medium=organic_social&utm_campaign={post name}&utm_content={creativeCode}`, unless the preset gives another.
- Names follow the preset and every ad name carries the creative code. UTM goes where the platform file says; for ads, with no `utm` in the preset, add none of your own.

## Expired or revoked access

- When a token expires or is revoked, tell the user and re-authorize the same route. Say so whenever a platform is skipped, and never switch to another route on your own: a fallback is the user's choice after you explain it.
- Mark the Channels row `已过期` until it works again.

## Verification status

Platform files say which parts were tested. "Unverified" means written from the platform's documents and not yet run end to end: follow it, check the current docs when something differs, and tell the user plainly when a step fails.

| Platform file | Status |
|-|-|
| `connect-youtube.md` | Tested 2026-12: authorization, refresh, private upload; analytics calls accepted |
| `connect-meta.md` | Organic: blocked at developer registration in testing, no post made. Ads MCP: checked against docs only |
| `connect-tiktok.md` | Ads MCP: checked against docs only. Organic: through Zernio |
| `connect-google-ads.md` | Written from official docs; not connected |
| `connect-applovin.md` | Written from official docs; no whitelisted account to test |
| `connect-zernio.md` | Only connecting a YouTube account tested; publishing and metrics not |
