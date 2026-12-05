# Plan: new scenes, heroes at work, better cards (5 Dec 2026)

Status: **waiting for Dean's OK.** Nothing here is built yet. Prices are Pixel Lab generations
(3,040 left this month, resets 2 Jan). Each price gets checked again before the job runs.

## 1. Redo every place as a proper scene

The fill-out experiment didn't work: Pixel Lab invented things that make no sense (people under
the office, patrons by the speakeasy safe, a beach next to Bondi's ledge, a Viking boat on an
ice floe with no way on). So each place gets drawn fresh, as one whole scene, with the old
little room used only as a style reference.

**Every scene has to make sense as a real place.** Before drawing, each one gets a short brief:
what the place is, how you got in, where the heroes stand and work, and what moves.

| Place | What it should be |
|---|---|
| Archive | Smudge's archive under Aldermere: tall shelves, the rune circle, a door or stair up to the town |
| Dock | Already liked. Keep the current one, add hero spots |
| Black Forest | The mushroom house clearing (liked), redrawn whole: path in, well, dig spot |
| Bondi | The rock ledge as part of the beach: sand, surf, the flag, a path down the cliff |
| Fjord | The ice shelf meeting the shore, so the boat is pulled up onto it; campfire and fishing hole |
| Outback | Liked. Redraw whole: dig site, tank, track leading in |
| Speakeasy | A hidden back room with a door: a bar, the safe, a way in through a fake wall or a cellar stair. No random people |
| Vault | The Venetian treasure room as a real room: door, window to the canal, the chest |
| Closet | The office supply closet with its door open onto the office. No people under the floor |

**How:** `create_image_pro` at 456x256 (shown at 3x), with the old room and the dock as style
references. One phone version per place at 256x456 (portrait).

**Movement:** each scene gets its own animation layers (water, flames, fog, lamps, dust). The old
layers won't line up with new art, so they get remade. Where I can, I'll do this with Pixel
Lab's free pixel tools. Where it needs AI, I'll price it first.

**Cost:** 15 per image. Nine places x (desktop + phone) x up to 2 tries = up to about 540.
Probably nearer 300. I'll do **two places first** (speakeasy and fjord, the hardest) and show
you before doing the rest.

## 2. Heroes working in the scenes

When a hero is sent to a place, they show up in that scene doing that place's job, not standing
around. For example, Brokk digs in the outback, Kevin sorts paper in the closet, Emu fishes off
the dock, Raspawtin picks the speakeasy safe. Smudge's chatter carries over: short lines in
Smudge's voice about what they're doing, placed so they never cover anyone.

- Each place gets 2 to 4 marked spots, so heroes don't overlap.
- Each hero gets one or two work loops (dig, fish, carry, pick a lock, sweep).
- The pixel heroes from the raid kit (idle, attack, hurt, knocked out, walk) are the starting
  point, so they stay the same characters.
- **Cost:** about 2 to 4 per work loop. Seven sample heroes x 2 loops = about 30 to 60.

## 3. Cards

### What's wrong now
The stats box is crammed: six tiny boxes plus ability text that gets cut off. It doesn't look
like part of the card.

### Recommendation: clean front, full back (like a real TCG card)
**Front:**
- The art.
- The name plate, with rarity and "title · era" underneath.
- **One clean row of six numbers** set into the frame's lower plate: ATK, DEF, HP, SPD, LCK
  and CRIT. These use the real formulas (crit from Luck, `crit.js`), which is how Poppy's sample
  cards do it.
- No ability text on the front. Big, readable numbers, sized to the card, never cut off or
  scrolling.

**Back:**
- The chibi, animated.
- The gear slots: signature gear and found gear.
- The ability with its full text, and the bio.
- Everything fits at card size with no scroll bars. If text is long, it gets shorter, not smaller.

### Animation
- **Back (chibi):** facing out of the card toward you, with an idle loop. Tapping or hovering
  plays their power-up, the same move as their signature ability. Optional extras: a cheer and
  a knocked-out pose.
- **Front (idle):** a gentle idle loop on the hero art (breathing, a blink, their prop moving).
  Epic and higher also get the moving backdrop that already exists for 32 places.
- **Speed:** a few small looping clips per card (about 100 to 300 KB each). They only load and
  play when the card is on screen, so it won't slow the page. I'll test it on a phone-sized
  screen.
- **Rule change:** `CLAUDE.md` says "hero cards are still art". Your message changes that, so
  I'll update the rule once you OK this.
- **Cost:** front idle about 2 to 4 per hero. Chibi idle + power-up about 4 to 8 per hero. Seven
  sample heroes = about 40 to 85.
- **Risk:** AI animation can make a face drift. I'll check every loop against the still art and
  redo any that drift.

## 4. Lore: animals and humans

The lore already allows both (`docs/lore.md`): when the ink ran, most names came out
"mixed up" (animals), a few were missed ("untouched", humans, the rarest arrivals), and some ran
together into raid monsters. Options to bring in the Thievn's Den ideas:

1. **Keep the rule, add locals (recommended).** Arrivals are mostly animals and human hero cards
   stay rare. But Aldermere and the towns of Chronoshade were there before the tear, and their
   own people are human: shopkeepers, guards, the thieves' den, rival crews. That gives a world
   full of humans without touching card rarity. Thievn's Den fits in as a district of Aldermere.
2. **Whole places came through.** When the tear pulled in a chunk of a place, its people came
   with it untouched. There are more humans in the world, and human heroes are less rare.
3. **Thin ink.** At the edges of the spill the ink was faint, so some arrivals are only partly
   changed (ears, a tail). That's a new in-between card type.

## 5. Order of work, after your OK

1. Two scenes (speakeasy, fjord) as samples → show you.
2. The new card front and back layout, with no new art needed → show you.
3. One hero's full animation set (front idle, chibi idle, power-up, one work loop) as a sample
   → show you.
4. Then the rest.

Total if everything goes ahead: about 400 to 700 generations.
