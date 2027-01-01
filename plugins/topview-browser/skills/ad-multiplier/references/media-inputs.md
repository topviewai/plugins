# Photos, videos and links the user brings

A generation can only use media that is stored in Topview. A picture attached to the chat can become a reference, but it has to be uploaded first. A local path, a web address or a preview link is not a stored reference.

## Use the first route that fits

1. **It is already in Topview.** Reuse it; nothing has to be uploaded. Use what the user gave or approved; ask before reusing something you found in their other projects or on the web.
   - Board: find it with `topview_list_boards` and `topview_list_board_tasks`, open the item with `topview_get_board_task`, and pass its exact `boardOutputId`.
   - Canvas: find it with `get_topview_canvas_state` and `get_topview_canvas_node_details`, and pass its `nodeId`.
2. **It can be made in Topview.** A presenter, a room or a background can be generated. The user's real product cannot: a generated look-alike is not their product.
3. **The user attached it or has the file.** Upload it with the sequence below. Do this yourself; do not ask the user to upload something they already attached.
4. **The upload cannot reach Topview from this conversation.** Follow "If the upload fails".

While a file is missing, plan only from supplied facts. For an edit, transcription or analysis, get the source before claiming to know what it contains. Wait for the actual references before quoting or generating.

## Upload sequence

1. Find the actual attached file and its real type. The app may have converted it, for example from PNG to WebP.
2. **Board** (PNG, JPG, WebP, MP4, MOV): `topview_prepare_creation_upload` with that `extension`, send the bytes to the returned `uploadUrl` with PUT, then `topview_import_board_asset` with the returned `storageKey`, plus the Board ID only if the user chose a Board. A picture that is only the source or a reference of one Board creation needs no import: pass the `storageKey` as `inputImageS3Path`.
   **Canvas** (JPG, PNG, MP4, MOV, WebM, MP3, WAV, M4A): `prepare_topview_canvas_media_upload` with the file name and size, send the bytes with the returned `requiredHeaders`, then `create_topview_canvas_media_node` with `url` set to the returned `objectKey`. WebP is not accepted here: use a PNG or JPG copy. Limits: images 50 MB, videos 300 MB, audio 100 MB.
   **A task that asks for a file ID**, such as `templateImageFileId`, `sourceVideoFileId` or `referenceAudioFileId`: `ta_upload_credential` with the file `format` (`png`, `jpg`, `mp4`, `mp3`, `wav`), send the bytes to the returned `uploadUrl` with PUT, then `ta_upload_check_file` with the `fileId`. Use the ID only when that returns `true`. A Board item or a Canvas card cannot stand in for a file ID: download it from its address first, then upload it this way. Do not show or keep the upload address.
3. **Send the bytes with `send_file.py`**, the script next to this file, when Python 3 is there: `python3 send_file.py` with `{"file": "<path>", "uploadUrl": "...", "requiredHeaders": {...}}` on standard input, or `{"file": "<path>", "upload": {...}}` when an Ads Studio tool returned an `upload`. It sends again what broke, compares the stored file with yours, and answers within 40 seconds: on `uploading` run the same command again; on `failed` tell the user the file is not in Topview yet, and why. Without Python, PUT the file yourself, up to 3 times.
4. **Ask for permission together with the upload command** when the command tool has a `sandbox_permissions` option. Its commands have no network access until the user allows it. Run the upload, and only the upload, with `sandbox_permissions: "require_escalated"` and a `justification` the user understands, such as "Send your product photo to Topview so it can be used in the ad?" Do this on the first try.
5. Continue only after `stored`, or a 2xx status of your own PUT. Never create an asset or a card from an upload that is still running or failed, or say that Topview received it.

Topview only gives the address. The app running this conversation sends the bytes, so the result depends on where the user is:

| Where | Sending the file |
|-|-|
| ChatGPT, conversation started in **Work** | Works when network access is allowed for Work |
| ChatGPT, conversation started in **Chat** | Fails: the storage address cannot be reached |
| An app on the user's computer | Works once the user allows the upload command, see step 4 |

