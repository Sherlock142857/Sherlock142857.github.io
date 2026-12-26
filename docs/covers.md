# Cover design

**Keep the first photograph personal. Give each essay one visual idea.** The seated hiker on the résumé sets the scale for the tiny explorer in Video Games. The ellipses in the site mark return as a flower in Mathematics. Look for another connection like these when adding a chapter.

The series draws on Swiss editorial layouts, mid-century science books, optical art and record sleeves. The page already supplies a number, title and caption. Leave the artwork wordless and still. Let the page transition provide the movement.

| Mathematics · `#e8e5dc`                                          | Deep Learning · `#243fa5`                                                     | Quant Research · `#222321`                                                        |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Eightfold rosette](../src/assets/covers/mathematics.svg)       | ![Particles resolving into a surface](../src/assets/covers/deep-learning.svg) | ![A signal in overlapping ridges](../src/assets/covers/quantitative-research.svg) |
| Rotate one ellipse through eight sectors. Keep the center still. | Vary the disorder across a folded ring. Leave its opening clear.              | Layer the profiles so one orange trace disappears and reappears.                  |

| Video Games · `#f45424`                                         | Rock Music · `#c9d7db`                                                      | Other Interests · `#e8d999`                                                          |
| --------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| ![An impossible arcade](../src/assets/covers/video-games.svg)   | ![Cropped vinyl record](../src/assets/covers/rock-music.svg)                | ![Floating still life](../src/assets/covers/other-interests.svg)                     |
| Make the figure small enough for the stairs to feel monumental. | Crop the disc off center. Change the ink on the grooves to catch the light. | Separate the ring and sphere from the steps. A single long shadow grounds the scene. |

## Adding a plate

1. Pick one passage and sketch its action. For example, a model finding structure becomes dots settling into rows. Try a silhouette distinct from both neighboring covers.
2. Start with a flat ground and one or two inks. Reuse charcoal `#1c1b19`, paper `#f7f6f2` and vermilion `#f45424` where useful. Reserve the brightest contrast for the focal point. Build tone from repeated lines, dots or hard shadows. Keep large areas quiet.
3. Draw a self-contained square SVG in [covers/](../src/assets/covers/) named after the entry ID. Use a 1200 × 1200 viewBox, a matching root background and a solid rectangle for the JPEG export. The background can extend beyond the square in wide frames. Keep important details within the central 80% unless a deliberate crop is part of the idea.
4. Import it into the [entry](../src/config/entries/) and write a short English description of the visible scene. Inspect `/explore/?view=list`, `/explore/`, the article header and the previous article’s footer. At phone size, the main shape should survive even when individual strokes merge. Check a wide tablet frame for abrupt edges and a large preview for accidental tangencies.

## Editing the drawings

Edit Mathematics, Video Games, Rock Music and Other Interests directly in their SVGs. For Deep Learning and Quant Research, change [draw-covers.mjs](../scripts/draw-covers.mjs) and run `node scripts/draw-covers.mjs`. This rewrites only those two files with fixed random seeds. Keep both outputs with the script. The site serves the finished drawings without running the generator.
