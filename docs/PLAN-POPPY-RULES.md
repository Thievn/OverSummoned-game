# Plan: switch the game to Poppy's rules

Date: 6 Dec 2026. Status: **steps 1 and 2 built on the branch (preview only).** Steps 3 on wait their turn.

## Where Poppy's rules are

The 66-page PDF never reached the repo or Google Drive (Drive only has her older 21 Nov
"OverSummoned Bible", which is a different game shape: squads, the Descent, Aldermere). What we
do have is her full card design, which is almost certainly the same material as the PDF:

- `docs/ideas/card-abilities.md`: the system (modes, ability types, keywords, traits, which stats a
  card carries, helper lanes, level unlocks, quirks, gear synergies).
- `docs/ideas/card-abilities-roster.md`: all 50 heroes written out.
- `game-assets/characters/<id>/character.json`: her per-hero numbers.
- `data/card-abilities.json` and a review (on the `smudge-2d-cosmetics` branch, 29 Nov): the
  roster turned into data and checked. 211 scaled numbers, zero wrong.

I checked all three sources against each other today: **0 differences across 50 heroes** in stats
and mode grades. Her duel costs (2 to 8 by rarity) already match the live game.

**If the PDF has anything beyond this (economy, pacing, loot odds, prices), please attach it to the
chat.** I'll save it to `docs/ideas/` and fold it in. Everything below works from what we have.

## What changes for players, in steps

Each step goes to a preview link first. Nothing goes live without your OK.

### Step 1: her stats and Power on every card (small, safe)

- Every hero gets Poppy's numbers. Attack, Defense and Health on every card. **Speed on 29 cards,
  Luck on only 12.** The points from a dropped stat move into the other three.
- Power = Attack + Defense + Health, as now. The average goes from about 53 to 63. It's display
  only, so nobody gets stronger.
- A hero's own trinket can switch on Speed for a card that lacks it. Luck only through the two
  "Lucky" trinkets (Florida Man, Maya).
- Cards in the game look like the landing cards: cost pill, only the carried stats, the four grade
  chips (Duel, Raid, Farm, Helper) with the hover and tap pop-ups, the signature line.

What it does to farming (measured): average crew Speed barely moves (16.4 to 15.1). Average Luck
halves (16.9 to 8.0) because 38 cards stop carrying it, but the best luck cards keep theirs. A
player whose crew is all no-luck cards finds rare loot a bit less often. That is her intent: luck
becomes something you chase.

In duels a card with no Speed scores 0 on a Speed call and always plays second. Before shipping
I'll run the duel simulator (`rules/sim_duel.mjs`) and check no stat is called under 15% or over
25% of turns and no move wins more than 70% of decks, as she asks.

No database change. The server doesn't hold hero stats; it only caps the luck it's sent.

### Step 2: helper lanes (Smudge's crew)

- Each hero feeds one of five lanes: Haste, Fortune, Inky, Scholar, Double Haul.
- Inside a lane the best helper counts 100%, the second 60%, the third 30%.
- Caps: Haste 60%, Fortune 60%, Inky 40%, Scholar 40%, Double Haul 30%. The 75% crew cap stays.
- The crew picker shows each hero's lane and what they add.

This touches the job maths in `js/game.js` and the desktop pet. Both must give the same numbers,
so the pet gets the same change and I'll test that the web game and the pet agree.

### Step 3: duel abilities in her words, level 3 and level 7

- The signature ability is the existing duel move (same effect, her plain wording). Already true.
- **Level 3:** every number in the signature goes up by half, rounded up.
- **Level 7:** a second ability per hero. This is new engine work. Each one is written as data and
  run through the duel simulator before it ships.
- **Level 10:** the awakened ability replaces the signature.

### Step 4: expeditions (Farm)

Each hero changes what their expedition brings home, how fast, or how often it finds something
special. Mostly small, one number per hero.

### Step 5: raids (the big one, decide separately)

