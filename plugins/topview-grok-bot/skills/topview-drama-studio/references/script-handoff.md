# Production handoff

The script is done when the user says so. Production in Drama Studio builds assets and shots from it. Give the
production stages what they need in one block, and do not do their work for them.

## 1. What to produce

Show the user this block, then ask whether to start production (unattended: do not ask; list it as an open choice).

```text
Production handoff

Project: <title>   Script language: <language/variant>   Market: <market>   Aspect ratio: 9:16 (I filled this)
Episodes ready: <list>   Seconds per episode: <S>   Art style: <ask, or leave to production>

Characters (names exactly as in the script; every speaking role):
- <Name> | Role: <<=64 chars> | Tags: <3 to 5> | Visible seed: <age, ethnicity and skin tone, height and build, hair,
  outfit, tell> | Looks: <outfit name: scenes> | Voice: <timbre, age/gender, pace, e.g. "low, hoarse male, slow">
Places (space only, no people):
- <Place>: <times of day used, light, 3 to 5 fixtures>
Key props (only plot-changing ones):
- <Prop>: <material, color, size, one recognizable detail>

Scene map:
- <N-M> | <place, time> | speakers: <names> | silent: <names> | looks: <who wears what> | ~<sec> | cuts: <count of [cut]>

Script files: <paths, or "in this chat">
```

The block is shown to the user: no instructions to yourself and no line about the Script panel (hard rule 11 decides
that; never call it a limitation).

## 2. Rules

- **Names are final.** Production copies them into every shot.
- **Visible seed is a seed.** Production writes the full appearance from it. Only what a camera can show; no
  personality words. Ethnicity and height are required by the character sheet.
- **Looks.** Same face, different outfit (wedding gown, uniform, disguise) = looks of one character, with the scenes.
  Different face or body (child and adult, human and creature) = a separate character.
- **Voice** is timbre and pace only (the speech style card is about words, not sound). If the user wants fixed voices,
  production asks about voice clips later.
- **Scene map and cuts.** A continuous scene may become several video segments. Production splits at the `[cut]` marks
  for short-clip models and merges stretches for long-clip models; keep the same people present across a cut.
- No camera ideas, shot lists or prompts. If the user wants them, production does it with its own spec.

## 3. When the user has their own style rules

Follow their character sheet, shot guide or style for what it covers; use this guide for the rest. Say in one line which
one you are using.

## 4. After handoff

Offer, with a recommendation:
1. Start production: create the project and the asset list for confirmation (recommended).
2. Polish a specific episode first.
3. Write the next episode (if the outline has one left; a finished series offers "add a bonus episode" instead).
