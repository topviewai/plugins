---
name: find-viral-videos
description: Find TikTok Shop videos and ads that sell and explain what to learn from them. Use for "show me winning ads for my niche", "what are competitors running", ad spy, trending hashtags and hooks. Not for copying a chosen video (use remake-video), sales data (use tiktok-shop-research) or creators (use find-influencers).
---

# Find viral videos

**Report in chat.** For TikTok Shop videos use `td_item_video_v2_search` with `searchText` for keywords. Link to the original TikTok posts. Skip playback lookups for a list. Follow [research data](references/research-data.md) for lookups and costs. For a separate original creation request, follow [interactive cards](references/interactive-cards.md).

Deliver a few videos worth learning from, what they have in common, and a first version to make for the user's product. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "find-viral-videos"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- The user already has the video and wants their own version: `$remake-video`
- Which product to sell: `$tiktok-shop-research`
- Contacting the people in the videos: `$find-influencers`
- Numbers from the user's own ads: `$scale-winning-ads`

## Steps

1. **Set the scope**: product or category, country, period, and what "works" means: views, sales or return on ads. Default to sales in the last 30 days. For a business people visit or book, such as a restaurant, a salon or a cleaning service, default to views in the last 90 days and search with `itemVideoFlag: 0`; without it the search returns only videos that sell a product. For competitors, take the names the user gives, or propose three to five and let the user correct the list.
2. **Say what is covered.** This data holds TikTok videos: those linked to shop products with estimated sales, others with views only. It gives captions, links and numbers, not scripts or scenes, and no visits or bookings. Ads on Facebook, Instagram, Google or YouTube are not in it. If this app can browse the web, look the brand up in the public ad libraries of Meta, Google and TikTok and note the date; check the advertiser's name and website first and drop unrelated companies with the same name. Otherwise ask for links or screen recordings. A video ad in one of those libraries cannot be fetched from here: name the ad and ask the user to save it, or to record the screen from start to end with the sound on.
3. **Use the Topview lookups directly**; they need no separate approval, and their cost is reported with the results: [research data](references/research-data.md). [Cost and approval](references/cost-and-approval.md) applies to anything generated later.
4. **Search once for the requested count**, using the video and hashtag tables in [TikTok Shop lookups](references/tiktok-shop-lookups.md). Filter by category, and drop videos whose product does not fit. Prefer several creators and products over one hit. For a named competitor, find its shop first, then its videos, with the shop table. Only for deeper analysis, check trend and viewers for the best three.
5. **For analysis, explain the numbers, then the content**, with [video breakdown](references/video-breakdown.md). Give the links. Best-selling and profitable are two different things: name the one that sold the most and the one with the best return on ads, and when an ad earns back less than it cost, a return below 1, say so. Recommend one of the two for the user's goal. Where this conversation can download files, get the best one to three TikTok videos yourself and look at them before you say how they are filmed; do not ask the user to save them. For a TikTok video, take the number at the end of the link as `videoId` and call the TikTok data lookup `td_item_video_download_no_watermark`. Try its `downloadUrls` in order, keep the first video that downloads, and repeat the call once if none does. If no video can be opened, say that the videos were not watched, and ask the user for the one they like best as a file. For competitors add the competitor summary from the same reference.
6. **Offer the next step**: `$ad-angles` to turn the findings into directions, `$ugc-video-ads` or `$product-video-ads` for a new script built on the pattern, `$ad-hook-variants` to test openings, or `$remake-video` for their own version of one of these videos. When the user already asked for their own version, do not stop at a list: show up to three candidates with a line each, say which one you take and why, and go on with it in `$remake-video` in the same reply. Pass on the video file. The user can still choose another one when they see the plan, before anything is paid.
7. **Report what the lookups cost** with the results: the actual charge, as [research data](references/research-data.md) describes.

## When the user continues

The next message often belongs to another skill. Open that skill before answering, even if a few lines seem enough, and give everything its first reply asks for.

| The user then wants | Open |
|-|-|
| Their own version of one of these videos | `$remake-video`, with the video file you have |
| A still image ad like one they saw | `$product-photos`, with that picture |
| An ad led by the product | `$product-video-ads` |
| An ad with a presenter | `$ugc-video-ads` |
| Several ideas first | `$ad-angles` |

Name the finding that shaped the opening and the one that shaped the proof.

## Do not

- Describe a video's opening, words or pictures from its caption or numbers. Say which videos were actually watched.
- Call a video a winning ad because its ad spend is high.
- Claim a video caused the sales. It was linked to them.
- Reuse someone's footage, face, voice or music. Learn the structure and make new material.
