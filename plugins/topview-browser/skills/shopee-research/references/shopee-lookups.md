# Shopee lookups

**Fix first:** site, one of Taiwan `tw`, Malaysia `my`, Indonesia `id`, Thailand `th`, Philippines `ph`, Singapore `sg`, Vietnam `vn` or Brazil `br`, and Mexico `mx` where the input offers it; then category and date. Check which dates have data with `queryshopeesitedate`. Find category IDs level by level with `queryshopeelevel1categories`, `queryshopeelevel2categories` and `queryshopeelevel3categories`.

Product search needs a category and a date. It does not accept search text, and returns at most ten products a page. Records can be dated a day before the date asked for; report the date in the record. Prices and sales come without a currency: use the site's local currency and say so.

Dates are written like 2026-12-01. Detailed trend lookups group by month, quarter or year, so do not promise daily movement from them.

## Which category?

| Question | Lookup |
|-|-|
| Size of a category and its subcategories | `queryshopeecatdata`, `queryshopeesubcatdata` |
| Which categories lead? | `queryshopeecatranking` |
| Growing or shrinking, on one site or several? | `queryshopeecattrend`, `queryshopeecategorytrendoverview` |
| Price bands | `queryshopeecatpricedistribute` |

## Which product?

| Question | Lookup |
|-|-|
| Find or rank products | `queryshopeeitemdata`, `queryshopeeitemranking` |
| Compare a few | `queryshopeeitemdetailbatch` |
| Is it still rising? | `queryshopeeitemtrend`, `queryshopeeitemtrenddetail` |
| Which search words go with it? | `queryshopeeitemhotword` |
| How does it compare with the top sellers in its category? | `queryshopeeitemcompetitiveness`, with `site` and `itemId` from an earlier result inside `_body`. An index of 100 equals the average units sold of the top 30 products in its category. It covers a single day, so give the date and do not call it a lasting position. `dataProvided: false` means no data: compare with `queryshopeeitemranking` in words instead, without an index. |

## Which shop?

| Question | Lookup |
|-|-|
| Find or rank shops | `queryshopeeshopdata`, `queryshopeeshopranking` |
| Compare a few, and their growth | `queryshopeeshopdetailbatch`, `queryshopeeshoptrend`, `queryshopeeshoptrenddetail` |
| What does a shop sell, and at what price? | `queryshopeeshopitemlist`, `queryshopeeshopitempricedistribute` |
| Its categories and brands | `queryshopeeshopcatdistribute`, `queryshopeeshopbrandanalysis` |

## Which brand?

| Question | Lookup |
|-|-|
| Find or rank brands | `queryshopeebranddata`, `queryshopeebrandranking` |
| Compare a few, and their growth | `queryshopeebranddetailbatch`, `queryshopeebrandtrend`, `queryshopeebrandtrenddetail` |
| In which countries does it sell? | `queryshopeebrandsitedistribute` |
| Its products, shops, prices and categories | `queryshopeebranditemlist`, `queryshopeebrandshoplist`, `queryshopeebrandpricedistribute`, `queryshopeebrandcategorydistribute` |

## Which search words?

| Question | Lookup |
|-|-|
| List or rank hot search words | `queryshopeeworddata`, `queryshopeewordranking` |
| Check up to ten words the user has | `queryshopeeworddetailbatch` |
| Is one word rising? | `queryshopeewordtrend` |
| Which products belong to it? | `queryshopeeworditemlist` |

`queryshopeeworddata` filters by category and sales; it does not search by text. Use the batch lookup for words the user already has. The word trend and product lookups need the word's ID from an earlier result.

These figures reflect recorded data and may lag live Shopee listings. Report the date shown in each record.

Use **Topview Research Data** for Shopee figures retrieved through Topview in replies, tables, charts and exports. Omit upstream vendor names and integration details. Keep the surrounding text in the user's language. Label estimates and coverage limits, and cite independent web sources and user-provided records separately.
