# Cards before the Set 4 relic-vault swap

Taken on 2026-12-04, before in-game hero cards moved onto the relic-vault frames in `art/frames/relic-vault/`.

This folder is a copy. Nothing here was removed from its original path. The November frames in `art/raw/upgrade/` are still there (`frame_common.jpg`, `frame_rare.jpg`, `frame_rare2.jpg`, `frame_epic.jpg`, `frame_legendary.jpg`, `frame_unhinged.jpg`). A copy of those six files is also in `frames-previous/`.

## What the game was drawing

In-game cards are built in JavaScript, not baked into images.

- `js/os.js` is `OS.card`, the front and the back, including gear slots.
- `css/os.css` is the trading-card layout (the `.tcg` and `.bk` rules) and the rarity colours.
- `data/rules.json` is the card data the game loads: names, rarities, stats, gear ids. `rules/build.py` is the script that writes that colour table.
- Hero paintings, era backdrops, and painted loot icons were not duplicated (they are large and this change does not delete them). `IMAGE-PATHS.md` lists every path the old cards used.

## How to restore

From the repository root, copy the saved files back over the live ones:

```sh
cp backup/cards-pre-relicvault-2026-12-04/js/os.js js/os.js
cp backup/cards-pre-relicvault-2026-12-04/css/os.css css/os.css
cp backup/cards-pre-relicvault-2026-12-04/data/rules.json data/rules.json
cp backup/cards-pre-relicvault-2026-12-04/rules/build.py rules/build.py
```

Then rebuild the hero pages so their rarity colours match the restored data:

```sh
python3 tools/build_pages.py
```

Hero paintings, loot icons, and the files in `art/raw/upgrade/` do not need to be copied back. They were never moved.
