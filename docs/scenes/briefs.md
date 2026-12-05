# Scene briefs (5 Dec 2026)

Status: **draft, for Dean.** Briefs for the first two scenes (speakeasy and fjord), per
`docs/PLAN-SCENES-CARDS.md` section 6. The other seven follow once Dean has seen these two.

## Shared rules for every scene

- **Canvas:** 456 x 256 px, shown at 3x on a computer. Scenes are computer-only.
- **Scale:** Smudge is about 64 px tall. An adult human is about 96 px. Doors are about 110 px tall,
  tables come to Smudge's chest, and chairs fit a human. Everything is drawn to that scale so
  heroes can be dropped in later.
- **View:** the same low three-quarter view for every scene, so the "low top-down" hero sprites sit
  right in it.
- **Light** from the top-left unless a lamp or fire in the scene says otherwise. Dark coloured
  outlines, not black. The liked dock scene is the style reference.
- **Empty spots:** the art leaves floor space clear where Smudge and the helpers will stand. They are
  separate layers placed by code, never painted into the scene.
- **Marked spots** are stored per scene in `assets/v2/scenes2/<scene>/spots.json` once the art exists.
- **Clean-up:** every layer is checked for stray pixels and fringes (plan section 5d).

---

## Speakeasy (busy)

**What it is.** A 1920s speakeasy in Aldermere, hidden behind a shop front. We see the **back
office** on the left two thirds: brick walls, a desk with a green banker's lamp, crates of bottles,
a coat stand, and a big black iron safe with a brass dial set against the back wall. On the right
third, a **wide open doorway** shows the busy bar beyond: a long wooden bar with a mirror and
bottle shelves, round tables, a small stage with an upright piano.

**How you get in.** The crew came down a narrow back stair in the top-left corner of the office
(a door at the top, half open, a sliver of alley light). The doorway to the bar is how the drinkers
would come in, if they ever looked round.

**Where Smudge works.** Kneeling at the safe, back-centre of the office, ear to the door,
picking the lock. A small pool of lamp light on him.

**Helpers (2 to 4 spots).**
1. Keep watch at the doorway: standing just inside the office, peeking round the door frame.
2. Polish glasses: at a side shelf of glasses on the left wall.
3. Sit at a table: a small card table in the front-left corner, counting what's in the bag.
4. (Optional) Carry: by the crates near the stair, lifting a crate.

**The crowd (bar side only, never in the office).** Chronoshade locals, human, thin ink and animal,
in 1920s dress. They haven't noticed anyone. Each is a small loop of a few frames, part of the scene
art:
- a bartender shaking a cocktail;
- two or three drinkers on stools, lifting glasses, laughing;
- a couple at a round table, one leaning in to talk;
- a piano player, hands moving and head nodding;
- one dancer doing a small step by the stage.

**What moves.** Banker's lamp flicker and glow; ceiling lights in the bar flicker; smoky haze drifting
through the doorway; dust in the lamp light; glints on the safe dial and bottles; the crowd loops; a
sliver of alley light from the stair door; maybe a candle on each bar table.

**Effects (vfx).** A small spark or glint burst at the safe dial when Smudge clicks a tumbler. A gold
shimmer when the safe opens (for when a job finishes).

---

## Fjord (quiet)

**What it is.** A Norse fjord at dusk. On the left, a **stony shore** under steep snowy cliffs and dark
pines, with a Viking **longboat pulled up onto the shingle**, its dragon prow facing the water and its
sail furled. Out from the shore, joined to it with no gap, a flat **ice shelf** stretches across the
right half over dark still water. Mountains across the water, a pink-and-violet sky, and a faint green
aurora starting.

**How you get in.** A snowy **path winds down** the cliff from the top-left between the pines, past a
wooden marker post, to the shore. The ice joins the shore at a low, packed-snow ramp, so it's clear you
can walk from the boat to the ice.

**Where Smudge works.** On the ice shelf, centre-right, sitting on an upturned bucket by a round
fishing hole in the ice, with a little windbreak of hide on poles beside him.

**Helpers (2 to 4 spots).**
1. Warm hands at the fire: a campfire on the shore between the boat and the ice ramp, with log
   seats round it.
2. Chop wood: by a stump and a log pile at the foot of the cliff.
3. Haul the sled: a wooden sled with a bundle on it, on the ice ramp.
4. (Optional) Sit on the edge of the beached boat.

**No crowd.** It's a quiet place. At most, a tiny fishing village far across the water with a few lit
windows and chimney smoke.

**What moves.** Campfire flame, glow on the snow, embers and smoke; gentle snowfall; the aurora
slowly rippling; water lapping at the edge of the ice and inside the fishing hole; pines swaying a
little; mist low over the water; far-off chimney smoke; ice glints.

