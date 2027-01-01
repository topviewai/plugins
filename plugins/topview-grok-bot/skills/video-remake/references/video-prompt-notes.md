# Writing a video prompt for the selected model

Video models read the same prompt differently. Use the notes for the model the live options returned, on a Board or on a Canvas. They cover only the prompt text; settings come from the live options. Never apply them to a prompt the user called final.

## For every model

- Look at the start picture before you animate it. If something in it contradicts the action, such as a cap that is both on and off, or a sad face for a happy line, correct the picture first.
- In a clip of 15 seconds or less, plan no more than one shot for every three seconds or so, unless the user asked for a fast cut. Say what happens first, and leave the last second free of new events.
- When a character speaks on screen, let the video model make the voice and the picture together. Do not make a silent shot and add the voice later, unless no offered model can speak or the user needs a particular voice.

## Seedance 2.0

- It follows the order of numbered shots but not written seconds. Number the shots ("Shot 1", "Shot 2"), name the cut between them, and leave the seconds out.

## Seedance 2.5

- Write each spoken line in braces, `{Throw it in your bag.}`, music cues in parentheses, `(soft piano)`, and on-screen subtitle text in 【corner brackets】. Describe ambience and sound effects in plain words.
- Describe the action in stages. Use seconds only when the user gave timings or approved a script that has them, or when the clip is longer than about 15 seconds. A clip that holds several shots gets one block per shot, with the cut between them named.
- Add no quality phrases, negative prompts, or "no subtitles" or "no watermark" lines the user did not ask for. The exceptions are the sound line, which may end with "no music" or say "no dialogue", and a line that corrects a fault seen in an earlier result.

## HappyWan

- Give each shot its own block: its seconds, the picture, the exact line, and the cut to the next one. It keeps to written seconds closely.
- Put spoken lines in plain quotation marks and name the speaker, such as `Voice-over: "Throw it in your bag."` Do not use braces.
- When a reference video is attached, begin with what it guides, such as shot order and pace, and what must not come over from it, such as its titles, brand and place.
- Words on screen work, in Chinese as well. Give the exact words, the position, the style and the seconds. For captions, ask for each spoken line at the bottom of the picture, word for word.
- For food, liquids and falling things, say how many times it happens, where it ends up, and that it stays in view.
- Its voices are often quiet. Listen to the result before you deliver, and tell the user when a voice is hard to hear.
- It takes small reference videos that other models refuse. One clip can take 15 to 35 minutes: say so when you start it.
