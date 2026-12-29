# Beat video prompt spec: defaults (read before writing each beat, stage F)

**Scope: these are fallback defaults for users who have no video-prompt spec of their own.** If the user provides their
own spec (their own section structure, finer or custom sections, a different language, their own camera vocabulary,
their own ending lines), follow theirs and do not impose this spec on top of it. See SKILL.md §2. Use the defaults only
for what the user's spec leaves open. If the user supplies their own prefix or section text, use it as written.
Two things stay in force whichever spec is used, because they are mechanics rather than style: the **reference header
lines** at the top (with real `@Image N` labels) that bind images to the beat, and the real labels used inline.

Applies to the Seedance family and topview-t1 (one writing style for all of them).
One beat = one generation = **one self-contained prompt**, written for vertical short drama on the Drama Studio
platform: reference headers, spoken dialogue, a fixed closing lock, and a project-level art style.

## 0. Three platform defaults first

1. **Reference headers are required by the platform (always, even with the user's own spec).** One line per referenced
   entity, `@Scene: @Image N` or `@<Name>: @Image N`, at the very top of the prompt, so the web app renders them as
   reference cards. Always copy `@Image N` from the labels the tools returned.
2. **The closing lock is the default ending.** The last three sentences of a default prompt are fixed (see §11);
   append them verbatim. It is the baseline for "music added later, no burned-in subtitles". If the user's spec has its
   own ending lines, use those instead; if their spec is silent about endings, keep this lock.
3. **Language (default).** All structured body text is **English** unless the user's spec says otherwise. **Dialogue is
   written in the language of the user's script**, verbatim, inside quotation marks (a Chinese script gives Chinese
   lines, an English script English lines, a mixed script each line in its own language). Character names stay as in
   the script. The closing lock is always the English version.
   - The dialogue language is decided by the **script**, not by the project language setting. Translate lines only if
     the user explicitly asks (for example "dub it in English").
   - Never romanize dialogue, and never add a translation in parentheses next to it.

## 1. Describe what the lens would record

A video model can only draw what is visible, audible or measurable. Words like "tense" or "epic" give it nothing to
draw, so turn every feeling into a physical fact: who moves, what the face does, where the light sits.

- Weak: `an intense standoff.` Better: `Neither woman blinks. Her hand tightens on the strap of her bag; the only light is
  the stairwell bulb behind them, so both faces read as dark outlines.`
- Weak: `a stylish chase through the city.` Better: `The camera rides low behind a scooter as it slides around a rain-slick
  corner; the tail light smears red across the asphalt; the rider's jacket whips in the wind.`

Write short, plain, directive sentences. A few exact details outperform a long list of vague ones. Before you save a
prompt, play it back in your head: Is frame one populated? Who stands where and looks at what? Where does the light
enter? Can any sentence be read two ways?

If the beat is still vague, close the gaps with the user first (positions, angle, light, timing, behavior, first frame,
last frame). The model fills every gap by itself, usually not the way the user pictured it.

## 2. Before writing: the Beat Brief

Answer these six questions in the conversation or in your head before you start. If you cannot answer one, go back to
the user or fix the shot list:

1. **Function of the beat**: hook / confrontation / escalation / burst / reversal / cliffhanger.
2. **Turning point**: at which second of the beat (12–15 s, or near the model maximum on a long-beat model, see §7) does the situation
   change? (No turn means it is not a good beat.)
3. **First frame**: who is in frame, positions, facing, where they look. The first frame is not an empty shot (unless the
   empty shot is the hook).
4. **Last frame**: what picture the beat stops on.
5. **Who speaks, what, in what tone** (roughly 2–3 seconds per line; count whether it fits the duration).
6. **Continuity anchors**: what each character wears / their state, prop state (wet / dry / broken / which hand).

## 3. References and cast anchors

The reference image already carries each face, hairstyle and outfit. The prompt carries what the characters **do**, plus
any detail the image might lose.

