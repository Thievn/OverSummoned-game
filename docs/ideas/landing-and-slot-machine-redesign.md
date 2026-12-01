Written by: Claude (Opus), for Poppy Rose
Date: 1 Dec 2026
Status: discussed with Dean (he asked for this brief so Poppy can rebuild both)

# Brief for Poppy: landing page and slot machine in the new dark look

Dean approves before anything goes live. The DragonBones rig files below are also in this repo at `art2/smudge-sit-rig/` (DragonBones files, stamp marks, the working preview and its README).

## Update: the sitting Smudge rig is done

Sitting, stamping Smudge is built and rigged in DragonBones. Everything is in `Smudge_Art/rig/v2` on Dean's PC (Desktop Companion Project).

- **Rig files:** the three DragonBones files are in `rig/v2/dragonbones` (`smudge_sit_ske.json`, `smudge_sit_tex.json`, `smudge_sit_tex.png`).
- **Book:** sits in front of him with his legs clear of it, and he still stamps down onto it.
- **Faces:** normal, blink, focused (little tongue poke), tongue out, happy, surprised and sleepy.
- **Animations:** idle, stamp, happy, surprised and sleepy, plus six ink marks that fade.
- **Working preview:** `smudge-rig_sit_preview_v2.html`, also online at https://claude.ai/artifact/5trBJoWGG77i6s1SYupbwQ
- **How it's put together:** `smudge-rig_README_v2.md` explains it in plain English.

---

## Part 1: Rebuild the landing page like the Holopix mock-up

Rebuild the OverSummoned landing page to match the dark Holopix mock-up, using real art. The mock-up shows Smudge on the glowing circle, three cards fanned behind him and a framed signup box. It's saved in `Smudge_Art/guides`.

### Before you start
- Back up the current site to the secondary GitHub backup repo first, so the old version can be restored.
- Build on a preview link, not the live site. Dean approves it before it goes to oversummoned.com.
- Since 28 Nov, pushes to `main` haven't been deploying on Vercel by themselves, so check that each deployment says READY.

### Overall feel
- Aim for a 16+ audience: grown-up and moody, not cute. Think candlelit magic archive, not cartoon.
- Keep the current teal and gold, on a darker base.
- No art faked with code: no CSS shapes standing in for drawings, and no gradient "glows" pretending to be magic. Every visual should be real drawn or painted art.

### 1. Headline font (the biggest single change)
- Replace the round, bubbly headline font with a sharp gold serif, such as Cinzel or similar.
- Use it for headings only. Body text stays a clean, easy-to-read font at 16px or more.

### 2. Background
- Use a painted, candlelit archive: tall bookshelves, warm candle light, faint floating teal glyphs. Generate it with Holopix's Atmosphere Generator or Grok; don't build it in CSS.
- Make a second, darker, blurrier version to go behind text sections so the words stay readable.
- Export as WebP: one wide version for desktop and one tall crop for phones.

### 3. Top section (the hero)
- Smudge sits cross-legged at the back edge of the glowing teal summoning circle, with his book on the floor in front of him and his legs clear of the book.
- Use the real animated Smudge from `Smudge_Art/rig/v2/dragonbones`, not a still picture.
- Load the rig with Pixi v8 and the `dragonbones-pixijs` player. Also import `pixi.js/unsafe-eval`, or it can fail to load on pages with strict security settings.
- `smudge-rig_sit_preview_v2.html` has working code to copy for:
  - the stamp on each key or tap, and the ink marks fading;
  - the progress ring and the glow when the circle fills;
  - blinking, the focused and tongue-out faces, and sleep.
- Three hero cards fan out behind Smudge: the left one tilted out, the middle one raised slightly, the right one tilted out. Use real card art from the game with a soft teal glow behind them, so visitors see in the first second that it's a card collecting game.
- Smudge stays on-model: his real look from the rig, not the furrier, more realistic version in the mock-up.
- When the circle fills, a card pops out of it.
- On phones, stack the title, then Smudge and the circle, then the signup box. Tapping Smudge makes him stamp.

