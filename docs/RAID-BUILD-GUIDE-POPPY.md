# How to build the rest of the pixel raids (for Poppy)

Written 3 December 2026. This is the recipe Fable used for the first raid (the Roman Dock against The Drowned
Ninth), written out so Poppy can make the art for the other seven raids and the rest of the heroes with her own
Pixel Lab usage. Try the finished example first: open `raid-test.html` on the preview of branch
`ccr-d1176aa0-3f4s5d`. The full plan is `docs/PLAN-RAIDS-PIXEL.md`.

**Poppy makes the art and hands it over as files. She does not need to touch the game code.** Fable or Opus packs
the files and wires them in.

## Rules that always apply

- Check the Pixel Lab cost before a big batch. The prices below are what the first raid cost.
- Everything is raw material until Dean has looked at it. List its flaws when you hand it over.
- No ink anywhere: not in a boss, not in a name, not in an effect.
- Smudge is not on the raid stage. Do not draw him.
- Transparent backgrounds on every sprite, prop and effect. Check twice for leftover white or grey.
- Never draw a character with code or shapes. Only Pixel Lab art.
- Do not state how many heroes there are, anywhere.
- Work on the `game-assets-kit` branch. Never push to `main`.

## Part 1. What every hero needs

Each hero already in the kit has `raid/<id>_attack_east_sheet.png` and `raid/<id>_walk_east_sheet.png`. A raid
needs three more clips per hero, all **facing east** (right), same 64 px character, same canvas rules as the
sheets you already make:

| Clip | File to add | How Fable made it | Cost |
|---|---|---|---|
| Idle | `raid/<id>_idle_east_sheet.png` | `animate_character`, `template_animation_id: "breathing-idle"`, `directions: ["east"]` | 1 |
| Hurt | `raid/<id>_hurt_east_sheet.png` | `animate_character`, `template_animation_id: "taking-punch"`, `directions: ["east"]` | 1 |
| Death | `raid/<id>_ko_east_sheet.png` | `animate_character`, `mode: "pixminimax"`, `directions: ["east"]`, `frame_count: 8`, action below | 1 |

Death action text, used word for word on all ten heroes:

> gets knocked out: staggers back, drops to the knees and collapses flat on the ground, lying still at the end.
> Keeps the same clothes and held items the whole time.

Notes from doing ten of them:

- Do **not** use the template `falling-back-death` for the death. It dropped Brokk's cloak and spear.
  The pixminimax one keeps the outfit.
- The death clip comes back on a bigger canvas (84 to 92 px) with the character centred. That is fine. Keep it as
  it comes, do not crop it.
- Check every death clip: the hero must still be the same hero lying down. Cleocatra's went muddy on the ground
  and should be redone.
- A better hurt clip is welcome. The stock one moves some held items (spears, mugs) to the wrong place.
- A fighting-stance idle is welcome too. The stock one is plain breathing.

Ten heroes already have all three in Pixel Lab (kevin, pam, cleocatra, jazzmin, roxy, lola, blackbear, florida,
raspawtin, brokk). They only need exporting into the kit as sheets. The other heroes with chibis need all three
made.

Also add the hero's Pixel Lab character id to their `character.json` as `"pixellab_id"`, so the clips can be found
again.

## Part 2. What every raid needs

One folder per raid: `game-assets/raids/<raid id>/`. The raid ids and their rooms come from `data/raids.json`.

| Raid id | Where | Boss now (new name idea) | Rooms |
|---|---|---|---|
| `tiber` | Roman dock | **The Drowned Ninth** (done) | nets, barge, customs, neptune, planks, garum |
| `tony` | Speakeasy back room | Tony's lot (The Quiet Partners) | slot, band, cards, kitchen, ledger, stairs |
| `vanguard` | Australian wheat field | The emu line (The Unbeaten Line) | trench, scout, wheat, gun, fence, farmer |
| `gary` | Bondi beach | Gary (Old Mate) | signs, rip, tourists, gulls, blueys, tower |
| `nephew` | The Doge's vault, Venice | The Doge's nephew (The Heir Apparent) | gondola, ball, portraits, lock, guard, master |
| `well` | The witch's clearing | The well (What the Well Kept) | fork, cottage, ravens, hole, roots, lantern |
| `antlers` | The fjord | The antlers (The Thaw) | ice, hut, storm, ship, seals, shadow |
| `brenda` | The office | Brenda (Brenda, Back From Leave) | signin, printer, floor, fridge, meeting, warden |