- Under `ACTIVE REFERENCES`, write one short anchor per reference:
  `@Image N — <Name>: <age + role>, <current state>, <one or two features that stay visible>, <what this beat's action depends on>. Identical to the reference.`
  A character with lines and no voice reference may add a voice note (for example `low, hoarse male voice`). If the character has a voice reference (bound, or a clip for this shot), do not describe the timbre; write the voice reference line instead (see 3.1).
- **Do not re-describe the face, hair or clothes from the design sheet.** Long appearance text fights the reference
  image and makes the character drift.
- Restate in words, once, the details a model tends to drop: lettering, logos, an exact color.
- **Only list what is actually in this shot.** Anything named in the prompt gets pulled into frame.
- Consecutive beats in the same place reuse the same location reference so the room stays the same room.

### 3.1 A voice only works if the prompt says so

Giving a character a voice does **not** make the video model use it, whether the voice is bound to the character
(`attach_topview_drama_character_voice`) or is a clip you add for this shot only. The model only uses a voice when both
of these are true in the same beat:

1. The voice is in the beat's references (`set_topview_drama_beat_references` with `entityType: "voice"` and the
   character's id as `entityId`). Without `audioId` / `outputId` it uses the character's bound voice; with `audioId`
   (a project audio asset or an uploaded `fileId`) or `boardId` + `outputId` (a Board audio output) it uses that clip for
   this shot only, with no binding. The result returns a real `@Audio N` label.
2. The prompt says which character speaks with which voice, using that label.

So once the user says "this character uses this voice" (or you bind one, or the user hands you a clip), **every beat
where that character appears or speaks must have both**. For a one-shot clip, use the same clip in every beat of that
character so the voice stays the same. Do it in this order: set the references first, read the returned labels, then
write the prompt. Labels renumber whenever references change, so redo the prompt lines after any reference change.

Put one line per character with a voice reference at the **end of the reference header**, directly under the last `@Name: @Image N` line
and before the blank line and `SCENE CONTEXT`:

```text
@Scene: @Image 1
@Leon: @Image 2
@Rex·Titan Form: @Image 3
@Alien Sentinel: @Image 4
@Destroyer Atlantis: @Image 5
Leon @Image 2 Voice reference: @Audio 1
```

- Format: `<Name> @Image N Voice reference: @Audio M`. `<Name>` is written exactly as in the header; `@Image N` is that
  character's own image label in this beat; `@Audio M` is the label returned for that character's voice.
- Several characters with voices: one line each, in the order of their `@Audio` labels.
- A character who is heard but not seen (a phone voice, off-screen narration) has no image in the beat, so write
  `<Name> Voice reference: @Audio M` without the `@Image`.
- The labels are the real ones returned by the tools. The web editor shows the same prompt as `<<<Image N>>>` /
  `<<<Audio N>>>`; that is only display format, the meaning is identical.
- In `AUDIO`, do not re-describe the timbre of a character who has a voice reference (it fights the reference). Keep only
  delivery for that character (for example `breaking on the last word`) and describe characters who have no voice reference.
- Read the beat back after saving: the voice must appear in `mentionRefs` with an `@Audio N` label and
  `voiceReferenceForCharacterId`, and the prompt must contain the matching `Voice reference` line. A voice that is in
  only one of the two places is not used.
- A voice reference must be 2-15.2 s. The model also limits how many audio references one beat can carry
  (`supportHybridUploadsRef.maxAudios` in `get_topview_drama_capabilities`).

## 4. Each beat stands alone

Every generation starts from nothing and cannot see the previous beat. The prompt must make complete sense to a
reader who has seen nothing else.

Leave out: scene numbers, script headings, recaps, characters or props that do not appear in this shot, and phrases such
as "same as before" or "continuing from the last shot".
(To connect visually to the previous beat, use the beat's "continue previous beat" parameter; do not describe the
previous beat in the prompt.)

## 5. Where look and style go

Do not open the prompt with a paragraph about style. The first lines are the reference headers, then `SCENE CONTEXT`.
Put each look decision in the section that already governs it:

