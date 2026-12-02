# Render a GLB from several angles. usage: python3 render.py in.glb out_prefix [angles...] [--pose]
import bpy, sys, math, mathutils
args = sys.argv[1:]
src, out = args[0], args[1]
angles = [float(a) for a in args[2:] if not a.startswith('--')] or [0, 45, 90, 180]
size = 768

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
sc = bpy.context.scene
meshes = [o for o in sc.objects if o.type == 'MESH']
dg = bpy.context.evaluated_depsgraph_get()
pts = []
for o in meshes:
    e = o.evaluated_get(dg)
    pts += [e.matrix_world @ mathutils.Vector(c) for c in e.bound_box]
lo = mathutils.Vector([min(p[i] for p in pts) for i in range(3)]); hi = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
ctr = (lo + hi) / 2; h = max(hi - lo)
print('bbox', tuple(round(v, 3) for v in lo), tuple(round(v, 3) for v in hi))

cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = h * 1.12
for name, rot, en in [('key', (50, 0, 30), 3.0), ('fill', (60, 0, -60), 1.2), ('rim', (110, 0, 180), 2.0)]:
    L = bpy.data.objects.new(name, bpy.data.lights.new(name, 'SUN')); L.data.energy = en
    L.rotation_euler = [math.radians(r) for r in rot]; sc.collection.objects.link(L)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.09, 0.11, 0.2, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.6

sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = size
sc.render.film_transparent = False
sc.view_settings.view_transform = 'Standard'

up_axis = 2  # glTF imports Y-up as Z-up in Blender
for a in angles:
    r = math.radians(a); d = h * 3
    cam.location = (ctr.x + d * math.sin(r), ctr.y - d * math.cos(r), ctr.z)
    cam.rotation_euler = (math.radians(90), 0, r)
    sc.render.filepath = f'{out}_{int(a):03d}.png'
    try:
        bpy.ops.render.render(write_still=True)
    except Exception as ex:
        print('eevee failed, using cycles', ex); sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'
        bpy.ops.render.render(write_still=True)
print('done')
