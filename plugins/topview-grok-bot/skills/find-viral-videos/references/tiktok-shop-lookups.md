# TikTok Shop lookups

**Fix first:** country (`td_meta_region` lists valid codes), category (`td_meta_tiktok_category` gives IDs for three levels) and period. Product search accepts 1 to 365 days; shop, video and creator search accept 1 to 90 days. Monthly category figures use a year and month such as 202611. Some product details need a start and end date instead of a period.

Filter by category ID, not only by a word. Text search matches titles, so "pet" also returns an electronic pet toy.

## Which category or niche?

| Question | Lookup |
|-|-|
| Which categories sell most this month? | `td_category_top_category` |
| Is this category growing? | `td_category_gmv` |
| Where is growth high and competition spread out? | `td_category_potential` |

## Which product?

| Question | Lookup |
|-|-|
| What sells or grows fastest, by price, commission or seller type? | `td_item_v2_search` |
| What are the bestsellers? | `td_item_ranking_list` |
| Details and variants of one product | `td_item_basic`, `td_item_sku_info` |
| Is it still rising? | `td_item_trend` |
| Does it sell through video, live or neither? | `td_item_v2_sales_mode_distribution` |
| Does it depend on a few creators? | `td_item_v2_sales_channels_distribution`, `td_item_v2_creator_statistics` |
| Which videos, lives and creators sell it? | `td_item_v3_video_list`, `td_item_v3_live_list`, `td_item_v3_creator_list` |

When sorting by growth, also set a minimum for sales. A product that sold almost nothing last month can show growth of several thousand times. Product search already returns a few top videos for each product, so read those before paying for the video list.

## Which shop or competitor?

| Question | Lookup |
|-|-|
| Find shops or leaders | `td_seller_v3_search`, `td_seller_ranking_list` |
| One shop at a glance | `td_seller_basic`, `td_seller_v2_statistic` |
| Is it growing, and from what? | `td_seller_sales_trend`, `td_seller_sales_distribution` |
| What does it sell? | `td_seller_v2_item_list`, `td_seller_top_category` |
| How does it promote? | `td_seller_video_list`, `td_seller_live_list`, `td_seller_v2_creator_list`, `td_seller_promotion_trend` |

## Which video or hashtag?

| Question | Lookup |
|-|-|
| Which shop videos get views or sales, with estimated ad spend, ad days and return? | `td_item_video_v2_search` |
| Which videos from restaurants, salons, cleaners and other local businesses get views? | `td_item_video_v2_search` with `itemVideoFlag: 0`, 90 days, sorted by views |
| How did one video do, and is it fading? | `td_item_video_statistics`, `td_item_video_video_trend` |
| What does it sell? | `td_item_video_v3_items` |
| Who watched it, and how much of it? | `td_item_video_aiinsight` |
| Which hashtags sell? | `td_hashtag_rank`, `td_hashtag_v2_search` |
| Is a hashtag rising, and which videos use it? | `td_hashtag_trend`, `td_hashtag_v2_video_list` |

Without `itemVideoFlag: 0` the search returns only videos that link to a shop product: "nail salon" then gives press-on nails, not salons. Try two or three wordings, such as "hotpot" and "hot pot", because the search matches the caption. Leave out videos that only share the word.

No lookup returns a video's script, spoken words or scenes. `td_item_video_aiinsight` gives viewer age, gender, country, completion and repeat viewing only.

Do not rank by ad spend alone. A video can have the highest spend and still earn back a small part of it. Read spend together with return and the number of ad days.

## Which live room?

| Question | Lookup |
|-|-|
| Find strong live rooms | `td_live_search` |
| What happened in one, and what did it sell? | `td_live_basic`, `td_live_trend`, `td_live_v2_item_list` |

Sales, ad spend and return are estimates from a third party, not the seller's own reports.
