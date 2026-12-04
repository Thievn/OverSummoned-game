# OverSummoned goes pixel

Written 3 Dec 2026 for Dean. **Status: direction agreed, first Smudge test made. The rest waits
for Dean's OK step by step.**

## 1. The decision

Dean is staying with OverSummoned (good name, already built, already getting traffic) instead of
moving the game to Thievn's Den. What changes is the look: **the whole game goes pixel art.**
Pixel art fixes the problem that kept going wrong, which was animating Smudge (3D and the
DragonBones rig both drifted). 3D stays shelved.

Thievn's Den is parked, not deleted. Its port of this game sits on the `first-playable` branch
of that repo and was never put live.

## 2. What Dean asked for

- **Smudge is the face of the game, never a playable character.** He stays big and detailed:
  the most detailed sprite in the game. He keeps his hood and cloak, and becomes more of a
  rogue in the story.
- **Smudge animations first:** the summoning circle, stamping the ledger, and the like.
- **Every other character is a small pixel sprite made from their card**, and the animals stay
  animals. (Dean said 46 px; the standard size is 48 px, which I suggest unless he says no.)
- **Pixel cards** instead of the painted ones (test a few first, see section 5).
- **Raids become side-scrolling scenes that play by themselves:** the team walks in, meets the
  boss and fights, with a visual effect for each character.
- **Heists and break-ins**, taken from Thievn's Den.
- **The Cinzel font** from Thievn's Den, used across OverSummoned.
- **New lore around Chronoshade:** a world torn by a rift, and the oversummoning caused it.
  Smudge stumbled onto something and made the whole mess. Funny. Most of the current lore stays.
  Fable to write it.

## 3. First Smudge test (done 3 Dec 2026, raw material)

Files in `art2/pixel/smudge/`:

| File | What |
|---|---|
| `stamp128.png`, `stamp96.png` | His real stamping drawing (`art2/smudge/stamp.png`) turned into pixel art |
| `front128.png`, `front96.png` | His real front turnaround turned into pixel art |
| `stamp_128_sheet.png` + `stampanim_preview.gif` | 8 frames: the stamp comes down on the book and lifts again |
| `idle_128_sheet.png` + `idleanim_preview.gif` | 8 frames: standing, breathing, cloak and tail moving |

How it was made: the real drawings were **converted**, not redrawn (Pixel Lab "faithful"
conversion), so he is the same otter. Then Pixel Lab's animate tool moved the converted sprite.

Cost: 8 generations in total (4 conversions at 1 each, 2 animations at 2 each). About 4,156 left.

Flaws, honestly:
- In the stamping pose his eyes came out half-closed, a bit sleepy. The original has them open.
- The animation tool redraws the face a little in each frame, so his face shifts slightly
  between frames (most visible in the idle: one frame has his mouth open). This is the same
  drift problem as before, smaller. Fixes to try: paste the first frame's face onto every frame
  (his face does not need to move while stamping), or animate only the arm and leave the
  rest untouched.
- The front pose is his turnaround pose, arms held out. A natural standing pose needs a drawn
  pose to convert, not an AI redraw.
- 128 px holds clearly more detail than 96 px. I suggest **128 px for Smudge**.

## 3b. Summoning scene test (done 3 Dec 2026, raw material)

Dean asked to see 128 px Smudge stamping the book on a Pixel Lab summoning circle, with glow and effects.

| File | What |
|---|---|
| `summon_scene_drawn_preview.gif` (+ `_sheet.png`, `_1x.png`) | **The pick.** Drawn Pixel Lab circle, the effects glowing softly over it, twinkles, and a teal pop when the stamp lands. The circle flares on each stamp. |
| `summon_scene_preview.gif` (+ `_sheet.png`, `_1x.png`) | Same, but with the effects-tool circle only. Brighter and plainer. |
| `summon_circle_drawn.png` | The drawn circle on its own (208x104, transparent). |

The effects are saved in Dean's Pixel Lab "My effects" as "Smudge summoning circle (teal)" and
"Smudge stamp pop (teal)", so they can be tweaked with sliders there.

Cost: 6 generations for the drawn circle. The effects tool is free.

Flaws, honestly:
- The circle stays still in the drawn version. Only the glow, twinkles and flare move. Making the
  runes turn would need the circle animated (about 2 to 4 generations) or redrawn as a rotating loop.
- Same face drift as the stamp test: his face shifts a little between frames. Pasting one face
  on every frame doesn't work here, because his whole body bobs down with the stamp. Fix: redo the
  animation with only the arm moving.
- Smudge sits on the circle rather than in it; there's no shadow under him yet.
- The pop is a ready-made effect, a bit "item pickup". A custom ink splash would fit the stamp better.

**Update, same day:** Dean meant the circle from the effects tool, not the drawn one. New version
`summon_scene_v2_preview.gif` (+ `_sheet.png`, `_1x.png`) uses only effects-tool pieces: a calmer
teal circle, motes circling Smudge, twinkles, and on each stamp a flare, a ring of light rippling
across the floor and a sparkle on the book. Free. Saved in My effects as "Smudge summoning circle
v2 (teal)" and "Smudge stamp pop v2 (teal)". The face drift and missing shadow flaws above still apply.

## 3d. Grok's Pixel Lab Smudge (3 Dec 2026, raw material)

Grok (Poppy) made a Smudge directly in Pixel Lab: "Smudge Mascot Test", 256 px, 4 directions
(character id `fc8e18cc-91d0-42c1-a0ba-8bfa27eebbc0`). Dean asked to see him animated. Files in
`art2/pixel/smudge-grok/`: the four views, `idle_preview.gif` and `walk_preview.gif` with their sheets.
Cost: 2 generations (1 each).

