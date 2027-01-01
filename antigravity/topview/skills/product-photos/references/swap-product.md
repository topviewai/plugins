# Swap a product in a picture

For another bag, garment, shoe or product on the same person or in the same scene, with everything else unchanged.

1. **Start from a picture that is right.** The user's real photo of it being worn or used is best, then a picture they have approved. Never start from a picture that was turned down.
2. **Attach two pictures, in this order:** the base, then the clearest photo of the new product. That photo shows the whole product, from the side that will be seen. When only a detail or another side exists, ask for the missing view.
3. **Change one thing in each picture.** First the bag, then the jacket. Two swaps in one go spoil both.
4. **Say where it sits and how large it is,** next to the body: "the bag hangs from the right shoulder, its top edge at the waist; it is 32 cm wide, about as wide as the hips". Name the parts that are often drawn wrong: the number of handles and straps, where they join, the closure, the pattern and its direction.
5. **Say what stays:** face, hair, pose, hands, the other clothes, background, light and crop.
6. **Compare with both pictures:** the product with its own photo, everything else with the base.

**After two tries with the same fault, change the method** and tell the user which one you take:

| The fault | Another way |
|-|-|
| The old product shows through, or the shape stays as it was | `image_inpaint` with a box around the whole area the old and the new product cover |
| Wrong size or place | A base photo in which something of about that size is worn in that place, or a box around the space it should take |
| Wrong parts, such as a second strap | A clean photo of the product alone on a plain background as the second picture; take out anything else that is in that photo |
| The fabric, pattern or print differs | A close photo of the pattern as a third picture, and say what it is for |
