# Where to make it

## Board or Canvas is the person's setting, not a judgement about the task

- **One setting for their whole Topview account.** A Canvas, unless they chose a Board. The connection usually says which; `topview_get_create_place` reads it. If it cannot be read, use what they said in this conversation, otherwise a Canvas, and carry on.
- **Everything is made there, from the first single picture on.** Kind, number, length and complexity never change it, and work never moves to the other place on its own. Do not ask which one to use.
- **One piece of work stays together,** in one Canvas or one Board: a first picture, its clip, more versions and the finished ad.
- **They ask to make something in a Board or a Canvas:** save it with `topview_set_create_place`, use it now and from then on, and say so in one short sentence. "Only this time": use it without saving. Mentioning or asking about one changes nothing. Where the tool is not listed, use their choice for this conversation and do not say it is saved.
- **Work that continues in an existing Canvas or Board stays there,** also when they paste its link. That does not change the setting.
- **The place cannot do a job:** say so in one sentence and ask before using the other. Results are not copied between them automatically; follow `media-inputs.md`.

| Only a Canvas can | Only a Board can |
|-|-|
| Join clips, a timeline, export one finished video; put music or narration under a picture | Lip sync on a finished clip |
| Crop a clip to another shape, cut a time range out of it | Remove the music and keep the voices |
| Whiteboard sketch, 3D world, 3D stage, image layers | The fixed functions for try-on, ready product scenes, exact words in a picture, and a swapped person or face; in a Canvas `image_edit` does these jobs less exactly |

Talking-avatar videos, voice-overs and music made with their own tools are saved to a Board. In a Canvas make them with its own task types.

## Drama Studio, Ads Studio and very long videos

- **Series and episodes: Drama Studio,** for a recurring cast and episode continuity, including a teaser tied to an existing series and drama longer than 10 minutes.
- **An ongoing ad project: Ads Studio,** when it is connected here: the user names it, pastes a `Topview Ads Studio ref`, or wants one shared place per product for research, plans, ad tables, dashboards and the find → break down → remake loop. Use `$operate-topview-ad-studio`; it makes the media in the same Canvas or Board setting. After ad work made outside it, offer once to keep it in an Ads Studio project; if they decline, do not offer again in that conversation.
- **Longer than 10 minutes and not drama: chapters** of at most 10 minutes. Make the first one before planning the rest in detail.
- For writing or research alone use no workspace.

For a reference remake, video replacement or motion transfer, start in `$video-remake`; what it makes goes to the same place as everything else.

## When Topview is not connected

If the Topview tools are missing from this conversation, say that Topview is not connected here: the user turns the Topview plugin on or reconnects it, then starts a new conversation. Do not stand in with web pages or invented results.
