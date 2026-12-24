# Interactive steps

Use tools offered in this session. Use cards when the conversation can display them, otherwise use the same workflow with concise text. Use the user's language and set `language` only where supported. For an explicit request to open Topview Home, call `topview_open_library` once without a target. Show its panel or open the returned `homeUrl` in a browser. Do not open Home to start a concrete task or fetch a result.

## Before choosing a tool

For a reference remake, video swap or motion transfer, use `$video-remake`. It loads the MCP Skill `video-remake` before planning. For each new remake call `search_skills` with `req.skillName=video-remake`, then `read_skill` with the returned `req.skillId` and `req.version`. Reuse the loaded method for revisions. Skip the optional template choice below, even for an ad or a precise swap. Keep the normal cost and confirmation steps.

- Honor a supported workspace the user specifies, then the existing project. For new work, choose the workspace that fits the deliverable. One independent operation fits Board even with several inputs, and so does one picture followed by the clip made from it. A project such as a coordinated product set, several clips of one story or a two-minute film fits Canvas. Prefer Drama Studio for recurring episodes. Keep specialist tools available. Research and writing alone need no workspace.
- Inspect the actual source before describing its contents. If missing, ask in chat and wait. A product concept can use supplied facts before a photo arrives.

## Optional template choice

Skip template discovery for an explicit treatment, detailed script, previous choice, delegated decision, direct execution, precise edit, research alone or refusal. For an explicit request for suggestions or an open creative decision, call `search_skills` with filters inside `req`. Always write `req.query` in English, describing the available materials, task and expected output in one sentence. Keep the conversation and card labels in the user's language.

For product video ads start with `{"req":{"category":"Commercial Advertising","pageSize":50}}`. Rank video formats and relevant industry templates by the product, available material and goal. Exclude image-only templates. Use only current `categories` returned by the service when refining. If the category is missing or empty, retry with the English query and no category filters. Refine at most once. Stop when two good options fit.

Show `topview_show_template_picks` with `title`, `language` and 2–4 distinct published `choices`, best fit first. Each takes the exact `skillId`, numeric `version` and a concrete `reason`. When `localizedName` is supported and `displayName` is in another language, translate the name naturally into the chat language for each choice. Preserve brands and acronyms. For example, translate “Daily Routine Placement” as a short template title in a Chinese chat. Keep the original name if uncertain. Never translate IDs or change versions. If cards are unavailable offer the same short list in chat with translated labels. For one fit suggest it in chat. For no matches continue without a template. Wait for the choice. Read a current pick once with `read_skill` using `req.skillId` and `req.version`. Verify a past task's pick before reuse. On a change request keep the inputs, reopen the choice and refresh the plan after selection. On skip drop the template.

## Creative review

Use `topview_show_brief` once for a production plan with several parts such as a storyboard or image set. For a single image, clip, voice clone, voiceover, music track or precise edit proceed to settings and price without an extra plan. Skip production cards for writing or analysis alone.

- Send `title`, `language`, `summary`, `media` (video, image, audio or mixed) and `missing` (none, productImage, image, video, audio or reference). Include `template` with skillId, version and reason only for an actual selection. Reuse the exact translated `localizedName` from the pick when supported.
- Give up to 16 `shots` with `visual` and optional `time` and `voice`. Use one row per image with its label in time and omit voice. Keep `steps` short. Omit routing, internal IDs in prose, paths, alternatives and prices.
- Keep the card read-only. Do not repeat it in chat. Take changes and missing originals through chat. Never invent an upload button or a skip control. Wait for approval and required inputs before quoting.

## Generation and delivery

A selection or creative approval never authorizes spending. Use the operation's own settings and price flow. For a voice choice use `topview_list_voices` and offer a few matching voices in chat with returned samples when available. Keep the chosen `voiceId`. Do not assume a voice picker.

Confirm the price once per request under [cost and approval](cost-and-approval.md). For one generation use the confirmation card when available. For a set or several paid steps, get one decision in chat on the count and estimated total. Do not open a confirmation card for each item. At the active task limit, queue the rest and start each as a slot opens within the agreed total.

Use the returned progress cards when available. If already submitted, follow the existing creation. Never resubmit to display a card. For an approved, unsubmitted quote, submit once with the returned quote ID and a stable idempotency key. For uncertain outcomes check status first. Requote changed settings. Use the specialist task status route for a task ID.
