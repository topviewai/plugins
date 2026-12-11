# Closeness and breakdown

## Two levels

| | Same style | Close remake |
|-|-|-|
| Look, light, camera language | Keep | Keep |
| Content and story | New | Keep, except listed replacements |
| Shot order and framing | New | Keep |
| Pace | Adapt | Keep |
| Words | New for this brief | Same meaning and timing, with the new product and language |

"Use this look for my tea shop" is same style. "Same shots, my product" is a close remake. If the user asks for a close remake and also a different story, explain the conflict and ask which matters more.

## Breakdown table

| Time | Shot and camera | Action | Exact words and speaker | Job (hook, proof, close) | Keep or replace |
|-|-|-|-|-|-|

Add one line each for the visual style, the cutting pace, and the sound: on-camera speech, voice-over or none. If words are unclear, ask for them; do not invent a transcript.

## Which reference each clip uses

Read the selected model's live input roles and limits before deciding the split.

1. **The model accepts a reference video.** Use a `video_edit` generation (the reference-guided clip in Canvas production) with the source as `reference_video`, and product or person images as `reference_image`. Give the source the jobs of style, motion and pace. Give each image one identity job.
   - If the model advertises `omniReferenceTaskType`, use `auto` for the first clip. The source is guidance here, not footage to edit.
   - Longer than one clip: make the first, wait for the real result, then continue from that result with `extend` if advertised. The length of an extension is only the new footage. Do these in order, not in parallel. If `extend` is not advertised, make the video with route 2 instead and tell the user it follows the source less closely.
   - Each image keeps only its own job. It must not take over motion, camera, pace, framing or background from the source unless the user gave it that job.
2. **The model does not accept it.** Make one keyframe in the agreed style with the user's product, get it approved, derive the others, and generate from those frames. Tell the user this follows the structure less closely.

If the source is longer than the model accepts, a shorter excerpt has to be prepared first, for the first clip only: later clips continue from the generated result. The Topview tools cannot cut it; see "Preparing a file" in media inputs, or ask the user. Do not submit a paid test to find out whether an input is accepted.
