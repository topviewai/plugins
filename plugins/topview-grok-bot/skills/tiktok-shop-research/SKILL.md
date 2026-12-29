---
name: tiktok-shop-research
description: Research TikTok Shop with sales data. Use for "what is selling on TikTok Shop", trending products, category growth, competitor shops, live rooms, commission and how a product sells. Not for videos to copy (use find-viral-videos), creators (use find-influencers) or picking a marketplace (use find-winning-products).
---

# TikTok Shop research

**Report in chat.** In an Ads Studio project also write the result to its page before you close, and link it (`$operate-topview-ad-studio`). Use `td_item_v2_search` for products and `td_item_video_v2_search` for shoppable videos. Keep shop, live room and category analysis on their own lookup routes. Follow [research data](references/research-data.md) for lookups and costs. Use [interactive cards](references/interactive-cards.md) only for a subsequent creation request.

Deliver an answer the seller can act on: what to sell, which shop to learn from, or which way of selling to try first. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "tiktok-shop-research"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- Videos, hooks or ads to learn from: `$find-viral-videos`
- People to promote the product: `$find-influencers`
- No platform named, or several compared: `$find-winning-products`

## Steps

1. **Set the scope**: country, category or product, period, and the decision to be made. Default to the last 30 days. Ask only for what is missing and matters.
2. **Use the Topview lookups directly**; they need no separate approval, and their cost is reported with the results: [research data](references/research-data.md). [Cost and approval](references/cost-and-approval.md) applies to anything generated later.
3. **Follow the route for the question**, choosing lookups from [TikTok Shop lookups](references/tiktok-shop-lookups.md).
4. **Answer, then connect it to production** with the ad brief in [scorecard and ad brief](references/scorecard-and-ad-brief.md). On a yes, pass it to `$ugc-video-ads`, `$product-video-ads` or `$ad-hook-variants`.
5. **Report what the lookups cost** with the results: the actual charge, as [research data](references/research-data.md) describes.

## Routes

| The user wants | Look at, in order | Deliver |
|-|-|-|
| A category to enter | Top categories, growth, then categories with spread-out sellers | One category and a runner-up, with size, growth and who holds it |
| A product to sell | Product search, trend for three to five, then how each one sells | Scorecard, one pick, main risk |
| To know if one product is worth it | Product details, trend, sales mode, creator dependence | Yes, no or test first, with the reason |
| To study a competitor shop | Shop totals, sales trend, top products, then videos, lives and creators | What drives its sales, and what can be copied |
| To plan live selling | Strong live rooms in the category, then their products and trend | Product line-up, price range and length of strong rooms |

How a product sells decides the next step. Mostly video: make ads. Mostly creators: find creators. Mostly live: a video alone may not repeat the result, so say that. Mostly neither: the sales come from somewhere this data does not name, often a known brand, so do not promise that ads will repeat them.

## Do not

- Call a product "winning" from one number or one day.
- Give profit without the user's cost, fees, shipping and ad figures.
- Promise that a commission rate is open to the user. It shows what was recorded for that product.
