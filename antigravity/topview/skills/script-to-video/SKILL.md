---
name: script-to-video
description: Turn an idea, script or article into a finished video of 30 seconds to 10 minutes, made from new scenes. Use for "turn my script into a video", explainers, brand films and animated stories. Not for a series (use topview-drama-studio), a product ad (use product-video-ads) or one clip (use quick-image-or-clip).
---

# Script to video

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver a complete multi-scene video that covers what the user wrote. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "script-to-video"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A series, episodes, or a novel adapted into drama: `$topview-drama-studio`
- An ad that sells one product: `$product-video-ads` or `$ugc-video-ads`
- One short shot: `$quick-image-or-clip`
- One presenter speaking the whole script to camera: `$avatar-video`
- Sketching a layout, or one place reused across scenes as a 3D world: `$sketch-and-3d-scenes`
- Longer than 10 minutes: plan chapters with [module routing](references/module-routing.md)

## Only the next shot

When the user has a story under way and asks for one more shot, or only for its prompt, skip the steps below. Read [film prompts](references/film-prompts.md), write that one shot, and show it. Everything the user described happens in it; no spoken line and no event is added, and an idea for one goes below the prompt as an offer. Then stop. Make it only when they ask, after [cost and approval](references/cost-and-approval.md).

## Steps

1. **Fix the goal.** Audience, purpose, length, ratio, language, and whether the script is final. A final script is kept word for word. An idea or article is turned into a script for approval. Ask at most three questions, with suggested answers.
2. **Plan the scenes.** For writing alone, deliver the text and stop. Make everything where [module routing](references/module-routing.md) says. Reuse the existing project or create one named after the work and open it beside the conversation ([where things are shown](references/workspace-view.md)). Write the script and the scene plan onto it as text cards, following [formats and scene plan](references/formats-and-scene-plan.md) and [Canvas production](references/canvas-production.md). If the text is longer than the requested length, mark on the cards what would be cut and let the user decide; never shorten it silently.
3. **Decide the sound now**, because it changes every clip: people speaking on camera, voice-over in each clip, or one narrator track placed on the Canvas timeline. Canvas production explains what each can deliver. To let the user compare voices on one short line first, follow "Choose a voice by ear" in `$music-and-voiceover`. Captions and transitions cannot be added here: when the user wants them, say so in the plan and give the caption text with its times.
4. **Review the scene plan once.** Show a concise video brief with the timed scenes and lines. Group a long script into sequences and leave the detailed script on the Canvas. After creative approval confirm the estimated total for the full request once ([cost and approval](references/cost-and-approval.md)).
5. **Set the look.** Bring in the user's material with [media inputs](references/media-inputs.md). Make one image for each recurring person, place or object with [film prompts](references/film-prompts.md), starting with the most used. Get the first one approved before the others.
6. **Test one scene** that contains the hardest requirement, such as the main character speaking. Show it, end the turn, and make the rest within the approved total once the user has seen it and answered.
7. **Produce in scene order.** Keep the state of each scene on its card: finished, failed or waiting. In the conversation, one or two sentences per checkpoint, with the new picture when there is one.
8. **Join, export and check** the whole video for story coverage, continuity and complete lines. Join it yourself, with music and narration on the timeline, and deliver one file. Add it to the Canvas as well: `create_topview_canvas_media_node` with the export's `outputUrl`, titled as the finished film.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: script-to-video`.

## Do not

- Compress a multi-scene script into one short clip because that is easier.
- Start all scenes before one has been seen.
- Present generated pictures as real footage of events, places or people in factual videos.
