# Hero pixel forms, front set (raw material)

Raw Pixel Lab output for the hero-page pixel panel, kept so the frames can be cleaned again without new generations.

- `converted_128.png`: image_to_pixelart (faithful, strength 200) of the hero's painting. Opaque grey background.
- `still_160.png`: after `tools/pixel_cut.py`, placed on a 160 px canvas, feet 6 px above the bottom.
- `id/`: the 4-frame idle as animate_image returned it (0 = the input still).
- `mv/`: the 8-frame move (0 = the input still; the last is pinned back to the still).

Rebuild the served files: `python3 tools/pixel_frames.py <id> art2/pixel/heroes-front/<id>/still_160.png art2/pixel/heroes-front/<id>/id art2/pixel/heroes-front/<id>/mv`
then `python3 tools/build_pages.py`.
