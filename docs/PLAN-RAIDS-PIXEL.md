# Pixel raids: the plan

Written 3 Dec 2026. **Plan only. Nothing here is built, and nothing gets built until Dean says OK.**

What Dean asked for: raids become a mini auto-battler you watch. A pixel side-scrolling scene for
each raid, the chibi versions of the cards really fighting with their effects, cool bosses, and the
text always matching what happens on screen, because raids are part text RPG.

---

## 1. What we have today

### The raid in the live game (`js/game.js`, `data/raids.json`, `data/rules.json`)

- You pick 3 heroes and 2 potions, walk 3 rooms (each room is a text choice that rolls one team
  stat), then fight the boss. Lines appear one at a time, about 1.3 seconds apart.
- 8 bosses: The Tiber Thing, Big Tony's Boys, The Emu Vanguard, Gary the Great White, The Doge's
  Nephew, The Thing Under the Well, The Antlered Deep, Brenda Back From Leave.
- The fight is very simple. The team is **one shared health bar**. Heroes take turns to hit. The
  boss hits back. Crits and double hits come from luck and speed. Potions heal, shield or boost.
- **Heroes have no raid abilities in the fight.** Nothing a hero does is special to that hero.
- The fight is rolled in the browser. Only the prizes are drawn on the server.

### Poppy's branches (seen, not merged, not wired in)

| Branch | What is in it | Label |
|---|---|---|
| `game-assets-kit` | 10 of the 50 heroes: 192 px cutout, card front and back mock-ups, a 64 px raid sprite with walk, attack and idle sheets, one attack effect each, and 3 demo videos | **Raw material** |
| `pixel-scenes` | Pixel remakes of the 9 place scenes and 32 card backdrops, with animated layers | **Raw material** |
| `art-refs-circle-and-city` | The HoloPix summoning circle references and Smudge on the Chronoshade rooftop | **Reference** |

The 10 heroes done: Kevin, Brokk, Cleocatra, Blackbear, Florida Man, Lola, Raspawtin, Roxy, Jazzmin,
Pixel Pam. The other 40 are marked "to do".

