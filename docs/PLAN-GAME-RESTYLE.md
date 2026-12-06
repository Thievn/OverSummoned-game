# Everything past login: the new look (plan, 5 Dec 2026)

**Status: steps 1, 2, 3, 6, 7 and 8 built on the branch (5 Dec), not live. Dean said "run with it". Cards (step 4) and the work screen's scenes (step 5) wait.**

**Dean's answers (5 Dec):**
- **Cards come later.** Step 4 (heroes and cards, and the 5 by 7 size fix) is taken out of this pass.
- **The hero section keeps its painted art as it is,** shown with its pixel counterpart.
- **Shop tile becomes "The market"** and points to the city's market. Gold's tooltip changes to match.
- He asked what the pixel/painted split and "5 by 7" meant; explained in chat, waiting on his answer.

Dean, 5 Dec: "start working on everything past login to match the aesthetics and remember we're
doing a combo of pixel and painted art."

The landing page went live on 5 Dec (old `main` backed up as `backup-pre-landing-a3-2026-12-05` in
Thievn/oversummoned). The game screens and the other pages still have the old navy-and-teal look.
This plan brings them into the landing page's look: dark leather, worn brass, candlelight, gold
Cinzel headings, with teal kept for the summoning circle.

## What's in scope

- **The game, `/play`:** the top bar, home, work (jobs), summon, heroes, bag, workshop, training,
  raids, duels, the city (board), the shop screen and account. Also the boot screen, alerts,
  pop-ups and toasts.
- **Login, `/login`.**
- **The other site pages:** roadmap, story, lore, privacy, terms, offline, desktop pet, Steam.
- **Hero and place pages:** only their template in `tools/build_pages.py`, then the script rebuilds
  them. `heroes/` and `places/` are never edited by hand.
- **Not in scope:** the admin panel, `data/rules.json` numbers, the database, the desktop pet app,
  and the game rules. This is a look change, not a game change.

## Pixel or painted: which goes where

The split I suggest. Short version: **things that move or that you play with are pixel; the
precious, still showpieces keep painted art.**

| Thing | Pixel | Painted | Notes |
|---|---|---|---|
| Smudge everywhere in the game | yes | | The approved pixel Smudge C, as on the landing page. Replaces the DragonBones Smudge in `/play`. |
| Hero card fronts (collection, summon reveal, duels) | yes | | Pixel art, like the landing cards. |
| Card frames | | yes | Poppy's painted relic-vault frames, as on the landing cards. |
| Hero sprites on jobs and raids | yes | | The pixel heroes and their idle clips. |
| Job places | yes | | The pixel scenes in `assets/v2/scenes2/` (dock, archive, Black Forest, fjord, outback, speakeasy). Places without a pixel scene keep their painting until one is made. |
| Summon screen | yes | | The landing's pixel archive, circle and stamping Smudge. |
| Hero detail view (tap a card) | | yes | The big painting and the facts, like the hero pages. The pixel card sits beside it. |
| Hero and place pages | | yes | Painted art stays (Dean, 5 Dec), with the pixel card added. |
| Gear and loot items | | yes | The painted loot icons stay for now. Item art is a big set; redoing it is its own job. |
| Menu and button icons | yes | | The landing's pixel icon set (`assets/v2/land/icons/`). A few missing ones get made. |
| Panels, buttons, tabs, bars | | | Plain CSS in the new colours: leather, brass edges, gold headings. Panels and buttons aren't characters, so CSS is fine. |
| Story book, lore | | yes | Paintings stay; the page around them gets the new colours. |

## How it gets built

One shared stylesheet change first, then screen by screen, so each step can be looked at on its own.

1. **The shell.** New colours, fonts and panels in `css/os.css` (the tokens at the top, panels,
   buttons, tabs, bars, the top bar with the gold logo). Every screen changes colour at once. No new
   art and no spend.
2. **Home.** The landing's pixel icons on the tiles, pixel Smudge in the Smudge panel, job cards with
   their pixel place as the picture.
3. **Summon.** The pixel archive, the pixel circle that fills as you stamp, and the card reveal in its
   rarity colour. Reuses the landing art and code.
4. **Heroes and cards.** Pixel fronts in the relic-vault frames, the painted hero view on tap. The
   card size fix (standard 5 by 7, `docs/card-system.md` section 6b) belongs here, but only with
   your OK.
