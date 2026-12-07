# Godot lighting test (6 Dec 2026, second version)

A test for Dean, not part of the game or the site. Two scenes showing what our pixel art looks like in
Godot with real lighting. Recordings are in `video/`. Everything here is **raw material for judging the
look**, not finished game art.

## How to open it

1. Install Godot 4.3 or newer (the standard version, not .NET). Dean has 4.4 in `C:\Godot`.
2. In the Project Manager, choose Import and pick this folder's `project.godot`.
3. Press F5 to play the fishing scene. To see the other one, open `standing.tscn` and press F6.

The art loads straight from the PNG files, so there's nothing to set up. Godot makes a `.godot/`
folder the first time; don't commit it.

## What changed from the first version

- **One pixel size.** Every piece (scene, Smudge, loot, lantern, float, splashes, sparks) is now drawn at the
  scenes' own size, 448 x 252. Godot's camera shows the whole scene at 2x (it was 3x until 7 Dec, which
  blew the painting up too far).
- **Compatibility renderer (7 Dec).** On Dean's PC Godot ran the scenes with its Compatibility renderer and
  they came out pale and washed out, because the lights were tuned for Forward+. The project is now set to
  Compatibility, which is also what a web export uses, so what's recorded is what he sees. Lights are toned
  for it (`common.gd`, `lk()` and `shade()`). Bloom on bright things is gone with Forward+. In the first version the scenes were blown up to
  twice Smudge's size, so their pixels were twice as big as his. That was most of the "flat or stretched" look.
- **Smudge fishing is new, in 3/4 view,** facing the water and partly toward you. Made in Pixel Lab from his
  approved front drawing (Smudge C), at the scene's size.
- **His expressions** follow the Grok set Dean liked: a big yawn, a gasp at the bite, gritted teeth on the
  pull, a big grin when he cheers.
- **Better moves:** the cast swings back over his shoulder and whips forward; the pull is a long heave from
  the rod pointing at the water to the rod pointing straight up.
- **Real lighting shapes.** The normal maps (which way each pixel faces) now come from Pixel Lab's normal-map
  tool for Smudge, the loot and both scenes. The pier's planks and posts and the Archive's floor now catch the
  light, not just Smudge.
- **Real pixel loot**, drawn by Pixel Lab at the scene's size: Golden Carp, a chest that rattles and pops open
  with coins hopping out, Oil Lamp, Rift Eel, a Rift Crate that bursts open with teal light, Silver Denarius.
- **Standing Smudge** is his approved idle reduced to the Archive's pixel size, and the camera is closer.

## What's in it

**fishing.tscn: Smudge on the Roman Dock at sunset.** He casts, the float lands with a splash and ripples and
bobs, he yawns every other wait, something nibbles twice, it bites, he pulls, and the catch flies out on the
line and lands on the pier with a light in its rarity colour. Chests and crates rattle and open. He cheers and
the name pops up. Lights: the low sun on the left, a flickering lantern, light bouncing up off the water onto
his front, a cool sky light. The water moves and glints; there are fireflies and dust.

**standing.tscn: Smudge in the Archive.** He stands on the summoning circle with his idle and blink. Every
light comes from the room: hanging lanterns, candles, and the circle, which breathes and flares every few
seconds. A soft warm light in front of him stands in for the lamplight bouncing back off the room.

## Where the art came from

- **Fishing Smudge:** `art2/pixel/smudge/fishing3/`. `sit_base.png` is the sitting pose (Pixel Lab Pro Flash
  from his front drawing, then the bit of pier it drew under him removed by Pixel Lab inpainting). `raw/` holds
  Pixel Lab's six animations as they came; `clean/` holds them after `tools/clean_frames.py` took off the
  fishing line and red float Pixel Lab drew in (Godot draws the real line).
- **Standing Smudge:** the approved pixel Smudge C idle (`art2/pixel/smudge/v2/smudge_idle_200_sheet.png`),
  reduced to half size: `art2/pixel/smudge/fishing3/stand_half_sheet.png`.
- **Loot:** Pixel Lab, `art2/pixel/smudge/fishing3/loot/` (16 items; the scene uses 9).
- **Normal maps:** Pixel Lab, `art2/pixel/smudge/fishing3/normals/`.
- **Scenes:** the existing full scenes (`art/scenes-full/dock_out.png`, `archive_out.png`).
- **Lantern:** Pixel Lab, from the first version.
- **Sounds:** the desktop pet's sounds (`desktop/sfx/`).
- To rebuild `art/`, run from the repo root: `python3 godot-test/tools/clean_frames.py` then
  `python3 godot-test/tools/prep.py`.

## Pixel Lab spend

All from the subscription; no cash credits.
- First version: 45 generations.
- This version: sitting pose 12 (two tries), removing the pier under him 6, six animations 23, loot 10,
  normal maps 1 (ten maps at 0.1 each). **52 generations.**
- Total for the test: 97.

## Known flaws

- **The bite stops early.** From its sixth frame on, Pixel Lab gave him pointed fox-like ears, so only the
  first six frames are used. He gasps and leans, but the moment is short.
- **In the cheer the rod isn't quite in his paw.** Pixel Lab drew it standing beside him, held low. It reads
  as "rod in hand" at normal size but not up close.
- **The line doesn't always start exactly at the rod tip.** The tip is found by a script, one point per frame;
  on a few frames (mostly the yawn and the cast) it lands a pixel or two off.
- **The idle rod sways more than I asked for**, so the float swings a bit while he waits.
- **Small jumps between animations:** from the end of the pull into the cheer, and from the cheer back to sitting.
- **His seat was too low** (he looked sunk into the pier's front beam); fixed 7 Dec.
- **He's a little big next to the amphorae.** At the scene's own pixel size, a smaller Smudge would lose his
  face. I kept him readable.
- **Standing Smudge is a reduced copy**, not redrawn at that size. His face holds up; fine lines (belt,
  whiskers) are a bit chunky.
- **Smudge's face is still darker than ideal** in both scenes. That's the price of the lights being in
  the picture (sun and lantern behind him, the circle below him). A stronger front light would fix it but
  would flatten him again.
- **"Sunken Chest" isn't a real item** in `data/rules.json`. It's in the test to show a chest opening.
- **No bloom.** The soft glow around bright things needs Forward+; in Compatibility the lights still work.
- **Detail up close is limited by the paintings.** The dock and the Archive are 448 x 252. Showing them
  bigger than 2x makes them look blown up; more detail needs the scenes painted at a larger size.