The new names are ideas. Dean picks. Read each boss's `intro` and room texts in `data/raids.json` before drawing,
so the art matches the words.

### 2a. The boss picture

- Tool: `create_image_pro`, **256 x 256**, transparent background. 10 generations, one picture back.
- The boss must **face left** (the heroes stand on the left and face right).
- It must be a **monster or a clear character, big and readable**, filling the canvas. Dean threw out the first
  dock boss because it looked like a ship and was too small. On screen the boss is about four and a half heroes
  tall.
- Give it one glowing or bright feature (an eye, a lantern, a badge). It reads well at small size and it is where
  the "getting angry" glow goes.
- Describe it from the ground or waterline up. The bottom 40 px or so is hidden behind the ground.
- The description that worked, as a pattern: what it is, that it faces LEFT, what its head, arms and body are
  made of, its one bright feature, its colours, "strong dark outline, detailed shading", "clearly a monster",
  "fills the canvas".
- If the first one is wrong, change the words and run it again. Do not accept a weak boss.

Save as `boss/b0.png`.

### 2b. The boss clips

Five clips, each from the boss picture with `animate_image_pixminimax`, `frame_count: 8`, `view: "side"`,
`direction: "west"`. 1 generation each at 256 x 256. Give `subject_description` (one phrase saying what it is) and
`initial_pose` (what it is doing in the picture) every time, so the tool does not have to guess.

| Clip | Folder | Motion text that worked (change the body parts to suit the boss) |
|---|---|---|
| Idle | `boss/idle/` | menacing idle loop: sways slowly, breathing heavily, jaw opening and closing slightly, claws flexing, returning to the starting pose |
| Main attack | `boss/rake/` | attacks: raises its front claw arm high, then slashes it down and forward to the left in a fast heavy swipe, then pulls the arm back to the starting pose |
| Roar | `boss/roar/` | roars: rears its head back, opens its jaw as wide as it can and roars with its whole body shaking, then settles back to the starting pose |
| Big attack | `boss/bite/` | lunges forward to the left and bites: the head and jaw thrust far forward and snap shut hard, then it pulls back to the starting pose |
| Death | `boss/die/` | dies: recoils in pain, the head drops, the arms go limp, the body breaks apart and collapses down, slumped and lifeless at the end |

Save each clip's frames as `f0.png` to `f8.png` (frame 0 is the picture itself, then the 8 new frames).

What to check on each clip:

- It ends where it started (all but the death), so it can loop back to idle.
- The boss does not change shape, lose parts or drift across the canvas.
- No grey blobs, no stray flashes. The dock roar has a white flash at the eye that is too bright.
- The big attack should really move. The dock bite barely moves, so the game has to slide the picture. A clip that
  really lunges is better.

### 2c. The stage

| Piece | Tool and size | Cost | File |
|---|---|---|---|
| Far backdrop | `create_image_pro`, 688 x 384, `no_background: false` | 25 | `stage/far.png` |
| Ground | `create_sidescroller_tileset`, standard, 32 px tiles | 1 | `stage/tiles.png` and its JSON |
| Six room props | `create_1_direction_object`, 128 px, 4 per call | 10 a call | `stage/props/<room id>.png` |
| Clutter | `create_1_direction_object`, 64 px, 16 per call | 10 | `stage/decor/<name>.png` |

- **Far backdrop:** the place seen side-on from the path the heroes walk. Sky in the top third, the far side in
  the middle, and the bottom third plain (water, floor, field) because the ground and the boss sit over it. Only
  the top 340 rows are used. Put the tear in the sky inside that part. Nobody and no creatures in it.
