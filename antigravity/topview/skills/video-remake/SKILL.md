---
name: video-remake
description: Remake a reference video, ad or viral clip, match its shots or style, swap a person, face, product or background in footage, or copy a video's motion onto a photo. Use for "make my version of this TikTok", recasts and motion transfer. For trims or extensions use edit-existing-video.
---

# Remake a video

If the user has not given a video and topview_open_video_remake is available, open that card first, then end the turn.

This file is only the entry. The method is the published Topview MCP Skill, which has the same name, `video-remake`. Opening this file does not count as reading it. Keep the user's goal, constraints and chosen workspace. When a Topview tool accepts attribution, include `topviewSkill: "video-remake"` at the top level of its arguments for usage statistics.

## Read the method before planning or choosing a tool

1. For each new remake call `search_skills` with `{"req":{"skillName":"video-remake"}}`. Select the exact published match. Call `read_skill` with its `req.skillId` and numeric `req.version` to read the main instructions.
2. Follow the returned instructions. For a multipart Skill, use the returned `itemId` in `req.itemId` to read the sections and guides relevant to this step at the same ID and version. If the method delegates a step to another library Skill, look up that Skill by its exact name and follow its returned version for that step. Use that version for revisions to this task. Reuse instructions already read. If `status=offline`, repeat the exact search and read the current version. If the method is still unavailable, explain the blocker and stop before generation.
3. Apply this even for an explicit tool, a precise swap, a welcome shortcut or a video chosen after research. Skip the template picker. A selected reference or a request to skip suggestions does not replace the method lookup.

## Scope

- There has to be a video to follow or to change. A new ad from a product with no such video goes to `$product-video-ads` or `$ugc-video-ads`.
- Finding or analyzing videos alone belongs to `$find-viral-videos`. Continue here once the user wants their own version of a specific video.
- A simple trim, join, extension, dialogue change, cleanup or upscale goes to `$edit-existing-video`. A still-image swap goes to `$edit-existing-image`, ordinary photo animation to `$quick-image-or-clip`. Changes to the user's own finished ad (hook, person, background, product or lines, in one ad or several versions) go to `$ad-multiplier`.
- For a status check, look up the existing task with `$continue-topview-work`. Keep production revisions with the current remake.
- In an Ads Studio project, make it in the project's Canvas or Board and keep the record there: follow `$operate-topview-ad-studio`. The method still comes from the published Skill.

## Carry out the selected method

- Resolve the reference and replacement assets with [media inputs](references/media-inputs.md). Inspect the actual footage and audio before describing shots. For a link or a research result, obtain the video when possible. If inaccessible, ask for the file in chat. Ask only for missing inputs. Recheck the source if it changes.
- Use the Skill's treatment and technique. Preserve each requested change and what must stay the same. Respect the project's [workspace](references/module-routing.md). Show it beside the conversation before your first reply about it, signed in, as [workspace view](references/workspace-view.md) describes; the `cua_repl` tool is a browser for this. Consult [replacement and motion tools](references/replacement-tools.md), [Board production](references/board-production.md) or [Canvas production](references/canvas-production.md) for the place this user's work is made.
- For new shots use [video prompts](references/video-prompt-notes.md), [long clips](references/long-clips.md) and, for ads, [script craft](references/ad-script-craft.md) and [ad formats](references/ad-formats.md) as needed. Use [interactive review](references/interactive-cards.md) for a multi-step plan. Preserve the [cost and approval](references/cost-and-approval.md) rules before paid work. Reading a Skill or approving a plan never authorizes spending.
- Check the result against the [reference and requested changes](references/closeness-and-breakdown.md), including sound and on-screen text. Deliver each agreed version. For a retry, check the original task and follow the same method for any alternative.
- **When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: video-remake`.
- **When something is turned down, find out what is wrong before you make anything new.** If the user gives no reason, such as "I don't like it, make it again", look at the result, name two or three things that may be wrong, ask which one it is, and end the turn. Do not choose the fault yourself, and give no new plan or price yet. Once the fault is known, read "Another try" in [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md): it lists what to change for each fault, and what to do after two tries with the same fault.
