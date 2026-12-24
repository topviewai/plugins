---
name: find-winning-products
description: Find products worth selling when no marketplace is chosen, or compare TikTok Shop, Amazon and Shopee. Use for "what should I sell", "where should I sell this", trending products, dropshipping ideas and niche checks. Not for one named marketplace (use tiktok-shop-research, amazon-research or shopee-research).
---

# Find winning products

**Report in chat.** In an Ads Studio project also write the result to its page before you close, and link it (`$operate-topview-ad-studio`). Compare only the requested markets. Use `td_item_v2_search` for TikTok Shop, `asin_list` for Amazon and `queryshopeeitemdata` for Shopee. Follow [research data](references/research-data.md) for lookups and costs. Use [interactive cards](references/interactive-cards.md) only for a subsequent creation request.

Deliver a short, evidence-based decision: which product, on which marketplace, what could go wrong, and the first ad to make. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "find-winning-products"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- One marketplace named: `$tiktok-shop-research`, `$amazon-research` or `$shopee-research`
- Videos to learn from: `$find-viral-videos`
- Finding people to promote a product: `$find-influencers`
- The product is settled and the user wants the ad: `$product-video-ads`, `$ugc-video-ads` or `$ad-hook-variants`

## Steps

1. **Set the scope**: country, category or product, where the user can sell, and the decision to be made. Ask only for what is missing and matters.
2. **Choose one marketplace to start**, and say why:

   | Situation | Start with |
   |-|-|
   | Sells through short video or creators, or wants quick trends | [TikTok Shop](references/tiktok-shop-lookups.md) |
   | Buyers search for it, or the user needs reviews and keywords | [Amazon](references/amazon-lookups.md) |
   | Southeast Asia, Taiwan or Brazil | [Shopee](references/shopee-lookups.md) |
   | Own store, such as Shopify | TikTok Shop for demand on video, then Amazon for reviews and price |

3. **Use the Topview lookups directly**; they need no separate approval, and their cost is reported with the results: [research data](references/research-data.md). [Cost and approval](references/cost-and-approval.md) applies to anything generated later.
4. **Search broadly once, then look closely** at three to five candidates with [scorecard and ad brief](references/scorecard-and-ad-brief.md).
5. **Check the leader on a second marketplace** only when it would change the decision. Compare direction, price and competition, not raw sales totals.
6. **Recommend one** and a runner-up, with the reason, the main risk and the cheapest way to test. If the evidence is weak, say that none is proven.
7. **Connect it to production.** Write the ad brief from the evidence, then offer to make the ad. On a yes, pass the brief to the matching ad skill so the user does not repeat anything.
8. **Report what the lookups cost** with the results: the actual charge, as [research data](references/research-data.md) describes.

## Answer layout

1. The recommendation in two sentences.
2. Comparison table with source, market, period and date.
3. What the data shows, what it suggests, what is unknown.
4. The ad brief.

## Do not

- Pick products from web pages when the Topview lookups are available.
- Call a product "winning" from one number or one day.
- Give profit without the user's cost, fees, shipping and ad figures.
- Claim to know the first three seconds of a video when the data returned only statistics. Describe only what was returned or watched.
