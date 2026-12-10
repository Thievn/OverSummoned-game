# Plan: phone loading screens and the phone summoning room (10 Dec 2026, waiting for Dean)

Dean asked for:
- loading screens where Smudge does different things, with different expressions, or something fun and unique;
- no three floating cards behind Smudge outside the landing page;
- the summoning circle not sitting on top of books;
- a summoning room made for phones, with things in the scene that move.

Pixel Lab balance today: 222 generations until 2 Jan 2027.

## 1. The phone summoning room

What's wrong now: phones get a tall crop of the landing-page archive. The three rarity cards float behind Smudge, and
the circle is drawn over the books and scrolls on the floor.

New room, tall, made only for phones:
- Smudge's circle on a clear stone floor in the middle, nothing under it.
- Shelves up both sides, a round window at the top with moonlight, his desk with the ledger to one side.
- No floating cards. The landing page keeps its own copy and does not change.
- Things that move (each is its own small pixel animation, laid over the room):
  - candle flames (we already have these);
  - floor runes that pulse brighter as the ink fills, then flare on a summon (we have the ring already);
  - a book on the shelf that slides out and back in now and then;
  - an ink bottle on the desk with a drip;
  - dust motes drifting in the moonlight;
  - a moth that circles the nearest candle.
- Desktop keeps the current wide room for now, minus the floating cards.

Cost: room background 2 to 4 tries at about 10 each (20 to 40), five moving props at about 7 to 10 each
including a retry (40 to 50). **About 60 to 90 generations.**

## 2. Loading screens

One scene picked at random each time the game loads, each with its own short Smudge line under it. Smudge is
always the approved pixel Smudge C. Each animation starts and ends on his own approved frame, and I check every
frame against him; any frame where his face or body drifts gets cut, as with the hero moves.
- **Stamping** (we have it): the current one, kept as one of the set.
- **Asleep on the ledger:** snoozing on the open book, wakes with a jolt and pretends he wasn't. "I was resting my eyes."
- **Chasing a page:** a loose page flutters away and he hops after it.
- **Ink everywhere:** he shakes the quill and splatters himself, then blinks.
- **Fishing in the circle:** he dangles his rod into the glowing circle and reels something in.

Expressions (sleepy, startled, smug, wince) are done by repainting only his eyes and mouth with Pixel Lab's
inpaint tool, which the art rules allow. His face is never redrawn whole.

Cost: four new scenes at about 7 each plus retries (40 to 60), expressions at about 4 each (15 to 20).
**About 55 to 80 generations.**

## Total and order

About 115 to 170 of the 222 left. My order:
1. The room first, because players see it every time they summon.
2. Two loading scenes (asleep, chasing a page).
3. The other two loading scenes after the 2 Jan refill, so there's a buffer for fixes.

Risks:
- Pixel Lab has drifted Smudge's face before. If a scene can't be made without drift, I'll drop it rather than
  ship a different-looking otter.
- The room background is AI-made. It may take a few tries to get a clean floor with no clutter under the circle.
