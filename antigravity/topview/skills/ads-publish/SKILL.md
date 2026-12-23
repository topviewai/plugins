---
name: ads-publish
description: Publish Ads Studio finals as ads (Meta, TikTok, Google/YouTube) or organic posts from the user's machine - free MCP, official API, browser or Zernio as disclosed fallbacks, then by hand - with saved launch presets. Set up channels, retry a failed publish or log one posted by hand. For syncing results use ads-data-sync.
---

# Ads publish

When calling any Topview tool during this skill, include `topviewSkill: "ads-publish"` at the top level of the tool arguments for usage statistics.

Answers one question: how does this final get out. Delivers the post or paused ad, and its row in the Publish log.

**Read before acting:** [connect rules](references/connect-rules.md) and the platform's connect file before connecting or uploading. They hold the rules; the steps below only point to them. Read one file per command; if a read fails, list the `references/` folder next to this file and read it again, because a missing file is never a reason to skip its rules.

**Confirmation gate, before anything goes out.** List the plan (step 3) and wait for the user's yes to that list. Nothing is uploaded or posted before that yes, a private or draft upload included, and nothing is published before its 发布中 row exists in the Publish log (step 4). Credentials or scripts already on the user's machine change neither rule. Checking connections and connecting are not going out: steps 1 and 2 run for a plan-only request too. Asking ends your turn: a question tool that returns before the user answers is not a yes.

## When to use

A final confirmed in Ads Studio goes out as an ad or an organic post; a publishing channel needs connecting; a publish failed and needs a retry; something posted by hand needs logging. Reading results back is `$ads-data-sync`. Google or Meta ad copy without a video version is written here too: from the knowledge base, filled to the type's limits in [ad copy limits](references/ad-copy-limits.md).

## Ask first

- A ref code from the Publish tab: `resolve_topview_ad_ref` returns `task.tool` `publish`. `task.params` names the finals by code with the suggested ad name and the job keys, the destinations (广告 = an ad on that ad platform, 自然流 = an organic post), the launch state and `retry`; the refs carry each final's media. Publish that copy, never a Canvas cut. A language version (its own `language`, `market`) goes to its own market.
- Read the launch presets first ([connect rules](references/connect-rules.md)); ask only what they and the code leave open.
- Without a code, ask which finals, where and on which accounts. Ad copy comes only from the knowledge base; ask when it is missing, and fill it to the ad type's limits in [ad copy limits](references/ad-copy-limits.md).

## Steps