| Aspect | Section | What to write |
|-|-|-|
| Light | LIGHTING | source, direction, exposure, key and fill, haze: for this shot only |
| Color treatment | COLOR GRADE when the treatment is distinctive (for example desaturated teal night); otherwise inside LOCATION MAP and LIGHTING | color tied to a material and a light, never a flat list (see §9) |
| Lens character | OPTICS | field of view, rectilinear or anamorphic, depth of field, motion blur |
| Camera tonal character | CAMERA | highlight roll-off, tonal range, color rendering, described as a look and never by camera model |
| Skin and micro-realism | PERFORMANCE | pores, flush, living eyes, catch-lights, visible breath |
| Acting | PERFORMANCE | micro-pauses, exact eye-line, restraint, emotion as muscle movement |
| Physical behavior | PHYSICS | weight, inertia, contact shadows, liquids, fabric, particles |
| Composition | FIRST FRAME / BLOCKING | the framing logic for this shot; everyone in motion from frame one |
| Continuity | POSITIVE LOCKS | cast, props and place identical across cuts |
| Costume | WARDROBE when costume matters | material and condition, consistent with the scene |
| Overall finish, grain, speed | STYLE (last section before the locks) | overall finish, grain, real time or slow motion per segment |

Descriptive style (light, color, optics, physics, acting) lives inside the section it describes. Technical style (finish,
grain, frame rate) is one short suffix near the end.
**The project's art style** (the one configured on the project) is a separate line, `Visual style: <project style>`,
fixed between the first and second sentences of the closing lock (§11); omit the line if none is configured. `STYLE`
only covers finish, grain and speed, and does not repeat the project style.
Resolution, aspect ratio and duration are set by the slot parameters; **do not repeat them in the prompt**.
(This spec leaves out a separate output-settings section for that reason.)

## 6. Prompt layout

**Write only the sections this beat needs and delete the rest.** The order stays fixed: who and where first, then
framing and timing, then what happens, then how it looks, then what must hold.

```text
@Scene: @Image 1                         ← platform reference header (location first, then characters, props last)
@<Name A>: @Image 2
@<Name B>: @Image 3
<Name A> @Image 2 Voice reference: @Audio 1   <- one line per character with a voice reference, at the end of the header (see 3.1)

SCENE CONTEXT          One or two sentences: what happens, where, when, who stands where.
ACTIVE REFERENCES      One anchor per reference (see §3).
LOCATION MAP           Foreground / midground / background, where the camera sits, where the light enters, paths of movement.
FIRST FRAME / BLOCKING Frame one: who is where, facing which way, looking at what; the framing logic for this shot.
FORMAT MODE            Single continuous shot, sequential cuts, or timed multishot (see §7).
OPTICS                 Per segment: shot size, field of view in degrees, lens character. For timed cuts add "no drift mid-segment".
CAMERA                 Height, distance, movement, focus, operator side; camera tonal character as a look.
ACTION                 What happens, in order. Camera motion and subject motion are written separately. Each spoken line sits in the segment where it is said.
PERFORMANCE            Acting and skin realism, when the acting matters.
PHYSICS                Weight, inertia, contact, liquids, fabric, particles.
LIGHTING               Source, direction, exposure. The most important look section.
COLOR GRADE            Only when the treatment is distinctive.
WARDROBE               Only when costume matters: material and condition.
AUDIO                  Voices only: who speaks, timbre, tone (for a character with a voice reference, delivery only). No music and no ambient sound (the platform adds music later).
STYLE                  Overall finish, grain, real time or slow motion per segment (not the project style).
POSITIVE LOCKS         One-line promises about what must not change: costume state, prop state, place.
CLOSING LOCK           Three fixed platform sentences; the project style line goes between sentences 1 and 2 (see §11).
```

A **lock** is a one-line promise about something that must not change, for example `the keycard stays matte black in every shot`.
Spend words where control matters and stay brief elsewhere. Mention every important detail **one time**, clearly.
Length: as long as the necessary control points need, and no longer. A 12–15 s dialogue beat usually lands at
200–450 English words; a long beat usually lands at 400–800 for 25–30 s and scales with its length.

