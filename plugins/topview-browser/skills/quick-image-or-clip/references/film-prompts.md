# Prompts for recurring elements and scenes

For stories with people or places that return. A prompt the user calls final is used word for word. A short explainer needs only the style line and the scene text.

## Style line

Write 50 to 200 words once for the whole video: medium, main and accent colours, light and contrast, texture, camera feel and mood. No named people, no single place, no plot. It stays text. For each image or scene take only the parts that can be seen there; do not paste the whole text, and do not attach a style picture as a reference.

## Reference pictures

Make one picture for each element that returns. When the user supplied a picture, use it, describe only what is visible in it, and do not generate a replacement.

| Element | Describe | Picture to ask for |
|-|-|-|
| Person | Apparent age, build, face shape, skin, eyes, hair, the full outfit down to the shoes with materials, accessories, posture | Horizontal sheet, plain white background: one large chest-up portrait, then full-body front, three-quarter and back views, neutral stance, shoes visible. One person only, no text |
| Place | Layout, architecture or ground, materials, time of day, weather, where the light comes from, fixed furniture | Horizontal sheet with four views of the same empty place: wide, opposite side, from above, one detail. No people, no text |
| Object | Shape, material, scale, markings, wear | The object alone on a clean background. Only for objects the story depends on |

Use the full description as the image prompt. "Same woman as before" or "cinematic character" loses the identity.

## Scene text

Write in the language of the script. Save the full text in the scene card, not a one-line summary.

```text
Scene Header: Night, interior, Corner Shop <<@shortCode>>, cold strip light with a warm lamp at the till

What is happening and why it matters, in two or more paragraphs: who is where, what they do, what changes, how the light and materials react, each line of dialogue with its speaker and delivery, and the picture the scene ends on.

SFX: fridge hum, rain on the awning, no background music

Visual style direction: the parts of the style line that can be seen in this scene
```

- Name every returning person, place and object in each scene where it is visible, with the code the tools returned. A name in the text is not enough: attach the same item as an input.
- Write what the camera would record. A feeling becomes what the body does and where the light sits: "she reads the message twice, then turns the phone face down on the table", not "she is heartbroken". Words that only praise the picture, such as "epic" or "stunning", give the model nothing to draw.
- Say where each person stands or sits, what the hands do and what lies between the people. Give a speaker something to do while talking, and write the delivery next to the line, not inside it.
- Add no spoken line and no event that the user did not write. If one would help, offer it below the prompt.
- Start a scene in the middle of the action, not on someone arriving or getting ready.
- Give one scene two to five real changes if the length allows. More changes are not a reason for more scenes.
- Describe the camera by its effect, such as "closer as she decides". Use shot lists, lenses and timings only when the user asks for them or the script already has them, and then keep their order. When a scene has several shots, give each its own block with its framing, one camera move and one event, and name the cut between them. Seedance 2.0 follows numbered shots but not written seconds: on that model, number the blocks and leave the seconds out. A scene longer than about 15 seconds in one generation always gets a full timeline with seconds, as `long-clips.md` describes.
- In 9:16, place two people one behind the other, over the shoulder, with the faces in the upper third. Show a large place by height, such as a low angle or a doorway, not by width.
- Name the sounds of the place and of the action, and for a quiet moment one close sound, such as a breath or a pen click.
- Leave music out of the clips, so that one track can be added to the whole video later.
- If the model accepts fewer references than the scene needs, split at a real change in the story, or ask which element matters most. Do not drop one silently.

## From a feeling to a picture

Use a row when the script names the feeling of a scene and neither the script nor the user has set the look. Write the choices into the scene text; do not write the feeling.

| The scene should feel | Framing | Camera | Light | Sound |
|-|-|-|-|-|
| Tense | Closer with each beat | A slow move in, or still and waiting | One hard light from the side, deep shadow | A quiet room and one small repeating sound |
| Joyful | Medium, people together in the frame | Moves with them | Soft, bright, warm | A lively room |
| Sad or alone | Wide, the person small, empty space around | Still, or a slow move away | Soft, low contrast, cool | Thin and distant |
| Close, tender | Faces close, background soft | A slow drift | Window or evening light from behind | Breath and small sounds |
| Funny | Wide enough to see the whole body | Still | Bright and even | Silence after the line |
| Awe | Very wide, the person small against the place | A slow rise or move in | From behind, through haze | The place, then quiet |
| Triumph | From below, medium to close | A move in or a rise | Strong, from behind | Quiet, then one clear sound |

Across a scene, keep one long hold for its key moment, and cut the rest as soon as the action or the line has landed.

## Read it once more before a paid step

Read the scene text as someone who has seen nothing else. Who is where in the first picture, and looking at what? Where does the light come from? What is the last picture? Can any sentence be read two ways? The model fills every gap itself, and seldom the way the user pictured it.