Her five raid keywords (Breach, Brace, Plunder, Patch, Second Look) cover 20 heroes. The other 30
have their own effects: revives, skipping a room, scouting, guaranteed crits, last-round timing.
That's real per-hero code. I'd build the five keywords first and the 30 one-offs in batches.

### Step 6: traits and tribal combos

20 traits, 1 or 2 per card. Matching traits on a team switch on a combo. Only the best combo
counts.

### Step 7: quirks (needs a database change, so your approval)

Each copy rolls one small quirk the first time it's opened, and it travels when traded. This needs
a new column on the server's card copies, so it's a **database change you approve first**. Open
question from Poppy, still open: whether Steam's inventory can carry a per-copy quirk. If not,
quirks stay web-only.

## Decisions (Dean, 6 Dec)

- Follow Poppy's rules for the game's maths and cards.
- **Pixel Pam and Bjorn move up to uncommon** (her rule: commons get a Passive level 7).
- **Smudge levels through the shard points we already have.** He never gets duplicates, so each shard
  spent on him counts as one copy toward his next level (the same table as every other card: level 10
  after 45). One shard comes from every duplicate summon, and weekly contracts and raids pay shards too.

## Step 1: done on the branch (6 Dec)

- `rules/build.py` now takes each hero's stats from Poppy's `character.json`. A stat a card does not
  carry is 0. Pam and Bjorn's numbers are scaled up from common to the uncommon budget, same shape.
  Bjorn's era gear keeps its old rarity, so the server's item list does not change.
- Cards in the game: cost pill, only the stats the card carries (no crit tile without Luck), and the
  four grade chips. Point at a grade (or tap it on a phone) to see what the card does in that mode.
  Data: `tools/poppy_faces.py` adds cost, grades and mode texts to `data/card-faces.json`.
- Gear can't add a stat the card does not carry, except the hero's own trinket (Speed; Luck only
  through a "Lucky" trinket). Training buttons only show the stats a card carries. In duels a missing
  stat is 0 however much it was trained.
- Hero pages show only the stats a card carries.
- Fixed in passing: on phones, tapping a tooltip on a card (gear slots too) showed it and hid it at once.

**Duel simulator** (10,000 duels a test, seed 12345):

| | Live today | Poppy's stats | Poppy's stats + rare trim |
|---|---|---|---|
| Marks passed | 18 / 18 | 16 / 18 | 17 / 18 |
| Rare-only deck vs mixed (copper) | 52.9% | 57.2% (mark 55%) | 54.7% |
| Every stat called 15 to 25% of turns | pass | pass | pass |

The rare trim: rare cards count about 2% less in duels only (`SCALE_TRIM` in `rules/duel.py`). The
numbers printed on the cards don't change. The one remaining miss was "captaincy is even": one hero
(Gorm) flagged. On two other seeds it passed, and today's live numbers miss the same check on seed 777
(two heroes), so it is noise in that test, not a Poppy problem.

One real, small change: swapping two cards mid-duel helps a little less (+1.6% to +3.7% across seeds,
and +0.0% on one seed, against +2.8% to +4.1% live). Worth watching, not worth blocking on.

Desktop pet: `desktop-pet2/rules.json` is an old copy (27 Nov) and was already out of date before
this. The live pet reads the site's rules, so it gets the new stats with the site.

## Step 2: helper lanes, done on the branch (6 Dec, overnight)

- Every hero in Smudge's crew feeds one lane from Poppy's file: Haste (12 heroes), Scholar (10),
  Fortune (10), Inky (10), Double Haul (8). Speed still adds to Haste and Luck to Fortune.
- In each lane: best helper 100%, second 60%, third 30%, then the cap (Haste 60%, Fortune 60%, Inky
  40%, Scholar 40%, Double Haul 30%). At card level 3 a helper's number goes up by half, rounded up.
- Chad's Hodl also takes 3% speed off (5% at level 3), as written.
- The data comes from `character.json` through `rules/build.py` (`lanes` and `helpers` in the rules).
- The crew panel shows each hero's helper line and a "Together" line with the crew's totals. The crew
  picker shows each hero's lane and number on the card.