`OPTICS` and `CAMERA` come after the location and first frame and before `ACTION`: not as the first line (they compete
with the identity references) and not at the very end (the field of view gets ignored).

### Which sections for which type of beat

| Beat type | Must write | Often write | May skip |
|-|-|-|-|
| Hook (opening impact) | SCENE CONTEXT, ACTIVE REFERENCES, FIRST FRAME, OPTICS, CAMERA, ACTION, LIGHTING | PERFORMANCE, PHYSICS | WARDROBE |
| Dialogue confrontation | SCENE CONTEXT, ACTIVE REFERENCES, BLOCKING, FORMAT MODE, OPTICS, ACTION (with lines), PERFORMANCE, LIGHTING, AUDIO | CAMERA | PHYSICS, COLOR GRADE |
| Action / fight | SCENE CONTEXT, ACTIVE REFERENCES, BLOCKING, OPTICS, CAMERA, ACTION, PHYSICS, LIGHTING | COLOR GRADE | AUDIO (if no lines) |
| Reversal / burst | SCENE CONTEXT, ACTIVE REFERENCES, FIRST FRAME, ACTION, PERFORMANCE, LIGHTING | CAMERA | |
| Cliffhanger ending | SCENE CONTEXT, ACTIVE REFERENCES, FIRST FRAME, ACTION, PERFORMANCE, LIGHTING, POSITIVE LOCKS | | PHYSICS |

## 7. Cuts and timing

Choose the level of control the beat needs:

| Mode | How to write it | When |
|-|-|-|
| Single continuous shot | `one continuous shot, the camera does not cut on its own.` | A held emotion, one long action, a cliffhanger ending |
| Sequential cuts | `CUT 1 — …  CUT 2 — …  CUT 3 — …` | You want specific cuts but exact seconds do not matter |
| Timed multishot | State each HARD CUT at an explicit second | Many lines, or moments that must land on a clock (**default for dialogue beats**) |
| Freestyle | Do not lock the cuts | Empty or transitional shots (rare in short drama) |

**Default**: when a beat has 3 or more lines of dialogue, or 2 or more clearly different actions or camera setups, use a
**timed multishot**; otherwise a single shot or sequential cuts.
Whenever you specify cuts, add: `cuts only at the specified points, the camera does not cut on its own.`

Timed multishot format:

```text
0.0s to 3.5s — [description]
3.5s HARD CUT
3.5s to 8.0s — [description]
8.0s HARD CUT
8.0s to 13.0s — [description]
```

- The segments add up to the beat's target duration. Budget about 2–3 seconds per spoken line; **if the lines do not
  fit, remove lines instead of asking the actors to talk faster.**
- Cut types: `HARD CUT` (default), `SMASH CUT`, `MATCH CUT`, `INSERT CUT`, `REVERSE CUT`, `WHIP CUT`. Use fades and
  dissolves only when the user asks.
- Across the cuts inside one beat, keep the same cast, room geometry, screen direction, eye-lines, light, costume and
  prop state.

**Dialogue format** (written in the segment where it is spoken):

```text
<Name> @Image N ("<voiceover | inner thought, only when it is not plain speech>")("<delivery: concrete body / voice direction>"): "<the line, verbatim in the language of the user's script>"
```

Omit either parenthesis if it does not apply. Write delivery as concrete action and sound (`roars, killing intent showing`
/ `grins while bowing`), not just "angry".

### Long beats: models whose maximum is above 15 s

Models whose maximum duration `M` is above 15 s (read it from capabilities) can carry a whole continuous scene in one
beat, and the default is to plan toward `M` (SKILL.md §7). The same spec applies, with these changes. If the user's own spec
asks for shorter beats on such a model, write to their length and ignore this subsection.

- **Always use timed multishot** for a long beat, and write the whole timeline. A single continuous shot that long
  tends to wander.
