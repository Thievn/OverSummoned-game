# OverSummoned: the pixel master plan

Written 4 December 2026 for Dean. This is a plan, not finished work. Nothing in it is built unless
it says so. Each step ends with something you look at and approve before the next one starts.

## Where things stand today

Built and waiting on the branch (build 1204b), not live until you say so:

- The new dark landing page with the night scene, the gold logo, flipping pixel cards, looping pixel
  places and a raid clip.
- The story as a book you page through.
- A darker, more gold theme across the site. The game screen `/play` is only recoloured.
- The raid test at `/raid-test` with all 50 kit heroes animated.

Honest flaws in what exists:

- The pixel Smudge on the landing page is an early test, not the final Smudge.
- The logo is lettering from the Cinzel font. It is close to your reference, not the same.
- The game itself still uses the painted cards and the DragonBones Smudge.
- The story text is lore draft 3, which you have not approved yet.
- Only ten heroes have raid abilities. Balance is rough.

## The order of work

### Step 1. Pixel Smudge, top quality

This comes first because everything else stands next to him.

- I make my version of Smudge at the largest size that stays crisp (about 128 to 160 pixels tall),
  starting from his real turnaround drawings, never from a description.
- You get it as raw material, side by side with Poppy's version and the real drawings. I point out
  where mine drifts from the real otter. You pick, or send it back.
- Only after you approve the still do I make the clips: idle, walk, fishing (cast, wait, strike,
  reel), lock-picking, digging, stamping, carrying, cheering.
- Risk: AI redraws of his face have drifted every time. If the face drifts, the fix is hand
  correction of the face pixels on each frame, which is slow but reliable. I will say so rather
  than ship a different otter.
- You see: one sheet of stills first, then one clip (fishing) before the rest.

### Step 2. Big hero versions

The heroes who stand with Smudge on a job and power him up.

- Start with ten heroes at the same scale as the new Smudge, each with idle, a work action and a
  cheer. You review those ten before any more are made.
- Poppy's kit heroes that hold up at that size are kept. The ones that do not are redone.
- Then the rest, in batches of ten, each batch reviewed.
- Hero cards stay still art. Only Smudge and these job heroes move.

### Step 3. Job scenes in pixel

- Dock, vault, dig site and the other places, redrawn as scenes Smudge and a hero can stand in,
  using today's nine pixel scenes as the reference for style and colour.
- Each scene needs: a back layer, a standing line, the thing being worked (water, lock, ground), and
  a spot for the hero.
- You see: the dock first, with Smudge fishing in it, as one working sample.

### Step 4. Pixel art inside the game

- Swap the painted cards in `/play` for the pixel cards, then the work screen for the pixel scenes.
- This is the first step that changes what players see in the game, so it goes on a preview link
  and waits for your OK. A backup of `main` goes to the backup repo first.
- The card size fix (standard 5 by 7) from `docs/card-system.md` section 6b should be done in the
  same pass, since the card code is open anyway. It still needs your OK.

### Step 5. Side-scrolling raids replace the current raids

- Rules for every hero's ability, not just the ten that have one now.
- Balance: enough test runs with fixed seeds that a fair team wins about as often as it should.
- The seven other bosses, following `docs/RAID-BUILD-GUIDE-POPPY.md`. Each boss must make sense for
  its place, the way the Drowned Ninth belongs to the Roman dock. No ink in bosses or their names.
- Server checks so raid results cannot be faked. This part changes the database, so you approve the
  SQL before it is applied.
- The old raids stay until the new ones are approved. Then they are switched, with a backup first.

### Step 6. The world

Later, and not designed yet: small characters walking around a place you can explore. Before any
art, this needs a one-page design from you and me: what you do there, why you would go, and how it
ties to the cards and jobs. I would not start art for it until steps 1 to 4 are in the game.

### Step 7. Could the game be built in Godot?

Short answer: yes, it could. I do not recommend moving the whole game there now.

What carries over as it is:

- All the art: pixel cards, scenes, sprite sheets.
- The rules data in `data/rules.json`.
- The Supabase database and the server checks. Godot can talk to Supabase over the web the same way
  the site does.
- The desktop pet, which is already Godot.

What would have to be rewritten:

- Every screen of the game. The site is HTML, CSS and JavaScript, and none of that runs in Godot.
  That is the summon screen, the collection, gear, work, expeditions, workshop, training, raids, the
  city and the account screens.
- Sign-in, saving and the offline handling.
- The hero and place pages would stay as web pages either way, because search engines need them.

What you would gain: one engine for the game and the pet, smoother animation, an easier path to a
Steam build.

What you would lose: the game is web-first, and a Godot game in a browser loads slower, is heavier
on phones, and cannot be read by search engines. Updating a web page is instant; updating a Godot
build is not.

Size of the job: a full rewrite of the game's screens. That is months of work for one person, not
weeks, and during that time the web game would get no new features.

My recommendation: keep the game on the web. Build the pieces that really need an engine (the
side-scrolling raid and, later, the world) so that they could be moved to Godot one day, with the
rules kept separate from the drawing, as the raid test already does. Decide about Godot again when
the world is designed, because the world is the part that would benefit most.

## Pixel Lab costs

What I know for certain, from what was spent on 4 December:

| Thing | Cost in generations |
| --- | --- |
| One wide scene, 688 by 384 | 25 |
| One batch of 16 small objects at 64 pixels | 10 |
| Balance before the landing page art | 3,324 |
| Spent on the landing page art | 35 |

What I do not know yet: the exact price of a large animated character and of each animation clip at
the size Smudge and the heroes need. Before each step I will look the price up, give you the total
for that step, and run nothing until it fits the balance. I will not guess those numbers here.

Rough shape of the spend, to be replaced with real numbers step by step:

- Step 1 (Smudge) is small in count: one character and about ten clips.
- Step 2 (heroes) is the big one, because it is every hero times three clips.
- Step 3 (scenes) is about nine wide scenes plus layers.
- Step 5 (bosses) is seven large animated bosses, each with several clips.

## Decisions waiting on you

1. Put the dark landing page, story book and theme live? (Backup first.)
2. Approve or mark up lore draft 3, since the story book shows it to the public.
3. Go ahead with step 1, the pixel Smudge still?
4. The card size fix in `docs/card-system.md` section 6b.
5. Godot: agree with "keep the web, decide again at the world", or not?
