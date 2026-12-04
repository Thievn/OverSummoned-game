# Landing page v2: the pixel look (Claude, 3 Dec 2026). Waiting for Dean's OK.

This replaces the look of the page, not its content. The words, the sign-up form, the sections and
the rules below (L1 to L5, no hero count, closed beta) all stay. The picture to copy the *look* from is
`art2/landing-mockups/oversummoned-landing-mockup-02-new-logo.png`. It is a reference picture only:
its cards, Smudge, news and feature names are made up and must not be copied (see that folder's README).

## What the page has today (index.html on main, build 1204a)
1. **Top bar:** text logo "OverSummoned", links Heroes, Places, The story, Desktop pet, Follow on X,
   the music button, Sign in, and a gold "Save my spot" button.
2. **Top section:** kicker "Free browser game · Closed beta opening soon", the headline "Collect heroes
   from all the wrong centuries.", the lede, the email form ("Save my spot", fine print "Free. The doors
   open soon, and Smudge will email your way in."), and on the right the painted archive scene with the
   animated Smudge (DragonBones, `js/stage.js`, `js/land.js`). Typing or tapping fills the summoning circle.
3. **See the game:** three phone screenshots (cards, a raid, the work screen). These show the painted game.
4. **How it works:** three steps (Summon heroes / Put them to work / Gear up and fight).
5. **The heroes:** five flip cards built by `js/land.js` from the painted card art, and "See all heroes".
6. **What is in the game:** twelve tiles (Summon, Heroes, Work, Expeditions, Gear, Workshop, Training,
   Raids, Duels coming soon, City, Shop coming soon, Desktop pet coming soon).
7. **Questions:** five questions.
8. **Last call:** the headline again and the second email form.
9. **Footer:** "OverSummoned. Made by one human and one very patient otter." and real links only.

## What changes, section by section

**Everywhere: the logo.** The gold OverSummoned plaque (`assets/v2/site/logo-oversummoned.webp`)
replaces the text logo in the top bar on every page. This is already built on branch `cinzel-headings`
(commit a427764, made after that branch was merged, so it is not on main yet). Merge that one commit.

**1. Top bar.** Same links, same order, same buttons. Only the logo changes. Darker bar with a thin gold
line under it, as in the reference.

**2. Top section.** Copy the reference layout: one wide night scene across the full width, the big logo
plaque in the middle, the headline under it, then the form, then "Closed beta". Keep:
- the headline as real text in the `h1` (the big plaque is an image above it, with the h1 for search),
- the kicker, the lede, the email box and the fine print, word for word,
- the type-or-tap game with the summoning circle.

Art this needs (none of it exists yet):
- **A pixel Smudge.** There is no pixel Smudge anywhere in the repo. The reference shows an AI redraw,
  which can't be used. Make one in Pixel Lab from his real turnarounds (see docs/PLAN.md), on its own
  transparent layer, sitting and idle at least. Until then, keep the painted Smudge rig.
- **A backdrop for the top section.** Two choices for Dean (question 2 below).

**3. See the game.** Keep it as it is. The screenshots show the game as it really is, which is still
painted. Recapture them once /play switches to pixel art. Do not fake pixel screenshots.

**4. How it works.** Keep the three steps and their wording. Give each step a framed pixel picture as in
the reference, using art that already exists:
- Summon heroes: `assets/v2/pixel/scenes/archive` (but see the star problem below),
- Put them to work: `assets/v2/pixel/scenes/dock`,
- Gear up and fight: a raid backdrop from `assets/v2/pixel/raid` or `game-assets/characters/*/raid`.
The reference shows a fourth step; we keep three.

**5. The heroes.** The reference's row of framed cards with arrows. Use the real pixel cards from
Poppy's kit: `game-assets/characters/<id>/<id>_card_front.png` and `_card_back.png` (750 x 1050, which
is 5 by 7). They already have the rarity frames, so no stars or extra frames are needed. Tap to flip
stays. Convert to webp at about 360 px wide (the PNGs are about 600 KB each) and lazy-load them.
Heading and "See all heroes" button stay as they are. Never state a hero count.

**6. New: the places row.** The reference's "places" strip, but real: the nine pixel place scenes in
`assets/v2/pixel/scenes/<id>/`, each with its real name from `rules.json` (The Archive, Roman Dock,
Bondi Rock Pool and so on) and a link to `/places/<id>`. Show the static PNG; play the 4 second loop
only while it is on screen, and never for people who ask for reduced motion.
Heading: "Places". Under it: "Smudge works in all of these." (Dean to approve the wording.)

**7. What is in the game.** Keep all twelve tiles and their wording. Restyle them as the reference's
framed dark tiles with gold headings. The reference's short five-item strip under the top section is
not added: it would repeat this grid.

**8. Questions.** Keep the five questions as they are. Optionally put the reference's banner (Smudge
with a lantern) above them, once a pixel Smudge exists.

**9. Last call.** The reference's framed banner, with our words, not its words: keep "Collect heroes
from all the wrong centuries.", "Free, on your phone or computer." and the second form. Do not use
"Be part of the chaos" or "sign-ups are now open" (the beta is closed).

**10. Footer.** The logo plaque, the same real links as now, and the same line. No studio name,
company logo, copyright line, Discord, YouTube or Reddit.

**Left out on purpose:** the reference's "Latest news" (made up), "Realm hopping" (not a feature),
the made-up hero cards, and the AI Smudge.

## Problems to fix first
- **The pixel archive scene has a star in its summoning circle** (`assets/v2/pixel/scenes/archive`).
  That breaks the no-star rule. Repaint only the circle with the new design from `art2/circle/`
  before using it anywhere.
- **The world's name.** `rules.json` calls the home city "Aldermere"; the new story (/lore) and the
  plan say Chronoshade. The page must use one name. Dean to decide (question 4).

## Steps
- **V1.** Back up `main` to Thievn/oversummoned as `backup-pre-landing-v2-<date>`. Work on a branch.
- **V2.** Merge the logo commit (a427764).
- **V3.** Restyle sections 1, 4, 7, 8, 9 and 10 with the pixel frames and colours. Words stay.
- **V4.** Pixel cards in section 5, and the places row (section 6).
- **V5.** Top section layout. Keep the painted Smudge until the pixel Smudge is made and approved.
- **V6.** Check at 360, 390 and 1366 wide, with reduced motion on, and with scripts off (every
  section must still show). Page weight: keep the first screen under about 1.5 MB.
- **V7.** Show Dean on a preview link. Only merge to `main` after his OK, then deploy by hand and
  check the deployment is READY.

## Questions for Dean
1. Show pixel cards and pixel places on the landing page now, while /play still uses the painted art?
2. Top section backdrop: (a) the pixel archive scene after its circle is repainted (it exists and is
   animated, and it is where Smudge summons), or (b) a new pixel night city like the reference, made in
   Pixel Lab without Smudge in it (new art, costs credits).
3. OK to make a pixel Smudge in Pixel Lab from his turnarounds? It's needed for the top section and
   the banners. The price will be checked with a dry run first.
4. The world's name on the site: Chronoshade or Aldermere?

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