- **Segment size and count.** 3–8 s per segment, about one segment per 5 s of beat (usually 5–8 for 25–30 s, 7–10 for
  38–45 s), no more than one hard cut per 4 s. Segments add up to the
  beat's duration exactly.
- **Three movements inside the beat.** Roughly the first third sets up and escalates (the hook hits in the first 2
  seconds), the middle builds to the turning point, and the final third carries the turn and stops on the last frame.
  Put the main turning point at about 60–80% of the beat, not at the very end, so it has room to land.
- **Dialogue capacity.** 2–3 s per line as always: about 8–10 lines for a confrontation, 4–6 when there is action. If
  the lines do not fit, remove lines.
- **Hold the identity longer.** Do the references and anchors once, keep at most 3 principal characters and one location,
  give every segment its own FOV plus `no drift mid-segment`, and make `POSITIVE LOCKS` cover costume, props and place
  for the whole beat. Do not re-describe faces mid-timeline.
- **Do not pad.** If the scene runs out of events, shorten the beat instead of stretching moments; empty seconds become
  filler motion.
- **Fallback.** If later segments drift, split the beat at its turning point into two shorter beats.

Example `OPTICS` and `ACTION` for a 30 s beat (the same gala scene as §13, extended; the other sections are written as
usual, with `POSITIVE LOCKS` covering the whole 30 s):

```text
OPTICS
Shot 1 47° MS. Shot 2 18° CU. Shot 3 29° MCU. Shot 4 12° ECU insert. Shot 5 84° WS. Shot 6 18° CU. Each segment: no drift mid-segment.

ACTION
0.0s to 4.0s — Victoria's finger jabs at the marble; the guests' phones rise behind her. Victoria @Image 3 ("hissing"): "Get on your knees and apologize, you clumsy little nobody."
4.0s HARD CUT
4.0s to 9.0s — Close-up on Emma. Two fingers slide into her apron pocket and lift out the Black Keycard @Image 4, holding it beside her face. Emma @Image 2 ("calm, almost gentle"): "Mrs. Sterling, you're standing in my hotel."
9.0s HARD CUT
9.0s to 14.0s — Victoria's smirk collapses; her eyes drop to the card, her pointing hand sinks, the necklace trembles against her collarbone. Victoria @Image 3 ("whispering"): "That's not possible."
14.0s INSERT CUT
14.0s to 18.0s — Emma's thumb slides along the keycard's thin gold edge, which flashes as it tilts. Emma @Image 2 ("calm, almost gentle"): "I bought it on Monday. Every room, every guest list, every name on that wall."
18.0s HARD CUT
18.0s to 24.0s — Wide: the ring of guests lowers its phones and the circle widens; two security guards step forward and stop either side of Victoria; Victoria takes one step back on the marble. Victoria @Image 3 ("voice cracking"): "You wouldn't dare." Emma @Image 2 ("quiet, final"): "Security. Please escort Mrs. Sterling out."
24.0s HARD CUT
24.0s to 30.0s — Close-up on Victoria's face; she looks to the crowd and no one meets her eyes; Emma's reflection holds steady in her widened pupils. Emma @Image 2 ("a faint smile, off-screen"): "And tonight, I'm only getting started."
```

## 8. Staging, pace and acting

- **Staging.** Say where each person stands, sits or moves, what the hands are doing, and what lies between the
  characters. `Two women one step apart on the staircase, her hand white-knuckled on the banister` tells the model far
  more than `they argue on the stairs`.
- **Pace.** Confrontations and confessions need held shots and silences. Action needs compression and short cuts. Land a
  reversal on one held close-up.
- **Acting.** Turn the emotion into something an actor can do on camera, and default to restraint; a whisper often hits
  harder than a shout.
  - Weak: `she is heartbroken.` Better: `she reads the message twice, her thumb hovers, then she turns the phone face down on the table.`
  - Weak: `he is furious.` Better: `he sets the glass down very gently, jaw working, eyes fixed on the door.`
- **Carry-over** (keep it in mind rather than writing a section): wet or dry, clean or bloodied, emotion from the
  previous beat, one time of day and one weather per location.
