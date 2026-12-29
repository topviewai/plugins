# Connect TikTok

TikTok ads go through TikTok's official Ads MCP server or its Business API. Organic TikTok posts and their metrics go through Zernio, because a user's own app cannot post publicly without TikTok's audit.

## Ads: TikTok for Business MCP (unverified)

Checked against TikTok's help pages and the live servers' OAuth metadata in December 2026; not yet connected by our team.

- Servers under `https://business-api.tiktok.com/open_mcp/`: `tt-ads-mcp-layer` (about 40 core tools, the rest found on demand; use this one) and `tt-ads-mcp-flat` (about 400 tools at once; heavy). Some hosts list it in their connector directory as "TikTok for Business".
- Add it as a remote MCP server; the user logs in to TikTok for Business, selects the advertiser accounts and authorizes. No developer app or key is needed. Reported to need re-authorizing about every 30 days (unverified): on an authorization error, re-authorize and tell the user.
- Data: the advertiser list, then the integrated report at ad level with an explicit date range, the advertiser's time zone and currency. Ask for spend, impressions, reach, clicks, conversions, 2- and 6-second video views, average play time; confirm metric names from the tool schema. Today's numbers are provisional.
- Publish: names follow the preset (connect rules), and UTM from the preset is appended to the landing page URL. Create campaign, ad group and ad paused; show the plan, get the yes, then read back what was created. It can also change budgets, bids and status: never use that on existing objects.

## Ads fallback: Business API (unverified)

- The user registers a developer app at the TikTok API for Business portal (TikTok approves it, usually in days), authorizes it, and the script exchanges the code for a long-term token stored in `tiktok-ads/` in the durable folder (connect rules, Scripts and tools) (600). Credentials the user already keeps elsewhere are read where they are (connect rules).
- Reports: `GET /open_api/v1.3/report/integrated/get/` with `advertiser_id`, `report_type=BASIC`, `data_level=AUCTION_AD`, dimensions `ad_id` and `stat_time_day`, the metrics and the date range; header `Access-Token`.

## Organic: why Zernio

- The official Content Posting API lets an unaudited app post only `SELF_ONLY` (private) videos, for a few users a day, and TikTok's audit is not realistic for each user's own app.
- So organic TikTok posting defaults to Zernio (`connect-zernio.md`), whose TikTok app can post publicly; send as a draft to the creator's TikTok inbox when the user prefers to finish in the app. Without Zernio, give the user a manual package to post.
- Organic metrics for those posts come from Zernio too. TikTok does not report every metric for every post: a missing one is null, never 0.

## Common errors

| Symptom | Cause | Fix |
|-|-|-|
| 401 or "authorization expired" | The grant lapsed | Re-authorize the MCP server |
| No advertisers listed | Account not selected, or no role | Re-authorize and tick the advertiser; the user checks Business Center roles |
| Slow tool listing, context overflow | The flat server | Use `tt-ads-mcp-layer` |
| Write denied | Read-only role | The user changes the role, or stays read-only |
| Report empty for today | Data lag | Re-pull after 24 hours |
| Public post rejected from the user's own app | Unaudited app | Use Zernio or post by hand |
