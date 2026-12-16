---
name: edit-existing-video
description: Change an existing video, keeping shots and motion, or join clips. Use for "swap the girl in this TikTok with this photo", recast, face or product swap, restyle, trim, extend, translated lip-sync, music and removing text, logos, objects. Not for new footage (use remake-video) or resizing (use adapt-ads-for-platforms).
---
# Edit an existing video

Deliver the same video with only the named change, or the user's clips joined in the order they want. What the user asks for outranks the defaults in this skill.

When calling any Topview tool during this skill, include `topviewSkill: "edit-existing-video"` at the top level of the tool arguments for usage statistics.

## Original video and replacements

- Find the original video first: an attachment, a link or an existing Topview item, resolved through [media inputs](references/media-inputs.md). Its verified upload ID is `sourceVideoFileId` for Ad Remake or `videoFileId` for Video Recast.
- For a replacement, keep each original and its replacement paired: the product, the person or the background, each with its own picture. Ask which one it replaces only when the conversation leaves it unclear. A picture on its own does not override an edit the user asked for in words.
- To join clips when only one has been given, ask for the others and their order.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- When this app can show web pages beside the conversation, such as an in-app browser, open the project there, visible to the user, as soon as it exists and before you reply: a Canvas once created, a Board after the first submission (`boardUrl`). Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A new video that follows the idea or style: `$remake-video`
- Editing a still picture: `$quick-image-or-clip`
- The same ad with other openings: `$ad-hook-variants`
- One finished ad in other shapes, with covers and texts for each platform: `$adapt-ads-for-platforms`
- Transitions, captions or sound levels: these tools cannot do it. Say so and give the Canvas link for the web editor. Cutting out a time range works only where [Canvas production](references/canvas-production.md) says it is offered.

## Steps

1. **Find the footage** using the verified original video ID, [media inputs](references/media-inputs.md), or an existing Topview result. Collect clear pictures for the person, product or background the user wants to replace.
2. **Write the change list**: "In the source → in the result", one row per change, and "Everything else stays". Each replacement must match something visible in the source. If the user swaps the source video later, write the list and the plan again from the new one.
3. **Choose the route.** Honor an explicitly requested compatible tool or workspace. Otherwise, prioritize `topview_ad_remake` for an existing ad when the user wants targeted person, product or background replacements and the source and reference images meet the current edit limits. If the request is for a precise time range, extension, joining, speech, music, upscale or motion transfer, use the corresponding route below. For other edits, work where the footage already is ([module routing](references/module-routing.md)).
4. **Check that it can be done.** Read the live options of that route. The model must accept the source video and cover its length. If nothing available accepts it, stop and say so. Do not rebuild the clip from a still and call it an edit.
5. **Show the change list and get the yes** ([cost and approval](references/cost-and-approval.md)). Offer a draft only when the live options advertise it.
6. **Make one version.** Keep the prompt short: the source controls shots, action, camera, timing, light and background; each image controls only the listed item; ignore the backgrounds of the images.
7. **Check** the start, middle and end: change applied everywhere, nothing else changed, hands and contact points natural. Deliver and note any frame that needs attention.

## Routes

| Change | Footage on a Board | Footage on a Canvas |
|-|-|-|
| Product, object, outfit, background or style | Clip edit, with the time range to change | `video_edit` with `reference_video` and one `reference_image` per item |
| The person or face | Clip edit with a picture of the new person | `video_recast` (fixed tool `portal_canvas_recast_video`) with the new person's picture |
| One moment only | Clip edit between two times | Not direct: edit the whole clip, or use a copy on a Board |
| Continue after the end | Extend | `video_edit` in `extend` mode |
| New words, or the same words in another language, same speaker | Lip sync; write the translated line yourself and confirm it | Not available |
| Burned-in subtitles, captions or a logo removed | Remove burned-in subtitles or a mark ([Board functions](references/board-functions.md)). To keep other subtitles, look at one frame and submit one box with `watermarkMode` `inside_region`, or `outside_region` to protect the subtitle area | `video_remove_watermark` |
| An object removed | Clip edit, with a prompt naming the object | `video_edit` with a prompt naming the object |
| Only one stretch kept (trim) | Not direct: bring it into a Canvas | Cut out a time range, where [Canvas production](references/canvas-production.md) says it is offered |
| Music out, voices kept | Remove music | Not available |
| Music or narration added under it | Not direct: make the track with `$music-and-voiceover`, then bring the video and the track into a Canvas | A `music` card on the same Canvas, then place it under the picture as [Canvas production](references/canvas-production.md) describes |
| Higher resolution | Upscale | Upscale |

**New words with lip sync.** Before quoting, look at the source: one face per shot, facing the camera, mouth not covered, no line running across a cut, no loud music under the voice. Say in the plan which of these fails. For another language, keep each translated line close to the original's length and keep the opening line at the opening. Say that on-screen text, burned-in subtitles, the logo and the end card stay in the original language. Name each file with its language, such as `A1 9x16 TikTok ES`.

Board routes are in [Board functions](references/board-functions.md), and [Board production](references/board-production.md) covers submitting and lost responses. Canvas routes follow [Canvas production](references/canvas-production.md).

On a Canvas, if the chosen `video_edit` model advertises `omniReferenceTaskType`, set `edit` for a change inside the footage and `extend` to continue it, as the Seedance 2.5 notes in [Canvas production](references/canvas-production.md) describe. Every part of a split edit stays `edit`, and each part edits its own stretch of the source, never the result of the part before. A model without that setting, such as Topview T1, takes the source as `reference_video` in its `video_edit`; tell the user that timing may shift. Seedance 2.5 without the setting cannot edit or extend: offer another model rather than sending a plain new clip.

