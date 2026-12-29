---
name: breakdown-viral-ad
description: Break one winning ad or viral video down shot by shot (shots with times, hook to call to action, script, why it works, reusable structure) and save it to an Ads Studio project. Use when the user asks to analyze, break down or deconstruct one video or link. To find videos use find-viral-videos; to remake, video-remake.
---

# Break down a winning ad

When calling any Topview tool during this skill, include `topviewSkill: "breakdown-viral-ad"` at the top level of the tool arguments for usage statistics.

## When to use

One video, one question: why does this one work. "Analyze this video", "break this ad down", a pasted link or file. Not for finding videos (`$find-viral-videos`), trends (library skill `catch-trends-early`), a competitor's ads (library skill `spy-on-competitors`) or making a remake (`$video-remake`).

**Read before acting:** library skill `choose-data-tools` (`search_skills` with that `skillName`, then `read_skill` with every section in `items`) before you open or fetch a link, and [research records](references/research-records.md) before the first write. They hold the rules; the steps below only point to them. Read one file per command; if a read fails, list the `references/` folder next to this file and read it again, because a missing file is never a reason to skip its rules. When the library does not have a skill named here, do the step with the lookups listed in this conversation and the platforms' public pages, ask for the file when a video cannot be opened, and say what could not be covered.

**While browsing:** Asking ends your turn: a question tool that returns before the user answers is not an answer. A signed-in account the page does not name is no reason to stop: say it is not shown and go on with public pages unless the user objects.

## Get the video

You do the breakdown yourself; it costs no credits.

1. Watch the file the person attached or uploaded, or the video behind the link: for a TikTok video or Meta ad, its media address from `social_tiktok_video` or `social_meta_ad`, with a video-understanding tool if you have one. The words (script, voice-over, comments) come from the transcript and comment lookups without a download. Opening a platform page in a browser follows `choose-data-tools`.
2. If you cannot watch the whole video (it will not play, or you only get stills), get the file in the order in `choose-data-tools` (its `references/fetch-media.md`). The person never has to ask for this. A few screenshots are not a watched video.
3. If you cannot read the video file itself, cut frames with a local video tool first; if you cannot, break down only what you can confirm and say what is missing.

Before the first write, read [research records](references/research-records.md): its language rule, Proven lessons (`kb-lessons`) and Goals and guardrails. The reference row and the breakdown text are in the user's language.

## What to write

The Ads Studio `breakdown` card:

- **Hook:** what the first seconds show and say, and why they stop the scroll.
- `parts`: hook / explain / demo / benefit / close, each with its time range.
- `shots`: every shot with `start` / `end` seconds, visual, line, framing and role.
- `script`: voiceover with times (translated when it is not the person's language), on-screen text, music, tone.
- `why` it works, and the reusable `structure` in one sentence.
- `variables`: what to keep, and what to swap for this product (original → ours).
- `metrics`: only numbers from the source or public data.
- The Proven lessons it matches.
- A suggested `mode`: `idea` (creative remake) by default; `motion` when the moves are the point; `subject` when only the person or product changes.

## Rules

- Brand and product names come from the video's title, captions and on-screen text.
- Metrics only as the source shows them.

## Where it writes

In an Ads Studio project: Concepts › Breakdowns (tab `plan`, page `ref-breakdowns`), one `breakdown` card with `rowId` = its row in the reference records (`kb-viral-table`, kept as data, not shown as a page; add the video there first if it has no row, with the fields in [research records](references/research-records.md), including the date the source shows, or a note in `reason` that it shows none), then set that row's `status` to `已拆`. Save the card once the first shots are written and update it as you go: the page fills while the person waits. A local file with no link still gets its reference row first, with `link` = `file:<filename>`; the breakdown's `rowId` points at that row. Follow `$operate-topview-ad-studio` for writing. Outside a project, answer in the chat with the same parts.

## Does not

- Invent what you did not see or hear; those parts stay empty and you say what is missing.
- Use the fetched file as production material without the person confirming they hold the rights. In a remake, ask that with the plan and quote, not before.
- Spend credits or call any paid analysis.

## Next

Remake it in the project: `$operate-topview-ad-studio`, or `$video-remake` outside a project.
