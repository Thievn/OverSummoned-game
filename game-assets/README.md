# Game assets kit (for Claude to pull from, NOT wired in yet)

This folder is an **asset kit**: pixel art, card faces, raid sprites, attack VFX and demo videos for all 50 cards (8 have no chibi raid sprites by decision, see `TRACKER.md`). Nothing here is referenced by the live site. Pull pieces into the game when Dean approves. Borders are placeholders and on hold: this is a decision, frames will be redone later.

Status of every card: see `TRACKER.md`. Per-card data and file names: `characters/<slug>/character.json`.

## House rules
1. **Epic and higher get always-moving backdrops.** Epic, Legendary, Absurd and Unhinged cards use the animated pixel backdrop. Common, Uncommon and Rare use the still version. Hands and grids stay still; any card animates when tapped to view big or pulled from a pack. Respect a reduce-motion setting.
2. **Smudge is always a separate layer.** He is never baked into a scene, backdrop or card. He is composited on top so he can move around.
3. **The back of the card plays the character's animation on flip.** When a card flips over, the back's art window plays the character loop (idle breathing, then the attack once, repeat). See `characters/<slug>/<slug>_card_back_anim.mp4` and `demos/card_flip_demo.mp4`.
4. Pixel art is scaled with **nearest-neighbor only**, in whole-number steps where possible (CSS `image-rendering: pixelated`).

## Card spec: 750 x 1050 px (2.5 x 3.5 in at 300 dpi, standard TCG)
All coordinates are pixels, origin top-left. Inner safe area: x 62 to 688, y 62 to 988 (the border ring sits outside that).

### Front zones
| zone | box (x0,y0 to x1,y1) | contents |
|---|---|---|
| name bar | 62,62 to 618,108 | name (Pixelify Sans Bold 30), title right-aligned (VT323) |
| level/power badge | circle 624,58 to 690,122 | rarity colour, "LV 1" (grows with level) |
| art box | 62,112 to 688,672 (about the top 60% of the card) | place backdrop (cover, nearest) + 192px cutout at 3x, feet on the box floor |
| type line | 62,678 to 688,710 | species · archetype, trait chips, rarity gem |
| ability box | 62,716 to 688,884 | signature name + type + keywords; DUEL line; RAID line; divider; LV7 ability |
| stat row | 62,889 to 688,937 | one tile per carried stat (ATK DEF HP SPD LCK, only the ones the card has) + POW tile in gold |
| footer | 62,942 to 688,986 | rarity name, mode ratings (Duel, Raid, Farm, Helper letter grades), energy cost |

Rules: every character is scaled to fit fully inside the art box (nothing overlaps the type line or text). Only the backdrop of Epic and higher moves. Stats and text come from `character.json` (from `abilities.json` / the Card Abilities PDF). Fonts: Pixelify Sans (headings), Press Start 2P (numbers), VT323 (body), all OFL Google fonts. Render text without anti-aliasing.

### Back zones
| zone | box | contents |
|---|---|---|
| header | 62,62 to 688,106 | name, "RARITY · CARD BACK" |
| animation window | 62,112 to 688,452 | place backdrop + character animation (idle south at 4x, attack east at 3x) |
| gear slots | 62,460 to 688,660 | weapon / armor / trinket: icon (`art2/loot/<icon>.png`), name, rarity, stats; star = signature gear synergy |
| synergy line | under the slots | the gear synergy text |
| found loot | below | 4 example finds from the card's place loot table (`rules.json` items), with rarity and sell value. These are examples, not a fixed drop list |
| lore | below, to y 948 | flavor quote + bio |
| footer | 62,952 to 686,986 | serial number, helper lane |

## Loot art (decision)
Card backs use the **original painted loot icons**; Epic and higher loot gets a subtle animated glow. The pixel loot icons made in Pixel Lab are **not used** for now (kept out of the cards on purpose). Gear grid: 3 signature slots plus 5 general slots (weapon, head, body, feet, charm; charm locked until LV 5).

## Per-character folder: `characters/<slug>/`
- `<slug>_cutout.png`: 192px-tall transparent pixel art (reference / card art)
- `<slug>_card_front.png`, `<slug>_card_back.png`: 750x1050 mock faces
- `<slug>_card_back_anim.mp4`: the back with the animation playing
- `raid/<slug>_raid_{east,west,south}.png`: 64px side sprite, still poses
- `raid/<slug>_walk_east_sheet.png` (6 frames, 8 fps), `raid/<slug>_attack_east_sheet.png` (9 frames, 12 fps, frame 0 = rest pose, canvas 84 to 92px), `raid/<slug>_idle_south_sheet.png` (4 frames, about 5 fps), each with a preview GIF
- `vfx/<slug>_vfx_sheet.png` + `.gif` + `.json`: the raid attack effect (frame size, count, fps, sheet columns)
- `character.json`: name, gender, rarity, stats, abilities, gear, VFX file names
Walk west = mirror the east sheet horizontally.

## Raid VFX (matched to each card's raid ability)
| card | effect | where it plays |
|---|---|---|
| Pixel Pam | Extra Life: gold arcade glints + "1UP" | on herself |
| Kevin Latham | Slow and Steady: coffee-brown Brace bubble | around himself |
| Jazzmin Sweat | Cardio: hot-pink speed aura | behind her, feet aligned |
| Brokk | Spear Throw: marching frost spike line | from his front foot toward the enemy |
| Roxy Riot | Feedback: pink-violet bass shockwave | on the ground between her and the enemy |
| Lola Vixen | Distraction: pink feather-fan slash | just in front of her |
| Captain Blackbear | Boarding Party: cannon-fire explosion | on the enemy |
| Cleocatra | Nine Lives: gold sand pillar | on herself (team revive) |
| Florida Man | Wild Card: throws a live gator, splash burst on landing | from his hand, arcs to the enemy |
| Raspawtin | Cannot Be Killed: icy violet revive pillar | behind him |
Each `vfx/<slug>_vfx.json` gives frames, fps and frame size. Effects were made with Pixel Lab's VFX workbench (saved in the account's My effects, re-editable there).

## Demos (`demos/`)
- `card_flip_demo.mp4`: 3 cards flip front to back, the back plays the animation
- `attacks_all10.mp4`: each of the 10 attacks with its VFX against a target
- `raid_scroll_demo.mp4`: about 18 s, parallax backdrop, the team walks, stops at a room and a boss, fires VFX, moves on
- `contact_sheet_fronts.png`, `contact_sheet_backs.png`

## Raid view notes
- View is 480x270 native, shown at 3x. Party sprites stand on one ground line with a small stagger. Backdrop = the place's pixel backdrop split into a slow sky layer (0.35x) and a fast ground strip (1x), mirror-tiled so it loops.
- Raid teams are 3 in the rules; the demo shows 5 so more effects are visible.

## Raid VFX for the 40 added cards
Every card has `vfx/<slug>_vfx.*` (sheet, gif, json); the json `effect` and `what` fields describe the effect. Made with the VFX workbench, recoloured per card.

Demos (`attacks_all10.mp4`, `raid_scroll_demo.mp4`, `card_flip_demo.mp4`) still cover the first 10 cards only.
