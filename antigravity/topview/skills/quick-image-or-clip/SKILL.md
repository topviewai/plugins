---
name: quick-image-or-clip
description: Make one new image, animate a photo or turn text into a short clip. Use for posters, wallpapers and single shots. For changes to a picture the user already has use edit-existing-image. For ad images use image-ads. For motion copied from a video use video-remake. For video edits use edit-existing-video.
---

# Quick image or clip

For a direct image or clip request follow [interactive cards](references/interactive-cards.md). Keep the supplied instructions and skip creative review.

Deliver one good result quickly, saved where [module routing](references/module-routing.md) says this user's work is made. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "quick-image-or-clip"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A change to a picture that already exists, including one just made here: `$edit-existing-image`
- A real product must stay accurate: `$product-photos` for stills, `$product-video-ads` for ads
- An ad picture with a headline, offer or button, for a feed, a story or a banner: `$image-ads`
- A reference remake, video swap or copying moves from a video onto a photo: `$video-remake` reads the MCP Skill `video-remake` first.
- Trimming, extending or adding speech to a finished video: `$edit-existing-video`
- Several clips of one story, such as a shot list or the next scene, or longer than one generation: `$script-to-video`
- A scene from a drama series: `$topview-drama-studio`
- A presenter speaking a whole script to camera: `$avatar-video`
- A whiteboard sketch, a 3D world or a 3D stage: `$sketch-and-3d-scenes`
- Music, a voice-over or a sound effect: `$music-and-voiceover`

## Steps

1. **Settle the deliverable**: image or clip, ratio, length, and any picture to start from ([media inputs](references/media-inputs.md)). Do not interview the user for a simple request; choose sensible values and state them.
2. **Write the prompt.** If the user supplied a final prompt, use it unchanged. For a second shot of the same story, read [film prompts](references/film-prompts.md) before you write it. Otherwise describe the subject, setting, light, framing and style; for a clip add one clear action and one camera move, and the sound. Write what the camera would record: what the body does and where the light comes from, not a mood word, and leave out words that only praise the picture, such as "stunning" or "4K". For speech, write the exact line, and the delivery next to it. A clip with several shots gets one block per shot, with its framing, one camera move and one event, and the cut named; on Seedance 2.0 number the shots and leave out the seconds, which it does not follow. A clip longer than about 15 seconds needs a timeline of shots: follow [long clips](references/long-clips.md).
3. **Confirm the settings and price.** A single operation only needs [generation approval](references/cost-and-approval.md). If the user asked for "the cheapest", compare estimates, name one, and quote only that one.
4. **Make and show it** with [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md).
5. **Offer one next step**, such as animating the finished image. It can be used directly, without an upload.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: quick-image-or-clip`.

**When something is turned down, find out what is wrong before you make anything new.** If the user gives no reason, such as "I don't like it, make it again", look at the result, name two or three things that may be wrong, ask which one it is, and end the turn. Do not choose the fault yourself, and give no new plan or price yet. Once the fault is known, read "Another try" in [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md): it lists what to change for each fault, and what to do after two tries with the same fault.

## Ready-made looks

When the user wants a template or a proven look, list them with `topview_list_board_inspiration_collections` and `topview_list_board_inspirations`, free of charge, and offer two or three that fit. Read the chosen one with `topview_get_board_inspiration`, show it with its preset settings, and then quote it like any other generation. For only a style, camera move, light or composition, `topview_list_creative_presets` lists official presets whose prompt text can be added to the user's prompt.

## Animating a photo

- Keep the person, product and composition; describe only what moves and how the camera behaves.
- Write the motion in three layers: what the subject does, what the surroundings do (hair, cloth, steam, water, light), and what the camera does. One action and one camera move, each with a speed word such as "slow" or "gentle".
- Say what stays still: the face, the shape of the product, any text in the picture. Name the last moment, such as a hold on the final pose.
- For a portrait or a product, small motion looks more real than large: a blink, a breath, a slow move in.
- For a loop, ask for motion that repeats, such as water, steam or a sway, and use the photo as the last frame too when the model accepts one.
- Use a second picture as the last frame only when the chosen model's options accept it.
- A very short request may be below the model's minimum length. Say so, use the minimum, and place the action in the seconds the user asked for.

## Several at once

Several pictures or clips are made together, in the same place, after the user approved the list. Variations of one prompt are an output count. Neither is a way to compare model prices. A series in one style or layout, such as many illustrations in one look or one template with another subject each time, follows [image sets](references/image-sets.md): one sample first, then the list, then redos for only the weak ones.
