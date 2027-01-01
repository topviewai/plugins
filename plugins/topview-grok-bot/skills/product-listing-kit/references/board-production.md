# Making images and single clips on a Board

Use this when the work is made in a Board (`module-routing.md`). No Board has to be chosen: results go to the user's personal Board unless they name another. Keep the plan short in the conversation. When the connection provides a result card, use it to show the work and its progress.

## What can be made

`text_to_image`, `image_edit`, `text_to_video`, `image_to_video`, and `omni_reference` for one clip that several pictures guide. For a reference remake follow the MCP Skill `video-remake` first. See "A clip from several references" for how the pictures are named. A Board does not join clips or add a separate audio track: say so and ask before using a Canvas for that step. Functions with one fixed job, such as a product scene or lip sync, have their own quote; a skill that needs them links to them.

## Steps

Use the [interactive steps](interactive-cards.md) for optional creative review. A single generation can go straight to its settings and quote.

1. **Read the live options.** `topview_get_generation_config` with the media `type` and exact `taskType`. Use `submitModel` exactly as returned, fill every field in `requiredSubmitFields`, and choose only from `submitParameterOptions`. With no user preference, take `modelSelectionPolicy.preferredSubmitModel`. If the model the user named is not offered, say so and propose the nearest; never switch silently.
2. **Resolve references** with `media-inputs.md`. A product video starts from the real product photo, so it is an `image_to_video` or `image_edit` job, never a text-only one. Write a video prompt for the selected model with `video-prompt-notes.md`.
   - A model whose `inputModes` is `startEndFrame` or `singleImage` takes only the opening picture, and the closing one where it says so. The product photo does its work in that opening picture, so check the label there. With an approved hero frame, use this kind. For a clip that follows the product photo and other references together, without starting on an exact frame, see "A clip from several references" below.
3. **Quote the selected settings.** Once references are resolved, call `topview_quote_creation` once with the chosen settings in `req` and the chat `language` at the top level when offered. For a single item, use the returned confirmation card for [price approval](cost-and-approval.md) unless already covered by the user's budget. For a set, follow the batch instructions below. If a reference is missing, request it in chat first.
   - If the user named a Board, find it with `topview_list_boards` and say its name in the plan. Only its owner and editors can generate there.
   - Keep references in order. Use the live input schema for each item, for example `inputImages[].boardOutputId` or `inputImages[].projectAssetId`, `inputVideos[].storageKey` or `inputVideos[].boardOutputId`, and `inputAudios[].boardOutputId`. Never substitute upload file IDs for Board outputs. For start and end frames set `imageMode` to `startEndFrame`, first frame first.
4. **Submit once.** If the card submits directly, wait for its receipt. For a receipt with a creation ID use `topview_show_creation` to check it and skip submission. For an approved, unsubmitted quote use `topview_submit_creation` with `req.quoteId` and one stable `req.idempotencyKey`. Requote changed settings and check the new total against approval. A quote runs out after about ten minutes: if the user's yes comes later, quote the same settings again. That yes still covers the new quote when the price is the same or lower; when it is higher, show the new price and ask again. If submission is unavailable explain the limitation before changing route.
5. **Show the Board whenever your tools include a browser you control.** After submitting, open the returned `boardUrl` beside the conversation before you reply, following `workspace-view.md`, the first time through a sign-in link (with the `cua_repl` tool: `await cua.createBrowserTab("iab", signInLink, { visible: true })`). Reuse the single Topview tab; if that tab already shows the same Board, leave it open without reloading so the user's current view is not interrupted. For a batch, open the Board only when all items share one Board. Never build a Board address yourself.
6. **Follow the creation.** Let the returned card track progress. If needed use `topview_show_creation` with the existing `req.creationId`. Stop once complete. Wait as `workspace-view.md` describes.

## A clip from several references

For one clip that follows two or more pictures at once, such as a person and a place, without starting on an exact frame. `image_to_video` is different: its picture is the opening frame, with an optional last one.

**Pictures only: quote it like any other clip.** Follow the steps above with `taskType` `omni_reference`:

1. Read `topview_get_generation_config` with `type` `video` and `taskType` `omni_reference` for the models, lengths and number of references.
2. Put every picture in `inputImages`, in order: a `boardOutputId` for a finished Board result, an `inputImageS3Path` for an upload. Nothing is uploaded again.
3. Name each picture in the prompt as `<<<Image1>>>`, `<<<Image2>>>` in that order, with what it controls: the face, the outfit, the place or the product. A picture the prompt does not name is refused. Leave `imageMode` out.
4. Quote, get the yes, submit once and follow the creation as usual.

**A reference video or voice, or a quote whose `taskType` does not list `omni_reference`:** use the direct task `topview_generate_video` with `taskType` `omni_reference`, or `portal_generate_reference_video` where this connection lists that one; it already knows its type. Read the same configuration. Get a file ID for each reference ("A task that asks for a file ID" in `media-inputs.md`), name each one, such as `Image1` in `inputImages`, and write `<<<Image1>>>` in the prompt. Price it with `topview_estimate_task_credits`, get one yes in chat, submit once, and follow the `taskId` with `topview_query_task` and the same `taskType`. The result still lands on a Board: the user's default one, or the `boardId` they chose. A `boardOutputId` is not a file ID: download the picture from its Topview address and upload it for one.

