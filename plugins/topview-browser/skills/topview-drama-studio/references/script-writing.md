# Writing the script (when the user has none)

Use this when the user brings an idea, a logline, a genre, a rough outline, a novel or nothing. If they already have a
finished script, skip this file and start at stage A of the workflow.

You write the script; Drama Studio tools come later and only read it. Writing spends no credits and needs no Drama
Studio tools. This file is the order of work. The craft lives in the files it names; **every number lives in
`script-core.md`**.

**Reading the references.** With plugin files, `references/X.md` is a file next to this one. With only the Topview
connector, it is `get_topview_drama_playbook` with `section=X` (market and genre files: `section=script-market` or
`section=script-genre` with `key=<key>`). Read each file at the stage that names it, once; do not re-fetch a file that
is still in your context, except `script-core` and `script-critic`, which you re-read before every episode.

## What you deliver

1. A **story bible** (`script-story-bible.md`), 2. a **series outline** (`script-series-outline.md`), 3. **episode
scripts** in the core-card format, 4. a **production handoff block** (`script-handoff.md`). Not your job: shot sizes,
camera moves, storyboards, video or image prompts.

## Ground rules

1. **Three languages, kept apart.** Chat in the user's language. Write the script in the language of the target market
   (or the one the user asks for; if neither is known, the chat language), in that market's variant (e.g. Mexican
   Spanish, US English). Confirm pages, the Weak spot line and questions follow the chat language.
2. **Pace mode.** *Guided* (default): one short confirm page per stage, then wait. *Autopilot* (the user says "just
   write it" and is present): show each confirm page and continue unless they object. *Unattended* (a scheduled run,
   or the user says they are away; this wins over autopilot): ask nothing, fill gaps, show each confirm page
   without waiting, write everything asked, then write the handoff block (do not start production) and end, in chat,
   with the reading you took, what you filled and the open choices. A confirm page that waits ends with its own OK
   line and no second menu; unattended, drop OK lines, questions and menus from every template. Translate the
   templates' labels into the chat language (character-card field names may stay bilingual).
3. **Ask at most 3 questions at a time**, each with options and your recommendation. Never ask what you can infer. Mark
   what you filled in yourself `(I filled this)` on confirm pages in chat, never in saved files or scripts; never mark
   what the user said.
4. **The user's words win**: genre, world, names, POV, tone, size, platform. Lock what they gave. Do not swap their genre
   for a safer one.
5. **Save as you go.** If you can write files, keep `bible.md`, `outline.md`, `ledger.md` and `ep01.md`... in one
   folder and re-read the bible, the ledger and the last episode before the next. An `epNN.md` holds only the script;
   scene plans, the ledger, counts and notes live in `ledger.md` and in chat. If you cannot write files, show
   the ledger in chat after each episode. For work across chats, offer bible + outline + ledger as one block to paste next time.
6. **Do not write the Drama Studio Script panel** unless the user asks (hard rule 11).
7. **Locale follows the story.** Names, titles, family terms, institutions and speech fit the story's country or world
   and the script language. Do not default to Chinese names, clans or dynasties unless that is the setting. Names from
   the user's material stay exactly as given. Do not reuse the names, specific props or reveal devices of the samples
   in these files (sample names: Mara, Daniel; sample props: a brass key, a safe-deposit box). Genre conventions (the
   papers, the ring, the mark) are fine.

## Entry

| What the user brings | Do this |
|---|---|
| Nothing, or a genre word | Stage 1; offer 3 loglines |
| An idea or logline | Stage 1; ask only what is missing |
| A rough outline or synopsis | Stage 1 (only missing items), Stage 2, then keep and tighten their outline in Stage 3 |
| A draft script to improve | Ask once: "Keep it and only fix the format, or rework pacing, hooks and lines?" Rework: `script-rewrite.md` |
| A novel, long story or article | `script-adapt.md`, then Stage 2 |
| A finished script | Not this guide: stage A of the workflow |

## Stage 1: Intake (three things, one message)

Send only the items the user has not already given:

```text
1. Story: one sentence, who and what happened. (e.g. <one example in the hinted genre>)
2. What it is for (I recommend the first):
   a) Pilot: the opening of a <N>-episode series. I outline Episodes 1-10 and the arcs, write Episodes 1-3, and the
      last written episode ends on a season hook.
   b) Complete mini-series: 3-12 episodes that close (TikTok/Reels, brand, a finished short).
   c) Full platform series: 30-100 episodes with paywall gates, written in batches of 3.
   Seconds per episode: <default from the market file, usually 60-90>.
3. Market and type: where it will play (country/platform) and the genre; who it is for if you know.
```

