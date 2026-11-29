# Index: the facts worth not losing

Written by: Claude (Opus)
Date: 2026-11-29
Status: reference

Chats run out of room and get summarised, and details fall out of the summary. This file is
where the hard facts live so the next session starts from what is true instead of what someone
half-remembers. If you are picking this project up cold, read this first.

---

## Who wrote what

Dean works with more than one AI. Everything in `docs/ideas/` carries a byline saying who.

| File | Who | What it is |
|---|---|---|
| `docs/ideas/card-abilities.md` | Poppy Rose | How a card gets a job: keywords, traits, four modes, levels |
| `docs/ideas/card-abilities-roster.md` | Grok | The per-hero half: one entry for each of the 50 heroes |
| `docs/ideas/card-abilities-review.md` | Claude (Opus) | Checked the above against the live game data |
| `docs/ideas/human-forms-naming.md` | Grok | Suggested "born..." names for the human cards |
| `docs/ideas/card-frame-template.md` | — | The reusable card frame |
| `docs/ideas/foil-texture-and-scenario.md` | — | Foil treatment, and whether foil follows rarity or form |

Poppy's machine-readable roster is **not** in the repo; she kept it on her side. `data/card-abilities.json`
is generated from her markdown by `tools/build_abilities.py`.

## Where decisions live

- `docs/direction-cards.md` — **28 Nov, decided.** The newest direction. Static hero art, Smudge is
  the only animated thing, cards are props in his animation, two forms per character, frame is a
  template and never baked into generated art. If anything older disagrees with this, this wins.
- `docs/card-system.md` — how a card works, Double Entry, what drops.
- `PLAN.md` — what is built, half built, not started.
- `docs/ideas/` — raw thinking. Nothing here is a commitment.

A decision made before 28 Nov may have been overturned. Check the date before quoting one.

## Smudge: the trained model

| | |
|---|---|
| Model | `model_Ew2acRuJ8U8zdTuGAs5iGR7H` — "Smudge base (no cloak)" |
| Kind | `zimage-lora`, trained on 8 images, 28 Nov |
| Trigger word | **smudgebase** |
| How to run it | A LoRA cannot be called on its own. Run `model_z-image` and pass `loras: ["model_Ew2acRuJ8U8zdTuGAs5iGR7H"]` |
| What it is for | Generating **new** Smudge: fresh poses, angles, action shots |
| What it is not for | Hanging cosmetics on a fixed pose. Layer cutting needs the body back pixel-identical, and a LoRA redraws him slightly differently every time |

## Scenario workspace

| | |
|---|---|
| Team | `team_NS4koAZ38jd7DenfZkU1nrk7` |
| Project | `proj_oodboJovrTNBNdbv4797yrFJ` (OverSummoned org, Default Project) |
| Collection "Smudge" | `col_avyTcdMCctePxXm3wzDETnzw` — 20 images |
| Bare front base | `asset_PjDwwBTTkrdQrXreHwefV7Px` — every front cosmetic is cut against this |
| Bare back base | `asset_QfrQyFW2fhvzyimYbR6cfgwP` |
| Cloak 3D model (kept) | `asset_ra6b1SDA9WRv9KeMdyy94BgE` |
| Image model for cosmetics | `model_google-gemini-nano-banana-2-1` with reference images |

## Smudge 2D cosmetics

Lives in `assets/smudge2d/`, on branch `smudge-2d-cosmetics`. See its own README for the full
account. The short version:

Every garment is a transparent PNG on one shared 1024×1024 canvas. Draw them all at 0,0 and they
line up — no per-piece offsets.

Slot order, front, bottom to top: **body, loincloth, vest, belt, satchel, cloak.**
Back swaps the last two: the pack rides over the cloak.

Fur variants replace the body layer and all share the canonical outline exactly, so garments cut
for the original body fit them. That is not optional — a regenerated body drifts, and then the
cloak slices through his hands.

`assets/smudge2d/qa_check.py` checks every layer for stray islands, holes, soft-edge fraction and
silhouette drift. Run it before showing anyone anything.

## Traps worth knowing

- **The image model repaints fur it was told not to touch**, usually the belly, and the repaint
  gets swept into whichever garment is being cut. Generate three options and pick the one that
  left him alone; that is quicker than patching pixels.
- **Square morphology kernels stamp square corners** along every mask edge. Use round ones.
- **Don't fill every hole in a mask.** The hood's face opening is a hole on purpose.
- `publish_files` will not serve `.glb`. Embed it as a base64 data URI inside a `.gltf.json`.
