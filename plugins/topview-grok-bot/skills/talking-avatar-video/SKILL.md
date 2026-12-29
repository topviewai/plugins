---
name: talking-avatar-video
description: Make a talking-avatar video, where one presenter from a photo speaks a whole script to camera, from seconds to several minutes, in a chosen or cloned voice. Use for "make my photo read this script", digital humans, talking heads, courses and announcements. Not for ads with scenes and product shots (use ugc-video-ads).
---

# Talking avatar video

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver one presenter who speaks the user's whole script with matching lips and one steady voice. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "talking-avatar-video"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- An ad where a person shows the product in real places: `$ugc-video-ads`
- New words for a person in a video that already exists: `$edit-existing-video`
- A video with several scenes around the presenter: `$script-to-video`, and this skill for the speaking parts
- A character speaking in a drama series: `$topview-drama-studio`

[Module routing](references/module-routing.md) says where this user's work is made. In a Canvas use "Inside a Canvas video" below, also for one clip on its own; the steps here save to a Board.

## What you need

| Item | Where it comes from |
|-|-|
| Presenter | A sharp photo of one person facing the camera, head and shoulders, mouth visible. From the user, or designed as a picture with `portal_design_avatar` ([Board functions](references/board-functions.md)) and approved before use |
| Script | The user's text, kept word for word. From notes or an article, write it and get it approved: for the ear, in short sentences with one idea each and the main point early. About 150 English words make one minute |
| Voice | A voice from `topview_list_voices`, narrowed by `language`, gender and accent; or the user's own recording of the whole script; or the user's voice cloned with `topview_clone_voice` from a clean recording of at least several sentences |
| Captions | Optional. A style from `topview_list_captions` |

## Steps

1. **Collect** the photo, the script, its language and the voice. Ask only for what is missing. Look at the photo: it carries the whole video. It works best with the face sharp and evenly lit, nothing in front of it, the mouth closed and the shoulders in frame. A small face in a wide shot, sunglasses, a hand near the mouth, a strong filter or hard light from behind will show in the result; say so in one line of the plan, and go on unless the user offers a better photo. Suggest two or three voices that fit the language and the presenter, with their descriptions.
2. **Upload the files** that the task needs, as "Files for an avatar video" below describes: the photo, and the recording if the user speaks the script themselves.
3. **Estimate** with `topview_estimate_task_credits`: `taskType: "avatar_video"`, the `mode`, and `characterCount` of the script, or `duration` in seconds of the recording. When the user chose a Board, also pass its `boardId` for `avatar5`, which can lower the price. `offPeak` applies only to `avatar4` and `avatar4Fast`; offer it only when the user asked about cost and the estimate shows a saving.
4. **Confirm settings and cost** ([cost and approval](references/cost-and-approval.md)) for the presenter picture, voice, length, captions and mode. Recommend `avatar5` if available. A single clip needs no separate creative brief.
5. **Submit** `topview_avatar_video` with `templateImageFileId`, `mode`, and either `scriptMode: "text"` with `ttsText` and `voiceId`, or `scriptMode: "audio"` with `audioFileId`. Add `captionId` when chosen. `customMotion`, up to 600 characters, sets expression and gestures. Say what the presenter does and keep it small, for example "calm and friendly, looks into the camera, small hand gestures, nods at key points".
6. **Follow it** with `topview_query_task`, `taskType: "avatar_video"` and the `taskId`, waiting as [where things are shown](references/workspace-view.md) describes for where this conversation runs. Submitted is not finished.
7. **Check and deliver.** Where this app can play the video, listen first to the brand name, other names, numbers and units, and watch the mouth at the start and at the end. Say what you checked and what you could not. Then give the video link and its length. A video address is not a picture: give it as a link. To join it with other scenes, bring the file into that video's Canvas as [media inputs](references/media-inputs.md) describes.

**When the user accepts or turns down a picture or video**, such as "perfect", "use 2 and 4" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Silence or a yes to a price is no verdict. Where a tool takes `labels`, add `skill: talking-avatar-video`.

## Files for an avatar video

This task takes a file ID, so upload each file as "A task that asks for a file ID" in [media inputs](references/media-inputs.md) describes: `ta_upload_credential`, the PUT, then `ta_upload_check_file`. A Board item or a Canvas card cannot be passed in its place; a picture already in Topview, such as a designed presenter, is downloaded from its address first. Where an upload cannot run from this conversation, follow "If the upload fails" there.

For a cloned voice, upload the recording the same way (MP3 or WAV). Cloning is a separate paid step: estimate it with `taskType: "voice_clone"` and include it in the plan. Then `topview_clone_voice` with `originVoiceFileId` and a `name`, and follow it with `topview_query_task` and `taskType: "voice_clone"`. Use the new voice's ID as `voiceId`.

## Long scripts

Keep the whole script. If the submission refuses its length, split it at paragraph ends into parts of similar length, make every part with the same photo, voice, mode and settings, plan all parts together, and join them on a Canvas with [Canvas production](references/canvas-production.md).

## Inside a Canvas video

For work in a Canvas, when the presenter picture and a finished audio card of the speech are both on that Canvas, `portal_canvas_generate_avatar_video` makes the clip there. Read its inputs and price from `get_topview_canvas_generation_capabilities` for `avatar5`, and pass both cards through `inputs`; it takes no prompt. Otherwise use the steps above and bring the result into the Canvas.

## Do not

- Shorten or reword a final script, or drop lines to fit a price.
- Pass a Board or Canvas ID where a file ID is needed, or use a file ID before `ta_upload_check_file` returned `true`.
- Submit before the user said yes to the plan.
