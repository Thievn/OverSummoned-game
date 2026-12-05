# Plan: one pixel world: characters, cards and scenes (5 Dec 2026)

**Status: waiting for Dean's OK.** Nothing here is built yet. This replaces the earlier
version of this file from the same day.

**Start here (Dean, 5 Dec):** Dean OK'd starting on the **scenes** while Poppy makes the hero
references. Do the scene briefs and art from section 6 now, beginning with the speakeasy and the
fjord, and show Dean before doing the rest. Hero work (steps 1 and 2 of section 8) waits for
Poppy's sheets.

**For a new session:** read `docs/PLAN.md` first, then this file. Work on branch
`ccr-d1176aa0-3f4s5d` (see section 9). Start with section 8, step 1, and show Dean before
going further.

---

## 1. What Dean decided (5 Dec)

These change older rules. Once Dean OKs this plan, update `CLAUDE.md` and `docs/lore.md` to
match.

1. **All nine scenes get redone from scratch.** The old little rooms are only a style reference.
   The fill-out attempt (Pixel Lab painting around the old rooms) is dropped. It made things
   that don't make sense: people under the office, patrons by the speakeasy safe, a beach next to
   Bondi, a boat on an ice floe with no way on.
2. **Smudge does the job in each scene** (digging, fishing, lock-picking). The heroes who help
   him do other things nearby. They don't do his job and they don't just stand around talking.
   Chatter and banter stay.
3. **Scene activities belong to the scene, not the hero.** Each scene has a set of things to do,
   and whichever hero is sent there does them. Heroes don't hold their signature items in
   scenes; they're just themselves doing things.
4. **Everyone is to scale with Smudge.** Heroes are sized to who they are next to him. This also
   sets up the open world later, where heroes walk beside Smudge.
5. **The card back shows a full-scale pixel character**, not a separate chibi. It's the same
   sprite used in scenes, raids and the open world. Tap it and it does its special move.
6. **Both sides of the card are pixel art.** One art style, not two.
7. **Card fronts get exciting, detailed pixel art with an idle animation.** A mix of action poses
   and standing poses. More frames, so it's smooth. Clean edges.
8. **Humans don't have to be rare.** A mix of humans and animals is fine. How someone was
   summoned matters more than what they look like.
9. **The roster of about 50 heroes can be re-split** between human and animal to fit the new lore.
10. **Poppy can supply pose and expression reference sheets.** Ask for them (section 7).

## 2. Lore: how humans and animals fit

Chronoshade is a broken world, and the way you were summoned decides what you came out as.
This keeps the current lore (`docs/lore.md`) and loosens it:

- **Clean (human).** The ink missed your name. You arrive as yourself.
- **Mixed up (animal).** The ink ran across your name. You came out as an animal with a
  nearly-right name. You're still yourself inside.
- **Joined (monster).** Names that ran together. These are the raid bosses.
- **Locals (human).** People of Aldermere and the towns that were already there before the tear:
  shopkeepers, guards, thieves, rival crews. Most of the Thievn's Den ideas fit here, with the
  den as a district of Aldermere.
- **Beyond (Dean, 5 Dec).** The tear reaches other worlds too: aliens and beings from other
  worlds and dimensions, from the blank margins of the ledger. Zorp and B33-P are already from
  there.
- **Thin ink (kept, Dean 5 Dec).** At the edges of the spill the ink was faint, so the person
  came through only partly changed: a human with animal features (ears, a tail, whiskers, paws).
  A full card type alongside clean, mixed up and joined.

**Rarity no longer depends on being human.** Rarity comes from the hero, not their form.

**Roster re-split:** make a sheet of all 50 heroes showing their current form, a proposed form
(clean, mixed up or thin ink) and the reason. Dean picks. Then update `data/rules.json` with
Dean's OK and rebuild the pages (`python3 tools/build_pages.py`).

## 2b. Character design rules (Dean, 5 Dec)

