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

1. Smudge at 128 px or 96 px?
2. Pixel cards, or keep the painted cards and make only the sprites pixel? (Test both, step 6.)
3. 48 px for the heroes, as in Thievn's Den?
4. The desktop pet: keep it and switch it to pixel Smudge? (The old plan called the pet
   syncing with the web game "the whole point".)
5. Does the Chronoshade story replace the current story or sit on top of it?