How he differs from the real drawings: this is a new otter drawn by the AI from a text
description, not a conversion of Dean's drawings. Longer body, different face, no quill
backpack, no scrolls. What he has that the converted one does not: all four sides, so he can
walk and turn, and a proper standing pose.

**Quill Pack cosmetic (same day).** Dean: the backpack and quill are a cosmetic item and should
be added. Made with Pixel Lab's equipment tool as a separate transparent layer on the back slot
(item id `6c7b0ae3-7ef2-4766-857a-bef408293201`), so it can be put on and taken off, which is the
cosmetics rule. Files: `quill_pack_views.png` (bare, item alone, worn, four sides), the layers in
`quill-pack/`, and `walk_quill_pack_preview.gif`. Cost: 14 generations for the item, 24 to put it
on the 8-frame walk (one direction). Flaw: on the walk the pack was redrawn slimmer, with one
scroll instead of three and a smaller quill, so it does not match the standing views. Putting a
cosmetic on every animation costs about 3 generations a frame, which adds up fast.

**Fishing sample (same day).** Dean asked for a fully animated fishing sample with the pole and
full face expressions. Made a "Fishing" state of Grok's Smudge (character id
`831ec080-0344-4d1f-a712-b3075f9ab249`): holding a pole with line and float, Quill Pack built in
so it keeps its shape. Six side-on moves in `art2/pixel/smudge-grok/fishing/`: cast (16 frames),
wait with a yawn (8), bite (8), reel (16), catch (16), got away (8), plus
`fishing_full_preview.gif` with all of them in order. Cost: 25 for the state, 9 for the six moves.
What works: the face changes properly (yawn, gasp, gritted teeth, big grin) and the pack holds.
Flaws: the cast has a few messy middle frames (pole doubles, odd eye); in the catch he shrinks
and turns partly toward the camera, and one frame has star eyes; "got away" is too subtle; the
moves do not all end on the same pose, so joins between them jump a little. Each move would be
re-rolled or hand-cleaned before going in the game.

**Godot question (same day).** Dean asked if the whole game could be made in Godot and still have
a web version. Answer given: yes, one Godot project exports to web, Windows, Mac, Linux, Android
and iPhone. Costs: a full rewrite of the current HTML game, a bigger first load on the web
(tens of MB), weaker on older phones and iPhone Safari, and the landing, hero and place pages
must stay normal HTML for search. Not decided.

The lore book (`docs/lore.md`, draft 3) is waiting for Dean. New summoning circles made by
Claude in Chrome with HoloPix have **not** reached this session or the repo yet.

## 3c. Sizes: recommendation (3 Dec 2026)

Dean asked: 128, 96 or 48, and pixel cards or painted cards?

- **Smudge: 128 px.** He's the face of the game and the only character that needs a readable face up close.
- **Card art: test before deciding.** A 128 px pixel version of a card blown up to card size looks
  chunky next to the paintings. Make 3 pixel cards (from the painted cards, about 1 generation each)
  and put them next to the paintings before switching all of them. Keeping the painted cards is a
  real option: many pixel games use painted card art with pixel sprites.
- **Raid and side-scrolling sprites: 64 px, one size for everyone.** 48 px is too small for the
  animals' faces to read; 96 px costs more per animation and makes a team of 3 plus a boss too wide
  for a phone screen. 64 px is the middle. Bosses can be 128.
- **Card backs: 128 px Smudge, yes.** One shared back for every card, so it costs almost nothing.
  The stamping scene above could be the back (still) or the flip moment (animated).

## 4. Order of work

| # | What | Cost | Needs |
|---|---|---|---|
| 1 | Dean looks at the test. 128 or 96? Fix the face drift (free, done by script) | 0 | Dean |
| 2 | Smudge at the summoning circle: idle, stamping, cheering when someone arrives, a sulk | about 10 | Step 1 |
| 3 | Smudge doing each job: fishing, lock-picking, digging, sleeping (we have real drawings of all four in `art2/smudge/`) | about 12 | Step 1 |
| 4 | Cinzel font across the site and the game | 0 | Dean's OK |
| 5 | Three heroes as 48 px sprites from their cards, with a walk and an attack, as a test | about 30 | Step 1 |
| 6 | Three pixel cards from the painted cards, side by side with the paintings, to decide pixel or painted | about 3 to 20 | Dean |
| 7 | One side-scrolling raid as a test: three heroes walk in, fight one boss, effects for each | about 20, effects tool is free | Steps 5 and 6 |
| 8 | New Chronoshade story | 0 | Fable writes it, Dean approves |
| 9 | Heists and break-ins as a new mode | later | Its own plan |
| 10 | The rest of the heroes, scenes and loot icons in pixel | several hundred | Steps 5 to 7 approved |

Every step is shown to Dean as raw material before it goes in the game. Nothing goes live
without his OK.

## 5. Open questions for Dean

1. Smudge at 128 px or 96 px? (Recommended 128, see 3c.)
2. Pixel cards, or keep the painted cards and make only the sprites pixel? (Test both, step 6.)
3. Hero sprite size? (Recommended 64 px, see 3c.)
4. The desktop pet: keep it and switch it to pixel Smudge? (The old plan called the pet
   syncing with the web game "the whole point".)
5. Does the Chronoshade story replace the current story or sit on top of it? (Draft written: `docs/lore.md`. Waiting for Dean.)
