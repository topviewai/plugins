---
name: avatar-video
description: Make a video of a person talking, from a photo, an avatar or a cloned voice. Use for "make my photo read this script", talking avatars, digital humans, AI presenters, talking heads, courses, announcements, street interviews and vlogs. Not for ads that show a product (use ugc-video-ads).
---

# Avatar video

This file is only the entry. The method is the published Topview MCP Skill, which has the same name, `avatar-video`. Opening this file does not count as reading it. Keep the user's goal, exact script and chosen workspace. When a Topview tool accepts attribution, include `topviewSkill: "avatar-video"` at the top level of its arguments for usage statistics.

## Read the method before planning or choosing a tool

1. For each new video call `search_skills` with `{"req":{"skillName":"avatar-video"}}`. Select the exact published match. Call `read_skill` with its `req.skillId` and numeric `req.version` to read the main instructions.
2. Follow the returned instructions, including what to ask the user and which prices to show. Read the pages this video needs, such as the street interview or the avatar model, with `req.itemId` at the same ID and version. If the method sends a step to another library Skill, look up that Skill by its exact name and follow it for that step. Use the same version for revisions to this video. If `status=offline`, repeat the exact search and read the current version. If the method is still unavailable, explain the blocker and stop before generation.
3. Do this also when the prompt already describes every shot or names a tool. Skip the template picker. Do not move a street interview or a vlog to `$quick-image-or-clip` or `$script-to-video` because it is short or has two people: the method covers them.

## Send elsewhere

- An ad where a person shows the product: `$ugc-video-ads`
- New words for a person in a video that already exists: `$edit-existing-video`
- A video with several scenes around the presenter: `$script-to-video`, and this skill for the speaking parts
- A character speaking in a drama series: `$topview-drama-studio`

## Carry out the method

- Work in the user's [workspace](references/module-routing.md) and show it beside the conversation before your first reply about it, signed in, as [workspace view](references/workspace-view.md) describes; the `cua_repl` tool is a browser for this. Produce with [Canvas production](references/canvas-production.md) or the [Board functions](references/board-functions.md), and bring in the user's files as [media inputs](references/media-inputs.md) describes.
- Use [interactive review](references/interactive-cards.md) for a multi-step plan and keep the [cost and approval](references/cost-and-approval.md) rules. Reading a Skill or approving a plan never authorizes spending.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: avatar-video`.
