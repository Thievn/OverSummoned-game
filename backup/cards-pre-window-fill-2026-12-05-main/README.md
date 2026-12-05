# Cards on main before the art-window fill

Taken from `main` at `9021bafa` on 2026-12-05, before card fronts gained era backgrounds and the figures were scaled from their opaque pixels. Card backs still used the full-size cutout.

This is a copy. The files it came from were not deleted. It does not replace `backup/cards-pre-relicvault-2026-12-04-main/`, which is the renderer from before the relic-vault frames.

## What was copied

- `js/os.js` — `OS.card`
- `css/os.css` — the relic-vault card layout
- `data/sprites.json` — the shared cutout and chibi paths, without pixel bounds
- `tools/build_pages.py` — the sprite lookup the hero pages and that JSON come from

## How to restore

From the repository root, on a branch off `main`:

```sh
cp backup/cards-pre-window-fill-2026-12-05-main/js/os.js js/os.js
cp backup/cards-pre-window-fill-2026-12-05-main/css/os.css css/os.css
cp backup/cards-pre-window-fill-2026-12-05-main/data/sprites.json data/sprites.json
cp backup/cards-pre-window-fill-2026-12-05-main/tools/build_pages.py tools/build_pages.py
```

Then bump the `os.css` and `os.js` cache query in `play.html` so browsers drop the newer copies.