**Variety above all.** Heroes come from every era and from Beyond, of every type (mixed up,
clean, thin ink, Beyond), male and female, sexy and regular, funny and cool.

**Stats and skills always match the card.** Whatever a hero looks like, their card uses the
real stats, skills and crit math.
- If a current hero is redrawn or re-themed, they keep their id, stats, skill and set unless Dean
  changes them, so the balance and math stay the same.
- New heroes get stats and a skill made with the tuning scripts in `rules/`, so they fit the same
  math. Check them before they go on a card.

**The current 50 keep their names and facts.** Looks can be redone where it makes a card
better. Dean approves each one.
- **Absurd and unhinged must actually be absurd and unhinged.** Any hero at those rarities can be
  swapped or redesigned if they aren't wild enough, as long as the stats and math still work.
- **Vesper Nightshade stays as she is** (Dean, 5 Dec: "we aren't touching the current 50", "vesper
  stays"). She keeps her bat design. The earlier idea of making her thin ink is dropped.

**Card fronts get cooler as rarity goes up.** Common cards have simple, strong poses. Rarer cards
get bigger poses, more effects and more spectacle. Absurd and unhinged cards should look like
nothing else in the set. Use Poppy's pose references for everyone.

**Proper character design, not generic AI art.**
- Every hero needs a clear, readable shape, specific details that tell their story, and a joke or
  an idea behind the look.
- Avoid the usual AI habits: glowing eyes on everyone, generic fantasy armour, the same face on
  every character, random extra straps and pouches, and "epic" poses with no reason behind them.
- If it could be any character, it isn't finished.

**16+ content (Dean, 5 Dec).**
- The game is rated 16+. Sexy characters are fine, men and women, mixed in with regular ones.
- **No nudity.** Skimpy or revealing outfits are allowed, more often on rarer cards and only where
  it suits the character.
- **Adults only:** only clearly adult characters are ever drawn sexy.
- Dean wants body physics in the game (including breasts) later. Note it for the engine; it
  isn't part of this art job.
- Before launch, check what 16+ means for each place the game goes:
  - age ratings (PEGI 16 / ESRB);
  - Steam's content questions;
  - the phone app stores, for the companion;
  - a short age notice on the website.

**Hero pages get redone too.** Every hero page keeps a fun, weird or funny true fact, including
clean, thin ink and Beyond heroes. Beyond heroes get a "fact" from their own world.

**Process:**
1. Claude lists the **first 10 new heroes as text** for Dean to approve: name, type, era or world,
   job, rarity, look, fact and skill, with stats checked against the math.
2. Then the **3 sample heroes** (one of each hero type: clean, thin ink and Beyond, or mixed up as
   Dean prefers) go through the full process: Poppy's sheet, then pixel art, then the card and page.
3. Then **batches of 10**, each approved by Dean before the next.

## 3. One size chart for everyone

Without a single scale, nothing will look right in scenes or the open world.

- **Smudge sets the scale.** His world sprite is the measuring stick, roughly 64 px tall on a
  96 px canvas, drawn at 1 px = 1 world pixel and shown at a whole-number zoom (2x or 3x). The
  first job is to fix his exact height from his real drawings. Rule: Smudge is always the same
  otter, so start from his turnarounds and never redraw his face.
- **Everyone else is sized relative to him.** For example, a sloth is a bit taller, an adult
  human is about one and a half times his height, and Emu is tall. Write this down as a table
  (`docs/scale.md`), one height per hero.
- **One pixel density everywhere.** No mixing big and small pixels in the same scene.

## 4. Characters: one sprite set per hero

Each hero gets one full-scale pixel character, used on the card back, in scenes, in raids and
later in the open world.

- **Made with** Pixel Lab `create_character`, from their current art as reference.
  - 4 directions now (front, back, left, right).
  - 8 directions later for the open world.
- **Animations per hero:**

| Animation | Used in | Length |
|---|---|---|
| Idle | card back, scenes, world | 8 to 16 frames |
| Walk | scenes, world | 6 to 8 frames |
| Special move | card back (on tap), raids | 16 to 40 frames |
| Shared activities (see below) | scenes | 8 to 16 frames each |
| Hurt, knocked out | raids | already exist side-on; redo at the new scale |

- **Shared activity library.** This is about 8 everyday actions that every hero can do: carry,
  sit, sweep, cheer, point, kneel and work, eat or drink, stretch.
  - Each scene uses a few of them, with the scene's props drawn in the scene (a crate, a rope,
    a stool).
  - This is what keeps the cost sane. Without it you'd need 50 heroes x 9 scenes x several
    actions.
  - The skeleton tool already has these moves built in (carry, sit, sweep, cheer, kneel_work,
    eat, wave, point).
