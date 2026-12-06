# Godot lighting test (6 Dec 2026)

A test for Dean, not part of the game or the site. Two scenes showing what our pixel art looks like in
Godot with real lighting. Recordings are in `video/`.

## How to open it

1. Install Godot 4.3 or newer (the standard version, not .NET).
2. In the Project Manager, choose Import and pick this folder's `project.godot`.
3. Press F5 to play the fishing scene. To see the other one, open `standing.tscn` and press F6.

The art loads straight from the PNG files, so there's nothing to set up. Godot makes a `.godot/`
folder the first time; don't commit it.

## What's in it

**fishing.tscn: Smudge on the Roman Dock at sunset.** He casts, the float bobs with ripples, something
nibbles, he gets a bite, pulls, and the catch flies onto the pier with a light in its rarity colour:
Golden Carp, then a Rift Crate that rattles and pops open, then Oil Lamp, Silver Denarius and Laurel
Wreath (names and rarities from `data/rules.json`). He yawns every other wait and cheers at every catch.
Lighting: the low sun behind the town, a flickering lantern beside him, light bouncing off the water,
a cool sky light, water that moves and glints, fireflies and dust.

**standing.tscn: Smudge in the Archive.** He stands on the summoning circle with his idle and blink.
Every light comes from the picture: hanging lanterns, candles, and the circle, which breathes and
flares every few seconds and lights him from below.

## Where the art came from

- **Fishing Smudge:** new for this test. Made in Pixel Lab from his real side view
  (`art2/pixel/smudge/v2/smudge_side_pro.png`). The sitting pose keeps his real head pixels; Pixel Lab drew the
  body and rod. Six animations: idle, yawn, bite, reel, cheer, cast. Raw frames in
  `art2/pixel/smudge/fishing2/raw/`.
- **Standing Smudge:** the approved pixel Smudge C idle (`art2/pixel/smudge/v2/smudge_idle_200_sheet.png`).
- **Scenes:** the existing full scenes (`art/scenes-full/dock_out.png`, `archive_out.png`).
- **Lantern:** new, Pixel Lab (candidate 5 of 16), `art2/pixel/smudge/fishing2/lantern_post.png`.
- **Loot:** the game's painted icons, shrunk to pixel size by `tools/prep.py`.
- **Sounds:** the desktop pet's sounds (`desktop/sfx/`).
- `tools/prep.py` cuts and measures the art and works out normal maps (which way each pixel faces) from
  each sprite's outline, so lights shade the sprites. Run it from the repo root to rebuild `art/`.

Pixel Lab spend: 9 (sitting pose) + 26 (six animations) + 10 (lantern) = 45 generations from the
subscription. No cash credits.

## Known flaws

- **Two pixel sizes.** The scenes are drawn at half Smudge's resolution, so their pixels are twice as big as
  his. Fixing this means redrawing either the scenes or Smudge at a matching size.
- **The fishing Smudge is side-on, not 3/4.** Faces in some frames are a little softer than his real drawing.
  The cast swings down instead of back over his shoulder. The yank in the reel is short.
- **The bite and the reel don't join perfectly.** He snaps back to sitting straight at the start of the pull.
- **Loot icons are shrunk paintings**, not drawn pixel art, so they look blurry next to everything else (the Silver Denarius worst: it turns into a grey smudge). Real pixel icons would fix it.
- **The normal maps are worked out by a script, not drawn**, so the shading is soft and rounded. Hand-drawn
  normal maps, or Pixel Lab's normal-map tool (it costs generations), would give sharper light.
- **Smudge in the Archive is small in the frame** and the room's dark edge (the raised floor border) shows.
- The glow on bright things only works with Godot's Forward+ or Mobile renderer, not Compatibility
  (the web export).
