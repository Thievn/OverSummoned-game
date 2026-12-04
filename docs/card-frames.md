# Card frames, common to unhinged

Written 3 Dec 2026. **Status: raw material, waiting for Dean's OK.** Nothing here is wired into
the game yet. The test page is `/frametest.html` (noindex).

## What was made

Seven card frames, one per rarity, in two matching sets:

| Set | Where | Size | How |
|---|---|---|---|
| Painted | `assets/v2/frames/painted/<rarity>.webp` (900 px wide, for the site) and `<rarity>_master.png` (about 1650 x 2250, keep for print or bigger uses) | roughly 3:4, shown at 5:7 | Nano Banana 2.1 in Scenario. Legendary was made first, then the other six used it as the reference so the layout matches. 7 generations at 12 to 13 CU each (about 90 CU). |
| Pixel | `assets/v2/frames/pixel/<rarity>.png` | 159 x 229 (absurd and unhinged a little bigger because crystals and spikes stick out past the edge), shown at about 1.6x with `image-rendering: pixelated` | Pixel Lab `image_to_pixelart`, faithful mode, from the painted frames, at 175 x 245 (5:7) then cropped to the card edge. 1 generation each; 15 in all including a 320 px test that read too crisp and was dropped. |

Each set also has `frames.json`: the card size and where the empty art window sits, as fractions of
the image. The test page uses it to line every frame up so the window lands in the same place on
every card.

`<rarity>_window.png` next to the painted frames is the window mask (white where the art shows).

The frame is **border only**: an empty art window, an empty name plate at the top, an empty dark
panel at the bottom. Name, level, type line, the five stats and power are live text drawn over it,
as Grok's `docs/ideas/card-frame-template.md` argued. Change a stat and nothing is regenerated.

## How the rarities climb

common worn iron → uncommon bronze with jade → rare silver with sapphires → epic purple enamel with
amethysts and runes → legendary gold with amber → absurd opal and rose gold, warped, with crystal
shards → unhinged cracked obsidian with glowing red rift veins and spikes.

## Animation

The frames are still images. The test page layers animation over them:

- a foil sheen (CSS gradient, masked to the frame's own alpha so it only shines on the metal)
- a glow behind epic and up
- absurd gets a rainbow sheen, unhinged a pulsing ember glow

Since the frame is a separate layer with transparent middle, any of this can be swapped for a real
animated foil texture later (the ones in `assets/v2/foil/`), or a sprite-sheet effect from Pixel
Lab's effects tool for the pixel set.

## Flaws, honestly

- The painted frames came out at about 3:4. The test page stretches them to 5:7, a 2.7% squeeze.
  Not visible, but the masters are not true 5:7.
- The pixel set was redrawn by Pixel Lab from the paintings, so small ornaments differ a little
  from the painted set (fewer scrolls on the pixel legendary, for example). Gems and layout match.
- A few green key pixels had to be cleaned off the pixel frames' edges by script; the jade gems on
  uncommon survived, but look over the pixel absurd for stray dust.
- Absurd's name plate is light opal, so dark name text is used there; the other dark-plate
  frames use light text. Both are set in the test page's CSS.
- Nothing is wired into `os.css` / `OS.card` yet. That is the next step once Dean picks.

## Next steps (need Dean's OK)

1. Pick: painted on the site, pixel as a buyable cosmetic (the current plan), or pixel everywhere.
2. Wire the chosen set into `OS.card` in `js/os.js` and the card CSS in `css/os.css`, replacing the
   CSS gradient frames (`.frame`, `.r-* .frame`) and the `.tcg` plates.
3. The card back: same border, with the gear columns drawn in the window.
4. Silhouette (not summoned) cards keep their rarity frame, as decided earlier. The test page has a
   button for it.
