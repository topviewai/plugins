# The UGC frame

One still, made before the video, that shows how the ad will look. A frame that looks like an advert gives a video that looks like an advert, and a picture costs a small part of a clip. Where this file differs from the production references on the choice of image model or on how the frame is used, this file applies.

## Choose the image model

The usual default is tuned for clean design work and makes people look retouched. Choose for this job, from the live list, every time:

1. A model the user named, when it is offered.
2. Read `topview_get_generation_config` with `type` `image` and `taskType` `image_edit` (`text_to_image` only when no product is in the picture). Take a model whose `labels` name UGC.
3. If no label does, take a model whose `intro` says it is for UGC, candid or natural-looking people. With several, take the newest version.
4. If neither helps, Seedream 5.5, and after that the preferred model.

On 2026-12-24 no image model had a UGC label. Seedream 5.5 was the only one whose `intro` named UGC. Read the list again instead of relying on this line: a newer model may have the label by now.

- The Canvas options show no `labels` or `intro`. Choose from the list above first, then find the same model on the Canvas with `get_topview_canvas_generation_capabilities`. Its `models` filter takes the `backendModelCode`, such as `seedream-5.5`, not the display name; a display name returns an empty list.
- Shape: the shape of the video, normally 9:16. Size: 2K where it is offered, so that skin and label hold up.
- Say in one short sentence which model you took and why.

## Design the moment

A picture looks posed because of what happens in it, not because of the skin. A person who does nothing but hold the product beside the cheek, label square to the lens and eyes on the viewer, is an advertisement, however real the pores and however messy the room. Decide the moment first, then write the picture.

**Test before spending:** say in one line what the person is in the middle of. If the line is "she shows the bottle" or "he holds the jar and smiles", choose another moment.

### 1. Pick how it is filmed

Choose one row by the product and the first line of the script. Take another row for the next ad, so that a set does not look as if one person filmed it.

| Look | Good for | Seen from, and what fills the frame | What the person is in the middle of |
|-|-|-|-|
| In use | Creams, make-up, shaving, tools | A shelf just below the chin, both hands free, face large | Fingertips spreading, one side done and the other not. The product hangs forgotten in the other hand, near the lens |
| Pushed at the lens | Small things with a name on them | A low table or an outstretched arm. The product is nearer than the face, large, covering some shoulder or cheek | Making a point with it, head tilted, half a word out |
| Filmed by someone else | Drinks, clothes, routines | Standing height, two steps away, from the hips up, a door frame or a counter edge in the way | Doing the thing, and just turning to answer the person who films |
| Sitting and talking | Recommendations, one question answered, services | A low table in front of the sofa, bed or floor, much ceiling above | Telling the story. One hand explains, the other still has the product |
| In the parked car | Snacks, drinks, apps, errands | The dashboard, very wide, roof and window in the upper third | A bigger expression than elsewhere, seat belt on |
| Eating and drinking | Food, drinks, kitchen things | Counter height, from behind the bowl or cup, its near rim large and cut off | The bite just taken or on its way, the taste arriving |
| Moving | Sport, cleaning, clothes to move in | The floor or a low table, one or two steps away, room visible all round | Half way through the movement, out of breath |
| Parcel | First looks, gifts, fashion | The floor or bed, the near corner of the box huge | Both hands in the box or on the lid |
| Mirror | Clothes, bags, shoes only: a mirror turns a name round | The reflection, with the mirror's edge and the lived-in room | Weight on one leg, tugging at the garment. Only here a phone is in the picture, in one hand |

### 2. Write one frame out of the middle of a video

Start with "One frame out of the middle of a vertical video that ...". Then, in sentences and in this order:

1. **What is half done, and how far it is.** "Two fingertips push her left cheek up a little; that cheek is wet, the other still dry." "Half the dumpling is still between his chopsticks." The trace of the product is the proof that nobody is posing.
2. **Half a second of a face, with its cause.** "One eyebrow up, half a smile, because she did not expect to like it." Lips in the middle of a word, or busy with the food. The eyes have a reason to be where they are: on the hands, on the person filming, just off the lens, or on the lens to make a point. "Smiling", "relaxed", "calm", "confident" and "looking at the camera" alone give a portrait.
3. **Each hand has one job.** One does the action. The other has the product, where the action left it: low, tilted, near the lens, fingers over its edge. Or the product stands open beside the food. Say which end is up ("dropper cap on top, leaning a little"), and keep its name readable: only the angle is careless. When both hands are busy, write where each arm runs, "the left arm runs from her shoulder up to her cheek", and that nothing else rests on the table: a busy scene easily gets a third arm. No hand comes in from the bottom edge.
4. **Where it is seen from,** as a place and not as a device: "seen from a low shelf just below her chin, close and wide". "Selfie", "front camera" and "her phone" put a phone in the picture. The person is beside the middle, an edge cuts something off (the top of the head, an elbow, a knee), and the picture is tilted a few degrees.
5. **The person,** short: an exact age, a build, everyday clothes "without any print", hair that is coming loose, one or two small things such as hoops or a thin chain, visible pores and a little shine. Someone who films themselves often: awake and likeable, neither a model nor a tired stranger.
6. **One light and what it does wrong:** "flat grey daylight from a small window on the left, the window blown out", "one bedside lamp on the right, the other side of the face dull, the corner dark with some noise".
7. **Three or four used things, each in a state:** a towel hanging crooked, a hairdryer with its cord over the washbasin, a half-empty glass on a pile of books. Name only what should be seen: something "out of view" is drawn all the same. Lived in and in good repair: "stained" and "peeling" are drawn literally.
8. **At most two faults of a phone, each in its place:** motion blur on the moving hand, the product slightly soft because it is so near.

