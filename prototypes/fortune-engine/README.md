# The Fortune Engine (slot machine prototype)

**This is a prototype and design mockup, not a finished feature.** Everything in it can be changed: odds, bet steps, paylines, prizes, art, animation and Smudge's lines. Fake gold only, no real money. Notes for Dean, Grok and Claude are in `docs/ideas/fortune-engine-slot.md`.

Preview: https://fortune-engine-mockup.vercel.app (a separate Vercel project, not part of oversummoned.com).

This folder is listed in the root `.vercelignore` so it never ships with the live site.

## Run it locally

```
cd prototypes/fortune-engine/public
python3 -m http.server 8931
```

Then open http://localhost:8931. Add `?force=big`, `?force=bonus`, `?force=jackpot` or `?force=lose` to rig the first spin, and `?mute=1` to start muted. The odds panel (the "i" button) has the same preview buttons.

## What's where

- `public/`: the whole site. Static files, no build step. PixiJS 4.8.9 and the official DragonBonesJS 5.7 runtime for Pixi are in `public/vendor/` (MIT).
  - `js/engine.js`: the maths (reel strips, 20 lines, bet steps, paytable, crate bonus). Works in Node too.
  - `js/app.js`: reels, paylines, DragonBones playback, coin shower, UI, Smudge's lines.
  - `js/sound.js`: sounds made in the browser with WebAudio, so there are no audio files.
- `dragonbones/`: DragonBones 5.5 data plus the texture atlas, and every piece as a separate PNG in `library/`. To open it in DragonBones Pro, use File > Import and pick `FortuneEngine_ske.json`. See `dragonbones/README.md`.
- `art/`: the Holopix pieces with the dark backgrounds keyed out.
- `tools/`:
  - `sim.js`: run `node tools/sim.js 2000000` to re-check the odds after changing `engine.js`.
  - `key_assets.py` and `build_dragonbones.py`: rebuild `art/` and the DragonBones data. They need the original Holopix PNGs, which are not in the repo (set `HOLOPIX_SRC`).
  - `shot.py` and `record.py`: headless screenshots and a short video (Playwright + Chrome).
- `media/`: desktop and phone screenshots.

## Art

- Slot symbols, crate bonus and bonus prizes use the game's own loot art, copied from `assets/v2/loot/`, so players recognise them.
- The Golden Otter (jackpot), Smudge (wild), the cabinet, lever, Smudge poses and effects are **placeholder Holopix mockup art**. Holopix's terms may make template output non-commercial, and we're waiting on their reply, so don't ship this art in the game yet.
