# Connect Zernio

Zernio (zernio.com) is a third-party posting service with its own approved platform apps. Use it only as a fallback: for organic posts and the user's own organic metrics, when the official route is blocked or the user will not set it up, and by default for organic TikTok. Not for ads, not for research, and never to search or download other people's content. Only connecting a YouTube account through it was tested (December 2026); publishing and metrics are unverified.

## Tell the user first

Before switching, say this in their language and wait for a yes:

- Zernio is a third party, not the platform and not Topview.
- It holds the platform authorizations on its servers and posts on the user's behalf.
- The first 2 connected accounts are free; after that about 6 US dollars per account per month, less per account at higher counts. A Page, its Instagram and an ad account count as 3. The user signs up, connects accounts and enters payment details themselves, and pays Zernio directly.
- It saves drafts first; nothing goes public until the user confirms.
- The user can disconnect any account in Zernio and revoke Zernio in each platform's connected-apps settings.

## Connect

1. The user signs up at zernio.com in their browser. You cannot create the account.
2. Add Zernio's official MCP server `https://mcp.zernio.com/v2/mcp` as a remote server in the user's host and authorize it in the browser (OAuth). No API key to store.
3. The user connects each social account in the Zernio dashboard (Connections › New connection), or through the connect link you get from the server: platform login, consent, and a Page, board or organization pick where asked.
4. Check with `list_accounts` and show the connected usernames. Record each in Channels with `route` `Zernio`.

A scheduled data script cannot use the browser authorization. For it, Zernio's device sign-in gives an API key once: store it at `zernio/api_key` in the durable folder (connect rules, Scripts and tools) (600), never in a project `.env`. Credentials the user already keeps elsewhere are read where they are (connect rules). It is full read and write and does not expire; the user can revoke it in the dashboard.

## Publish

- `create_post` without publish-now or a schedule saves a draft: that is the default. Show platform, account, text, media, privacy and time, then publish only after a yes.
- Local files: `create_media_upload`, upload, then `complete_media_upload`; use the returned URL in the post.
- YouTube needs a title; Instagram needs media. TikTok: read the creator's allowed privacy levels and let the user choose; branded content cannot be private. Over TikTok's daily cap the post is held and published later.
- The response gives each platform's status, post ID and URL: the post ID is the record's `adId`. A failed or partial post: read each platform's error, fix it, then retry the failed part only (`create_post_retry`), never a new post.
- At most 25 posts an hour per account.

## Organic metrics

- `get_post_metrics` per post, `get_account_metrics` for followers. Zernio syncs about every 90 minutes; TikTok metrics arrive after 24 to 48 hours and only for posts active in the last 7 days.
- Post metrics are lifetime totals, which is what dataset `organic-posts` stores per date (`source` `zernio`); if a source gives only daily numbers, add them up first.
- A metric the platform does not report reads 0 in Zernio. Write it as null, not 0, unless the platform is known to report it. Per platform: Instagram gives views, reach, likes, comments, shares, saves; TikTok likes, comments, shares, views, and through its business connection saves, reach and average watch time; YouTube likes, comments, views; X impressions, likes, comments, shares, saves; LinkedIn impressions, reach, likes, comments, shares; Pinterest impressions, saves, clicks.

## Common errors

| Error | Meaning | Fix |
|-|-|-|
| 401 | Authorization revoked or expired | Re-authorize the MCP server |
| 402 `free_tier_exceeded` | A card is needed for a third account | Give the user the billing link; never enter card details |
| 402 `workspace_billing_required` | Writes blocked until billing is set up | The user sets up billing, or posts from the dashboard |
| 429 | Rate limit | Wait as told by `Retry-After` |
| Account "needs reconnect" | The platform token expired | The user reconnects it in Connections |
| Post `partial` or `failed` | One platform rejected it | Fix the cause, retry the failed part |
