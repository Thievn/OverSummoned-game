# Smudge rigs — what each pose is made of

Pulled straight out of the existing DragonBones data in `assets/v2/db/`. Every Smudge
pose is already cut into slots, and every slot's art has a fixed pixel size. Replacing
the art at the same sizes means the skeletons and all their animations keep working
exactly as they do now — no re-rigging.

Every rig runs at 24fps and already has `idle`, `act`, `cheer`, `blink` and `talk`
animations (sleep has `twitch` instead of blink/talk; head has `tap`, `laugh`, `gasp`, `glance`).

## stamp

| slot art | size | notes |
|---|---|---|
| `base` | 570×569 | the whole body **with the outfit baked in** — this is what has to be split for per-pose cosmetics |
| `head` | 233×219 | head with hood attached |
| `tail` | 135×131 | tail |
| `hand` | 91×125 | hand holding the prop |
| `forearm` | 138×114 | forearm |
| `over` | 101×82 | cloak overlay, already a separate slot |
| `lid0` | 37×31 | eyelid for blinking |
| `lid1` | 27×28 | eyelid for blinking |
| `mouth` | 26×16 | mouth for talking |

## fish

| slot art | size | notes |
|---|---|---|
| `base` | 476×530 | the whole body **with the outfit baked in** — this is what has to be split for per-pose cosmetics |
| `rod` | 191×191 | fishing rod prop |
| `tail` | 72×190 | tail |
| `feet` | 123×160 | feet |
| `head` | 176×142 | head with hood attached |
| `lid0` | 25×26 | eyelid for blinking |
| `mouth` | 18×14 | mouth for talking |

## dig

| slot art | size | notes |
|---|---|---|
| `base` | 570×543 | the whole body **with the outfit baked in** — this is what has to be split for per-pose cosmetics |
| `shovel` | 426×208 | shovel prop |
| `head` | 198×159 | head with hood attached |
| `over` | 215×128 | cloak overlay, already a separate slot |
| `tail` | 158×84 | tail |
| `lid0` | 27×28 | eyelid for blinking |
| `mouth` | 18×12 | mouth for talking |

## pick

| slot art | size | notes |
|---|---|---|
| `base` | 515×530 | the whole body **with the outfit baked in** — this is what has to be split for per-pose cosmetics |
| `head` | 204×168 | head with hood attached |
| `tail` | 138×134 | tail |
| `hand_b` | 223×77 | hand |
| `hand_a` | 147×57 | hand |
| `lid0` | 27×26 | eyelid for blinking |
| `mouth` | 18×12 | mouth for talking |

## sleep

| slot art | size | notes |
|---|---|---|
| `base` | 570×381 | the whole body **with the outfit baked in** — this is what has to be split for per-pose cosmetics |
| `tail` | 249×105 | tail |
| `z2` | 38×38 | sleep Z |
| `z1` | 30×30 | sleep Z |
| `z0` | 24×24 | sleep Z |

## head

| slot art | size | notes |
|---|---|---|
| `hood` | 464×469 | hood, separate from the face |
| `calm` | 316×401 | expression |
| `open` | 316×401 | expression |
| `laugh` | 316×401 | expression |
| `focus` | 316×401 | expression |
| `happy` | 316×401 | expression |
| `gasp` | 316×401 | expression |

## What this means for the new art

The head rig already swaps expressions and keeps the hood as its own slot, so faces and
hoods are cosmetic-ready today. The problem is `base`: in every pose it is one baked
image of Smudge *wearing his outfit*. Nothing in those poses can be re-dressed until
`base` is split the same way the standing pose now is.

Two ways forward, cheapest first:

**1. Restyle only.** Re-render each `base`, `head` and `tail` in the new style at the
same pixel size and drop them into the existing atlases. Every pose then matches the new
look and every animation still runs. No cosmetics in those poses, but it is a handful of
renders per pose rather than a full rebuild.

**2. Full cosmetics per pose.** For each pose, generate a bare-bodied version first, then
each garment on top of it, and cut them apart exactly as the standing pose was done. That
gives `base` plus `loincloth`, `belt`, `satchel` and `cloak` slots per pose, and the
skeleton needs new slots adding for them. Roughly five renders and five cuts per pose.

The standing pose in `../smudge2d/` is the worked example of approach 2.
