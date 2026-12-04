# Landing page v2: make it look like the picture (Claude, 3 Dec 2026, rewritten after Dean's notes). Waiting for Dean's OK.

**The goal.** The site should look like `art2/landing-mockups/oversummoned-landing-mockup-02-new-logo.png`:
same layout, same night-city mood, same framed gold-on-dark style, top to bottom. Into that layout goes
the real content from the site. The fake parts of the picture (its hero cards, its AI Smudge, the news,
"Realm hopping") are swapped for real ones.

**The big idea of the page is the world, Chronoshade:** the whole world where every era landed at once
(castles, Big Ben, neon towers, market stalls). Aldermere is the town in the middle of it. Summoning is just one thing you do in the game, so the summoning
circle is no longer the centre of the page. The type-or-tap circle game leaves the top section.

## The page, top to bottom (matches the picture)

**1. Top bar** (as in the picture). The gold OverSummoned plaque logo on the left (already built on
branch `cinzel-headings`, commit a427764), then Heroes, Places, The story, Desktop pet, Sign in, the
music button, Follow on X, and the gold "Save my spot" button.

**2. The world (top section).** Full-width night view of Chronoshade, every era side by side, like the picture. Smudge in his
teal hooded cloak sits on a rooftop on the left, looking out over it. In the middle: the big logo
plaque, then "Collect heroes from all the wrong centuries." (the h1), the email box with the gold
"Save my spot" button, and "Closed beta" under it. The existing kicker and fine print stay, small.
- Art needed: the scene with no Smudge in it (taken from the existing poster art, with the thief painted
  out), and Smudge as his own layer on top, so he can move (idle, tail, cloak). A pixel Smudge already
  exists in `art2/pixel/smudge/` (standing, idle and stamp animations); he needs a sitting pose.
- Light movement only: the lightning flickers, neon signs blink, lanterns glow. Off for reduced motion.

