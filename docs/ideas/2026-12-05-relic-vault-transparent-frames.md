Written by: Grok
Date: 2026-12-05
Status: idea

# Transparent-edge Relic-vault frames

The originals in `art/frames/relic-vault/` have a baked black background. On a non-black page that background shows up as black bars. The landing mock at `/mock/a2` is one case: the rarity cards in the hero image have dark rectangles around them.

Use the relic-vault-alpha versions wherever a frame sits on a page background:

- `art/frames/relic-vault-alpha/set4-relicvault_1common.png`
- `art/frames/relic-vault-alpha/set4-relicvault_2uncommon.png`
- `art/frames/relic-vault-alpha/set4-relicvault_3rare.png`
- `art/frames/relic-vault-alpha/set4-relicvault_4epic.png`
- `art/frames/relic-vault-alpha/set4-relicvault_5legendary.png`
- `art/frames/relic-vault-alpha/set4-relicvault_6absurd.png`
- `art/frames/relic-vault-alpha/set4-relicvault_7unhinged.png`

They are cropped to the frame, so they are smaller than the old 1360×2048 canvas. Any code that positions art by those old coordinates must account for the crop offset. Pixel (0, 0) of a cutout is pixel (crop x, crop y) of its original. Subtract crop x from an old x, and crop y from an old y.

Offsets measured by matching each cutout against its original. Every pixel lined up at one place, including the soft edge.

| File | Crop x | Crop y | Width | Height |
| --- | --- | --- | --- | --- |
| set4-relicvault_1common.png | 38 | 45 | 1287 | 1925 |
| set4-relicvault_2uncommon.png | 32 | 45 | 1297 | 1941 |
| set4-relicvault_3rare.png | 33 | 44 | 1292 | 1941 |
| set4-relicvault_4epic.png | 19 | 33 | 1322 | 1971 |
| set4-relicvault_5legendary.png | 13 | 24 | 1336 | 1979 |
| set4-relicvault_6absurd.png | 11 | 23 | 1338 | 1979 |
| set4-relicvault_7unhinged.png | 23 | 28 | 1317 | 1981 |

The art window is still dark, not transparent. The stat box is dark too. Only the outside of the frame is transparent.

The originals are unchanged, and the live game still draws `/art/frames/relic-vault/`. There is no WebP copy of these frames under `assets/`. The site serves the PNGs.
