"""Fit the cloak onto the rigged body and give it the body's bones.

  python3 fit_cloak.py <body_rig.glb> <cloak.glb> <out.glb> scale ty tz [tx]

Each cloak vertex copies the bone weights of the nearest body vertex, the same thing Blender's
"transfer weights" does. Leg bones are swapped for the hips (a cloak hangs from the waist, it
doesn't walk), and arm bones for the shoulder (the cape rests on the shoulder; it shouldn't stretch
out to the hand). The weights are then blurred across the cloak so no edge tears.
Both meshes also get smoothed "ink normals" for the outline.
"""
import sys, numpy as np
sys.path.insert(0, '/home/claude/tools'); import glbtool as g
from scipy.spatial import cKDTree
from scipy import sparse

def neighbours(pos, idx):
    key = np.round(pos * 1e4).astype(np.int64)
    _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); n = weld.max() + 1
    t = weld[idx].reshape(-1, 3)
    r = np.concatenate([t[:, 0], t[:, 1], t[:, 2], t[:, 1], t[:, 2], t[:, 0]]); c = np.concatenate([t[:, 1], t[:, 2], t[:, 0], t[:, 0], t[:, 1], t[:, 2]])
    A = sparse.csr_matrix((np.ones(len(r)), (r, c)), shape=(n, n)); A.data[:] = 1
    return weld, A + sparse.identity(n)

def ink_normals(pos, nor, idx, passes=8):
    weld, A = neighbours(pos, idx); n = A.shape[0]
    wn = np.zeros((n, 3)); np.add.at(wn, weld, nor)
    for _ in range(passes): wn = A @ wn; wn /= np.linalg.norm(wn, axis=1, keepdims=True) + 1e-9
    return wn[weld].astype(np.float32)

def add_attr(J, chunks, prim, name, arr, ctype=5126, typ=None):
    chunks.append(np.ascontiguousarray(arr).tobytes()); J['bufferViews'].append({'target': 34962})
    J['accessors'].append({'bufferView': len(chunks) - 1, 'componentType': ctype, 'count': len(arr), 'type': typ or {3: 'VEC3', 4: 'VEC4'}[arr.shape[1]]})
    prim['attributes'][name] = len(J['accessors']) - 1

body_p, cloak_p, out = sys.argv[1:4]; s, ty, tz = map(float, sys.argv[4:7]); tx = float(sys.argv[7]) if len(sys.argv) > 7 else 0.0

# body: positions, bones, ink normals (written back into the body file too)
JB, BB = g.read(body_p); pb = JB['meshes'][0]['primitives'][0]
bpos = g.acc(JB, BB, pb['attributes']['POSITION']); bj = g.acc(JB, BB, pb['attributes']['JOINTS_0']).astype(np.int64)
bw = g.acc(JB, BB, pb['attributes']['WEIGHTS_0']).astype(np.float64); bidx = g.acc(JB, BB, pb['indices'])
names = [JB['nodes'][j]['name'] for j in JB['skins'][0]['joints']]; NJ = len(names); J_ = {n: i for i, n in enumerate(names)}
if '_INKNORMAL' not in pb['attributes']:
    chunks = [g.view(JB, BB, i) for i in range(len(JB['bufferViews']))]
    add_attr(JB, chunks, pb, '_INKNORMAL', ink_normals(bpos, g.acc(JB, BB, pb['attributes']['NORMAL']), bidx))
    g.write(body_p, JB, chunks); print('body ink normals added')

# dense per-vertex bone weights for the body, with legs folded into hips and arms into shoulders
dense = np.zeros((len(bpos), NJ)); np.add.at(dense, (np.repeat(np.arange(len(bpos)), 4), bj.ravel()), bw.ravel())
fold = {}
for side in ('Left', 'Right'):
    for b in ('UpLeg', 'Leg', 'Foot', 'ToeBase'): fold[side + b] = 'Hips'
    for b in ('Arm', 'ForeArm', 'Hand'): fold[side + b] = side + 'Shoulder'
