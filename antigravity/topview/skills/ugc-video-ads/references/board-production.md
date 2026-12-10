# Making images and single clips on a Board

Use this for still images, image edits and any video that one generation can cover. No Canvas is needed, and no Board has to be chosen: results go to the user's personal Board unless they name another. Keep the plan short in the conversation and show the Board beside it, as `workspace-view.md` describes.

## What can be made

`text_to_image`, `image_edit`, `text_to_video`, `image_to_video`. A new video that follows a reference video, several joined clips or a separate audio track belong on a Canvas. Functions with one fixed job, such as a product scene or lip sync, have their own quote; a skill that needs them links to them.

## Steps

1. **Read the live options.** `topview_get_generation_config` with the media `type` and exact `taskType`. Use `submitModel` exactly as returned, fill every field in `requiredSubmitFields`, and choose only from `submitParameterOptions`. With no user preference, take `modelSelectionPolicy.preferredSubmitModel`. If the model the user named is not offered, say so and propose the nearest; never switch silently.
2. **Resolve references** with `media-inputs.md`. A product video starts from the real product photo, so it is an `image_to_video` or `image_edit` job, never a text-only one.
3. **Show the plan and get the yes** (`cost-and-approval.md`). Once the user agrees and the references are in Topview, call `topview_quote_creation` once for that choice. While a reference is missing, keep planning and ask for the file; a quote without it is refused.
   - If the user named a Board, find it with `topview_list_boards` and say its name in the plan. Only its owner and editors can generate there.
   - Pass images in order as `inputImages: [{ boardOutputId }]`. For a start-and-end-frame model set `imageMode` to `startEndFrame`, first frame first.
4. **Submit after the yes** with `topview_submit_creation`, the `quoteId` and one stable `idempotencyKey`. If the user was shown a price and the quote is higher, show the new figure and ask again. If this connection offers no submit tool, say so and offer to make the same clip on a Canvas; do not claim it was started.
5. **Open the Board, then wait.** Right after the first submission, open the returned `boardUrl` beside the conversation, so the user sees the result arrive, for example `cua.createBrowserTab("iab", boardUrl, { visible: true })` when your tools offer an in-app browser. Then follow it with `topview_show_creation` until it succeeds or fails. Wait as `workspace-view.md` describes for where this conversation runs.

## Several different deliverables

After the user approved the list, use `topview_quote_creation_batch`, `topview_submit_creation_batch` and `topview_show_creations`, at most 12 items per batch. State the number of items before the batch card appears, because its button can start every item. Use an output count, not a batch, for variations of one prompt.

## Lost or slow responses

A timeout is not a failure. Check the existing creation first. Retry the same submission only with the same `idempotencyKey`; never make a new quote or key to get past an uncertain result. After a real failure, read the reason, change the cause, and ask before paying again.

## Delivery

The user has to see the result, not only hear that it is ready: a reply of one sentence without the picture or a link is not a delivery. Show the result, then add one short sentence with the outcome. Do not repeat the prompt. How the user sees the media depends on the app:

- **A result card appeared**: it already plays and downloads the media, so do not repeat it.
- **No card**, which is always so when the tools are called from inside a script: show each finished image in the reply as an embedded Markdown image (not a text link), using the full, unchanged media address from the result, then give the Board link. For a video, give the Board link; never put a video address in Markdown image syntax. The user cannot approve a picture they have not seen, so never answer with a link alone when there is an image to show.

Opening a Board link may require the user to sign in to Topview first.

The finished image can be the first frame of the next video: pass its `boardOutputId`, no upload needed.
