---
name: ugc-video-ads
description: Make creator-style video ads where a person shows and talks about the product. Use for "make a UGC ad for my serum", AI creators, unboxings, reviews and try-ons. Not for product-led ads (use product-video-ads), one presenter reading a script (use talking-avatar-video) or real creators (use find-influencers).
---

# UGC video ads

Deliver a believable phone-style ad: one person, one real place, the user's real product, and complete spoken lines. What the user asks for outranks the defaults in this skill.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- When this app can show web pages beside the conversation, such as an in-app browser, open the project there, visible to the user, as soon as it exists and before you reply: a Canvas once created, a Board after the first submission (`boardUrl`). Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- No person on camera: `$product-video-ads`
- Several versions of one ad: `$ad-hook-variants`
- Not sure what the ad should say, or several directions: `$ad-angles`
- Finding real people to work with: `$find-influencers`
- Copying the structure of an existing ad: `$remake-video`
- One presenter reading a long script to camera from a photo, without scenes: `$talking-avatar-video`

## Pick the format

| Format | Shape | Suits |
|-|-|-|
| Problem, then fix | Annoyance, product in use, visible result | Home, beauty, tools |
| First look | Opening the parcel, details, first use | Gadgets, gifts, fashion |
| Daily routine | Product inside a normal habit | Skincare, food, fitness |
| Honest comparison | Old way beside the new way | Products with a visible difference |
| Answering a question | Reads one doubt, shows the answer | Higher-priced or unfamiliar products |

## Steps

1. **Collect** the product photo ([media inputs](references/media-inputs.md)), the audience, the language and the claims that can be supported. Ask who the presenter should be only if it matters; otherwise propose one that fits the buyer.
2. **Write the script** with [ad script craft](references/ad-script-craft.md). Use everyday words, short lines and one idea. Show the product within the first three seconds. Write every line in full, with tone and gesture.
3. **Choose where to make it** with [module routing](references/module-routing.md).
4. **Show the strategy line and the script together** and get the yes ([cost and approval](references/cost-and-approval.md)).
5. **Approve the hero frame before the video** ("Hero frame" in ad script craft). Here it is one still of the presenter holding or using the product, with the original product photo as the reference. Check the face, hands, product scale and label. This still costs less to redo than a video. When the same presenter will appear in several ads, design the person first with `avatar_design`, and for clothes use the try-on function ([Board functions](references/board-functions.md)).
6. **Make the video.**
   - One clip: [Board production](references/board-production.md), `image_to_video` from the approved still, choosing a model whose live options support speech. If none does, or the user needs a particular voice, make the clip first and add the speech with the lip-sync function in Board functions. Its quote is a second cost, so name it in the plan.
   - Longer: [Canvas production](references/canvas-production.md), with the approved still and product photo attached to every clip and the same voice description in each.
7. **Check and deliver.** Every line complete, lips and speaker match, hands natural, product unchanged. If only the speech is wrong, offer lip sync on the finished Board clip before a full redo. Report faults and one next step. When the ad belongs to a set, name it as in the [ad record](references/ad-record.md).

## When the user continues

The next message often belongs to another skill. Open that skill before answering, even if a few lines seem enough, and give everything its first reply asks for.

| The user then wants | Open |
|-|-|
| More openings or versions | `$ad-hook-variants` |
| Other platforms, shapes, covers or subtitles | `$adapt-ads-for-platforms` |
| A different message or several directions | `$ad-angles` |

## Presenter and honesty

- The presenter is generated. Never describe them as a real customer, and do not invent personal results or reviews.
