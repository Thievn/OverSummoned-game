# Duels, version 2: the plan

Date: 10 Dec 2026
Status: **plan only. Nothing is built.** Waiting for Dean's OK on the game type (section 3) before
anything else is detailed or built. Written so another Claude (Opus) can build it from this file.
Replaces the duel rules in `PLAN-CITY-DUELS.md` (26 Nov) where the two disagree. The city, brackets,
duel marks, ratings and house rivals in that file stay.

---

## 1. What Dean asked for (10 Dec)

- Duels should be exciting to play and to watch, on a phone or a desktop.
- Easy to understand for someone who has never played a card game. You can see what you put down and
  what it does.
- The heroes come out of the cards and fight, with lots of animation, without the screen getting busy.
- Stats are clear when you look at your hand.
- The moves make sense for each hero.
- The maths holds up across rarities, card levels, training and gear.
- The current table (the winding trail copied from Cards, the Universe and Everything) isn't exciting.
- First decision: what type of card game this is.

## 2. What the popular card games do

Player numbers come from searches on 10 Dec 2026. The rules of Plants vs. Zombies Heroes, Inscryption,
Super Auto Pets, Hearthstone and Magic are from general knowledge, not checked today.

| Family | Examples | How it plays | Good | Bad for us |
|---|---|---|---|---|
| **Score compare** | Marvel Snap, our current Duels | Both players put cards down at the same time. Biggest number wins the spot. | Quick (about 3 minutes), nobody waits, works against a saved deck. | Nothing fights. It's numbers going up. This is why the current table feels flat. |
| **Rounds of total power** | Gwent (The Witcher), Shadowshaper Duels (Destiny: Rising) | Best of three rounds. Highest total wins a round. You can lose a round on purpose to save cards. | Clever bluffing. | Also just adding numbers. Slow. Needs a live opponent taking turns. |
| **Attack and block** | Magic, Hearthstone | Take turns. Play creatures, choose who attacks what. | Deep. Creatures really fight. | Long (10 to 20 minutes), lots of rules, hard for a beginner, and you wait for the other player. |
| **Active fighter and bench** | Pokémon TCG Pocket | One fighter up front, three on the bench. Knock-outs score points; first to 3 wins. | Simple. The biggest card game right now. | Still turn by turn, with a live opponent. |
| **Auto-battler** | Super Auto Pets, Hearthstone Battlegrounds | Build a team, then watch it fight on its own. | The fight is the reward. Works without a live opponent. | No choices once the fight starts. |
| **Lane battler** | Plants vs. Zombies Heroes, Inscryption | The table has lanes. Each fighter hits whatever stands opposite. If nothing is opposite, it hits the other player. | Anyone understands it in one look. Fights are real and easy to follow. | Needs short, clear animations or it drags. |

What the research says:

- **Marvel Snap** is built for phones: 12-card decks with no duplicates, six turns, about three minutes,
  both players play at once. Its designer cut everything that scares new players (fewer numbers, fewer
  card types). It still has around half a million daily players, slowly dropping. One review said its
  battles "needed more crunch", which is the same complaint Dean has about ours.
- **Pokémon TCG Pocket** is the biggest (about 960,000 daily players in July 2026). It shrank the paper
  game: 20-card decks, energy that arrives by itself, first to 3 points.
- **Gwent** is loved for its bluffing but is small now.
- **Auto-battlers:** writers agree the fun is building the team, and watching the fight is the payoff.
  It only works if the fight is quick and looks good.
- **New players** need simple cards first. Too many keywords too early drives them away.
- **Card levels that add power** are the most complained-about thing in mobile card games. Our brackets
  (which cap levels) already deal with this.

**Destiny: Rising's card game** (Dean meant this one) is called Shadowshaper Duels. From guides found on
10 Dec: 15-card decks, four rounds, and each round you place cards to end with a higher total power than
the other player. Cards weaken each other (for example "-2 power to the enemy cards next to it"). That
puts it in the "rounds of total power" family with Gwent. Heroes don't fight in it, so it has the same
weak spot as our current Duels. The full guide pages were blocked from here, so the board layout and turn
order are not confirmed.

## 3. Recommendation: a lane brawler with Snap's quick turns

Take the three things that work and leave the rest:

1. **From Marvel Snap:** both players choose at the same time, energy grows each round, small decks
   with no duplicates, three places on the table, a duel takes 3 to 4 minutes. This also means a duel
   works against a saved deck, with no waiting for a live opponent.
