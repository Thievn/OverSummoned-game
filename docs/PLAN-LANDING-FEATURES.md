# Landing page: longer, with the features (plan, 5 Dec 2026)

Dean picked mock-up **A2**. He wants it longer, showing more of the game's features, the phone
companion, what's in the game now and what's coming soon. The rest of the site will get the same
look later; that's a separate job, not this one.

**Status: LIVE on oversummoned.com (5 Dec 2026, commit 83051488 on `main`, deployed by hand).** Old `main` backed up as `backup-pre-landing-a3-2026-12-05` in Thievn/oversummoned. Built on the branch as `/mock/a3`, so A2 stays as it is
to compare. Nothing goes live until Dean says so.

## The page, top to bottom

New sections are marked **new**. The rest are already on A2.

1. **Top:** logo, headline, sign-up, Discord, Smudge stamping in the circle. As now.
2. **Meet a few of them:** the animated flip cards. As now.
3. **new: "What you do"**: a grid of feature tiles. Each tile has a picture (real game art or a
   short clip we already have), a title and one or two lines in Smudge's voice:
   - **Summon:** stamp the ledger, fill the circle, see who comes through.
   - **Send them to work:** fishing, lock-picking and digging in places from every era. They bring
     home loot while you're away.
   - **Gear up:** eight gear slots, three signature pieces per hero, era sets.
   - **Duels:** your cards against someone else's.
   - **Raids:** bosses too big for one team (the Drowned Ninth clip).
   - **The city:** friends, gifts, a mailbox, and a look at anyone's crew.
   - **Guilds:** up to thirty players, one shared goal a week.
   - **The market:** trade with other players. Put spare gear on your stall and name your price.
   - **Rebirth:** reach level 99, start the skill again, keep a bonus.
4. **new: "Smudge on your phone" (coming soon):** the phone companion, for keeping up when you're
   away from the computer:
   - check missions and collect loot;
   - send Smudge and a team out, including long missions;
   - play duels;
   - look at and sort your cards;
   - later, a "Smudge is back with loot" alert.

   It's clear that the computer is the full game and the phone is the companion. Picture: a
   phone outline holding a mock phone screen built from real game art (mission tiles with a place
   picture and the heroes' cards). The outline is a plain device shape, not a character, so it's
   fine to draw in code.
5. **new: "ChronoShade" (coming later, Dean 5 Dec):** the big open world. One city where every era
   landed at once, because of Smudge's botched summoning. You walk it with Smudge and your heroes
   beside him, and there are things to do all over it. **Light MMO features (Dean, 5 Dec):** other
   players are out in the city too, so you can bump into them, meet up, trade and team up. It's
   "light", not a full MMO: no promise of huge crowds or a grind. Kept general on purpose: which parts come
   over from the Thievn's Den ideas is still open, so the page doesn't promise specifics. Picture:
   one of the full place scenes we already have, or the ChronoShade reference art, labelled as an
   early look.
6. **new: "Smudge on your desktop" (coming soon):** the desktop pet. He sits above your taskbar
   and stamps while you type, earning for the same account. Uses the pixel stamping Smudge we
   already have.
7. **What Smudge gets up to:** the three clips. As now.
8. **Raid boss:** the Drowned Ninth. As now (it may move into the raid tile instead, to avoid
   showing it twice; I'll show both).
9. **new: "In the game now / coming soon":** three short columns, taken from the roadmap page:
   - **In the beta now:** summoning, work and places, gear, duels, the city, guilds, the market,
     rebirth.
   - **Being built:** fair server rolls, mastery, the town crier feed, live guild chat.
   - **Coming later:** the ChronoShade open world, the phone companion, the desktop pet, new heroes
     every month, guild raids, seasons, events, daily stamp, titles.

   No dates. Links to the full roadmap page.
10. **new: "Fair play":** every hero is earned, odds are shown openly, and players trade with each
    other on the market. **No mention of a shop** anywhere on the page (Dean, 5 Dec).
11. **Come and test it with us**, now with a **new** snippet in Smudge's voice about the game being
    built from players' feedback (Dean, 5 Dec), and the **closing sign-up**. Options shown to Dean:
    - A (my pick): "I'm not building this alone. Honestly, I'd make a mess of it. Every idea, every
      'this broke' and every 'what if the badger had a bigger stick' goes in the ledger, and a lot of
      them end up in the game. So tell me things. I'm listening. I'm also holding a stamp, so be nice."
    - B: "Half the best bits of this game came from players poking at it and telling me what they
      found. The other half were accidents. Join the beta, hop in the Discord, and help me decide what
      gets stamped next. Your idea could be the next thing I summon by mistake."
    - C (short strip): "This game gets built the way I do summonings: you shout suggestions, I stamp
      the book, and we see what comes through. Come and shout."
    - Plain line beside it: "We read every bit of feedback from the beta and the Discord, and it
      shapes what we build next."

Every section gets a phone layout: tiles stack into one or two columns, and the phone picture sits
under its text.

## Art and cost

- Mostly art we already have: hero cards, place scenes and clips, the Drowned Ninth, loot icons,
  the pixel stamping Smudge, the landing icons.
- Possibly new: small pixel icons for tiles that have no picture yet (the city, guilds, market,
  rebirth). If needed, Pixel Lab at about 1 generation each, priced first. Roughly 5 to 10 in all.
- No Scenario, ElevenLabs or Grok spend.

## Words

- **No shop.** Mention the trading market and the coming open world instead (Dean, 5 Dec).

- Feature lines in Smudge's voice, fun but clear. The sign-up note stays plain.
- Closed beta wording. No hero count. No "free". No Steam on the landing page (Dean's rule for the
  landing, 5 Dec). The roadmap page still mentions Steam; leave that page for the site-wide redo.

## Questions for Dean

1. Is everything in "In the beta now" really playable by testers today (city, guilds, market,
   rebirth)? The roadmap page says so, but I'll check the game before the page claims it.
2. Phone companion: say "coming to phones" without naming app stores? (Suggested: yes, for now.)
3. Keep the raid boss as its own section, or fold it into the raid tile?
4. Which feedback snippet: A, B or C?

## Built (5 Dec, evening)

Dean's answers: most of "in the beta now" is playable; "coming to phones" (the companion links to
the account for the idle and auto stuff, not a full PWA); the Drowned Ninth goes inside the Raids
tile; the open world gets an icon only, no Thievn's Den screenshots; build a mock companion app from
what we have. Feedback snippet A used (Dean didn't pick; easy to swap).

- `/mock/a3`. Code in `tools/mock/build_mock3.py` (the A3 block), styles under `.a3` in
  `css/mock3.css`. Screenshots: `docs/mockups-2026-12-05/a3/`.
- The phone companion is HTML built from real game art: place scenes as job tiles, the heroes'
  pixel sprites, the landing icons. A loot note slides in, bars fill, "Collect" pulses. Labelled
  on the page as a mock-up.
- No new art and no generations spent. ChronoShade uses the map icon; the desktop pet section
  plays the pixel stamping Smudge.
- Flaws: on phones the eight feature tiles stack in one long column (the page is long on a phone);
  the hero faces in the phone app are whole tiny sprites, not face crops; "Pemberton" in the duel
  invite is a made-up player name.
