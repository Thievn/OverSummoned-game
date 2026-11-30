Written by: Grok
Date: 2026-11-30
Status: discussed with Dean

# Human True Summon card art

This is approved art for human True Summon cards, plus the standing rules for making more of it. It is not canon beyond that. Do not treat these portraits as story canon, and do not quietly rewrite Claude's docs (`docs/card-system.md`, `docs/direction-cards.md`, and the rest of `docs/` outside `docs/ideas/`) to match this file.

The animal official portraits stay the official character art. These files are the human-form card art to use when a True Summon / human card is rendered.

## Where the files are

All of the card-ready files live in `docs/ideas/assets/human-true-summon/`.

| File | What it is |
|---|---|
| `{hero-slug}_{born-slug}_human_master.png` | Full-res master. 2048 x 2048 PNG, white background, the Scenario keeper as generated. Use this if you need to recrop. |
| `{hero-slug}_{born-slug}_human_card-art.png` | Card-ready 1500 x 2100 (5:7) export. White canvas. The character is already placed in the art opening so the whole figure is visible. Drop this under the True Summon outline frame. |
| `{hero-slug}_{born-slug}_human_sample-card.png` | A sample True Summon front using the v4 outline frame and live text, so you can see the fit. Preview only. Not a live site card. |

`hero-slug` is the official site / `art2/heroes` slug (`stella`, `florida`). `born-slug` is the human "born..." name in kebab-case. Those born names come from `docs/ideas/human-forms-naming.md` and are still suggestions, not canon.

## What is approved

| Hero | Official name | Born line (suggested) | Status |
|---|---|---|---|
| `stella` | Captain Stella Comet | born Estelle Kowalczyk | **Approved by Dean on 2026-11-30.** The small silver V-trim on the boots (not in the official animal portrait) is accepted. Keep this portrait as is. |
| `florida` | Florida Man | born Dwayne Pruitt | Generated 2026-11-30 with the same method. Held objects passed: the long rusty machete from the official portrait (plain wooden handle, no duct tape) and the tie-dye slushie. This is not the shorter taped knife in `art2/loot/florida_weapon.png`. Included here as card-ready art. Dean has not separately signed this one off the way he did Stella. |

No other human hero portraits in this folder are approved. Earlier painterly human previews (beach scenes, leftover fur or scales, or the wrong weapon) are not for cards.

## How to use them on cards

Card canvas is **1500 x 2100 px**, 5:7, standard TCG size (2.5 x 3.5 in at 600 dpi). Dean decided that size on 28 Nov; it is also what Claude pinned in `docs/card-system.md`.

The v4 outline frames (branch `grok/card-frames-v4`, files in `docs/ideas/assets/card-frames/`, coordinates in that folder's `slots.json` and `SPEC.md`) use one large transparent opening:

| | x | y | w | h |
|---|---|---|---|---|
| Canvas | 0 | 0 | 1500 | 2100 |
| Opening (the art window) | 120 | 126 | 1262 | 1850 |
| Safe content box | 152 | 150 | 1198 | 1802 |

On the True Summon sample cards in this folder, a name bar is drawn at y=150–282 and a bottom text panel at y=1590–1952, on top of the opening. The `_human_card-art.png` files are composed so the whole character sits in the clear gap between those two plates: head below the name bar, feet above the bottom panel, centered in the opening. Nothing important is cropped by the frame or hidden under the text.

To render a card: use the 1500 x 2100 `_human_card-art.png` as the underlay, composite `docs/ideas/assets/card-frames/true-summon/frame_outline.png` (or the matching outline on whatever branch those frames land on), then draw the name, "born..." line, type line, ability text and stats on top. The sample cards show that this fits. If you recrop from the master, keep the whole figure in that clear gap and do not let held props clip the opening.

These files are not wired into the live game and must not be deployed from this PR.

## Standing generation rules

Use these for every later human True Summon portrait unless Dean changes them.

1. The official full-body hero portrait (`art2/heroes/{slug}.png`, or the same art on the hero page) is the **only** reference image. Pad it to a white square (same method as the Stella and Florida Man tests: canvas is the portrait height, character centered horizontally, flush top and bottom). Do not start from an older human preview, a painted scene, or a loot icon.

2. Model: **GPT Image 2.5 Sunburst** (`model_openai-gpt-image-2-5-sunburst`), `quality=high`, 2048 x 2048, one output, opaque background. About **16 CU** per image. Dry-run the cost first. Do not train anything. Do not run an extra upscale unless leftover budget clearly allows it and the image needs it. Do not use Ideogram Precise Edit for these tests (it is too expensive).

3. Keep the official OverSummoned **clean cel-shaded 2D cartoon** game-art style, line weight, flat colors, lighting, pose and framing. Do not rewrite the picture into a painterly or realistic look, and do not add a new background scene. Plain white background.

4. Keep the exact outfit, armor, clothing, and the exact objects and weapons held **in the official portrait**. Always look at the official portrait and at the loot-item icons before you prompt. The loot icon is often a different prop.
   - Stella: official left hand holds a **slim silver retro ray pistol** (narrow barrel, small tip, no tank). That is not the chunky gray-and-red blaster with a lime tank in `art2/loot/stella_weapon.png`.
   - Florida Man: official left hand holds a **long slim rusty machete** with a plain brown wooden handle, no duct tape, plus a tie-dye slushie in the other hand. That machete is not the shorter, broader taped knife in `art2/loot/florida_weapon.png`.

5. Change **only** the species into a clearly adult human. Remove muzzle or snout, animal ears, tail, fur, spots, scales and claws. Hair may be a natural translation of the fur (Stella's silver-white hair is the example). The face should stay in the same sharp cartoon style.

6. **Ajolote exception:** the mask stays on.

7. Do **not** use Smudge LoRAs, or any private trained Smudge model, for hero humanizations.

8. If a held object or weapon comes out wrong, retry once with a tighter prompt only if the budget still allows it. If the first result is clearly good, stop.

## What this is not

This is not a change to the live site, the game data, or Claude's existing docs. Dean merges this when he is ready. Until then, treat the files as the human True Summon art to use on cards, and treat Stella's portrait as the one Dean has already approved.
