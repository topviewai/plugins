# Creator lookups

## TikTok Shop

**Fix first:** country (`td_meta_region`), product category (`td_meta_tiktok_category`) or creator category (`td_meta_creator_category`), and a period of 1 to 90 days.

| Question | Lookup |
|-|-|
| Find creators by category, followers, sales or audience | `td_item_creator_v3_search` |
| Who already sells this product? | `td_item_v3_creator_list` |
| Who sells for this competitor shop? | `td_seller_v2_creator_list` |
| Who uses this hashtag? | `td_hashtag_creator_list` |
| Profile and totals | `td_item_creator_basic`, `td_item_creator_v2_statistic` |
| Are sales steady? | `td_item_creator_trend` |
| What do they sell, and for whom? | `td_item_creator_v3_items`, `td_item_creator_v3_item_categories`, `td_item_creator_sellers` |
| Recent videos and lives | `td_item_creator_v2_videos`, `td_item_creator_v2_lives` |
| Who watches them? | `td_item_video_aiinsight` on one or two recent videos: viewer age, gender and country as group figures |

- **Always set a category and sort by sales in the period.** Without them the search returns the most famous accounts, including ones that never sold anything.
- **Remove shop and brand accounts.** They rank high in sales but cannot be hired. A store name as nickname, or one seller for every product, is the usual sign.
- Check viewers for finalists only, and say the figures come from those videos, not from all followers.

## YouTube

| Question | Lookup |
|-|-|
| Find channels by topic | `youtube_kol_discover` |
| Filter recorded channels by country, subscribers or recent uploads | `youtube_kol_search` |
| Details and recent videos of a recorded channel | `youtube_kol_channel_detail`, `youtube_kol_channel_videos` |

- **Topic search mixes very small and very large channels.** Try two or three phrases, such as the product type plus "review", and apply the user's size limits yourself.
- For people who covered a competitor, search for the competitor's product name plus "review".
- `youtube_kol_search` does not accept a topic, so its results need a check for fit.
- Details and videos work only for recorded channels. For a channel marked as not recorded, use the figures from the topic search and give the user the channel link.
- There is no audience report. Judge fit from language and topics, and ask the creator for their audience figures.

Do not use `youtube_kol_auto_quote`: it saves a new record.

## Instagram

There is no creator search or profile lookup. Find accounts through their Reels, then check each account.

| Question | Lookup |
|-|-|
| Who posts about this topic or product? | `social_instagram_search_reels` with the product type plus "review" or a use, limited to about the last month |
| Are their views steady? | `social_instagram_user_reels` with the handle |
| What do they say, and how do viewers react? | `social_instagram_transcript`, `social_instagram_comments` on one or two Reels, finalists only |

- **Keep the search to three or four words**, such as "portable blender review". Long phrases return unrelated Reels. Try a second short phrase instead of a longer one.
- **The search cannot be limited to a country.** Expect creators from many markets. Drop those whose captions point elsewhere, and if fewer than ten fit, give the shorter list and say why.
- **Leave out brand, shop and media accounts.** They appear in the same results as creators.
- **Judge typical views from about ten recent Reels by date, leaving out those posted in the last three days**, which are still gaining views. If fewer than five remain, say the figure is uncertain. The account list can start with old, very popular Reels, which would inflate it.
- **Read captions for brand deals.** Tags such as #ad or #BrandPartner count even when the paid partnership field says false.
- A Reel with no view count is missing data, not zero views. View counts can differ between lookups, so compare creators on figures from the same one.
- Followers, country, audience and sales are not returned. Write "not returned", judge language and market from captions and comments, and ask the creator for their audience figures.

## Comparing platforms

TikTok Shop figures include estimated sales; YouTube figures are views and subscribers; Instagram figures are views and likes on Reels. Rank each platform separately.