**What is good:** the sprites are crisp, readable at 64 px and look like their cards. The effects
match each hero (Brokk's frost spear line, Roxy's bass ring, Cleocatra's sand pillar). The scroll
demo proves the idea works.

**What is missing or wrong, for raids:**

1. **No hurt, knocked-out or win poses.** Sprites only walk, attack and idle. A fight where nobody
   reacts to being hit looks dead.
2. **The idle faces the camera (south), not sideways.** In a side-on fight the team needs an idle
   that faces the enemy.
3. **The backdrop in the demo is one picture mirrored to make it loop.** You can see the mirrored
   tree. It is also a soft painted look behind crisp sprites, so the two don't sit together.
4. **The place scenes on `pixel-scenes` are top-down angled (isometric), not side-on.** They can't
   be raid stages. They are still right for the job and place screens.
5. **The boss and the small enemies in the demo are stand-ins.** "The Rift Ink" is not one of our
   bosses.
6. **The demo's caption text overlaps itself** in places, and it shows 5 heroes where the rules say 3.
7. **The attack sheets change canvas size (84 to 92 px)** with no foot point written down, so
   sprites will jitter unless every sheet gets an anchor.
8. **The raid abilities on Poppy's cards (Spear Throw, Nine Lives, Cannot Be Killed and so on) are
   not in the game's rules.** They only exist in her `character.json` files. Several of them
   (revive, can't be killed) only make sense if heroes can be knocked out one by one, which the
   current shared health bar can't do.

---

## 2. The main idea: one fight script runs both the text and the picture

Today the game rolls a hit, prints a line, rolls the next. The new way:

1. **Work out the whole fight first**, from a seed, into a list of events.
2. **Play the list back.** The stage and the text log both read the same list.

So if the text says "Brokk throws his spear for 42", it is because event 14 says so, and the stage
is playing event 14: Brokk's attack frames, his frost effect, the number 42 over the boss. The text
and the picture cannot disagree because neither one makes anything up.

An event looks like this (shape only, to be settled in the build):

```
{ t: "attack", who: "brokk", move: "spear_throw", target: "boss", dmg: 42, crit: false }
{ t: "boss_windup", move: "tail_sweep" }
{ t: "boss_attack", move: "tail_sweep", hits: [{ who: "roxy", dmg: 31 }, { who: "pam", dmg: 28, ko: true }] }
{ t: "ability", who: "cleocatra", move: "nine_lives", revives: ["pam"] }
```

This also gives us, for free: 2x speed, skip to the end, a replay you can share, and later a
server that re-runs the same seed to check the result is honest.

---

## 3. The fight rules (the mini auto-battler)

These are the changes that make it worth watching. **This is the biggest decision in the plan.**

### Recommended: each hero has their own health

- 3 heroes, each with their own health bar. The boss picks targets. Heroes can be knocked out.
- Each hero has **one raid move** (from Poppy's card abilities) that fires on a clear trigger:
  the first round, every third turn, when a friend falls, when their health is low, and so on.
- Front, middle, back. The order you pick your team is the order they stand. The front takes
  most hits. This is the one bit of thinking the player does before pressing go.
- Potions stay as they are (2 slots, tapped during the fight). They are the player's hands-on part.
- Rooms stay: 3 choices on the way in. Winning a room weakens the boss, losing one hurts the team.

**Cost of this choice:** all 8 bosses have to be re-tuned, and `rules/` scripts re-run, because the
maths changes. Every hero needs a raid move written into `rules.json`.

### The cheaper option: keep one shared health bar

Same maths as today, only the picture is new. Much less work and no re-tuning. But there are no
knock-outs, so revives and "can't be killed" moves mean nothing, and the fight is three sprites
taking turns to poke a boss. I don't think this gets to "really fun to watch".

### Bosses

A boss fight that is fun to watch needs the boss to do things you can see coming:

- **An entrance.** The team stops, the music changes, the boss arrives its own way.
- **Two normal attacks and one big move.** The big move has a **wind-up** one beat before it lands.
  The text names it ("The water goes flat. Something is about to come up."). That beat is when a
  smart player taps the shield potion. This is what makes potions a skill and not a button.
- **A change at low health.** A new pose, faster attacks, a new line.
- **A proper defeat**, not a fade-out.

From the lore, "the big ones" are several things joined into one. That should show: a boss should
look like more than one thing stuck together, and its attacks can come from its different parts.

Rough boss ideas for the first three (to be designed properly, these are starting points):

| Boss | How it looks on stage | Big move |
|---|---|---|
| The Tiber Thing (dock) | Mostly under the water. You only ever see parts: a back, a tail, an eye. Never the whole thing | Tail sweep across the whole team, after the water goes flat |
| Big Tony's Boys (speakeasy) | Not one enemy but a gang of three with one health bar, behind an overturned table | All three open fire at once, after Tony whistles |
| The Emu Vanguard (outback) | A wall of emus in formation with one at the front giving orders | The charge: they run through the team and re-form on the other side |

---

## 4. What a raid looks like on screen

- **Stage:** 480 by 270 pixels, scaled up in whole steps so pixels stay sharp. Stage on top, text
  log under it (3 or 4 lines showing on a phone), potion buttons under that.
- **The walk:** the team walks right, the background scrolls in layers (sky slowest, ground
  fastest). They stop at each room. The room is a prop on the stage (the abandoned nets, the
  drifting barge). The choice buttons come up. The result plays as a short moment.
- **The fight:** team on the left, boss on the right. One event at a time, each about 1.3 seconds,
  so there is time to read the line and see the hit.

### The things that make it fun to watch

- A tiny freeze on every hit (2 or 3 frames) and a small screen shake on big ones.
- Damage numbers that pop off the target. Bigger and gold for crits.
- A name banner when a hero's raid move fires ("Brokk: Spear Throw").
- The camera pushes in a little for a boss wind-up and for the last hit.
- Slow motion on the finishing blow, then the win pose.
- Heroes flinch when hit, drop when knocked out, and cheer when they win.
- The hero reaction lines we already have in `raids.json` show as a line in the log when they fire.
- Speed button (1x, 2x) and skip. A "less motion" setting that turns off shake and zoom.

### Smudge

He never fights. Idea, optional: he stands at the back edge of the stage with the ledger, as his
own layer, and reacts (ducks at a big move, cheers at a win). It keeps him the face of the game in
the mode where he isn't playing. It costs a handful of extra Smudge clips, so it can come later.

### The text

The log stays in Smudge's voice, as he is the one writing it down. Each move and each boss attack
gets a few different lines so it doesn't repeat. Every line is tied to an event, so the numbers in
the text are always the real ones.

---

## 5. Art still needed

### From Poppy, per hero (ask her to add these to the kit)

| Needed | Why |
|---|---|
| Idle facing east | The team stands side-on in a fight |
| Hurt (2 or 3 frames) | So hits land |
| Knocked out | Needed if heroes have their own health |
| Win or cheer | The ending |
| A foot point for every sheet, written in the JSON | Stops the jitter from changing canvas sizes |
| For each effect: where it plays (on self, on enemy, on the ground, thrown), and which frame is the hit | So damage numbers and the freeze land on the right frame |

At Pixel Lab's price for 8-frame clips (1 generation each), the three new clips for 50 heroes is
about 150 generations plus re-rolls. Balance is about 4,060.

### Stages (new, nobody has made these yet)

One side-on stage per raid place, 8 in all. Each one is 4 layers that tile properly: sky, far
background, middle, and a ground strip, plus 3 room props and a boss arena. These must be drawn
as pixel art to match the sprites, not painted pictures shrunk down.

I have not priced these. I would make **one** stage first (the dock), check the cost with a
dry run or a single piece, and show it before making the other seven.

### Bosses (new)

8 bosses at about 128 px (some bigger or in parts, like the Tiber Thing). Each needs: entrance,
idle, two attacks, wind-up and big move, hurt, low-health look, defeat. Roughly 8 to 10 clips each.
My guess is 20 to 30 generations per boss with re-rolls, so 160 to 240 for all eight. That is a
guess until the first one is made.

### Small enemies

"Ordinary trouble" for the rooms: 2 or 3 small enemy types per tier, re-used across places.

---

## 6. How it gets built

- Plain JavaScript and a canvas inside `play.html`. No build step, no new outside domain, nothing
  to add to the security headers.
- Two new files: the fight rules (no drawing, takes a seed, returns the event list) and the stage
  (draws the list). Kept apart so the rules can be tested without a screen and later run on the
  server.
- A small file per hero and per boss that lists its sheets, frame counts, foot point and effect.
  A script checks every file exists and every sheet is the size it says.
- The old text-only raid stays as the fallback until the new one is approved, and for any hero
  whose sprites aren't done yet (their card art slides in for the hit).
- **Server checking** (re-running the seed on the server before paying out) is a later step. It
  needs database changes, and Dean approves every one of those first.

---

## 7. Who does what

Fable takes the parts where judgment and taste decide the result. Everything that is following a
clear spec goes to Opus, each as its own written brief so it can be started without this chat.

| Work | Who | Why |
|---|---|---|
| Fight rules design: own health, positions, triggers, how bosses choose targets | **Fable** | One design decision shapes everything after it |
| The event list format | **Fable** | Small, but both halves depend on it being right |
| Boss designs: look, attacks, wind-ups, low-health change, for all 8 | **Fable** | This is where "cool" is won or lost |
| Raid move for each hero, written into the rules | **Fable** (first 10), then **Opus** from the pattern | The first ten set the pattern |
| All the log text in Smudge's voice | **Fable** | Voice work |
| Art direction: briefs for Poppy, checking every sprite and stage, naming flaws | **Fable** | Needs the eye, and the honesty rule |
| The first working slice: one raid (the dock), 3 heroes, the Tiber Thing, start to finish | **Fable** | Proves the feel before anything is copied 8 times |
| Pacing and feel pass: freeze, shake, camera, timing | **Fable** | Feel |
| Writing the fight rules code from the finished design, with tests | **Opus** | Clear spec |
| The stage code: layers, scrolling, sprite playback, numbers, banners, speed and skip | **Opus** | Clear spec, after the slice sets the pattern |
| Sprite pipeline: anchors, sheet checks, the per-hero files, the checker script | **Opus** | Mechanical |
| Wiring in the other 40 heroes as Poppy delivers them | **Opus** | Repeat work |
| Building raids 2 to 8 from the dock pattern | **Opus** | Repeat work, Fable reviews each |
| Tuning runs in `rules/` after the rules change | **Opus** | Scripts and numbers, Fable checks the result feels fair |
| Phone layout, less-motion setting, fallback to text | **Opus** | Standard web work |
| Server replay check and its SQL (for Dean's approval) | **Opus** | Clear spec |

---

## 8. Order of work

1. **Dean decides** the questions in section 9.
2. Fable: fight rules design and event format, on paper. Dean reads it.
3. Fable: the dock slice. One stage, three heroes, the Tiber Thing. Shown as a video and a test
   page on a branch. This is where we find out if it is fun to watch.
4. Fix what the slice shows is wrong.
5. Opus: proper rules code with tests, the pipeline, the stage code cleaned up.
6. Poppy: missing clips for the first 10, then the other 40. Opus wires them in as they land.
7. Fable designs bosses 2 to 8. Opus builds each raid. Fable reviews each.
8. Opus: tuning runs. Fable: feel pass.
9. Dean plays it on a branch. Only then does it go near `main`.
10. Later: the server check.

---

## 9. What Dean needs to decide

1. **Own health for each hero, or keep the one shared bar?** I recommend own health. It is more
   work and means re-tuning, but it is what makes it an auto-battler.
2. **Are Poppy's card abilities the real ones?** If yes, they go into `rules.json` and the raid
   moves come from them.
3. **Team size stays at 3?** The demo showed 5. Three is what the rules and the balance are built on.
4. **Do the 8 current bosses stay**, redesigned to look like "the big ones", or do you want new ones?
5. **Smudge on the stage** watching from the back: yes, later, or no?
6. **Who makes the stages and bosses:** Poppy in Pixel Lab from Fable's briefs, or Fable directly?
7. **Sprite size:** Poppy's raid sprites are 64 px, which matches what I recommended. Bosses 128. OK?

---

## 10. Update, 3 December 2026: Dean's answers and the first test raid

### What Dean decided

- Every hero has their own health bar.
- Poppy's card abilities are the real ones (`docs/ideas/card-abilities.md` and `card-abilities-roster.md`).
- Try a team of five, so it looks like a raid.
- Bosses get new names. No ink. Funny, serious or horrific is fine, as long as it fits the ChronoShade lore.
- Smudge is not on the raid stage. He still writes the log.
- Fable makes each boss in Pixel Lab, with its rules, its effects and its animations.
- Build the dock test raid first, somewhere Dean can try it. Stop when it is Opus's turn.

### What was built (raw material, a test build)

Open `raid-test.html`. It is not linked from the game and nothing in it saves, costs tickets or pays out.

| File | What it is |
|---|---|
| `js/raidsim.js` | The fight rules. Same raid number and same choices always give the same raid. No drawing in it. |
| `js/raidtext.js` | Smudge's log lines, written from the same fight events the stage plays. |
| `js/raidstage.js` | The side-on stage: walk-in, rooms, attacks, effects, health bars, damage numbers, the boss. |
| `raid-test.html` | The test page: pick five, three potions, speed, less motion, sound. |
| `tools/build_raid_kit.py` | Packs the Pixel Lab downloads into `assets/v2/pixel/raid/` and writes its `manifest.json`. |
| `assets/v2/pixel/raid/` | The packed art, about 1.7 MB. |

The boss is **The Drowned Ninth**: the lost Ninth Legion and its galley, pulled through as one thing. It replaces
"the Tiber Thing" on the dock.

How the fight works right now:

- Five heroes, each with health = card health x 8. First tapped stands at the front and takes the most hits.
- Three rooms first (nets, Neptune's shrine, the garum jars). A good choice takes 8% off the boss. A bad one costs
  each hero 12%.
- Each round every hero attacks, then the boss does. Luck gives crits, speed gives second strikes.
- Every fourth round the boss winds up for one round, then rams everybody. That is the moment for the Ironskin
  Draught. At 40% health it gets angrier and hits 25% harder.
- Ten of Poppy's raid abilities work: Brokk, Blackbear, Roxy, Lola, Kevin, Cleocatra, Raspawtin, Pam, Jazzmin and
  Florida Man.
- Boss numbers on the test page: health 900, attack 78. Fights run about 7 rounds.

### Flaws, said plainly

- **Balance is rough.** The suggested team wins almost every time. A team of weak commons almost never wins.
- **The boss reads as a haunted ship more than a monster**, and it is only about twice a hero's height. It has two
  real clips (idle, oar swipe). The wind-up, the ram and the sinking are the sprite being moved, plus effects.
  Three other boss clips were made and thrown out (grey blobs, or barely moving).
- **No knock-out clips.** A fallen hero stays in the hurt pose with stars and an empty bar. The one Pixel Lab
  knock-out tried (Brokk) lost his cloak and spear.
- **The hurt clips are a stock "taking a punch" motion.** Some heroes' held items shift during it.
- **The ground is one small tile repeated**, and the back picture loses part of the sky tear where it is cropped.
- **The garum jar stack is too big** next to the heroes.
- Only ten heroes can be picked. Level 7 and awakened abilities, Nerve and trait combos are not in.
- Sound uses the existing game sounds. Nothing new was made for raids.
- Tested in the headless browser at computer and phone size with no errors. Not tested on a real phone.

### Pixel Lab cost so far

About 125 generations: the boss picture and five clips, the back picture, the ground tiles, the room props and
dock clutter, and side idle and hurt clips for the ten heroes. The ten effects were free.

### Other boss names (ideas only, Dean picks)

| Now | Idea | What it is |
|---|---|---|
| Tony's lot (speakeasy) | **The Quiet Partners** | Four gentlemen who came through as one long shadow in four good suits |
| The emu line (wheat field) | **The Unbeaten Line** | The emus that won the war, still in formation, still winning |
| Gary (Bondi) | **Old Mate** | The fin that has done slow circles since before the flags went up |
| The Doge's nephew (Venice) | **The Heir Apparent** | Eleven years of fencing lessons and nobody has ever said no to him |
| The well (witch's clearing) | **What the Well Kept** | Everything ever dropped down it, now coming back up together |
| The antlers (fjord) | **The Thaw** | Something that went under the ice whole and has had a long time to think |
| Brenda (office) | **Brenda, Back From Leave** | Leave this one alone. It is already right |

### What to ask Poppy for

- A proper knock-out clip per hero, facing east, that keeps the outfit and held items.
- A hurt clip per hero that keeps the held item where it was.
- A raid idle per hero in their fighting stance (the current one is plain breathing).
- The same set for the other 40 heroes as their chibis arrive.

### Opus's turn: the briefs

Each brief stands on its own. Read `CLAUDE.md` and `docs/PLAN.md` first. Work on a branch, never `main`. No
database change without Dean's OK. In-game text is in Smudge's voice and objects never talk.

**Brief A. The other heroes' abilities.** In `js/raidsim.js`, ten heroes' raid abilities are written as small
hooks (search for `Spear Throw` to see the pattern). Add the raid ability of every other hero from
`docs/ideas/card-abilities-roster.md`, using the same hooks: `breach` (team hits harder), `brace` (team takes
less), boss attack down, miss chance, revive, room retry, speed up. Keep the caps (breach 50%, brace 30%). Add a
log line for each in `js/raidtext.js` under `L.ab`. Done when a node script can run 2,000 seeded raids with random
teams with no errors, and the same seed gives the same events twice.

**Brief B. Balance.** Write `rules/raid_balance.js` that runs seeded raids in node for many teams and prints win
rate and average rounds by team rarity mix, with and without potions. Tune boss health, attack and the room
numbers so a sensible mixed team wins roughly 55 to 65% without potions and 75 to 85% with them, in 6 to 8
rounds, and a team of commons still has a real chance. Put the final numbers in `data/raids.json`, not in the page.

**Brief C. The other raids' words.** For each boss in `data/raids.json`, write its `BOSS` block in
`js/raidtext.js` the way `ninth` is written: intro, enter, each move, wind-up, big move, phase 2, win, lose, out
of time. Use the names Dean approves from the table above. Never mention ink. Never state a hero count.

**Brief D. The real raid screen.** Put the stage into the game's raid flow in `play.html` behind a flag that is off
by default: team picker from the player's own cards (stats with gear), the three potions from their bag, the log
beside the stage on wide screens and under it on phones, a skip button, and the result screen. Keep the old
text-only raid working when the flag is off.

**Brief E. Server check (plan only until Dean OKs the database part).** Write the plan for an edge function that
takes raid number, team and the list of choices and potion uses, re-runs `js/raidsim.js` and pays out only if the
result matches. Do not apply anything to Supabase. Dean approves every database change.

**Brief F. Tests.** Add node tests for `js/raidsim.js`: same seed same result, each ability fires when it should,
potions, the round cap, a full wipe, Cleocatra's and Raspawtin's revives.

Fable keeps: each new boss and its clips and effects, each new stage, and the stage choreography in
`js/raidstage.js`.

### Later on 3 December: Dean's notes after trying it

Dean asked for a bigger, more monster-like boss with bigger effects, real deaths instead of the sleepy stars, and
a fight log that is more fun to read and look at (not bigger text).

- **New boss picture.** The Drowned Ninth is now a 256 px monster: a fanged prow for a head, oar claws, the
  legion's skulls in its chest. About four and a half heroes tall. Five clips: idle, claw swipe, roar, bite, death.
  The old ship picture is no longer used.
- **Bigger effects.** The hit, claw, slam, splash, charge and shield effects are drawn 1.5 to 3 times larger.
  They are the same effect sheets scaled up, not new drawings, so they look a little blocky up close.
- **Deaths.** Every one of the ten heroes has a death clip (staggers, falls, lies still). The stars are gone.
- **The log.** Each line has the face of who it is about, names in their rarity colour, damage as coloured chips,
  a tag for the ability used, a divider per round, and each hero now hits in their own way in the text.
- Flaws: the bite clip barely moves, so the ram is still mostly the picture lunging. The roar clip has a white
  flash at the eye that is brighter than intended. Some death clips change small details (Cleocatra's is muddy
  once she is on the ground). The boss face in the log is small and hard to read.
- Pixel Lab cost for this round: 24 generations (boss picture 10, five boss clips 5, nine death clips 9).

## Evening of 3 December: all chibi cards in the test, and the white bubbles

**Built (raw material, on the preview only):**

- The raid test picker now shows every card that has a chibi in Poppy's kit (42). Ten have their own ability,
  idle, hurt and death clips. The other 32 fight with a plain attack, have no ability yet, and tip over flat when
  they go down because they have no death clip. Poppy's guide (`docs/RAID-BUILD-GUIDE-POPPY.md`) covers making
  those clips.
- Seven boss and death sounds made with ElevenLabs (`assets/v2/sfx/raid_*.mp3`). Nobody has listened to them yet.

**Open: is the raid test going on the live site?** Dean asked to "update the site" so he can try it. It is on the
preview. Going live means pushing to `main`, with a backup branch first. Waiting on his answer.

**Open: the white notification bubbles (toasts).** Dean finds them annoying. Opus looked, nothing changed yet.

- What they are: the toast in `play.html`, styled in `css/os.css`, fired from `toast(` in `js/game.js` (56 places)
  and `js/duel.js` (3). It shows on every screen, up to 6 in a queue, 2.2 seconds each with a sound.
- Why it is too much: it fires for things the player did not just do (crates every 30 minutes, auto-summon,
  workshop, level-ups, perks) and repeats what the bell already says. There is no way to quiet it.
- Two toasts have the book and the ledger doing things, which breaks the "only Smudge talks" rule.
- Proposed fix, waiting on Dean's OK: keep the bubble only as a reply to something the player just tapped, and
  for absurd or unhinged finds. Everything that happens in the background goes into a "Smudge's notes" list in
  the bell sheet instead, with a dot on the bell. Several of the same kind are grouped into one line. Fix the two
  lines that break the voice rule. Opus builds it on the branch, about 80 to 120 lines.

**Update, same evening:** Dean said yes to both. The raid test is live at oversummoned.com/raid-test.html (backup
of the old `main` is `backup-raidtest-2026-12-03` in Thievn/oversummoned). The bubble fix is built on the branch
(build 1203a, version 0.5.15) and on the preview, waiting for Dean to try it before it goes live.
