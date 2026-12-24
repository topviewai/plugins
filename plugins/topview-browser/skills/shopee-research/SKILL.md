---
name: shopee-research
description: Research Shopee in Southeast Asia, Taiwan and Brazil with data. Use for "what sells on Shopee Malaysia", best-selling products, category size and growth, competitor shops, brands, hot search words, price bands and comparing countries. Not for choosing a marketplace (use find-winning-products).
---

# Shopee research

**Report in chat.** In an Ads Studio project also write the result to its page before you close, and link it (`$operate-topview-ad-studio`). Use `queryshopeeitemdata` for Shopee product lists with the supplied site, category ID, level and date. Omit optional sort fields for default sales order. Report the actual data date returned. Follow [research data](references/research-data.md) for lookups and costs. Use [interactive cards](references/interactive-cards.md) only for a subsequent creation request.

Deliver a decision for a named Shopee site: which category, product, price, search words or country. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "shopee-research"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- TikTok Shop in the same country: `$tiktok-shop-research`
- No platform named, or several compared: `$find-winning-products`
- Making the images or video for a product page: `$product-listing-kit`

## Steps

1. **Set the scope**: site, category or product, date, and the decision to be made. "Southeast Asia" is several sites; ask which one matters most, or compare two or three.
2. **Use the Topview lookups directly**; they need no separate approval, and their cost is reported with the results: [research data](references/research-data.md). [Cost and approval](references/cost-and-approval.md) applies to anything generated later.
3. **Find the category ID and a date with data**, then follow the route, choosing lookups from [Shopee lookups](references/shopee-lookups.md).
4. **Answer** in the user's language. Give the site, currency, reporting period and observation date for each figure. Use **Topview Research Data** as the source label for Shopee metrics retrieved through Topview. Mark estimates and reporting delays.
5. **Offer the next step**: product page media with `$product-listing-kit`, or an ad with `$product-video-ads` or `$ugc-video-ads` in the buyers' language, using the brief in [scorecard and ad brief](references/scorecard-and-ad-brief.md).
6. **Report what the lookups cost** with the results: the actual charge, as [research data](references/research-data.md) describes.

## Routes

| The user wants | Look at, in order | Deliver |
|-|-|-|
| A category to enter | Category ranking, size, trend, price bands | One category and a runner-up, with the price range that sells |
| A product to sell | Product search or ranking, details and trend for three to five, search words | Scorecard, one pick, main risk |
| To study a shop | Shop details, trend, top products, price and category mix | What it depends on, and the gap it leaves |
| To study a brand | Brand details, trend, countries, shops and products | Where it is strong, and who sells it |
| Search words for a title or ads | Hot words, details, trend, products behind them | Words grouped by product fit and demand |
| To choose a country | The same category on two or three sites | Comparison with currencies kept separate, or converted at a stated rate and date |

## Do not

- Add different currencies together, or call one site's result "Southeast Asia".
- Claim what buyers complain about. Shopee reviews are not in this data; ask for an export or a product link.
- Give profit without the user's cost, fees and shipping.
