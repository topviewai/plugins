# The UGC clip

How the approved frame (`ugc-frame.md`) becomes a clip that passes for a stranger's phone video. Where this file differs from the production references on the choice of video model, on cuts or on the performance, this file applies. A script, a treatment or a model the user chose outranks it.

## Choose the video model

The usual default is tuned for expressive acting and smooth camera work, which is what gives a UGC clip away. Choose for this job, from the live list, every time:

1. A model the user named, when it is offered.
2. Read `topview_get_generation_config` with `type` `video` and `taskType` `omni_reference`. Take a model whose `labels` name UGC, then one whose `intro` names casual phone videos, product reviews or talking to the camera.
3. If neither helps: Muse Video 2, then HappyWan, then the preferred model.

On 2026-12-25 no video model had a UGC label, and the `intro` of Muse Video 2 named casual phone videos. The same frame, script and length were made once with each of four models:

| Model | What was seen |
|-|-|
| Muse Video 2 | The most natural: uneven pace, the product really comes up to the lens, a quiet ending. Laughs too big when the prompt asks for a laugh. Only 720p |
| HappyWan | The calmest face. The hand stays on the cheek too long, and small things such as a hair clip change |
| PixVerse V7 | Hardly leaves one pose, a very big laugh, the label turned into scribble |
| Seedance 2.5, at 480p | Gestures held for seconds, the hair clip changed, the label smeared |

A second Muse Video 2 clip, written as this file describes, kept both jump cuts, did not laugh and showed the label clearly. One clip each shows a tendency, not a rate. Read the list again instead of relying on these lines.

- The model has to accept several reference images, the length, the shape and speech. If the first choice cannot, take the next one and say so.
- For a cheap 480p trial Muse Video 2 is not possible: use HappyWan or Seedance 2.5, and say that the look will differ.
- On a Canvas, find the model by its `backendModelCode`, such as `muse-video-2.0`. Say in one short sentence which model you took and why.

## Attach the references

| Where | How |
|-|-|
| Canvas | `taskType` `video_edit`, with the frame and the product photo as two `reference_image` inputs, each named in the prompt by its `<<@shortCode>>` |
| Board | `taskType` `omni_reference`, with both in `inputImages` in order, named `<<<Image1>>>` and `<<<Image2>>>`. See "A clip from several references" in `board-production.md` |

Set the shape yourself: a reference does not set it, as a start frame does. Open the prompt with what each reference controls:

> Reference 1 (the frame) sets the person, her clothes, the room, the light and the phone-camera look. It is not the opening shot. Reference 2 (the product photo) sets the product: its shape, colours and label.

Do not describe the face again in other words; the two descriptions compete.

## Direct the performance

**One feeling, kept small.** Choose one for the whole clip and say where it shows: "mildly surprised and a bit reluctant to admit it; it stays in the eyebrows and one corner of the mouth". Video models enlarge every emotion: "cracks up" becomes a stage laugh, and surprise, annoyance and laughter in ten seconds become an actor. Unless the script turns on a laugh, write "she does not laugh".

**One small action in each piece.** Something the hands would do anyway: rubbing it in, screwing the cap on, putting it down. Say what each hand does and when it leaves the picture: a hand with no next job stays on the cheek or hangs open in the air. Begin in the middle of the action.

**The eyes have a route:** on the hands, down to the product, away while looking for a word, to the lens for the point. A stare that never leaves the lens looks generated.

**The product passes by.** It comes up to the lens for about a second, may cover the chin and be slightly soft, and goes down again. It is never held still beside the face.

**Leave without an ending.** The last second or two have no words and the lips are closed: say so, or the mouth goes on moving. The clip stops in the middle of a movement, not on a smile into the lens.

## Cut it the way a creator does

People who film themselves talk for longer and cut out the gaps. One unbroken take in which every gesture arrives on time looks rehearsed.

