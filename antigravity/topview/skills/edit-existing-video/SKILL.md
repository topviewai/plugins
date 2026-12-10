---
name: edit-existing-video
description: Change something in a video you already have, or join clips into one. Use to swap a product, person, outfit or background, make ad remakes, redo one moment, extend a clip, add lip-synced speech, add or remove music, or sharpen it. For a new video inspired by another use remake-video; for stills use quick-image-or-clip.
---
# Edit an existing video

Deliver the same video with only the named change, or the user's clips joined in the order they want. What the user asks for outranks the defaults in this skill.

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

1. **Find the footage** with [media inputs](references/media-inputs.md), or select an existing Topview result. Collect a clear picture of each replacement.
2. **Write the change list**: "In the source → in the result", one row per change, and "Everything else stays". Each replacement must match something visible in the source. If the user swaps the source video later, write the list and the plan again from the new one.
3. **Choose the route** below. Work where the footage already is, because results do not move between a Board and a Canvas by themselves ([module routing](references/module-routing.md)).
4. **Check that it can be done.** Read the live options of that route. The model must accept the source video and cover its length. If nothing available accepts it, stop and say so. Do not rebuild the clip from a still and call it an edit.
5. **Show the change list and get the yes** ([cost and approval](references/cost-and-approval.md)). Offer a draft only when the live options advertise it.
6. **Make one version.** Keep the prompt short: the source controls shots, action, camera, timing, light and background; each image controls only the listed item; ignore the backgrounds of the images.
7. **Check** the start, middle and end: change applied everywhere, nothing else changed, hands and contact points natural. Deliver and note any frame that needs attention.

## Routes

| Change | Footage on a Board | Footage on a Canvas |
|-|-|-|
| Product, object, outfit, background or style | Clip edit, with the time range to change | `video_edit` with `reference_video` and one `reference_image` per item |
| The person | Clip edit with a picture of the new person | `video_recast` (fixed tool `portal_canvas_recast_video`) with the new person's picture |
| One moment only | Clip edit between two times | Not direct: edit the whole clip, or use a copy on a Board |
| Continue after the end | Extend | `video_edit` in `extend` mode |
| New words, same speaker | Lip sync | Not available |
| Music out, voices kept | Remove music | Not available |
| Music or narration added under it | Not direct: make the track with `$music-and-voiceover`, then bring the video and the track into a Canvas | A `music` card on the same Canvas, then place it under the picture as [Canvas production](references/canvas-production.md) describes |
| Higher resolution | Upscale | Upscale |

Board routes are in [Board functions](references/board-functions.md), and [Board production](references/board-production.md) covers submitting and lost responses. Canvas routes follow [Canvas production](references/canvas-production.md).

On a Canvas, if the chosen `video_edit` model advertises `omniReferenceTaskType`, set `edit` for a change inside the footage and `extend` to continue it, as the Seedance 2.5 notes in [Canvas production](references/canvas-production.md) describe. Every part of a split edit stays `edit`, and each part edits its own stretch of the source, never the result of the part before. A model without that setting, such as Topview T1, takes the source as `reference_video` in its `video_edit`; tell the user that timing may shift. Seedance 2.5 without the setting cannot edit or extend: offer another model rather than sending a plain new clip.

If the file is not in Topview yet, pick the route first and have it added there: a Board for speech, music, one moment or resolution; either one for a replacement. For a replacement in a file of up to 30 seconds, Ad Remake and Video Recast below are often simpler.

## Ad Remake and Video Recast

These two keep the source's timing and framing and replace what the user names. They take files uploaded as file IDs ([media inputs](references/media-inputs.md)), so they suit a video file of 4 to 30 seconds on the user's computer; a Board or Canvas video can be downloaded and uploaded the same way.

| Tool | Best for | Give it | `taskType` to estimate and follow |
|-|-|-|-|
| `topview_ad_remake` | Ad versions, one video per replacement, such as each product colour, presenter or place | `sourceVideoFileId`; `replacements`, each an `instruction` such as "the woman in the red jacket becomes the man in Image1" with its `imageFileIds`; `resolution` | `omni_reference` |
| `topview_video_recast` | One version with a person, product, object or background swapped (`mode: "objectSwap"`), or people from pictures taking over the source's moves (`mode: "motionTransfer"`) | `boardId` of a Board the user can edit; `videoFileId`; `sourceDuration`; 1 to 30 `referenceImageFileIds` in order; `resolution` of 720 or 1080; optional `prompt` naming `<<<Video1>>>` and `<<<Image1>>>` | `video_recast` |

1. **Measure the source** first: length and frame size. Over 30 seconds, use the routes above, or cut a part of up to 30 seconds as "Preparing a file" in [media inputs](references/media-inputs.md) describes once the user agrees which part.
2. **Write the change list for each version** as in step 2, and the number of versions. Several photos of the same replacement belong to one version; different replacements are different versions.
3. **Estimate.** Video Recast: `taskType: "video_recast"` with `sourceDuration` and `resolution`. Ad Remake: `taskType: "omni_reference"` with the `model` from `topview_get_generation_config` (`type: "video"`, `taskType: "omni_reference"`), the `resolution`, the source length as `duration` and `hasReferenceVideo: true`, multiplied by the number of versions. Offer 720 or 1080, whichever is nearest to the source's shorter side.
4. **Show the versions and wait for the yes.** Then upload the files and submit one call per version.
5. **Follow each task** with `topview_query_task` and its `taskType` until it ends; a finished middle stage is not the end. Show an Ad Remake result with `topview_show_ad_remake_result` and its `taskId`. A timeout is not a failure: check the task before starting anything new.
6. **If Ad Remake refuses or fails,** Video Recast with `objectSwap` and the same settings is the fallback. Say so, and ask again only if the user approved a price and the fallback costs more.

## Joining clips

Whole clips can be joined in order; nothing has to be generated. Agree the order, bring every clip onto one Canvas with [media inputs](references/media-inputs.md), then follow "Join and export" in [Canvas production](references/canvas-production.md). Say first that clips are used at full length with hard cuts. If one has to be shorter, the user trims it in the web editor.

## Limits to state before paying

- **Length:** set the output to the source length rounded up to a whole second, within the model's limits. The result can be a fraction of a second longer; trimming it is done in the web editor. A source shorter than the model's minimum cannot be edited as it is.
- **Longer than the model accepts:** on a Board, edit one time range after another if the options allow the full source. Otherwise split it first, as "Preparing a file" in [media inputs](references/media-inputs.md) describes, or ask the user to: the fewest parts that fit, of similar length, with no very short last part. Several replacements are not a reason to split. Edit one part as a trial, then the others with the same settings and the same replacement pictures. Where the model takes a start or end frame together with the source, one edited frame at each cut, used by both neighbouring parts, makes the joins smoother.
- **New speech:** it replaces the words of the person on screen. Write the full text and keep its length close to the original. With several speakers, check the live options before promising which one changes.
- **Extending:** the length is only the new footage after the last frame. Check in the result whether it includes the original or has to be joined to it, and say which.
- The result is newly generated video. Small differences outside the changed item are possible.
