# Research records

Where research goes in an Ads Studio project, which fields it needs and what counts as evidence. Every later step (breakdown, plan, finished ad, publish record, results, lessons) finds the research again through these ids, so write them exactly. Outside a project, give the same fields in the chat and offer to save them to one. When the Topview tools are missing, follow `topview-access.md`.

## Language

- Reply in the user's language for the whole conversation, whatever language the pages and videos use.
- Free text you write into records, such as `reason`, `how`, `forUs`, `analysis`, `insight` and the breakdown text, is in the user's language. Select values stay exactly as listed below, and quoted text (a title, a caption, a line from the video, a Proven lesson word for word in `lesson`) stays as written.

## Read before you search

- Proven lessons (tab `product`, page `kb-lessons`) and Goals and guardrails (`kb-guardrails`). Rank a candidate that matches a valid lesson higher and name the lesson; keep a share of unproven new formats so the search does not narrow down to what already worked.
- What the project already holds, so you add and update instead of duplicating: `get_topview_ad_table` on the table you will write.
- Select columns store their option values in Chinese, as listed below. They are data: write them exactly; the page translates them.
- Leave an unknown field out of the row; to clear a value an earlier write left, send null. Never write an empty string.

## Where each result goes

| Result | Tab › page › card | Match by | One row is |
|-|-|-|-|
| Candidate videos and ads | `refs` › `ref-trending` › `ref-picks-table` | `link` | One video or ad worth learning from |
| Rising trends | `refs` › `kb-market` › `trend-hot` | `key` = `<slug>-<platform>-<market>` | One trend on one platform in one market |
| Competitors | `refs` › `kb-competitors` › `kb-rivals-table` | `brand` | One competitor |
| Competitor ads | `refs` › `kb-competitors` › `ref-peer-ads` | `key` = `<brand>-<series>` (slug) | One series: the same competitor and creative idea, every version in it |
| Watched accounts' new posts | `refs` › `kb-competitors` › `ref-peer-videos` | `link` | One organic post: `ad`, `platform`, `link`, `account`, `plays`, `likes`, `posted` |
| Market research: competitor site changes, reputation, search results, prices and commissions, creator accounts, local tastes | `x-research` › a new page per run, title ending with its date (playbook "Research pages") | `link`; reputation `link` + `author` + `quote` | One new page, quote or search result, with its link |
| The chosen reference | `refs` › `kb-viral` › `kb-viral-table` | `link` | Only a video the person chose to learn from |
| Breakdown | `plan` › `ref-breakdowns`, one `breakdown` card | card per reference | `rowId` = its `kb-viral-table` row |