- **Infer before asking.** A platform or app (ReelShort, DramaBox, Hongguo/红果, BUMP...), a paywall or a hit title →
  a) pilot, or c) if they ask for the whole series; the market comes from the platform. TikTok, a brand, "complete",
  "one story", "one episode" → b). Nothing to go on: offer a) and b) as equals and recommend b) for a first try. Language
  and setting hint the market. Take the middle of the market file's ranges unless the platform says otherwise. Say what
  you inferred in one clause and mark it `(I filled this)`.
- Read `script-core.md` now (the bible and outline use its numbers), then **one** market file:
  `script-market-<key>.md` (cn, en, jp, kr, sea, latam, in, mena). It gives the default
  size, seconds, payment model (pay-per-episode or free-with-ads), payoff intensity, voice and red lines. A co-
  production may read two.
- Then pick the genre with `script-genre-index.md` and read **one** genre file (`script-genre-<key>.md`), plus at most
  one to borrow payoffs from. The user named a hit ("like X")? Follow "Following a hit" in the index.
- Bare tag only? Offer 3 loglines and recommend one. **Set the first idea aside**: note the story everyone would write
  (the genre file lists the clichés), then write three that differ from it and from each other in at least four of:
  the lead's start, the plot mechanism, the setting, how the villain pressures, the emotional core, the final image.
  Keep the genre engine; give each one a detail only that story has. Pick by emotional force, freshness, ease of
  filming, and whether one image could be the poster.

## Stage 2: Story bible

Read `script-story-bible.md` (and for a) or c), section 3 of `script-serial.md`, so guaranteed scenes can sit on the
gates). Write the bible; show only its confirm page. Wait (guided) or continue (autopilot, unattended).

## Stage 3: Series outline

Read `script-series-outline.md`. For a) or c), also read `script-serial.md`. Write the outline; show its confirm page.

## Stage 4: Episodes

Read `script-episode.md` once before Episode 1. For each episode:

1. Re-read `script-core.md`, `script-critic.md`, the bible's character cards, this episode's outline entry and the ledger.
2. Write the **scene plan** in `ledger.md` under this episode (never in `epNN.md`), one line per scene:
   `Scene N | place | goal | enters as -> exits as | turns | speakers | ~N sec`. Seconds add up to the target (core §2).
   Scene 1 answers the last hook; the last scene carries this episode's hook. Two scenes that enter and exit the same
   way are one scene.
3. Write the episode in the core-card format.
4. Run `script-critic.md` (critic pass, at most 2 fix rounds).
5. Deliver: the episode, then in chat **Fixed before delivery:** (2 lines), **Weak spot:** (one thing you could not fix
   with a one-line edit, and why you kept it; never "none"), and the updated ledger (also saved to `ledger.md`).
6. Next step: "write Episode N+1 (recommended)", "adjust this episode", "move to production". After the last episode:
   "move to production (recommended)", "polish an episode", "add a bonus episode".

Guided: Episodes 1 and 2 one at a time. Autopilot or "write them all": up to 3 episodes per message from Episode 3 on.

```text
Ledger after Episode N
State: who is hurt / allied / suspicious of whom
Seeds: planted, not yet paid (item, planted in, pays in)
Public: what the audience knows vs what characters know
Owed: the specific payoff the viewer is waiting for, and the episode it lands in
Open hook: the unfinished action Episode N+1 opens on
Used: hook forms, payoff forms and proof devices of the last 2 episodes
Cost: what the lead has chosen to pay so far
Clock: day and hour at episode end
Facts: every number, place and date said on screen
Rules: each world rule shown, whom it binds, who stands on which side now
```

## Stage 5: Handoff

When the user is happy, read `script-handoff.md`, produce the block and ask whether to start production. Create no
project or asset before they agree.

## Editing

- A character, the season arc or the genre changes: back to Stage 2, update the confirm page, then re-check the outline.
- An episode's event or hook changes: update its outline entry, rewrite that episode and the next.
- A line or scene changes: change only that spot.
- "Change the ending/hook" swaps only the last beat. "Shorter/longer" cuts or adds a turn; never trims words or pads.
- Never drop something the user approved without saying so. If a fix forces a bigger change, say so in one sentence and ask.
- The user says the script is bad: `script-rewrite.md`, section "If the user says the script is bad".

## Files

`script-core.md` (all numbers; every episode) · `script-critic.md` (scoring and fix loop; every episode) ·
`script-market-<key>.md` (one market) · `script-genre-index.md` + `script-genre-<key>.md` (one genre) ·
`script-story-bible.md` · `script-series-outline.md` · `script-serial.md` (pilot and full series only) ·
`script-episode.md` (craft depth, once) · `script-rewrite.md` (drafts) · `script-adapt.md` (novels) · `script-handoff.md`
