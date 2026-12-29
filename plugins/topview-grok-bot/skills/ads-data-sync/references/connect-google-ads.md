# Connect Google Ads

Google and YouTube ads. Data through Google's open-source Google Ads MCP server or the Google Ads API; new ads only through the Google Ads API. Written from Google's official docs in December 2026; not yet connected by our team (unverified).

## Access

- Per Google's access-levels page (https://developers.google.com/google-ads/api/docs/api-policy/access-levels, read December 2026), developer tokens were retired in September 2026 and access now belongs to the Google Cloud project that owns the OAuth client; check the current page before setup. Do not send the user to request a developer token; leave it unset unless a tool refuses to start without it, and then report the exact error.
- A new project starts at Test access (test accounts only). On the Google Ads API overview page in the Cloud console, apply for Explorer access (usually approved at once): it reads production accounts, about 2,880 operations a day, enough for one advertiser.
- Reuse the user's YouTube Cloud project (`connect-youtube.md`) when there is one: same Branding, published app and Desktop client. Add the scope `https://www.googleapis.com/auth/adwords`.

## Set up the MCP server (data)

1. Enable the Google Ads API in the project and apply for Explorer access.
2. Desktop OAuth client file in `google-ads/` in the durable folder (connect rules, Scripts and tools) (600). Credentials the user already keeps elsewhere are read where they are (connect rules). Publish the app to production first: tokens of an app in Testing expire after 7 days.
3. Sign in with application default credentials kept in their own folder, so the user's own Google Cloud login is untouched: set `CLOUDSDK_CONFIG` to `google-ads/gcloud` in that durable folder, run `gcloud auth application-default login` with the `adwords` and `cloud-platform` scopes and the client file, then set the quota project.
4. A tools config that turns on only reading (`customers`, `search`, `metadata`) and leaves `assets` and `labels` off.
5. Register the server (`google-ads-mcp`, run locally over stdio with pipx) in the user's host with the credentials path, project ID, the manager account ID when they use one, and the tools config path.
6. Verify: list accessible customers, ask which accounts to read, run one small query.

The MCP server can upload a video asset and manage labels, but cannot create, edit, pause or enable campaigns, ad groups, ads, budgets or bids.

## Data

GAQL, ad level by day:

```sql
SELECT ad_group_ad.ad.id, ad_group_ad.ad.name, campaign.id, segments.date,
       metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions,
       metrics.conversions_value, metrics.video_quartile_p25_rate, metrics.video_quartile_p100_rate
FROM ad_group_ad
WHERE segments.date DURING LAST_30_DAYS AND ad_group_ad.status != 'REMOVED'
```

`cost_micros` ÷ 1,000,000 is spend in the account currency. Customer IDs are 10 digits with no hyphens; through a manager account set the login customer ID. Check a field with the metadata tool before using it.

## Publish

- Upload the video to YouTube first (unlisted), with `connect-youtube.md`.
- Create the ad with the Google Ads API from a script on the user's machine, paused, inside a campaign and ad group the user named. Never create a budget the user or the preset did not state.
- Campaign type: the one the user or the preset names. Otherwise recommend by goal and give the reason in the plan: sales, leads or store visits → Performance Max; awareness or consideration on YouTube, Discover and Gmail → Demand Gen. Search only when the user asks for text ads. A Demand Gen campaign's goal cannot be changed after creation, so the type is settled in the confirmed plan.
- Names follow the preset (connect rules). UTM from the preset goes in `final_url_suffix`, with no leading `?` or `&`.
- Copy: fill each text asset to its type's limits in `ad-copy-limits.md`.
- Without API access, give the user a manual package for Google Ads.

## Common errors

| Error | Cause | Fix |
|-|-|-|
| `CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION` | Test access only | Apply for Explorer access |
| "developer token is only approved for test accounts" | Old token setup | Remove the developer token |
| `USER_PERMISSION_DENIED` | Manager account not set | Set the login customer ID |
| `ACCESS_TOKEN_SCOPE_INSUFFICIENT` | `adwords` scope missing | Sign in again with the scopes |
| `invalid_grant` | App in Testing, revoked, or unused 6 months | Publish the app, re-authorize |
| `RESOURCE_EXHAUSTED` | Explorer daily limit | Wait for the reset; batch queries |
| `QUERY_ERROR` | Field not selectable here | Check the metadata tool |
