# OverSummoned: read this first

You are working on OverSummoned (oversummoned.com), Dean's game. He is a solo developer with a
full-time job, and he's in the game as "Steven". He wants plans before building, plain answers,
and honesty about what works and what doesn't.

**Start every new task by reading `docs/PLAN.md`.** It is the master plan: every decision, the
standing rules, the asset IDs and the open questions. The other plans are in the root
(`PLAN-PET.md`, `PLAN-CITY-DUELS.md`, `PLAN-LANDING.md`) and in `docs/`. If they disagree, the
newest date wins. Ask Dean when it isn't clear.

## The game in one paragraph

A web-first idle collecting game. Smudge, a hooded otter apprentice, botched a summoning, and people
from every era came through as animals: history, pop culture and made-up characters with pun names.
Players collect them as hero cards (rarities up to "absurd" and "unhinged"; human forms are the
rarest), gear them up, send Smudge to work (fishing, lock-picking, digging), and play Duels. An
optional desktop pet (Godot) sits on the taskbar and earns for the same account as you type. **The
desktop pet syncing with the web game is the whole point.** Nothing is sold that gives power.

## How the repo works

- **Static site, no build step.** Files at the root are the site. `index.html` is the landing page,
  `play.html` the game, `admin.html` Dean's admin panel, `js/` and `css/` the code.
- **Hosting:** Vercel project **thievns-den** (team thievns-projects). Do not create another project.
  Pushing to `main` should deploy the live site, but since 28 Nov 2026 pushes have not triggered a
  deploy (the GitHub link in Vercel may need reconnecting). Until that's fixed, deploy by hand from
  `main` with the Vercel tools and check the deployment is READY. `vercel.json` holds the security headers. Any new outside
  domain (an API, a CDN) must be added to the Content-Security-Policy there or it will be blocked.
- **Database:** Supabase project `eresamyqxarlrdgudgrw`. SQL lives in `supabase/`, and
  `SUPABASE.md` gives the order. **Dean approves every database change before it is applied.**
  Game and social data are checked on the server so players can't cheat.
- **Game rules and content:** `data/rules.json`. Hero and place pages and the sitemap are built from
  it with `python3 tools/build_pages.py`. Never edit `heroes/` or `places/` by hand.
- **New hero checklist:** its `rules.json` entry with its three own gear pieces plus a full era set
  in the loot pool, card art at `assets/v2/heroes/<id>.webp` with a fully transparent background,
  then run the build script. Its page must be interesting on its own. Update SEO and the sitemap.
- **Build number:** when going live, run `python3 tools/bump.py <build> [version]` and add the matching entry to
  `data/notes.json`. Never edit the build number by hand in one place only.
- **Tuning numbers:** `rules/build.py` and the other scripts in `rules/`.
- **Desktop pet:** `desktop/` (live version), `desktop-pet2/` (new front-facing pet),
  `desktop-fable/` (kept as a backup, leave it alone). Godot 4.
- **Art:** `art2/` (source art, training sets, the 2D head-turn pieces in `art2/smudge2d/`) and
  `assets/` (what the site serves).

## How to work with Dean

1. **Plan first.** For anything bigger than a small fix, write the plan, show it, and wait for his OK.
2. **Back up before big changes.** Before any big change to the live site, push the current `main`
   as a branch named `backup-<what>-<date>` to the backup repo **Thievn/oversummoned**. Earlier
   backups are there.
3. **Don't push live without asking.** Pushing to `main` puts it on oversummoned.com. Use a branch
   until Dean says it's ready.
4. **If something blocks you, stop and say exactly what to change.** A missing connection, a blocked
   website, a permission. Never spend his paid credits (Scenario, ElevenLabs, Grok) to get around
   a block.
5. **Check credit costs first.** Run Scenario jobs with `dry_run` to see the price before any big spend.
6. **Say what something is before showing it.** Label everything as either a **finished piece** or
   **raw material**, and point out its flaws yourself. Never say two things match when they don't.
7. **Something he points out isn't always urgent.** It can go on the to-do list.
8. **He jumps between topics.** Keep track of open threads in the plan docs so nothing gets lost.

## Writing rules

- **Instructions, tutorials and how-to text:** plain, everyday English that sounds like a person
  wrote it. No clever, roundabout or "AI-sounding" phrasing.
- **In-game text:** cute, fun and in **Smudge's voice**. Smudge is the voice of everything. Never
  make an object (the ledger, a door, the book) talk or act. Not too blunt, not flat.
- **Never state a hero count anywhere.** The roster keeps growing ("and counting").
- **It's a closed beta.** Signing up gets you access by email. Don't call it open or instant.
- **Card bios** never get cut off mid-sentence. A true fact may sit inside the bio.

## Art rules

- **No fake art.** Never draw characters or faces with code (circles for a mouth, CSS shapes).
  Use real drawn assets and proper tools, and name the paid tool that would do it right. Dean will pay.
- **Smudge must always be the same otter.** Start from his real drawings (the turnarounds listed in
  `docs/PLAN.md`). AI redraws of his face or body have drifted every time. AI may only repaint tiny
  areas, like the eyes.
- **Smudge is the only animated thing.** Hero cards are still art. DragonBones is the rig tool,
  settled. Don't re-price Spine or other tools.
- **Transparent backgrounds everywhere**, with no leftover white. Check more than once.
- **Cosmetics** are separate pieces laid on the one standard Smudge, never a new otter wearing them.
- **Card size** is the TCG card exactly as the landing page shows it (5:7, 201 x 282 px), settled 6 Dec.
- **3D is shelved.** Don't restart it unless he asks.
- **Humans and animals are separate cards**, never dual portraits. Dolly is a full deer.

## The demo (decided 6 Dec 2026)

The web game is the first part of the game while the rest (planned in Godot) gets built. The city,
market, shop, duels and map aren't open yet; players see a "coming soon" sign. **Never call it a demo
anywhere players can see** (Dean, 9 Dec). Trading is gear and loot
only. The story page says "coming soon" until Dean approves the new lore. Details: `docs/PLAN.md`.

## Money and fairness

Nothing that gives power is for sale. Cosmetics for Smudge, Steam trading for cards (no cash market
of our own), and fair extras like bag space that can also be earned. Odds are shown openly.
