---
name: set-canvas-or-board
description: Save where the user's ads get made from now on, Topview Canvas or Topview Board. Use when they say "always use a Board", "back to Canvas from now on" or "change my creation preference", or find the Canvas too complicated. Not for choosing where one ad gets made.
---

# Set Canvas or Board as the default

When calling any Topview tool during this skill, include `topviewSkill: "set-canvas-or-board"` at the top level of the tool arguments for usage statistics.

Where ads get made is one setting on the user's Topview account, `createIn`, for all their Ads Studio projects: `canvas`, `board` or `auto` (not chosen yet). Your own memory or a promise does not change it. Without the Topview tools, follow [Topview access](references/topview-access.md).

- **They said what they want from now on.** Their request is the choice, so save it: `list_topview_ad_projects`, then `update_topview_ad_project` with `createIn`, any `projectId` from the list, and the `reason` and `idempotencyKey` it requires. Nothing else in that project changes, so do not ask which one.
- **They only complained about the Canvas.** Read `createIn` with `get_topview_ad_project`. On `auto`, ask one question, whether their ads should be made in a Board from now on, wait, and save the answer (`canvas` when they want to stay). When it is already `canvas` or `board`, follow it and do not ask.
- **They have no project yet.** Say it is not saved yet and that you will save it with their first project.

Say it is saved only when the call returned `createIn`. They can also change it themselves: Production page, Creation preference (创作偏好).
