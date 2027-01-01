---
name: adapt-ads-for-platforms
description: Get a finished video ad ready for each place it runs, with what happens in it unchanged. Use for "make this 9:16 and 1:1", covers, subtitles, on-screen text, end cards and post copy for TikTok, Instagram, Facebook or YouTube. Not for changing the video (use edit-existing-video) or still ads (use image-ads).
---

# Adapt ads for platforms

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver one version of the ad for each placement, with its cover and text, and an honest list of what still has to be assembled in an editor. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "adapt-ads-for-platforms"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- Swap a product, person or background in footage: `$video-remake`. Change speech alone: `$edit-existing-video`.
- Different openings or presenters to test: `$ad-multiplier`
- Pictures and video for a product page: `$product-listing-kit`
- There is no finished ad yet: `$product-video-ads` or `$ugc-video-ads`
- A still image ad in other shapes or languages: `$image-ads`

## What can be done where

| Here | In an editor |
|-|-|
| Crop a video to another shape | Subtitles, titles, price tags and logo on the video |
| Make the clip again in another shape from its hero frame | Transitions and animated text |
| Covers and end-card pictures | |
| Join clips in order, such as the ad and an end clip, and trim them | |
| Music, narration and sound levels on the Canvas timeline | |
| All texts, with times | |

Say this split in the plan, not at the end.

## Steps

1. **Settle the placements and the source.** Which platforms, which language, and which file is the approved one. Read its shape and length; do not guess them. Bring it in with [media inputs](references/media-inputs.md).
2. **Decide for each placement: keep, crop, make again or fill the sides** with [placements](references/placements.md).
3. **Review multiple placements once in a brief.** For one precise change proceed to settings and price. One short line for each placement: shape, method, cover. When the ad is on a Canvas, put the details, such as cover text, captions and post copy, on a text card there.
   - Crop: only a Canvas can; when this user's work is in a Board, ask first ([module routing](references/module-routing.md)). New clip: from a hero frame in the new shape, so it takes one still and one clip of the same length. Covers: one `image_edit` each, or a frame of the ad.
   - Costs follow [cost and approval](references/cost-and-approval.md): confirm the generation costs separately after creative review.
   - Put the subtitle file and the post texts in the same reply. They are free, so do not wait with them.
   - Wait for the yes before spending generation credits. Offer to begin with the most important placement.

   A free version made by this app is an extra, not the plan. Offer it only if one quick check finds a video tool already installed where your commands run, as "Two ways this can run" in [where things are shown](references/workspace-view.md) describes. Otherwise stop looking and stay with Topview.
4. **Make the pictures and clips.** For cropping see "Improve a finished item" in [Canvas production](references/canvas-production.md). Name in the plan what each crop must keep. Check that product, face and hands stay inside the frame in the whole clip, not only at the start, and that no burned-in text or logo near the old edges is cut. Make covers and the stills for each placement from the approved hero frame with `image_edit` ([Canvas production](references/canvas-production.md) or [Board production](references/board-production.md)), not from another placement's still.
5. **Write the texts** in the packaging sheet from the placements reference: subtitles, on-screen text with times, end card, headline and post text. Take the words from the approved script.
6. **Assemble.** Offer the route that fits, then give that route the files and the sheet:
   - Motion Studio on the Topview website, https://www.topview.ai/motion-studio-2.0, for animated text, product-launch style graphics and end cards. The user works there; this connection cannot start it.
   - The Canvas timeline, for a simple cut with music, as "Join and export" in [Canvas production](references/canvas-production.md) says. It has no on-screen text or subtitles.
   - This app's own video tool, if one is ready to use. Watch the result before calling it finished.
7. **Deliver** the files named as in the [ad record](references/ad-record.md), the texts ready to copy, and what is left to do in the editor.

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: adapt-ads-for-platforms`.

## Do not

- Call a version finished when its subtitles, logo or end card are still only on the sheet.
- Stretch a picture to fill another shape.
- Download, install or build a video tool, or open other programs on the computer, unless the user asks for it.
- Let a video model draw prices, legal text or a logo.
- Publish anything. The user uploads the ads.
