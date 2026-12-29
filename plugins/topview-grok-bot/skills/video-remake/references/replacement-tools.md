# Replacement and motion tools

Use these input and task details after the published `video-remake` method selects a tool. Check its live contract before calling.

## Ad Remake and Video Recast

These two keep the source's timing and framing for targeted replacements. Both take Topview file IDs ([media inputs](media-inputs.md)). Check live Ad Remake edit limits and keep the source duration and aspect ratio. Video Recast accepts a source of 4 to 30 seconds. A Board or Canvas video can be downloaded and uploaded when the chosen route needs a file ID.

| Tool | Supported task | Give it | `taskType` to estimate and follow |
|-|-|-|-|
| `topview_ad_remake` | Targeted replacements in an ad, including one version with agreed changes across categories or multiple distinct versions | `sourceVideoFileId`; `replacements`, each an `instruction` such as "the woman in the red jacket becomes the man in Image1" with its `imageFileIds`; `resolution` | `omni_reference` |
| `topview_video_recast` | One version with a person, product, object or background swapped (`mode: "objectSwap"`), or people from pictures taking over the source's moves (`mode: "motionTransfer"`) | `boardId` of a Board the user can edit; `videoFileId`; `sourceDuration`; 1 to 30 `referenceImageFileIds` in order; `resolution` of 720 or 1080; optional `prompt` naming `<<<Video1>>>` and `<<<Image1>>>` | `video_recast` |

1. **Measure the source** first: length and frame size. Over 30 seconds, check the Skill for a compatible route, or cut a part of up to 30 seconds as "Preparing a file" in [media inputs](media-inputs.md) describes once the user agrees which part.
2. **Map each output.** For Ad Remake use one `replacements` entry per agreed source target, with an `instruction` describing the change and the `imageFileIds` from the matching slot. Several photos of the same subject go in one entry. If the user wants to swap the product and background together, put both entries in the same output. For distinct candidates, confirm which materials belong together and the version count before submitting. Never create every combination by default. Ad Remake allows only one source person and one replacement identity per output. Leave categories without supplied images or an explicit written change unchanged.
3. **Estimate** with `topview_estimate_task_credits`. For Video Recast use `taskType: "video_recast"` with `sourceDuration` and `resolution`. For Ad Remake use `taskType: "omni_reference"` with the `model` from `topview_get_generation_config` (`type: "video"`, `taskType: "omni_reference"`), the `resolution`, the source length as `duration` and `hasReferenceVideo: true`, multiplied by the number of versions. Offer 720 or 1080, whichever is nearest to the source's shorter side.
4. **Confirm the total** under [cost and approval](cost-and-approval.md). Then upload any files without a verified Topview ID and submit one call per confirmed version.
5. **Follow each task** with `topview_query_task` and its `taskType` until it ends; a finished middle stage is not the end. Show an Ad Remake result with `topview_show_ad_remake_result` and its `taskId`. A timeout is not a failure: check the task before starting anything new.
6. On a definitive failure, follow the published method to choose an alternative. Keep successful versions. Check any new cost against the approved total before a retry.

**Before submitting.** If the source, what to replace or the number of versions is unclear, ask one focused question; work out from the conversation what each attachment is for and ask only for what is missing. Show the source, each version's changes, the resolution, length and shape, and confirm any default you chose, unless the user already approved all of it.

**Files that do not fit.** For a file that cannot be read, an unsupported format or size, or more pictures than allowed, name the file and offer a compatible upload, a conversion or a smaller set. If the length cannot be measured, ask for a copy that can be. If a call is rejected for its media, explain the real limit and confirm the corrected plan before calling again.

**Several versions.** Submit a few at a time rather than all at once. Keep each version with its own `taskId`, show each result as soon as it finishes, and report failed or still-running versions one by one. A retry or a fallback covers only the failed versions, keeps their approved source, changes and settings, and needs a new yes only if it costs more than approved or changes what the user gets.

**While waiting.** Check the tasks yourself during the turn, and again whenever the user asks about progress. For a task that seems stuck, or a call whose answer was lost, check the original task before starting another. Fix input, sign-in or credit errors before any retry.

## Canvas replacements

For a person or face on a Canvas video node, use `portal_canvas_recast_video` with the replacement picture when the method selects Canvas Recast. For product, object or background edits, check the Canvas `video_edit` options for the original video and replacement references. Keep work in the requested project.

## Canvas motion control

1. Make it on a Canvas with motion control ([Canvas production](canvas-production.md)): the picture as the only `reference_image`, the video as the only `reference_video`. Read the longest source video and the price from the live options for `motion_control`.
2. Frame the picture like the video: the whole body for a dance, the upper body for a gesture. The prompt describes the setting and style; the moves come from the video.
3. Submit with `portal_canvas_generate_motion_control_video` once the price is approved.
