Written by: Claude (Opus)
Date: 2026-11-28
Status: master plan and handoff. Read this first in any new chat.

# OverSummoned: the plan

This page collects every decision, standing rule and open question from the long Smudge chat that
ended on 28 Nov 2026, and points to the doc that holds the detail. If this page and a linked doc
disagree, the linked doc is newer.

---

## 1. Dean's standing rules

1. **Back up before big site changes.** Before any big change to the live site, push a backup to a
   second GitHub repo so the old version can be restored.
2. **Plain English in instructions.** Tutorials, card text and how-to copy use plain, everyday
   words. Personality is fine elsewhere, not in instructions.
3. **No shortcuts on art.** Never fake art with shapes drawn in code. Use real drawn assets and
   proper tools, and say which paid tool or API would do it properly. Dean will pay.
4. **No hero count anywhere on the site.**
5. **DragonBones is the 2D rig.** Settled. Don't re-price Spine.
6. **Don't touch live site CSS/JS without asking.** The card size fix (6b below) is waiting on his OK.
7. **Say what something is before showing it.** Label everything as either a **finished piece** or
   **raw material**, and point out the flaws yourself. Never say two things match when they don't.
8. **Credits.** Check the price with Scenario's `dry_run` before any big spend. Starting a model
   training can't be undone and needs a clear yes. Ask Dean for a per-task credit limit he's happy with.
9. **If something is blocked, stop and say exactly what to allow.** Never spend credits to get around a
   block. (On 28 Nov a blocked upload cost 72 credits of workaround that a settings change would have avoided.)
10. **Stay consistent with Smudge.** Every image of Smudge must be the same otter. When AI redraws
    his face or body it drifts every time, so start from his real drawings (section 4).

## 2. Game direction (decided)

Detail: `docs/direction-cards.md`, `docs/card-system.md`, `docs/economy-loot.md`.

- **Heroes are still cards. Smudge is the only animated thing.** Cards are props in Smudge's
  animations (he holds them, summons them).
- **One card per character, up to two faces:** animal (default) and human. Human faces are the
  top-rarity "anomalies". Not every card needs a human face. The player picks which face to show,
  and cards that have both are marked.
- **Double Entry**, as written in `card-system.md`.
- **Scarcity:** fixed sets.
- **Trading:** through the Steam Inventory Service. No cash market of our own.
- **Selling:** cosmetics for Smudge.
- **Junk loot** gets a second use: it grinds into ink (`economy-loot.md`).
- **Card size:** must match a standard TCG card, ratio 5/7. Today `css/os.css` line 89 uses `5/7.2` and
  `css/duel.css` lines 39 and 110 use `.72`. **Not shipped. Waiting on Dean's OK.**
- **Foil:** a rainbow edge with a slight shimmer and no sheen when the mouse moves over it. The first demo
  was rejected because it looked nothing like Grok's card. Notes are in `docs/ideas/foil-texture-and-scenario.md`.
- **New summoning circle replaces the star one (Dean, 3 Dec 2026).** The circle painted into the
  landing scene (`assets/v2/scenes/archive.webp`, and anywhere else a star circle appears) breaks the
  no-star rule. Use the new design in `art2/circle/` instead: rune ring, thin inner ring, four
  overlapping petal circles, no star. Steps:
  1. Enhance the reference first: brighter unlit state, the same runes on every sheet, and a painted
     version to match the game's look (the current sheets are rough references, not finished art).
  2. Pixel Lab can use `art2/circle/summoning-circle-states-teal.png` (fill states) and
     `summoning-circle-rarity-colours.png` (one colour per rarity, from `rules.json`).
  3. Repaint only the floor circle in the archive scene. Smudge must stay untouched.
  4. Show Dean before it goes live, and back up `main` first.
- **The world is ChronoShade (decided 3 Dec 2026).** One city where every era landed at once, which
  is what Smudge's botched summoning caused. The name and city come from the dropped Thievn's Den
  heist game, which is now folded into OverSummoned. First reference: `art2/scenes-ref/`
  (pixel art, so it needs repainting in the painted style before real use).
- **Thievn's Den is dropped (3 Dec 2026).** Dean thinks OverSummoned can cover it with a few changes.
  Which heist parts come over is still open (see section 7).

## 3. Lore and Grok (Poppy Rose)

- Lore brief for whoever writes the story: `docs/lore-brief.md`. The wizard Tobias, the 300 years
  and the time travel are in there as proposed, not decided.
- Grok's bot is **Poppy Rose**. Her idea docs live in `docs/ideas/` (byline convention in
  `docs/ideas/README.md`).
- **Grok's card ability ("skill") design:** `docs/ideas/card-abilities.md` (the system, 316 lines)
  and `docs/ideas/card-abilities-roster.md` (all 50 heroes with their abilities, 1,269 lines). This is
  an idea, not a plan. Nothing in `data/rules.json` has changed, and Dean hasn't signed off. Open
  point: ink having a second source (junk) may mean the Inky helper lane needs rebalancing.
- **The 66-page Grok PDF:** it never reached this chat or the repo. No PDF was ever uploaded here.
  If it is different from the two ability docs above, attach it in the new chat and save it to
  `docs/ideas/`.
- Discord: Smudge is the bot. Character sheet `docs/smudge.md`, preset answers `docs/smudge-faq.md`.
  Profile picture: `art2/avatar/smudge_discord_night_eyesclosed.png`. Dean will set a usage cap.

## 4. Smudge's art: what to use and what not to use

**Source of truth: his turnarounds in Scenario.** Use these, don't redraw him.

| What | Scenario asset |
|---|---|
| Dressed turnaround, 8 poses, full size (4960×2712) | `asset_fzJDuMohmwq6GTFXaXnznT4G` |
| Bare turnaround (no cloak), full size | `asset_BiVB2MwQdp8PqxYc5r3niDzY` |
| Dressed front pose, cut square (1024) | `asset_JAQVBo9nTcYwACEW29UbDVMX` |
| Cloak alone, all 8 poses, no otter (also at `art2/smudge2d/cloak_only_sheet.png`) | `asset_o6NPNwFRbATpZXNC7fhJdr3s` |

Cut a sheet into same-scale squares with `rules/cut_turnaround.py <sheet> <out_dir>`.

**Trained model:** `model_Ew2acRuJ8U8zdTuGAs5iGR7H` ("Smudge base (no cloak)", trigger `smudgebase`).
Run it through `model_z-image` with `loras:["model_Ew2acRuJ8U8zdTuGAs5iGR7H"]` and `lorasScale:[1]`. Below
1 it looks soft and 3D; above 1.1 the outline gets heavy. It knows his body but does **not** fix his
face in place (the face varies across the 8 training views). Fix: a second training pass on an expression sheet.

