# Connect YouTube

Official YouTube Data API v3 for uploads and the YouTube Analytics API for organic metrics, through the user's own Google Cloud project. Tested end to end in December 2026: authorization, token refresh, private upload, analytics queries. Whether tokens of an unverified app in production last beyond 7 days is still being checked (unverified).

## Who does what

| The user | You |
|-|-|
| Gives a homepage URL and a privacy policy URL on a domain they control, and the app name and support email for the consent screen | Ask for these in one message before opening the console |
| Signs in to Google, accepts Google Cloud terms if asked (after saying OK in chat) | Drive the console, or give exact click paths one step at a time |
| On the consent screen: Advanced › Go to the app › selects the channel or brand account › ticks every box › Continue | Run a local loopback authorization script and hand over its URL |
| Approves each public post | Upload private first; go public only after a yes |

Existing client files or tokens elsewhere are found and used as in connect rules (Credentials).

If the user will not create a Google Cloud project, offer Zernio (`connect-zernio.md`) and let them choose.

## Set up

1. Create a project in the Google Cloud console and select it.
2. Enable YouTube Data API v3 and YouTube Analytics API in that project.
3. Google Auth Platform › Branding: app name, support email, developer email, homepage, privacy policy, and the domain under authorized domains.
4. Audience: External.
5. Data Access: add `https://www.googleapis.com/auth/youtube.upload`, `https://www.googleapis.com/auth/youtube.readonly` and `https://www.googleapis.com/auth/yt-analytics.readonly`. Nothing more unless the user asks for edits, thumbnails or revenue.
6. Audience › Publish app › Confirm. Do not submit for verification. An app left in Testing has refresh tokens that expire after 7 days.
7. Clients › Create client › Desktop app. Save the client file in `youtube/` in the durable folder (connect rules, Scripts and tools) (600). If the download does not land, read the client ID from a screenshot and move the secret through the clipboard into the file, then clear the clipboard.
8. Authorize with a loopback script on the same machine as the browser (installed-app OAuth with PKCE, redirect to the machine's own loopback IP address on a free port). Store the refresh token in the same folder. The "Google hasn't verified this app" screen is expected: it is their own app.
9. Verify: refresh the token, read the channel (`channels.list` `mine=true`) and show the channel name to the user.

## Publish

- `videos.insert` with an explicit `privacyStatus`. The first upload on a new connection is `private`; show the Studio link and let the user check. Record a private or unlisted upload as 已暂停 with the visibility in `note`, not 已发布.
- Every `status` field you send is on the plan the user confirmed, `selfDeclaredMadeForKids` included (default `false`, "not made for kids", which the user confirms). Send nothing else.
- Before `unlisted`, `public` or a scheduled `publishAt`, show title, description, tags, file and visibility; wait for a yes.
- Shorts: upload a vertical video; there is no separate Shorts endpoint (current length limit unverified).
- Turn on the altered or synthetic content disclosure where it applies; check its current field in the API docs. After the upload, read it back with `videos.list` `part=status` `id=<id>`. If the read-back does not show it on (empty or false), write "AI disclosure unconfirmed" in `note` and ask the user to check it in YouTube Studio (`https://studio.youtube.com/video/<id>/edit`). Never report it as on until a read-back or the user confirms it.
- The response's video ID is the record's `adId`; the link is `https://www.youtube.com/watch?v=<id>`.
- Unverified-project uploads are no longer forced to private, per the YouTube Data API revision history (November 2026 entry, https://developers.google.com/youtube/v3/revision_history); check it again before relying on it. If an upload still comes back private-locked, record Studio's message and tell the user.

## Organic metrics

- Dataset `organic-posts` stores each post's lifetime totals as of each date, not that day's increase. The Analytics API with `dimensions=video,day` returns per-day values: add them up from the publish date to each date, or query without the `day` dimension with `startDate` = publish date and `endDate` = each date, or for today use `videos.list` statistics (lifetime views, likes, comments).
- Analytics API `reports` with `ids=channel==MINE`, `filters=video==<id>`, metrics `views,likes,comments,shares,estimatedMinutesWatched,averageViewDuration,subscribersGained`.
- Map to dataset `organic-posts` (`platform` `youtube`, `source` `official-api`): `views`, `likes`, `comments`, `shares`; `watchTimeSeconds` = `estimatedMinutesWatched` × 60; `avgWatchSeconds` = `averageViewDuration`; `followersGained` = `subscribersGained`; `saves` = null (YouTube has none).
- Data lags 1 to 2 days and a new upload returns empty rows; re-pull the recent window every day. `videos.list` statistics are closer to real time for lifetime views, likes and comments.
- Not in this route: revenue (needs a monetary scope), impressions and impression click-through (not exposed).

## Limits

- Uploads use their own quota bucket, by default about 100 a day per project; other calls share 10,000 units a day. Quota resets at midnight Pacific time.
- Unverified app: a warning on consent and at most 100 users, fine for one company's own accounts.
- A refresh token also dies when unused for 6 months, revoked by the user, the app goes back to Testing, or more than 100 tokens exist for one account on this client.

## Common errors

| Symptom | Cause | Fix |
|-|-|-|
| `invalid_grant` on refresh | Expired or revoked; app in Testing | Check the app is in production, then re-authorize. Do not switch to Zernio on your own |
| `access_denied` on consent | App in Testing, or the user cancelled | Publish the app, retry |
| `redirect_uri_mismatch` | Client is a web client | Create a Desktop app client |
| `accessNotConfigured`, `SERVICE_DISABLED` | API not enabled | Enable both APIs, wait a minute |
| `insufficientPermissions` | A box was unticked | Re-authorize and tick every box |
| `quotaExceeded`, `uploadLimitExceeded` | Daily quota | Wait for the reset |
| `youtubeSignupRequired`, no channel | Wrong account or brand account | Re-authorize choosing the channel's account |
| Analytics rows empty | Lag or no views yet | Retry after 48 hours |
