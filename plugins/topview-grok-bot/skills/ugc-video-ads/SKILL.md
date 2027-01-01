---
name: ugc-video-ads
description: Make creator-style video ads where a person shows and talks about the product. Use for "make a UGC ad for my serum", AI creators, unboxings, reviews and try-ons. Not for product-led ads (use product-video-ads), one presenter reading a script (use avatar-video) or real creators (use find-influencers).
---

# UGC video ads

Follow [interactive cards](references/interactive-cards.md) before writing the script. Offer templates only for an open direction. Keep a supplied script or treatment. For a direct clip with ready inputs skip the brief, but still make the UGC frame (step 5) unless the user supplied one, after checking facts and references.

Deliver a believable phone-style ad: one person, one real place, the user's real product, and complete spoken lines. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "ugc-video-ads"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- No person on camera: `$product-video-ads`
- Several versions of one ad: `$ad-multiplier`
- Not sure what the ad should say, or several directions: `$ad-angles`
- Finding real people to work with: `$find-influencers`
- Copying a reference ad or swapping the presenter in existing footage: `$video-remake` before choosing a template.
- One presenter reading a long script to camera from a photo, without scenes: `$avatar-video`

## Pick the format

| Format | Shape | Suits |
|-|-|-|
| Problem, then fix | Annoyance, product in use, visible result | Home, beauty, tools |
| First look | Opening the parcel, details, first use | Gadgets, gifts, fashion |
| Daily routine | Product inside a normal habit | Skincare, food, fitness |
| Honest comparison | Old way and new way, one above the other in 9:16 | Products with a visible difference |
| Answering a question | Reads one doubt, shows the answer | Higher-priced or unfamiliar products |

The beats of each format at about 15, 30 and 45 seconds, and what each one has to show, are in [ad formats](references/ad-formats.md).

## Steps

1. **Collect** the product photo ([media inputs](references/media-inputs.md)), the audience, the spoken language, the claims that can be supported, and the [product facts](references/product-facts.md) that will show on camera, such as its size in the hand, whether it is open or closed, and how it is used or worn. Ask who the presenter should be only if it matters; otherwise propose one that fits the buyer.
2. **Write the script** with [ad script craft](references/ad-script-craft.md) and [lines a person would say](references/creator-script.md), which has a worked example. Start from the situation in which this person would bring the product up, choose the first line as that file says, and build one thought through the ad: each line follows from the one before. Use everyday words, short lines and one idea, without piling on fillers such as "honestly" or "you guys". Show the product within the first three seconds. Write every line in full, with tone and gesture. By default the ad ends on the person recommending the product with it in hand, without an added logo end card.
3. **Make it where this user's work is made** ([module routing](references/module-routing.md)).
4. **Review a multi-part production once** in a concise creative brief with the timed script. Wait for creative approval. Keep [generation approval](references/cost-and-approval.md) separate.
5. **Make the UGC frame before the video**, always, also for a single short clip. It is one still that shows what the finished ad will look like: this person, this place, this light, filmed on a phone. It is caught out of the middle of the action, with the product in use, and not a person holding the product up beside the face. Follow [the UGC frame](references/ugc-frame.md) for the image model, which is not the usual default, for how to design the moment so that the picture looks caught and not posed, and for the check. Attach the original product photo as the reference. Show the picture and wait for the user's yes before paying for video, unless they asked you to go straight through. Skip it only when the user brings a frame of their own.
   - When the same presenter will appear in several ads, design the person first with `avatar_design`, and for clothes use the try-on function ([Board functions](references/board-functions.md)).
6. **Make the video from references.** Write the performance as actions, such as "holds the bottle up to the lens, glances down at it, then back at the camera", and the sound as the voice a phone records in that room.
   - **By default the frame is a reference, not the first frame.** Attach the approved frame and the original product photo, and say what each one controls: the frame gives the person, clothes, place, light and phone-camera look; the photo gives the product's shape, colour and label. The clip may open on another moment, framing or action of the script. How to send it and how to word it is in [the UGC clip](references/ugc-clip.md). Where to make it is in [module routing](references/module-routing.md), then [Canvas production](references/canvas-production.md) or [Board production](references/board-production.md).
   - **Follow [the UGC clip](references/ugc-clip.md)** for the video model, which is not the usual default, for one small feeling and one small action at a time, for the jump cuts, for the details that must not change, and for the check.
   - Use `image_to_video` with the frame as the opening picture only when the user wants the ad to start on exactly that picture, or when no offered model takes several references.
   - The model has to support speech in its live options. If none does, or the user needs a particular voice, make the clip first and add the speech with the lip-sync function in Board functions. Its quote is a second cost, so name it in the plan. To let the user compare voices on one short line first, follow "Choose a voice by ear" in `$music-and-voiceover`. Before quoting lip sync, look at the clip: one face per shot, facing the camera, mouth not covered, no line running across a cut, no loud music under the voice. If one of these fails, say so in the plan.
   - Longer than about 15 seconds: when one generation of an offered model covers the whole ad, make it as one clip with [long clips](references/long-clips.md). One person in one place is what a long generation does best: one face and one voice, with nothing to join.
   - Several clips that are joined: the approved frame and the product photo are attached to every clip, with the same voice description in each.
7. **Check and deliver.** Every line complete, lips and speaker match, hands natural, product unchanged, no acting bigger than the line; the brand name, the price and the numbers are said correctly. A studio look is a fault; slight overexposure, a colour cast, or the still frame of a propped phone is not. If only the speech is wrong, offer lip sync on the finished Board clip before a full redo. Report faults, the one figure that will judge the ad once it runs (three-second rate for the opening, hold rate for the middle, click rate for the close), and one next step. When the ad belongs to a set, name it as in the [ad record](references/ad-record.md).

**When the user accepts, turns down or just goes on with a picture or video**, such as "perfect", "use 2 and 4", "animate this one" or "the logo is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: ugc-video-ads`.

## When the user continues

The next message often belongs to another skill. Open that skill before answering, even if a few lines seem enough, and give everything its first reply asks for.

| The user then wants | Open |
|-|-|
| More openings or versions | `$ad-multiplier` |
| Other platforms, shapes, covers or subtitles | `$adapt-ads-for-platforms` |
| A different message or several directions | `$ad-angles` |

## Presenter and honesty

- The presenter is generated: never label them as a real customer or a real review. What they may say about using the product is in [lines a person would say](references/creator-script.md).
