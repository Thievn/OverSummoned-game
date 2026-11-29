# Smudge — 2D layered cosmetics

Smudge is built as a stack of separate transparent PNGs instead of one finished drawing.
Each piece of clothing or gear is its own file on the same 1024×1024 canvas, so the game
can turn a piece on or off, or swap it for another, without touching the rest of him.

Open `preview.html` in a browser to try it: fur, cloak, colour, gear and a movement sample.

## How the files are laid out

```
layers/
  front/     the forward-facing pose: body, loincloth, belt, satchel, cloak, cape, vest
  back/      the rear-facing pose: body, loincloth, belt, satchel, cloak
  bodies/    full-body fur variants for the front pose
  swatches/  recoloured cloth pieces, one file per colour
  manifest.json
reference/   flattened preview images, for eyeballing only — not for the game
```

Every layer shares one canvas and one origin. Draw them all at 0,0 at the same size and
they line up. There is no per-piece offset to look up and nothing to nudge into place.

## Slot order

Front view, bottom to top:

1. body
2. loincloth
3. vest
4. belt
5. satchel
6. cloak

Back view swaps the last two: the pack rides **over** the cloak, because from behind the
bag sits on top of the fabric rather than under it.

## His signature look

Body, loincloth, belt, satchel, cloak with the hood up. That is the version used on the
site and for the summoning circle. `reference/smudge_canonical.jpg` shows it.

## What each slot holds

| Slot | Files | Notes |
|---|---|---|
| body | `bodies/*.png` | original, snow, leopard, demon, gold, void |
| loincloth | `front/loincloth.png`, `swatches/loincloth_*.png` | sits high on the waist, no sash |
| belt | `front/belt.png` | brown leather, square buckle, its own cosmetic |
| satchel | `front/satchel.png` | straps, scrolls and quill; the bag itself shows from behind |
| cloak | `front/cloak_hoodup.png`, `front/cloak_hooddown.png`, `front/cape.png` | hood up, hood down, or a cape with no hood at all |
| vest | `front/vest.png` | optional leather chest piece, not part of the signature look |

Colours available for the cloth pieces: teal (the original), crimson, royal, forest,
midnight, ash, amber. Each one is a separate file, so each can be its own drop.

## How a new piece gets made

1. Generate the bare body wearing only that one new piece, using the bare body render as
   the reference image so his pose and proportions come back unchanged.
2. Subtract the bare body from the dressed render. What is left is the garment.
3. Shave two pixels off the edge and bleed the garment's own colours outward, so no edge
   pixel is sitting on fur. This is the step that prevents a brown fringe.
4. For teal cloth, strip every warm-coloured pixel as well — the image model sometimes
   repaints his belly lighter, and that repaint must not end up inside the garment layer.

Generate three options every time. The usual failure is the model quietly repainting part
of his fur, and it is far quicker to pick the option that left him alone than to patch the
one that did not.

## Rigging

These layers are already in the shape DragonBones wants: one image per slot, one shared
canvas, fixed draw order. A bone drives a slot's transform; the art never changes. The
movement sample in `preview.html` does exactly that with CSS transforms — the cloak swings
from the shoulders, the pack lags behind the body.

For per-limb animation the **body** layer still needs splitting into head, torso, upper and
lower arms, upper and lower legs, and tail segments. The garments do not: a cloak is one
piece driven by its own bone chain, the same way the existing pose rigs in `assets/v2/`
handle cloth.
