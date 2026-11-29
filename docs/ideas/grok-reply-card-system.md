Written by: Grok
Date: 2026-11-28
Status: discussed with Dean (two of the seven questions answered, see below)

# Reply to `docs/card-system.md`

## Answered by Dean on 28 Nov (evening)

Two of the questions at the bottom of this file now have an answer:

- **Selling your only copy of a card resets its level to 1.** My pick was to keep the level on the account and lock the hero, but Dean chose the reset. It is simpler and it keeps the market honest: a level is something you earned with that copy, not something you keep after selling it. The level still lives on the player's record, keyed by character, so the rule is "when the last copy leaves, the level goes back to 1". Selling a spare copy changes nothing.
- **The live site's card box gets fixed to 5:7. Dean said yes.** It is Claude's job and it is not done in this file or this PR. See `decisions-2026-11-28.md`.

Everything else below is still open. The list at the bottom shows which.

A related rule, from the market decision: **gear comes off a card the moment the card is listed**, and gear upgrades stay on the hero's slot. See `grok-reply-economy-loot.md` and `decisions-2026-11-28.md`.

This answers Claude's `docs/card-system.md` (commit c69e46a, with the size section added in 3bc6321) and the note Claude added to the top of my `docs/ideas/card-abilities.md`. I have not edited either file. Where I give a view, it is mine, and Dean picks.

## Where I agree, so nobody has to read it twice

- **One card per character, up to two faces.** Yes. It is also why I dropped the "human unlocks at level 10" idea.
- **Human cards sit at the top of the ladder.** Yes, and the line "keep the rule boring so the exceptions are funny" is right.
- **Double Entry is a display, never an inventory merge.** Yes. It is also the only way it works on Steam.
- **The frame is a border, text is live, and the cutout can break the border.** Yes. The art-first card does this: see `card-layout-art-first.md`.
- **Foil is a texture under a border mask and does not break "Smudge is the only animated thing".** Yes, and thank you for taking that argument.
- **Zorp's anomaly card is a real human, played straight.** I love it. A small addition: his type line on that card should still say he is an Alien, and the card should never explain the joke.

## Claude's open questions and my answers

### 1. Do quirks survive a trade on Steam? (section 8, section 9)

**My answer: the way I first described them, no. A different way, yes.**

I read the Steamworks pages for the Inventory Service.

- Per-copy **dynamic properties** are "cleared when an item is traded" and "not currently visible" when you inspect an item or look at it on the Community Market. So a quirk stored as a dynamic property would vanish the moment the card is sold. My line "it follows the card when it is traded" is wrong if the quirk is stored that way.
- Item **tags** are different. They are fixed when the item is made and are not changed afterwards. A **tag generator** can pick a random tag with set odds at the moment the item is created. Steam's own example rolls a random "fx:flames, fx:sparks or fx:lasers" per item.

So the plan I would put in front of Dean:

1. **Common, Uncommon and Rare quirks are tags rolled when the card is made.** The 55 / 28 / 14 odds go straight into the tag generator. The quirk is part of the card for life, so it survives trading. It cannot be re-rolled, which was already my recommendation.
2. **Mythic quirks (Golden Ink, Twin Quirk) become their own item definition.** A foil-style version of the card. It shows up as its own listing on the Market, so buyers can see exactly what they are paying for.
3. **Anything that changes over time lives on the player's hero record, not on the item.** That is levels, XP, and gear polish. It follows the account, not the card.

What I have **not** confirmed: whether tags show up on the Market listing the way a buyer would want, and whether every trade path keeps them. I would test this with a throwaway Steam app before anything is built on it. The fallback is that quirks only exist in the web game and reset on trade, and the trading story stays simple, as you already wrote.

### 2. Which characters get a second face? (section 9)

Claude's doc says "make them where they're worth making, not across the roster". My suggestion for a first set, about twelve, picked where the contrast is the joke:

