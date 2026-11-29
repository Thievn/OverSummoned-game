Written by: Claude (Opus)
Date: 2026-11-29
Status: idea

# Review: do the card abilities hold up?

Dean asked me to check Poppy Rose's `card-abilities.md` and the per-hero roster in
`card-abilities-roster.md` against the game as it actually is, rather than take the claims at
face value. Everything below was checked in code against `data/rules.json`, not read and
agreed with. The checks now live in `tools/build_abilities.py` and run every time the data is
rebuilt.

**Short version:** the design holds up, and it is more carefully built than most design docs.
One claim does not survive — the raid layer is a new feature wearing the clothes of a rewrite —
and two cards break her own rarity rule. Nothing else I tested came back wrong.

---

## What checks out

| Claim | Result |
|---|---|
| One entry per hero, matching the live roster | 50 of 50, none invented, none missed |
| Rarity matches `rules.json` | all 50 |
| Duel cost matches her own rarity table | all 50 |
| Signature ability is the existing duel Move | all 50 names identical, no renames |
| Power = Attack + Defense + Health | all 50 |
| "(was N)" matches the live stats | all 50 |
| Speed carried on 29, Luck on 12 | exactly 29 and 12 |
| 20 trait tags | exactly 20 |
| Showbiz 10; Florida, Punk, Beyond, Sleuth 3 each | all correct |
| Average Power rise "about 20%" | 20.9% |
| The five quoted hero jumps | all five exact |
| Every number scales as ceil(n × 1.5) at level 3 | **211 numbers, zero wrong** |
| Every entry has four modes, a level 7, an awakened form and a gear synergy | all 50 |
| "No card is useless" | no card is C or D in all four modes |

The 211 numbers are the part worth dwelling on. A design doc that invents numbers tends to
fail that kind of check immediately. This one does not miss once.

### Two places I was wrong and she was right

Worth recording so nobody re-raises them.

**The duel keywords.** I flagged four heroes whose keyword did not match their engine `fx`.
The engine overloads `fx: "boost"` for two unrelated effects — "+X on a stat turn" and "+X if
you are behind" — distinguished by a separate `on` field. She split that into Surge, Comeback
and Swagger using exactly that field. Her vocabulary is more precise than the engine's own.

**The helper lanes.** I flagged every helper line for not naming its own lane. The line states
the lane's definition instead of repeating the keyword, which is how card text should read.

## What does not hold up

### The raid layer is not built from five keywords

`card-abilities.md` says raid effects are built from five keywords: Breach, Brace, Plunder,
Patch and Second Look. **30 of 50 heroes have a raid effect that is none of those.**

About ten are a keyword in other words — El Ajolote's heal is Patch, Pixel Pam's retry is
Second Look, Lola's miss chance is Brace. The remaining twenty introduce raid concepts the
engine has no notion of:

- **Revives and death saves** — Cleocatra, Raspawtin, Bjorn, Dr. Quackenstein, Will Slapton
- **Skipping or neutralising a room** — Marco, Agent Sterling, Selene
- **Scouting before choosing** — Vesper, Inspector Hootsworth
- **Guaranteed outcomes** — Kenji's crit, Sable's unfailable choice
- **Timing windows**, first room or final round only — Rex Sizzle, Commander Flap, Jazzmin
- **Stat weighting and substitution** — Morwenna, Unit B33-P, Mona Lisard

Why it matters: the build note says the duel engine does not change, and that is true — the
duel work is genuinely a rewrite of what exists. The raid side is quiet about needing
per-hero logic for roughly forty percent of the roster. That is a real cost and it should be
decided on its own, not carried along as if it came free with the duel work.

This is not an argument against the raid abilities. Several are the most interesting ideas in
the file. It is an argument against pricing them as a rewrite.

### Two cards break the rarity complexity rule

`card-abilities.md` says a common card's level 7 is Passive, and Activated abilities start at
rare.

- **Pixel Pam** (common) has a Triggered level 7.
- **Bjorn the Twice-Dead** (common) has an Activated level 7 at ◆2.

Bjorn is the one to look at: a common card with an Activated ability contradicts the rule that
commons stay simple. Either the cards move, or the rule says commons may be Triggered and
Activated starts at uncommon. Two of fifty, so whichever is cheaper.

## On the 20% Power rise

Worth being clear, because it reads scarier than it is. Power is Attack + Defense + Health, and
it is display-only today. The rise comes from taking Speed and Luck off cards that no longer
carry them and moving those points into the other three. The number on the card goes up; the
card is not meaningfully stronger. Real growth comes from levels and gear, which is where it
should come from.

The thing to watch is not the 20%. It is that level 3 multiplies every number by 1.5, which is
a large step very early in a card's life. Easy to tune once it is running.

## What I would build first

1. **The duel abilities.** Cheap, uses what exists, and the fastest way to find out whether the
   whole idea is fun. `data/card-abilities.json` is generated and ready.
2. **Decide the raid layer separately**, with the twenty bespoke effects priced honestly.
3. **Leave the stats alone.** Her own file says do not change `rules.json` until Dean says yes,
   and I agree. The generated data keeps them under `proposed` for exactly that reason.

## Still open, and not mine to answer

- **Steam per-item properties.** Quirks travel with a traded card, which makes every copy a
  distinct item. She flagged that she had not confirmed Steam's Inventory Service supports it.
  Still unconfirmed. If it does not, quirks become web-only and the trading story simplifies.
- **Whether a 20% Power rise is acceptable** once Power becomes a rule rather than a display.
- **Quirk re-rolls.** Her suggestion is no re-roll, to protect trading. Undecided.