**The work is in a Canvas:** make the clip there. `create_topview_canvas_media_node` takes the address of a finished Board picture, and `video_edit` with `reference_image` inputs makes the same kind of clip there.

Never leave a reference out, or paste several into one picture, to fit a quote.

## Several different deliverables

Confirm the item count and estimated total once in chat for the whole request. Use `topview_quote_creation_batch` with up to 12 different items in `req.items`. Use an output count for variations of one prompt. Its button can start every item, so check for existing submissions first. Use `topview_submit_creation_batch` once only for approved, unsubmitted items with a stable idempotency key per item. Follow the returned creations together. Queue remaining work at the active task limit and start it as slots open, within the count and total the user approved.

When the plan says that one comes first for a look, quote and make only that one, show it and end the turn. The rest starts after the user has seen it and answered; if they name a fault, redo that one alone first. Report refused items as "After" in `cost-and-approval.md` says.

## Another try

For a result that came out wrong, and not for one more version beside a good one. Look at the result first, compare it with the request, and name in a few words what is wrong. Change only that: keep the model, the settings and the rest of the prompt as they were. Do not send the same request again unchanged.

Did the user name a second, or is only one part wrong? In a clip of about 8 seconds or more, repair that stretch first; make the whole clip again only when the fault runs through it. For that, use `portal_edit_video_clip` where this connection lists it, with the clip, `clipStartSec` and `clipEndSec` around the fault, and a prompt for that stretch only.

| What is wrong | What to change |
|-|-|
| A product, garment, prop or place looks different | Attach a close picture of that one thing alone in place of a crowded one, name the two or three parts that were wrong, such as the collar, the handle or the roof, and say they must match it. For a real place or dish, attach a photo of it |
| A person or character looks wrong | Attach a correct picture of them, or a clearer and closer one if a picture was already attached |
| Framing, place or size | State the shot size, where the subject stands, what it faces and how much room is around it. For a wrong size, compare it with something next to it, such as "the box reaches her knee" |
| Movement or acting | Name one action, what the hand or body touches, and the picture it ends on. Say what each person looks at. If it was too slow, write "at normal speed" and remove slow words |
| Style, colour or light | Attach a picture with the right look. If there is none, name the light source, its side and the palette |
| Speech, voice or lips | Name the one person who speaks and say that the others keep their mouths closed. Write a hard name or number the way it sounds. Fewer words if the end was cut off. If only the voice is wrong, replace the voice and keep the picture |
| Something appears, vanishes or passes through something | Say where the object is in the first picture, who holds it, and where it is in the last picture |
| Something the user asked for is missing, or something was added | Give the missing event its own shot or sentence. Add no lines or events that the user did not write |
| It does not join the shot next to it | Attach the nearest frame of that shot and list what must match: clothes, what each hand holds, who stands where, time of day |
| Letters, signs or logos | Put the exact words in quotation marks and say where they stand. For letters nobody asked for, ask for plain clothes and blank signs |

If the user only says that they do not like it, look at the result, name two or three things that may be wrong, and ask which one it is before making anything.

Connect the new result to the old one: pass `parentCreationId` when the earlier result has a creation ID, and the labels `replaces` with its ID, `reason` with what was wrong and what was wanted instead (for a video also at which second), `judge` with `user` or, when only you saw the fault, `self`, and `take` with the number of the try. A good result that the user wants changed takes `edits` instead of `replaces`. A new try is a new generation: it needs the user's yes, or an agreed total that already covers it. After two tries with the same fault, stop and offer another way, such as a different reference, a simpler scene or another model. For a product or a face, change the reference picture or make a correct still first and animate that. For speech, replace the voice. For movement, split it into two shots.

## Lost or slow responses

A timeout is not a failure. Check the existing creation first. Retry the same submission only with the same `idempotencyKey`; never make a new quote or key to get past an uncertain result. After a confirmed failure, correct the cause and check the charge. An uncharged retry within the agreed amount needs no new price approval.

## Delivery

- **A completed result card was delivered** (`presentation: "result_card"` or a visible result card). Confirm completion and point to the card in one short sentence in the user's language, for example, “Your video is ready in the result card above.” Let the card provide the available playback and download controls. Say that playback or download is unavailable only if the host explicitly reports that limitation. A collapsed card or text-only tool output does not establish a render failure. Do not open Topview Home to fetch a link. Showing the Board beside the conversation in step 5 is opening the workspace, not handing out a link in the reply; in a web chat without an in-app browser, keep the reply card-only.
- **The creation is complete and a host that supports cards has yet to receive one.** Use `topview_show_creation` with the existing creation ID, or `topview_show_creations` with 1–12 existing creation IDs in `req.creationIds`. Show the existing result once.
- **The user explicitly asks to open the result, or the host explicitly cannot display the card.** Provide one existing `resultUrl`, output `openUrl`, or `boardUrl`, in that order when available. Use it directly. If the host cannot display an image result and the creation returned its media address, show the image in the reply.

Opening a Board link may require the user to sign in to Topview first.

Where a skill asks for a verdict on each picture, add one line for each picture to the short confirmation.

The finished image can be the first frame of the next video: pass its `boardOutputId`, no upload needed.
