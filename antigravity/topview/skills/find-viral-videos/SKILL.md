---
name: find-viral-videos
description: Find viral or winning videos and ads to learn from, or see what ads a competitor or named brand is running (TikTok, Instagram, X, Shorts, Pinterest, Meta and Google ad libraries). Not for copying a chosen video (use video-remake), sales data (use tiktok-shop-research) or creators (use find-influencers).
---

# Find viral videos

**Report in chat.** In an Ads Studio project also write the result to its page before you close, and link it (`$operate-topview-ad-studio`). For TikTok Shop videos use `td_item_video_v2_search` with `searchText` for keywords. Link to the original TikTok posts. Skip playback lookups for a list. Follow [research data](references/research-data.md) for lookups and costs. For a separate original creation request, follow [interactive cards](references/interactive-cards.md).

Answers one of two questions. **Which videos are worth learning from:** five to eight videos and ads with links and numbers, what they have in common, and a first version to make for the user's product. **What a brand or competitor is advertising:** its current ads by idea, what they promise and what they leave open; see "When the question is about a competitor". What the user asks for outranks the defaults in this skill.

**Read before acting:** for a competitor question, [competitor ads](references/competitor-ads.md), which is enough on its own. Otherwise library skill `choose-data-tools` (`search_skills` with that `skillName`, then `read_skill` with every section in `items`) before the first platform other than TikTok Shop, and [research data](references/research-data.md) before the first lookup. They hold the rules; the steps below only point to them. Read one file per command; if a read fails, list the `references/` folder next to this file and read it again, because a missing file is never a reason to skip its rules. When the library does not have a skill named here, go on as [research data](references/research-data.md) says under Social data.

**While browsing:** Asking ends your turn: a question tool that returns before the user answers is not an answer. Evidence comes only from Topview data and the platforms' own pages, such as the Meta Ad Library; web search and third-party sites only point where to look and never supply a row, date or number. Search the market the user named; never switch it. A signed-in account the page does not name is no reason to stop: say it is not shown and go on with public pages unless the user objects.

When the Topview tool accepts attribution, include `topviewSkill: "find-viral-videos"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- What is rising on a platform right now, any category: library skill `catch-trends-early`
- One video broken down shot by shot: `$breakdown-viral-ad`
- Checking every day, a competitor's ads included: `$creative-radar`
- When the user asks to remake a specific video, including one found here, pass the reference to `$video-remake`. It reads the published MCP Skill `video-remake` before proposing shots or choosing a tool. Analysis alone stays here.
- Which product to sell: `$tiktok-shop-research`
- Contacting the people in the videos: `$find-influencers`
- Numbers from the user's own ads: `$scale-winning-ads`

## When the question is about a competitor

"What ads is this brand running", "what are my competitors advertising": follow [competitor ads](references/competitor-ads.md) from choosing the brands to what to deliver, in place of the steps below, then offer the next step as in step 6. Look the brands up first and answer in the same reply; the user corrects the list afterwards.

## Steps

1. **Set the scope**: product or category, country, period, platforms, and what "works" means: views, sales or return on ads. Default to sales in the last 30 days, on every platform listed in step 3 except X, which is browsed only when the user names it. For a business people visit or book, such as a restaurant, a salon or a cleaning service, default to views in the last 90 days and search TikTok with `itemVideoFlag: 0`; without it the search returns only videos that sell a product.
2. **Topview data first.** The lookups cover TikTok videos: those linked to shop products with estimated sales, others with views only. They give captions, links and numbers, not scripts or scenes, and no visits or bookings. They need no separate approval, and their cost is reported with the results: [research data](references/research-data.md). [Cost and approval](references/cost-and-approval.md) applies to anything generated later. Use the video and hashtag tables in [TikTok Shop lookups](references/tiktok-shop-lookups.md), filter by category, drop videos whose product does not fit, and check trend and viewers for the best three. When the user asks for ads and not videos in general, add `adDaysBegin: 1`, which keeps videos that had ad days in the period.
3. **Then the other platforms** the user picked, in the tool order of library skill `choose-data-tools`: the `social_*` and `pinterest_*` lookups first, at a small cost reported the same way, the browser only for X when the user named it or when a missing fact would change the answer. Without a browser, give the search links and ask the user to paste back what they like. A request for style references (a look, not sales) goes to Pinterest stills and motion first.
4. **Dedupe and pick five to eight.** The same video reposted counts once. Prefer several creators and products over one hit, and mark which platform each comes from.
5. **Explain the numbers, then the content**, with [video breakdown](references/video-breakdown.md). Give the links. Best-selling and profitable are two different things: name the one that sold the most and the one with the best return on ads, and when an ad earns back less than it cost, a return below 1, say so. Recommend one of the two for the user's goal. A video you did not watch is described from its transcript, cover and numbers, labelled "from transcript and data, not watched".
6. **Offer the next step**: `$breakdown-viral-ad` for the one the user likes best, `$ad-angles` to turn the findings into directions, `$ugc-video-ads` or `$product-video-ads` for a new script built on the pattern, `$ad-hook-variants` to test openings, or `$video-remake` for their own version of one of these videos. When the user already asked for their own version, do not stop at a list: show up to three candidates with a line each, say which one you take and why, and go on with it in `$video-remake` in the same reply; that skill gets the file. The user can still choose another one when they see the plan, before anything is paid.
7. **Report what the lookups cost** with the results: the actual charge, as [research data](references/research-data.md) describes.

## Saving and files

This skill answers in the chat. To keep the picks in an Ads Studio project, or to fetch a video file from a link, hand over to `$operate-topview-ad-studio` (saving candidates) or `$breakdown-viral-ad` (fetching and watching one video).

## When the user continues

The next message often belongs to another skill. Open that skill before answering, even if a few lines seem enough, and give everything its first reply asks for.

| The user then wants | Open |
|-|-|
| Their own version of one of these videos | `$video-remake`, which gets the file itself |
| A still image ad like one they saw | `$product-photos`, with that picture |
| An ad led by the product | `$product-video-ads` |
| An ad with a presenter | `$ugc-video-ads` |
| Several ideas first | `$ad-angles` |

Name the finding that shaped the opening and the one that shaped the proof.

## Do not

- Describe a video's pictures or shots unless you watched it; a transcript gives words only.
- Call a video a winning ad because its ad spend is high.
- Claim a video caused the sales. It was linked to them.
- Reuse someone's footage, face, voice or music. Learn the structure and make new material.
