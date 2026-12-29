---
name: amazon-research
description: Research Amazon markets, products, keywords and reviews with data. Use for "is this niche worth entering", ASIN and competitor analysis, keywords, traffic, review complaints, sales trends and trademarks. Not for listing images or video (use product-listing-kit) or picking a marketplace (use find-winning-products).
---

# Amazon research

**Report in chat.** In an Ads Studio project also write the result to its page before you close, and link it (`$operate-topview-ad-studio`). Use `asin_list` for Amazon product lists and `category_search` for category resolution when listed. Keep review, keyword and ASIN detail lookups separate. Follow [research data](references/research-data.md) for lookups and costs. Use [interactive cards](references/interactive-cards.md) only for a subsequent creation request.

Deliver a decision with its evidence: enter or not, which product, which keywords, or what to fix in the listing. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "amazon-research"` at the top level of the tool arguments for usage statistics.

## Send elsewhere

- Making listing images or video: `$product-listing-kit`
- No platform named, or several compared: `$find-winning-products`

## Steps

1. **Set the scope**: marketplace, a keyword, category or ASIN, and the decision to be made. Ask only for what is missing and matters.
2. **Use the Topview lookups directly**; they need no separate approval, and their cost is reported with the results: [research data](references/research-data.md). [Cost and approval](references/cost-and-approval.md) applies to anything generated later.
3. **Follow the route for the question**, choosing lookups from [Amazon lookups](references/amazon-lookups.md). Stop when the question is answered; a full market report is many calls.
4. **Answer** in the layout below.
5. **Offer the next step**: listing media with `$product-listing-kit`, or an ad with `$product-video-ads` using the brief in [scorecard and ad brief](references/scorecard-and-ad-brief.md).
6. **Report what the lookups cost** with the results: the actual charge, as [research data](references/research-data.md) describes.

## Routes

| The user wants | Look at, in order | Deliver |
|-|-|-|
| To judge a niche | Market overview, concentration, price bands, review barrier, share of new listings | Enter, avoid or narrow down, with the barrier in numbers |
| A product to sell | Product search, then details and sales history for three to five | Scorecard, one pick, main risk |
| To study a competitor | ASIN details, sales history, traffic keywords, traffic source, reviews | Where its sales come from, and its weak points |
| Keywords | Keyword value, long-tail terms, competitor terms, seasonality | Groups: main terms, long-tail, seasonal, terms the listing lacks |
| A better listing | Reviews, missing terms, A+ share in the category | Title and bullet changes, questions each image must answer |
| To fix bad reviews | Reviews of the product and two competitors | Complaints by frequency and severity; fix the product, the page or the support reply |
| To check a name | Trademark search, then details of close matches | Possible conflicts, and when to ask a lawyer |
| To keep watch on a market or product | Sales rank, price, reviews and new competitors over the period | What to check, the level that calls for action, and the response for each |

## Answer layout

1. The decision in two sentences.
2. Table with marketplace, period and date.
3. What the data shows, what it suggests, what is unknown.
4. Next step.

## Do not

- Invent review quotes, or present a few reviews as all buyers. Say how many were read.
- Give profit, stock or ad results without the user's own reports.
- Present a forecast as a fact, or a trademark search as legal clearance.