- **Smoothness:** use longer clips (16 to 40 frames) where it shows: the card back, special
  moves and idles.
- **One sprite for scenes and side-on raids.** The left and right facings are the raid sprites.
  Pick Pixel Lab's "low top-down" view for every character: it reads well side-on and in the
  three-quarter rooms. Pure side view looks wrong in rooms, and high top-down looks wrong in raids.
  Test it in step 2 before making the roster.
- **Clean edges:** every frame is checked for leftover white or dark fringe. Only real
  transparency is allowed.

## 5. Cards

**Front (the exciting side):**
- A detailed pixel illustration of the hero, bigger and finer than the world sprite, with a
  real pose: mid-action, a moment that says who they are, or a strong standing pose. Mix them
  up across the roster.
- Their own backdrop behind them. Epic and higher get the moving backdrop.
- Ideas to make fronts exciting:
  - The hero breaks out of the frame window a little (a hand, a tail or a weapon over the edge).
  - Effects in front of them (snow, sparks, ink drops).
  - A small extra moving detail (steam from a cup, a flicker).
- An idle animation on the art: breathing, a blink, their prop or effect moving. 24 to 40
  frames so it's smooth.
- The name plate, rarity, "title · era", and **one clean row of six numbers** (ATK, DEF, HP,
  SPD, LCK, CRIT) built into the frame's lower plate. Big, readable, never cut off, no scroll
  bars. Crit is worked out from Luck (`js/crit.js`). This follows Poppy's sample cards
  (`art/raw/upgrade/cards-mockup-style/all_cards.png` on the `art` branch).

**Back:**
- The full-scale pixel hero (section 4), facing you, idling. Tap it: it does its special move.
- The gear slots (signature and found gear), the ability with its full text, and a short bio.
  All of it fits at card size. If text is too long, shorten it rather than shrink it.

**Speed:** animations only load and play while a card is on screen. Clips are small, about
100 to 300 KB each. Test on a phone-sized screen.

**Size:** the card stays a standard 5 by 7 trading card (see `docs/card-system.md` 6b).

## 5b. Art style: front and back

**One pixel style, two levels of detail.** Think of a trading card next to the game sprite of the
same character.

- **Front (the showpiece):** a big, detailed pixel illustration, about 160 to 256 px tall, shown
  at 2x. More colours, finer shading, a real pose, dramatic light, its own backdrop and effects.
- **Back (the game sprite):** the in-game character at Smudge's scale, about 64 to 100 px, shown
  at 3x or 4x. Simpler shading and a strong, readable shape, because it also has to work in scenes
  and raids.
- **Same hero on both:**
  - one palette per hero: lock the front's colours and make the sprite with the same palette,
    using Pixel Lab's `palette` option;
  - the same key features (hat, scar, cup, tail, colours).
- **House rules for everything:**
  - light from the top-left;
  - dark coloured outlines, not pure black;
  - one master colour range shared by heroes and places, so it all sits together;
  - whole-number zoom only;
  - clean transparent edges.
- **Frames:** keep Poppy's painted relic-vault frames as the physical card around the pixel art.
  Turning them into pixel art can come later if it looks off. No spend on that now.
- Write these rules into `docs/art-style.md` in step 1, with one example image each, so every
  later job follows them.