**3. Hero cards row** (the picture's five framed cards with arrows). Real pixel cards from Poppy's kit,
in this order (Dean, 3 Dec: no two girls next to each other): **Cleocatra, Captain Blackbear, Morwenna
Duskwing, Gladius Maximus, Captain Stella Comet, Raspawtin**. Napoleon is out. The arrows scroll through more of the good ones; tap a card to flip it. Heading as in the
picture's gold style: "Meet a few of the heroes". Button: "See all heroes". No hero count.
- I checked all of the pixel cards: they look good, so none need remaking. If Dean doesn't like one,
  it gets swapped for another, not redrawn.

**4. How it works** (the picture's framed steps with a pixel picture each, our three steps and words):
Summon heroes / Put them to work / Gear up and fight. Pictures: the archive (with its circle redrawn,
no star), the Roman Dock, and a raid.

**5. Places where every era landed** (the picture's row of four framed scenes, but real): the nine
pixel place scenes, real names and eras from `rules.json` (Roman Dock, Ostia 79 AD; Speakeasy Safe,
Chicago 1927; Lofoten Ice Hole, Norway 870; and so on), each linking to its page. They loop gently
while on screen.

**6. What is in the game** (the picture's framed tiles with icons): all twelve real features with our
wording (Summon, Heroes, Work, Expeditions, Gear, Workshop, Training, Raids, Duels coming soon, City,
Shop coming soon, Desktop pet coming soon).

**7. See the game.** The three real screenshots, in the same framed style. Smaller than now.

**8. Questions** (the picture's banner with Smudge and a lantern, then our five questions).

**9. Last call** (the picture's framed banner with lanterns and flags). Our words: "Collect heroes from
all the wrong centuries.", "Free, on your phone or computer.", the email box and "Save my spot".
Not "sign-ups are now open": the beta is closed.

**10. Footer** (as in the picture). The logo plaque, real links only (Heroes, Places, The story,
Desktop pet, What's coming, Privacy, Terms, @OverSummonedHQ on X) and "Made by one human and one very
patient otter." No studio name, no copyright line, no Discord, YouTube or Reddit.

**Heads-up from Dean (3 Dec):** the game is changing a lot (ideas and mechanics from Thievn's Den).
Feature lists on this page may change; build sections so tiles and steps are easy to swap.

**Left out:** the picture's "Latest news" (made up) and its five-item strip (it repeats section 6).

## Art to make first (prices checked before spending)
1. **The city backdrop without Smudge or the thief,** wide for desktop and a taller crop for phones.
   Holopix edit of the existing poster art, about 20 to 40 credits.
2. **The pixel Smudge sitting on the ledge,** made from the existing pixel Smudge in
   `art2/pixel/smudge/` in Pixel Lab, on a transparent layer, plus a few idle frames. Price checked first.
3. **The archive's summoning circle redrawn** without the star, for the How it works picture.
4. Banner art for sections 8 and 9 (city edges, lanterns) can be cut from the same backdrop.

## Steps
- **V1.** Back up `main` to Thievn/oversummoned as `backup-pre-landing-v2-<date>`. Work on a branch.
- **V2.** Make the art above and show it to Dean.
- **V3.** Build the page section by section, keeping the sign-up form code (`js/wish.js`), analytics
  events, page title, description and FAQ data as they are.
- **V4.** Check at 360, 390 and 1366 wide, with reduced motion on and with scripts off. Keep the first
  screen light (images as webp, everything below it lazy-loaded).
- **V5.** Preview link for Dean. Merge to `main` only after his OK, deploy, check it's READY.

## Questions for Dean
1. OK to start? (Cards and world name are settled.)

---

# Landing page rework (Fable, 27 Nov). Opus builds: steps L1 to L5.

## What is wrong with index.html today
- **It never says what the game is.** The headline is "He stamped the wrong name. Now history keeps showing up." and the label is "A desktop pet with a filing problem". A new visitor cannot tell this is a free game where you collect hero cards, and the game is web-first, not a desktop pet.
- **No picture of the actual game anywhere.** Five images on the whole page, none a screenshot.
- **It is far too long:** about 9,400px on desktop and 16,200px on a phone, ten sections.
- **The sign-up line contradicts itself:** "The beta is closed. Smudge will let you in anyway."
- **The wording is roundabout** almost everywhere (most of it written by Fable). The wording rule in PLAN.md now applies here too.
- Sections only appear when scrolled into view, so anything that does not run the scroll script (previews, some crawlers, full-page screenshots) sees a mostly blank page.
- Duels and raids, the most exciting parts, are barely mentioned.

## The new page, top to bottom (target: 4 screens on desktop, 7 on a phone)

**1. Hero.** Left: the words and the sign-up form. Right: the live Smudge scene that is there now (keep it, it is the best thing on the page).
- Label: FREE BROWSER GAME · CLOSED BETA
- Headline: **Collect heroes from all the wrong centuries.**
- Under it: Smudge the otter keeps summoning the wrong people from history. Collect them as cards, send them to work while you are away, and battle bosses with your best team. Free, on your phone or computer.
- NO HERO COUNT anywhere on the site (Dean, 25 Nov and again 27 Nov: the roster keeps growing, so a number goes stale and sounds like a limit). Say "heroes", "new heroes added regularly", never "50".
- Form, right here, not a section later: email box + button **Get my invite**
- Small line: Free. Your invite arrives by email in about a minute.
- Smudge's speech bubble keeps his jokes. That is where his voice belongs.

**2. See the game.** Three real screenshots in phone frames (hero cards, a raid, the home screen), captured from the live game at 390x844. One short caption each: "Collect hero cards", "Fight bosses in raids", "They keep working while you are away". Add the duel table as a fourth when Duels opens to everyone.

**3. How it works.** Three steps, one line each:
1. **Summon heroes.** Every summon is a new character card: a Roman soldier, a pirate, a corgi who conquered Europe.
2. **Put them to work.** Send heroes fishing, digging and safecracking. They earn loot even when the game is closed.
3. **Gear up and fight.** Equip what they find, train them, and take on bosses.

**4. Meet a few heroes.** Keep the five flip cards. Heading: "Meet a few of them. New heroes are added regularly." Button: See all heroes.

**5. What you can do.** Four tiles, plain: Jobs, Raids, Workshop and Training, Desktop pet (optional: a small Smudge on your taskbar who reacts when you type. He counts key presses and never sees what you type.)

**6. Questions.** Is it free? (Yes. No ads. Nothing you can buy makes you stronger.) What do I need? (A browser. Works on phone and computer.) Is the beta open? (It is invite-only, and everyone who signs up gets an invite right away.) Does the desktop pet read my typing? (No. It only counts key presses.) Is my progress saved? (Yes, to your account, across devices.)

**7. Last call.** The form again, same wording as the hero, and the footer.

**Cut from the page** (they stay on their own pages, linked from the nav): the long story text, Lost property, Where he works, the mood picker.

## Steps for Opus
- **L1.** Back up to the secondary repo. Rebuild index.html to the outline above using the existing styles and the wording given here word for word. Keep the nav, the Smudge scene, the form's existing sign-up call (js/wish.js) and the receipt.
- **L2.** Capture the screenshots from the real game on a seeded test account; save as webp under `assets/v2/site/`; lazy-load everything below the hero.
- **L3.** Content must be visible without the scroll script: sections start visible, the reveal animation is an extra, and it is off for reduced motion.
- **L4.** Page title: "OverSummoned: a free idle card game with heroes from all of history". Meta description in plain words. Share image that shows the game, not only the logo. Check the page at 360, 390 and 1366 wide and look at the screenshots before shipping.
- **L5.** Send a `sign_up` event to the analytics already on the page when the form succeeds, and one for each "Get my invite" click, so the next change can be judged by numbers.

## Decided (Dean, 27 Nov)
- Smudge is not named in the headline; he is introduced in the sentence under it, and shown in the scene beside it.
- No hero count.

## Done (Opus, 27 Nov, build 1127p)
- L1 to L5 shipped. Backups: origin `backup-pre-landing-2026-11-27`, secondary repo `backup-oversummoned-game-pre-landing-2026-11-27`.
- Screenshots: Arrivals, a raid (room 1 of the Tiber Thing), and the Work screen (used instead of Home because it matches the caption "They keep working while you are away").
- Analytics events: `invite_click` on every "Get my invite" press, `sign_up` on success (with `where`: hero or bottom). The old `beta_signup` event still fires so older reports keep working.
- tools/run_seo.py FAQ filler fixed so it can't eat the section after the FAQ.
- Page length: about 6 screens on desktop, 7 to 8 on a phone.
