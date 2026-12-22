---
name: remake-video
description: Make a new video modelled on one you have, shot fresh with your own product, people or story. Use for "clone this viral video for my brand", "my own version of this TikTok", copying its structure and pace. Not for the same footage with a swap (use edit-existing-video) or finding a reference (use find-viral-videos).
---

# Remake a video

Deliver a newly generated video that follows what made the reference work. What the user asks for outranks the defaults in this skill.

When calling any Topview tool during this skill, include `topviewSkill: "remake-video"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- When this app can show web pages beside the conversation, such as an in-app browser, open the project there, visible to the user, as soon as it exists and before you reply: a Canvas once created, a Board after the first submission (`boardUrl`). Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## First, separate two requests

- "Make a new video like this one for my product": this skill.
- "Replace the bottle in this video", same shots and timing: `$edit-existing-video`. This includes putting the user's product or person into a short viral clip they have as a file, which Video Recast does there, and ad versions of one clip with each product, presenter or place swapped in, which Ad Remake does there.

If the message could mean either, ask once: "Do you want a new video in this style, or this same footage with something replaced?"

Several openings on one ad belong to `$ad-hook-variants`. No reference chosen yet: `$find-viral-videos`. Only a person's moves, such as a dance, copied onto someone from a picture in one clip: `$quick-image-or-clip`.

## Steps

1. **Get the source.** The footage itself must be in Topview; follow [media inputs](references/media-inputs.md). A link is not enough: for a TikTok link, or a video just found with `$find-viral-videos`, download the file and upload it yourself, as "Links" there describes, and do not ask the user to save it. When no file can be had, offer to build the plan from their description, and say it is based on the description. Ask in the same message for what the new version cannot do without, and only for what is missing:
   - a product: clear photos, and one of every state the video shows, such as open, folded or poured;
   - a place people visit or a service they book: the name, the area, the offer, how to book, and a photo of the inside or of the work;
   - an app: one screenshot for each feature the source shows.
2. **Choose how close** with [closeness and breakdown](references/closeness-and-breakdown.md): same style with new content, or same structure and shots with declared replacements.
3. **Break it down**: length, shots, opening, speech, pace, style. Mark what you observed and what you infer. If the user swaps the source video later, break down the new one and plan again; nothing from the old one carries over. If you cannot view or hear the video here, say so and ask for the transcript and shot notes.
4. **Write the new version** in full, with every spoken line and, for an ad, the words on screen, and beside it what is kept and what is replaced. For an ad, follow [ad script craft](references/ad-script-craft.md), and mark each selling point the user gave as shown, only said, or left out; the most important one is shown. Match the source's words a second ([long clips](references/long-clips.md)). For a visit or a booking, the close says where and how. Keep the length of the source unless the user names one; if you suggest a shorter cut, say what it leaves out and give the price of both.
5. **Put the shot plan on the Canvas, and give the outline in the reply** ([cost and approval](references/cost-and-approval.md)): length and number of shots. Include the reference video in the estimate, because it can change the price.
6. **Produce on a Canvas** with [Canvas production](references/canvas-production.md); see [module routing](references/module-routing.md). Closeness and breakdown covers which reference each clip uses.
7. **Check** against the kept and replaced lists, then deliver. Look for anything left over from the source: its brand, logo or packaging, and platform elements such as a username or a progress bar. Put each new shot beside the same shot of the source. Check that the number of people is as planned, and read every word and number on screen and on the product, zoomed in. When a shot that was made as its own clip is wrong, make only that clip again, not the whole video. Usually leave the reference video out of it, so that nothing from the source comes over.

## Do not

- Promise frame-accurate matching.
- Drop the speech from a video that depends on speech.
