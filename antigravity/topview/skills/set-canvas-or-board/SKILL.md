---
name: set-canvas-or-board
description: Save where everything the user makes with Topview goes from now on, a Canvas or a Board. Use when they say "always use a Board", "make this in a Board", "back to Canvas from now on" or "change my creation preference". Not for "only this time" and not for opening an existing project.
---

# Set where things are made

When calling any Topview tool during this skill, include `topviewSkill: "set-canvas-or-board"` at the top level of the tool arguments for usage statistics.

Images, videos and audio are made in one place, set once for the user's whole Topview account and shared by every conversation, agent and Ads Studio project: a Canvas until they choose a Board. Your own memory or a promise does not change it. Without the Topview tools, follow [Topview access](references/topview-access.md).

- **They want something made in a Board or a Canvas, or say where from now on:** `topview_set_create_place` with `place`. No project is needed and there is nothing to ask. Say in one short sentence that it is saved, only when the call returned the new `place`, then go on with their work there.
- **Only this time:** use that place and do not save.
- **They only complain about one, or ask about it:** change nothing. Tell them in one sentence that everything can be made in the other from now on if they want.
- **They ask what it is now:** `topview_get_create_place`.

They can also change it themselves in Ads Studio: Production page, Creation preference (创作偏好).