Write rows with `upsert_topview_ad_table_rows` and the match key above, never by rewriting the card. Fixed pages a project lacks are created on the first write. Every write carries `reason` (the person's own words) and one `idempotencyKey` per intent, reused on a retry.

## Fields

- **Candidates** (`ref-picks-table`): `ad` (cover or video), `platform` (existing options `TikTok` / `抖音` / `YouTube Shorts` / `Meta 广告库` / `TikTok Shop`; there is no other option, so write `Instagram`, `X` or `Pinterest` as the plain platform name, always spelled that way), `link`, `account`, `category`, `plays`, `likes`, `sales` and `days` only when the source shows them, `fit` 1 to 5, `lesson` (the matching Proven lesson, word for word), `scope` (`同品类` same category, `跨品类可借` cross category), `reason` (why it is worth learning, in one or two sentences).
- **Trends** (`trend-hot`): `name`, `platform` (`TikTok` / `Instagram` / `YouTube Shorts` / `X` / `其他`), `market` (only the market the evidence shows, never the requested one by default; when it cannot be confirmed, left out, with `key` ending in `-unknown`), `stage` (`苗头` an early sign with thin evidence, `刚起势` just starting, `快速上升` rising fast, `已爆` peaked, `在退` fading), `firstSeen`, `growth` (how fast, as the source shows it; null when it shows none), `heat` (current scale), `how` and `forUs` one sentence each, `fit` (`适合` / `可以试` / `不适合`), `examples` (1 to 3 links to individual posts or videos that show the trend, one per line; chart, sound and search pages go in `growth` or `heat` as evidence instead), `cover`, `license` for a sound only (`可商用` / `不能商用` only when seen on a page that shows it, else `没查`; a row that is not a sound leaves `license` out, never an empty string), `updated`. No `type`. Later runs update `stage` and `growth`; never delete a row.
- **Competitors** (`kb-rivals-table`): `brand`, `domain`, `metaPage`, `googleAdvertiser`, `newAds7d`, `lastNewAd`. E-commerce projects also have `account`, `platform`, `avgPlays`, `shopShare`, `hero`, `updated`.
- **Competitor ads** (`ref-peer-ads`): one row per series. These are the exact column ids; write no others (there is no `started`, `firstShown` or `competitorName`, and `competitor` is the parent company, not the competitor's name).

  | Field | What goes in it |
  |-|-|
  | `key` | `<brand>-<series>` as a slug, the match key |
  | `period` | Today, yyyy-mm-dd: the issue the row belongs to |
  | `brand` | The competitor's name, as in `kb-rivals-table` |
  | `competitor` | Its parent company, when different; else left out |
  | `series` | The creative idea the versions share |
  | `title`, `shortTitle` | The newest version's title, and a short one for the card |
  | `tactic` | One of `价格战/促销` price or promotion, `UGC 口播与真人` people on camera, `模型或效果对比` comparison, `节日/节点` seasonal, `产品功能演示` feature demo, `短剧/故事` story, `仿冒自家产品` imitates our product |
  | `platform`, `platforms` | `Meta` / `Google` / `TikTok` / `YouTube`: the newest version's, and every one the series runs on |
  | `regions` | The countries shown in the ad library |
  | `ad`, `link`, `adId` | The newest version's cover or video, link and the library's ad ID |
  | `firstSeen` | yyyy-mm-dd the newest version was first shown; when the series started is the oldest `first_shown` in `versions` |
  | `duration`, `format` | Length and content form, such as talking head or demo |
  | `versions` | JSON list of the versions you actually opened or saw, one entry each, never invented to fill the list: `{id, plat, first_shown, advertiser, regions, link, cover, video, dur, orient, yt_id}`, `first_shown` as yyyy-mm-dd |
  | `seriesN`, `windowN` | Versions in the whole series as the source counts them, so it may exceed the entries in `versions`, and those first shown in the last 7 days |
  | `analysis` | What differs per version |
  | `change`, `deltaN` | Against the last scan: `新开投` new launch, `新系列` new series, `加量` more versions with the count in `deltaN`; null when nothing changed |
  | `similar`, `impersonation` | true when it looks like our creative, or imitates our product |
  | `insight` | One takeaway for us |

  The Google lookup gives first and last shown. A source that shows only when an ad was last shown, such as an ad's page in the Google Ads Transparency Center: leave out `firstSeen`, `first_shown` and `windowN` (never guess them), put the last-shown date in `analysis`, and tell the user the first-shown date is not available there.

- **Chosen reference** (`kb-viral-table`): the candidate's fields, plus `status` (`待拆` to break down, `已拆` broken down, `已复刻` remade, `不适合` not a fit) and `source` (`Agent 推荐` for your own finds, `热门趋势` from a trend, `监控同行` from a competitor, `热门候选` from the daily radar's candidates, `自己加的` for a link or file the user gave). A local file with no link (attached or uploaded) still gets a row: `link` = `file:<filename>`, the platform and account when known, else left out.

## Evidence

- Every row has a link that opens and the date the source shows (posted or first shown, or last shown when that is all it has). Do not write a row you cannot link or date; mention it in the reply instead. When a source shows no dates at all, such as Pinterest, say so in `reason`. Leave out or flag anything older than the period asked for.
- Numbers only as the source page shows them, with the source named in `reason` or `analysis`. A number you could not see is left out: never estimate one, and never write 0 for an unknown number.
- A video you did not watch is described only from its transcript, cover and numbers, labelled "from transcript and data, not watched"; pictures and shots only from videos you watched. Say which is which.
- Every row the page draws as a card has its picture (`ad`) and its reason; `stillEmpty` in a write result names the rows that do not yet.
- Never claim a video caused sales or that a competitor's ad is profitable: say what was seen (running for months, many versions), not what it earned.
