# Smudge, free starter legendary: draft (5 Dec 2026)

**v3 (same day, after Dean's second review):** the v2 front idle was too fast and heavy, and Smudge was a tad too big in the window. This pass scales him down 12.5% (the 200 px art is resized to 175 with nearest-neighbour, then shown at 3x). On the card he is 441 px tall, down from 504. His feet still plant on the Archive floor at y=578, behind the gold frame and nameplate, with about 70 px of headroom. The front idle is a new calm loop: 42 frames at 12 fps, 3.5 seconds, one soft breath of about 1 art pixel at the chest and shoulders, plus a gentle stamp bob, cloak sway, and a blink. It does not heave the whole body. The loop is seamless.

The foil glint sweep is 37.5% slower than the v2 2.0s sweep (33 frames at 12 fps, 2.75 seconds). In-game it should only play when someone opens or inspects the card, not on the idle loop. See the trigger rule below. The sample has its own one-shot clip, `anim-open-glint.gif`, then `anim-front-idle.gif` runs with no foil.

Every card PNG and GIF now has a transparent background outside the frame silhouette, including the rounded corners and the gaps around the chains and gems. Alpha is binary (0 or 255), with no dark halo. `preview.mp4` cannot be transparent, so it uses a warm parchment ground (source #d4cfc6). The v2 files are in `v2/`. Back art and layout are unchanged except for the transparent cutout. No Pixel Lab spend this pass.

**v2 (same day, after Dean's review):** the first mock had Smudge standing on the frame, with his feet and tail breaking out over the nameplate. v2 drops that breakout. He now sits fully inside the art window, behind the gold frame and nameplate, with his feet on the Archive floor. The card back uses the same layering (sprite and effects behind the frame and the gear panel). "GEAR" and "CHARM" on the back now use Nunito ExtraBold so they don't read as "BEAR" and "DHARM". The back nameplate subtitle is "LEGENDARY · SUPPORT · OTTER", matching the front. The first versions are in `v1/`. No Pixel Lab spend.

**Status: DRAFT for Claude to finalize with his scripts.** Mockup only. Nothing is pushed, committed or live.
Source of everything below: branch `origin/ccr-d1176aa0-3f4s5d` at commit 76f92eea (5 Dec 2026, 12:21 PM EST).

## Proposed card (rules.json `heroes[]` shape)

```json
{
  "id": "smudge",
  "name": "Smudge",
  "title": "Keeper of the Ledger",
  "era": "The Archive",
  "species": "Otter",
  "rarity": "legendary",
  "arch": "support",
  "age": "oldworld",
  "kin": "weasels",
  "place": "archive",
  "bg": "archive",
  "stats": {"attack": 12, "defense": 27, "health": 33, "speed": 25, "luck": 17},
  "gear": ["smudge_weapon", "smudge_armor", "smudge_trinket"],
  "starter": true,
  "tradeable": false,
  "sellable": false
}
```

- **How the stats were made:** I ran Claude's own `hero_stats()` from `rules/build.py`
  (seeded by id `"smudge"`, rarity `legendary`, `ARCH["support"]` from `rules/content.py`).
  I checked it first: the same function reproduces all 5 existing legendaries exactly.
  So these are the numbers his build will produce if he adds Smudge as a support legendary.
- **CRIT** = Luck / 300, capped at 50% (`js/crit.js`): 17 / 300 = **5.7%**.
- `starter`, `tradeable`, `sellable` **don't exist in the data model yet**. Nothing in `data/rules.json`,
  `rules/*.py` or `docs/card-system.md` marks a card as untradeable. Claude needs to add the fields,
  and make sure Steam inventory, the sell screen and shards respect them.
- Gear stats use the legendary gear budget of 32 (`gear.budget.legendary`) split by `SLOT_SPREAD`:
  Ledger Stamp (weapon) +22 ATK +10 SPD, Tobias's Old Hood (armor) +16 DEF +16 HP,
  Hood Snacks (trinket) +13 SPD +19 LCK. The names are placeholders.

## Proposed skill (character.json `abilities` shape)

```json
"abilities": {
  "signature": {
    "name": "Stamp of Approval",
    "type": "Triggered",
    "keywords": ["Lift"],
    "duel": "Lift 3. Your other cards this turn get +3.",
    "raid": "Fresh Ink. Once per raid, the first hero to fall is stamped back in at 20% health.",
    "farm": "Knows the Way. Expeditions come back 5% sooner.",
    "helper": {"lane": "Scholar", "l1": "Old Hand. Smudge earns 6% more skill xp.", "l3": "Old Hand. Smudge earns 9% more skill xp.", "template": "Old Hand. Smudge earns {6}% more skill xp."}
  }
}
```
Duel move entry (`duel.moves.smudge`): `{"name": "Stamp of Approval", "text": "Your other cards this turn get +3 points.", "fx": "lift", "x": 3, "tag": "Allies +3", "icon": "↑"}`

**Why this skill:** Lift helps any deck, because it doesn't care about age, kin or traits, so a free card fits
everyone's collection. It's also deliberately below the best legendary of the same kind:

| Lift card | Rarity | Lift |
|---|---|---|
| Troffea | uncommon | 2 |
| Edith | rare | 2 |
| Dolly | rare | 3 |
| **Smudge (draft)** | **legendary** | **3** |
| Cleocatra | legendary | 4 |

The raid skill is a weaker one-hero version of Cleocatra's Nine Lives (which brings the whole team back at 30%).
The 6%/9% helper is below the usual legendary 8%/12%.

## Legendary comparison (rules.json stats)

| Hero | Arch | ATK | DEF | HP | SPD | LCK | Total | Power (ATK+DEF+HP, as `js/os.js`) | CRIT |
|---|---|---|---|---|---|---|---|---|---|
| Will Slapton | star | 20 | 19 | 24 | 23 | 22 | 108 | 63 | 7.3% |
| Cleocatra | star | 22 | 18 | 26 | 25 | 20 | 111 | 66 | 6.7% |
| Captain Stella Comet | star | 32 | 18 | 23 | 27 | 14 | 114 | 73 | 4.7% |
| El Ajolote Dorado | tank | 17 | 27 | 45 | 8 | 13 | 110 | 89 | 4.3% |
| Pharaoh Tutankhamoose | tank | 15 | 47 | 31 | 10 | 13 | 116 | 93 | 4.3% |
| **Smudge (draft)** | **support** | **12** | **27** | **33** | **25** | **17** | **114** | **72** | **5.7%** |
| Legendary range | | 15-32 | 18-47 | 23-45 | 8-27 | 13-22 | 108-116 | 63-93 | 4.3-7.3% |
| Legendary average | | 21.2 | 25.8 | 29.8 | 18.6 | 16.4 | 111.8 | 76.8 | |

`card.hero_total.legendary` = 110, and the script rolls x0.95 to x1.07, so a total of 114 is normal.
Smudge is joint 2nd on total but 3rd on Power, and he never tops a single stat column.

**Flag:** his ATK of 12 is **below** the legendary range (lowest is Tut at 15). That's the support archetype
working as designed (ATK weight 0.12), and it keeps him from being a duel carry, but Claude should confirm.
If Dean wants every stat inside the range, the small fix is ATK 15 and HP 30, which keeps the total at 114.

## Stat source conflict (both sources checked)
- `data/rules.json` (hero pages, built by `rules/build.py`): 5 stats, including luck.
- `game-assets/characters/<id>/character.json`: same total (`power`), but some cards fold luck and speed into
  other stats (`stats_carried`). Tut is 15/61/40 there and 15/47/31/10/13 in rules.json, both summing to 116.
  Cleocatra matches in both.
- The card front in the plan shows six numbers including LCK and CRIT, so I used the rules.json numbers.
  If Claude makes character.json canonical, Smudge's draft there is the same five numbers (like Cleocatra), `power: 114`,
  `energy_cost: 6`.

## What the plan says (quotes from docs/PLAN-SCENES-CARDS.md) and what I did

- Card back: "**The card back shows a full-scale pixel character**, not a separate chibi. It's the same sprite used in scenes, raids and the open world. Tap it and it does its special move." **Done:** the 96 px world sprite idles on the back, and the click clip shows the special move.
- "**Both sides of the card are pixel art.** One art style, not two." **Done.**
- "**Card fronts get exciting, detailed pixel art with an idle animation.** A mix of action poses and standing poses. More frames, so it's smooth. Clean edges." **Done:** a new pose (stamp raised, ledger under his arm) with a 24-frame idle.
- Scale: "His world sprite is the measuring stick, roughly 64 px tall on a 96 px canvas, drawn at 1 px = 1 world pixel and shown at a whole-number zoom (2x or 3x)... start from his turnarounds and never redraw his face." **Done:** the sprite is 64 px tall on a 96 canvas, made by Pixel Lab resize from the approved `smudge_stand_200.png` (Dean picked version C), so the face comes from his real drawing. It's shown at 4x on the back (5b allows "3x or 4x").
- Front: "a detailed pixel illustration... about 160 to 256 px tall, shown at 2x." **v3:** the art is 175 px (from the 200 px pose, 7/8 nearest-neighbour), shown at 3x, so the figure is 441 px tall on the 750x1050 card (v2 was 504). The zoom is still a whole number. 2x would be too small on this card size.
- Front: "Their own backdrop behind them. Epic and higher get the moving backdrop." **Done:** the Archive (Smudge's home, `art2/scenes/archive.png`), pixelated to the same 3x/4x grid, with the summoning circle pulsing and ink motes drifting.
- "The hero breaks out of the frame window a little." **Superseded in v2/v3:** Dean asked for him behind the frame, not standing on it. Smudge and effects sit fully inside the art window, behind the gold frame and nameplate, with feet on the Archive floor.
- "Effects in front of them (snow, sparks, ink drops)." **Done:** a few motes drift in front of him.
- "An idle animation on the art: breathing, a blink, their prop or effect moving. 24 to 40 frames so it's smooth." **v3:** 42 frames at 12 fps, 3.5s (calm 1 px breath, blink, stamp bob, cloak sway). The original 24-frame Pixel Lab clip was too fast and heavy.
- "The name plate, rarity, 'title · era', and **one clean row of six numbers** (ATK, DEF, HP, SPD, LCK, CRIT) built into the frame's lower plate." **Done.**
- Back: "The gear slots (signature and found gear), the ability with its full text, and a short bio. All of it fits at card size." **Done:** 3 signature slots, 5 found slots (Charm locked until Lv 5, per `slots.charm_level`), duel/raid/farm text, bio, serial No. 0000 and the helper lane.
- Animations table: "Idle | card back... | 8 to 16 frames" → **16 frames**. "Special move | card back (on tap), raids | 16 to 40 frames" → **32 frames** (crouch, jump with arms up, land, clap, nod, settle).
- "High frame rate: idles and special moves at 16 to 40 frames, played at 12 to 24 frames per second. No choppy 4-frame loops." **Done:** 12 fps for idles, 16 fps for the tap, 20 fps for the flip.
- Clean art: "alpha must be fully on or fully off, isolated pixels removed, and nothing light-coloured left at the outline". **Done** with a script on every frame: 0 half-transparent pixels, 137 isolated pixels and 62 light edge pixels removed. I also checked by eye.
- Frames: "keep Poppy's painted relic-vault frames as the physical card." **Done:** the legendary relic-vault frame, which is the one `js/os.js` VAULT uses.
- Foil (`docs/card-system.md` §7): "One seamless iridescent texture, scrolled under a mask that covers only the border ring." **Approximated:** a light sweep over the border ring only. The art and the numbers never shimmer. Poppy's real foil texture isn't in the repo yet.
- Size: "standard 5 by 7 trading card". **Done:** 750x1050.
- "Pick Pixel Lab's 'low top-down' view for every character." **Done** for the sprite clips.

## Couldn't do / not done
- **`vfx_workbench`** (free MCP tool) isn't available here. The tap effects are hand-made pixel effects instead, at the sprite's own pixel size: a ring at his feet, sparks, a rising "+3" and two of Smudge's stamp marks from `stamp_marks_px.png`. The paid `/vfx` endpoint wasn't used.
- **Palette lock** (5b: "make the sprite with the same palette, using Pixel Lab's `palette` option"): the resize used the approved front pose as `color_image`. The animation endpoint has no palette option.
- 4 directions, walk and the shared activities: not part of this sample.
- Clip sizes: the v3 preview GIFs are larger (about 4.6-14.8 MB) because they are the full 750x1050 card with transparency. In-game clips can use the bare sprite strips in `sprites/`, roughly 40-170 KB at 4x, and composite the transparent card frames on the client.
- Wording flag: plan section 9 says "closed beta, never 'open' or 'free'". So the badge says **STARTER**, not FREE.
- Levelling: cards level from duplicate copies (`shards.per_dupe`). A free one-per-player card gets no dupes, so Claude needs a rule for it (for example, level it with gold or Summoning level).


## Foil glint trigger (for Claude)

Play the foil glint **once** when the player opens or inspects the card (opening it from the collection, or tapping it to look closer). Do not loop it. Do not play it on the front idle.

- Duration: about **2.75 seconds** (33 frames at 12 fps). That is 37.5% slower than the earlier 2.0s sample sweep.
- After it finishes, stay on the normal front idle (`anim-front-idle.gif`, 42 frames at 12 fps, 3.5s). That loop has no foil.
- Start the glint again only if the player opens or inspects the card again.
- The glint is a light sweep on the border ring only. The art window and the numbers never shimmer.

Sample clips:
- `anim-open-glint.gif`: one-shot open/inspect clip (plays once, then stops). The idle keeps moving underneath. A few unfoiled frames at the end let it land. 41 frames, 12 fps, 3.41s.
- `anim-front-idle.gif`: seamless idle loop, no foil.

## Cutout and preview notes

- Still PNGs (`card-front.png`, `card-back.png`, and the @2x versions): RGBA, alpha values {0, 255} only, RGB zeroed on transparent pixels.
- All card GIFs use the same binary cutout and GIF transparency (checked on white and on magenta).
- `preview.mp4` is 11.5s at 24 fps: open glint, one idle loop, flip, rear idle, click. Background is a neutral warm parchment, not black, because MP4 has no alpha. In-game should composite the transparent PNGs/GIFs instead.

## Pixel Lab
- Before: **2,772** of 5,000 subscription generations (5 Dec, 12:25 PM EST). After: **2,758**. **14 spent**, about 0.5% of what was left. No credits or purchases used.
- Edit front pose 6 · resize to 96 px sprite 1 · front idle 24f 2 · rear idle 16f 2 · tap cheer 32f 3.
