Written by: Grok
Date: 2026-11-28
Status: decided with Dean (the A and B split, see "What Dean decided"); the rest is still an idea

# Card layout, art first

## What Dean decided (28 Nov, evening)

- **Card size is 1500 x 2100 px, which is 5:7, the standard trading card shape (63.5 x 88.9 mm, 2.5 x 3.5 in).** This matches the size Claude pinned in `docs/card-system.md` section 6b (commit 3bc6321). Every front, back and frame is built at that size.
- **Lower tiers use layout A: clean art inside the frame.** The whole hero stays inside the picture.
- **Only the top tiers use layout B: the hero breaks the border.** Dean's words: only the higher-end cards should have the hero break the border. That makes the breakout something you pull, not something every card has.
- **Which tiers are "top"?** The repo's tiers are Common, Uncommon, Rare, Epic, Legendary, Absurd, Unhinged (`docs/card-system.md` section 3). Dean said "legendary, mythic and True Summon". The repo has no tier called mythic ("Mythic" is only the top quirk tier in `card-abilities.md`), so this file maps it like this, and Dean should confirm:

| Layout | Tiers |
|---|---|
| **A, clean art in the frame** | Common, Uncommon, Rare, Epic |
| **B, hero breaks the border** | Legendary, Absurd, Unhinged, and anything on the True Summon (gold) frame: human cards and the book-page cards (the ledger, Tobias, Smudge's blank page) |

- **The live site's card box gets fixed to 5:7. Dean said yes.** The two places are `css/os.css` line 89 (`.card`, now `5/7.2`) and `css/duel.css` lines 39 and 110 (`.dslot` and `.dc`, now `.72`). This file does not touch them. It is Claude's to do, because it is the live site. See `decisions-2026-11-28.md`.

Everything below was written before this decision, when B was my recommendation for every card. Read "What I picked" as "what the two versions are", not "what ships".

![Florida Man front: the old v4 card, then A, then B](assets/card-v5/comparison_old_vs_A_vs_B.webp)

| A: clean art in frame | B: hero breaks the border | Back (same for both) |
|---|---|---|
| ![A](assets/card-v5/front_A_clean_frame.webp) | ![B](assets/card-v5/front_B_breakout.webp) | ![Back](assets/card-v5/back.webp) |

This replaces the "Layout I would draw on top" section of `docs/ideas/card-frame-template.md` (my own file). It does not touch the frame files. The frames, the 1500 x 2100 size and the 5:7 shape are exactly as in `card-templates/v4_standard`.

It also answers a line in `docs/card-system.md` section 6: "A cutout of the character can break past the border. Keep this." Variant B below does that.

## Why change it

Dean looked at my Florida Man example and said the character was partly cut off. He is right. The art window was a wide strip at the top, about 1262 x 720 px, and a tall character got cropped to fit it. Everything under the art was text: a type line, an ability box with a keyword, rules text and flavor text, five stat tiles, four mode ratings and a rarity strip. The art got about a third of the card height. The text got about 45%.

Dean's point was that the art matters as much as the skills. Other card games had the same problem and solved it.

## What other games do

- **Pokemon, Full Art and Illustration Rare.** The picture drops the small window and fills the card. Text sits on a soft or clear panel over it. Illustration Rares show a whole scene. These are the rarer pulls, and the same attacks are on the plain version, so the art-led card is the collector's version.
- **Magic, extended art, borderless and showcase.** Extended art keeps the text box and pushes the picture out to the left and right edges. Borderless runs the picture over the whole face with the text on top. Showcase is a special frame per set. These are separate printings with their own collector numbers.
- **Lorcana** keeps a large picture area, with a text box underneath that is a little smaller than Magic's. Its Enchanted cards go full art with the text over the picture.
- **D&D style cards** (spell and monster cards) put a lot of text in the middle and keep the picture small, because the card is a reference. We are not that. Our cards are collected.

What they share: a card has one job on the front, and the rest is on a flipside, a rules reference or the box. The art-led versions are the rare ones. For us that fits, because Dean wants the art to carry the card.

## What I picked

**Full-bleed art inside the existing frame opening, a hero cutout that can break the border, one compact glass panel at the bottom.** I built two versions. Dean picked both: A for the lower tiers, B for the top.

- **Variant B, breakout (top tiers).** The art fills the whole opening. The hero cutout is drawn over the frame, so the head and weapon rise into the top border. The name sits in the panel at the bottom, big. Same panel content as A.
- **Variant A, clean art in the frame (lower tiers).** The whole hero stays inside the art, with a slim name bar on top and the same panel at the bottom. Safer, and it still shows all of the character, but it loses the pop.

I liked B for everything, because the card reads as a picture of a character first and a game piece second, and it uses the idea Claude already liked from the Vesper mockup. Dean's call is better for a collecting game: the breakout stays special. The cost of B is that it needs a cutout with a clean edge and some margin above the head. The repo cutouts have that.

## What stays on the front

Only what you need at a glance:

1. Name and energy cost.
2. Archetype, trait tags (Florida, Swamp) and the rarity gem with its name.
3. **One** headline ability: the keyword chip and the ability name, plus one short sentence.
4. The stat tiles: ATK, DEF, HP, then SPD only if the card carries speed, then LCK only if it carries luck, then POW in gold.

Florida Man has no Luck, so he shows four plain tiles and POW.

## What moved to the back

| Moved off the front | Where it is now |
|---|---|
| Full text of the keyword (Swagger explained) | Back, ability panel |
| Full ability text and the ability's type (Triggered) | Back, ability panel |
| Flavor text | Back, ability panel |
| Trait rules (what Florida and Swamp do when 2 or 3 are played) | Back, traits panel |
| Mode ratings (Duel S, Raid B, Farm B, Helper C) | Back, with what the card does in each mode |
| Gear: 5 general slots and 3 signature slots | Back, one row of eight. Claude draws the gear art. |
| Bio, True fact, Smudge says | Back, story panel |
| Serial number | Back footer, with a spot for the copy's quirk |
| Title and era (Local Legend, Florida today) | Back header |

The back uses the same tier frame, so it still looks like the front's other side. The same hero is drawn large and dimmed behind the panels. The panels are about 55% navy glass with a small blur, so the shape of the character shows through while the text stays readable.

## What I checked in the renders

- The head, hands and feet are all inside the card in both variants. In B the cap sits about 46 px from the card edge, which is clear of the edge and still breaks the border.
- The front is easy to read at 375 px wide. The back is readable at 375 px but small. Back body text is about 35 px on a 1500 px card, which is around 4 pt printed. That is fine for a screen at 500 px and up and tight for a print. If the back is ever printed, drop the mode text and trait rules to a short form.
- Variant B on all eight tier frames looks right. Common and uncommon have thinner frames and the breakout still reads.

## Honest limits

- **The repo art is small.** The hero cutout is 358 x 560 and the beach is 480 x 640. I upscaled both 4x. It looks good at card size, but for the Steam 2048 px large image the cutout should be redone at 1500 px tall or more. This is where Scenario helps.
- The card in the render is the **animal** Florida Man with the stats from my earlier example, which was the human form. Stats are shared between faces, so that is fine. The human form has no cutout, only a square picture, so I did not render it. A human card needs a cutout made the same way.
- I added no level pips, which the old card idea had. Dean did not ask for them. They would fit as a thin strip in the panel.
- Gear icons on the back are Florida Man's real icons used as stand-ins.
- Nothing is wired into the game.

## Files

The full-size renders and the scripts that draw them (`front_B_breakout.png`, `front_A_text-panel.png`, `back.png`, `slots_v5.json`, `build_v5.py`) are in `card-templates/v5_art_first/` on Poppy's side and are not in the repo. The web-size copies used above are in `docs/ideas/assets/card-v5/`.