## 5c. Hero pages and the painted art (Dean, 5 Dec)

**Update 2 (later on 5 Dec), replacing update 1 below:**
- The current 50 heroes **stay as they are** (mixed-up animals, plus Zorp and B33-P from Beyond).
  They keep their paintings, facts and pages.
- New heroes come in waves as a mix of **clean humans, thin ink and Beyond** (aliens and beings
  from other worlds; the tear reaches other worlds as well as other times). The game launches with
  about 100 to 150 heroes in all.
- Poppy makes reference sheets for the current 50, and sheets plus paintings for the new ones.
  See `docs/POPPY-HERO-REMAKE-BRIEF.md`.
- There's no roster re-split any more. Section 2's roster sheet is replaced by Part B of the brief.
- Cost: 100 more heroes at about 40 to 60 generations each is about 4,000 to 6,000. That's several
  months of Pixel Lab, so plan it in waves.

**Update 1 (earlier, replaced):** Dean is remaking all 50 heroes for the new lore. Poppy makes a
reference sheet and a finished painting for each one in **Holopix** (not Grok). Her
instructions are in `docs/POPPY-HERO-REMAKE-BRIEF.md`: the roster sheet first, then 3 sample
heroes, then batches of 10. The next 50 are only planned as a list for now. Where the notes below
say Grok, read Holopix.


- **Hero pages keep painted art** and all the facts. Add the pixel card (front and back, with
  tap-for-special-move) to each page too.
- **Changed heroes get new painted art.** If a hero's form changes (animal, human or thin ink), the
  painting is redone so the page matches the card. Unchanged heroes keep theirs. Facts carry over
  through `rules.json` and `python3 tools/build_pages.py`; only bios that mention the form need
  edits.
- **Grok first, Pixel Lab second.** For each hero, Dean or Poppy makes a painted master in Grok,
  plus the card-front pose. Pixel Lab then makes the card front, the game sprite and its
  animations, using those as references. Claude has no Grok access.
  - To keep Grok consistent, always give it the style sheet and two existing painted cards as
    examples.
- **Order per hero:**
  1. Dean picks the form (roster sheet).
  2. Grok paints the master and the front pose.
  3. Pixel Lab makes the front, the sprite and the animations.
  4. Claude builds the card and page.
- For the three sample heroes in step 2, ask Dean for their Grok paintings first. Heroes whose
  painting won't change can use their current art as the reference.

## 5d. Use every Pixel Lab tool that helps (Dean, 5 Dec)

**Standing rule for all art in this plan:** use whichever Pixel Lab tools the job needs, not just
the one that makes the first image. The goal is really clean edges, really smooth animation,
fine detail and flashy effects. A first generation is raw material, not a finished piece.

- **Clean edges:**
  - `pixelart_workbench` (free) to inspect and fix stray pixels, fringes and outlines by hand;
  - `remove_background` for true transparency;
  - `correct_pixelart` and `reduce_colors` to tidy colours and keep one palette;
  - `inpaint_image` / `inpaint_image_pro_flash` to repair small bad areas.
- **Smooth animation:**
  - `animate_character` and `animate_with_skeleton_v3` for heroes and Smudge (longer clips where it
    shows: 16 to 40 frames);
  - `animate_object`, `animate_image` and `animate_image_pixminimax` for scene layers (water, fire,
    crowds, lamps);
  - `edit_animation` and the workbench to fix single bad frames and make loops join cleanly.
- **Detail:** `create_image_pro` with reference and style images, `edit_image_pro_flash` for
  touch-ups, `create_normal_map` where lighting helps (fire glow, lamps).
- **Flashy effects:** `vfx_workbench` (free) for sparks, magic, hits, explosions, auras, summon
  bursts and special moves. Every special move and every scene with fire, magic or light gets
  proper effects, not just a still.
- **Still price first.** Free tools first; price every paid job before running it. Check every
  frame for leftover white or dark fringe before showing Dean.

## 6. Scenes

Each of the nine places is drawn fresh as one whole scene that makes sense.