End with: "Everything in the room is readable. No phone and no mirror in the picture. No studio lighting, no ring light, no retouching, no beauty filter, no skin smoothing, no blurred background."

Leave out "UGC-style", "photo shoot", "portrait", "commercial", "cinematic", "4K", "sharp", "beautiful", "perfect". Except in the Mirror look, name no mirror as a thing in the room or as what the phone leans on: the picture turns into a reflection. No captions, app buttons or watermark; text is added later. When the clip has to start on this exact frame, the mouth may be open too.

### An example

For a serum. The product photo is attached and named in the first line.

> <<@img_1>> sets only the product: the shape, colours and label of the bottle.
>
> One frame out of the middle of a vertical video that a 28-year-old woman is filming in her small bathroom before work. She is spreading serum: two fingertips of her left hand are pressed into her left cheek and push the skin up a little, that cheek is wet and shiny, the other cheek is still dry. She is in the middle of telling a story and has just cracked herself up, looking down and away to the side, mouth open in the middle of a word. Her right hand has already forgotten the bottle: it hangs in the lower left of the frame close to the camera, closed, white dropper cap on top, leaning, fingers wrapped loosely round it, the name still readable.
>
> Seen from a low shelf just below her chin, close and wide. She is right of the middle and leaning in, the top of her head is cut off by the edge of the frame, the whole picture is tilted a few degrees. Dark brown hair in a claw clip that is coming loose, small hoops, a washed-out plain grey T-shirt with one shoulder slipped, no print on it. Visible pores, a little shine on the nose.
>
> Flat grey daylight from a small window on the left, blown out; the ceiling bulb is on and slightly yellow. Behind her a towel hangs crooked, the shower curtain is half open, a hairdryer lies with its cord over the washbasin. Slight motion blur on her left hand.
>
> Everything in the room is readable. No phone and no mirror in the picture. No studio lighting, no ring light, no retouching, no beauty filter, no skin smoothing, no blurred background.

Copy the way it is built, not the bathroom, the woman or the fingertips.

## Check it before showing it

Look at the picture itself, at full size, next to the product photo.

1. **What is going on in it?** Look for one second, as someone scrolling does, and say it in a few words. If all you can say is "a person is holding a bottle", it is posed: change the moment, not the skin or the room.
2. **Would someone scrolling take it for a stranger's video?** Signs that they would not: smooth, evenly lit skin; a blurred background; a room without anything out of place; a catalogue smile; the product glowing or floating.
3. **Hands:** follow each arm back to its shoulder: two arms, two hands. An extra forearm on the table is easy to miss. Then five fingers and a grip that would hold the thing.
4. **Product:** the right way up, shape, parts, colour, size in the hand, and every letter of the label.
5. **Leftovers:** no phone in the picture, no second product, no mirrored or invented writing. Look at the clothes down to the bottom edge too: a trace of a print there comes back as garbled letters in the video. Ask for "a plain T-shirt without any print".

Fix one cause at a time, with the same model:

| It looks like | Change |
|-|-|
| A retouched portrait | Take out every praising word; name pores, uneven tone and shine on one place each |
| A studio | Name the window and its side, add a second lamp of another colour, say the window is blown out |
| A lens with a blurred background | "Everything in the room is in focus, as with a phone front camera" |
| A show flat | Replace two tidy things with used ones |
| A pose: product beside the face, eyes on the lens, nothing happening | Another moment from "Design the moment": something half done with its trace, the product low or pushed at the lens, the eyes on what they are doing |
| A blank or tired face | Give the half second a cause; drop "relaxed" and "calm" |
| A phone in the picture | Write the viewpoint as a place, not as a device |
| The product upside down | Say which end is up |
| A third arm or hand | One job for each hand, the path of each arm from its shoulder, nothing else resting on the table |
| A product that was pasted in | Say which fingers cover it, that it has the light of the room, and its size against the palm |

After two tries with the same fault, use the next model from the list above and say so.

## From the frame to the video

The approved frame becomes a reference for the clip and not its first picture. The video model, the performance and the check of the clip are in `ugc-clip.md`.
