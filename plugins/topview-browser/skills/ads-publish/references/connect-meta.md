# Connect Meta

Two separate connections: organic posts on Instagram and Facebook Pages through the Graph API, and ads through Meta's official Ads MCP server.

## Organic: Instagram and Facebook Page (unverified)

Written from Meta's docs (Graph API, December 2026). Our test was blocked at developer registration: Meta refused the phone number on a browser it did not recognize, so no post was made. Treat every step as unverified.

### Pick a path

- **Instagram API with Instagram Login** (default for Instagram): host `graph.instagram.com`; needs a public Business or Creator account; no Facebook Page; a 60-day user token, refreshable.
- **Facebook Login with the Pages API**: host `graph.facebook.com`; needs the Instagram account linked to a Page the user administers; also publishes to and reads the Page; a long-lived Page token.

Use the second only when the user also wants the Facebook Page.

### Set up

1. Ask first: is the account Business or Creator and public; is the user already a Meta developer; which Page, if any.
2. Developer registration needs a mobile number with an SMS code, or a credit card the user types themselves. Ask the user to register in the browser where they normally use Facebook: on an unfamiliar browser Meta may refuse with "a device you don't usually use". If it is still refused, offer: wait and retry on that device, verify by card themselves, or switch to Zernio (`connect-zernio.md`). Default to Zernio if they want to post today.
3. Create an app at developers.facebook.com with the Instagram use case. The user accepts Meta's terms after saying OK in chat.
4. Add the Instagram account as a tester; the user accepts the invite in Instagram's settings (Website permissions › Apps and websites › Tester invites).
5. Generate the token in the app dashboard; the user logs in and allows. Store it in `meta/` in the durable folder (connect rules, Scripts and tools) (600) through a hidden prompt; never in chat. Credentials the user already keeps elsewhere are read where they are (connect rules). Refresh it before 60 days.

### Publish

- Every Instagram API publish is public and immediate: there is no draft or private mode. Show the exact file, caption, hashtags and account, and publish only after an explicit yes.
- Reels: create a media container with the video URL, wait until its status is finished, then `media_publish`. The returned media ID is the record's `adId`; read its `permalink` for the link.
- Facebook Page posts can be unpublished or scheduled first; use that for the first test.
- Instagram allows about 100 API posts per 24 hours per account.

### Organic metrics

- Instagram media insights (lifetime): `views`, `reach`, `likes`, `comments`, `shares`, `saved`, `follows`, Reels `ig_reels_avg_watch_time` and `ig_reels_video_view_total_time` (milliseconds; divide by 1,000). Map `saved` → `saves`, `follows` → `followersGained`.
- Media insights are lifetime counts, which is what dataset `organic-posts` stores per date (`source` `official-api`). Unavailable data comes back empty, not 0: keep it null. A metric that does not fit the media type fails the whole call: retry metric by metric.
- Data can lag up to 48 hours. `impressions` and `plays` are retired; do not request them.
- Facebook Page posts: `post_media_view`, `post_video_avg_time_watched`, `post_video_view_time` (milliseconds), reactions, comments and shares from the post object.

## Ads: Meta Ads MCP (unverified)

Checked against Meta's docs and the live server's OAuth metadata in December 2026; not yet connected by our team.

- Server: `https://mcp.facebook.com/ads` (remote, OAuth with PKCE, no secret to store). Add it as a remote MCP server in the user's host; the user logs in to Facebook, picks the business portfolio and ad accounts, and allows. No refresh grant is advertised: expect to re-authorize when it expires.
- Minimum permissions: `ads_mcp_management` plus `ads_read` for data, `ads_management` to create ads.
- Data: `ads_get_ad_accounts`, then `ads_get_ad_entities` at ad level with an explicit date range, in the account's currency and time zone. Today's numbers are provisional.
- Publish: `ads_create_campaign`, `ads_create_ad_set`, `ads_create_creative`, `ads_create_ad` create paused objects. Show the preview, get the yes, and never call `ads_activate_entity` unless the user said to go live. Upload the video with the Marketing API if the MCP cannot.
- Names follow the preset (connect rules). UTM from the preset goes in the ad creative's `url_tags` (query parameters added to the clicked link), set when the creative is created.
- Copy: fill each text field to the limits in `ad-copy-limits.md`.
- Tool availability rolls out per ad account: list the server's tools instead of assuming.
- Fallback: the Marketing API with a token from the user's own app, stored in `meta-ads/` in the durable folder (connect rules, Scripts and tools).

## Common errors

| Symptom | Cause | Fix |
|-|-|-|
| Phone number refused at registration | Unfamiliar browser or device | Register on the usual browser, or verify by card, or use Zernio |
| Token expired (error 190) | 60-day Instagram token not refreshed | Re-authorize, then schedule the refresh |
| Container status `ERROR` | Video format or length | Check the current Reels specs, re-export |
| 401 from the Ads MCP | Authorization expired | Re-authorize the server |
| Ads tool missing | Permission not granted or not rolled out | Re-authorize with the permission; list tools |
| Write blocked | An ads MCP rule or an analyst-only role | The user changes it in Business Settings |