**First, a one-paragraph brief for each place:**
- What the place is.
- How you get in (a door, a path or a stair).
- Where Smudge does his job.
- Where 2 to 4 helpers can stand and what they do there.
- What moves.

| Place | What it should be | Smudge's job | Helper activities (examples) |
|---|---|---|---|
| Archive | Smudge's archive under Aldermere, with a stair up to town | stamping the ledger | carry books, sweep, sit and read |
| Dock | Keep the liked dock; redraw at the new scale | fishing | coil rope, carry crates, sit on the edge |
| Black Forest | The mushroom house clearing (liked), with a path in | digging | gather mushrooms, draw from the well, sit by the door |
| Bondi | One whole beach: cliff path, sand, surf, the flag | digging for treasure in the sand | carry a surfboard, wave, sit under an umbrella |
| Fjord | Ice shelf against the shore, so the boat is pulled up; campfire | ice fishing | warm hands at the fire, chop wood, haul the sled |
| Outback | Liked; redraw whole with a track leading in | digging | carry the barrel, sit in the shade, point at the horizon |
| Speakeasy | The back room with the safe, behind a door off the busy bar. Through the doorway the bar is full of animated drinkers who haven't noticed | lock-picking the safe | polish glasses, keep watch at the door, sit at a table |
| Vault | The Venetian treasure room with a door and the canal window | lock-picking the chest | count coins, try on masks, sweep |
| Closet | The supply closet with its door open onto the office | lock-picking the cabinet | carry boxes, use the water cooler, sit at a desk |

- **Busy places, sneaky crew (Dean, 5 Dec).** Where it makes sense, a scene is a real, busy
  place, and Smudge's crew has slipped in to do their thing.
  - The crowd is Chronoshade locals (human, thin ink or animal). They're animated and going about
    their business, and haven't noticed.
  - Smudge and the helpers stay in their own part of the scene (a back room, a corner, behind the
    counter), so the crowd never covers them.
  - Examples:
    - Speakeasy: drinkers at the bar, a piano player.
    - Closet: office workers at their desks through the open door.
    - Bondi: swimmers and sunbathers.
    - Dock: harbour workers and boats.
    - Vault: guards doing rounds past the window.
  - Quiet places stay quiet: the archive, the Black Forest clearing, the fjord and the outback.
  - The crowd is part of the scene art, with its own small loops (a few frames each), not full
    hero sprites. That keeps it cheap. Price it per scene before running, likely about 10 to 30
    each.
- **Made with** `create_image_pro` at 456x256 (15 generations each, one image per call), shown
  at 3x. Use the old room plus the dock as style references.
- **No phone version of scenes.** Scenes are for the computer only (see section 6b).
- **Movement:** new animation layers for each scene (water, flames, fog, lamps, dust). The old
  layers won't line up with new art, so remake them. Use Pixel Lab's free pixel tools first,
  and price any AI animation before running it.
- **Marked spots:** each scene stores Smudge's spot and the helper spots, so code can place
  whichever heroes are sent.

## 6b. Phone and computer do different jobs (Dean, 5 Dec)

- **Computer: the full game.** Live scenes with Smudge and the crew at work, busy crowds, raids,
  and later the open world. This is where the big things happen.
- **Phone: the companion.** A clean, simple way to keep up when away from the computer:
  - check on missions and collect loot;
  - send Smudge and a chosen team to work, including long missions;
  - play duels;
  - look at and manage cards.
- **On the phone, places show small.** A mission is a card-sized tile: the place's picture with a
  little movement, plus the heroes' cards or faces. No full scenes, and no squeezing raids onto a
  phone.
- **Later:** a "Smudge is back with loot" alert on the phone.
- **The landing page still has to look great on phones.** It keeps a phone layout with a smaller
  stage.
- This also drops the phone version of every scene, saving about 135 to 270 generations.

## 7. Ask Poppy for