## If the upload fails

An error such as "could not resolve host" means that the command had no network access. If this app can ask the user to allow it and you have not asked yet, ask once, as in step 4. If that is refused or not possible, do not retry, ask for the picture again or try another upload tool. Offer these two ways and recommend the one that fits:

- **In ChatGPT, start a new conversation in Work** and attach the file there. Best at the start, or for several files. Give a short text to paste that holds the agreed plan, script and settings.
- **Add the file on the Topview website** to the named Board or Canvas, then reply "done" here. Best in the middle of a plan. Find it through route 1 and continue.

An upload address expires. To try again, prepare a new one first.

## Preparing a file

Sometimes a file has to be prepared before it can be used:

- a source video cut to the length the model accepts, or into the parts of a split edit;
- one frame taken as a still;
- a voice sample of 2 to 5 seconds in which only one person speaks.

Cut where the picture changes or the speech pauses, never in the middle of a word, and keep the parts about equal in length.

**Measure a reference video before you choose the model.** Files saved from an ad library are often only 360 x 640. Seedance 2.5 needs at least 407,696 pixels in the frame, such as 480 x 854, and refuses smaller ones. For a smaller file, choose a model that takes it, such as HappyWan, or enlarge the video first with `video_upscale`, and put that step in the estimate.

Who prepares it depends on where this conversation runs (`workspace-view.md`):

- **On the user's computer:** do it yourself when a video tool is already installed. Do not install one without asking.
- **In a web chat with a code sandbox:** do it there when the sandbox has a video tool and the file was attached to this chat.
- **Otherwise:** ask the user for the prepared file, and say exactly what you need, such as "the part from 0:12 to 0:27".

Upload the result with the sequence above; a local path is never a reference. Say what you cut.

## Links

- **Product page:** read it for facts such as name, size, materials, claims and price, and quote the page for each claim. The pictures on the page do not become references by being visible. For work on a Canvas, import the page:
  1. Create a product card with `create_topview_canvas_asset_node` and `assetKind: "product"`.
  2. Call `import_topview_canvas_product` with the `canvasId`, the card's `nodeId` and the `url`. Follow it with `action: "status"` until it finishes. It returns the name and selling points.
  3. The photos are added only while that Canvas is open on the Topview website. If it is already open beside the conversation, that is enough: read the card again after a short wait. Otherwise give the link from `get_topview_canvas_web_link`, ask the user to open it and reply "done", then read the card with `get_topview_canvas_node_details`.
  4. Check that the photos show the right variant and that the selling points match the page. If no photo arrived, use route 1, 3 or 4.
- **Video link:** a link to a social post is not a source video. For a TikTok video, where this conversation can download files: take the number at the end of the link as `videoId` and call the TikTok data lookup `td_item_video_download_no_watermark`, named as the tool list shows it (`portal_tiktok_` plus that name, or `call_tool` with `domain: "tiktok"`). It runs without approval, like other data lookups. Try its `downloadUrls` in order, keep the first file that downloads, and upload that file with the sequence above. Never download the video address from `td_item_video_basic` or `td_item_video_play_url`: those files no longer exist. For other sites, or when no candidate downloads, the user adds the file through route 3 or 4.
- **An ad in the ad library of Meta, Google or another site:** for a Meta ad, try the media address from `social_meta_ad` first, where that lookup is available. Otherwise Topview has no way to fetch the video from there: ask the user once to save it or record the screen while it plays, from start to end with the sound on, and to send the file. Say which ad you mean by advertiser, opening words and date. Cut the browser or phone frame off a screen recording before you use it as a reference.

## Reference duties

Give each reference one job: product identity, face, outfit, place, or motion. Keep the original product photo attached to every step where the product is visible and the step takes references, not only the first. If a needed reference fails to load, stop and say so; do not continue from text alone.

- With several products or variants, one generation shows one of them, with only that one's photos attached.
- If a product or person photo is smaller than the output, or carries a heavy filter, say in one line of the plan that the result will show it too. Go on with it unless the user offers a better one.