- **Camera.** Be specific and give every move a reason: field of view, height, direction.
  - `Slightly low 18° close-up, slow push in as she understands.`
  - `Locked-off 47° two-shot at eye level; the silence does the work.`
  - `Handheld 63° from behind her shoulder, trailing a half-step late.`

## 9. Make it measurable

- **Positive wording.** Say what should happen. Not `nobody leaves`, but `everyone stays seated, hands in view`.
- **Speed as a number.** Not "slowly", but `walks at about 5 km/h`; `camera pushes in at 1 km/h`.
- **Atmosphere as a number.** Not "a bit of mist", but `thin haze, about 30%, visible past 10 meters`. Across a sequence
  raise it in steps, for example 20% then 40% then 60%.
- **Large scale by comparison with a person.** Not "enormous", but `the door is twice the height of the man standing in it`.
- **Left and right are from the camera's point of view.**
- **Interaction with the environment, stated physically.** Rain runs off her hood, steam bends around his hand, her coat
  pulls toward the draft.
- **Emotion as muscle movement**, not as a label.
- **Color as material + light + role.** Not `she wears green and he wears gray`, but `emerald velvet coat catching the
  amber spill from the doorway`.
- **Layered space.** Name the foreground, midground and background separately.
- **White balance in Kelvin,** constant within one location: 3200K warm interior, 4000K neutral, 5600K daylight,
  8500K cold shade.
- **Put the camera on the shadow side of the subject and state the operator's axis**, for example `camera sits left of
  the pair, looking across the table, on the shadowed side of both faces`.
- **Describe gear by the look it produces, never by model name.** **No director names and no references to signature
  films.**

## 10. Shot size and lens

**Shot sizes**: ECU = a detail (eyes, a ring, a hand); CU = the face; MCU = head and shoulders; MS = waist up; WS = full
figure plus the room; EWS = the place itself.

**Lens steps.** Write field of view in degrees in the prompt, never millimeters, and only these values. The millimeter
column is only there to help you pick.

| FOV | About | Typical use in short drama |
|-|-|-|
| 180° | fisheye | POV, dream or distortion moments (rare) |
| 107° | 14–16mm | Huge interiors, epic establishing shots |
| 84° | 20–24mm | Establishing a room, groups in one frame |
| 63° | 28–35mm | Following a character, a handheld "you are there" feel |
| 47° | 40–50mm | The all-purpose natural view; two-shots at eye level |
| 29° | 75–85mm | Dialogue busts, picking one person out of a crowd |
| 18° | 100–135mm | Close-ups where the face must stay recognizable, reaction shots |
| 12° | 180–200mm | Hands, objects, a single detail |
| 8° | 300–400mm | Extreme compression, watching from far away (rare) |

Never write "23°"; choose the nearest step. In a timed multishot give the FOV **per segment** and add `no drift mid-segment`.

### Rarely needed techniques

- **Hidden-camera look**: combine three things at once: a blurred obstruction over a fifth to a third of the frame
  (pillar, doorway, branches), haze between camera and subject, and a far-away long lens (8° to 12°). Change the
  obstruction from beat to beat and keep the vantage point the same.
- **Long-lens compression** (8° to 12°): `dust hangs in the long, compressed air between camera and subject.`
- **Low wide**: `84° lens placed low, almost touching a small object` makes that object loom while the background falls away.
- **Intimate wide**: `63° to 84°` on a face that fills the center of the frame, with the surroundings still readable.
- **Extreme-FOV sequences (8° or 107°)** hold together only if all four are present: one shared location reference for
  the whole sequence; the FOV stated at the start of every segment; the FOV confirmed again at the end of every
  segment; color given through material and light. Otherwise the look drifts after two or three beats.
- **Whip pan**: `0.3s — A settled / 0.8s — WHIP, motion blur / 1.4s — B settled`. A whip shorter than 0.8 s reads as a
  plain cut with no blur.
- **Mixed speed (real time and slow motion)**: change speed only at a cut, and keep each segment at one speed.
- **Breaking or cracking without an impact point**: `the crowd PRESSES, it does not strike`; `the crack begins at the
  stressed edge and travels inward`; no single point of impact.

## 11. Closing lock (platform-fixed, append verbatim)

```text
Master-level cinematography and composition, fast-paced shot variation. Do not add any background music or ambient sound effects.
Visual style: <project style>
Do not generate subtitles, dialogue text, titles, timestamps, or any written text anywhere in the video.
Avoid shaky footage, distorted limbs, deformed facial features, character identity drift, and temporal flicker.
```

The `Visual style: <project style>` line always sits after sentence 1 and before "Do not generate subtitles…". If the
project has no configured art style, drop that line entirely and leave the other three sentences unchanged.

> These sentences contain "do not", which differs from the positive-wording rule in §9. This is the platform's existing
> fixed convention. When you use the default lock, append it verbatim and do not reword it. If the user wants to drop or
> change a sentence, you may say once what it prevents (for example burned-in subtitles, generated background music),
> then follow their choice.

## 12. Vertical (9:16) short drama notes

- Stack people vertically: put faces in the upper third and leave headroom. For two-person dialogue, prefer **alternating
  over-the-shoulder and single close-ups** to a wide side-by-side two-shot.
- Use a high proportion of close-ups and extreme close-ups; faces and lines carry most of the information in vertical.
- Express large scenes through height contrast (high and low angles, foreground occlusion) rather than spreading people
  horizontally.
- Never generate subtitles (the closing lock covers this); subtitles are added in post.
- For 16:9 / 21:9 projects, horizontal blocking and wide two-shots work; the FOV steps stay the same.

## 13. Full example (9:16, 15 s, dialogue confrontation + reversal, timed multishot)

This is a short-beat (15 s) example. For long-beat models see the long-beat subsection in §7. The example script is a classic Western "hidden owner" reveal. The dialogue is English because the script is English;
with a script in another language, the same lines would be written in that language.

```text
@Scene: @Image 1
@Emma Hart: @Image 2
@Victoria Sterling: @Image 3
@Black Keycard: @Image 4