2. **From lane battlers and Pokémon:** the heroes actually fight. Each hero has health, and hits the
   hero standing opposite. If nobody stands opposite, it hits the other player's summoning circle.
3. **From auto-battlers:** once both players have chosen, the fight plays out on its own. This is where
   the pixel heroes climb out of their cards and use the fighting moves we already made.

In one line: **put heroes in lanes, flip the cards, watch them brawl, break the other circle.**

Why this is the best fit:

- **Easy:** "your heroes hit their heroes, and an empty lane means they hit the other player" needs no
  card-game knowledge.
- **The five stats finally mean what they say.** Attack is how hard you hit, defense blocks, health is
  health, speed hits first, luck crits. The current "call" (one stat is picked each turn and the card is
  worth that number) goes away.
- **Exciting:** every round ends in up to three small fights. All 50 fighting moves get used.
- **Competitive:** you're guessing where the other player will put their heroes, choosing fast or tough
  heroes for a match-up, and spending energy on one big hero or several small ones.
- **Fair across rarities:** rarer heroes cost more energy, so a common deck and a legendary deck are
  both playable. A first rough test of this is in section 7.

## 4. The rules on one page

Starting numbers. The balance test decides the final ones.

- **Deck:** 12 different heroes (8 is enough for practice duels while collections are small).
- **Table:** three lanes. Each lane is one of the game's places, picked at random. Each side can have
  one hero in each lane.
- **Your circle:** each player has a summoning circle with 80 health. Break the other one to win.
- **Length:** 6 rounds. If neither circle is broken, the circle with more health left wins. A tie
  plays one more round.
- **Hand:** start with 4 cards. Before round 1 you may swap up to 2 of them. Draw 1 card each round.
- **Energy:** round 1 gives 4, and each round gives one more (4, 5, 6, 7, 8, 9). Unspent energy is lost.
- **Cost:** by rarity, as now. Common 2, uncommon 3, rare 4, epic 5, legendary 6, absurd 7, unhinged 8.

**A round has three steps.**

1. **Summon.** Both players secretly drag cards from their hand into their lanes, up to what their
   energy allows. Playing a hero into a lane that already has one sends the old hero back to the deck.
   30 seconds, then both lock in.
2. **Reveal.** The cards flip face up together, left lane to right lane, and the heroes step out.
3. **Brawl.** Lane by lane, the two heroes facing each other each strike once. The faster hero strikes
   first. A hero with no health left is sent back (the card burns away) and doesn't strike. A hero with
   nobody opposite hits the other circle. Heroes stay on the table between rounds and keep their
   damage.

**What each stat does.**

| Stat | In a duel |
|---|---|
| Attack | The damage of each strike. |
| Defense | Takes a third of itself off every hit the hero takes (same idea as raids). A hit always does at least 1. |
| Health | How much damage the hero can take. Duel health is the card's health times 1.5, so fights last two or three hits. |
| Speed | The faster hero in a lane strikes first. If the first strike finishes the other hero, there's no strike back. |
| Luck | Crit chance: luck divided by 300, up to 50%. A crit does double. This is the one crit rule already used everywhere. |

Hitting a circle does the hero's full attack. Circles have no defense.

**Places.** Each lane's place helps one group, as now: heroes of that age, kin or type get +20% there.
The three places are shown from the start.

