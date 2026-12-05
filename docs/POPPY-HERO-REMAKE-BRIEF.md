# Brief for Poppy: hero reference sheets and new heroes (5 Dec 2026)

Hi Poppy! This sheet says what we need from you and how to send it. Claude turns your sheets into
the pixel art for the cards, the game and the scenes. The better and more consistent the sheets,
the better the pixel art.

There are two jobs:
- **Part A:** reference sheets for the **current 50 heroes**. They stay as they are, so this isn't
  a redesign.
- **Part B:** design **new heroes** in waves. The game launches with about 100 to 150 heroes in
  total.

## 1. The new lore in short

The summoning ripped a hole in space and time, and not only in time: it reaches other worlds too.
How each person came through decides what they look like now:

| Type | What they look like | Name |
|---|---|---|
| **Mixed up** | Fully an animal, still themselves inside. **Almost all of the current 50 are this type.** | A bent pun name |
| **Clean** | A normal human. The ink missed their name. | Their real name, or close to it |
| **Thin ink** | A human with some animal features: ears, a tail, whiskers, paws, spots | Name slightly bent |
| **Beyond** | From out of this world: aliens, beings from other worlds and dimensions, things nobody can explain. They come from the blank margins of the ledger (Zorp and Unit B33-P are already from there) | Anything that fits |

The big monsters in raids are another type ("joined"), but they aren't heroes and aren't part of
this job.

Any type can be any rarity. Humans aren't rare any more.

## 2. Part A: the current 50 (no redesign)

The current 50 keep their look, names, facts and paintings. Each one only needs the
**reference sheet** and **note** from section 3, made from their existing art so they stay
on-model. **Skip the finished painting**; they already have one.

## 2b. Part B: new heroes (with Dean)

The new heroes are a mix of **clean humans, thin ink and Beyond**. Plan them as a list with Dean
first: name, type, animal (thin ink only), where and when they're from (or which world, for
Beyond), job, rarity guess, a one-line idea and their special move. Once Dean picks, each new hero
gets a reference sheet, a finished painting and a note (section 3).

Give them the same kind of humour and puns as the current 50: real people and pop culture from
every era, bent a little by the ink.

## 2c. Design rules from Dean

- **Variety:** every era, plus a few from Beyond; men and women; sexy and regular; funny and cool.
- **Names, stats and skills stay** for the current 50. Their looks can be redone where it makes
  them better, and Dean approves each one. **Absurd and unhinged heroes must actually look absurd
  and unhinged.** They can be redesigned or swapped if they don't.
- **Vesper Nightshade** (the goth one) becomes **thin ink**: a sexy goth human with bat features.
- **16+ game:**
  - sexy characters are fine, men and women, mixed with regular ones;
  - **no nudity**, though revealing outfits are OK, more on rarer cards and only where it suits the
    character;
  - **every sexy character must clearly be an adult**, and child characters (like Tutankhamoose,
    the nine-year-old boy king) never are.
- **Card front poses get bigger and cooler as rarity rises.** Use your pose references for
  everyone.
- **Proper character design, not generic AI looks.** A clear shape, details that tell their story,
  and a joke behind the look. Avoid glowing eyes on everyone, generic armour, the same face on
  everyone, and random straps and pouches.
- **Samples:** one hero of each type (clean, thin ink, Beyond, and mixed up if Dean wants), then
  batches of 10 that Dean approves.
- Claude writes the first 10 new heroes as a text list for Dean to approve before you draw them.

## 3. Step two: one reference sheet per hero (Holopix)

Each hero needs **one reference sheet** and **one finished painting**.

### The reference sheet (one image)
1. **Turnaround:** the full body from the front, three-quarter front, side and back. Standing
   straight and relaxed, arms a little away from the body so the outline is clear.
2. **Expressions:** six heads: happy, smug, angry, scared, sleepy, surprised.
3. **Two or three action poses** for the card front. Make them exciting and show who they are:
   mid-action, a funny moment, or their special move. Example: Kevin mid-sip, spilling his coffee
   as he startles. Mix action poses and strong standing poses across the roster.
4. **Their signature item(s)** drawn on their own (weapon, cup, hat, tool).
5. **Height next to Smudge:** a plain outline of Smudge standing beside them, so we can see how
   tall they are compared to him. Use Smudge's real turnaround for the outline. Don't redraw
   Smudge.
6. **Colour swatches:** their 6 to 12 main colours.

### The finished painting (one image)
- Full body, a nice pose, the same painted style as the sheet.
- **Fully transparent background**, with no white or grey left around the edges.
- This goes on the hero's page on the website.

### Style rules (the same for every hero)
- One painted style for everyone. Use the same Holopix style settings or prompt every time, plus
  two finished sheets as examples once the first ones are approved.
- Light comes from the top-left.
- Plain flat light-grey background on the reference sheet. No scenery, no shadows on the
  background.
- No text on the art except small labels (optional).
- At least 2048 px wide, saved as PNG.

### A short note per hero (a text file)
- Type, animal, name.
- Height compared to Smudge (for example "about 1.5x Smudge").
- 3 to 5 key features that must always show (for example "cracked mug, tie, sleepy eyes").
- **The special move**, in one or two sentences, for the animation when you tap the card.
- Anything to avoid.

## 4. How to send it

Folder layout, one folder per hero, using the hero's id from the table:

```
art/ref/heroes/<id>/
  sheet.png       the reference sheet
  painting.png    the finished painting, transparent background
  notes.md        the short note
  extra-*.png     anything else (optional)
```