SCENE CONTEXT
Night, the grand ballroom of the Aurelia Hotel during a charity gala. Victoria has just shoved Emma, a server, and spilled champagne across her own red gown; guests have formed a circle around them, and Victoria demands that Emma kneel.

ACTIVE REFERENCES
@Image 1 — the ballroom: crystal chandeliers, white marble floor, a ring of guests in black tie and evening gowns. Identical to the reference.
@Image 2 — Emma Hart: woman in her late twenties, protagonist, black server uniform with a white apron, champagne soaked into one sleeve, upright and calm. Identical to the reference.
@Image 3 — Victoria Sterling: woman in her fifties, antagonist, red satin gown, diamond necklace, champagne stain on the bodice. Identical to the reference.
@Image 4 — Black Keycard: matte black card with a thin gold edge line and a blank face, no printed text. Identical to the reference.

LOCATION MAP
Foreground: out-of-focus champagne flutes on a silver tray, lower right. Midground: Victoria stands over Emma on the marble floor, close enough to touch. Background: a ring of guests with phones raised, chandeliers overhead, two dark-suited security guards by the far doors. Warm chandelier light falls from above; cool daylight-balanced light spills from tall windows on the right.

FIRST FRAME / BLOCKING
Vertical frame. Emma stands centered in the lower half, shoulders square, eyes level with Victoria's; Victoria leans in from the upper third, right arm extended, finger pointing at the floor between them.

FORMAT MODE
Timed multishot, cuts only at the specified points, the camera does not cut on its own.

OPTICS
Shot 1 47° MS, no drift mid-segment. Shot 2 18° CU, no drift mid-segment. Shot 3 29° MCU, no drift mid-segment. Natural rectilinear lens character, shallow depth of field on the close-ups.

CAMERA
Shot 1 eye-level, locked off, on the shadowed side of Victoria. Shot 2 eye-level, slow 1 km/h push-in. Shot 3 slightly low angle, locked off.

