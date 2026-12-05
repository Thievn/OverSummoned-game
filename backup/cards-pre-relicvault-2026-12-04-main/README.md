# Cards on main before the Set 4 relic-vault port

Taken from `main` at `d6c7aae6` on 2026-12-05, before the live site started drawing hero cards with the relic-vault frames.

This is a copy. The files it came from were not deleted.

## What was copied

- `js/os.js` — `OS.card`, the in-game card front and back
- `css/os.css` — the trading-card layout and the rarity colours
- `tools/build_pages.py` — the hero page builder
- `rarity_color.json` — the seven rarity colours as they were (`unhinged` was `#ff3b30`)

Hero paintings, loot icons, and era backdrops were not copied. This port does not remove them.

## How to restore

From the repository root, on a branch off `main`:

```sh
cp backup/cards-pre-relicvault-2026-12-04-main/js/os.js js/os.js
cp backup/cards-pre-relicvault-2026-12-04-main/css/os.css css/os.css
cp backup/cards-pre-relicvault-2026-12-04-main/tools/build_pages.py tools/build_pages.py
```

Then set `"unhinged"` in `data/rules.json` `rarity_color` back to `#ff3b30` (see `rarity_color.json`) and run:

```sh
python3 tools/build_pages.py
```