- **One choice I made:** Poppy says gear counts toward the lane caps. I kept gear, mastery, perks and
  tonics outside the lanes, so nothing a player has already earned gets cut. The existing overall
  speed curve still limits the total. Easy to change if you'd rather follow her exactly.
- **Not built yet:** Maya's "crew rest 5% faster", Slapton's "crew feel fresh 5% longer" and Florida
  Man's "one in ten is a surprise". Each is a second effect on one card; they come with step 4.
- The desktop pet doesn't use the crew (it has its own keystroke maths), so nothing changes there.

Old vs new crew bonus (level 1 cards, no gear):

| Crew | Old faster | Old loot | New |
|---|---|---|---|
| Zorp, Emu, Jazzmin (fast) | 70% | 47% | faster 60%, loot 31% |
| Raspawtin, Eagleton, Zorp (lucky) | 60% | 102% | faster 53%, loot 60% |
| Kevin, Marco, Chad (commons) | 23% | 24% | faster 20%, loot 28%, skill xp 5% |
| Zorp, Joost, Bella (mixed) | 41% | 65% | faster 36%, loot 53%, ink 8% |
| Tut, Gaius, Bjorn (tanks) | 13% | 16% | faster 4%, ink 8%, second find 6% |

**One thing to check on the server:** the game sends the server a "chance of a second find" with each
haul. With Double Haul helpers that can now reach 30% on top of the Double Haul perk (up to 20%). I
can't read the server's roll function from here (it isn't in the repo, and my database access is
read-blocked), so I don't know if it caps that number. If it does, the extra finds are just cut
down to its cap; nothing breaks.

## Smudge, card 51 (starter legendary)

Poppy's note and art are now in the repo: `docs/ideas/2026-12-05-smudge-card-51.md` and
`art/ref/poppy-2026-12/smudge-card-51/` (brought over from `poppy/smudge-card-51`, commit a1f46ec).
There is no separate stat rule book; she used our own `hero_stats()` in `rules/build.py`.

**Checked:** I re-ran `hero_stats("smudge", "legendary", support)` myself and got the same
ATK 12 / DEF 27 / HP 33 / SPD 25 / LCK 17 (total 114). Her gear numbers match `spread()` with the
legendary budget of 32. Duel cost 6, the same as every legendary.

**Final numbers: ATK 15, DEF 27, HP 30, SPD 25, LCK 17** (total 114, Power 72, crit 5.7%).
ATK 12 sat below every other legendary (lowest is Tut at 15). Moving 3 points from Health to Attack
keeps the total and keeps him a support, not a duel carry. These are hand-set, so `build.py` gets
an override for Smudge rather than his seeded roll.