**Signature moves.** Every hero has one move, named after the signature ability it already has.
**The first strike a hero makes after being summoned is its signature move.** It plays the hero's full
fighting animation and does something extra. Every strike after that is a quick normal hit. One rule
for everyone, so a new player learns it once. A few moves trigger differently (for example "when sent
back"), and the card says so.

## 5. Signature moves

A small set of words, each with one icon, used on every card:

| Word | What it does |
|---|---|
| Burn | The target takes extra damage at the start of the next two rounds. |
| Shield | Blocks the next hit completely. |
| Heal | Gives health back to this hero or its neighbours. |
| Boost | More attack for this hero or its neighbours. |
| Sap | The target's attack drops. |
| Stun | The target skips its next strike. |
| Splash | Also hits the lanes next to the target for half. |
| Pierce | Damage left over after sending a hero back carries on into the circle. |
| Quick | This strike always goes first. |
| Comes back | The first time this hero is sent back, it returns to your hand. |
| Spark | You get extra energy next round. |
| Rally | Helps your heroes of one group (an age or a kin). |

Rules for writing the 50 moves:

- **Match the animation that already exists.** Beep's flamethrower is Burn. Gorm's shockwave is Splash.
  Zorp's death ray is Pierce. Kenji's sword draw is Quick. Kevin's boomerang mug is Comes back.
  Ajolote's glow is Heal. Gaius holding the line is Shield.
- **One word for common to epic heroes. Two words for legendary and above.**
- **Rarer means flashier and wider, not better value.** Every move is priced in the balance test so a
  hero with its move is worth its energy cost and no more.
- Text is one short sentence in plain English, for example: "Slightly On Fire: Burn. Sets the hero
  opposite on fire for 4 damage in each of the next two rounds."
- The full list goes in `docs/MOVES.md` as Part 3 and **Dean signs it off before it's coded.**

## 6. What the player sees

**Layout (phone, upright).** Top to bottom: the other circle with its health, their three lane slots,
the place strip (three small place pictures with their bonus icons), your three lane slots, your circle
with its health and Smudge standing by it, then your hand along the bottom with the energy counter.
Desktop uses the same table turned on its side: your circle on the left, theirs on the right, lanes
running across, hand along the bottom. Heroes face right for you and are mirrored for the other
player, which the fighting moves were made for.

**Cards in the hand** show the painted front, the energy cost in a corner gem and the five stats as
small coloured icons with numbers (the colours already in `rules.json`: attack red, defense blue,
health green, speed yellow, luck purple). Cards you can't afford are dimmed.

**Holding a card** (or hovering on desktop) lifts it and shows the move in words, plus green or red
arrows on each lane: where the place helps it, whether it would strike first, and how much damage it
would do to the hero opposite. This is the "clear understanding of what they're doing" part.

**Summon.** A played card sits face down in its lane with a soft glow.

**Reveal.** Cards flip one lane at a time. The painting shows for a moment, then the pixel hero hops out
of the card and stands in front of it, breathing (the idle animations). The card stays behind the hero
as a small plate showing attack and a health bar.

**Brawl.** One lane at a time:
- A signature move plays the hero's full fighting animation with its name in a gold tag, the same tag
  the hero pages use. The effect travels across the lane to its target, as in the rebuilt raid scene.
- A normal hit is a quick lunge and a flash, with the damage number popping up. Crits are bigger and
  gold.
- A hero that's sent back flickers into ink and its card burns away.
- A hit on a circle cracks it and Smudge flinches. A winning hit replays the signature move with a
  screen shake.

**Time budget.** Reveal about 1.5 seconds. Each lane's fight at most 2.5 seconds. A whole brawl step
under 9 seconds. A speed button (1x, 2x) and tap-to-skip. A whole duel 3 to 4 minutes.

**Smudge** stays the voice. He calls the round, reacts to hits and explains things in the practice
duels. The trail he walks now is removed.

**Art needed.**

| Piece | Where it comes from | Cost |
|---|---|---|
| Hero idles and fighting moves | Already made for every hero | None |
| Place pictures for the lanes | The backdrops the hero pages already use | None |
| Travelling effects | The raid scene code and each hero's saved effect | None |
| Hit flash, send-back puff, circle cracks, card flip glow | Pixel Lab's effects tool | Free |
| Lunge and knock-back | The existing sprite is moved by code. Nothing is drawn by code. | None |
| Summoning circles | Smudge's circle art from the landing page | None |
| A real "getting hit" frame for each hero | Pixel Lab, about 7 generations a hero | About 350. **Not in this plan.** Only 262 are left until 2 Jan. A flash and knock-back stand in for now. |
| Sounds (hits, flips, crits, circle crack) | ElevenLabs or Pixel Lab sound effects | Paid. Ask Dean first. |

Known weak spot: without a hit frame, a hero taking damage only flashes and slides back. It reads fine at
speed but it's the first thing to improve when credits allow.

## 7. The maths

**One formula everywhere.** Damage = attack minus a third of the target's defense, at least 1, doubled
on a crit. Raids already work this way, so a hero behaves the same in duels and raids.

**Rarity is paid for with energy.** A legendary (6 energy) costs the same as three commons. Three
commons hold three lanes; one legendary wins its own lane hard. That trade is the whole balance, so
the hidden rarity multipliers the current duel uses (`rarity_scale`, `premium`) should be removable.
They stay in the rules file as tuning knobs in case the test needs them.

**First rough test (10 Dec).** A throwaway simulation with the real hero stats, random placement and no
moves, 1,200 duels per pairing:

| Deck A vs deck B | A wins |
|---|---|
| All commons and uncommons vs a spread of every rarity | 45% |
| All commons and uncommons vs mostly rares | 36% |
| All commons and uncommons vs mostly epics and legendaries | 48% |
| Spread vs mostly rares | 51% |
| Spread vs mostly epics and legendaries | 64% |
| Mostly rares vs mostly epics and legendaries | 57% |

Duels lasted 5.8 rounds on average and 17% ended with a broken circle. A deck of only the top three
rarities loses nearly every time because it can't play anything early, which is correct: a deck needs
cheap heroes too. With round 1 at 3 energy instead of 4, cheap decks beat heavy decks 80% of the time,
so the energy curve matters a lot. This test is rough: the computer placed heroes at random, and moves,
places, levels and gear weren't in it. It shows the idea can balance, not that it's balanced.

**Targets for the real balance test** (`rules/sim_duel.mjs`, rewritten):

- No sensible deck type wins more than 55% against another, with a competent computer player on both sides.
- No single hero is in more than 60% of winning decks or wins more than 56% when played.
- Going first in speed matters but isn't everything: the higher-speed hero wins its lane 55 to 65% of the
  time at equal cost.
- 35 to 50% of duels end with a broken circle. Average length 5 to 6 rounds.
- A full-level, fully trained, fully geared deck beats the same deck at level 1 no more than 60% of the
  time inside one bracket.

**Card levels.** Each level adds 8% to every stat (as now), up to level 10. Energy cost never changes.
Brackets cap the level that counts: Copper 3, Silver 5, Gold 7, Open 10.

**Training.** Counts as it does now, capped by bracket (Copper 10 points, Silver 25, Gold 40, Open 60),
with points past 15 counting half.

**Gear.** Today only a hero's own kit counts in duels (two pieces +10%, three +25%). General gear doesn't
count at all, because a full set of top gear adds several times a common hero's own stats and would
decide every duel. Two options for Dean (question 3 below):
- **A, as now:** only the kit bonus counts.
- **B, recommended:** gear counts in the stats it actually gives (attack gear makes the hero hit harder),
  but only up to a ceiling per bracket: Copper +10% of the hero's own stats, Silver +20%, Gold +30%,
  Open +40%. The kit bonus sits inside that ceiling. Gear matters and is visible, but can't swamp the hero.

**The card front.** The front keeps the painting, the "Best at" row and Pow. Add the energy cost gem and
one line of the five stat icons with numbers, in the same colours the duel table uses, so players learn
them once. The card is only 201 by 282 pixels, so this needs a mock-up for Dean before the live card
changes.

**Luck and fairness.** The only random things are the shuffle, the places and crits. The server picks the
seed and replays the duel from both players' choices, so a result can't be faked.

## 8. What stays and what goes

| Stays | Goes |
|---|---|
| 12-hero decks, no duplicates | "The call" (one stat picked each turn) |
| Energy cost by rarity | Energy of 7 a turn, saved up to 20 |
| Places and their +20% group bonus | Place stat weights |
| Brackets, duel marks, ratings, stakes against the house | Best of five rounds with three turns each |
| Practice against house rivals, ranked against saved decks flown by the computer | Captain's call, stand down, mid-duel swaps (can return later) |
| Move names | The current move effects (rewritten with the words in section 5) |
| One crit rule | The winding trail table |

`duel.open` stays false ("coming soon") until Dean says to open it.

## 9. Build order for Opus

Read `CLAUDE.md` and `docs/PLAN.md` first. Work on a branch. Nothing goes live without Dean's OK.
Database changes need Dean's approval before they're applied. Don't spend paid credits without asking.

1. **Engine and balance test, no screens.** Rewrite `js/duel-engine.mjs` (keep it pure and seeded, as now)
   and `rules/sim_duel.mjs`. New numbers go in `data/rules.json` under `duel`. Include a computer player
   at three skill levels. Done when the targets in section 7 pass without moves.
2. **Move list.** Write all the moves as Part 3 of `docs/MOVES.md` using section 5. Dean signs off. Then
   code them and rerun the test with moves on.
3. **Table prototype with six heroes,** phone layout first: Kevin, Beep, Kenji, Gorm, Zorp, Raspawtin.
   Reuse `js/pxstage.js` and `js/raidstage.js` for sprites and travelling effects. Record a clip of one
   full duel and show Dean before going further. This is the "is it exciting" check.
4. **Whole roster, hand and card inspection, desktop layout,** speed button, reduced-motion mode (no
   shakes, shorter animations).
5. **Practice duels:** three taught by Smudge, then the house rivals.
6. **Ranked:** saved defence decks, server replay, ratings. SQL goes to Dean first.
7. **Card front stat line:** mock-up, Dean's OK, then the live card.

Checks at every step: test in a real browser at 390 by 844 and 1280 by 900, no page errors, heroes
on-model and facing the right way, a brawl step under 9 seconds, text in Smudge's voice in the game and
plain English in the help.

## 10. Dean's answers so far (10 Dec)

- **Gear:** option B. Gear counts in the stats it gives, up to a ceiling per bracket.
- **The other side of the table:** the other player's profile picture by their circle.
- **Game type: not decided.** Dean isn't sure lanes are the most fun. Proposed way to settle it: build two
  rough playable tests with art we already have (no credits) and let him play both.
  - **Test A, lanes:** the game in sections 3 and 4.
  - **Test B, tag team:** no lanes. One hero fights up front and two wait behind, like Pokémon TCG Pocket.
    Both players pick their move at the same time (attack, swap, or play a card), the two front heroes
    fight with full animations, and sending back three heroes wins. Simpler and more like a fighting
    game, but with less to think about than lanes.
  Waiting for Dean's OK to build the tests.

## 10b. Questions still open

1. **Is the lane brawler the right type of game?** Everything else depends on this.
2. **Who stands on the other side?** Your side has Smudge by your circle. The other side could show the
   rival's picture (house rivals already exist) or just their circle. A second Smudge would break the
   "one Smudge" rule.
3. **Gear in duels:** option A (kit only, as now) or B (gear counts up to a ceiling per bracket)?
4. **Sounds:** OK to price hit, flip and crit sounds when the prototype is ready?
5. **Which game did you mean by "the Destiny mobile game"?**

## Sources

- Marvel Snap design: [Game Developer on simultaneous turns](https://www.gamedeveloper.com/game-platforms/designers-don-t-sleep-on-marvel-snap-s-simultaneous-turns),
  [Apple, Behind the Design](https://developer.apple.com/news/?id=sosm2p7q),
  [Mobilegamer.biz on onboarding and card design](https://mobilegamer.biz/second-dinner-reveals-the-secrets-of-marvel-snaps-onboarding-and-card-design/),
  [PC Gamer, "shouldn't its battles feel a little more super?"](https://www.pcgamer.com/marvel-snap-is-the-new-card-game-from-hearthstones-ben-brode-so-shouldnt-its-battles-feel-a-little-more-super)
- Gwent rules: [Gwent wiki](https://gwent.fandom.com/wiki/Rules)
- Shadowshaper Duels (Destiny: Rising): [Game8 guide](https://game8.co/games/Destiny-Rising/archives/546603),
  [Game8 decks](https://game8.co/games/Destiny-Rising/archives/547117),
  [Shacknews](https://www.shacknews.com/article/146121/otk-triumph-destiny-rising)
- Pokémon TCG Pocket rules: [GameWith](https://gamewith.net/pokemon-tcg-pocket/48498),
  [Game8](https://game8.co/games/Pokemon-TCG-Pocket/archives/474638),
  [Shonen TCG](https://www.shonentcg.com/blog/pokemon-tcg-pocket-how-to-play-beginner-guide)
- Auto-battlers: [PC Gamer on the genre](https://www.pcgamer.com/games/strategy/from-competitive-inventory-rearranging-with-cheese-eating-slimes-to-roguelike-pokemon-combat-the-autobattler-genre-is-more-alive-than-everand-theres-never-been-a-better-time-to-jump-in),
  [AV Club on AFK Journey](https://www.avclub.com/afk-journey-honor-duel-auto-chess),
  [Wikipedia](https://www.wikipedia.org/wiki/Auto_battler)
- Simple cards for new players: [Game Developer, "a simple design is a good design"](https://www.gamedeveloper.com/design/card-games-a-simple-design-is-a-good-design)
- Paying for power: [GameSpot](https://www.gamespot.com/articles/marvel-snaps-microtransactions-are-all-over-the-place/1100-6510978/),
  [PC Gamer, state of Marvel Snap](https://www.pcgamer.com/the-state-of-marvel-snap-in-2023-super-quick-card-battles-super-slow-progression)
- Player numbers: [Udonis, Marvel Snap statistics](https://www.blog.udonis.co/mobile-marketing/mobile-games/marvel-snap-statistics)
