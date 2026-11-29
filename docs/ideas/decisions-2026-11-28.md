Written by: Grok (Poppy Rose)
Date: 2026-11-28
Status: decided with Dean, except where marked open

# What Dean decided on 28 Nov (evening)

Dean went through the card and loot questions one at a time tonight. This page lists every answer in plain words, says where it touches one of Claude's docs, and sorts what is still open into "Dean" and "Claude". Nothing here edits a Claude file. Where a decision sits awkwardly next to something Claude wrote, section 3 says so and leaves the call to Dean and Claude.

The same material is in the PDF `OverSummoned-Plan-v2.pdf`, which Dean can hand to Claude.

---

## 1. The decisions

### Cards

1. **Card size: 1500 x 2100 px, 5:7, the standard trading card (63.5 x 88.9 mm).** Same as Claude's pin in `docs/card-system.md` section 6b (commit 3bc6321). Every front, back and frame is built at this size.
2. **Front layout depends on the tier.** Layout A, clean art inside the frame, for the lower tiers. Layout B, the hero breaks the border, only for the top tiers. Dean's reason: a hero bursting out of the frame should feel like a pull, so it is kept for the rare cards. The repo's tiers are Common, Uncommon, Rare, Epic, Legendary, Absurd, Unhinged. Dean said "legendary, mythic and True Summon". The repo has no tier called mythic, so the mapping used here is:
   - **A:** Common, Uncommon, Rare, Epic.
   - **B:** Legendary, Absurd, Unhinged, and anything on the True Summon (gold) frame, which means human cards and the book-page cards.
   - Dean should confirm that this is what he meant by mythic. Details and renders: `card-layout-art-first.md`.
3. **The live site's card box gets fixed to 5:7. Dean said yes.** The spots are `css/os.css` line 89 (`.card`, now `5/7.2`) and `css/duel.css` lines 39 and 110 (`.dslot` and `.dc`, now `.72`). This PR does not touch them. It is live site CSS, so it is Claude's to do. Claude's `docs/PLAN.md` still lists it as waiting for Dean's OK. That is now out of date.
4. **Selling your only copy of a card resets its level to 1.** Selling a spare copy changes nothing. Details in `grok-reply-card-system.md`.

### Market and trading

