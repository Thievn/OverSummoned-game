Written by: Grok
Date: 2026-11-28
Status: discussed with Dean on 28 Nov (decisions applied in the box below; the rest is still an idea)

# Loot, junk and the Steam economy

Dean's worry: the game has too many junk items that only get sold for gold. He also plans to sell gear and weapons on the Steam Community Market, and asked whether loot needs better art. This file counts every item in the repo, says what is actually wrong with junk, proposes fixes, says what should and should not be tradable on Steam, and says which items deserve proper art.

> **What Dean decided on the evening of 28 Nov, and what changed in this file because of it**
>
> 1. **Junk grinds into ink (Claude's idea in `docs/economy-loot.md`) and junk families and sets pay more when completed (section 4 here).** So section 4.8's "no junk-to-ink conversion" is withdrawn.
> 2. **Three of a kind combine into the next tier up, for materials.** This replaces my 5-to-1 trade-up in 4.3. Better gear needs an extra ingredient on top. **Claude decides what that is.**
> 3. **Gear is sold for gold, priced by rarity, and never combined into a higher tier.** Salvage into parts (4.3) was not discussed and stays open.
> 4. **Anything useful (crafting and so on) can go on the market.** Claude to review the list, in particular whether plain junk counts. I had said to keep junk off every market. Dean's rule is wider than mine, so his wins in the in-game gold market. Steam is still a separate question (5.1).
> 5. **Gear upgrades stay on the hero's slot, not the item** (option (a) in 5.2). Gear comes off a card the moment it is listed and goes back to the seller's inventory.
> 6. **The in-game market is gold only, now.** Players set their own prices, with recent sales and a suggested price shown, and a 5% gold fee that leaves the game. A paid currency and the Steam Market come later.
> 7. **Selling your only copy of a card resets its level to 1.**
>
> Still open for Dean: Steam marketable threshold (epic and above, 129, or rare and above, 221), signature gear on Steam, gear as a card or an icon, and the anomaly shard price. Still open for Claude: the grind rates, the extra ingredient for better gear, and which items count as "useful". All of it is collected in `decisions-2026-11-28.md`.

It is an idea, not a plan. Nothing here is built, no game file was changed, and none of the numbers in my proposals have been run through a simulation. They are first guesses meant to be argued with. Where something disagrees with another doc, section 8 names the file.

Everything below comes from `origin/main` at commit `c69e46a` ("Card system: one card per character, two faces, Double Entry"), mainly `data/rules.json`, `js/game.js`, `PLAN.md`, `PLAN-CITY-DUELS.md`, `docs/direction-cards.md` and `docs/card-system.md`. Steam facts come from the Steamworks documentation and Steam Support pages, and the ones I could not confirm are marked.

---

## 1. The short version

- The game has **527 items**: 372 gear, 148 loot (63 junk, 84 treasure, 1 card shard), 6 tonics and potions, and 1 crate. Every one already has a painted icon.
- Junk is not too big a pile. It is **too anonymous**. All 63 junk items do the same job (any 5 of them make a spare part, any 6 plus 30 gold restore a cabinet piece), so the 63 funny names and pictures count as one number. The cheapest are used up first, so the 8 best ones are only ever sold.
- About **one find in four is junk** at every working place (24.7% to 28.1%), and the 63 kinds take up **63 of the 155 stacks** the bag has to carry. Junk is also the only thing Smudge leaves behind when the bag is full.
- The bigger hole is **gear**, not junk. About 11% of finds are gear, around 70% of that is common or uncommon, and there is **no way to scrap a duplicate**. That is the pile that will flood a Steam market.
- A second hole: the **weapon and charm slots can only be filled by the 72 retired pieces**, which no longer drop. A new player has nothing to put in them.
- My fix in one line: keep every junk name as a funny find, sort them into **six families that feed real jobs**, let **three of a kind combine up a tier** (Dean's rule, replacing my 5-to-1), **craft the missing weapons and charms**, and keep **junk, materials and common gear off the Steam market**. Dean added: **junk also grinds into ink**.
- Art: **polished 2048px art for every marketable piece** (129 at epic and above to start, 221 at rare and above in full), a **consistent small set** for materials, and **almost nothing new for junk**.

---

## 2. Every item in the game

### 2.1 Counts by category and rarity

| Category | Common | Uncommon | Rare | Epic | Legendary | Absurd | Unhinged | Total |
|---|---|---|---|---|---|---|---|---|
| Signature gear (each hero's own weapon, armor, trinket) | 0 | 45 | 42 | 27 | 15 | 12 | 9 | 150 |
| Era set gear (head, body, feet, 3 pieces for each of 50 heroes) | 33 | 40 | 41 | 25 | 4 | 4 | 3 | 150 |
| Retired era gear (36 weapons, 36 charms) | 20 | 13 | 9 | 9 | 10 | 6 | 5 | 72 |
| **Gear total** | 53 | 98 | 92 | 61 | 29 | 22 | 17 | **372** |
| Junk | 51 | 4 | 8 | 0 | 0 | 0 | 0 | **63** |
| Treasure | 37 | 21 | 15 | 11 | 0 | 0 | 0 | **84** |
| Card shard | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Tonics (3) and potions (3) | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 6 |
| Rift crate | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 1 |
| **Everything** | 141 | 130 | 116 | 72 | 29 | 22 | 17 | **527** |

Gear by slot: weapon 86 (50 signature, 36 retired), armor 50, trinket 50, head 50, body 50, feet 50, charm 36 (all retired).

Not counted above, because they are not loot:
- Smudge's wardrobe in `desktop-pet2/items.json`: 30 entries (10 hats, 3 face pieces, 2 neck pieces, 4 furs, 5 cloaks, 3 skins, plus bare and hood). This is what `docs/direction-cards.md` says Dean sells directly.
- An older economy still sits in the database migrations (`os_item_def`: copper, iron, moonsilver, ember and void ore, ash logs, raw eels, bars, eel stew, two potions, violet gems, sigils). `js/catalog.js` is gone from the repo, so I treated it as the first version of the game. If any of it is still live, it needs the same treatment. About 17 item kinds.
- Currencies that have no item at all: gold, ink, energy, raid tickets, and spare parts. Parts are just a number in the save. There is no "part" item or icon, though `x_anvil.webp` exists unused.

### 2.2 Where each thing comes from and what it does today

| Thing | Count | Where it drops | What it does now |
|---|---|---|---|
| **Junk** | 63 | 7 per working place, 8 places (56), plus 7 "rift" junk that can turn up in any place's table (about 0.7% of finds each). 9 are fish (3 each from the dock, Bondi and the fjord). | Sells for 1 to 50 gold. Bench: 5 junk make 1 part. 6 junk plus 30 gold restore a missing cabinet piece. 9 fish feed Cooking (3 fish give 15 energy, 8 fish plus 1 treasure give a raid ticket). Not in the cabinet. |
| **Treasure** | 84 | 9 places: Archive 18, dock 9, speakeasy 9, and 8 each at Bondi, fjord, vault, closet, outback and the Black Forest. | One of each goes in the cabinet (+0.5% ink for each piece, +10% speed at a place when you finish its set). Spares: tonics and potions, "fine parts" (2 spares make 3 parts), card shards (4 spares plus 150 gold), raid feast, or sale at 4 / 10 / 24 / 60 gold. |
| **Signature gear** | 150 | Place tables, about half of all gear in a table. Raids add one guaranteed gear roll per win. | Only that hero can wear it, and it counts 50% more. Gives a stat budget by rarity. 50 trinkets also add skill speed. Cannot be traded in the in-game market. |
| **Era set gear** | 150 | Place tables, by era. | Any hero can wear it. Two pieces of a set give a stat, three give an effect. Upgradable +1 to +5 for gold and parts. Tradable in the in-game market. |
| **Retired gear** | 72 | Nowhere. Pulled from tables on 26 Nov (`20261126200000_os2_loot_o6.sql`). Players who had them kept them. | The only items that fit the general weapon and charm slots. Wearable, sellable. The market plan calls them "antiques". |
| **Tonics / potions** | 6 | Brewed at the bench from spare treasure of one rarity per recipe (8 common, 4 uncommon or 2 rare for the tonics; 6, 3 or 2 for the potions). | One hour of speed, luck or xp. Raid potions for the fight. Sell value 0. |
| **Rift crate** | 1 | A 30 minute timer, 40% of rift events, raid wins at tier 2 and up, contracts. | Opens into 3 rolls, 50 to 150 gold and 300 ink. |
| **Card shard** | 1 | Duplicate summons, weekly contracts, tier 3 raids, guild goals, the bench. | Spent in Arrivals to call a missing hero. Not sellable. |

### 2.3 What art each item has

- **All 527 have a real icon**, one file each, `assets/v2/loot/<id>.webp`, named after the item id. No emoji, no placeholders, no missing files.
- They share one look: a painted cutout on a transparent background, made on green screen and checked on dark, light and purple backgrounds (`PLAN.md`).
- They are **small**. Gear averages 153px on the long side (128 to 160). Junk is 160px. Treasure averages 135px. The six tonics go up to 256px. The whole folder is 4.7MB.
- 22 icons are in the folder but unused: `arch_candle`, `arch_hourglass`, `arch_ink`, `arch_key`, `arch_page`, `arch_quill`, `arch_scroll`, `arch_seal`, `arch_shard`, and `x_anvil`, `x_crate_open`, `x_dumbbell`, `x_energy`, `x_friends`, `x_gold`, `x_ink`, `x_key`, `x_map`, `x_stamp`, `x_sword`, `x_ticket`, `x_trophy`.

The size matters later. Steam recommends 200x200 for the small item icon and 2048x2048 for the large one. Our art is below the small size for some items and a long way below the large size for all of them.

---

## 3. What is actually wrong, in numbers

**Junk**
- 63 of 148 loot items (43%) are junk. 51 of the 63 (81%) sell for 9 gold or less. The median is 3 gold.
- Selling the entire junk set once, all 63 kinds, brings **489 gold**. One +5 gear upgrade costs 3,360 gold and 26 parts (130 junk).
- Per find, junk adds about **1 gold** (0.86 to 1.09 depending on the place). Treasure adds about 4 to 5. A gear drop's sale anchor is 5 to 8 gold per find.
- 24.7% to 28.1% of all finds at the eight working places are junk. In a long day at a tier-1 place (20 second finds, double speed for the first 4 hours, 65% base rate, no speed bonuses) that is roughly **1,400 finds and 360 junk**. Those are my estimates from `rules.json`, not measured play.
- Junk takes **63 of the 155 stacks** the bag carries (63 junk, 84 treasure, 1 shard, 6 brews, 1 crate). The bag starts at 90 slots and costs 55,690 gold to grow to 210. When it is full, junk Smudge hasn't seen before is the one thing left behind.
- The bench treats all junk as the same. `spend()` in `js/game.js` uses the cheapest first, so the 8 rare junk items (25 to 50 gold) are never used for parts. The best jokes in the game (A Second, Smaller Ledger, Whale Song (Bottled), Deed to a Bridge) are only ever sold.
- Four junk items share a name with a treasure item: **Blue Swimmer Crab, The Good Stapler, Emu Feather, Tin of Bully Beef**. The junk Good Stapler is worth 30 gold and the treasure one 24.
- The "Sell spare treasure" button sells all junk in one tap. There is no choice to make.

**Gear**
- About 11% of finds are gear (8% to 14% by place). The mix is 27.8% common, 43.9% uncommon, 21.7% rare, 5.4% epic, 0.8% legendary, 0.3% absurd and 0.1% unhinged. On that tier-1 day it is roughly **150 gear drops, about 110 of them common or uncommon**.
- There is **no scrap or salvage**. A duplicate does nothing, and the only exit is the market. Gold is not a sink for it either.
- The 150 signature pieces only work for their own hero, but they drop whether or not you own that hero, and the in-game market refuses to list them. For a player without the hero they are dead weight.
- `fits()` in `js/game.js` only allows non-signature items of the matching slot. The general **weapon and charm slots can only take retired pieces**, because every new era set is three pieces (head, body, feet). I checked this against the item data and the code, but I have not played it.
- 300 of the 372 gear pieces can drop. The 72 retired ones cannot.

**What gold buys today:** gear polish (3,360 per piece), bag room (55,690 for all of it), ink pots (100 gold for 250 ink, 30 a day), profile frames (63,500 for all five), and market stakes. Gear and junk together make far more gold than the ways to spend it.

---

## 4. Fixes

Each one names the items it touches. Numbers are starting points.

### 4.1 Sort the 63 junk items into families

Keep every name, every joke and every icon. Change what the *inventory* holds.

When Smudge finds a junk item, the toast still says "Smudge found: Sock From No Particular Century", but it goes into a family pile ("Rags x14") instead of its own stack. The bag goes from 155 stacks to 99. Nothing needs new art.

| Family | Count | Which junk items |
|---|---|---|
| Fish | 9 | Sprat, Bream, Tiber Mullet, Whiting, Flathead, Blue Swimmer Crab, Herring, Cod, Arctic Char |
| Rags | 6 | Left Sandal, Sock From No Particular Century, Single Thong, Frozen Mitten, Lanyard From a 2014 Conference, Boot With a Spider In |
| Hardware | 19 | Cracked Amphora Handle, Slightly Cursed Teaspoon, Sunscreen Lid, Tourist's Waterproof Camera, Oar Fragment, Bent Hairpin, Empty Hip Flask, Loaded Dice, Jazz Record (Scratched), Glass Bead, Counterfeit Ducat, Dried-Up Highlighter, Mystery Key, Toner Cartridge (Empty), Box of 5,000 Staples, Bottle Cap, Spent Cartridge, Boomerang That Did Not Come Back, Crooked Spoon |
| Paper | 7 | Receipt in an Unknown Language, Tomorrow's Newspaper, IOU From "A Friend", Carnival Confetti, Wax Seal (Somebody Else's), Message in a Bottle (It Is a Bill), Witch's Shopping List |
| Larder | 10 | Fish Sauce (Aged 1,900 Years), Half a Sandwich, Cigar Stub, Guard's Lunch, Someone's Labelled Lunch, Tin of Bully Beef, Acorn, Toadstool (Do Not), Gingerbread Roof Tile, Lump of Ice Shaped Like Nothing |
| Bone and Feather | 4 | Small Dinosaur Tooth, Pigeon Feather, Emu Feather, Owl Pellet |
| Curios | 8 | Senator's Lost Toga Pin, A Second, Smaller Ledger, Whale Song (Bottled), Photograph of the Mayor at the Bar, Deed to a Bridge, The Good Stapler, Major's Resignation Letter, Wolf's Dentures |

The full list with places and sell values is in Appendix A.

**A "Lost Property" log.** The first time you find each of the 63, it is written in a log, like a collection page. Each place has 7 finds. Finish a place's page and you get a **title** (text only, like the ones that already exist). Finish all 9 pages and you get a card back. This keeps all 63 names and icons alive as a collection, costs no bag space, and is a "gotta find them all" hook. It is stored as one yes or no per find in the save, not as an item.

### 4.2 Give each family a real job

| Family | Job | Uses existing |
|---|---|---|
| **Fish** (9) | Cooking, as now. Add **bait**: 3 fish make a bait that gives better finds at a fishing place for an hour. Fish also feed cats and water-kin helpers (4.5). | `making.recipes` supper and feast; `isFish()` |
| **Rags** (6) | **Bandages.** A hero resting after a raid or ranked duel can be patched up with Rags instead of gold. Today waking a resting hero costs gold (`raids.patch_share`, `gold.patch_per_minute`). | Raid and duel rest rules |
| **Hardware** (19) | **Parts.** This becomes the main Tinkering input: 4 Hardware and 2 Rags make 1 part (instead of any 5 junk). Also the material for the new weapons and charms (4.4). | `scrap` recipe, `gear_up.parts` |
| **Paper** (7) | **Ledger claims and bounties** (4.6), and the Restoring recipe (Paper plus a little gold restores a missing cabinet piece). | `restore` recipe, contracts |
| **Larder** (10) | **Helper treats** (4.5) and Cooking. | `making`, crew |
| **Bone and Feather** (4) | Treats for dog and bird helpers, and a trim material for the bench-made charms (4.4). | crew, charms |
| **Curios** (8) | Never used up as material. Handed in as **bounties** (4.6) for something worth more than gold. | contracts, titles, shards |

This replaces "any 5 junk make a part" with recipes where the *kind* of junk matters. A fisherman and a burglar now come home with different things, which is the point of having eight places.

### 4.3 Salvage gear, and trade up

> **Changed by Dean's decision.** The trade-up below is now **three of a kind into the next tier, for materials only**, and gear never combines up. Better gear needs an extra ingredient that Claude chooses. Gear is sold for gold by rarity. The salvage part is not decided. The original text follows, kept so the reasoning is visible.

**Salvage.** Break a spare piece of gear into parts. Start by mirroring the upgrade table (`gear_up.parts` is 1, 2, 4, 7, 12): common 1, uncommon 2, rare 4, epic 7, legendary 12. Absurd and unhinged are not salvageable, so the top stays a chase. That makes a duplicate worth something every time, and the two tables already balance against each other.

**Trade up (original version, now replaced by three of a kind for materials).** Five spare pieces of one rarity become one random piece of the next rarity: 5 common to 1 uncommon, 5 uncommon to 1 rare, 5 rare to 1 epic. It stops at epic. Natural drop ratios between neighbouring tiers are 1.6, 2 and 2.5 to one, so five-to-one is deliberately worse than farming. It is a sink, not a shortcut. Steam supports exactly this as an exchange formula, and its own example is "recycle five common into one special" (`rarity:common*5`).

Both are also the **only supply control** a Steam gear market has. Without them, 110 common and uncommon drops a day per player pile up.

### 4.4 Fill the empty weapon and charm slots with crafted pieces

Add **12 bench-made items**: a weapon and a charm for each of the six material families (not Curios). They are made at the Tinkering bench from family materials plus parts. Give them the rare stat budget (14, from `gear.budget`), keep them **account-bound and not marketable**, and let them be polished like other gear.

This fixes the empty slot for new players, gives Hardware, Rags and Bone and Feather a purpose that is not "turn into a part", and does not compete with the 72 retired pieces, which stay the high-end option. The new items are the only new art in this fix (12 images).

### 4.5 Feed the helpers

Smudge's three crew slots are filled by heroes who each belong to a kin group (`duel.kins`: dogs, cats, birds, small, weasels, hoofed, water, odd). A hero in the crew can be given a treat from a family pile. For example (an example, not a rule):

- Cats and water kin: Fish
- Dogs: Bone and Feather and Larder
- Birds, small and hoofed kin: Larder
- Weasels: Hardware (shiny things)
- Odd: Paper

A fed hero gets "Fond of you" progress. Each of three levels gives one extra chatter line (`data/chatter.json` has 5 lines and 2 replies per hero today) and a tiny capped bonus, say +1% speed per level for that hero. A fed hero is also the cheapest way to see more of a character's voice, which suits a game that is built on characters.

### 4.6 Curios and Paper become bounties

The 8 rare junk items were clearly written as jokes with a story behind them, and each belongs to a place that has heroes:

| Curio | Place | Natural owner (my suggestion) |
|---|---|---|
| Senator's Lost Toga Pin | dock | Gaius Marcellus |
| A Second, Smaller Ledger | rift | Smudge and Tobias (lore; check `docs/lore-brief.md` first) |
| Whale Song (Bottled) | fjord | Bjorn, or the Antlered Deep |
| Photograph of the Mayor at the Bar | speakeasy | Big Tony's Boys |
| Deed to a Bridge | vault | The Doge's Nephew |
| The Good Stapler | closet | Kevin, or Brenda |
| Major's Resignation Letter | outback | General Emu, or the Emu Vanguard |
| Wolf's Dentures | Black Forest | Morwenna |

Hand one in at the right place and it becomes a **claim**: a small reward that is not gold (for example a card shard, a crate, a title, or a line from the character who wanted it back). The rare junk items find a home, and the jokes get a payoff.

Keep the idea small. I would not build a whole quest system for it.

### 4.7 Cut and tidy (almost nothing)

- Cut **no items**. Junk names are cheap to keep, and the Lost Property log gives them a reason to exist.
- Rename the four junk items that share a name with treasure, for example "The Good Stapler (Disputed)" and "Blue Swimmer Crab (Small)".
- Consider **lowering the junk share a little** (junk is 6 common items at weight 6 in each place's table, against treasure commons at weight 20). If junk now has a job, one in four may be fine, so I would test before cutting.
- My own `docs/ideas/card-abilities.md` has a **Pack Rat quirk** ("expeditions have a 6% chance to bring back one extra junk item"). With this proposal it should give one extra *family pile* instead. See section 8.

### 4.8 What I would not do

- **No quirk or polish re-rolls for shards.** It weakens trading (I said the same in `card-abilities.md`).
- ~~**No junk-to-ink conversion.** Ink gates summoning, and that is the pacing of the whole game.~~ **Withdrawn.** Claude proposed it in `docs/economy-loot.md`, Dean chose it, and my reply `grok-reply-economy-loot.md` says how I would keep it from breaking the pacing: ink equal to the sell price, one button, and ground ink left out of the Inky lane.
- **No selling junk to a "scrap dealer" for gold as the main use.** It is the problem we are trying to fix.

---

## 5. Steam

### 5.1 What should be tradable and marketable

The in-game market plan in `PLAN-CITY-DUELS.md` section 4.1 lists about 530 sellable things, including all 63 junk kinds. I would not do that on Steam. Rule of thumb: **marketable means "a player would want to look at this one on a shelf."**

| Group | Count | Tradable | Marketable | In the Steam backpack |
|---|---|---|---|---|
| Gear at epic and above (signature 63, era 36, retired 30) | 129 | yes | **yes** | yes |
| Gear at rare (signature 42, era 41, retired 9) | 92 | yes | later, once prices look healthy | yes |
| Signature gear at uncommon | 45 | yes | no | yes |
| Era and retired gear at common and uncommon | 106 | yes (so sets can be finished with friends) | **no** | yes |
| Treasure at rare and epic | 26 | yes | no | yes |
| Treasure at common and uncommon | 58 | no, account-bound | no | game only |
| Card shards, tonics, potions, crates | 8 | no | no | game only |
| Bench-made weapons and charms | 12 | no, account-bound | no | game only |
| Junk (63 kinds, in 7 piles), parts and other materials | 7 piles + materials | no | no | not in Steam at all |

Marketable at launch: 129. All of rare and above: 221.

Reasons:
- **Commons and uncommons are the flood** (about 110 a day per player, section 3). A $0.03 listing is not a market, it is noise. Steam's minimum fee is $0.01 and the Steam fee is 5%, so on a very cheap sale the fee is a big share of the price.
- **Junk and materials do not belong in Steam inventory.** Junk is a quarter of all finds. Granting each one to Steam is a lot of calls and clutter for something nobody will trade. Keep them in our own database. If any must exist as Steam items, Steam has `game_only` (hidden from the backpack) and `auto_stack`. I have **not** checked Steam's rate limits on grants, so that needs looking at.
- **Signature gear should be tradable.** It drops for heroes you may not own, and today you cannot trade it, so it is dead weight. On Steam it becomes "I'm selling Kevin's stapler, I want Marco's bike pump", which is the best use of trading in the game.
- **Retired gear is finite supply**, so it is the best market item. Epic and above are marketable at launch.

### 5.2 Steam facts that change the design

All from the Steamworks docs and Steam Support unless I say otherwise.

1. **Per-copy properties are wiped when an item is traded**, and they are not shown on the Market. The doc page "Steam Inventory Item Dynamic Properties" says so directly. That matters for two things:
   - **Gear polish (+1 to +5).** Today it is stored per item id in the save (`S.gearLv`), not even per copy. On Steam it would vanish on trade. The existing rule "gear must be unworn and not upgraded to sell" (`PLAN-CITY-DUELS.md` 4.1) **cannot be enforced** on Steam, because players trade in Steam's own screen. Two ways out: **(a)** attach polish to the hero's slot instead of the item (tuning belongs to the hero, the piece stays clean and the market price stays clean), or **(b)** accept that trading resets polish and say so on the item. I prefer (a). **Dean chose (a).** Upgrades stay on the hero's slot.
   - **Quirks on cards** (my `card-abilities.md`). Claude's `docs/card-system.md` section 8 left this open. The Steamworks docs say a per-copy property would be cleared on trade. So a quirk that "follows the card when it is traded" does not work as a dynamic property. If a visible per-copy difference is wanted, make it a **separate item definition** (a foil version, say), which shows up on the Market as its own listing.
2. **Exchange formulas** let Steam itself consume materials and grant the result in one step, including tag-based recipes ("any 5 of rarity:common"). Salvage and trade-ups (4.3) can run there with no server trust problem.
3. **Rarity can be shown without baking it into the art.** Each item definition has `name_color` and `background_color`. This fits `docs/direction-cards.md` section 3, which says never to bake a frame into a picture.
4. **Market fees.** Steam takes 5% (minimum $0.01). Some games add a game fee on top, and Counter-Strike 2, Dota 2 and Team Fortress 2 use 10%. I could not confirm what a new game sets or whether we can set one, so check in Steamworks. Market money is Steam Wallet only and cannot be withdrawn, so we should never promise cash.
5. **Holds.** An account without the Steam Guard Mobile Authenticator for the last 7 days can have items held for up to 15 days when it trades or lists. Items bought in-game or on the Market are not tradable or marketable until the date shown on the item. To sell on the Market at all, an account needs a purchase older than 7 days and Steam Guard on for 15 days. So "the 7-day hold" is really a few overlapping rules, mostly hitting new accounts.
6. **Grants need a trusted server.** A game client cannot be trusted to hand out specific items, so drops have to be granted from our server with the publisher key. That matches the server-side rolls the game already uses (`supabase/os2_server_rolls.md`).
7. **Worn gear can leave.** A player can trade or list a piece in Steam while a hero is wearing it. The game has to treat the Steam inventory as the truth and quietly unequip.
8. **Random items for wallet money is regulated territory.** `docs/direction-cards.md` section 6 already flags loot boxes. Salvage and trade-ups are random-in, random-out, so they need the same look before launch.

### 5.3 Two markets, one rule

> **Decided by Dean.** The in-game gold market is built now. Steam comes later. The repo already holds a first version of the gold market (`PLAN-CITY-DUELS.md` section 4.1, and the market tab in `js/game.js`, 10 stall spots and a 5% fee). Dean's rules change three things in it, which are listed in `decisions-2026-11-28.md`.

`PLAN-CITY-DUELS.md` 4.1 plans a **gold market inside the game**. A Steam market is a second one. I would pick by item: anything marketable lives on Steam, and anything tradable but not marketable (era commons, rare treasure) trades through the in-game gold market or friend trades. Gold must never be buyable or sellable for real money, as that doc already says.

---

## 6. Art: which loot deserves the Scenario treatment

Short answer to Dean's question: **yes for anything on the market, a smaller yes for materials, and mostly no for junk.**

The existing icons are decent and already consistent, and they work fine in the game at 128 to 160px. They do not work as Steam listings. A listing shows a large icon, and the art *is* the product. Steam recommends 2048x2048 for it. Several items are 128px.

I have **not** looked up Scenario's costs, and I will not guess at them. What a generation, an upscale and a background removal cost, and what the yearly plan includes, all need checking before the plan is final.

### 6.1 The tiers

| Tier | What | Images to ship | How |
|---|---|---|---|
| **A: showpieces** | Epic and above gear: signature 63, era 36, retired 30 | **129** | One-of-a-kind, picked from several candidates each. Large icon at 2048. These are the listings people see first. |
| **B: standard** | Rare gear (92) plus signature uncommon (45) | **137** | One pass from the trained style model, pick the best of two. 2048. |
| **C: keep and upscale** | Era and retired common and uncommon gear (not marketable) | **106** | Keep the current look. Clean up and upscale to at least the 200px small-icon size (and a large version if the backpack needs it). |
| **D: materials and new items** | 7 family piles, bench-made weapons (6) and charms (6), parts, a small set of bench icons | **about 22** | A consistent icon set, made together in one batch so they match. |
| **E: treasure trophies** | Rare and epic treasure (15 + 11) | **26** | Refresh at higher resolution, since these are the cabinet's pride and tradable. |
| **F: curios** | The 8 rare junk items | **8** | They are about to carry bounties, so give them proper art. |
| **G: the rest** | 58 common and uncommon treasure, 55 common and uncommon junk | **0** | Keep what exists. |

**New polished images: about 322** (129 + 137 + 22 + 26 + 8), **plus 106 upscales**, about **430 in all**.

Candidates multiply that. If I allow 3 to 4 tries for each tier A piece and 2 for tier B, that is roughly 650 to 800 generations for tiers A and B alone, before upscales, clean-up and the smaller tiers. That is a planning number, not a cost.

If Dean adds a **foil version** of each tier A piece as its own Steam item (a real way to get visible rarity differences that trade well), that is 129 more.

### 6.2 Notes for whoever drives it

- **Train on the existing 527 icons.** They are the best description of the house style we have. A style model that matches them keeps the new art consistent with the old.
- **Transparent background, no frame.** Rarity comes from Steam's name and background colours, as above.
- **Make the three pieces of an era set together.** Head, body and feet for one hero should look like one outfit. Use that hero's palette. Signature pieces should be recognisably *that character's*.
- **Do the 12 bench-made items and 7 family icons first.** They are small, they set the look of the materials, and they are needed before anything else on the loot side can ship.
- **Do tier A in the order the market will open.** Retired epic and above first, since they cannot be remade once sold.
- **Open question for Dean:** should gear appear as a small *card* (with a frame template) or as a plain *icon*? Icons are cheaper. The art for both can be the same square object on transparent, since frames are drawn live, but the card version means checking how the item looks at 2.5 by 3.5.

---

## 7. A first order of work, if this is liked

1. Sort junk into families in the data (no art, no Steam). Add the Lost Property log.
2. Make the family recipes, bandages and treats. Run the numbers through a simulation first. I have not.
3. Add the three of a kind combine for materials, and gear sold for gold by rarity. Do these before opening the market to cards. (Gear salvage is not decided.)
4. Make the 12 bench-made weapons and charms, and their icons.
5. ~~Decide polish.~~ Decided: it stays on the hero's slot.
6. Define the Steam item list from the table in 5.1, with the large icons for tier A.
7. Generate the art in the order in 6.2.

---

## 8. Where this touches other files

- **`docs/card-system.md` section 8 (open question on quirks).** I looked it up. Per-copy dynamic properties are cleared on trade and are not shown on the Market (see 5.2). I am not disagreeing with that file, only answering its open question.
- **`docs/ideas/card-abilities.md` (my own, on the branch).** The **Pack Rat** quirk adds an extra *junk item*, which under this proposal should be an extra *family pile*. The "quirk follows the card when it is traded" line is wrong for Steam as written. I would fix both in a later edit to my own file, not here.
- **`PLAN-CITY-DUELS.md` section 4.1.** I disagreed on two points: the market lists all 63 junk kinds as sellable (I would keep junk off every market), and the rule "gear must be unworn and not upgraded to be sold" cannot be enforced on Steam. **Dean has since ruled on both for the in-game market:** anything useful can be sold (so the junk point is his call, not mine), and gear is taken off automatically when listed, which replaces the "must be unworn" rule. I have not edited that file.
- **`docs/direction-cards.md` section 6.** Fully consistent. Dean has said everything stays as cards that can be traded on Steam. My only suggestion is that "everything" is read as "everything a player would trade", and that junk and materials live in our own database.
- **`docs/direction-cards.md` section 6 (cosmetics are sold directly).** Section 4.1 hands out a title and a card back for the Lost Property log. I deliberately did not give out Smudge hats as rewards, because that would compete with what Dean wants to sell.
- **`PLAN.md` "Loot" section.** It already notes "Gold needs more to spend on". This proposal gives gold fewer jobs (junk and spare gear no longer turn into gold) and gives parts, materials and trade-ups more.

### Questions for Dean
1. Should marketable start at epic and above (129) or rare and above (221)? **Still open.**
2. ~~Polish on the hero's slot or on the item?~~ **Answered: hero's slot.**
3. Should signature gear be tradable on Steam, even though it only works for its own hero? **Still open.**
4. Gear as a card or as an icon in the Steam backpack? **Still open.**
5. Is anything from the older `os_` economy still live? **Still open (for Claude, who knows the database).**

---

## Appendix A: where each junk item goes

Every junk item once, with its sell value today. Family counts: Fish 9, Rags 6, Hardware 19, Paper 7, Larder 10, Bone and Feather 4, Curios 8. That adds to 63.

| Item id | Name | Rarity | Gold | Drops at | Family |
|---|---|---|---|---|---|
| j_dock_1 | Sprat | common | 2 | dock | Fish |
| j_dock_2 | Bream | common | 3 | dock | Fish |
| j_dock_3 | Tiber Mullet | common | 4 | dock | Fish |
| j_dock_4 | Left Sandal | common | 1 | dock | Rags |
| j_dock_5 | Cracked Amphora Handle | common | 2 | dock | Hardware |
| j_dock_6 | Fish Sauce (Aged 1,900 Years) | common | 9 | dock | Larder |
| j_dock_7 | Senator's Lost Toga Pin | rare | 25 | dock | Curios |
| j_rift_1 | Sock From No Particular Century | common | 1 | rift (any place) | Rags |
| j_rift_2 | Half a Sandwich | common | 2 | rift (any place) | Larder |
| j_rift_3 | Receipt in an Unknown Language | common | 1 | rift (any place) | Paper |
| j_rift_4 | Tomorrow's Newspaper | uncommon | 15 | rift (any place) | Paper |
| j_rift_5 | Small Dinosaur Tooth | uncommon | 12 | rift (any place) | Bone and Feather |
| j_rift_6 | Slightly Cursed Teaspoon | common | 6 | rift (any place) | Hardware |
| j_rift_7 | A Second, Smaller Ledger | rare | 50 | rift (any place) | Curios |
| j_bondi_1 | Whiting | common | 2 | bondi | Fish |
| j_bondi_2 | Flathead | common | 3 | bondi | Fish |
| j_bondi_3 | Blue Swimmer Crab | common | 5 | bondi | Fish |
| j_bondi_4 | Single Thong | common | 1 | bondi | Rags |
| j_bondi_5 | Sunscreen Lid | common | 1 | bondi | Hardware |
| j_bondi_6 | Tourist's Waterproof Camera | uncommon | 12 | bondi | Hardware |
| j_bondi_7 | Message in a Bottle (It Is a Bill) | uncommon | 20 | bondi | Paper |
| j_fjord_1 | Herring | common | 2 | fjord | Fish |
| j_fjord_2 | Cod | common | 4 | fjord | Fish |
| j_fjord_3 | Arctic Char | common | 6 | fjord | Fish |
| j_fjord_4 | Frozen Mitten | common | 1 | fjord | Rags |
| j_fjord_5 | Lump of Ice Shaped Like Nothing | common | 1 | fjord | Larder |
| j_fjord_6 | Oar Fragment | common | 3 | fjord | Hardware |
| j_fjord_7 | Whale Song (Bottled) | rare | 30 | fjord | Curios |
| j_speakeasy_1 | Bent Hairpin | common | 1 | speakeasy | Hardware |
| j_speakeasy_2 | Cigar Stub | common | 1 | speakeasy | Larder |
| j_speakeasy_3 | IOU From "A Friend" | common | 2 | speakeasy | Paper |
| j_speakeasy_4 | Empty Hip Flask | common | 4 | speakeasy | Hardware |
| j_speakeasy_5 | Loaded Dice | common | 8 | speakeasy | Hardware |
| j_speakeasy_6 | Jazz Record (Scratched) | common | 6 | speakeasy | Hardware |
| j_speakeasy_7 | Photograph of the Mayor at the Bar | rare | 35 | speakeasy | Curios |
| j_vault_1 | Carnival Confetti | common | 1 | vault | Paper |
| j_vault_2 | Glass Bead | common | 2 | vault | Hardware |
| j_vault_3 | Pigeon Feather | common | 1 | vault | Bone and Feather |
| j_vault_4 | Wax Seal (Somebody Else's) | common | 3 | vault | Paper |
| j_vault_5 | Guard's Lunch | common | 4 | vault | Larder |
| j_vault_6 | Counterfeit Ducat | common | 7 | vault | Hardware |
| j_vault_7 | Deed to a Bridge | rare | 40 | vault | Curios |
| j_closet_1 | Dried-Up Highlighter | common | 1 | closet | Hardware |
| j_closet_2 | Mystery Key | common | 1 | closet | Hardware |
| j_closet_3 | Toner Cartridge (Empty) | common | 2 | closet | Hardware |
| j_closet_4 | Lanyard From a 2014 Conference | common | 2 | closet | Rags |
| j_closet_5 | Someone's Labelled Lunch | common | 5 | closet | Larder |
| j_closet_6 | Box of 5,000 Staples | common | 6 | closet | Hardware |
| j_closet_7 | The Good Stapler | rare | 30 | closet | Curios |
| j_outback_1 | Bottle Cap | common | 1 | outback | Hardware |
| j_outback_2 | Emu Feather | common | 2 | outback | Bone and Feather |
| j_outback_3 | Spent Cartridge | common | 1 | outback | Hardware |
| j_outback_4 | Tin of Bully Beef | common | 4 | outback | Larder |
| j_outback_5 | Boot With a Spider In | common | 3 | outback | Rags |
| j_outback_6 | Boomerang That Did Not Come Back | common | 8 | outback | Hardware |
| j_outback_7 | Major's Resignation Letter | rare | 35 | outback | Curios |
| j_blackforest_1 | Acorn | common | 1 | blackforest | Larder |
| j_blackforest_2 | Toadstool (Do Not) | common | 2 | blackforest | Larder |
| j_blackforest_3 | Owl Pellet | common | 1 | blackforest | Bone and Feather |
| j_blackforest_4 | Crooked Spoon | common | 2 | blackforest | Hardware |
| j_blackforest_5 | Witch's Shopping List | common | 4 | blackforest | Paper |
| j_blackforest_6 | Gingerbread Roof Tile | common | 9 | blackforest | Larder |
| j_blackforest_7 | Wolf's Dentures | rare | 30 | blackforest | Curios |

The splits are my judgment calls (is a cigar stub Larder or Paper, is a Lump of Ice Larder or Hardware?). They are easy to move because only the family tag changes.

## Appendix B: how I got the numbers

Nothing here was committed or run in the game. Counts come from loading `data/rules.json` (`items`, `places`, `gear`, `loot`, `gear_up`, `making`, `bag`, `frames`) and tallying. Drop shares are each item's weight divided by its place table's total weight, with no luck bonus. The "long day" figure is 3,600 seconds divided by the tier-1 find time of 20 seconds, times the 65% base rate, over 7.8 effective hours (4 hours at double speed plus 4 at normal), which gives about 1,400 finds. Icon sizes were read from the files in `assets/v2/loot`. Behaviour of the bench, bag, selling and gear slots was read from `js/game.js` (`spend`, `stock`, `give`, `fits`, `tradable`, the sell handler), not played.

---

## Update, later on 28 Nov: Claude's `docs/economy-loot.md`

Claude's `docs/economy-loot.md` (commit c029f00, after the commit this file was written against) proposes that junk grinds into ink, plus a one-press convert button and dropping fewer commons. It overlaps this file. My answers are in `grok-reply-economy-loot.md`. In short:

- Ink is a good universal verb and I would keep it next to the six families. Claude's ranked options (three of a kind, expedition fuel, feed Smudge) match my gear trade-ups, family jobs and helper treats.
- I disagree with "one verb: sell". Junk already has bench jobs, but all 63 items share them.
- I could not find any code that reads `loot.weight`, so "drop less" should cut junk in each place's table.
- Steam: per-copy dynamic properties are cleared on trade, so quirks need a tag or a separate item (see `grok-reply-card-system.md`).