- **Pose reference sheets:** action poses and standing poses, for card fronts.
- **Expression sheets:** happy, smug, scared, angry, sleepy, surprised.
- **Size line-ups:** a few heroes standing next to Smudge, to agree the scale.
- Her stat card samples, if there's a newer set than `all_cards.png`.

**Status (5 Dec):** Poppy is making a large set of reference art now, and Dean will send it all
when she's done. Where it should go: `art/ref/poppy-2026-12/`, sorted into `poses/`,
`expressions/`, `scale/` and `cards/`, with a short `README.md` saying what each file is for.
Steps 1 and 2 in section 8 wait for these references. Step 4 (the roster sheet) doesn't need
them and can start any time.

## 8. Order of work and cost

Pixel Lab: 3,040 generations left this month, refilling 2 Jan. The full roster is bigger than
one month's allowance, so it runs over about two months. Price every job before running it.

1. **Size chart and Smudge's world sprite.** Small cost (about 10 to 20). Show Dean.
2. **Three sample heroes in full** (one small, one human, one big):
   - the world sprite (4 directions), idle, walk, special move and 3 activities;
   - a card front illustration with idle animation;
   - the new card front and back layout.

   About 40 to 60 each, so about 150 in total.
   - **Scale and angle test:** put one sample hero next to Smudge on the dock raid stage (side-on)
     and in one sample scene, on a computer screen. Raids and scenes are computer-only (see 6b).

   Show Dean.
3. **Two sample scenes** (speakeasy and fjord, the hardest) with Smudge and two helpers at work.
   About 60 to 80. Show Dean.
4. **The roster re-split sheet** (no cost). Dean picks.
5. **The other seven scenes**, about 200 to 250.
6. **The rest of the heroes** in batches of 10, about 40 to 60 each, so about 1,900 to 2,800
   for the remaining ~47. This runs over this month and next.

Steps 1 to 3 are about 250 generations, and they show whether the whole idea works before the
big spend.

## 9. Hand-off notes for the next session

- **Branch:** `ccr-d1176aa0-3f4s5d`. Nothing on this branch is live. Never push to `main`
  without Dean's OK.
- **Permissions:** `.claude/settings.json` on this branch lets Pixel Lab run without prompts.
  It only works in a session that starts on this branch with this one repo.
- **Mock-up pages:** `mock/a2`, `b2`, `c2`, `g`, `h`, `i` are built by
  `python3 tools/mock/build_mock3.py`, with styles in `css/mock3.css` and code in `js/mock3.js`.
  - Its output folder is set near the top of the file. Check the path before running it in a
    new container.
- **Testing:** `node tools/mock/shoot_pages.js <outDir> '<json list of [name,url,w,h,[steps]]>'`
  serves the repo locally and takes screenshots. Use widths 1440 and 390.
- **Scene animation helper:** `tools/mock/scene_anim.py` stacks a scene's `parts/*.apng` onto a
  base image and writes an mp4. Rewrite it for the new scenes.
- **Preview deploy:** with the Vercel tool `create_deployment`, project `thievns-den`, team
  `thievns-projects`, gitSource github Thievn/OverSummoned-game on this branch. Wait for READY.
  Preview address:
  `https://thievns-den-git-ccr-d1176aa0-3f4s5d-thievns-projects.vercel.app/mock/<page>`.
  Always give Dean all six links in full.
- **Pixel Lab uploads:** `get_upload_url`, then `curl -F file=@x.png <url>`, then pass
  `upload:<id>`. Download results without a prompt by calling
  `https://api.pixellab.ai/mcp/images/<job>/download` with curl.
- **Existing assets worth reusing:**
  - raid hero sprites: `assets/v2/pixel/raid/heroes/<id>/` (side-on, small);
  - 32 animated card backdrops: `assets/v2/pixel/bg/`;
  - Poppy's transparent card frames: `art/frames/relic-vault-alpha/`;
  - the fill-out scene tests (dropped, reference only): `art/scenes-full/`.
