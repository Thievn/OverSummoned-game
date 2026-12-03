# Summoning circle: reference for Pixel Lab

Made 3 Dec 2026 in Holopix, project "OS - Smudge City and Summoning Circle". **Raw material:
a style and design target**, not art for the site. Use it as the reference when making the
real circle in Pixel Lab (or redrawing it anywhere else).

## What the circle is

- The default circle has **no star or pentagram** (Dean's rule: some players read stars as
  devil rituals). A star or demon circle can only come later as an optional cosmetic.
- Design: an outer ring of small runes, a thin inner ring, and four overlapping petal circles
  around a small oval in the middle. Flat on the floor, seen from slightly above, so it is an
  oval about twice as wide as it is tall. That matches how Smudge sits behind it.
- It must be its own layer, separate from Smudge and the book, so it can be swapped as a
  cosmetic (same animations, different colours).
- Typing fills it: the outer ring lights up clockwise from the top. A full circle drops
  something, and a rare drop makes it glow in that rarity's colour.

## Files

| File | What it shows |
|---|---|
| `summoning-circle-states-teal.png` | The four fill states side by side, teal. **Main reference.** |
| `circle-teal-1-unlit.png` | Unlit: faint grooves, no glow. |
| `circle-teal-2-charging.png` | Charging: outer ring lit about a third of the way, clockwise from the top. |
| `circle-teal-3-almost-full.png` | Both rings lit, centre glowing softly. |
| `circle-teal-4-full.png` | Fully charged, strong halo and light rising. |
| `summoning-circle-rarity-colours.png` | Full circle in all seven rarity colours, left to right. |
| `circle-full-<rarity>.png` | One file per rarity: common, uncommon, rare, epic, legendary, absurd, unhinged. |
| `summoning-circle-states-stone-disc-REJECTED.png` | First try. Raised stone discs and a plainer centre. Kept only to show what not to do. |

Rarity colours used (from `data/rules.json`): common `#9aa3b8`, uncommon `#3ecf6b`, rare
`#4a8dff`, epic `#b06bff`, legendary `#ff9a2e`, absurd `#ff4fb4`, unhinged `#ff3b30`.
Default teal: `#3fe0c5`.

All files have transparent backgrounds.

## Flaws, said plainly

- **The unlit state is almost invisible** on a dark background. In the game the unlit grooves
  should read clearly on the floor; make them a touch stronger than this.
- States 3 and 4 differ mostly in brightness. In the game, state 4 is the moment a card pops
  out, so it can afford a bigger burst than shown.
- The rune ring is made-up squiggles, not real letters, which is what we want, but the runes
  are not identical between the teal sheet and the colour sheet. Pick one and repeat it.
- The rarity colours were drawn as a separate picture from the teal states. The shape is the
  same design but not pixel-for-pixel the same circle.
- These are smooth painted glows. Pixel Lab will make it pixel art; for OverSummoned's
  painted look, the glow may be better done as real light in the game than baked into pixels.
- **The circle in the current landing scene has a star in it.** It breaks the no-star rule
  and should be replaced by this design when the scene is redone.

## Cost

Three Holopix pictures: 10 + 10 + 20 credits.
