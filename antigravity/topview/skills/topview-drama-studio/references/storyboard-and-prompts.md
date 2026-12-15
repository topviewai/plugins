# Shot planning and write-in order (stages E–F)

**One beat = one video generation = one continuous video segment.** The quality of the shot list decides the quality of
the final video. These stages cost no credits.

**The shot sizes, durations and rhythm laws below are defaults for users without their own storyboard approach.** If
the user has their own shot list, pacing rules, shot length, or house style (for example no hook-first opening, longer
takes, a fixed shot template), follow theirs. See SKILL.md §2. Two limits still apply: a beat never exceeds the chosen
model's duration limit, and the write-in order in section 2 below.

## 1. Lay out the shot list in the conversation first (stage E)

Present the episode as a table for the user to confirm before writing anything into the project. One row per shot:

| # | One-line content | Location | Characters (look) | Props | Duration | Function (hook / escalation / burst / reversal / cliffhanger) |
|-|-|-|-|-|-|-|

### Shot count and duration

- **Read the model maximum `M` first** (SKILL.md §7, from `get_topview_drama_capabilities`):
  - **Short-beat models (`M` of 15 s or less)**: each beat is **12 s up to `M`** (the range where one generation stays
    most coherent); a hook beat may be 10 s up to `M`.
  - **Long-beat models (`M` above 15 s)**: **plan toward `M`. A continuous scene is one beat of about 85–100% of `M`**
    (25–30 s when `M` is 30, 38–45 s when `M` is 45). Fill a beat toward `M` by merging the continuous interaction
    before you consider splitting; split only at a real scene change, a time jump, or the point where the situation
    turns and the next part needs a different location or cast. A hook beat may be shorter (10–20 s) so it hits hard.
    **Never pad**: a moment that is naturally 12 s stays 12 s; stretching it makes the model invent filler or slow
    motion.
  - Always: do not cut one scene into several 3–5 s fragments, because the joins between fragments feel unnatural.
- Merge continuous interaction in the same scene into one beat. One beat may contain several lines of dialogue,
  several actions, even cuts inside the shot.
- **Scripts written with this skill** carry `[cut]` lines (natural cut points, about every 12-15 s) and a scene map in
  the handoff block. With `M` = 15, split a scene at its `[cut]` lines; with a longer `M`, merge the stretches between
  cuts up to `M`. Never split inside a line or between a line and the reaction it causes. Keep the script's lines and
  their order; plan beats around them instead of rewriting dialogue.
- Target length → beat count: divide the target by the default beat length and round. For reference, with `M` = 15:
  30 s = 2–3 beats, 60 s = 4–5, 90 s = 6–7, 120 s = 8–9; with `M` = 30: 30 s = 1 beat, 60 s = 2–3, 90 s = 3–4,
  120 s = 4–5; with `M` = 45: 45 s = 1 beat, 60 s = 1–2, 90 s = 2–3, 120 s = 3. Keep the sum of beat durations within
  ±10% of the target.
- A beat never exceeds `M`.
- **Long-beat limits (any beat above 15 s).** A long beat carries at most 3 principal characters and one location, and
  one main turning point (a minor one is allowed). If the scene needs more people, more places or two big turns, split
  it there. See `video-prompt-system.md` §7 for how to write the timeline.
- If the user's own spec sets beat length (for example 15 s beats on a long-beat model), follow it; planning toward
  `M` is only the default for users without one.

### Short-drama rhythm laws

1. **The first beat is a hook.** Never open on calm daily life. Cut in at the explosion point of the consequence and
   skip the causes: the conflict itself goes on screen. Self-check: if you delete beat 1, can viewers still follow from
   beat 2? If yes, beat 1 was unnecessary setup.
2. In episode 1, the first 30 seconds (about 3 beats on a short-beat model, the first beat on a long-beat model) must make
   viewers know **who the protagonist is, what predicament they are in, and what they want**. Deliver identity through
   one line of dialogue or a visible status cue (a uniform, who bows to whom). Never through a caption or on-screen text:
   video generation draws no text and post-production text is not available.
3. Every 30–45 seconds of screen time (2–3 beats on a short-beat model, every 1–2 beats on a long-beat model) include
   a visual reversal or impact image; emotion never sinks to a trough; every beat advances the
   plot, with no pure setup beats.
4. Prefer hard cuts to transitions. Do not write "he goes home"; cut to "he pushes the door open and finds the house in
   ruins".
5. **The last beat is a suspense hook**: stop on the biggest question or danger so viewers want the next episode. Never
   end on a calm "everything is resolved" image.
6. Dialogue is short and forceful, and each line does double duty (advances plot + builds character or conflict). Every
   beat has at least one line; **no pure-action gap longer than 5 seconds**. A pure confrontation beat carries about one line
   per 3 s and a beat with action or scene change about one line per 5–6 s (4–5 and 2–3 lines in 15 s, 8–10 and 4–6 in
   30 s); every line still takes 2–3 s. Inner monologue / voiceover totals no more than 2–3 lines in
   the whole episode and only shows the gap between surface and truth.
7. Lines must follow each character's speech style; two characters' lines should never be swappable.

### Shot list self-check

- [ ] First beat is a hook; last beat is a suspense hook
- [ ] Each beat follows the model's duration tier (12 s up to `M`, or about 85–100% of `M` on a long-beat model) or the user's own length,
      or has a reason; total length is close to the target
- [ ] Every character, location and prop in each beat exists as an asset in the project (a final image is only needed before video generation in stage G, not to attach the reference in stage F)
- [ ] Adjacent beats in one scene use the same location asset (consistent space)

## 2. Call order for writing each beat in (stage F)

**Strictly one beat at a time, serially.**

```text
create_topview_drama_beat            # bring displayName and video params (model / duration / resolution); control position with "insert after beat X"
set_topview_drama_beat_references    # attach references; read back the real label (@Image N) of each reference
update_topview_drama_beat            # write the full prompt using the real labels (reference headers + sections + closing lock)
```

- Naming: one scheme for the whole episode, `Scene N · Shot M`.
- **Attach references first and get the labels, then write the prompt.** Labels are assigned by the platform; never
  number them yourself.
- **Attach references even when the assets have no image yet.** The reference binds the entity; the platform fills in its current selected image whenever one exists. The tool still returns the real `@Image N` label, so write the reference headers and inline labels now. Do not leave placeholders like `@Image TBD`, and do not postpone attaching references until images exist.
- **Never forget the location reference.** Custom beats (every beat created in this workflow is a custom beat) **do not
  get an automatic location reference**. You must attach the matching location yourself and write the
  `@Scene: @Image N` header in the prompt.
- Reference order is label order. Reordering changes labels; read back and update the labels in the prompt afterwards.
- After the whole episode is written in, **read back** with `get_topview_drama_production` and check every beat: prompt
  non-empty, references complete, labels match the prompt, params valid. Fix gaps on the spot; do not report "done"
  before that.

## 3. How to write each beat's prompt

Before writing each beat, read `video-prompt-system.md`: answer the six Beat Brief questions, then write with the section
layout (reference headers → scene context / active references → location map / first frame → format mode → optics / camera →
action and dialogue → performance / physics / lighting → audio / style / locks → closing lock). This file only covers how to lay out shots and in what
order to write them in; it does not repeat the prompt format.

### From shot list row to Beat Brief

For each row of the shot list, fill in six things when you reach the prompt: the beat's function, its turning point, the
first frame, the last frame, the dialogue and tone, and the continuity anchors. A beat whose turning point you cannot
state should not stand alone: merge it or drop it.
