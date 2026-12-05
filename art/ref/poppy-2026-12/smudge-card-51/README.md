# Smudge card 51 (December 2026)

Approved sample of Smudge as the 51st card: a free starter legendary every player gets, which cannot be traded or sold. Dean signed off on this art on 5 Dec 2026. Stats and data fields are still a draft for Claude. See `docs/ideas/2026-12-05-smudge-card-51.md`.

This is a mockup. It is not wired into the game yet. The current 50 heroes are unchanged.

Card size is 750x1050 (5:7). The legendary Relic-vault frame is used. Smudge sits fully inside the art window, behind the gold frame and nameplate, with his feet on the Archive floor. There is no frame breakout. Card PNGs and GIFs have a transparent background outside the frame silhouette, including rounded corners and the gaps around the chains and gems. Alpha is binary (fully on or fully off). `preview.mp4` cannot be transparent; it uses a warm parchment background.

## Card stills and clips

| File | What it is |
| --- | --- |
| card-front.png | Front still, no foil |
| card-front@2x.png | Front still at 2x (nearest-neighbour) |
| card-back.png | Back still |
| card-back@2x.png | Back still at 2x |
| anim-front-idle.gif | Front idle, 42 frames at 12 fps, 3.5s, seamless loop, no foil |
| anim-open-glint.gif | One-shot open/inspect foil sweep, 41 frames at 12 fps, plays once |
| anim-flip.gif | Front to back flip, 27 frames at 20 fps |
| anim-rear-idle.gif | Back idle, 16 frames at 12 fps |
| anim-click.gif | Back tap / special move, 51 frames at 16 fps (includes lead-in and settle) |
| preview.mp4 | 11.5s preview at 24 fps: open glint, idle, flip, rear idle, click |
| sprite-idle-4x.gif | World sprite idle, 96 px canvas shown at 4x |
| sprite-tap-4x.gif | World sprite tap / cheer, 96 px canvas shown at 4x |
| stats.md | Draft stats, skill text, foil trigger, and comparison notes for Claude |

## Sprites

The world sprite is 64 px tall on a 96 px canvas.

| File | What it is |
| --- | --- |
| sprites/world-sprite-96.png | Rest pose, 96 px canvas |
| sprites/front-pose-200.png | Front card pose still, 200 px (stamp raised, ledger under his arm) |
| sprites/front-idle-200/front-idle-00.png through front-idle-41.png | Calm front idle frames, 200 px, 42 frames. This is the approved idle, not an earlier heavier 24-frame clip. |
| sprites/rear-idle-96/rear-idle-01.png through rear-idle-16.png | Back / world idle frames, 96 px, 16 frames |
| sprites/tap-cheer-96/tap-00.png through tap-32.png | Tap / cheer frames, 96 px, 33 source frames. The click clip plays the cheer at 16 fps. |