If the file is not in Topview yet, pick the route first and have it added there: a Board for speech, music, one moment or resolution; either one for a replacement. For a replacement in a file of up to 30 seconds, Ad Remake and Video Recast below are often simpler.

## Ad Remake and Video Recast

These two keep the source's timing and framing for targeted replacements. Both take Topview file IDs ([media inputs](references/media-inputs.md)). Check live Ad Remake edit limits and keep the source duration and aspect ratio. Video Recast accepts a source of 4 to 30 seconds. A Board or Canvas video can be downloaded and uploaded when the chosen route needs a file ID. A swap that keeps the source footage is easily judged as copying, and motion transfer still looks close to the original; when that matters, `$remake-video` makes an idea remake.

| Tool | Best for | Give it | `taskType` to estimate and follow |
|-|-|-|-|
| `topview_ad_remake` | Targeted replacements in an ad, including one version with agreed changes across categories or multiple distinct versions | `sourceVideoFileId`; `replacements`, each an `instruction` such as "the woman in the red jacket becomes the man in Image1" with its `imageFileIds`; `resolution` | `omni_reference` |
| `topview_video_recast` | One version with a person, product, object or background swapped (`mode: "objectSwap"`), or people from pictures taking over the source's moves (`mode: "motionTransfer"`) | `boardId` of a Board the user can edit; `videoFileId`; `sourceDuration`; 1 to 30 `referenceImageFileIds` in order; `resolution` of 720 or 1080; optional `prompt` naming `<<<Video1>>>` and `<<<Image1>>>` | `video_recast` |

1. **Measure the source** first: length and frame size. Over 30 seconds, use the routes above, or cut a part of up to 30 seconds as "Preparing a file" in [media inputs](references/media-inputs.md) describes once the user agrees which part.
2. **Map each output.** Use one `replacements` entry per agreed source target, with an `instruction` describing the change and the `imageFileIds` from the matching slot. Several photos of the same subject go in one entry. If the user wants to swap the product and background together, put both entries in the same output. For distinct candidates, confirm which materials belong together and the version count before submitting. Never create every combination by default. Ad Remake allows only one source person and one replacement identity per output. Leave categories without supplied images or an explicit written change unchanged.
3. **Estimate.** Video Recast: `taskType: "video_recast"` with `sourceDuration` and `resolution`. Ad Remake: `taskType: "omni_reference"` with the `model` from `topview_get_generation_config` (`type: "video"`, `taskType: "omni_reference"`), the `resolution`, the source length as `duration` and `hasReferenceVideo: true`, multiplied by the number of versions. Offer 720 or 1080, whichever is nearest to the source's shorter side.
4. **Show the versions and wait for the yes.** Then upload any files without a verified Topview ID and submit one call per confirmed version.
5. **Follow each task** with `topview_query_task` and its `taskType` until it ends; a finished middle stage is not the end. Show an Ad Remake result with `topview_show_ad_remake_result` and its `taskId`. A timeout is not a failure: check the task before starting anything new.
6. **If Ad Remake refuses or fails,** Video Recast with `objectSwap` and the same settings is the fallback. Say so, and ask again only if the user approved a price and the fallback costs more.

**Before submitting.** If the source, what to replace or the number of versions is unclear, ask one focused question; work out from the conversation what each attachment is for and ask only for what is missing. Show the source, each version's changes, the resolution, length and shape, and confirm any default you chose, unless the user already approved all of it.

**Files that do not fit.** For a file that cannot be read, an unsupported format or size, or more pictures than allowed, name the file and offer a compatible upload, a conversion or a smaller set. If the length cannot be measured, ask for a copy that can be. If a call is rejected for its media, explain the real limit and confirm the corrected plan before calling again.

**Several versions.** Submit a few at a time rather than all at once. Keep each version with its own `taskId`, show each result as soon as it finishes, and report failed or still-running versions one by one. A retry or a fallback covers only the failed versions, keeps their approved source, changes and settings, and needs a new yes only if it costs more than approved or changes what the user gets.

**While waiting.** Check the tasks yourself during the turn, and again whenever the user asks about progress. For a task that seems stuck, or a call whose answer was lost, check the original task before starting another. Fix input, sign-in or credit errors before any retry. Open a Board only when the user asks.

## Joining clips

Whole clips can be joined in order; nothing has to be generated. Agree the order, bring every clip onto one Canvas with [media inputs](references/media-inputs.md), then follow "Join and export" in [Canvas production](references/canvas-production.md). Say first that clips are used at full length with hard cuts. If one has to be shorter, the user trims it in the web editor.

## Limits to state before paying

- **Length:** Ad Remake uses the source duration and aspect ratio. For other routes that need a manual whole-second duration, round up only within the model's limits. The result can be a fraction of a second longer; trimming it is done in the web editor. A source shorter than the model's minimum cannot be edited as it is.
- **Longer than the model accepts:** on a Board, edit one time range after another if the options allow the full source. Otherwise split it first, as "Preparing a file" in [media inputs](references/media-inputs.md) describes, or ask the user to: the fewest parts that fit, of similar length, with no very short last part. Several replacements are not a reason to split. Edit one part as a trial, then the others with the same settings and the same replacement pictures. Where the model takes a start or end frame together with the source, one edited frame at each cut, used by both neighbouring parts, makes the joins smoother.
- **New speech:** it replaces the words of the person on screen. Write the full text and keep its length close to the original. With several speakers, check the live options before promising which one changes.
- **Extending:** the length is only the new footage after the last frame. Check in the result whether it includes the original or has to be joined to it, and say which.
- The result is newly generated video. Small differences outside the changed item are possible.