He keeps all five stats, like Cleocatra. If step 1 (Poppy's "Luck on only 12 cards") goes ahead,
that's worth a second look: a free Luck card for everyone makes Luck less of a chase. I'd still
keep it, since his 17 is mid-range and he's the face of the game.

Skill as Poppy wrote it: Stamp of Approval, Lift 3 in duels (below Cleocatra's 4), Fresh Ink in
raids (one fallen hero back at 20%), expeditions 5% sooner, Scholar helper 6% / 9%.

**What building him needs:**

- `rules/content.py`: his entry and three gear pieces (names are placeholders: Ledger Stamp,
  Tobias's Old Hood, Hood Snacks). New fields `starter`, `tradeable: false`, `sellable: false`.
- He must never come out of a summon, and never show on the market, the sell screen, shards or
  Steam. The game code checks those three fields.
- **Database change (your approval first):** add `smudge` and his three gear pieces to the server's
  item list, give every account the card (new and existing players), and refuse any trade, sale or
  shard on it on the server, so it can't be done by editing the page.
- **Levelling (decided 6 Dec, replaces shards):** his card level follows your Summoning skill level.
- **Art.** The card art is a finished piece by Poppy, approved by you. The idle, open glint (once,
  when the card is opened), back idle and tap animations go in as she specced. Her GIFs are 4.6 to
  14.8 MB each, so in the game I'd use her small sprite strips (40 to 170 KB) on top of the frame.
  Hero page: built by `tools/build_pages.py` like the others.

## Two of her cards break her own rule

Her rule: common cards get a Passive level 7. Pixel Pam (common) has a Triggered one, and Bjorn
(common) has an Activated one. Either move those two cards up a rarity, or change the rule so
commons may be Triggered. Your call; it's two cards.

## Order and size

| Step | Size | Database | Risk |
|---|---|---|---|
| 1. Stats, Power, card faces | small | none | low; simulator check first |
| 2. Helper lanes | medium | none | web and pet must match |
| 3. Level 3, 7, 10 duel abilities | medium | none | simulator check per ability |
| 4. Expedition effects | small | none | low |
| 5. Raids | large | none expected | 30 one-off effects |
| 6. Traits and combos | medium | none | balance |
| 7. Quirks | medium | **yes** | Steam question |

I'd do 1 and 2 together (so farming feels the same on the day stats change), then 3, then 4. Raids,
traits and quirks after you've played with the first three.

## Questions for Dean

1. **Database change for Pam and Bjorn (needs your OK):** the server's summon list still has them as
   common. One line, in `supabase/migrations/20261206090000_os2_pam_bjorn_uncommon.sql`:
   `update public.os2_item set rarity = 'uncommon' where kind = 'hero' and id in ('pam', 'bjorn');`
   Pam may not be on the server's list at all (only Bjorn shows up in our migration files); if so the
   line just skips her.
2. Steps 1 and 2 are on the preview. Gear inside or outside the lane caps (I kept it outside)?
3. Smudge: OK with ATK 15 / HP 30, and with the database change (every account gets the card; the
   server refuses to trade, sell or shard it)?
4. Is there anything in the 66-page PDF that isn't in the card design above? If so, attach it.

## Dean's answers (6 Dec, morning)

- Pam and Bjorn to uncommon: **approved and applied** (6 Dec, after Dean reconnected Supabase). Checked: both read uncommon.
- Smudge's card in the database: **approved**, ATK 15 / DEF 27 / HP 30 if the duel simulator agrees.
  On paper it fits: total 114 (other legendaries 108 to 116), ATK 15 ties Tut for lowest.
- Levelling: **decided: Summoning skill level.** He goes up as you summon. Proposed: card level = 1 + (Summoning level / 10),
  so level 3 at Summoning 20, level 7 at 60, level 10 at 90. Uses the highest Summoning level ever reached, so a
  rebirth doesn't knock him back down. Mapping waiting on Dean's OK.
- Gear and the lane caps: **open.** Gear can add about a third per hero on top of the caps (see below).
- Pixel Smudge work poses: Dean asked what this means; explained. Not priced yet.

## Rebirth taken out (Dean, 6 Dec)

Rebirth is switched off in the game (`rebirth.on: false` in `rules/build.py`). No button, no 99 toast, no reset.
Anyone who already reborn keeps their bonus. The landing page tile is replaced by a Crew tile; the roadmap lists
"Rebirth, done properly" under "After that". The server still accepts a rebirth the old way, but the game never sends one.

## Smudge: how he goes in (revised after reading the server, 6 Dec)

The server already refuses to trade, gift, sell or market any hero card, so nothing new is needed for that.
But if `smudge` is added to the server's hero list (`os2_item`, kind hero), the summon picks heroes at random from
that list, so he could come out of a summon. So:

- **Smudge stays off the server's hero list.** The game treats every account as owning him. No roster change,
  nobody can summon, call, trade or sell him. His card level follows the highest Summoning level reached.
- **His three gear pieces do go on the server** (`os2_item`, kind gear) and into the archive loot, like any
  hero's own gear.
- **Gear icons need art.** The game's loot icons are painted (glossy cartoon style), not pixel. `x_stamp.webp`
  already exists and suits the Ledger Stamp. The hood and the snacks need two new icons in the same painted style.
