---
name: ad-multiplier
description: Change the user's own finished video ad - another hook, person, background, product or spoken lines - as one new ad or several versions to test. Use for "new hooks for my ad", "three versions of my ad", "A/B test this ad". Not for someone else's ad (use video-remake) or reading results (use scale-winning-ads).
---

# Ad Multiplier

This file is only the entry. The method is the published Topview MCP Skill, which has the same name, `ad-multiplier`. Opening this file does not count as reading it.

1. Call `search_skills` with `{"req":{"skillName":"ad-multiplier"}}`, then `read_skill` with the returned `req.skillId` and numeric `req.version`. Do this before you plan, price or choose a tool, also when the request already names every change.
2. Follow it, and read the pages it names with `req.itemId` at the same version. Its list of changes replaces the template and plan cards of [interactive cards](references/interactive-cards.md), and a swap in this ad stays here. If it is unavailable, search once more, then say so and stop before generation.
3. When a Topview tool accepts attribution, include `topviewSkill: "ad-multiplier"` at the top level of its arguments.

## Send elsewhere

- No finished ad yet: make one with `$ugc-video-ads` or `$product-video-ads`, then multiply it here
- Someone else's ad or video, made for the user's product: `$video-remake`
- Different reasons to buy or offers: `$ad-angles`
- Another length or a plain trim: `$edit-existing-video`; other platforms: `$adapt-ads-for-platforms`; still ads: `$image-ads`

Work in the user's [workspace](references/module-routing.md), shown as [workspace view](references/workspace-view.md) describes, with their files as [media inputs](references/media-inputs.md), under the [cost and approval](references/cost-and-approval.md) rules.