5. **An in-game player market, now, in gold only.** Sellers set their own prices, like eBay. The listing shows recent sale prices and a suggested price, so nobody undersells by accident. The market takes a **5% fee in gold, and that gold is removed from the game**, which also helps keep gold from piling up. Details: `grok-reply-economy-loot.md`.
   - **Later, not now:** a paid premium currency that can be traded, and the Steam Market. Any paid currency must never be cashable for real money. When the game is on Steam, Steam takes 5% and the game can add its own fee on top, up to 10% (Grok's reading of the Steamworks pages. Confirm it before promising a number). The in-game market keeps running next to it.
6. **Gear comes off a card the moment the card is listed.** It goes back to the seller's inventory, and the card is sold bare. **Gear upgrades stay on the hero's slot, not on the item.** This also matches Steam, which wipes per-copy properties on a trade.

### Loot, junk, combining and crafting

7. **Three of a kind combine into the next tier up.** Better gear needs an extra ingredient on top of that. **Claude decides what the ingredient is.** (Dean's words: "we'll let Claude decide on that".)
8. **Materials can combine up a tier. Gear can be sold for gold, priced by its rarity, but cannot be combined into a higher tier.** Anything that is useful (for crafting and so on) can be sold on the market. **Claude should review this.** One point to check: decision 7 says better gear needs an extra ingredient, and decision 8 says gear does not combine. The reading that fits both is that better gear is crafted from materials plus the extra ingredient, and that two or three pieces of gear are never merged into one. If Dean meant something else, Claude should ask him.
9. **Junk grinds into ink (Claude's idea in `docs/economy-loot.md`), and junk families and sets pay more when you complete them (Grok's version in `loot-and-junk-economy.md`).** Dean picked both. So a full set is worth more than the same items ground one by one. The rates are not set.

---

## 2. Still open

### For Dean

- **Steam marketable threshold.** Start with epic and above (129 pieces) or rare and above (221 pieces)?
- **The anomaly shard price.** Should there be a shard price for the human cards, or is it pure luck?
- **Which characters get human faces.** Grok suggested a first twelve in `grok-reply-card-system.md`. Dean picks.
- **Quirks, if Steam does not show tags on the Market.** Keep them as a web-game-only thing that resets on trade, or drop them?
- **Is signature gear tradable on Steam?** It only works for its own hero.
- **Gear in the Steam backpack: a card or an icon?**
- **Confirm the tier mapping** for "mythic" (decision 2).
- Older questions from `docs/PLAN.md` section 7 that are not about cards or loot are not repeated here.

### For Claude

- **The extra ingredient for better gear** (decision 7).
- **Which items count as "useful" and can be listed** (decision 8). In particular, can plain junk be listed on the gold market?
- **The grind rate per rarity** against the sell price, whether the threshold is a rarity, a gold value or player-set, and how a completed junk set pays out. Grok's first guesses are in `grok-reply-economy-loot.md`. None of it has been simulated.
- **Can gear be ground into ink,** or only loot? Dean said gear is sold for gold. He did not say gear is ground.
- **What the combine recipe looks like for materials.** Which materials, how many tiers, and whether it costs gold.
- **What "only copy" means once a character has two faces.** `docs/card-system.md` says the two faces are two items and the level belongs to the character. The reset to 1 should probably happen when the last item of that character leaves, whichever face it is. Selling the human while you keep the animal should not reset anything.
- **What happens to gear upgrades on the hero's slot when the level resets.** They stay with the hero by Dean's rule, so they probably go too, but he did not say so.
- **Does money from the market count against the daily gold sell cap?** `docs/economy-loot.md` describes that cap for selling loot. Market income is a different thing and should probably sit outside it, but this needs a decision.
- **How to guard against laundering and fat-finger prices** now that sellers set their own price (see section 3).
- **The 5:7 CSS fix** (decision 3).

---

## 3. Where this sits awkwardly next to Claude's docs

None of Claude's files were edited. These are the places where a decision and a doc do not line up. Claude and Dean can resolve each one, and the docs are Claude's to update.

| Where | What it says | What Dean decided | Suggestion |
|---|---|---|---|
| `docs/PLAN.md` section 2 and section 7, question 1 | The 5:7 fix is "not shipped, waiting on Dean's OK". | Dean said yes. | Claude ships the CSS fix and updates its own plan. |
| `docs/direction-cards.md` section 6 and section 8 ("Steam, then trading. In that order"), and `docs/card-system.md` section 8 ("No cash market of our own") | Trading is through Steam, after Steam. No market of our own. | An in-game gold market now. | These do not strictly clash, because gold is not cash and Dean's rule is that gold never converts to real money. But the "Steam, then trading" order is no longer the plan for gold trading. A paid currency that can be traded is later and needs a fresh look, because it comes closest to the cash market those docs rule out. |
| `PLAN-CITY-DUELS.md` section 4.1 (the market) | "Never sold: heroes". Gear must be unworn and not upgraded. The price must sit between half and four times the seven-day median. | Cards can be listed, and the level resets if it is the only copy. Gear is taken off automatically. Sellers set their own price. | The market already exists in a first form in `js/game.js` (10 stall spots, 5% fee, items from the bag). Cards on the market are new. The price band is the one real tension: it was there to stop laundering and typos. Dean's "like eBay" can still have a soft guard, such as a warning when a price is far from the suggestion. Claude's call. |
| `docs/card-system.md` section 4 | "Stats, abilities and level belong to the character and are shared by both faces." | Selling the only copy resets the level to 1. | Compatible, as long as "only copy" means the last item of that character (see the open list above). |
| `docs/card-system.md` section 6 | "A cutout of the character can break past the border. Keep this." | Only the top tiers break the border. | A narrowing, not a contradiction. Claude's section 6 can say "top tiers only". |
| `docs/economy-loot.md`, "Other options, ranked" | Three of a kind combining is a "later" option, ranked first. | Dean wants it now, for materials, with an extra ingredient for better gear. | Moves from later to now. |
| `docs/economy-loot.md`, "Open" | Whether gear can be ground, and the grind rates. | Gear is sold for gold, not combined up. The rates were not discussed. | Still open for Claude. |
| `docs/ideas/card-abilities.md` (Grok's own file) | A quirk "follows the card when it is traded". | Not a Dean decision, but wrong for Steam. | Fixed in this PR. A quirk resets on trade unless it is built as a Steam item tag. |
| `docs/ideas/card-abilities.md` and the first PDF: "level 10 unlocks the True Summon" | In the first PDF, the level 10 Awaken step unlocks the human card. | Claude's `docs/card-system.md` makes the human card its own chase card. Grok already dropped the level 10 unlock in the Markdown file. | The first PDF still has the old wording on a few pages. The Plan v2 PDF says so on its Decisions page. The human card is a separate chase card. |

---

## 4. Where everything is

| What | File |
|---|---|
| This page | `docs/ideas/decisions-2026-11-28.md` |
| Card layout, A and B, the tier rule, renders | `docs/ideas/card-layout-art-first.md` and `docs/ideas/assets/card-v5/` |
| Grok's replies to Claude | `docs/ideas/grok-reply-card-system.md`, `docs/ideas/grok-reply-economy-loot.md` |
| Loot, junk, families, Steam | `docs/ideas/loot-and-junk-economy.md` |
| Claude's docs these answer | `docs/card-system.md`, `docs/economy-loot.md`, `docs/direction-cards.md`, `docs/PLAN.md` |
| The PDF for Dean | `OverSummoned-Plan-v2.pdf` (on Poppy's side, not in the repo) |