**What happened when AI redrew him (28 Nov):**

- Relaxed-arm pose (redraw of his body with his head protected): **failed.** Shorter body, different outfit.
- Turned heads (redraw of the head only): **failed.** Rounder face, different brows, added whiskers.
- Closed-eye blink (redraw of the eyes only, kept to a thin strip): **worked.** Matches his face.
- Four cosmetics generated as separate otters: **failed.** Each one was a different Smudge.

Rule that follows: only let AI repaint very small areas (eyes, a hat on top of him). For anything
bigger, cut from his real drawings.

## 5. Smudge animation: where it stands

### 2D head turn (the direction Dean picked at the end)

He wants Smudge to look around, left and right, while fishing and so on. That is **2D**: one body,
his real front, three-quarter-left and three-quarter-right heads swapped smoothly, plus breathing
and blinking.

Pieces are saved in `art2/smudge2d/` (all from his real drawings except the blink):

- `body.png` — dressed front pose, 1024 square, untouched
- `head_left.png`, `head_right.png` — his real three-quarter heads from the turnaround, cut to lay
  over `body.png`. In `body.png`'s coordinates the left head's box is (307, 36, 716, 292) and the
  right's is (317, 36, 727, 292).
- `head_blink.png` — closed eyes, box (421, 172, 604, 219)

**Known flaws:** a few faint marks are left where the pack's feather was removed beside the hood,
and the neck join is a little soft. Not built into an animation yet. Next step: load these into
DragonBones as slots on a head bone, with breathing on the body and blinks on a timer, then fix the
two flaws.

His arms are drawn held out in the turnaround. A natural standing pose needs drawn arm pieces, or
the arms cut out with only the gap behind them filled in, not a whole-body redraw.

### Desktop pet and scenes

Plan: `docs/smudge-rig-plan.md`. One front-facing rig, cut at the waist, and a scene for each
activity (dock and water for fishing, a safe with a pop-up for lock-picking, digging), in three
sizes (small: no scene; medium: the near layer; large: the full scene). Still open: which scene look
(option A, B or C).

### 3D (shelved)

Tried on 28 Nov and shelved because it looked bad. What was made:

- Body: Hunyuan 3D 3.6 Multiview, GLB `asset_r8XgfHu2JqrVdNrkvCuGxy8D`. Toon viewer artifact
  `https://claude.ai/artifact/XcLjY5KCMGBhA3uZPiW6eo`.
- Cloak alone in 3D: `asset_ra6b1SDA9WRv9KeMdyy94BgE`. Rigged moves (Meshy auto-rig): idle
  `asset_BCCABF3EaizNfuFHMmiJJqmb`, wave `asset_jCJzmFnFHf6xm5giSLyYYnK3`, walk
  `asset_YLosH6uYJhfun3umbmVqZGfD`. Test artifact `https://claude.ai/artifact/8bN9QHFKr9ELqY2VqzpRh2`.
- Tools: `rules/glbtool.py`, `rules/fit_cloak.py` (fits the cloak and copies the body's bone
  weights onto it), `rules/mask_body.py` (hides fur that shows through the cloak).
- Why it failed: AI-built 3D smears his drawn art and can't keep clean lines; the cloak is a solid
  lump; the skeleton is generic. If 3D comes back, hire a stylized 3D character artist to build him
  in Blender from the turnaround.

### Cosmetics

Rule: generate the garment, cut **only the garment**, and lay it on the one standard base
(`art2/train/smudge-base/01_front.png`). Never ship a whole new otter wearing it.

## 6. Scenario and setup

- Team `team_NS4koAZ38jd7DenfZkU1nrk7`, project `proj_oodboJovrTNBNdbv4797yrFJ`, Pro plan
  (5,000 credits a month, renews 28 Dec).
- Network allow-list now has the Scenario CDN and the upload host, so files go both ways without
  Dean moving them.
- Prices seen: GPT Image 2.5 edit about 12 credits each (18 at 3840 wide); Hunyuan 3D multiview 160;
  Meshy rig + one move 32; Smudge LoRA image about 3.
- Spent on 28 Nov: about 350 credits on the 3D tests, about 140 on the 2D head-turn tries.

## 7. Open questions for Dean

1. OK to ship the 5/7 card size fix?
2. Which scene look for the desktop pet (A, B or C)?
3. Per-task credit limit for spending without asking?
4. Second training pass on an expression sheet to fix his face in place?
5. Poppy's ability design: adopt, change or park? (And the Inky rebalance.)
6. The 66-page Grok PDF: attach it so it can be filed.
7. Thievn's Den folded in: which parts come over (stealth jobs as a Smudge task, raiding dens,
   the gold-on-charcoal UI screens saved as cosmetics, the Cinzel font already on branch
   `cinzel-headings`)?
9. Merge the `art-refs-circle-and-city` branch (art references and plan notes only, nothing visible on
   the site) so every chat sees them on `main`?
8. ChronoShade pictures: repaint in the painted style, or allow pixel art for world scenes?

## 3 Dec 2026: OverSummoned goes pixel

Dean is staying with OverSummoned and moving the whole game to pixel art. Smudge stays the face
(big, detailed, never playable), the heroes become small sprites from their cards, raids become
side-scrolling scenes, the Cinzel font comes over from Thievn's Den, and the story is rewritten
around Chronoshade. First test of a pixel Smudge is in `art2/pixel/smudge/`. Full plan and open
questions: `docs/PLAN-PIXEL.md`. Thievn's Den is parked.

## 4 Dec 2026: everything new put live for Dean to look at

Dean asked to see everything live, with a backup first. Backup of the old `main`:
`backup-before-everything-2026-12-04` in Thievn/oversummoned. He may go back to it.

