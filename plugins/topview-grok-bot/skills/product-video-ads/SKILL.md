---
name: product-video-ads
description: Turn a product photo or page into one finished video ad for TikTok, Reels or Shorts, led by the product. Use for "make a 15-second ad from this photo", promos, demos, launches, or only the script. Not for creator-style ads (use ugc-video-ads), several versions (use ad-multiplier) or ad ideas (use ad-angles).
---

# Product video ads

**Every time:**

1. **Attach the user's own product photo to every picture and clip that shows the product.** If a shot shows how the product is built, opened or worn, you also need a photo of the whole product and of that side. Ask for it; do not let the model guess.
2. **When people will appear, know the country and how they should look.** If the user has not said, ask once, with the plan.
3. **Try the hard shot first.** When the ad needs a difficult action, such as pouring, folding, putting something on or several hands at work, make that one clip before the others. If it fails twice, show the same point with a simpler action.
4. **Hand over one finished film.** Several clips are not the ad yet: joining them in order and exporting one file is part of the job. A greeting, an offer or a last line the user gave is in that film, spoken or readable, not only in your reply.
5. **Look at the label at full size** in the frame where it is largest, and compare it with the product photo letter by letter. Say what differs.
6. **When something is turned down and you do not know why, ask one question about what is wrong** before you make anything, and redo only that part.

Follow [interactive cards](references/interactive-cards.md) before writing the script. Offer templates only for an open direction. Keep a supplied script or treatment. For a direct clip with ready inputs skip the brief and hero-frame creation and go to step 6 after checking facts and references.

Deliver one ad in which the user's real product is recognisable and gives a buyer a reason to act. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "product-video-ads"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- A person talking to camera about the product: `$ugc-video-ads`
- Several versions of one ad: `$ad-multiplier`
- Not sure what the ad should say, or several directions: `$ad-angles`
- A finished ad for other platforms or shapes: `$adapt-ads-for-platforms`
- A video for an Amazon, Shopify or other product page: `$product-listing-kit`
- Make an ad like a specific video or replace a product in existing footage: `$video-remake` before offering ad templates.
- No product chosen yet: `$find-winning-products`
- Looking for ads to learn from first: `$find-viral-videos`

## Steps

The user may want only one part: the copy, the hero frame or the video. Do that part, and take what already exists as given. After a script on its own, offer to make it in one line, with what is still needed, such as the product photo.

1. **Understand the product.** Read the page or notes the user gave. List facts and claims with their source. Find the product photo with [media inputs](references/media-inputs.md), which also covers starting from a product link. Settle the [product facts](references/product-facts.md) that the shots will show, such as state, size, count and how it is used, and put them into every prompt with the product in it. Planning continues while the photo is missing.
2. **Make it where this user's work is made** ([module routing](references/module-routing.md)): [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md).
3. **Write the ad** with [ad script craft](references/ad-script-craft.md): one strategy line, then the full timed script with every spoken word. Follow the selected format or user instructions. If neither applies after the optional choice, use [ad formats](references/ad-formats.md), such as a demonstration, a before and after, or sound and texture without words, and follow its beats for the length. If market research or a video breakdown is already in the conversation, use its brief and say which finding shaped the opening and the proof.
   - Unless the script needs a second place, keep a short product-led ad in one place, with one light and one colour mood. Only the subject of each shot changes: the product, a detail, the texture, the use.
   - Without a speaker, alternate shots of the product with short shots of texture, ingredients or use, and end on the product.
4. **Review a multi-part production once** in a concise creative brief with the timed script. Wait for creative approval. Keep [generation approval](references/cost-and-approval.md) separate.
5. **Make the hero frame and get it approved** ("Hero frame" in ad script craft), with the original product photo as the reference.
6. **Make the video from it.**
   - Single clip from the approved hero frame, new or existing: `image_to_video` with the hero frame first. For a clip longer than about 15 seconds, write the timeline with [long clips](references/long-clips.md).
   - Several keyframes or joined clips: the hero frame is the main keyframe; derive the others from it, then one test clip, then the rest. Then join and export as "Join and export" in Canvas production describes. Words that must be exact, such as a greeting or an offer, go on a still that you have read letter by letter and that becomes the last shot.
7. **Check and deliver.** Use the checks in ad script craft. Report a visible fault such as a changed label; do not hide it. Give the result, the one figure that will judge it once it runs (three-second rate for the opening, hold rate for the middle, click rate for the close), and one useful next step, such as other versions or other platforms. When the ad belongs to a set, name it as in the [ad record](references/ad-record.md).

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: product-video-ads`.

## When the user continues

The next message often belongs to another skill. Open that skill before answering, even if a few lines seem enough, and give everything its first reply asks for.

| The user then wants | Open |
|-|-|
| More openings or versions | `$ad-multiplier` |
| Other platforms, shapes, covers or subtitles | `$adapt-ads-for-platforms` |
| A different message or several directions | `$ad-angles` |

## Do not

- Generate a look-alike when the product photo is missing. Offer the script, and ask for the photo.
- Split a short ad into several paid clips because it has a hook, body and close.
- Promise captions or transitions through this connection. Music, sound levels and trimming need the ad's clips on a Canvas timeline.
- Turn a request for one ad into a campaign. For several products make one ad first and repeat the approved approach.
