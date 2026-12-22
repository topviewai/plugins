# Amazon lookups

**Fix first:** marketplace, one of US, CA, MX, BR, UK, DE, FR, IT, ES, JP, IN, AU or AE, then a keyword, category or ASIN. Keyword figures are monthly, so name the month.

**Categories:** the category lookups need the full category path, the colon-separated `categoryId` that `category_search` returns. A short ID of a nested category returns nothing, so look the path up with `category_search` first. When a keyword search returns nothing, find the category the same way and search again with its path.

## Is this market worth entering?

| Question | Lookup |
|-|-|
| How big is one category, and is it growing? | `category_report_detail` (30-day snapshot or 24-month breakdown) |
| Which categories grow fastest, or have the least competition? | `category_stats_list` |
| Is demand rising or seasonal? | `category_demand_trend` |
| Product counts, return rates and search-to-purchase ratios | `category_demand_report`; it may lag by months, so keep it apart from monthly estimates |
| Do a few products, brands or sellers hold it? | `category_top_list` with `dimension` product, brand or seller |
| Price bands, rating and review counts, seller types and countries, listing age, A+ video | `category_trend` with the matching `metrics` |
| Which product features do buyers compare? | `category_ai_feature_list` |

`category_trend` describes how a sample is spread inside a category. Use `category_report_detail` for the size of the market and for past months. For the share of listings with A+ content, compare `asin_list` counts filtered by `productTags` A+ and NonA+.

## Which product or competitor?

| Question | Lookup |
|-|-|
| Find products by keyword, category, brand, seller, price, sales, rank, rating or launch date | `asin_list` |
| Details of 1 to 20 known ASINs: price, rating, BSR, variants, last 30 days' sales | `asin_detail` |
| Monthly sales history | `asin_sales_trend`; it needs `metrics`, such as `parentSales` |
| Daily or monthly sales, revenue, price and BSR estimates for the last 14 months | `asin_prediction_sales` |
| Daily price, BSR, rating, review and seller history | `keepa_trend` |
| Units a given BSR sells in a top-level category | `bsr_prediction_sales` |
| What its listing stresses in the bullets and main image | `asin_content_list` |
| Products bought or viewed together with it | `asin_related_list` |
| How it advertises through Sponsored Products | `ads_insights_lookup` |

These are estimates of the past and the present. No lookup forecasts future sales: say so when asked, and do not present an estimate as a forecast.

## Which keywords?

| Question | Lookup |
|-|-|
| Which niches have strong demand and little competition? | `keyword_research` |
| Searches and purchase rates for 1 to 20 known terms in one month | `keyword_batch_info` |
| Monthly searches and purchases of one term over time | `keyword_trend` |
| Find related and long-tail terms from a seed | `keyword_related_list` |
| Which terms bring an ASIN its traffic? | `keyword_asin_list` |
| How demand moves for an ASIN's top terms | `asin_coreKeyword_trend` |
| Is its traffic free or paid? | `traffic_listing_stat` |
| Is a term worth bidding on? Clicks, conversions, ACOS and bids | `keyword_conversion_analysis` |
| Brand Analytics search rank of a term, or the terms an ASIN ranks for | `keyword_aba_list`, then `keyword_aba_trend` for weekly or monthly history |
| Interest outside Amazon | `keyword_google_trend` |

## What do buyers say, and is the name safe?

| Question | Lookup |
|-|-|
| Complaints, praise and the words buyers use | `asin_review_list`, up to 100 reviews a page |
| A larger sample, only when the user asks for one | `asin_review_list_extended`, up to 500 reviews a page |
| Does a name or term clash with a trademark? | `trademark_list`, then `trademark_detail` for one record |

Both review lookups cost one unit for every 20 reviews returned. When `allStarsDone` is false, the reviews are still being collected and the result is partial. Give the total, how many were read and their dates, and leave out reviewers' names.

Sales and traffic are third-party estimates. A trademark search is a first screen, not legal advice. Choosing negative keywords or ad budgets needs the user's own search term or ads report.
