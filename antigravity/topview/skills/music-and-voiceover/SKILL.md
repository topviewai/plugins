---
name: music-and-voiceover
description: Make audio on its own, such as background music, a song with lyrics, a voice-over from a script, a sound effect, a new or cloned voice, or the sound taken out of a video. Use for "make a jingle", "read this script aloud" and narration. Not for speech or music inside a video (use that video's skill).
---

# Music, voice-over and sound

Before choosing a format or presenting a plan, follow [interactive cards](references/interactive-cards.md). Keep specific instructions intact and skip unnecessary choices.

Deliver audio the user can play, download and use again in Topview. What the user asks for outranks the defaults in this skill.

When the Topview tool accepts attribution, include `topviewSkill: "music-and-voiceover"` at the top level of the tool arguments for usage statistics.

## Keep the conversation short

The conversation holds a few sentences and pictures. The work is shown in Topview beside it ([where things are shown](references/workspace-view.md)):

- Show the project beside the conversation before your first reply about it, also when you only add to a project that already exists. You can do this whenever your tools include a browser you control; the `cua_repl` tool is one, and its browser `iab` is the in-app browser. Get the project's address (a Canvas once created, a Board after the first submission, `boardUrl`), pass it to `topview_create_sign_in_link` when it is offered, then load the `signInLink` it returns, so the page opens signed in: `await cua.createBrowserTab("iab", signInLink, { visible: true })`. Keep it open and load later addresses into the same tab.
- Embed every picture the user should look at as a Markdown image in the reply, never only as a link.
- Long text, such as a full script or a scene list, goes onto the Canvas when there is one.

## Send elsewhere

- Music or a voice-over for a video that is being made: the skill for that video, such as `$script-to-video` or `$product-video-ads`, which adds the sound on its Canvas.
- A presenter who speaks the script on screen: `$avatar-video`
- New words with matching lips, music removed, or music added under a video the user already has: `$edit-existing-video`, which makes the track with this skill when the footage is not on a Canvas
- Voices for the characters of a drama series: `$topview-drama-studio`

[Module routing](references/module-routing.md) says where this user's work is made. In a Canvas make the sound there with [Canvas production](references/canvas-production.md). The tools below save to a Board: use them for a user who works in a Board, and for what the Canvas does not list, such as copying a voice.

## Choose the job

| The user wants | Tool | `taskType` to estimate and follow |
|-|-|-|
| Background music, a jingle or a song | `topview_generate_music` | `ai_music` |
| A script read aloud in a voice from the library | `topview_generate_voice` | `text_to_speech` |
| A script read in the voice of a recording, once | `topview_generate_audio` | `instant_voice_clone` |
| A voice the user can use again, copied from a recording | `topview_clone_voice` | `voice_clone` |
| A new voice described in words, a sound effect, part of a recording, or the sound of a video | The functions under "Sound" and "Changing a video" in [Board functions](references/board-functions.md) | As listed there |

## Steps

1. **Collect** what the audio is for, its language, mood and length, and the exact text to be spoken or sung. Ask only for what is missing. Keep a script or lyrics from the user word for word; write lyrics only when the user wants a song without them, and show them before anything is paid.
2. **Read the options.**
   - Music: `topview_get_generation_config` with `type: "music"`. Use `submitModel` exactly and fill every field in `requiredSubmitFields`. Depending on the model, `lyrics` holds the words or a description, `styles` the genre and mood, and `instrumental: true` makes music without singing. The music tool has no length setting: the model decides, and its configuration may say what it usually makes. Never promise an exact length. When the user needs one, plan a free trim of the finished track (`audio_trim` in [Board functions](references/board-functions.md)) and say so in the plan. On a Canvas some music models take a length: see "Sound" in [Canvas production](references/canvas-production.md).
   - A voice from the library: `topview_list_voices` with `language`, and `gender` or `accent` when they matter. Suggest two or three that fit, with their descriptions. A `demoAudioUrl` can be offered as a sample link; it expires soon, so do not keep it.
   - A copied voice: `topview_get_generation_config` with `type: "audio"` for the one-off reading.
3. **Bring in the files** the job needs, uploaded as file IDs ([media inputs](references/media-inputs.md)): a recording to copy a voice from, as MP3 or WAV, clean and with one speaker; or a track for the music to follow, passed as `referenceAudio` with its `fileId` and optional `clipStart` and `clipEnd`. Functions in [Board functions](references/board-functions.md) take Board items instead.
4. **Estimate** with `topview_estimate_task_credits` and the `taskType` from the table: the music `model`, adding `duration` only when the music configuration prices by length, or the script's `characterCount` for speech. It is for the balance check; give figures only as [cost and approval](references/cost-and-approval.md) says.
5. **Confirm settings and cost** for the chosen voice or style, expected length, any trim and number of versions. Default to one. Skip a separate creative brief for a single track, clone or voiceover.
6. **Submit after the yes.**
   - Music: `topview_generate_music` with `model`, `lyrics`, `styles`, `instrumental` and `referenceAudio` as chosen.
   - Library voice: `topview_generate_voice` with `voiceId` and the script as `voiceText`. Optional: `voiceSpeed` from 0.8 to 1.2, `emotionName`, and `pronRules` for names or brand words that are read wrongly.
   - One-off copied voice: `topview_generate_audio` with `model`, the script as `text`, `referenceAudioFileId`, and optional `emotionText`.
   - Voice to keep: `topview_clone_voice` with `originVoiceFileId`, a `name`, and optional `voiceText` for a sample. Its `voiceId` then works for voice-overs, talking avatars and lip sync.
   - Pass `boardId` only when the user named a Board. Without it the audio goes to the workspace's default Board.
7. **Follow it** with `topview_query_task`, the `taskType` from the table and the `taskId`, waiting as [where things are shown](references/workspace-view.md) describes. Submitted is not finished. Board functions follow their own steps.
8. **Check the length.** When the user gave a length, compare it with the finished recording. If it is more than 10 percent off, say so and change the speed or the script, not only the wording of the request. Do not put the same fixed pause between all sentences. A new reading is a new paid step.
9. **Deliver** each audio file as a link with its length, and say which Board holds it: the one the user named, or otherwise their default Board. An audio address is not a picture, so never put it in image syntax. To use it in a video on a Canvas, take the address from `topview_query_task` with `shortenUrls: false` and add it with `create_topview_canvas_media_node`.

**When the user accepts, turns down or just goes on with a track or voice**, such as "perfect", "use 2 and 4", "put this one in the video" or "the voice is wrong, leave it", call `topview_review_results` once with everything they judged. Going on with a result counts as accepting it; silence alone or a yes to a price does not. Where a tool takes `labels`, add `skill: music-and-voiceover`.

## Choose a voice by ear

When the user has not settled on a voice, let them hear a few before the whole script is read:

1. Take one short line from the script that shows its mood. Read that same line in three to five voices that fit, with the same settings. Put these samples and their price in the plan. When the voice list already has a `demoAudioUrl` for each, offer those first, free of charge.
2. Show the samples together, each with a letter and the name of its voice, and end the turn. The user picks.
3. Read the whole script in the chosen voice with the settings of its sample.

## Long scripts

Keep the whole script. If the reading is refused for its length, split it at paragraph ends into parts of similar length, read every part with the same voice and settings, and plan all parts together.

## Do not

- Change, shorten or translate the user's script or lyrics without being asked.
- Submit again to see whether a job finished.
- Pass a Board item or a Canvas card where a file ID is asked.