for a, b in fold.items():
    if a in J_ and b in J_: dense[:, J_[b]] += dense[:, J_[a]]; dense[:, J_[a]] = 0

# cloak: place it, then take weights from the nearest few body vertices
JC, BC = g.read(cloak_p); pc = JC['meshes'][0]['primitives'][0]
cpos = g.acc(JC, BC, pc['attributes']['POSITION']).astype(np.float64)
cpos = cpos * s + np.array([tx, ty, tz])
cidx = g.acc(JC, BC, pc['indices'])

# keep the body inside the cloth: wherever his torso, shoulders or head poke out through the cloak,
# push that part of the cloak out past him (like a cloth sim's collision pass), then smooth the push
cn = ink_normals(cpos, g.acc(JC, BC, pc['attributes']['NORMAL']), cidx).astype(np.float64)
core = {J_[n] for n in ('Spine02', 'Spine01', 'Spine', 'neck', 'Head', 'head_end', 'headfront', 'LeftShoulder', 'RightShoulder') if n in J_}
dom = bj[np.arange(len(bj)), bw.argmax(1)]
solid = bpos[np.isin(dom, list(core)) & (bpos[:, 1] > 0.45)]
tree = cKDTree(solid); MARGIN = float(sys.argv[8]) if len(sys.argv) > 8 else 0.012
push = np.zeros(len(cpos))
for i, nb in enumerate(tree.query_ball_point(cpos, 0.05)):
    if nb: push[i] = max(0.0, (((solid[nb] - cpos[i]) @ cn[i]).max()) + MARGIN)
weld0, A0 = neighbours(cpos, cidx); deg0 = np.asarray(A0.sum(1)).ravel()
pw = np.zeros(A0.shape[0]); np.maximum.at(pw, weld0, push)
for _ in range(6): pw = np.maximum(pw, (A0 @ pw) / deg0 * 0.97)     # spread the push so it bulges, not spikes
for _ in range(10): pw = (A0 @ pw) / deg0
push = pw[weld0]
cpos = cpos + cn * push[:, None]
print('pushed', (push > 0.002).mean().round(3), 'of cloak verts, max', push.max().round(3))
d, nn = cKDTree(bpos).query(cpos, k=8)
w = 1 / (d + 1e-3); w /= w.sum(1, keepdims=True)
cw = (dense[nn] * w[..., None]).sum(1)
weld, A = neighbours(cpos, cidx)                    # blur weights across the cloth so it bends, not tears
ww = np.zeros((A.shape[0], NJ)); cnt = np.zeros(A.shape[0]); np.add.at(ww, weld, cw); np.add.at(cnt, weld, 1); ww /= cnt[:, None]
deg = np.asarray(A.sum(1)).ravel()
for _ in range(25): ww = (A @ ww) / deg[:, None]
cw = ww[weld]
top = np.argsort(-cw, 1)[:, :4]; tw = np.take_along_axis(cw, top, 1); tw /= tw.sum(1, keepdims=True)

chunks = [g.view(JC, BC, i) for i in range(len(JC['bufferViews']))]
chunks[JC['accessors'][pc['attributes']['POSITION']]['bufferView']] = cpos.astype(np.float32).tobytes()
pa = JC['accessors'][pc['attributes']['POSITION']]; pa['min'] = cpos.min(0).tolist(); pa['max'] = cpos.max(0).tolist(); pa.pop('byteOffset', None)
add_attr(JC, chunks, pc, 'JOINTS_0', top.astype(np.uint16), 5123, 'VEC4')
add_attr(JC, chunks, pc, 'WEIGHTS_0', tw.astype(np.float32), 5126, 'VEC4')
add_attr(JC, chunks, pc, '_INKNORMAL', ink_normals(cpos, g.acc(JC, BC, pc['attributes']['NORMAL']), cidx))
g.write(out, JC, chunks)
print('cloak fitted: y', cpos[:, 1].min().round(3), cpos[:, 1].max().round(3), ' main bones:', [names[i] for i in np.bincount(top[:, 0], minlength=NJ).argsort()[::-1][:5]])
