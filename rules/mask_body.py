"""Hide the bits of the body that poke out through the cloak, the way games do it for clothing.

  python3 mask_body.py <body_rig.glb> <cloak_rig.glb> <out.glb>

A body triangle is hidden when all its corners sit just outside the cloak's surface on his back,
shoulders, chest or the back of his head: there the cloth should be on top, so we remove the fur
underneath instead of letting it show through. Arms, legs, tail and the front of his face are
never touched: they are meant to come out of the cloak.
"""
import sys, numpy as np
sys.path.insert(0, '/home/claude/tools'); import glbtool as g
from scipy.spatial import cKDTree
bp, cp, out = sys.argv[1:4]
JB, BB = g.read(bp); pb = JB['meshes'][0]['primitives'][0]
pos = g.acc(JB, BB, pb['attributes']['POSITION']); nor = g.acc(JB, BB, pb['attributes']['NORMAL'])
bj = g.acc(JB, BB, pb['attributes']['JOINTS_0']).astype(int); bw = g.acc(JB, BB, pb['attributes']['WEIGHTS_0'])
idx = g.acc(JB, BB, pb['indices']).reshape(-1, 3)
names = [JB['nodes'][j]['name'] for j in JB['skins'][0]['joints']]
JC, BC = g.read(cp); pc = JC['meshes'][0]['primitives'][0]
cpos = g.acc(JC, BC, pc['attributes']['POSITION']); cn = g.acc(JC, BC, pc['attributes']['_INKNORMAL'])
dom = np.array(names)[bj[np.arange(len(bj)), bw.argmax(1)]]
core = np.isin(dom, ['Hips', 'Spine02', 'Spine01', 'Spine', 'neck', 'Head', 'head_end', 'headfront', 'LeftShoulder', 'RightShoulder'])
face = np.isin(dom, ['Head', 'head_end', 'headfront', 'neck']) & (nor[:, 2] > 0.25)       # front of the face stays
core &= ~face & (pos[:, 1] > 0.42)                                                          # tail root and legs stay
d, nn = cKDTree(cpos).query(pos, k=6)
outside = ((pos[:, None, :] - cpos[nn]) * cn[nn]).sum(2).mean(1) > -0.004
hide_v = core & outside & (d[:, 0] < 0.07)
keep = ~hide_v[idx].all(1)
print(f'hiding {(~keep).sum()} of {len(idx)} body triangles')
chunks = [g.view(JB, BB, i) for i in range(len(JB['bufferViews']))]
ia = JB['accessors'][pb['indices']]; new = idx[keep].astype(np.uint32).ravel()
chunks[ia['bufferView']] = new.tobytes(); ia['count'] = len(new); ia['componentType'] = 5125; ia.pop('byteOffset', None)
g.write(out, JB, chunks)