**Effects (vfx).** A splash and sparkle at the hole when a fish is caught. Embers that pop off the fire
now and then.

---

## Cost estimate (to confirm before running)

- Base art: `create_image_pro` 456 x 256 = 15 generations per try. Two tries each = 60.
- Animation layers: free tools first (pixelart and vfx workbenches). Crowd loops in the speakeasy
  with Pixel Lab's animation tools, priced first, likely 10 to 30.
- Total for both scenes: about 70 to 90 generations.

---

## Built (5 Dec, raw material)

Preview: `/mock/scenes`. Files: `assets/v2/scenes2/<scene>/` (base.png, layers/, spots.json,
preview mp4). Tools: `tools/scenes2/build_layers.py` (keeps only the parts meant to move, so
glitches outside them never show) and `tools/scenes2/render_preview.py`. Raw Pixel Lab outputs and
effect sheets: `art/scenes2/`.

Pixel Lab spend: 50 generations (two base scenes 30, five animation clips 8, two inpaint fixes 12).
Effects (snow, embers, safe glint) were made with the free effects tool and saved to Dean's
"My effects" on pixellab.ai.

**Speakeasy:** as briefed. The desk chair in front of the safe was removed (Smudge kneels there) and a
third chair added to the card table, so three helpers can sit. The front chair's back is its own layer
(`front_chairback.png`) and draws over whoever sits in it. Moving: bar crowd, lamps, safe glint.
A second crowd clip came out with all colours shifted red and was not used; the first one had yellow
streaks, which the layer tool removes.

**Fjord:** as briefed, except: the boat came out small (a rowing boat with a mast, not a longship), and
the ice shelf still reads a little like a floe. Moving: fire, embers, aurora, water, hole ripples, snow.

**Scale finding (needs Dean):** the scenes set the scale more than the plan's 64 px Smudge did. In the
speakeasy an adult is about 60 px (door 72 px, chairs to match); in the fjord about 52 px. Proposal:
adults about 56 to 60 px and Smudge about 40 to 42 px, and future scenes are prompted with the
speakeasy door as the size guide so they all match.

**Liveliness (Dean, 5 Dec):** helpers sit in the chairs and do things, and can walk between spots so
the scene feels alive. Each `spots.json` has the spots, what each spot can do, and a walk path
(points and links, plus where the crew comes in).

**Fjord redone (5 Dec, later), version C.** Dean wanted a bigger boat that rocks. Patching a bigger
boat into version A left seams and pale boxes (three tries, 23 generations, all thrown away), so the
whole scene was redone: a big longship afloat, tied to a jetty, clear of the cliff, with a 24-frame
rocking loop. Version C cost 20 generations (15 scene, 5 clips). Older tries are kept in
`art/scenes2/fjord/` for reference only. Running total for both scenes: about 93 generations.