- Merged into `main`: `game-assets-kit` (Poppy's 50-card pixel kit), `pixel-scenes`, `art-refs-circle-and-city`
  and `cinzel-headings` (Cinzel is now the heading font site-wide).
- `/new` shows or links everything new. `/lore` is the new story (draft 3, without the appendices, because
  Appendix A is secrets). Both are noindex and not linked from public pages. Rebuild them with
  `python3 tools/build_preview_pages.py` after `docs/lore.md` or the kit changes.
- `/raid-test` now has idle, hurt and death clips for all 50 heroes.
- Not done: the game (`/play`) still uses the painted cards and scenes. Wiring pixel art in needs its own plan.
- Lore draft 3 is still waiting on Dean's approval.

## 4 Dec 2026 (later): dark pixel landing page, story book, darker theme (on the branch, not live)

Built on branch `ccr-d1176aa0-3f4s5d`, build `1204b` (0.5.17). Waiting for Dean's OK before `main`.

- **Landing page** (`index.html`, `css/land2.css`, `js/land.js`): night scene from Pixel Lab with embers,
  flickering lights and the tear pulsing, gold Cinzel logo plaque, the earlier pixel Smudge test on the
  rooftop, email sign-up unchanged (`js/wish.js`), five tiles, flipping pixel card row (Poppy's cards),
  four steps, nine looping pixel places, raid clip, questions, closing sign-up. Art in `assets/v2/land/`.
  The old DragonBones desk demo is off this page only; its files stay.
- **Story book** (`story.html`, `css/book.css`, `js/book.js`): Part One of `docs/lore.md`, paged, with a
  page-turn, a curled corner, swipe and arrow keys. Rebuild with `python3 tools/build_story.py` after
  editing the lore. The lore text is still draft 3 and not approved. Appendices never go in.
- **Theme:** darker colour tokens in `css/os.css`, gold brand and kickers, dark gold-edged toast.
  `/play` is recoloured only, not redesigned.
- **Raid test:** the quay stones now run to the bottom of the stage, so nothing shows under it when the
  boss sinks.

Open threads: Dean's OK to go live (backup first as `backup-pre-dark-pixel-2026-12-04`); the master pixel
plan is written (`docs/PLAN-PIXEL-MASTER.md` and `.pdf`) and waits for Dean to read it; top-quality pixel Smudge; the logo is
font lettering, close to the reference but not the same; no news section (no news system); lore approval.

Later the same day: fixes after my own review. Smudge on the landing page is now candidate C from
`art2/pixel/smudge/v2/` (converted from his real front drawing; a still with a slow breathing move, since
no clips exist yet). The sign-up form was tested end to end with a stand-in for the waitlist function
(no real email sent). The boss sinking behind the quay was checked on a screenshot. Bell heading now
reads "Alerts and notes". Not fixable: the night scene is already at Pixel Lab's largest size (688 by
384); the logo stays font lettering until a drawn one is made.

### 4 Dec, later: pixel Smudge C approved

- Dean approved candidate C ("C is beautiful"). C is the pixel Smudge to build on.
- Made from C (raw material, in `art2/pixel/smudge/v2/`): arms-down standing pose, 8-frame idle with a blink,
  a rod-holding pose. The idle is on the landing page rooftop on the branch.
- The first fishing test and its rod pose are scrapped (Dean: the rod goes through his shoulder).
  Next try: separate short clips for cast, wait and reel, from a side view, with C's head pixels pasted back per frame.
- Pixel Lab spend for all Smudge work so far: 69 generations (side still added).
- Still waiting on Dean: go live, lore draft 3, card size fix, Godot answer.

### 4 Dec: live, and Dean's logo

- Dean said go live. Backup of the old `main`: `backup-pre-dark-pixel-2026-12-04` in Thievn/oversummoned.
- Dean sent the real logo (drawn gold lettering on a dark plaque). Source kept at
  `art2/logo_oversummoned_dean_2026-12-04.png`; the site uses `assets/v2/land/logo.webp` and `logo_sm.webp`.
  It replaces the Cinzel lettering on the landing page and in the top bar of every page (rule at the end of `css/os.css`).
  Not yet replaced: the share picture `assets/og-share.jpg`, favicons, and the desktop pet.
- Build 1204c, version 0.5.18.

### 4 Dec, evening: landing page redo, round 2

- The 1204c landing page is off the live site (rolled back to 1204a). All that work stays on the branch.
- Dean picked mock-up A (`/mock/a`) as the base. Round 2 is three pixel mock-ups (`/mock/d`, `/mock/e`, `/mock/f`):
  pixel Smudge stamping at the new summoning circle, relic-vault frames behind him with an embossed Smudge
  silhouette (no heroes), a pixel filigree frame round the sign-up, darker leather-and-brass colours.
- Card frames: Poppy's Set 4 relic-vault frames (`art/frames/relic-vault/`) are the ones. The older bright gold
  pixel frames on the `card-frames` branch are not used.
- Summoning circle: Poppy's Holopix circle (`art2/circle/`) is right. Teal by default; fades to the rarity colour
  of the card that comes out.

Later, after the landing page (Dean, 4 Dec):
- Pixel Smudge in the game, same as the landing page.
- Every work place redone in pixel, high quality, lots of movement (water, plants, lights, sand, wind), sized
  for computer and phone.
- Chibi heroes on each place, each with their own idle actions.
- Signature details per hero, especially when knocked out (Kevin Latham the sloth drops his cup and it breaks),
  and a signature power-up per hero.
- Dock boss: more visual effects; it should read as a boat that turned into a monster.
- Copy pass: more voice and better jokes, especially for fights. Plain English only for instructions.
- Poppy's Holopix housing and movement references, to turn into pixel art with Pixel Lab.

### 5 Dec: landing page, round 3 (Dean's notes of 4 Dec; newer than "Landing page v2" in PLAN-LANDING.md)

Mock-ups only until Dean picks one. Backup of `main` first: `backup-pre-landing-v3-2026-12-05` in Thievn/oversummoned.

- Redo mock-ups A, B, C with the changes, each with a phone version; plus three new, different ones.
- Smudge in the summoning circle is the main thing. Behind him: the approved blank base rarity cards
  (`assets/cards/base/`), bigger and higher.
- Circle: big intricate pixel design (Pixel Lab, price first), glowing blue before any tap; the outer ring fills
  slowly like the original ring (not a clock wipe); brighter toward the middle as it fills; on a summon a burst
  with many fine particles. The summoned card comes from a small sample set.
- Cards: pixel art from Poppy's kit. Front = normal-size pixel character on its era background in the relic-vault
  frame, feet planted. Back = same background, animated chibi and stats, laid out like a trading card. Click to
  flip. Old silver-frame cards are reference only. Silhouettes for the heroes not shown.
- Card stats come from `game-assets/characters/<hero>/character.json` (Dean, 5 Dec). Never change
  `data/rules.json` for this; it is live game balance.
- Clips along the bottom (Dean chose): raid fights, the little rooms, Smudge fishing. Keep the boat boss for now
  (to-do: a better, more animated one).
- Words: "a new game is coming", the playable part is a demo / "try it". No Steam. Never "free to play".
  Remove "Free" lines (Dean, 5 Dec). Closed beta, wishlist / beta invite stays, players still make an account.
  Plain line inviting people to help test and build the game.
- Discord button (https://discord.gg/xbA7hshK2D): real Pixel Lab asset, price first; show one with the logo
  pixelated and one with the official logo unchanged.
- Parked, not part of this: the open world, the Godot build, Steam.

#### 5 Dec: round 3 built (mock-ups only, not live)
- Pages: `/mock/a2`, `/mock/b2`, `/mock/c2` (A, B, C redone) and three new ones: `/mock/g` (card table),
  `/mock/h` (story scroll), `/mock/i` (try-it cabinet). Code in `js/mock3.js` and `css/mock3.css`; art in
  `assets/v2/mock3/`; sheets in `docs/mockups-2026-12-05/round3/`.
- Circle: new Pixel Lab circle (256x144), glowing blue from the start. Each stamp lights more of the outer
  rune ring, going round it like the old ring; the middle glows brighter as it fills. Summon burst is a
  24-frame Pixel Lab clip. Behind Smudge: Grok's blank base rarity cards (epic, legendary, unhinged).
- Cards: the game's own relic-vault card (`OS.card`): stats and crit on the front, chibi and gear on the
  back (Dean, 5 Dec). Numbers are Poppy's `character.json`; where she left Speed or Luck out, the live
  game's value fills in (open question for Dean). Sample set: kevin, brokk, kenji, lola, cleocatra, emu,
  raspawtin. Silhouettes for a few more.
- Discord button: Pixel Lab button art; version 1 has Pixel Lab's pixel logo, version 2 the official logo.
- Pixel Lab spend this round: 33 generations (circle 10, two buttons 20, logo 1, burst 2).
- Open: the raid clips still show test captions burned in; the fishing GIF is 2.5 MB.

## 5 Dec 2026: landing mock-ups, round 4 (on the branch, not live)

Fixes from Dean's round-3 notes. Everything here is raw material on the preview, not live.

- **Cards:** now use Poppy's transparent relic-vault frames (`art/frames/relic-vault-alpha/`), so
  there's no black box around them. The flip is faster and smoother, cards lean toward the mouse,
  and each row sits in a slight fan.
- **Smudge:** the shimmer came from drawing him at low resolution with no smoothing. He's now drawn
  at double size with smoothing, so he moves smoothly but looks a little softer. He is still the
  earlier stamping rig. A stamp mark on the book is a wish for later.
- **Discord:** official logo only. The button was lopsided, so the left half is now mirrored onto
  the right.
- **Fishing clip:** remade in Pixel Lab in a full harbour scene, with his mouth closed. Flaws: a few
  fast frames smear while he casts, and a second float sometimes shows near his hand.
- **Chat bubbles:** kept, but they now move out of the way of the card that pops out. On phones
  there's no bubble during a summon.
- **"The little rooms" is gone.** That clip is now "Out on the job": the dock scene filled out by
  Pixel Lab into a full harbour (no cut-out edge), with its water, mist, dragonflies and olive tree
  moving. Flaw: the olive tree's outline is slightly smudged where the old edge was cleaned.
- **Next, if Dean wants it:** fill out the other places the same way (archive, black forest, Bondi,
  closet, fjord, outback, speakeasy, vault). About 15 Pixel Lab generations each, so roughly 120 for
  all eight.
- **Open question:** card stats come from character.json, with speed and luck filled in from
  rules.json where missing. Is that the right mix?
- Pixel Lab spend this round: 17 generations (fishing 2, dock 15).
- Screenshots: `docs/mockups-2026-12-05/round4/`.

## 5 Dec 2026 (later): full scenes done; cards and lore waiting on Dean

- **All nine places are now full scenes** (Pixel Lab fill-out, 15 generations each, 150 in all
  including two redos), with their existing animation layers on top. Saved in `art/scenes-full/`,
  clips in `assets/v2/mock3/scenes/`. The "Out on the job" clip cycles through them.
  Flaws: the speakeasy has human patrons in one corner and a small smudge on the floor; the
  archive and Black Forest still sit on a visible raised edge.
- **Next: `docs/PLAN-SCENES-CARDS.md`** is the plan for redoing scenes, characters and cards. Waiting for Dean's OK.
- **Dean's decisions (5 Dec, later):** all scenes redone from scratch; Smudge does the job and
  helpers do other things nearby; everyone to scale with Smudge; no chibis (one full-scale pixel
  sprite per hero); both card sides are pixel; animated card fronts; humans don't have to be
  rare; the roster can be re-split. Details are in `docs/PLAN-SCENES-CARDS.md` sections 1 and 2.
- **Permissions:** `.claude/settings.json` allows Pixel Lab without a prompt. It's on the work
  branch only. A new session reads it only if it starts on that branch and has one repo.

### 5 Dec: standing art rule (Dean)

Use every Pixel Lab tool that helps, not just the first generator: clean-up tools for really
clean edges, the animation tools for really smooth motion, and `vfx_workbench` for flashy
effects. First results are raw material. Details: `docs/PLAN-SCENES-CARDS.md` section 5d.

## 5 Dec 2026: landing page A3 is live

- Dean said go live. `main` is now commit 83051488 (one squashed commit, tagged `[skip discord]`),
  deployed to production by hand. Backup of the old `main`: `backup-pre-landing-a3-2026-12-05`.
- `.claude/settings.json` stays on the branch only.
- Next: the game and the other pages get the same look, mixing pixel and painted art. The plan is
  `docs/PLAN-GAME-RESTYLE.md` and waits for Dean's OK and answers.

## 5 Dec 2026 (later): landing fixes live, game restyle on the preview

- Live (commit d45c75dd, deployed by hand): no blue highlight when clicking Smudge fast (every page), and the
  landing page's hidden search data no longer says "free" (`tools/fix_index_ld.py`). Backup of `main` before
  this: `backup-pre-landing-fixes-2026-12-05` in Thievn/oversummoned.
- The game and site pages restyled in the landing look are on the branch and the preview link, not live.
  Details and flaws: `docs/PLAN-GAME-RESTYLE.md`. Waiting for Dean's OK to go live.

## 6 Dec 2026: full audit, and the plan to a demo and then Godot

- Dean asked for a full audit and said the web game will stop at a demo so the real game can be built
  in Godot. The audit and plan are in `docs/AUDIT-2026-12-06.md`. Nothing in it has been changed or
  built; it ends with eight questions for Dean.
- Biggest findings: the desktop pet doesn't sync ink or gold with the account; two sets of hero stats
  are live (the game's and Poppy's); public pages still say "free" and state a hero count; internal
  plan files are probably served on the live site; Sable is `raccoonthief` in the pixel kit.
- This file's sections 2 and 7, `CLAUDE.md` and `docs/lore.md` are out of date against Dean's 3 to
  5 Dec decisions. They get updated once he answers the audit's questions.

## 6 Dec 2026 (later): Dean's answers, and the first demo fixes on the branch

Dean's answers to the audit's eight questions (these are now standing decisions):

1. **Stats:** the demo keeps the game's own basic stats. Poppy's detailed stats (sets, grades) go on the
   roadmap for the full game. Card fronts must look as good as the landing cards.
2. **Card shape:** the TCG card exactly as the landing page shows it now (5:7, 201 x 282 px).
3. **Humans and animals:** Dolly stays a full deer, never a human with deer ears. Humans and animals are
   separate cards, never dual portraits. Many of these ideas came from the Thievn's Den plan, now folded
   into OverSummoned. Dolly's pixel sprite must be redone as a full deer: needs a Pixel Lab price and his OK.
4. **Desktop pet:** in the demo or in the Godot game, for sure.
5. **Trading:** gear and loot only. Heroes are never traded or sold.
6. **Story page:** "coming soon" until Dean approves the new lore (draft: `lore.html`).
7. **Demo scope:** the city (friends, guilds, mail), the market, the shop, duels and the map come with the
   full game. The site must say clearly that this is a demo.
8. **Go:** start the bug fixes on the branch, do what can be done for the web now, then the Godot plan.

Done on branch `ccr-c6df6866-sxg336` (PR #16, not live):
- Game card fronts now use the landing card look (`css/cardfront.css`), with the move and the card's cost.
- Hero pages show the pixel form front-facing, auto-playing its move (`js/hpx.js`, `css/heropx.css`).
- Landing raid clip re-recorded: the volley now flies from the boat and lands on the heroes. New ram clip.
- Demo labels: a "Demo" tag in the game's top bar; City, Market and Shop show a "comes with the full game"
  sign to players (the owner still sees the real screens); landing and roadmap split into demo and full game.
- Story page is "coming soon" and out of the sitemap. Update bar loop fixed (one build number, 1206a).
- Text: "free", Steam promises and objects that talk removed; `llms.txt` rewritten; Sable renamed in the kit.
- `.vercelignore` now keeps CLAUDE.md, plan files, `tools/`, `backup/`, `art/` and `desktop-pet2/` off the site.

Still open: Dolly's full-deer pixel redo (price first); Brokk's pixel sprite reads as a raccoon; nine
heroes have no front idle (Cleocatra, Dolly, Gladius, Quack, Selene, B33-P, Tut, Eagleton, Zorp); a new
`og-share.jpg`; the pet's ink and gold sync; the Godot plan (`docs/PLAN-GODOT.md`).

## 6 Dec 2026 (evening): first Godot test

Dean asked to see our pixel art in Godot with proper lighting: Smudge fishing on a pier, and Smudge just
standing. Both are in `godot-test/` (open in Godot 4.3+, F5), with recordings in `godot-test/video/`.
Dean's notes while it was built: fishing is really a farming activity, so the catch can be any loot
(fish, a crate that pops open, coins...); Smudge can be 3/4 instead of side-on; he liked the
expressions of Grok's fishing set and wanted those on the real Smudge.
- Fishing Smudge made in Pixel Lab from his real side view (head pixels kept): idle, yawn, bite,
  reel, cheer, cast. Plus a lantern. 45 generations, subscription only.
- Flaws (full list in `godot-test/README.md`): two pixel sizes (scenes are half Smudge's resolution),
  still side-on, loot icons are shrunk paintings, normal maps are worked out by a script.
- Kept off the live site (`.vercelignore`).

## 6 Dec 2026 (night): Godot test, second version

Dean said the first test looked flat or stretched and asked for a redo, built without asking him
anything (he was away from his PC). Done in the cloud and pushed to the branch; his PC only needs a
`git pull` into `C:\Godot` and Godot opened on `godot-test/`.
- One pixel size everywhere (scenes at 448 x 252, camera zoom 3x). That was the main cause of "flat".
- New 3/4 fishing Smudge from Smudge C, with the Grok-style faces (yawn, gasp, gritted teeth, grin),
  a cast back over the shoulder and a long heave. Pixel Lab normal maps for Smudge, loot and scenes.
  Real pixel loot, including a chest that opens with coins and a Rift Crate.
- 52 generations (97 for the whole test), subscription only.
- Flaws in `godot-test/README.md`: bite cut short (fox ears after frame 6), rod not quite in his paw in
  the cheer, small jumps between animations, his face still a bit dark.
- Open: whether this look is the one for the Godot full game; if yes, the next step is the same
  method on one more activity (lock-picking or digging).

## 8 Dec 2026: hero pages, front-facing pixel forms doing their move (planned, waiting for Dean's OK)

Dean asked for every hero page's pixel sprite (bottom-right corner of the painting) to face front and do
the hero's special move. Live site: all 50 corner sprites are side-on. Branch: a "Pixel form" side panel
with front idles for 41 heroes (9 have only a front still) plus the move's effect and name.
Plan: Pixel Lab animates each hero's own front frame doing their duel move (ends back on the frame),
plus front idles for the 9 missing ones (Cleocatra, Dolly, Gladius, Quack, Selene, Beep, Tut, Eagleton,
Zorp). About 60-90 generations, up to 30 more for re-dos. Every one checked; contact sheet to Dean before
it goes on the site. Shown in the corner at 2x (128 px), idle looping, move every few seconds and on click.
Open: replace the side panel or keep both; corner size.
The Godot test is on hold until Dean asks again.

**Update, same day.** Dean chose the side panel (branch only). He asked for cleaner, tighter edges with no
white specks, and colours that match the paintings, 10 heroes first with screenshots.
- The white specks came from the old animated chibi idles (loose white pixels the AI added), not the stills.
- New method: each sprite is converted from the hero's own painting (Pixel Lab image_to_pixelart, faithful,
  128 px), so the colours come from the painting. `tools/pixel_cut.py` cuts it out of the grey background
  using the painting's own outline, keeps only the solid body and strips single-pixel specks.
- Each hero gets a 4-frame breathing idle and an 8-frame move that ends on the still (animate_image, 160 px
  canvas). `tools/pixel_frames.py` cleans every frame: hard edges only, colours snapped to the still's palette,
  colours the hero doesn't have dropped (the AI's white swoosh trails), floating bits dropped, idles kept
  inside the still's outline. Files: `game-assets/characters/<id>/front/`. Shown at exactly 2x.
- Panel: idle loops; when the move plays the hero acts it out and the old effect plays behind them.
- Done: kevin, napoleon, gorm, blackbear, bella, madjack, roxy, cleocatra, gladius, zorp. 89 generations
  (incl. a 96 px trial and 2 re-dos: Gladius's arms ballooned, Roxy had white burst lines).
- Flaws: the old effect sheets are still the old art (Gorm's light pillar is bright white); Kevin keeps a
  steam curl over his head mid-sip; Roxy's strum is small; the paintings are three-quarter view, so the
  sprites are too (front-ish, not dead front). Remaining 40 heroes about 7 generations each once approved.

**Update, same day (all heroes, live).** Dean OK'd the 10 and asked for the rest, a Smudge page, then live.
- All the other heroes done the same way. About 330 generations this round (one conversion each, a move each,
  an idle each, plus re-dos for marco, astrid, stella, rex, dusty, hootsworth and sterling).
- The AI still adds sparks and smoke to some frames. `art2/pixel/heroes-front/skips.json` lists frames to
  leave out, by file number (`"<id>": [..]` for the move; `"<id>_idle": [..]` swaps an idle frame for the
  first one so the loop keeps its timing). Re-run `tools/pixel_frames.py` after editing it.
- Raw material for every hero (converted image, still, raw idle and move frames) is in
  `art2/pixel/heroes-front/<id>/`.
- **Smudge has his own page**, `/heroes/smudge`, in the same style and first on the heroes hub. His pixel
  form comes only from his real drawing (the stamp sheet converted earlier), no new AI redraw. No idle loop
  (a still), and his move is "Just One More Stamp" in the teal circle on the Archive backdrop.
- Flaws: skipped frames make a few moves a bit choppier (pam, flap, ajolote, sterling); small effects the
  AI attached to a hero stay (morwenna's hat glint, beep's flaming tray, quack's staff sparks are from the
  painting); Smudge's face drifts slightly between stamp frames; Bjorn holds a rod rather than a fish;
  Dolly is still the deer lady (full-deer redo is a separate to-do); old effect sheets unchanged.

## 8 Dec 2026 (later): flaw fixes, Dolly's card back, and the front/back question (branch, not live)

Dean asked to fix the flaws, make Dolly match her hero, and asked whether cards should be painting on the
front and pixel on the back.
- **Dolly:** her painting and new pixel form already matched. The off-model piece was the game's card back,
  which still used the old chibi (a girl with deer ears). Card backs now use each hero's new pixel form
  (`tools/build_pages.py` sprite_record → `data/sprites.json`), so every back is on-model (Dolly, Brokk's
  raccoon look, Emu's hat, Raspawtin). Her raid sprites are still the old girl, but raids only run on
  `raid-test.html`; redo them with the full game's raid work.
- **Moves redone:** Kevin, Morwenna, Beep, Pam, Flap, Ajolote, Sterling, Bjorn (32 gens). Pam and Morwenna
  are now clean with no frames cut. Beep's move is "Slightly On Fire", so his flaming tray fits, but the
  big flames are cut (5-frame move).
- **Bjorn's fish:** `tools/pixel_cut.py` kept only the biggest piece, which dropped the fish on its line.
  It now keeps any piece over 3% of the body. Bjorn re-cut, new idle and move (6 gens). Per-hero settings
  in `skips.json`: `"<id>_keep"` (smallest piece kept) and `"thin"` (keeps diagonal 1 px lines).
- **Effects:** Gorm, Cleocatra and Tut's near-white light pillars recoloured to each hero's page colour
  (originals in `art2/pixel/heroes-front/vfx-original/`).
- **Smudge:** a blink idle. Only his eyes were repainted (Pixel Lab inpaint, 6 gens, 147 pixels); the rest
  is his real drawing. The stamp frames' face changes are left: his head bows and tilts there, so pasting
  his still face back would look wrong.
- Build number now 1208b so browsers fetch the new card data.

## 8 Dec 2026 (evening): painted fronts, moves play when a card is turned, 16-frame moves (branch, not live)

**Decided by Dean:** the painting stays on the front of every card. The pixel form is on the back, and
turning the card over plays the hero's move once, then they go back to breathing. He doesn't mind how
many frames a move has, as long as it looks solid and smooth. Side-view sprites for raids come later;
fronts first.

**Done on the branch (PR #17):**
- Every move except Smudge's was remade at 16 frames (12 fps, about 1.4 s) in Pixel Lab, using the same
  prompts as before plus "smooth, continuous motion".
- When the AI added an effect (a flash, spark or splash), I cut those frames or made the move again.
  The cuts are in `art2/pixel/heroes-front/skips.json`. Redone: Bella, Flap, Florida and Mona.
- **Kept on their old 8-frame move:** Ajolote (both tries flashed white and the second had huge
  arms), Pam (orange splash again), Sterling (smoke from the glass) and Dusty (the pan glows). Smudge
  keeps his 12-frame cast.
- The raw frames for every hero are in `art2/pixel/heroes-front/<id>/mv/`.
- About 370 Pixel Lab generations used. 1,591 left until 2 Jan.

**Fixed the same evening:** Ajolote, Pam, Sterling, Dusty and Zorp were made again with new wording, so
every hero except Smudge now has a 16-frame move. Pam's and Sterling's wisps (a flame off the cup, smoke
off the glass) are wiped out above the cup and glass: Pam's frames are edited in her `mv/` folder (the
untouched AI frames are in `mv_raw/`), and Sterling's uses the new `<id>_erase` box in `skips.json`. Bella,
Flap and Tut had their cut frames replaced with new in-between frames (Pixel Lab, 2 generations each), so
they no longer jump.

**Flaws still there:** Beep, Gaius, Gladius and Sable still have 2 or 3 frames cut. Their in-between
tries added flames, a pale shield, a white puff and a glint. Zorp now lifts his hat with his mind (it
floats above his head) instead of losing his cane. I kept that because it suits an alien.

**Still open:** push live when Dean says so. Side-view raid sprites, and Dolly's raid sprites, come later.

## 8 Dec 2026 (night): Dean's direction for moves, and the plan for signature moves (waiting for Dean's OK)

**Dean said (record for all future card making):**
- The front of the card is just a pose: a standing pose, an action pose, whatever suits the hero. New
  cards can use action poses. An action-pose front could also be something players unlock later.
- The move does **not** have to copy the front pose. The current moves look like the painting turned into
  a GIF (Kevin sipping, Rasputin eating cake), which is lame for a fighter. Moves should be creative,
  real attacks with visual effects, and more over the top the rarer the card is.
- The card game (heroes fighting each other) comes later, but the moves should be built with fighting in
  mind.

**Answer to "why is there cake?":** Rasputin's bio is about the poisoned cakes he ate and asked for
seconds of. So cake as his weapon fits his lore, as long as he does something with it, not just eat it.

**The plan (nothing made yet):**
1. **Write a move for each hero first, on paper.** Name, what the body does, what the effect is. Base it
   on the signature ability already in each `character.json` and on the bio. Example: Kevin throws his
   coffee in a scalding arc ("circling back" loops it round like a boomerang). Rasputin eats a poisoned
   cake, glows green, shrugs it off and hurls the next one. Dean picks or changes them before any art.
2. **Scale with rarity.** Common: one clear action and a small effect, about 1 second. Rare/epic: a
   bigger effect. Absurd/unhinged: over the top, the effect fills the card window.
3. **Body and effect are made separately.** The hero's attack motion comes from Pixel Lab (front view,
   16 frames), with the effects left out. The effect (coffee splash, flames, green poison glow) is its own
   sprite sheet, laid on top. The cleaner keeps stripping effects out of the body, which is how the
   current moves lost their sparks. Separate effects also get reused for raids and duels. Effects are made
   with Pixel Lab's effects tool (free to use) or its animation tool, never drawn with code.
4. **Pilot 3 heroes of different rarity first** (for example Kevin common, Beep epic, Rasputin
   unhinged) and show Dean before doing the rest.
5. **Where it plays:** card back when turned over and on the hero page. The current breathing idle stays.
   Raids and duels use the same moves later (side view comes later, as decided).

**Cost estimate:** about 7 to 14 generations a hero for the body (one or two tries), effects mostly free.
Around 400 to 700 for everyone. That is inside the current Pixel Lab balance (resets 2 Jan).

**Move list draft:** `docs/MOVES.md` (8 Dec, waiting for Dean to pick). The 16-frame moves are not live yet: still waiting for Dean to say whether they go live now or after the signature moves.

**Dean decided (8 Dec, later):** two animations per hero. The **personality animation** plays on the card
back when it is turned over and can match the front pose (the 16-frame moves count as these). The
**fighting move** is a real attack with effects, played by a small button on the card back, and later in
raids and duels. Both lists are in `docs/MOVES.md`. Next: Dean picks fighting moves, then a pilot of
three (Kevin, Beep, Raspawtin), then the button.

**Dean decided (8 Dec, night), for when the fighting moves exist:** every hero page shows both animations
(side by side or facing each other, whatever looks best on the page), with two small buttons with proper
icons: one for the personality animation and one for the fighting move. The personality animation is the
default. The card back gets the same two buttons. The 16-frame personality animations went live on 8 Dec.

## 9 Dec 2026: site fixes, and the first three fighting moves (branch, not live)

**Site fixes (Dean asked):**
- Card fronts: the bottom box ended below the frame's panel, so the ability line ran over the frame's bottom
  edge and corner ornaments. It now sits inside the panel, on the landing cards and the game cards. The
  stats themselves are unchanged. Dean wants to talk about simpler stats later (open question: fewer stats,
  and whether Luck/crit should show on the card).
- Sign in was hidden on phones (under 760px). It now shows in the top bar on every page, and there is a
  "Already invited? Sign in here" link under both beta forms. Login itself works (Google sign-ins on 4 and 6 Dec).
- Login page restyled: the landing page's library behind it, the pixel Smudge on his summoning circle, his
  line in a speech bubble, the form in the landing page's gold double frame.
- The game's loading screen (what shows when the app opens) was the old painted Smudge cut off square on the
  old navy. It is now the pixel Smudge stamping on his circle over the library, in the site's browns.
- App icons rebuilt from the pixel Smudge (`tools/make_icons.py`). Splash colours in `site.webmanifest`
  changed from navy to warm brown. Phones keep the old icon until the app is reinstalled or the browser
  refreshes it (Android does this on its own after a while).

**Fighting moves, pilot (Kevin, Beep, Raspawtin).** Raw material for Dean to judge, in `art2/pixel/fight/`.
- How they are made: the body attack is a Pixel Lab animation of the hero's front still (16 frames, plus a
  6-frame return to standing where needed), cleaned of the AI's own sparks. The effect is made separately in
  Pixel Lab's effects tool (free) around the hero, exported as behind/front layers, and the two are put
  together by `art2/pixel/fight/compose.py`. The effects are saved in Dean's Pixel Lab "My effects".
- Kevin: lunges and blasts a jet of scalding coffee out of his mug; it splashes with steam.
- Beep: braces and his teapot fires a flamethrower, with a recoil shake; smoke after.
- Raspawtin: rises in green poison flames with skulls round him, then hurls a poisoned cake that bursts
  into green poison fire.
- Flaws: Beep's body barely moves (the effect carries it). Kevin's coffee doesn't loop back like the
  "Circling Back" name. Raspawtin's throw has a stray green dot under the trail. The move plays wider than
  the card window, so the card button will need a wider stage (or a smaller hero) to show it.
- Cost: about 40 Pixel Lab generations (tries and returns). 1,496 left until 2 Jan.
- Next, if Dean likes them: the fight button on the card back and the hero pages, then the rest of the roster.

## 9 Dec 2026 (later): fighting moves cleaned up, and where they play (branch, not live)

**Decided by Dean (9 Dec):**
- Fighting moves are **not on the cards**. No fight button on the card back. They show on the hero page and in
  fights, so they're a surprise. Cards keep the personality animation. Hero pages still get both, with the two
  icon buttons (personality plays by default).
- Every move must work facing either way. Made facing right; the game mirrors it (`faces: "right"` in each
  move's json). If a map comes later, these are the references for 8-direction versions.
- Kevin keeps the name "Circling Back" now that the mug really comes back.

**The three pilot moves, second pass** (raw material, `art2/pixel/fight/`):
- **Kevin:** winds up and throws his mug. It spins out trailing coffee, splashes on the enemy, loops back
  and he catches it, then settles with it. The mug is cut from his own frame, so it's the same mug.
- **Beep:** new body animation. The old one had the AI's garbled black teapot and a half-black head. Now he
  braces wide while the tray catches fire, the flamethrower fires from the teapot with a recoil shake, the
  fire dies and he settles back to standing.
- **Raspawtin:** the stray green dot is gone (it was the trail's "head" piece, which didn't follow the cake).
- Third pass (Dean: "if there's a flaw, just fix it", whatever it costs): Kevin's splash is now coffee
  droplets instead of clods, the mug no longer vanishes for a frame at the far end, the white steam specks
  and the white coffee in his mug are gone, and a new 6-frame return makes his step back to standing smooth.
  Raspawtin's dark plate streak is gone (an empty paw after the throw) and so is a white speck on his robe.
- Cost: 13 generations (Beep's body 7, his return 3, Kevin's return 3). The effects tool is free.
- **Standing rule from Dean (9 Dec):** if a move has a flaw, fix it before showing it, even if it costs credits.

## 9 Dec 2026 (night): the next 20 fighting moves (branch, not live)

Dean asked for the next 20 before bed. Made: Bjorn, Chad, Doug, Marco, Pam (common); Brokk, Dusty, Jacko,
Jazzmin, Joost, Maya, Mona, Rex, Frau Troffea (uncommon); Doctor Albrecht, Astrid, Bella, Dolly, Edith,
Commander Flap (rare). Files: `art2/pixel/fight/<id>_fight.{gif,png,json}` plus each hero's layer folder.
Preview of all 20: `art2/pixel/fight/fight_batch2_preview.gif`. Effects are in Pixel Lab "My effects".
- Simplified from `docs/MOVES.md`: Chad hop-slam, Doug's clipboard, Marco running kick, Pam finger blaster,
  Bella side kick, no leeches for Albrecht, no flags for Jacko.
- Every move was checked frame by frame and sent back where it had flaws (Doug's tail, Pam's blink,
  Albrecht's vial, Astrid's face, Dolly's wind-up, Edith's snap, Flap's flame, Brokk's spear return).
- Cost: about 340 generations. Still to make: the rest of the rares (Gaius onward), epics, legendaries,
  absurd and unhinged.
- Not wired into the site yet. Hero page playback (two icon buttons) and fights come later.

## 9 Dec 2026: no more "demo" wording (branch until Dean says)

Dean: "remove the demo portions anywhere in the site or in the game." Done on the branch:
- The "Demo" badge next to the logo in the game is gone.
- Landing page, roadmap, FAQ, desktop pet page, game tiles, the city and shop signs and the update notes no
  longer say "demo", "full game" or "full release". They say "playable now" and "coming soon" instead.
- The city, market and shop stay closed to players (owner still sees them). Only the wording changed.
- Left alone: "The full game lives on your computer" (about the computer version, not the demo), real-world
  uses of the word in hero lore ("demo tape", "demolition"), the old mock-up pages in `mock/`, and the code
  names (`demoLock`, `.demolock`), which players never see.

## 9 Dec 2026: audit of pixel heroes, cards, stats, raid clip and smoothness

Full list in `docs/AUDIT-2026-12-09.md`. Waiting for Dean's OK on the order and the card front idea
("Best at" row, Pow counting all five stats, one crit rule everywhere).

Dean said yes to the order, the "Best at" row and one crit rule (9 Dec), and said to put it all live at once,
the "demo" wording included.

## 9 Dec 2026 (later): the audit's fixes

- **Breathing idles:** every hero's card back now breathes in 16 frames at 9 frames a second (was 4).
  Smudge keeps his own.
- **Personality moves redone:** Tut (antlers held their shape), Emu (new salute, hat and beak stay the same),
  Selene (no white speck, head stays the same size). Beep: his two dull-eyed end frames and the one frame
  with a flaming teapot were swapped for his own clean frames; two new tries both added steam, so neither was used.
- **Smudge's stamp:** the AI in-betweens redrew his face, so none were used (the rule about AI and Smudge).
  The slam stays a one-frame hit. The little Smudge by the desktop pet section now plays at 20 fps with a short
  rest between stamps.
- **Card front:**
  - **"Best at" row:** raids, duels and jobs, with one to three pips each. The game works the pips out from the
    hero's stats compared with heroes of the same rarity, so they always match the numbers.
  - **Pow:** all five stats added up.
  - **One crit rule everywhere:** crit chance is Luck ÷ 300, up to 50%, and a crit scores double. Duels use it
    too now. The gamble moves (Joost, Chad, Eagleton) double crit chance for the turn.
  - **Rarity:** each rarity's duel scale takes its crit share into account. All 18 duel balance checks pass
    (`node rules/sim_duel.mjs`).
- **Raids:**
  - Fighting moves now fly from the hero and land on the target, boss or small enemy. The throw stretches to
    reach whatever it hits.
  - Two small enemies from Pixel Lab walk in before the boss: a rat legionary and a crab legionary. Only their
    walks are used; their hurt and fall clips drifted off-model, so they flash, get knocked back and tip over.
  - New landing clips, recorded with `raid-show.html`. The small enemies are scripted (the raid rules don't have
    them yet); from the boss on it is the real raid sim. Banners are off in the clips.
  - The fighting-move teams win this boss only about 12% of the time even with good play, because the boss is
    tuned for heroes whose raid abilities are finished. The clips don't show the end of the fight.
- **Still to do:** the last 27 fighting moves (rare Gaius onward), and the hero pages showing both animations.

## 10 Dec 2026: fighting moves for every hero, and the hero page panel (live)
- All 50 heroes have a fighting move (art2/pixel/fight/<id>_fight.*), served as sheets in assets/v2/pixel/fight/<id>/sheet.webp + sheet.json.
- Nine were reworked for flaws (Tut, Gladius, Kenji, Napoleon, Mad Jack, Eagleton, Ajolote, Emu, Vesper). Still not perfect: Tut's strike snaps in one frame; Kenji's blade lifts before sheathing; two tiny gold twinkles beside Ajolote for two frames.
- Hero pages: a wide "See them move" section under the painting with two icon buttons, Personality (default) and Fighting move (js/hpx.js, css/heropx.css).
- Backup before this went live: backup-before-hero-move-panel-2026-12-10 in Thievn/oversummoned.
- Pixel Lab: 262 generations left until 2 Jan.

## 10 Dec 2026: Duels version 2 (plan only, waiting for Dean)

Dean asked for a new plan for the Duels card game: exciting to watch, easy for someone who has never
played card games, heroes coming out of the cards to fight, clear stats, and maths that holds up across
rarities, levels, training and gear. He finds the current trail table flat.

The plan is in `docs/PLAN-DUELS-V2.md`. Recommendation: a lane brawler (three lanes, both players
choose at once, heroes fight whoever is opposite, break the other summoning circle). Nothing is built.
Open questions for Dean are in section 10 of that file; the first is whether this is the right type
of game.

**10 Dec, later:** Dean chose gear option B and the opponent's profile picture by their circle, but isn't sure
lanes are the most fun. Two rough admin-only tests are live for him to play: `/lab/duel-lanes` (test A, lanes)
and `/lab/duel-tag` (test B, tag team). Backup before going live: `backup-before-duel-tests-2026-12-10`.
Waiting for Dean to play both and pick.