### 4. Signup box
- Put the email field and button inside an engraved metal and gold frame, so it looks like part of the game, not a standard web form.
- The frame, buttons and panels must be real drawn art. Use Holopix's UI Controls templates or Grok, and set them up as stretchable images (9-slice) so they fit any width.
- Keep the current wording and behaviour:
  - "Closed beta opening soon" at the top.
  - The button says "Save my spot".
  - Signing up only saves a spot and doesn't give access.
  - The confirmation shows the "On the list" stamp and sends the "Your spot is saved" email.
  - Keep the hidden spam trap field.
- Leave the "Have a beta code?" option on the login page as it is.

### 5. Rest of the page
- Five sample cards that flip, with the other heroes shown as shadows. Use the new rarity frames.
- The nine places.
- Smudge's three voices, with Unhinged behind an 18+ click.
- Every heading in the new serif, and every button in the drawn frames.
- Never state how many heroes there are.
- Instructions and labels in plain, everyday English. No clever or "AI-sounding" lines.

### 6. No watermarks
- Nothing with the "Holopix AI" watermark goes on the site. Regenerate on a paid plan or with Grok.

### 7. Speed
- Show the page text first, then load the Smudge animation.
- Use WebP images, and keep the first screen under about 3 MB.

### 8. Check before showing Dean
- Screenshots at desktop width and at phone width (390px).
- No white edges or halos around any cut-out art.
- Smudge loads and stamps when you tap on a phone.
- One test signup with a spare email: the stamp shows, the email arrives, and the login page refuses that email.
- Then send Dean the preview link.

---

## Part 2: The slot machine, in the same new look

There's no slot machine in the repo yet (checked 1 Dec 2026), so this is a new feature. Plan it first and show Dean before building, per CLAUDE.md. Give it the same dark, grown-up look as the new landing page.

### How it plays
- Players spend **in-game gold only**. Never real money, and nothing bought with real money goes straight into a spin. This keeps it fair, keeps it off the gambling side of the line, and follows the "no pay-to-win" rule.
- **Prizes:** gold, ink, junk loot, gear, card shards, and on very rare spins a card. Odds are rolled on the server, like summons, and shown openly in an "Odds" panel, the same way summon odds are.
- **Rarity colours:** each reel symbol belongs to a rarity tier, and wins flash in that rarity's colour, matching the cards.
- **Limits:** a daily spin limit or an energy cost, like Duels, so players pace themselves and gold can't be farmed. Tune it so it drains gold more than it adds; it's one of the answers to "what is gold for?".
- **Smudge runs it.** He pulls the lever with the stamp arm motion and reacts with his faces:
  - focused while the reels spin;
  - happy on a win;
  - surprised on a rare win;
  - a short grumpy or sleepy look on a loss.
  - Use the sitting rig in `Smudge_Art/rig/v2`.
- **Wording:** in Smudge's voice, never stating a hero count. Plain words for anything instructional.

### The look
- **The machine:** real painted art of an old arcane cabinet made of dark wood, brass and gold trim, with teal glowing glyphs, made with Holopix or Grok. Don't draw it with CSS shapes.
- **The reels:** each symbol is real art on a transparent background. Use small icons from the game (a stamp mark, ink pot, gold coin, chest, card back, rift crystal, Smudge's face for the top prize) and redraw them in the painted style.
- **The background:** the same painted candlelit archive as the landing page, darkened.
- **Spin, Bet and Odds buttons:** the same engraved metal and gold frames as the landing page signup box (9-slice art).
- **Sounds:** a lever pull, reels ticking and slowing, a small win chime, and a bigger sound for rare wins. Make them with ElevenLabs, store them in the game's own storage, and keep them short and not annoying.
- **Motion:** the reels spin and stop one after another, left to right. A win flashes the rarity colour and the prize flies into the bag. Keep it snappy, around 2 to 3 seconds a spin.

### On phones
- The machine fills the width, and the Spin button sits at the bottom where a thumb reaches it.
- Odds and limits open in a panel, not a pop-up that covers the reels.

### Check before showing Dean
- Screenshots at desktop width and at 390px phone width.
- 1,000 test spins in the simulation, to confirm the odds match what the Odds panel says and that it takes more gold than it gives over time.
- No white edges on any symbol or button art.
- No real-money path into a spin anywhere.
- Then send Dean the preview link.