- **Writing rules:** plain English for instructions; in-game text in Smudge's voice; never state
  a hero count on the site; closed beta, never "open" or "free".

## 10. Landing page cards: what doesn't match yet (checked 5 Dec)

- **Fronts** (`game-assets/characters/<id>/<id>_cutout.png`): good, on-model pixel art in normal
  proportions. Missing: an idle animation, and action poses that scale with rarity.
- **Backs** (`assets/v2/chibi/<id>.webp`): don't match the plan.
  - They're chibi proportions and still images.
  - Some are off-model: Brokk's back is a **raccoon** (mask, ringed tail), not a badger; Emu's hat
    differs; Raspawtin's looks like a different dog.
  - The raid sprite for Brokk (`assets/v2/pixel/raid/heroes/brokk/`) has the same raccoon problem.
- **Dean OK'd (5 Dec): do the 7 landing heroes now** (steps 2 and 3 below), and the rest of the
  roster later, so the landing page can go ahead. Step 1 is done (commit 20641aba). The gear box on
  the back is still cramped, with labels cut off ("WEAP", "CHAR"). Fix that with the new card
  layout (section 5).
- **Steps for the landing:**
  1. **Quick fix (free):** drop the chibis and show the hero's own front pixel art, smaller, on the
     back, beside the gear and ability. It's a stand-in until the sprites exist.
  2. **Sprites for the 7 landing heroes** (kevin, brokk, kenji, lola, cleocatra, emu, raspawtin):
     full-size at Smudge's scale, with idle and special move (tap). Their front art is the
     reference; they don't need Poppy's sheets. Do 1 or 2 first as a test, then the rest. About 40
     to 60 generations each.
  3. **Front idle animation** on the existing front art, about 2 to 6 generations each.
- **Intro line and headline:** Dean is picking from these options.
  - Recommended intro: "Smudge the otter stamped the wrong page and something tore. Now visitors
    turn up from everywhere and everywhen, and most of them are a little bit off."
  - Headline options: keep "Collect heroes from all the wrong centuries", or "...all the wrong
    places", or "Collect heroes who should not be here".
- Until the new scenes are approved, the "Out on the job" clip shows only the dock (take the
  dropped fill-out scenes out of `data-cycle`).

### 10b. Dean's additions for the landing cards (5 Dec)

- **Backs must animate when clicked, for launch.** Visitors tap the hero on the back of a card and
  see their special move, so they understand what the game offers. Each of the landing heroes
  needs an idle loop and a special move.