ACTION
0.0s to 4.0s — Victoria's finger jabs at the marble; the guests' phones rise behind her. Victoria @Image 3 ("hissing"): "Get on your knees and apologize, you clumsy little nobody."
4.0s HARD CUT
4.0s to 10.0s — Close-up on Emma. She does not move her feet; two fingers slide into her apron pocket and lift out the Black Keycard @Image 4, holding it beside her face, edge catching the chandelier light. Emma @Image 2 ("calm, almost gentle"): "Mrs. Sterling, you're standing in my hotel." A beat of silence. Emma @Image 2 ("calm, almost gentle"): "I bought it on Monday."
10.0s HARD CUT
10.0s to 15.0s — Victoria's smirk collapses; her eyes drop to the card, her pointing hand sinks, and the diamond necklace trembles against her collarbone. Behind her the two security guards step toward the camera and stop at either side of her. Victoria @Image 3 ("whispering, voice cracking"): "That's not possible." Emma's reflection holds steady in Victoria's widened pupils.

PERFORMANCE
Emma: breathing slow and even, catch-lights steady, a faint pressed smile that never reaches full. Victoria: nostrils flare, a visible swallow, color drains from her face, lips pale.

PHYSICS
Champagne drips from Emma's sleeve cuff onto the marble; the keycard's gold edge flashes as it tilts; the necklace swings and settles.

LIGHTING
Warm chandelier key from above at 3200K, soft shadow under the brow lines, cool 5600K edge light from the right-hand windows.

WARDROBE
Emma: black server uniform in matte wool, white cotton apron, one sleeve dark and wet with champagne. Victoria: red satin gown with a wet dark stain across the bodice.

AUDIO
Voices only. Emma: low, calm female voice. Victoria: sharp, mature female voice that thins to a whisper at the end.

STYLE
Photoreal cinematic drama, fine film grain, real-time speed throughout.

POSITIVE LOCKS
Emma's sleeve stays champagne-stained in every shot; the keycard stays matte black with a thin gold edge and a blank face; the ballroom stays the same in every shot.

Master-level cinematography and composition, fast-paced shot variation. Do not add any background music or ambient sound effects.
Visual style: <project style>
Do not generate subtitles, dialogue text, titles, timestamps, or any written text anywhere in the video.
Avoid shaky footage, distorted limbs, deformed facial features, character identity drift, and temporal flicker.
```

(Replace `<project style>` with the project's configured art style description; delete that line if none is configured.)

## 14. Self-check (for prompts written with these defaults; with the user's spec, check against their spec instead, plus the first item)

- [ ] Reference headers complete with real labels; location first, then characters, props last; real names
- [ ] Nothing named that is not in the shot
- [ ] No style paragraph at the top; each look decision sits in its own section; the `Visual style` line sits between
      closing-lock sentences 1 and 2
- [ ] The prompt stands alone (no "previous shot" / "same as above")
- [ ] Frame one is populated and says who is where and looking at what; the last frame is stated
- [ ] OPTICS and CAMERA sit before ACTION (not first, not last)
- [ ] FOV in degrees from the lens steps; every timed segment has an FOV plus `no drift mid-segment`
- [ ] For a long beat (above 15 s): timed multishot with segments of 3–8 s (about one per 5 s), the main turn at about 60–80%, at most 3 principal
      characters and one location, and no padding (skip this item if the user's spec sets other lengths)
- [ ] If cuts are specified, "cuts only at the specified points" is present; segments add up to the target duration; dialogue fits
- [ ] Positive wording, speeds in km/h, atmosphere in % and meters, emotion as muscle movement, left / right from the camera
- [ ] Color is material + light + role, not a list; white balance in Kelvin
- [ ] Camera on the shadow side with the operator's axis stated, where the shot depends on it
- [ ] No director names, signature works or equipment model names
- [ ] Dialogue is verbatim in the language of the user's script (untranslated); all other structured text is English
- [ ] The three closing-lock sentences are complete and verbatim