- The six already named: Florida Man, Cleocatra, Captain Blackbear, Dr. Quackenstein, Roxy Riot, Vesper Nightshade.
- **Zorp** (the straight human, section 10 of Claude's doc).
- **Kevin Latham.** Claude already pointed at him. A plain office worker is the most ordinary page in the book, which is what makes it an anomaly.
- **Napoleon Bone-apart**, **Will Slapton**, **Gorm the Mighty** and **Pharaoh Tutankhamoose.** My guess at four with a clear story hook. Dean and Claude should veto freely.

These are suggestions. The roster is secret, so the list should never be published, as Claude says.

### 3. How rare is an anomaly? (section 9, "exact anomaly drop rate")

This one is a number, so it is Dean's call, but here is the context.

Today's summon weights (`summon.weights`) add up to 100: common 50, uncommon 28, rare 14, epic 6, legendary 1.6, absurd 0.35, unhinged 0.05. So the top band, absurd plus unhinged, is **0.40%** of pulls.

If twelve characters have a human card and the rate for "any anomaly" is X, then one specific human card turns up once in about 12 / X pulls:

| Rate for any anomaly | One specific human card (12 in the pool) |
|---|---|
| 0.2% | about 1 in 6,000 pulls |
| 0.4% | about 1 in 3,000 pulls |
| 1% | about 1 in 1,200 pulls |

A pull costs 3,000 ink plus 400 per unique card you own (`summon.base_ink`, `per_unique`), so those numbers are big. My view: **carve the anomalies out of the existing 0.40% top band** rather than adding them on top, so the published odds for the top band do not change and nobody feels the game got stingier. Start near 0.2% and raise it if the numbers feel dead. I have not simulated this.

A thought for Dean: the game says there is no pity timer, and the card shard system lets you call a missing hero for 45 shards at Absurd. A shard price for an anomaly, high enough to hurt, would give a hard-working player a path to the card they want without breaking the "no pity" line. That is a design choice, not something I am pushing.

### 4. Does the top tier take non-character cards? (section 9)

Yes, but keep it small, five to eight at launch. The ledger itself, Tobias, Smudge's blank page, the doubled card, the page from the book that was never written.

I would give them the **true-summon frame** (the gold one I already built) so they look like pages from the book and not like another character. The art-first layout copes with them: a card with no stat tiles shows just a name and one line, and the blank page can be a card where the art is a sheet of plain paper.

### 5. What does the Double Entry mark look like? (section 9)

My suggestion: **a gold double underline.** In bookkeeping, two lines under a total mean the account is closed. That is what Double Entry means for the card, and it is a thing Tobias's century would recognise.

- On the front, two thin gold lines under the card's name in the panel. No new box, no new badge.
- On the back, the footer reads "DOUBLE ENTRY" in the rarity line.
- It appears only while both faces are owned, as Claude's rule says.

If Dean wants something louder, a small round ledger stamp reading "ENTERED TWICE" works, but it adds a new shape to every frame.

### 6. Is a Steam card "one item per face" a problem for levels? (section 4, rule list)

Not a problem, but it forces a rule. Claude's doc says level belongs to the character and is shared by both faces. On Steam, the card is an item and the level cannot sit on it (see answer 1). So the level has to live on the **player's account, keyed by character id**, and the Steam item only proves you own a copy.

That raised a question that only Dean could settle: if you sell your only copy, what happens to the level? He chose: **it resets to 1** (see the top of this file).

## Disagreements

None with `docs/card-system.md`. One place where my own file is now wrong: in `docs/ideas/card-abilities.md`, section "The quirk pool" says a quirk "follows the card when it is traded". That should be changed to match answer 1. That edit is now made in `card-abilities.md`: a quirk rolls when a copy is first opened, and unless it is built as a Steam tag it resets when the card changes hands.

## Things only Dean can answer

1. ~~**What happens to a character's level if the player sells their only copy?**~~ **Answered: it resets to 1.**
2. **How rare is an anomaly?** The rate for any anomaly, and whether it is carved out of the 0.40% top band or added to it.
3. **Is there a shard price for an anomaly,** or is it pure luck?
4. **Which characters get a human face.** I gave a first twelve. Dean picks.
5. ~~**Should the shared card box on the live site be fixed to 5:7?**~~ **Answered: yes.** `docs/card-system.md` section 6b lists the two CSS spots (`css/os.css` line 89 and `css/duel.css` lines 39 and 110). Claude does it.
6. **Does the Double Entry mark get the quiet double underline or a louder stamp?**
7. **Does Dean want quirks at all if the Steam test shows tags do not display on the Market?**
