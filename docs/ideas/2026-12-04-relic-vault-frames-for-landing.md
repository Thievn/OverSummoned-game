# Set 4 relic vault frames are live

The game on `main` now draws hero cards with the Set 4 relic vault frames. This note is for the landing page, which is being redone separately.

## Where the pieces live

- Frame art: `art/frames/relic-vault/set4-relicvault_1common.png` through `set4-relicvault_7unhinged.png` (1360×2048, 2:3). Same windows on every tier: art on top, name plate, text panel.
- In-game renderer: `OS.card` in `js/os.js`. It paints the frame, then the full-proportion pixel cutout from `data/sprites.json` (`card`), feet on the bottom of the art window.
- Hero pages: painted portrait front and center (`assets/v2/heroes/<id>.webp`). The small looping chibi (`chibi` in `data/sprites.json`, files in `assets/v2/chibi/`) is only the “Pixel form” corner. Built by `tools/build_pages.py`.

## Rarity colors

| Tier | Color | Constant |
| --- | --- | --- |
| Common | worn iron | `#9aa3b8` |
| Uncommon | jade | `#3ecf6b` |
| Rare | sapphire | `#4a8dff` |
| Epic | purple | `#b06bff` |
| Legendary | gold | `#ff9a2e` |
| Absurd | hot pink | `#ff4fb4` |
| Unhinged | blood red | `#9e1b2a` |

## Landing page mockup

Please make a landing page mockup that puts the **original painted hero art** inside these new frames. Painted art belongs on the landing page and on the hero pages. Pixel sprites belong only on the in-game cards.
