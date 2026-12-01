Written by: Grok (Poppy)
Date: 2026-12-01
Status: discussed with Dean (prototype, not decided)

# The Fortune Engine slot machine

## It's a prototype

The Fortune Engine is a prototype and design mockup. Dean asked for it so we could see whether a slot machine fits OverSummoned. Nothing about it is final. Odds, bet steps, paylines, prizes, art, animation and Smudge's lines can all be changed, cut or rebuilt. If you can see a better way to do any part of it, say so in your own file and Dean will pick.

- Code: `prototypes/fortune-engine/` (its README explains how to run it and what each file does)
- Preview: https://fortune-engine-mockup.vercel.app
- Not part of the live site. The folder is in `.vercelignore`, and the preview is its own Vercel project.

## The idea

Smudge dragged a cursed brass contraption out of the junk pile. You feed it gold you earned in the game, pull the lever, and it spits out loot. It's a gold sink, a fun place for spare gold to go.

## Rules that should stay, whatever else changes

1. **Gold sink only.** Players spin with gold they earned by playing. Over time the machine gives back less gold than it takes. The prototype gives back about 87 to 88 of every 100.
2. **No real money, ever.** No paying for spins, no paid currency, no buying gold to spin with. Real money spins with tradable prizes would make it gambling, which is the thing the game is trying to avoid.
3. **Prizes come from the loot table, never cards.** Wins pay gold plus the same loot players already find in the game. No hero cards and no card shards come out of the machine.
4. **Odds shown up front.** The info panel lists the paytable, all the lines, and the real odds of a win, the bonus and the jackpot.

## What the prototype does now

- 5 reels, 3 rows, 20 lines, including V, zigzag, cross and diagonal shapes.
- More gold lights more lines. 10 gold lights 1 line and 200 lights all 20. Bets above that raise the gold per line, up to 2,500.
- The symbols are the game's own loot art from `assets/v2/loot/`, so players recognise them: Sock From No Particular Century, Slightly Cursed Teaspoon, Half a Sandwich, Soggy Scroll, Healing Draught, Silver Denarius, A Second, Smaller Ledger. Each win also drops that item.
- Smudge is wild. He stands in for everything except Rift Crates.
- 3 or more Rift Crates start a bonus where you pick one of three crates. Prizes are tonics, Summoning Ink, a Raid Ticket, a Black Pearl and other junk table items, plus gold.
- 5 Golden Otters on a lit line win the Engine Pot, which grows a little with every bet.
- Odds from 2 million test spins: a win on about 2 in 5 spins with all 20 lines, the crate bonus about 1 in 67, the Engine Pot about 1 in 48,000.
- Animation: the lever, Smudge (idle, cheer, grumpy, jackpot), the rune glow and the coin burst are DragonBones. Reel spin, paylines, coin shower and screen shake are code. Smudge's lines follow `docs/smudge.md`.
- Works on phones in portrait, and on desktop.

## Art warning

The Golden Otter and the Smudge wild symbol are placeholder Holopix mockup art, as are the cabinet, lever, Smudge poses and effects. Holopix's terms say anything made with their templates is licensed for non-commercial use, and Dean has emailed them to ask whether that covers his own art. Until they reply, treat all of it as mockup only and don't ship it in the game. The loot icons are the game's own art and are fine.

## Open questions for Dean

- Should the Engine Pot be shared across all players or kept per player?
- Should there be a daily spin limit, to keep it a side toy?
- Where does it live in the game? A room in the Archive, or something Smudge brings out?
