# Pixel remakes of OverSummoned scenes and card backdrops

These are **new pixel assets for Claude to pull from**. They are **not wired into the site yet**. Do not treat this folder as live art, and do not replace the current `assets/v2/scenes` or `assets/v2/bg` files until Dean approves a wiring pass.

Source: the live oversummoned.com images at `/assets/v2/scenes/*.webp` (9 place scenes) and `/assets/v2/bg/*.webp` (32 portrait backdrops), remade as pixel art in Pixel Lab and then layered with animation.

## Rules

- **Smudge is always a separate, movable layer.** He is never baked into a scene or backdrop. Place him on top at runtime so he can be moved around.
- **Card backdrops and rarity:**
  - Epic, Legendary, Absurd, and Unhinged rarity cards get the always-moving animated backdrop (the `.mp4`, or composited `parts/`).
  - Common, Uncommon, and Rare rarity cards use the static PNG only.
- Nothing in this folder is hooked up to CSS, pages, or deploys yet.

## Layout

- `scenes/<name>/` — 9 isometric place scenes, native width 448 px
- `bg/<name>/` — 32 portrait card backdrops, 384x512
- Per item:
  - `<name>_static.png` — preview frame on a dark background
  - `<name>_native.png` — native pixels (transparent background on scenes; opaque on backdrops)
  - `<name>.mp4` — 4 second loop, 48 frames at 12 fps
  - `<name>.gif` — same loop (one file was skipped for size; see below)
  - `parts/*.apng` — each animated layer on its own, full canvas, transparent
- `contact_sheet_scenes.png` and `contact_sheet_backdrops.png` — overview sheets
- `reel_scenes.mp4` — all 9 scenes, 6 seconds each
- `reel_backdrops.mp4` — all 32 backdrops, 3 seconds each

Skipped: `scenes/blackforest/blackforest.gif` (just over 5 MB). Use `blackforest.mp4` or the `parts/` layers instead.

## What is animated in each scene

- **archive:** rune circle pulse, rising light motes, teal glow; each of the 6 candles has a flame and glow; both lanterns flicker and pulse
- **blackforest:** trees sway, window glow flicker, lantern flicker, chimney smoke, drifting ground and forest fog, fireflies, mushroom glints, dirt motes
- **bondi:** flag waves, water ripples, water sparkles, sand glints, blowing sand, surfboard glint
- **closet:** water-cooler bubbles, plant sway, office light flicker, a light shaft, glints, dust motes
- **dock:** both water areas ripple, olive tree rustles, sparkles, water mist, dragonflies
- **fjord:** campfire flame with glow, embers and smoke; ice-hole water ripples; snowfall, ice glints, ground mist
- **outback:** tree and grass sway, heat shimmer, red dust, glints on the barrel
- **speakeasy:** lamp flicker, glow and sparks, room ambient flicker, glints on the bottles and safe, a smoky haze, dust in the light
- **vault:** three candelabra flames with glows, canal water, drifting clouds, a window light shaft, glints on the chest, mask and candelabra, dust motes

## Backdrops

All 32 portrait backdrops have a static PNG plus an animated loop. Special motion includes water and plants (pixminimax crops), searchlight and spotlight beams, rain, snow, petals, fireflies, lightning, aurora, neon flicker, chimney smoke, heat shimmer, and stars, plus fog, mist, dust, and glints on most of them.

When wiring cards, follow the rarity rule above: only Epic, Legendary, Absurd, and Unhinged use the moving backdrop.
