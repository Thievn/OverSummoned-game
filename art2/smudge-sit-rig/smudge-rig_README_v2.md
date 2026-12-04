# Smudge sitting rig, version 2

## What's in this folder

**smudge-rig_sit_preview_v2.html**
Double-click this to open it in your browser. Press any key and Smudge stamps the book. The buttons along the bottom let you try each animation and face.

**smudge-rig_sit_demo-video_v2.mp4**
A short recording of the preview, covering typing, filling the circle and a rare drop.

**dragonbones/**
These are the real DragonBones files, made at half the size of the original art.
- `smudge_sit_ske.json`: the skeleton, the slots and all the animations.
- `smudge_sit_tex.json` + `smudge_sit_tex.png`: the texture atlas that holds every part.

To open them in DragonBones Pro, use File > Import and choose the `_ske.json` file. Keep all three files in the same folder.

**parts/** and **faces/**
These are full-size copies of each piece. Every one is 1696×2528 and lined up with the original picture, so you can stack them in any art program and edit them.

**stamp-marks/**
Six ink marks: paw, star, moon, swirl, otter and sun. Each stamp press leaves one at random.

## How he's put together

The layers, from back to front:
1. tail
2. legs
3. head
4. body
5. book
6. right arm
7. stamp
8. cloak flap over the shoulder

The stamp marks sit on top of the book.

The bones:
- `body` turns from the hips.
- `head` turns from the neck.
- `armR` turns from the shoulder.
- The tail bends on three bones (`tail`, `tail1`, `tail2`), so it curls instead of swinging stiffly.
- `book` bounces when the stamp hits.

## Animations

| Name | What it does |
|---|---|
| idle | Loops. He breathes, his head sways, his tail curls and his raised arm drifts. |
| stamp | One key press. He winds up, swings down, leans in and slams the stamp onto the book, the book bounces, then he comes back up. A mark appears as the stamp lifts. |
| happy | Plays when the circle fills. He bounces twice and pumps his arm. |
| surprised | Plays on a rare drop. He jolts back and his tail flicks. |
| sleepy | Loops after 20 seconds with no typing. His breathing slows and his head nods. |

## Faces

The head slot holds seven pictures, numbered 0 to 6:
- 0: normal
- 1: blink
- 2: focused
- 3: tongue out
- 4: happy
- 5: surprised
- 6: sleepy

The game code picks the face:
- He blinks every few seconds.
- Typing about 3 keys a second gives the focused face.
- Typing 6 or more keys a second gives the tongue-out face ("really going to town").
- A full circle gives the happy face.
- A rare drop gives the surprised face.
- No typing for a while gives the sleepy face.

## Marks fading

Each mark stays fully visible for about 1 second and fades out over the next few seconds. When lots of marks pile up during fast typing, they fade twice as fast, so the book never gets messy.
