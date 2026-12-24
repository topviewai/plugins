# Competitor ads

How to see what named brands, or the leaders of a category, are advertising. This file is enough to run the lookups.

## Which brands

Use the brands the user named. With only a product, search the category first and take the brands from the ads that come back; guessed brand names often have no ads running. Add a well-known brand or two when the category is led by them. Call the list candidates and let the user correct it after seeing the result. A market the user did not name follows from their language, site or currency; say which one you used.

## Where to look

| Need | Lookup |
|-|-|
| What a brand says in its own ads on Facebook and Instagram | `social_meta_ads_find_page` with the brand name, then `social_meta_ads_by_page` with that `pageId`, the `country`, `status: ACTIVE` and `media_type: ALL` |
| TikTok Shop ads for a brand or a product | `td_item_video_v2_search` with `searchText`, `region`, `period: 30d`, `adDaysBegin: 1`, sorted by `videoLocalGmvPeriod` |
| Google and YouTube ads, and how long they have run | `social_google_ads_by_advertiser` with the brand's official `domain` and `region`; add `format: video` for YouTube |
| A category, a local business, or a brand whose page cannot be found | `social_meta_ads_search` with `query`, `country` and `status: ACTIVE`: words from the ads themselves, or the service and the city |

Start with Meta, and add TikTok Shop when the product is sold there. For apps and services use Meta and Google, because the TikTok lookup holds shop products; for a local business search Meta by service and city, and keep only the ones in that area. One page of results per brand is enough: say how many ads you read out of how many. For a category or a local business, run two searches with different words and read a second page while the results still fit. When a brand has separate pages for its product lines, read the main page and the one that fits the question, and name the ones you left out.

**Calling them.** When tools named `portal_` plus the lookup name, or `portal_tiktok_` plus the `td_` name, are listed, call those. Otherwise read the inputs with one `get_tool_schema` call for all of them, then use `call_tool` with `domain` `social` or `tiktok`. These lookups need no separate approval, and their cost is reported with the results, as an estimate: about 0.01 credits for each `social_` lookup and 0.02 for each `td_` lookup. The credit log cannot tell these apart from other work on the account, so do not look there.

**When the `social_` lookups are not available,** neither listed as tools nor returned by `get_tool_schema`, say in one sentence that ads on Meta and Google cannot be looked up here. Answer from the TikTok Shop lookup when the product is sold there, and offer to work from ad links, screenshots or copy that the user brings. Do not present TikTok Shop videos as the brand's Meta or Google ads.

**When the user wants to spend nothing,** use `list_topview_ad_library_ads` if it is listed. It is free but holds a small sample of TikTok Shop videos, some with no recorded ad spend, so call its rows videos, not running ads. Finding nothing there says nothing about the brand.

## Read the answers right

- Several pages can share a brand's name. Choose by category, followers and site.
- `{{product.name}}` as a title means a catalog ad; the real copy is in `cards`.
- `end_date` on an active Meta ad is the last day it was seen.
- No active ads returned is not proof that a brand runs none. Say which lookup came back empty, and when no page is clearly the brand's, ask for its website or page link.
- Google results carry dates and format but no copy, and other advertisers can appear under the brand's domain. Use them for how long and in what format, never for what the ads say.
- Drop rows that mention the brand and sell something else. A creator or another shop selling the brand's product is not the brand speaking: say who posted it.
- No lookup shows spend or results on Meta or Google. A long run or many versions means the brand keeps paying for the ad, not that it earns. TikTok Shop sales, spend and return are third-party estimates.
- Copy tells you what an ad says, never what it shows. For the one or two video ads you rank highest, `social_meta_ad_transcript` returns the spoken words. Watch the video before describing its pictures: Meta results usually carry the address in `videos` or `cards`, and `social_meta_ad` returns it. Label what you did not watch "from copy and data, not watched".

## What to deliver

Group versions of the same idea and count ideas, not files. With one brand, aim for up to three ideas; with several, keep to four brands and one or two ideas each, about ten rows in all. Give each its link, platform, first shown or posted date, what it promises, how it tries to prove it, and where the click goes.

Then two lines that the user can act on: what most of these ads say, and what none of the ones you read says. The second is an opening to test, not proof that buyers want it.