- About 10 seconds: two or three pieces. About 15 seconds: three or four. One unbroken take is right for a single action that has to be believed, such as a stain going, or when the user asks for one.
- Say once: "three pieces of the same recording with two hard jump cuts". Then one block for each piece with its seconds, and "Hard jump cut." on a line of its own between them.
- Same place, same light, same clothes. What changes is the distance or the lean: close, leaned back with more room showing, close again. The camera itself stands still.
- A line ends before its cut. No fades, zooms, whip pans or change of angle.
- This is one generation and not several clips. For more than about 15 seconds follow `long-clips.md` as well; its rule against short pieces is about clips that are made separately and joined.

### An example

The blocks of a 10-second serum clip, after the references, the camera line and the locked things:

> One feeling through the whole clip: mildly surprised, and a bit reluctant to admit it. It stays small, in the eyebrows and one corner of the mouth. She does not laugh.
>
> Piece 1, 0 to 3.5 seconds. Face large, right of the middle. Two fingertips of her left hand are already rubbing serum over her left cheek, quick and careless; her right hand holds the bottle low in the frame. Looking past the lens at what her hand is doing, she says, half to herself: "Okay so, that's... yeah, that's one side."
>
> Hard jump cut.
>
> Piece 2, 3.5 to 7.5 seconds. She has leaned back a little, so that more of the room shows. Her left hand taps the cheek once and drops out of the frame. She glances down at the bottle, then into the lens, and says, with a short pause where she looks for the word: "It's not... huh. It's not sticky. Like, at all."
>
> Hard jump cut.
>
> Piece 3, 7.5 to 10 seconds. Close again. Her right hand pushes the bottle at the lens, so near that it covers her chin, label readable. Her lips are closed. She says nothing. She lowers the bottle and already looks away, and the clip ends in the middle of that movement.

Copy the way it is built, not the words. "Not sticky" stands here for a claim the user gave.

## Lock the small things

Look at the frame and list the three to five things that would show a change: the hair clip and its side, the earrings, the neckline, the state of the product and its cap, the words on the label. Put them in one paragraph above the blocks: "The same in all pieces: one small black claw clip above her left ear, two small gold hoops, ...". Use the same words if one is named again.

## Picture and sound

- The camera in one line, because movement brings the studio look back: phone on the shelf, fixed framing, automatic exposure, some noise in the shadows. Do not write "phone" as a thing that is seen.
- The voice: age, regional variety, "the way she talks to a friend, uneven pace, not presenting", recorded from that distance in that room, with the sounds of the action. No music and no captions: both are added later, because a caption drawn by the model comes out garbled.
- The lines are written with "Write for the mouth" in `creator-script.md`. How the model reads quotation marks and seconds is in `video-prompt-notes.md`.

## Check it before showing it

Take one frame from about every half second, next to the approved frame and the product photo. Then watch and listen to the whole clip where that is possible. If you cannot hear it, say so and ask the user to listen to the accent and the tone.

| Look for | If it is there |
|-|-|
| A laugh or a grin bigger than the line deserves | Name the smaller sign, such as one corner of the mouth, and add "she does not laugh" |
| A face that looks bored or sulky instead of calm | Give the feeling one friendly sign, such as eyebrows going up at the result |
| A hand that stays in one place for more than about two seconds | Give it its next job, or let it leave the picture |
| Lips moving where the script has no words | "Her lips are closed. She says nothing." in that block |
| A clip, an earring, a neckline or a cap that changes | Name it in the paragraph of locked things, in the same words |
| Label letters that change or melt while it is close | Keep it at the lens for less time and with less turning; the letters come from the product photo |
| The first and last pictures are the same pose | End on another action, or leaning out |
| Cuts missing, or melted into one movement | Each piece in its own block with its seconds and another distance |
| Cleaner, smoother or brighter than the frame | Put the camera and light lines first |

Change one cause at a time. Tell the user what is still visible. Never promise that nobody can tell the clip was generated.
