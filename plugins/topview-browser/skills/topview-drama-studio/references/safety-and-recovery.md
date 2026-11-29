# Credits, concurrency, recovery and boundaries

## Credits

- Only two kinds of calls spend credits: `generate_topview_drama_entity_image` and
  `generate_topview_drama_beat_video` (plus auto-upscale if the user asks). Export does not spend credits.
- **Always call `quote_topview_drama_generation` before submitting.** The wording to the user is one fixed sentence:
  `This batch is N image(s) / clip(s) at X per unit, Y credits in total. Your balance is Z, leaving W after submitting. Submit?`
- The quoted conditions (model, resolution, duration, count) must match the actual submission **exactly**. If you change
  any parameter midway, quote again.
- Budget authorization: if the user gives a cap, keep a running total in the conversation; before each submission check
  "running total + this batch ≤ cap"; stop and report when close.
- Make multiplication explicit: count 2 means two charges per beat.
- If you are unsure whether a call spends credits, treat it as spending.

## Concurrency with the web app

- The user may be editing the same project in the web app. Read the latest before writing (hard rule 4 in SKILL.md).
- If you see manual changes (prompt, references, params, a different selected image or version than you last saw):
  **the user wins**. Tell the user the difference and ask whether you should overwrite.
- Never treat assets or beats the user just created in the web app as "extra" and delete them.
- If a write is rejected (version conflict / concurrency error): read again and retry once; if it still fails, report to
  the user.

## Project and permissions

- You can operate only on V2 projects. If a tool returns "not a V2 project / no permission", tell the user as it is.
  Do not try to work around it or switch to another project.
- Read tools need viewer access and write tools need writer access. If the user has view-only access, only read and
  advise; do not attempt writes.
- Direct users to the web app for project deletion. Confirm permanent deletion of an old video version before calling the version tool.

## Common errors

| Symptom | Cause | What to do |
|-|-|-|
| Parameter out of range, allowed values returned | The model does not support that resolution / duration / aspect ratio | Change to an allowed value and re-quote |
| Referenced entity does not exist | Wrong name / id, or the user just deleted it in the web app | Run `list_topview_drama_assets` again and use real ids |
| Duplicate reference headers in the prompt | A generic word (Character / Prop) in a header, or a label that is not the real one | Use the real name and the real `@Image N` |
| Subtitles or text in the video | Closing lock missing or reworded | Restore the three sentences verbatim and retry the beat |
| Characters do not match across beats | Referenced image not finalized, or the prompt re-describes appearance | Finalize the image; remove appearance descriptions from the prompt |
| No response after submitting (timeout) | Network / gateway timeout | **Check status first**; do not resubmit immediately |
| Insufficient balance | n/a | Do not submit; report the shortfall |
| Export says a beat has no successful version | That beat has no selected successful version | Generate or select one, then export |

## How to talk

- Report in the language the user speaks to you. Beat prompts: body in English, dialogue in the language of the user's
  script (see `video-prompt-system.md` §0).
- At every checkpoint state three things: what was done, how many credits were spent, and what you need the user to
  confirm next.
- Do not expose internal tool names or JSON to the user; say things like "generate the design sheets", "submit the test
  shot", "pick the final version".
- When a creative judgment is uncertain (for example splitting a card versus adding a look), choose the more
  conservative option and tell the user it can be changed later.