5. **Work.** Job rows and the job screen use the pixel scenes with Smudge and the crew in them.
6. **The rest of the game:** bag, workshop, training, raids, duels, the city, account.
7. **Login and the other pages:** same colours and header as the landing page.
8. **Hero and place pages:** template change, then rebuild with the script.

Each step: screenshots on desktop and phone, a preview link on the branch, labelled finished piece or
raw material, with the flaws named. Nothing goes to `main` until you say so, and `main` is backed up
first.

## Cost

- Steps 1 to 5 and 7 to 8 use art we already have. No spend.
- Possibly new: pixel icons for menu items that have none yet (bag, training, workshop, account, the
  bell). About 1 Pixel Lab generation each, so about 5 to 10. Priced before I make them.
- Pixel heroes beyond the eight on the landing page, and pixel scenes for the places that have none,
  are not part of this plan. They follow `docs/PLAN-PIXEL-MASTER.md` steps 2 and 3.
- No Scenario, ElevenLabs or Grok spend.

## Questions for Dean

1. **Is the split above right?** Pixel for Smudge, cards, sprites, places and menu icons; painted
   for frames, the hero detail view, hero pages, loot items and the story.
2. **The shop screen.** The landing page talks about the trading market, not a shop. In the game
   there's a "Shop: opening soon" tile, and gold says "Spend it in the shop". Should the tile become
   "The market" and point to the city's market, with the shop hidden until it opens?
3. **Card size fix** (standard 5 by 7) in step 4: OK to do it then?
4. **Heroes with no pixel card yet.** Only eight heroes have pixel cards today. Until the rest are
   made, should their cards show the painted art inside the new frame, or a "being redrawn" back?
   (Suggested: painted art inside the new frame, so nothing looks broken.)
5. **Order.** Shell first, then home and summon, as above? Or a different screen first?

## Built (5 Dec, evening)

- **`css/game2.css`**, made by `tools/theme_game.py` (run it again whenever `os.css` or `duel.css` changes).
  It copies every rule in those two files that sets a navy colour, turns the navy into leather brown of
  the same lightness, then adds the landing page's brass buttons, panels, gold headings and the pixel
  frame on pop-ups. Rarity colours and card frames are left alone. Only the game and site pages load it;
  the landing page doesn't, so it can't change.
- **Loaded on:** `/play`, login, roadmap, story, privacy, terms, offline, desktop pet, Steam, and the hero
  and place pages (through the template in `tools/build_pages.py`, then the rebuild). Lore and `/new` have
  their own styles and were not touched.
- **Menu icons:** the landing's pixel icons on the side menu and home tiles. Two new ones from Pixel Lab:
  a dumbbell (Training) and a key (Account), 20 generations (10 each, 16 candidates per call). The
  candidates are in `art2/pixel/icons/`. Loot and resource icons stay painted.
- **The market:** the Shop tile and the Shop menu button now say "The market" and open the city on the
  Market tab. Gold's tooltip says "Spend it at the market". The shop screen still exists but nothing
  links to it.
- **Summon:** the landing's pixel archive (`js/pxstage.js`, `css/pxstage.css`): pixel Smudge stamps when you
  tap or type, the rune ring lights up with your ink, and a summon plays the burst and his gasp-and-clap
  while the card rises out of the circle. He never stamps by himself here, because stamps are ink. The
  landing keeps its own copy of this code, so the live page can't break.
- **Login:** the pixel Smudge (stamping, polishing, reading) instead of the DragonBones one, and the real
  logo.
- **Bug fixed on the way:** the summon odds were squashed into one line because a raid rule reused the
  `.odds` name. They show as a table with bars again.

Flaws:
- Colours were converted by a formula, so a few spots may still look off. I checked every game screen at
  computer and phone size, but not every pop-up.
- The circle doesn't take the rarity colour on a summon yet. The card and the reveal show the colour.
- The work screen still uses the painted places and the DragonBones Smudge (step 5).
- The story page's big picture is the old painted archive with the star circle (the no-star rule).
- The duel table (`duel.css`) was recoloured by the formula only. Not checked in a real duel.

## Fix: blue highlight on fast clicks (Dean, 5 Dec)

