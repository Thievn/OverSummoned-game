"""Small GLB helpers: read, write, slim textures to JPEG, keep only animations."""
import json, struct, io, numpy as np
from PIL import Image

def read(p):
    b = open(p, 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]
    J = json.loads(b[20:20+jl]); o = 20+jl; bl = struct.unpack('<I', b[o:o+4])[0]
    return J, b[o+8:o+8+bl]

def view(J, BIN, i):
    bv = J['bufferViews'][i]; s = bv.get('byteOffset', 0); return BIN[s:s+bv['byteLength']]

DT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8, 5122: np.int16, 5120: np.int8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(J, BIN, i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; dt = DT[a['componentType']]
    s = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride')
    isz = np.dtype(dt).itemsize * n
    if st and st != isz:
        raw = np.frombuffer(BIN, np.uint8, a['count']*st, s).reshape(a['count'], st)[:, :isz].copy()
        out = raw.view(dt).reshape(a['count'], n)
    else:
        out = np.frombuffer(BIN, dt, a['count']*n, s).reshape(a['count'], n)
    if a.get('normalized'): out = out.astype(np.float32) / np.iinfo(dt).max
    return out if n > 1 else out.ravel()

def write(p, J, chunks):
    """chunks: list of bytes, one per bufferView in order; J['bufferViews'] rewritten."""
    out = bytearray(); bvs = []
    for i, ch in enumerate(chunks):
        while len(out) % 4: out += b'\0'
        bv = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(ch)}
        old = J['bufferViews'][i] if i < len(J['bufferViews']) else {}
        for k in ('target', 'byteStride'):
            if k in old: bv[k] = old[k]
        bvs.append(bv); out += ch
    while len(out) % 4: out += b'\0'
    J['bufferViews'] = bvs; J['buffers'] = [{'byteLength': len(out)}]
    js = json.dumps(J).encode()
    while len(js) % 4: js += b' '
    open(p, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(js)+len(out)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(out), b'BIN\0') + bytes(out))

def slim_textures(J, BIN, q=90, maxsize=4096):
    chunks = [view(J, BIN, i) for i in range(len(J['bufferViews']))]
    for im in J.get('images', []):
        img = Image.open(io.BytesIO(chunks[im['bufferView']])).convert('RGB')
        if img.width > maxsize: img = img.resize((maxsize, maxsize), Image.LANCZOS)
        bio = io.BytesIO(); img.save(bio, 'JPEG', quality=q, subsampling=0)
        chunks[im['bufferView']] = bio.getvalue(); im['mimeType'] = 'image/jpeg'
    return chunks

def anim_only(src, dst):
    J, BIN = read(src)
    used = sorted({s[k] for a in J['animations'] for s in a['samplers'] for k in ('input', 'output')})
    remap, chunks, accs = {}, [], []
    for new, old in enumerate(used):
        a = dict(J['accessors'][old]); bv = J['bufferViews'][a['bufferView']]
        data = acc(J, BIN, old).astype(DT[a['componentType']]).tobytes()
        a['bufferView'] = new; a.pop('byteOffset', None); accs.append(a); chunks.append(data); remap[old] = new
    for a in J['animations']:
        for s in a['samplers']: s['input'] = remap[s['input']]; s['output'] = remap[s['output']]
    for n in J['nodes']: n.pop('mesh', None); n.pop('skin', None)
    for k in ('meshes', 'skins', 'images', 'textures', 'materials', 'samplers'): J.pop(k, None)
    J['accessors'] = accs; J['bufferViews'] = [{} for _ in chunks]
    write(dst, J, chunks)