- **Add Vesper Nightshade (the goth one) to the landing cards**, in her current bat design (Dean,
  5 Dec: the current 50 aren't touched). Her sprite is made from her existing art.
- **Clean art, every frame, every time:**
  - no white specks, halos, fringes, stray pixels or half-see-through edge pixels;
  - check every frame with a script: alpha must be fully on or fully off, isolated pixels removed,
    and nothing light-coloured left at the outline;
  - then look at it by eye on a dark and a light background before showing Dean.
- **High frame rate:** idles and special moves at 16 to 40 frames, played at 12 to 24 frames per
  second. No choppy 4-frame loops.


## 11. Smudge's pixel stamp (5 Dec 2026)

Dean asked for a better stamp: Smudge and the book as one pixel animation, scribbles in the book, a
real hit, an ink mark, more expression, and the ring filling in time with the hit.

- **Base frame:** made from the cleaned stamp art (`assets/v2/smudge/stamp.webp`, the green-screen
  clean one, not `art2/smudge/stamp.png`, which has dirty edges). Converted on a magenta key so no
  light fringe is baked in (`tools/mock/key_magenta.py`). Scribbles added to the book with Pixel Lab
  edit; only the book was kept from that edit because it also removed his cheeks.
  `art2/pixel/smudge-stamp/base_192.png`.
- **Stamp clip:** Dean picked try C (5 Dec). 17 frames plus an 8-frame lift back up, 25 in all,
  strip at `assets/v2/mock3/smudge_stamp_px.png`. Frame 7 is the hit. The ring fills and an ink mark
  appears on that frame. Quick tapping skips the hold. The hood sliding on the hit stays (Dean: it
  looks natural).
- **Ink marks:** the six sit-rig marks as 15 px pixel art in dark ink,
  `assets/v2/mock3/stamp_marks_px.png`. They build up on the right page and clear after a summon.
- **Idle and summon (5 Dec):** idle B (blows on the stamp and polishes it, smug look) and idle A
  (reads, taps his chin, glances at you), 24 frames each; summon reaction (gasp with wide eyes,
  then laughs and claps), 22 frames. All in one sheet, `assets/v2/mock3/smudge_px.webp` (lossless).
  On his own he mostly stamps and sometimes does an idle bit.
- **Still to make:** rarity reactions and a talking loop, if Dean wants them.
- Spent: 25 generations.

## 12. Landing card animations (5 Dec 2026)

Dean: front shows a pixel idle; the back plays the hero's special move by itself every time the card is
turned over (landing page at least), then idles. Props don't have to stay in hand. The move follows
the hero's skills in Poppy's roster (`docs/ideas/card-abilities-roster.md`).

- Code: `PX` table in `js/mock3.js`. One sheet per hero, `assets/v2/mock3/heroes/<id>_px.webp`
  (192x192 frames, lossless), raw frames in `art2/pixel/heroes/<id>/`.
- **Kevin (done):** idle = slow sleepy sip (16 frames). Move = **Circling Back**: puts the mug aside,
  folds a memo into a paper plane, it loops round like a boomerang and he catches it (24 frames).
  The Fresh Pot shield try came out as a solid orange ball and was dropped. 6 generations.
- The back now shows the figure at the same size as the front. The gear labels on the small landing
  cards fit now (landing-only CSS in `css/mock3.css`, and "Wpn" for the weapon slot in the five-slot
  row). The game's own card (`js/os.js`, `css/os.css`) is unchanged.
- **Speed (Dean, 5 Dec):** normal speeds, never sped up; slow heroes slower. Kevin idle 6 fps
  (16 frames, about 2.7 s), move 10 fps. Default for others: idle 8 fps, move 10 to 12 fps.
- **The other seven (done, 5 Dec):** a 16-frame idle and a 24-frame move each, 2 generations a clip
  (36 generations, with retries for Kenji, Brokk and Raspawtin: Kenji's first slash was a big solid crescent
  that hid him, Brokk kept his spear, Raspawtin only leaned back). Speeds: idle 8 fps (Cleocatra 6, Raspawtin and Vesper 7),
  move 10 fps (Kenji and Emu 12, Cleocatra 9). Preview of all eight: `art2/pixel/heroes/landing_moves.mp4`.
  - Brokk, *Stick, Mostly*: throws the spear away, looks at his empty paws, pulls a stick from behind
    his back, then ties a sharp stone on the tip so it's a spear again (28 frames: an 8-frame
    clip spliced on the end).
  - Kenji, *Single Strike*: crouch, fast draw-slash (a bright streak for two frames), sheathes, rice
    ball back.
  - Lola, *Encore, Monsieur*: full fan twirl, wink, holds up the stolen pocket watch.
  - Cleocatra, *Royal Audience*: staff up, gold sparkles, grand arm sweep.
  - General Emu, *Never Lost a War*: frantic flapping lap, turns round, salutes.
  - Raspawtin, *Seconds, Please*: eats the cake, falls flat, then jolts awake, sits up and scrambles to his
    feet (29 frames: an 8-frame get-up clip spliced on). The cake is back on the plate at the end,
    because the clip ends on his normal pose.
  - Vesper, *Not on the List*: "no" hand, wings out, sound rings. Not on the landing row yet
    (`data/landing-cards.json` has seven heroes); her sheet is ready if she's added.

**No human Vesper, and no two-image cards (Dean, 5 Dec 2026).** Human forms are their own cards,
not a second image on an animal card. Vesper stays the bat; there will be no human Vesper card.