- **Ground:** what they walk on (quay stone, floorboards, sand, snow, office carpet). It repeats, so no big
  one-off marks.
- **Room props:** one object per room id, the thing the room is about (the nets, the shrine, the jar stack).
  Side view, standing on the ground, transparent. Keep them between one and two heroes tall (64 to 110 px). The
  dock's jar stack came out too big.
- **Clutter:** sixteen small things that belong in the place (posts, crates, lamps). 50 to 60 px tall.

### 2d. Effects

Use `vfx_workbench`. It is free. Make them at the size they will be shown, so they are not scaled up and blocky:
the dock ones were made small and had to be stretched.

Shared ones exist and can be reused: hit, crit, heal, shield, stars, water splash. Each raid needs its own:

| Effect | Size to aim for | File |
|---|---|---|
| Boss main attack landing on a hero | about 110 px | `fx/claw.png` + JSON |
| Boss second attack (hits two heroes) | about 240 x 170 | `fx/volley.png` + JSON |
| Boss winding up | about 250 px, centred on its bright feature | `fx/charge.png` + JSON |
| Big attack landing on the whole team | about 440 x 180 | `fx/slam.png` + JSON |
| Arrival (what it bursts out of) | about 230 x 180 | `fx/splash.png` + JSON |

Export each as a sheet PNG plus the JSON the tool gives (frame boxes, pivot, timing). Keep the JSON. The packer
reads the frame size, pivot and speed from it.

### 2e. Sounds (optional, ElevenLabs)

About 17 credits each with `eleven_text_to_sound_v2`. Seven per raid: boss arrives, roar, main attack, second
attack, big attack, boss dies, and one shared hero-death sound (already made). Save as MP3 in `sfx/` named
`<raid id>_rise`, `_roar`, `_claw`, `_volley`, `_ram`, `_bossdie`.

### 2f. Boss rules sheet

Add `boss.md` in the raid folder, a few lines Fable or Opus turns into rules:

- The name, and one line on what it is in the ChronoShade lore.
- Its three moves in plain words: a one-target attack, a two-target attack, and a big move that hits everyone
  after a one-round warning.
- What changes when it gets angry at 40% health.
- Which stat it is weak to and which it resists (already in `data/raids.json`).

## Part 3. Folder layout to hand over

```
game-assets/raids/<raid id>/
  boss.md
  boss/b0.png
  boss/idle/f0.png ... f8.png      (same for rake, roar, bite, die)
  stage/far.png
  stage/tiles.png  stage/tiles.json
  stage/props/<room id>.png        (six)
  stage/decor/<name>.png           (about sixteen)
  fx/<name>.png  fx/<name>.json
  sfx/<raid id>_<sound>.mp3        (optional)
game-assets/characters/<hero id>/raid/
  <id>_idle_east_sheet.png  <id>_hurt_east_sheet.png  <id>_ko_east_sheet.png
```

## Part 4. Cost for one raid

| | Generations |
|---|---|
| Boss picture (allow two tries) | 20 |
| Five boss clips | 5 |
| Far backdrop | 25 |
| Ground | 1 |
| Room props (two calls) | 20 |
| Clutter | 10 |
| Effects | 0 |
| **One raid** | **about 80** |

Seven more raids is about 560. Three clips for a hero is 3, so forty more heroes is about 120.

## Part 5. Order to do it in

1. Export the ten finished heroes' idle, hurt and death clips into the kit.
2. Make the three clips for the other heroes that have chibis.
3. One raid at a time, boss first. Show Dean the boss picture before spending on its clips and stage.
4. Suggested order: `well`, `antlers`, `gary`, `vanguard`, `nephew`, `tony`, `brenda`.

## What happens after hand-over

Fable or Opus runs `tools/build_raid_kit.py` to pack the files into `assets/v2/pixel/raid/`, writes the boss's
moves into the fight rules and its lines into Smudge's log, and puts it on a preview for Dean. The packer reads
the dock only today. Making it read any raid folder in the layout above is Fable's job, not Poppy's.