The general references you're already making (poses, expressions, scale and card samples) go in
`art/ref/poppy-2026-12/`. Use the folders `poses/`, `expressions/`, `scale/` and `cards/`, plus a
short `README.md` saying what each file is for.

Push it to a branch named `poppy/hero-refs` in the game repo, or send Dean a zip with the same
folders.

**Please send in batches:**
1. **First, the sample heroes: one of each type** (clean, thin ink, Beyond, and a mixed-up one
   from the current 50 if Dean wants). Claude makes the pixel versions of these first, and Dean
   checks the whole look before anything else.
2. **Then the rest of the current 50, in batches of 10**, so any style drift gets caught early.
3. **The new-hero list** whenever it's ready, then their sheets in batches of 10.

## 5. Checklist before sending a hero

- [ ] Turnaround (4 views), 6 expressions, 2 or 3 action poses, signature items, height next to
      Smudge, colour swatches
- [ ] The same style as the approved sample heroes
- [ ] New heroes only: the painting has a fully transparent background with no leftover white
- [ ] `notes.md` filled in, including the special move
- [ ] File names and folder match the hero's id

## 6. The current 50 (for reference; they stay as they are)

| id | Name | Animal | Title | Rarity |
|---|---|---|---|---|
| kevin | Kevin Latham | Sloth | Office Worker | common |
| marco | Marco Reyes | Greyhound | Delivery Rider | common |
| maya | Maya Washington | Golden Retriever | Paramedic | uncommon |
| brokk | Brokk | Badger | Ice Age Hunter | uncommon |
| gaius | Gaius Marcellus | Bulldog | Legionary | rare |
| edith | Edith Crane | Beaver | Engineer | rare |
| albrecht | Doctor Albrecht | Crow | Plague Doctor | rare |
| vincenzo | Vincenzo Moretti | Weasel | Gangster | epic |
| slapton | Will Slapton | Peacock | Leading Man | legendary |
| napoleon | Napoleon Bone-apart | Corgi | Emperor | epic |
| cleocatra | Cleocatra | Egyptian Cat | Queen of the Nile | legendary |
| blackbear | Captain Blackbear | Black Bear | Pirate Captain | epic |
| astrid | Astrid Ironhowl | Wolf | Shield-Maiden | rare |
| kenji | Kenji Shibata | Shiba Inu | Ronin | rare |
| emu | General Emu | Emu | Undefeated Commander | absurd |
| troffea | Frau Troffea | Hare | The Dancing Plague | uncommon |
| joost | Joost van der Bloem | Hamster | Tulip Speculator | uncommon |
| chad | Chad Hodler | Lemming | Crypto Visionary | common |
| bella | Bella Pawsworth | Flamingo | Influencer | rare |
| florida | Florida Man | Alligator | Local Legend | absurd |
| lola | Lola Vixen | Fox | Cabaret Star | epic |
| morwenna | Morwenna Duskwing | Moth | Hedge Witch | rare |
| sable | Sable Quickpaw | Raccoon | Master Thief | rare |
| jacko | Jacko Riley | Kangaroo | Surf Lifeguard | uncommon |
| raspawtin | Raspawtin | Borzoi | Unkillable Mystic | unhinged |
| madjack | Mad Jack Ramsbottom | Ram | Officer and Lunatic | unhinged |
| vesper | Vesper Nightshade | Bat | Queen of the Batcave | epic |
| roxy | Roxy Riot | Skunk | Three Chords and a Grudge | rare |
| jazzmin | Jazzmin Sweat | Poodle | Feel the Burn | uncommon |
| stella | Captain Stella Comet | Snow Leopard | Ace of the Rocket Patrol | legendary |
| pam | Pixel Pam | Red Panda | Three Letters, Top of Every Board | common |
| gorm | Gorm the Mighty | Bison | Master of the Immediate Area | absurd |
| flap | Commander Flap | Penguin | The Bird Who Finally Flew | rare |
| max | Sgt. Max Carnage | Rhino | One-Rhino Army | epic |
| rex | Rex Sizzle | Afghan Hound | Voice of a Generation, He Says | uncommon |
| ajolote | El Ajolote Dorado | Axolotl | The Golden One | legendary |
| doug | Doug from Accounts | Capybara | Expense Auditor | common |
| bjorn | Bjorn the Twice-Dead | Walrus | Ice Fisherman | common |
| mona | Mona Lisard | Chameleon | Portrait Painter | uncommon |
| dusty | Dusty Belle | Echidna | Gold Prospector | uncommon |
| hootsworth | Inspector Hootsworth | Tawny Owl | Consulting Detective | rare |
| sterling | Agent Sterling Stoat | Stoat | Gentleman Spy | rare |
| dolly | Dolly LaRue | Fallow Deer | Canteen Sweetheart | rare |
| gladius | Gladius Maximus | Lion | People's Champion | rare |
| quack | Dr. Quackenstein | Pekin Duck | Galvanic Physician | epic |
| selene | Selene Nightbloom | Black Panther | Jewel Thief | epic |
| beep | Unit B33-P | Robot | Butler, Slightly On Fire | epic |
| tut | Pharaoh Tutankhamoose | Moose | Boy King, Wrong Continent | legendary |
| eagleton | President Baldwin Eagleton | Bald Eagle | Candidate for Everything | absurd |
| zorp | Zorp, Destroyer of Tuesdays | Alien | Definitely a Human | unhinged |

Thank you! Any questions, ask Dean, and he'll pass them on.