Clicking Smudge fast on the landing page showed a blue overlay. Fast clicks count as double and triple
clicks, which select text and pictures, and phones add their own blue tap highlight. Fixed on every page:
`css/os.css` (end of file) turns off the tap highlight and text selection on the stages, cards, tiles and
buttons, and the stages (`js/mock3.js`, `js/pxstage.js`, `js/authpx.js`) block the double-click selection.
On the branch; the live landing page still has it until this goes live.

## Fix: jittery cards behind Smudge, summoned card without its frame (Dean, 6 Dec)

- **Jitter:** the three cards behind Smudge moved in four hard steps (`steps(4)` on `margin-top`). They now glide
  (`transform`, ease-in-out, 4.6 s) in `css/mock3.css` (landing) and `css/pxstage.css` (game summon).
- **Missing frame:** each relic-vault frame was a 1.2 to 2.4 MB PNG at 1360x2048, so on a normal connection the
  summoned card rose before its frame had downloaded. They're now 680x1024 WebP, 55 to 139 KB each
  (`assets/v2/mock3/frames/rv_*.webp`; the PNGs stay as the source). The landing page loads all seven when it
  opens, and a summoned card waits for its frame before rising (1.5 s at most).
- **Poppy's stats on the landing cards (Dean, 6 Dec):** the fronts showed the live game's Speed, Luck and Crit,
  which aren't Poppy's. They now show only her numbers from `character.json` (via `data/landing-cards.json`):
  the stats that hero has, then POW; her duel, raid, farm and help grades; the signature's name and the energy
  cost. The signature's type, keywords and duel text are in the back's "i" panel (the front box is too small for
  them). Landing only (`poppy()` in `js/mock3.js`); the game's cards are untouched until the card step.

## Admin panel themed (Dean, 6 Dec)

`admin.html` now loads `game2.css` like the game. The theme script already covered its tabs, tables and stat
tiles. Two fixes in `tools/theme_game.py`: the Economy tab's summon odds were squashed onto one line (the same
`.odds` clash as the summon screen), and on a phone the top bar wraps onto two rows. Charts keep their teal and
orange lines. Not themed yet: lore, `/new`, the story page's big picture, the work screen, the game's cards.
- **Grade hover (Dean, 6 Dec):** on a landing card, hover a grade (Duel, Raid, Farm, Help) or tap it on a phone to
  see what the card does in that mode. Hovering the signature line shows its type, keywords, duel and raid text and
  the level 7 move. The text is Poppy's, copied from each `character.json` into `data/landing-cards.json`
  (`sig.raid`, `sig.farm`, `sig.helper`, `lv7`). Landing only for now; the game's cards get it in the card step.
- **Card bottom redone (Dean, 6 Dec):** the light box covered the frame's own dark panel and its border. The text now
  sits inside that panel (measured on all seven frames), with a faint glow in the rarity colour: leather stat tiles
  with a brass edge, POW in brass, the cost as a brass badge on the top line, the signature with a type tag. The
  hint "Point at a grade, or tap it on a phone…" is under "Meet a few of them", and the signature pop-up now ends
  with the awakened move.
- **Card back redone (Dean, 6 Dec):** the gear area and the "i" panel now sit inside the frame's own panel like the
  front: leather slots with a rarity-coloured edge, the hero's own three pieces in a brass edge with a faint
  parchment outline of each piece (they were dark on dark before), a striped locked charm slot, small gold headings
  with a thin rule, and a brass "i" button.

## All cards, and the job bar (Dean, 6 Dec)

- **Every card** (game, hero pages, admin) now has the landing card's front and back look, from the hand-written
  part of `tools/theme_game.py`. The game's cards use the small clean-edged frames now (`assets/v2/mock3/frames/rv_*.webp`
  in `js/os.js`), so they load fast too. The game's cards still show the game's own stats (Speed, Luck, Crit), which
  are what the fights use; Poppy's numbers and the grade pop-ups are on the landing cards only. Open question for Dean.
- **Smudge's job bar** flickered because the home screen redraws every second and the bar was rebuilt empty each
  time. It now starts at the right width and fills smoothly every frame, in candle-gold on a leather track.
- **Next (Dean's idea):** the back's gear slots arranged around the hero in the picture window, like a paper doll.
