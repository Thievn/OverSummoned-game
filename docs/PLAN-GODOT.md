# Plan: from the web demo to the real game in Godot (6 Dec 2026)

Status: **a plan for Dean to read. Nothing here has been started.** Time estimates are rough guesses
for one person working evenings with Claude's help, not promises.

## 1. Short answers

| Question | Answer |
|---|---|
| Godot or Unity? | **Godot.** Reasons in section 5. |
| Can we reuse everything? | **Almost all the art, sound, data and the server: yes.** The web page layout (HTML/CSS) and the JavaScript game code: no, they get rebuilt. |
| Would it look better? | **Yes**, mainly from real 2D lighting, glow shaders, particles and a proper camera. That's the part a browser page can't do well. |
| Would it perform better? | **Yes as a downloaded game** (Windows, Steam). **No in a web browser**: a Godot web build is a much bigger download than today's site and starts slower, worst on phones. |
| How hard compared with now? | Harder. Today is a static website; Godot is a full game project and the game rules get rewritten. You already have Godot experience from the pet, and its code shows the hard parts (the server link, the rig) are solved. |

## 2. What carries over, piece by piece

| Piece | Carries over? | Notes |
|---|---|---|
| Pixel sprite sheets (`game-assets/characters/*/raid/*_sheet.png`) | Yes | Load as `SpriteFrames` for `AnimatedSprite2D`. A small import script reads every sheet once. Use the sheets, not the GIFs (Godot doesn't import GIFs). |
| Effect sheets (`vfx/*_vfx_sheet.png` + `.json`) | Yes | Same import script; the `.json` already says frame count, columns and speed. |
| Painted card art, backgrounds, icons (`assets/v2/`) | Yes | Godot 4 imports WebP and PNG. Card art keeps its transparent backgrounds. |
| Music and sound effects | Yes | OGG and MP3 both import. |
| `data/rules.json` (balance, heroes, items, moves) | Yes, as is | `desktop-pet2/` already loads its own copy. The game would read the same file, so web and Godot stay in step. |
| Supabase (accounts, saves, server checks) | Yes | `desktop-pet2/cloud.gd` already calls the server. The game would sign in with email the same way the site does and use the same save and roll functions, so one account works on web, pet and game. |
| Smudge's rig (`rig.json`, `rig.gd`) | Yes | The pet already plays it in Godot. DragonBones stays the rig tool. |
| Raid fight logic (`js/raidsim.js`) | Rewritten | Small (about 140 lines), so a quick port to GDScript. Same seed gives the same fight, which makes testing easy. |
| Main game screens (`js/game.js`, about 170 KB) | Rewritten | The biggest job. Each screen becomes a Godot scene. |
| Card frames and page layouts (CSS) | Rebuilt | The frame art pieces carry over; the layout is redone with Godot UI nodes (`NinePatchRect`, themes). Card shape stays 5:7. |

## 3. Why it would look better

- **2D lights.** Candles in the Archive that actually light Smudge, lanterns at the dock, a boss lit by
  its own glow. Godot's 2D lights work with normal maps, which give flat pixel art some depth. Pixel Lab
  has a normal-map tool (`create_normal_map`); that costs credits, so price it first.
- **Shaders.** Rarity glows on cards, hit flashes, water and heat shimmer, a proper dissolve when a
  stranger is summoned. The pet already has a fur shader (`desktop-pet2/fur.gdshader`).
- **Particles.** Ink splashes, sparks and dust as real particles, mixed with the drawn effect sheets.
- **Camera.** Shake on a big hit, a slow zoom on the boss, a pixel-perfect scale with no blurry edges.
- What it does **not** change: the art itself. A poor sprite (Brokk reading as a raccoon) still looks
  wrong in Godot. Lighting makes good art better; it doesn't fix bad art.

## 4. Performance, honestly

- **Downloaded game (Windows, later Steam):** smooth with many heroes, effects and lights on screen.
  Far more headroom than a browser canvas.
- **Godot in a browser:** it works, but the engine alone is a download of several megabytes before any
  art, it starts slower, and phones struggle. So the website should stay a website.
- **The pet and the game in one project:** possible, and it fits "the pet syncing with the game is the
  whole point". The pet runs as a small see-through window, the game as a normal one, same account.

## 5. Godot vs Unity

| | Godot 4 | Unity 6 |
|---|---|---|
| 2D pixel art | Built for 2D first; pixel-perfect settings are simple | Good, but the engine is 3D first and 2D sits on top |
| Your existing work | The desktop pet (about 3,500 lines) and its server link are already Godot | Starts from zero |
| Desktop pet window (see-through, always on top) | Already working in your pet | Possible, needs plugins or native code |
| Cost and licence | Free, open source (MIT). No fees, no revenue share, no account | Free under a revenue limit, then paid. Its terms have changed before (the 2023 runtime fee, later dropped) |
| Freedom | You own the whole engine and can change anything | More ready-made store add-ons, but a closed engine |
| Raw speed | GDScript is slower than C#, but nowhere near a limit for an idle card game | C# is faster for heavy number crunching. Not a factor at this game's size |
| Size of what players download | Small | Bigger |
| Steam | Works through the free GodotSteam add-on | Works through Steamworks.NET |
| Where Unity wins | | 3D, console ports, a bigger pool of tutorials and paid add-ons |

**Recommendation: Godot.** The game is 2D pixel art, you're solo, the pet is already Godot, and
there's no licence risk. Unity would only be the better choice for 3D or console-first plans, and 3D
is shelved.

## 6. The plan, in steps

Each step ends with something Dean can look at before the next one starts.

0. **Finish the web demo** (now). What's left: Dolly's full-deer sprite (price first), front idles for
   the nine heroes without one, Brokk's sprite, the pet's ink and gold sync, a new share image. Then
   freeze the demo: bug fixes only.
1. **Set up** (about 1 to 2 weeks). A `godot/` folder in this repo, Godot 4 stable. Load `rules.json`,
   sign in to the same Supabase account, read the save. An import script turns every pixel and effect
   sheet into Godot animations.
2. **The test slice: the go or no-go point** (about 3 to 4 weeks). Two screens only: Smudge working at
   the Roman Dock with real lighting, and one raid against one boss with five heroes. Dean compares it
   with the web version and decides whether Godot is worth it. If not, we've lost a month, not a year.
3. **The core game** (about 2 to 3 months). Summon, jobs, gear, training, workshop, rebirth, raids,
   the card collection. Saves shared with the web demo, so testers keep their progress.
4. **The pet joins the game** (about 1 month). The pet moves into the same project and runs as its own
   small window. One install, one account.
5. **Full-game features** (later). City, guilds, mail, the market (gear and loot only), the shop
   (looks only), duels, the map, deeper stats. Most of the server side for these already exists in
   `supabase/`.
6. **Steam** (when it's ready). GodotSteam add-on, store page, the $100 Steam fee.

The website stays: the landing page, hero and place pages (good for search), and the demo for people
who want to try before downloading.

## 7. Risks

- **Two versions at once.** While porting, a balance change goes in `rules.json` and both read it. Game
  rules that the server checks are safe either way, because the server decides.
- **Saves.** The Godot game must read and write the same save format as the web, or players lose
  progress. Test this in step 1, not later.
- **Scope.** The full game is big. The test slice in step 2 exists so you find out cheaply whether it's
  worth it.

## 8. Costs

- Godot: free. GodotSteam: free.
- Possible spend, each priced and asked about first: Pixel Lab normal maps for lighting, more front
  idles, Dolly's redo. Steam: a one-off $100 fee per game.
