# Amazon lookups

**Fix first:** marketplace, one of US, CA, MX, BR, UK, DE, FR, IT, ES, JP, IN, AU or AE, then a keyword, category or ASIN. Keyword figures are monthly, so name the month. When a keyword search returns nothing, find the category with `product_node` and search again with that category path.

## Is this market worth entering?

| Question | Lookup |
|-|-|
| Size, demand and maturity | `market_research`, `market_research_statistics` |
| Is demand rising or seasonal? | `market_product_demand_trend` |
| Do a few products, brands or sellers hold it? | `market_product_concentration`, `market_brand_concentration`, `market_seller_concentration` |
| Who are the sellers? | `market_seller_type_concentration`, `market_seller_country_distribution` |
| Price bands | `market_price_distribution` |
| How many reviews and what rating does a newcomer face? | `market_ratings_count_distribution`, `market_rating_distribution` |
| Do new listings still get in? | `market_listing_date_distribution`, `market_listing_trend_distribution` |
| Is A+ content normal here? | `market_ebc_distribution` |

## Which product or competitor?

| Question | Lookup |
|-|-|
| Find products by price, sales, rank, rating or reviews | `product_research` |
| Compare competitors by brand, seller, keyword or ASIN | `competitor_lookup` |
| One ASIN with coupons and promotions | `asin_detail_with_coupon_trend` |
| Its sales history | `asin_sales_trend`, then `keepa_info` if more history is needed |
| Forecast, only when asked | `asin_prediction`, `bsr_prediction` |

## Which keywords?

| Question | Lookup |
|-|-|
| Is this search term worth targeting? | `keyword_research`, `keyword_research_trends` |
| Find long-tail terms | `keyword_miner` |
| Which terms bring a competitor its traffic? | `traffic_keyword`, `traffic_keyword_stat` |
| Is that traffic free or paid, and which listings share it? | `traffic_source`, `traffic_listing`, `traffic_listing_stat` |
| More terms around an ASIN | `traffic_extend` |
| Which terms convert for an ASIN? | `keyword_order` |
| Search frequency by week or month | `aba_research_weekly`, `aba_research_monthly`, `aba_research_trend` |
| Interest outside Amazon | `google_trend` |

Two of these carry clearer names when each lookup is its own tool: `traffic_extend` is `portal_amazon_expand_asin_keywords`, and `keyword_order` is `portal_amazon_get_asin_keyword_conversions`.

## What do buyers say, and is the name safe?

| Question | Lookup |
|-|-|
| Complaints, praise and the words buyers use | `review` |
| Does a name or term clash with a trademark? | `trademark_list`, `trademark_detail` |

Reviews come in pages. Give the total, how many were read and their dates, and leave out reviewers' names.

Sales and traffic are third-party estimates. Forecasts are not promises. A trademark search is a first screen, not legal advice. Choosing negative keywords or ad budgets needs the user's own search term or ads report.
