# Board functions with one fixed job

Use these when the request matches a row. They work on images, videos and audio that are on a Board and save the result there. For open-ended creation use a normal image or video generation.

## How to call one

1. **Find the source on the Board** and note its `boardId` and exact `boardOutputId`.
2. **Read what the function accepts** with `topview_get_creation_options`: its `taskType` and the `boardId`. It returns the inputs, settings and models offered now, including any length limit. It is free.
3. **Get the quote.** Some connections list one fixed tool for each function; others list only `topview_quote_creation`, which takes the `taskType`. Use what this connection lists, and do not send `taskType` to a fixed tool. If it lists neither, say the function is not available here.
4. If the confirmation card has submitted, follow the existing creation. Otherwise **after the yes** ([cost and approval](cost-and-approval.md)), `topview_submit_creation` with the `quoteId` and one stable `idempotencyKey`. When this app can show web pages beside the conversation, open the returned `boardUrl` as `workspace-view.md` describes (reusing the Topview tab without reloading if it already shows that Board). Use the returned progress card or, if needed, check `topview_show_creation` with the existing creation ID, waiting as `workspace-view.md` describes for where this conversation runs. The quote alone starts nothing.

Pass media as `inputImages`, `inputVideos` or `inputAudios` entries with `boardOutputId`, in the order shown.

## Products and people

| Job | `taskType` | Fixed tool | Give it |
|-|-|-|-|
| Product in a styled scene | `image_product_photo` | `portal_create_product_photo` | A cut-out product image, plus a scene `prompt` or a `templateId` |
| Clothes or accessory on a model | `image_try_on` | `portal_try_on_product` | Product image, then an optional model photo, or a `templateId`. It takes no prompt; for a certain pose, place or detail use `image_edit` |
| A presenter as a picture | `avatar_design` | `portal_design_avatar` | `prompt`; optional `style` of `ugc`, `ins` or `pro` |
| Replace the whole person in a photo | `image_character_swap` | `portal_swap_image_character` | The photo, then the new person |
| Replace only the face, keeping hair, clothes and scene | `image_face_swap` | `portal_swap_image_face` | The photo, then the face |

`topview_list_creation_templates` lists scenes (`kind: "product_photo"`) and models (`kind: "try_on"`) with previews, free of charge. Offer two or three that fit, not the whole list. If the product photo still has its background, use a normal `image_edit` for the scene, or make a cut-out first. Do not pay for an extra cut-out step without saying so.

**Cut-out with a transparent background** is a separate task, not a Board function: `topview_remove_background` with the photo uploaded as a file ID (`media-inputs.md`) as `productImageFileId`. Estimate it with `taskType: "remove_background"`, and follow it with `topview_query_task` and the same `taskType`. Use it when the user wants the cut-out itself, such as a PNG for a listing or a design.

## Changing a picture

| Job | `taskType` | Fixed tool | Give it |
|-|-|-|-|
| Replace words in the picture | `image_text_edit` | `portal_edit_image_text` | `textEdits` with each `originalText` and `newText` |
| Repaint or erase one area | `image_inpaint` | `portal_inpaint_image` | The picture, then an optional reference picture; the area in `region.boxes` (0 to 1 from the top left), `prompt`, `model` |
| Change spots the user points at | `image_click_edit` | `portal_click_edit_image` | `region.points`, each with `x` and `y` (0 to 1 from the top left) and `text` saying what changes there |
| Another camera angle | `image_change_angle` | `portal_change_image_angle` | `horizontalAngle`, `verticalAngle`, `distance` |
| New light | `image_relight` | `portal_relight_image` | `prompt` or a second picture for the light, `model`, `resolution` |
| Higher resolution | `image_upscale` | `portal_upscale_image` | `model`, `resolution` |
| Cut out one part, without charge | `image_crop` | `portal_crop_image` | One box in `region.boxes`: `x` and `y` of its top left corner, `width` and `height`, each 0 to 1 |
| Turn it by 90, 180 or 270 degrees, without charge | `image_rotate` | `portal_rotate_image` | `angle`, counted clockwise |
| Cut one picture, such as a storyboard sheet, into tiles, without charge | `image_grid_split` | `portal_split_image_grid` | `rows` and `cols`, at least 2 |
| Join 2 to 8 pictures into one grid, without charge | `image_collage` | `portal_create_image_collage` | The pictures, `rows` and `cols`, optional `backgroundColor` |
| Its main colors, without charge | `extract_palette` | `portal_extract_image_palette` | Optional `colorCount`; `topview_show_creation` returns each color's hex value and share |

## Changing a video

| Job | `taskType` | Fixed tool | Give it |
|-|-|-|-|
| Change what happens in one time range | `video_clip_edit` | `portal_edit_video_clip` | The video first, `clipStartSec`, `clipEndSec`, `prompt`, `model`, `resolution`; reference images if the model accepts them; `keepOriginalSound` |
| Continue past the last frame | `video_extend` | `portal_extend_video` | `model`, `duration`, `resolution`, optional `prompt` |
| New speech with matching lips | `video_lip_sync` | `portal_lip_sync_video` | `ttsText` and a `voiceId` from `topview_list_voices`, or one Board audio |
| Higher resolution or frame rate | `video_upscale` | `portal_upscale_video` | `model`, `resolution`, optional `frameRate` |
| Remove the music, keep the voices | `video_remove_bgm` | `portal_remove_video_bgm` | The video |
| Remove burned-in subtitles or a mark | `video_remove_watermark` | `portal_remove_video_watermark` | The video. Optional `region` (one 0-1 box) and `watermarkMode`: omit both for a full-frame clear that can remove subtitles too; `inside_region` clears only that box; `outside_region` keeps that box |
| Its voice, its background track or its whole sound as audio | `video_separate_audio` | `portal_separate_video_audio` | The video, `separationMode` of `vocals`, `background` or `audio_track` |
| A depth-map video, for compositing or 3D work | `video_depth` | `portal_extract_video_depth` | The video, optional `keepAudio` |

## Sound

| Job | `taskType` | Fixed tool | Give it |
|-|-|-|-|
| A sound effect or ambience | `audio_design` | `portal_generate_sound_effect` | `model`, a `prompt` that describes the sound; optional pictures or Board audio to guide it |
| A new voice from a description, heard on a sample | `voice_design` | `portal_design_voice` | `model`, a `prompt` that describes the voice, a sample `script` |
| Part of a recording as a new MP3, without charge | `audio_trim` | `portal_trim_audio` | One Board audio, `clipStartSec`, `clipEndSec`, at most 300 seconds |

Sound effects and designed voices are priced by `topview_estimate_task_credits` with their `taskType` before the quote.

- In a clip-edit prompt name references as `<<<Image1>>>` and further videos as `<<<Video2>>>`. `Video1` is the footage being edited.
