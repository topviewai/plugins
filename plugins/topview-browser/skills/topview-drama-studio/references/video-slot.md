# Video slot, version choice and export (stage G)

This stage **costs credits and is the most expensive part of the whole flow**. Core approach: **test shot first, then
roll out; quote before every submission; check the cause before retrying a failure.**

## What is in the slot

Each beat has one video slot:

| Slot field | Values | How to fill |
|-|-|-|
| Video model | From capabilities (for example topview-t1, seedance-2.5, seedance-2.0) | Default to the project's video model version; keep one model per project where possible for a more uniform look |
| Duration | Integer seconds within the model's range; `-1` = auto | By the model maximum `M` (SKILL.md §7): 12 s up to `M` on short-beat models, about 85–100% of `M` for continuous scenes on long-beat models; out-of-range values are rejected with the allowed range |
| Resolution | 480p / 720p / 768p / 1080p / 2K / 4K; supported subset differs per model | Test cut 720p, final 1080p |
| Aspect ratio | Defaults to the project value | Normally never change |
| Generation count | 1–4; each is an independent version | Default 1; 2 for key beats |
| Auto-upscale | Off / 720p / 1080p / 2K / 4K | Default off; only on user request |
| Audio | Always on, no switch | n/a |
| Prompt and references | The saved beat content | The server assembles them; you do not pass or hand-write assembly JSON |

## Readiness check per beat (fix any gap first)

1. The prompt is non-empty and has reference headers, body sections and the three-sentence closing lock (spec in
   `video-prompt-system.md`, self-check in its §14).
2. Every referenced character / location / prop has a selected final image (`get_topview_drama_assets`).
3. The `@Image N` labels in the prompt match the labels of this beat's references one to one.
4. Duration is within the model's range and the resolution is supported.
5. The balance covers this batch (`quote_topview_drama_generation`).

Put items 1–4 into a readiness table in the conversation so the user sees at a glance what is missing. If
`get_topview_drama_production` returns readiness or blocker fields for a beat, use them in the table too.

## Test-shot strategy (default; skip only if the user insists on generating everything at once)

1. **Submit only beat 1** (the hook), count 1, 720p. Quote → confirm → submit → poll. A 30 s beat costs about twice a
   15 s beat; say so when you present the quote.
2. Show the user the result (link or screenshot) and ask: art style, character consistency, dialogue delivery, rhythm.
3. **If something is wrong, fix the prompt or the assets first, then retry this one beat.** Do not batch yet. Common
   fixes:
   - Character does not look right → go back to the asset image slot and check the referenced image is the right one;
     check whether ACTIVE REFERENCES describes appearance too long (keep only minimal anchors).
   - Messy or blurry picture → simplify the prompt, reduce characters in the shot, reduce cuts and actions inside the
     beat; check each segment has an FOV and `no drift mid-segment`.
   - Dialogue swallowed or wrong → re-time the timecodes at 2–3 s per line; delete lines that do not fit; one line per
     row, and state who speaks and in what tone.
   - Later segments of a 25–30 s beat drift (faces, costume, room change after about 15–20 s) → cut the number of
     characters or cuts, restate the locks, and if it persists split the beat at its turning point into two beats.
   - Subtitles or text appear → check the closing lock's three sentences are complete and verbatim.
   - The camera cuts on its own → add `cuts only at the specified points, the camera does not cut on its own.`
   - Pacing drags or emotion does not land → go back to the Beat Brief: does this beat have a turning point, and does the
     last frame stop on the hook?
4. Once the user approves, **quote once, confirm once, and submit the remaining beats in batches** (2–3 batches to limit
   risk), still at 720p.
5. When every beat has a usable version and the user wants the final cut: regenerate the chosen beats at 1080p (quote
   and confirm again) rather than generating everything at 1080p from the start.

## Standard call sequence

```text
quote_topview_drama_generation          # scope: which beats × count × model × duration × resolution → total credits, balance
(explain to the user and wait for confirmation; with a budget authorization, continue within budget)
generate_topview_drama_beat_video       # one or more beats; record the returned taskId / versionId
get_topview_drama_beat_video_status     # poll: initial / queued / waiting / generating / succeeded / failed
select_topview_drama_beat_version       # only to switch the final version; the newest submitted take is selected automatically
```

- Poll at least every 20 seconds; video usually takes minutes. When many beats generate in parallel, check the whole
  episode once per round instead of polling each beat often.
- If a task is still unfinished after a reasonable time (suggested 30 minutes): **do not resubmit**; report the ids to
  the user and check status first in the next session.
- Use `cancel_…` only for queued tasks the user has explicitly said they no longer want.

## Handling failures

| Situation | What to do |
|-|-|
| Failed with a transient error / timeout | `retry_topview_drama_beat_version` with the same params, at most once |
| Failed because of content moderation | Do not retry unchanged; rewrite the sensitive description (violence / nudity / real persons) and resubmit |
| Failed on parameters (duration / resolution out of range) | Fix per the returned allowed values and re-quote |
| Insufficient balance | Do not submit; tell the user the shortfall and which beats are done / not done; ask them to top up or reduce scope |
| Two failures in a row | Stop; tell the user the reason, the beat number and your judgment; ask for the next step |

## Choosing a version

- Only one "selected version" per beat enters the final cut. Each newly submitted video is selected automatically (like the web), so the newest take is the one that exports. If it failed, the shot points at a failed take: call `select_topview_drama_beat_version` to go back to a good older one, or retry.
- If you can watch video, compare on: consistent characters, complete dialogue, no distortion, no subtitles or text, the
  hook beat grabs in the first 2 seconds, the ending beat stops on suspense.
- If you cannot watch video, let the user choose (give the `open_topview_drama_project` link focused on the beat).
  **Never pick one at random on the user's behalf.**
- When the user picks, approves, turns down or goes on with takes, record them once with `topview_review_results` (SKILL.md rule 15).
- A version the user likes can be pinned or rated (`rating` 0 to 3) with `update_topview_drama_beat_version_meta` (optional).
- Do not proactively delete old versions; deleting needs the user's confirmation.

## Export (per episode)

Export covers every active shot in the episode. If the web production page added extra shots from saved script scenes (see SKILL.md rule 11), they have no video and export will refuse until they are removed.

1. Before exporting, confirm **every beat has a selected successful version**. If one is missing, name that beat; do
   not force an export.
2. Ask for the export type: **full-episode video** or **beat-segment package** (for editors), and whether to remove the
   watermark (if the user's plan allows).
3. `export_topview_drama_episode` → poll `get_topview_drama_export` → give the user the download URL on success.
4. After export, summarize: how many beats, credits spent (asset images + videos), and what could still be improved
   (kept for the next round).

## After the user edits in the web app

If the user says "I changed beat 3": call `get_topview_drama_production` with that shot's `beatId` for the latest content (the whole-episode read returns every shot with its prompts, references and video versions, so use it only for the first read or a full audit), then continue. Never
overwrite from memory. If the user changed a prompt but did not regenerate, ask whether to regenerate that beat with the
new prompt (quote and confirm first).
