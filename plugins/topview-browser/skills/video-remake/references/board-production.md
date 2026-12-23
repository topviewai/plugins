# Making images and single clips on a Board

Use this for still images, image edits and any video that one generation can cover. No Canvas is needed, and no Board has to be chosen: results go to the user's personal Board unless they name another. Keep the plan short in the conversation. When the connection provides a result card, use it to show the work and its progress.

## What can be made

`text_to_image`, `image_edit`, `text_to_video`, `image_to_video`. For a reference remake follow the MCP Skill `video-remake` first. Use Canvas for joined clips or a separate audio track. Functions with one fixed job, such as a product scene or lip sync, have their own quote; a skill that needs them links to them.

## Steps

Use the [interactive steps](interactive-cards.md) for optional creative review. A single generation can go straight to its settings and quote.

1. **Read the live options.** `topview_get_generation_config` with the media `type` and exact `taskType`. Use `submitModel` exactly as returned, fill every field in `requiredSubmitFields`, and choose only from `submitParameterOptions`. With no user preference, take `modelSelectionPolicy.preferredSubmitModel`. If the model the user named is not offered, say so and propose the nearest; never switch silently.
2. **Resolve references** with `media-inputs.md`. A product video starts from the real product photo, so it is an `image_to_video` or `image_edit` job, never a text-only one. Write a video prompt for the selected model with `video-prompt-notes.md`.
   - A model whose `inputModes` is `startEndFrame` or `singleImage` takes only the opening picture, and the closing one where it says so. The product photo does its work in that opening picture, so check the label there. A `multiImage` model takes the product photo and other references together, but does not start on an exact frame. With an approved hero frame, use the first kind.
3. **Quote the selected settings.** Once references are resolved, call `topview_quote_creation` once with the chosen settings in `req` and the chat `language` at the top level when offered. For a single item, use the returned confirmation card for [price approval](cost-and-approval.md) unless already covered by the user's budget. For a set, follow the batch instructions below. If a reference is missing, request it in chat first.
   - If the user named a Board, find it with `topview_list_boards` and say its name in the plan. Only its owner and editors can generate there.
   - Keep references in order. Use the live input schema for each item, for example `inputImages[].boardOutputId` or `inputImages[].projectAssetId`, `inputVideos[].storageKey` or `inputVideos[].boardOutputId`, and `inputAudios[].boardOutputId`. Never substitute upload file IDs for Board outputs. For start and end frames set `imageMode` to `startEndFrame`, first frame first.
4. **Submit once.** If the card submits directly, wait for its receipt. For a receipt with a creation ID use `topview_show_creation` to check it and skip submission. For an approved, unsubmitted quote use `topview_submit_creation` with `req.quoteId` and one stable `req.idempotencyKey`. Requote changed settings and check the new total against approval. If submission is unavailable explain the limitation before changing route.
5. **Show the Board when this app can display web pages.** After submitting, open the returned `boardUrl` beside the conversation before you reply, following `workspace-view.md` (for example `cua.createBrowserTab("iab", boardUrl, { visible: true })` when your tools offer an in-app browser). Reuse the single Topview tab; if that tab already shows the same Board, leave it open without reloading so the user's current view is not interrupted. For a batch, open the Board only when all items share one Board. Never build a Board address yourself.
6. **Follow the creation.** Let the returned card track progress. If needed use `topview_show_creation` with the existing `req.creationId`. Stop once complete. Wait as `workspace-view.md` describes.

## Several different deliverables

Confirm the item count and estimated total once in chat for the whole request. Use `topview_quote_creation_batch` with up to 12 different items in `req.items`. Use an output count for variations of one prompt. Its button can start every item, so check for existing submissions first. Use `topview_submit_creation_batch` once only for approved, unsubmitted items with a stable idempotency key per item. Follow the returned creations together. Queue remaining work at the active task limit and start it as slots open, within the count and total the user approved.

## Lost or slow responses

A timeout is not a failure. Check the existing creation first. Retry the same submission only with the same `idempotencyKey`; never make a new quote or key to get past an uncertain result. After a confirmed failure, correct the cause and check the charge. An uncharged retry within the agreed amount needs no new price approval.

## Delivery

- **A completed result card was delivered** (`presentation: "result_card"` or a visible result card). Confirm completion and point to the card in one short sentence in the user's language, for example, “Your video is ready in the result card above.” Let the card provide the available playback and download controls. Say that playback or download is unavailable only if the host explicitly reports that limitation. A collapsed card or text-only tool output does not establish a render failure. Do not open Topview Home to fetch a link. Showing the Board beside the conversation in step 5 is opening the workspace, not handing out a link in the reply; in a web chat without an in-app browser, keep the reply card-only.
- **The creation is complete and a host that supports cards has yet to receive one.** Use `topview_show_creation` with the existing creation ID, or `topview_show_creations` with 1–12 existing creation IDs in `req.creationIds`. Show the existing result once.
- **The user explicitly asks to open the result, or the host explicitly cannot display the card.** Provide one existing `resultUrl`, output `openUrl`, or `boardUrl`, in that order when available. Use it directly. If the host cannot display an image result and the creation returned its media address, show the image in the reply.

Opening a Board link may require the user to sign in to Topview first.

Where a skill asks for a verdict on each picture, add one line for each picture to the short confirmation.

The finished image can be the first frame of the next video: pass its `boardOutputId`, no upload needed.