1. **Pick the route per platform** in this order: a free MCP (the platform's official one or a free open-source one) → its official API, with a script on the user's machine → the browser, for organic posts after the risk notice below → Zernio or another paid service → a manual package (the final plus title and caption) the user posts. The per-platform defaults and limits, and which existing tools to prefer and where to save a script, are in [connect rules](references/connect-rules.md); Douyin, Xiaohongshu and WeChat Channels start at the manual package.
2. **Check each destination's connection, then connect if needed**, also when the user asked only for a plan: its Channels row and the credentials in the durable folder (connect rules) show the state. A connection uploads and spends nothing but still needs the user's yes. Connect once per platform account, with that platform's file: [YouTube](references/connect-youtube.md), [Meta](references/connect-meta.md), [TikTok](references/connect-tiktok.md), [Google Ads](references/connect-google-ads.md), [Zernio](references/connect-zernio.md). Credentials stay on the user's machine. If credentials or scripts are already there, or the user points to their own, reuse them, but still do every following step. Record or refresh the account's Channels row (`pb-channels-table`, `key` = `platform|kind|account`, `route`, `status` 已连接) as in connect rules every time, even when the connection already existed.
3. **List the plan and wait for the user's OK**, filled from the presets and marking only what differs from them or they lack: a connection part with one row for every destination and account the user named, none left out: platform, the route picked by the step-1 order, its state (connected as which account, or not connected) and, when not connected, what connecting takes from its connect file; per final and destination the account, placement (campaign > ad set, or page / channel), for Google the campaign type, name, UTM, copy, files, visibility, time, the AI-generated content disclosure, every other setting the upload or ad sends with its value (for YouTube, made for kids, default No, which the user confirms), whether it spends money and, for ads, the launch state. Nothing outside this list is set, not even a default. When you also write the list as a file, or the user asks for a launch plan or sheet, keep the same content on a page of the project's Publish tab (`write_topview_ad_page`, tab `publish`), so their team sees it. Stop here until the user says yes to this list; a yes given before the list was shown does not count. With no preset for a platform, ask in the same message whether to save these settings as its preset, and save them only after a yes. End the message with one question: whether to connect now each destination that is not connected, named one by one; connecting needs that yes and sends nothing out.
4. **Write the record before any upload call**, following the language and row rules in [connect rules](references/connect-rules.md): a row in the Publish log (tab `publish`, page `pb-records`, card `pb-records-table`, `matchBy` `job`) with `status` 发布中 and the `job` key from the task (else `task.params.jobRule`; add `/<account>` when one final goes to two accounts on one platform). Without a ref code, build the key the same way: `<batch>-<code>-<destination id>`, where the batch is 6 capital letters and digits made once per request, the code is the final's creative code (for a local file with no creative code, ask the user for one; if they have none, derive one from the file name and write the same value in the row's `code`) and the destination id is the platform's id (`youtube`, `meta-ads`, `tiktok-ads`), for example `K7X2QF-AB-014-A-youtube`. The `manual-` prefix is only for something the user posted by hand.
5. **Publish**, only once the 发布中 row is written. Ads: created paused unless the handoff says `launch: live` or the user says to go live, with the creative code in the ad name. Organic: title and caption drafted from the knowledge base and approved; the creative code in the post's metadata where the platform allows; the platform's own scheduling for a set time; private or draft first on a new connection where the platform allows. Turn on the platform's AI-generated content disclosure where it exists (YouTube's altered or synthetic content setting, TikTok's AI-generated content label, Meta's AI info). If the platform has one and the plan or the existing script leaves it off, ask before publishing; never publish with it unset unless the user has agreed. After the upload, read the setting back from the platform (for YouTube, `videos.list` `part=status`). If the read-back does not show it on (empty or false), write "AI disclosure unconfirmed" in the row's `note` and ask the user to check it in the platform's own app (YouTube Studio) with the video link. Never report it as on until a read-back or the user confirms it.
6. **Update the same row**: `status` (审核中 / 已暂停 / 已上线 / 被拒 / 已发布 / 失败), `adId` (the platform's ad creative ID or post ID), `link`, `method` (官方 MCP / 官方接口 / Zernio / 开源脚本 / 手动) and `note` with the reason for a failure or rejection. 已发布 means public: a private, unlisted or draft upload is 已暂停, with its visibility in `note` (for example "private upload"), until the user makes it public. Then, only for a public post or an ad, set the content row's `stage` to 已发布.

## Zernio, the one commercial exception

Never recommend commercial, open-core or freemium tools, with one exception: Zernio, as a fallback for organic posts only, when the official route is blocked (developer registration refused, app review failed), the user will not set up a developer app, or for organic TikTok, where a user's own app can only post privately. Before switching, tell the user what [Zernio](references/connect-zernio.md) says to disclose: a third party; it holds the platform authorizations; 2 accounts free, then roughly 6 US dollars per account per month, which the user signs up for and pays directly; drafts first; organic posts and the user's own metrics only, not ads and not research. Switch only after a yes. An expired official token is re-authorized, not replaced by Zernio. If the user already uses another tool, that is their choice.

## Open-source browser routes

Before you set up social-auto-upload, xiaohongshu-mcp or any cookie or Playwright login script, and before you drive a browser yourself to post, tell the user plainly, in their language: it is not the platform's official interface; it logs in as them and operates the website; it may break the platform's terms; the account can be limited or banned; it breaks when the site changes. Suggest a secondary account or posting by hand. In the same message, ask whether the browser is signed in to that platform and with which account. Before using the page, do the signed-in account check (first page without a search; if signed in, name the account and ask before using it). Go ahead only after an explicit yes, and record `method` 开源脚本. Never for ad accounts.

## Retry and manual posts

- Retry (`task.params.retry`): in this turn, read the row again and query the platform (what the conversation remembers is not a check) to see whether the post or ad already exists before publishing again. With a platform ID, look it up by ID. Without one (a failure, or a 发布中 row never closed), look on the platform for the post that matches this row's title or name and file, not another job's, for example with the platform's own search of the account's uploads. If it exists, write only its ID and link to the row; never post twice. If you cannot tell, ask the user before posting again. Otherwise fix the cause, keep the job keys and update those rows.
- Something the user posted by hand: one row with `method` 手动 and a `job` starting with `manual-`.

## Where it writes

The Publish log (`pb-records-table`), Channels (`pb-channels-table`), the content row's `stage` and, after a yes, the launch presets (`kb-launch-presets`). For Meta, TikTok, Google and YouTube also `report_topview_ad_connection` with `uses` `publish`.

## Never

- Upload or post anything, private included, before the user says yes to the listed plan.
- Publish before the 发布中 record exists.
- Write before the user's OK on the listed plan.
- Start new ads live unless told. Change existing ads, budgets, bids or statuses, or create a campaign or ad set with a budget or bid that neither the user nor the preset stated.
- Let credentials leave the user's machine.
- Mark a creative `approved` or `published` in Ads Studio.
- Report a publish as done without the platform's ID or link, or leave a failure without its reason.
- Drive a browser for repeated daily work: publishing happens per request, and anything repeated is a script the OS scheduler runs.

## Next

Bring the results back every day with `$ads-data-sync`, using the `adId` in each record.
