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
- Give one scene two to five real changes if the length allows. More changes are not a reason for more scenes.
- Describe the camera by its effect, such as "closer as she decides". Use shot lists, lenses and timings only when the user asks for them or the script already has them, and then keep their order.
- Leave music out of the clips, so that one track can be added to the whole video later.
- If the model accepts fewer references than the scene needs, split at a real change in the story, or ask which element matters most. Do not drop one silently.
