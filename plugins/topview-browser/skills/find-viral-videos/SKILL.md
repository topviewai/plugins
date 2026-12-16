---
name: find-viral-videos
description: Find TikTok Shop videos and ads that sell and explain what to learn from them. Use for "show me winning ads for my niche", "what are competitors running", ad spy, trending hashtags and hooks. Not for copying a chosen video (use remake-video), sales data (use tiktok-shop-research) or creators (use find-influencers).
---

# Find viral videos

Deliver a few videos worth learning from, what they have in common, and a first version to make for the user's product. What the user asks for outranks the defaults in this skill.

When calling any Topview tool during this skill, include `topviewSkill: "find-viral-videos"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- The user already has the video and wants their own version: `$remake-video`
- Which product to sell: `$tiktok-shop-research`
- Contacting the people in the videos: `$find-influencers`
- Numbers from the user's own ads: `$scale-winning-ads`

## Steps

1. **Set the scope**: product or category, country, period, and what "works" means: views, sales or return on ads. Default to sales in the last 30 days. For competitors, take the names the user gives, or propose three to five and let the user correct the list.
2. **Say what is covered.** This data holds TikTok videos linked to shop products. It gives captions, links and numbers, not scripts or scenes. Ads on Facebook, Instagram, Google or YouTube are not in it. If this app can browse the web, look the brand up in the public ad libraries of Meta, Google and TikTok and note the date; check the advertiser's name and website first and drop unrelated companies with the same name. Otherwise ask for links or screen recordings.
3. **Use the Topview lookups directly**; they need no separate approval, and their cost is reported with the results: [research data](references/research-data.md). [Cost and approval](references/cost-and-approval.md) applies to anything generated later.
4. **Search once, then pick five to eight**, using the video and hashtag tables in [TikTok Shop lookups](references/tiktok-shop-lookups.md). Filter by category, and drop videos whose product does not fit. Prefer several creators and products over one hit. For a named competitor, find its shop first, then its videos, with the shop table. Check trend and viewers for the best three.
5. **Explain the numbers, then the content**, with [video breakdown](references/video-breakdown.md). Give the links and ask the user to share the two or three they like best as files or notes, so the opening and script can be studied. For competitors add the competitor summary from the same reference.
6. **Offer the next step**: `$ad-angles` to turn the findings into directions, `$ugc-video-ads` or `$product-video-ads` for a new script built on the pattern, `$ad-hook-variants` to test openings, or `$remake-video` when the user has the reference file.
7. **Report what the lookups cost** with the results: the actual charge, as [research data](references/research-data.md) describes.

## When the user continues

The next message often belongs to another skill. Open that skill before answering, even if a few lines seem enough, and give everything its first reply asks for.

| The user then wants | Open |
|-|-|
| An ad led by the product | `$product-video-ads` |
| An ad with a presenter | `$ugc-video-ads` |
| Several ideas first | `$ad-angles` |

Name the finding that shaped the opening and the one that shaped the proof.

## Do not

- Describe a video's opening, words or pictures from its caption or numbers. Say which videos were actually watched.
- Call a video a winning ad because its ad spend is high.
- Claim a video caused the sales. It was linked to them.
- Reuse someone's footage, face, voice or music. Learn the structure and make new material.
