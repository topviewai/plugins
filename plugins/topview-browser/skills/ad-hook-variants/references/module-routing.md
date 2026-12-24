# Where to make it: Board, Canvas, Drama Studio or Ads Studio

Route by deliverable. Explain a workspace choice when asked or when a limitation affects the result.

For a reference remake, video replacement or motion transfer, start in `$video-remake` and follow the published MCP Skill `video-remake` before choosing a workspace. Keep any explicit workspace choice where supported. Use the defaults below for other tasks.

## Decide in this order

1. **The user named a module.** Use it. Only if it cannot produce the deliverable, say why in one sentence and offer the nearest module that can.
   Otherwise continue in the existing project when relevant. For writing or research alone use no workspace. Count dependent operations regardless of input file count.
2. **It is an ongoing ad project → Ads Studio**, when Ads Studio is connected in this conversation. That is: the user names Ads Studio, pastes a `Topview Ads Studio ref`, or wants one shared place per product to keep ad research, plans, ad tables, dashboards and the find → break down → remake loop. Use `$operate-topview-ad-studio`; it makes the media through Board or Canvas and keeps the record in the project. A one-off ad, a script or a set of versions stays with the ad Skills and the rules below. Saying where their ads get made from now on ("always in a Canvas", "use a Board from now on") is a saved setting, whichever module they name: `$set-canvas-or-board`.
3. **Series and episodes: Drama Studio.** Prefer this for recurring cast and episode continuity, including a teaser tied to an existing series.
4. **It is a single result → Board.** One or two pictures or clips, a picture and its clip, another take of the same thing, several results that have nothing to do with each other, or one change to one finished video that is on a Board, such as new speech, a changed moment, a longer ending or a higher resolution. A video that one generation can cover also belongs here when its shot list and reference pictures are ready, even at 30 seconds with several shots: write the shots into one prompt. Read the longest clip from the selected model's live options; do not assume it. It is 15 seconds on some models and 30 or 45 on others. When the video is one continuous scene that the selected model cannot cover and another offered model can, offer that model in the plan: one generation has nothing to join.
5. **It is a project → Canvas, from its first picture.** Its results belong together, also when the user asks for them one by one or wants separate files. Any of:
   - several ads or versions for one campaign or product;
   - one story, short drama, trailer, music video or explainer in several clips, and the pictures of its people, places and key frames;
   - a set of pictures that must match, such as a product listing set, a picture book or game art;
   - a standalone two-minute short film including scripted fiction;
   - a finished length that no single generation covers, up to 10 minutes;
   - several clips joined into one video, however short the total;
   - a change to footage that is already on a Canvas;
   - the same people, places or products reused across several scenes.
6. **It is longer than 10 minutes and not drama → chapters.** Propose chapters of at most 10 minutes, each in its own Canvas, and make the first one before planning the rest in detail. Drama longer than 10 minutes becomes episodes in one Drama Studio project.

## Edge cases

| Request | Module | Why |
|-|-|-|
| One ad for one product | Board for one hero frame and the one clip made from it, Canvas for several keyframes or joined clips | An ad follows the same rules as any other video |
| A short ad, and the only product source is a web page | Canvas | A product card can bring the page's details and photos into the Canvas |
| A clip of 30 to 45 seconds in one place | Board if one selected model covers it in one generation, otherwise Canvas | One generation is simpler and has nothing to join |
| 20 seconds, but the chosen model stops at 15 | Canvas | Two clips must be joined |
| Four ad openings on one shared body | Canvas | Clips are joined and the body is reused |
| Several ad directions for one product | Canvas | One campaign stays together and can be compared side by side |
| A shot list, each shot wanted as its own file | Canvas | The shots tell one story and must match |
| A 30-second video with the shot list and reference pictures ready | Board if one selected model covers it | One generation, nothing to join |
| Three pictures for three different purposes | Board | They share nothing |
| A finished ad in another frame shape | Canvas | Cropping a video is a Canvas function |
| A standalone short film, no episodes | Canvas | One finished story within 10 minutes |
| An episode of a continuing story | Drama Studio | Cast and episodes stay reusable |
| "Make it cinematic" for a single product shot | Board | Style is not a reason to change module |
| One presenter from a photo speaking a script | Neither: a talking-avatar task | It needs no Board or Canvas; bring it into a Canvas only to join it with other scenes |
| A whiteboard sketch, a 3D world or a 3D stage | Canvas | They are Canvas cards |
| Music, a voice-over or a sound effect on its own | Board | Audio is saved to the Board; it joins a Canvas only for a video made there |

## Moving up

Work that started on a Board can grow. As soon as the next result belongs with an earlier one, such as the next scene or the second ad of a campaign, say in one sentence that you are moving to a Canvas, open one, place the finished results on it with `create_topview_canvas_media_node`, and make the rest there. Results do not move between modules automatically; follow `media-inputs.md` for what can be reused.

After ad work made outside Ads Studio, if Ads Studio is connected, offer once to keep it in an Ads Studio project so later rounds and results stay with the product. If the user declines, do not offer again in that conversation.

## When Topview is not connected

If the Topview tools are missing from this conversation, say that Topview is not connected here: the user turns the Topview plugin on or reconnects it, then starts a new conversation. Do not stand in with web pages or invented results.