**Fixes (5 Dec, Dean's notes).** Boat: the stern didn't move, there were pink specks and the loop was
too fast. New 40-frame clip (2 generations) at 10 fps, so one slow 4-second rock, with the whole boat
allowed to move except the jetty. The clip came back with every colour shifted pink, so each frame was
colour-corrected and snapped to the scene's own palette (`fr/frock4`); the hull's grain now shimmers a
little. Speakeasy: the leftover chair shadow by the safe was painted out with one inpaint (5
generations); that floor is Smudge's lock-picking spot. Running total: about 100 generations.
Then (Dean): the "flames" by the safe were the safe-crack sparkle firing every loop with nobody
there; it now only plays during Smudge's lock-picking (`SHOW_GLINT=1` to preview it). The fox lady's
head morphed human when she drank, so her head is held still; her glass stops at her shoulder.
Fox lady redone (Dean said yes): her own 16-frame sip loop (1 generation), layer `fox_lady`; she
lifts the glass to her snout and stays a fox. Running total: about 101 generations.

---

## Next scenes, two at a time (Dean, 5 Dec)

Order: Archive and Dock, then Black Forest and Outback, then Bondi and Vault, then Closet. Scale for
all of them: adults about 58 px, Smudge about 40 px, doors about 72 px (the speakeasy is the size
guide and goes in as a reference image).

## Archive (quiet)

**What it is.** Smudge's archive under Aldermere: a round stone cellar lined with tall bookshelves,
candles and lanterns, scroll racks and potion niches. In the middle of the floor is the glowing
summoning circle where the botched summoning happened. Keeps the look of the old archive.

**How you get in.** A stone stair on the left curves up to a wooden door with daylight round its
edges: the way up to town.

**Where Smudge works.** At a big standing desk front-right with an open ledger, stamping it.

**Helpers.** Carry a stack of books by the shelves; sweep near the stair foot; sit and read in an
armchair by a reading lamp; (optional) dust a high shelf from a rolling ladder.

**What moves.** The circle's slow glow and drifting runes; candle and lantern flames; dust in the
light from the door; a page turning now and then. Effects: a stamp puff when Smudge stamps.

## Dock (busy)

**What it is.** The liked dock, redrawn whole at the new scale: an old Greek harbour at sunset.
A wooden jetty on stone piers runs out from a rocky, grassy shore with an olive tree, clay amphoras
and coiled rope. Across the bay: a white hillside town with a temple, and little sailing boats.

**How you get in.** A stone path comes down through the grass from the left to the jetty.

**Where Smudge works.** Sitting on the end of the jetty, fishing.

**Helpers.** Coil rope by the amphoras; carry a crate along the jetty; sit on the jetty edge with
feet over the water; (optional) mend a net on the shore.

**The crowd (harbour side only).** Chronoshade locals in ancient Greek dress on a busy quay across
part of the water: a fisherman unloading a boat, a merchant with a donkey, someone rowing a small
boat. They never come onto Smudge's jetty.

**What moves.** Water and waves on the piers; boats bobbing; gulls; sails; the crowd loops; olive
leaves in the wind. Effects: a splash and sparkle when a fish is caught.

**Built (5 Dec, raw material): Archive and Dock.** Archive: one base (15 generations) and the circle
pulse clip (1); light flicker for lanterns, candles and the circle in code. Dock: one base (15) and
three clips (sea 2, far quay and boats 1, olive tree 1). Spots and walk paths in each `spots.json`.
Pair cost 35 generations; running total about 136.

Fjord stern, again (Dean): the old stern stayed painted underneath as the boat rocked, so it split off.
The layer tool now takes the clip's water wherever the boat has moved away, and drops the clip's
lighter water over the base water (that made a pale box). No new generations.

## Black Forest (quiet)

**What it is.** The liked mushroom-house clearing, redrawn as a whole scene (no floating island):
a crooked mossy cottage with lit windows, red-and-white toadstools, a stone well with a lantern,
deep dark pines all round, night with a little moonlight.

**How you get in.** A dirt path winds in from the bottom-left between the trees.

**Where Smudge works.** Digging a hole with a shovel, centre-right, a dirt pile beside it.

**Helpers.** Gather mushrooms by the toadstool patch; draw water at the well; sit on the bench by
the cottage door; (optional) carry firewood.

**What moves.** Fireflies; lantern and window flicker; mist drifting low between the trees; pine
tops swaying a little; smoke from the chimney. Effects: dirt flicks when Smudge digs.

## Outback (quiet)

**What it is.** The liked outback, redrawn whole: red earth to the horizon at sunset, a big
ghost gum, spinifex, a rusty water tank and an army-green crate, a signpost, and the big red rock
far away.

**How you get in.** A dusty vehicle track comes in from the bottom-left.

**Where Smudge works.** Digging, centre-right, with a dug trench and a dirt pile.

**Helpers.** Carry the barrel; sit in the shade of the gum; point at the horizon by the signpost;
(optional) fill a canteen at the tank.

**What moves.** Heat shimmer on the horizon; the gum's leaves; spinifex in the wind; a little dust
devil; a few birds far off. Effects: dust puffs when Smudge digs.

**Built (5 Dec, raw material): Black Forest and Outback.** One base each (15 + 15). Black Forest:
two clips (2 + 2), cottage held still because the clip streaked it red. Outback: gum clip (1) used;
the horizon clip (1) recoloured the big rock and was thrown away. Pair cost 36 generations; running
total about 172. To do: dust devil and heat shimmer for the outback with the free effects tool; the
trench could be inpainted into a rougher dig.

**Fjord boat, final approach (Dean: ghosting).** The AI clips redraw the whole boat every frame, so its
edges never line up and leave ghosts. Now: one inpaint paints the boat out of the scene (6 generations,
`art/scenes2/fjord/boat_free_plate.png`), the real boat is cut from the original art, and
`tools/scenes2/boat_rig.py` rocks it by moving it a pixel or two (bow and stern dip in turn, the mast
leans). The gangplank is drawn still on top. Same idea works for any big object that should rock or
bob in other scenes. Previews are now rendered at 4x: at 3x the video's half-size colour blocks
straddled pixel edges and smeared the reds (the game plays PNG layers, so it never had that blur).
Running total: about 178 generations.
Then (Dean): the boat's dark outline stood still while the boat moved. The cut-out had missed
outline and rope pixels that are close to the dark water, and those stayed in the background. Now the
whole painted-out area uses the boat-free plate, and the cut-out grows into faint pixels touching the
boat, so the full outline and every rope move. The gangplank's top end now rides with the boat.

## Bondi (busy)

**What it is.** One whole Sydney beach on a sunny day: a sandstone cliff path on the left, golden
sand in a curve, rolling surf with white foam, the red-and-yellow lifesaver flag, the town and
Norfolk pines along the back. A surfboard stuck in the sand, an esky, a beach umbrella.

**How you get in.** A path with a few steps comes down the sandstone cliff on the left to the sand.

**Where Smudge works.** Digging for treasure in the sand, centre-left, a little hole and a sand pile.

**Helpers.** Carry a surfboard; wave from the flag; sit under the umbrella; (optional) build a
sandcastle.

**The crowd (water and far sand only).** Swimmers bobbing in the surf, a surfer riding a wave,
sunbathers on towels further along the beach. They never come into Smudge's corner.

**What moves.** Waves rolling in and foam washing up the sand; the flag flapping; the swimmers and
surfer; gulls; sparkles on the water. Effects: a sparkle when treasure turns up.

## Vault (busy outside)

**What it is.** A Venetian treasure room: stone walls, a red-and-cream checked marble floor,
red curtains, candelabras, carnival masks on the wall, gold coins and goblets in piles, and a big
ornate iron-banded chest against the back wall. A tall arched window shows a canal outside.

**How you get in.** A heavy wooden door on the left, open a crack.

**Where Smudge works.** Kneeling at the chest, picking its lock.

**Helpers.** Count coins at a small table; try on a mask by the wall of masks; sweep the floor;
(optional) keep watch at the door.

**The crowd (outside the window only).** A gondolier poling past on the canal, and guards with
lanterns doing their rounds on the far bank. They never come inside.

**What moves.** Candle flames; the gondola and the water in the canal; the guards' lanterns;
curtains moving a little; glints on the gold. Effects: the lock-pick sparkle at the chest.

**Built (5 Dec, raw material): Bondi and Vault.** One base each (15 + 15). Bondi: first surf clip
(2) recoloured the whole sea and couldn't be saved; a smaller, gentler retry (1) is used, plus the
flag (1). Vault: canal window clip (1), candle and door light in code. Pair cost 35 generations;
running total about 213. To do: candle flames, curtain sway and gold glints in the vault with the
free effects tool.

Bondi box (Dean): the surf clip only covered part of the sea, so its edges showed as a square. Redone
as one clip of the whole sea (2 generations), colours fitted back to the scene on the water only, and
only water and foam may change (dry sand never does), so the only edge is the real shoreline.
Running total about 215.

## Bondi, version B (Dean: rebuild so the activities make sense)

Laid out around the jobs: Smudge digs on open dry sand front-left (spade, sand pile, a treasure map
held down by a rock), away from the water. Umbrella, towel and esky in the middle (sit). A lifeguard
tower with the red-and-yellow flag (wave from its foot) and a surfboard rack beside it (carry a board
to the water). Wet sand at the waterline front-right with a half-built sandcastle (build). Way in:
steps down the sandstone cliff on the left. Crowd stays in the water between two flags, a surfer
further out, sunbathers far down the beach.

**Built (5 Dec, raw material): Bondi version B.** New base `bondi_b.png` (15). Two clips (1 each): the
whole sea, crop (240,64) 216x144 reaching the right edge, and the tower flag at (200,50). The sea
clip turned murky green from frame 8, and fitting the colours back tinted the tower green, so only
frames 1-7 are used, played forward then back at 7 fps (a 2 s slosh). The layer is masked to the one
body of water (holes filled so swimmers and surfer come along), fades out over a few pixels where
the crop cuts open water (bottom and left), and the tide may not pull back in the bottom-right corner,
where the sea runs on below the crop. New spots.json: Smudge at the hole, helpers on the towel, at
the tower foot, at the board rack and at the sandcastle; the crew enters down the cliff steps.
Version A (bondi_a) is retired.

**Bondi flaws fixed (5 Dec, Dean: "nothing half-assed").** New base `bondi_b2.png`: the swimmers, surfer
and tower flag were painted out with Pixel Lab (6 + 5), so open water sits under them. Sea: single clips
pinned start = end (bbseaA, B, C) all pulled the tide right out in their second half, so the loop is
two chained clips, base -> wave state (bbseaD1) -> base (bbseaD2), 16 frames played one way. Separate
Pixel Lab animations (1 each): the surfer (crouch, moved along the wave face in a short carve), the waving
pair, the freestyle swimmer. Two far heads bob 1 px. The flag layer keeps only flag and pole pixels.
The far-crowd clip (bbcrowd) is masked to the people, umbrellas and beach flag; its paint smears (any
change bigger than 70 px) are dropped. Dark blue-black outlines no longer count as water, which had let
foam onto the tower. Total for this round: about 21 generations.
