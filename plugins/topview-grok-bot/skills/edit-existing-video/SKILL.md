---
name: edit-existing-video
description: Edit existing footage. Trim, join, extend, fix a time range, change speech, clean up music, remove objects, subtitles or logos, upscale or adjust color. For a reference remake, video swap, recast or motion transfer use video-remake. For platform resizing use adapt-ads-for-platforms.
---
# Edit an existing video

Deliver the same video with only the named change, or the user's clips joined in the order they want. What the user asks for outranks the defaults in this skill.

When calling any Topview tool during this skill, include `topviewSkill: "edit-existing-video"` at the top level of the tool arguments for usage statistics.

For a reference remake, recast, video swap or motion transfer, use `$video-remake` first. It reads the published MCP Skill `video-remake` before any tool choice. This includes an ad with one version per replacement. Keep ordinary edits here.

Inside an Ads Studio project, edit in its project Canvas or project Board: follow `$operate-topview-ad-studio`.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- Editing a still picture: `$edit-existing-image`
- The next shot of a story, when it is a new shot and not more of the same one: `$script-to-video`
- The same ad with other openings: `$ad-multiplier`
- One finished ad in other shapes, with covers and texts for each platform: `$adapt-ads-for-platforms`
- Transitions and captions: neither these tools nor the Canvas web editor can add them. Say so at the start and give the caption text with its times. Trimming, sound levels and music go on the Canvas timeline ([Canvas production](references/canvas-production.md)).

## Steps

1. **Find the footage** using [media inputs](references/media-inputs.md) or an existing Topview result. For a join, verify the clips and their order.
2. **Write the change list.** Preserve everything outside the requested change. If the source changes, inspect the new footage and revise the list.
3. **Choose the route.** Work where the footage already is. A new upload goes where [module routing](references/module-routing.md) says this user's work is made. When that place cannot make the change, say so in one sentence and ask before using the other.
4. **Check that it can be done.** Read the live options of that route. The model must accept the source video and cover its length. If nothing available accepts it, stop and say so. Do not rebuild the clip from a still and call it an edit.
5. **Show the change list and get the yes** ([cost and approval](references/cost-and-approval.md)). Offer a draft only when the live options advertise it.
6. **Make one version.** Specify the exact change and time range. Preserve the rest of the source.
7. **Check** the start, middle and end: change applied everywhere, nothing else changed, hands and contact points natural. A film exported from the Canvas timeline also goes back on the Canvas: `create_topview_canvas_media_node` with its `outputUrl`, titled as the finished film. Deliver and note any frame that needs attention.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: edit-existing-video`.

**When something is turned down, find out what is wrong before you make anything new.** If the user gives no reason, such as "I don't like it, make it again", look at the result, name two or three things that may be wrong, ask which one it is, and end the turn. Do not choose the fault yourself, and give no new plan or price yet. Once the fault is known, read "Another try" in [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md): it lists what to change for each fault, and what to do after two tries with the same fault.

## Routes

| Change | Footage on a Board | Footage on a Canvas |
|-|-|-|
| Color or style adjustment within the original footage | Clip edit, with the time range to change | `video_edit` with `reference_video` |
| One moment only | Clip edit between two times | `video_clip_edit` with `clipStartSec` and `clipEndSec`; the rest of the clip stays as it is |
| Continue after the end | Extend | `video_edit` in `extend` mode |
| New words, or the same words in another language, same speaker | Lip sync; write the translated line yourself and confirm it | Not available |
| Burned-in subtitles, captions or a logo removed | Remove burned-in subtitles or a mark ([Board functions](references/board-functions.md)). To keep other subtitles, look at one frame and submit one box with `watermarkMode` `inside_region`, or `outside_region` to protect the subtitle area | `video_remove_watermark` |
| An object removed | Clip edit, with a prompt naming the object | `video_edit` with a prompt naming the object |
| Only one stretch kept (trim) | Not direct: ask to bring it into a Canvas | `trim_clip` on the timeline, free; or `extract_video_clip` for a separate card |
| Music out, voices kept | Remove music | `audio_separation` with `mode` `vocals-only`; then mute the clip on the timeline and add the voice track at the same start |
| Music or narration added under it | Not direct: make the track with `$music-and-voiceover`, then ask to bring the video and the track into a Canvas | A `music` card on the same Canvas, then place it under the picture as [Canvas production](references/canvas-production.md) describes |
| Higher resolution | Upscale | Upscale |

**New words with lip sync.** Before quoting, look at the source: one face per shot, facing the camera, mouth not covered, no line running across a cut, no loud music under the voice. Say in the plan which of these fails. For another language, keep each translated line close to the original's length and keep the opening line at the opening. Say that on-screen text, burned-in subtitles, the logo and the end card stay in the original language. Name each file with its language, such as `A1 9x16 TikTok ES`.

Board routes are in [Board functions](references/board-functions.md), and [Board production](references/board-production.md) covers submitting and lost responses. Canvas routes follow [Canvas production](references/canvas-production.md).

On a Canvas, if the chosen `video_edit` model advertises `omniReferenceTaskType`, set `edit` for a change inside the footage and `extend` to continue it, as the Seedance 2.5 notes in [Canvas production](references/canvas-production.md) describe. Every part of a split edit stays `edit`, and each part edits its own stretch of the source, never the result of the part before. A model without that setting, such as Topview T1, takes the source as `reference_video` in its `video_edit`; tell the user that timing may shift. Seedance 2.5 without the setting cannot edit or extend: offer another model rather than sending a plain new clip.

## A shot missing between two shots

1. Take the last frame of the shot before and the first frame of the shot after. On a Canvas `capture_video_frame` makes them; otherwise follow "Preparing a file" in [media inputs](references/media-inputs.md).
2. Compare the two frames and list what has to match: the clothes, what each hand holds, who stands where and the light. If they differ in something that cannot change on camera, say so before paying.
3. Make one clip with `image_to_video`: the first picture as `start_frame`, the second as `end_frame`, on a model that accepts both. Write the list from step 2 into the prompt.
4. Deliver only this shot. When the other two are on a timeline, put it between them and leave them unchanged.

## Joining clips

Whole clips can be joined in order; nothing has to be generated. Agree the order, bring every clip onto one Canvas with [media inputs](references/media-inputs.md), then follow "Join and export" in [Canvas production](references/canvas-production.md). Say first that the joins are hard cuts. If one has to be shorter, trim it on the timeline.

## Limits to state before paying

- **Length:** For routes that need a manual whole-second duration, round up only within the model's limits. The result can be a fraction of a second longer; trim it on the timeline. A source shorter than the model's minimum cannot be edited as it is.
- **Longer than the model accepts:** on a Board, edit one time range after another if the options allow the full source. Otherwise split it first, as "Preparing a file" in [media inputs](references/media-inputs.md) describes, or ask the user to: the fewest parts that fit, of similar length, with no very short last part. Several replacements are not a reason to split. Edit one part as a trial, then the others with the same settings and the same replacement pictures. Where the model takes a start or end frame together with the source, one edited frame at each cut, used by both neighbouring parts, makes the joins smoother.
- **New speech:** it replaces the words of the person on screen. Write the full text and keep its length close to the original. With several speakers, check the live options before promising which one changes.
- **Extending:** the length is only the new footage after the last frame. Check in the result whether it includes the original or has to be joined to it, and say which.
- The result is newly generated video. Small differences outside the changed item are possible.
