# Clean the bare Smudge mesh, build a Unity-humanoid-named skeleton, bind it, save .blend and .glb
# usage: python3 rig.py body_src.glb out_basename
import bpy, bmesh, sys, mathutils
src, out = sys.argv[1], sys.argv[2]
V = mathutils.Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
o = [x for x in bpy.context.scene.objects if x.type == 'MESH'][0]
o.name = 'Smudge'; o.data.name = 'Smudge'
bpy.context.view_layer.objects.active = o; o.select_set(True)

# 1. clean: join the pieces split at texture seams, drop loose bits, shrink to game size
bm = bmesh.new(); bm.from_mesh(o.data)
n0 = len(bm.verts)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0003)
loose = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=loose, context='VERTS')
bm.to_mesh(o.data); bm.free()
print('merged', n0, '->', len(o.data.vertices))
dec = o.modifiers.new('dec', 'DECIMATE'); dec.ratio = 0.2; dec.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier='dec')
# centre him: middle of the torso on x = 0, feet on the floor
xs = [v.co.x for v in o.data.vertices if 0.25 < v.co.z < 0.4]
cx = (min(xs) + max(xs)) / 2; zmin = min(v.co.z for v in o.data.vertices)
for v in o.data.vertices: v.co.x -= cx; v.co.z -= zmin
bpy.ops.object.shade_smooth()
print('faces now', len(o.data.polygons), 'shift x', round(cx, 4))

# 2. skeleton. Character faces -Y, so his left is +X. Names follow Unity's humanoid so Unity can map him.
B = {
 'Hips': ((0, .03, .20), (0, .03, .30), None),
 'Spine': ((0, .03, .30), (0, .02, .46), 'Hips'),
 'Chest': ((0, .02, .46), (0, .005, .66), 'Spine'),
 'Neck': ((0, .005, .70), (0, -.025, .83), 'Chest'),
 'Head': ((0, -.025, .83), (0, -.03, 1.03), 'Neck'),
 'Tail1': ((0, .12, .26), (.01, .17, .17), 'Hips'),
 'Tail2': ((.01, .17, .17), (.04, .205, .10), 'Tail1'),
 'Tail3': ((.04, .205, .10), (.09, .245, .055), 'Tail2'),
 'Tail4': ((.09, .245, .055), (.14, .285, .03), 'Tail3'),
 'Tail5': ((.14, .285, .03), (.21, .325, .02), 'Tail4'),
}
for side, s in (('Left', 1), ('Right', -1)):
    B.update({
     side + 'Shoulder': ((s * .03, .01, .655), (s * .12, .015, .65), 'Chest'),
     side + 'UpperArm': ((s * .12, .015, .65), (s * .22, .005, .575), side + 'Shoulder'),
     side + 'LowerArm': ((s * .22, .005, .575), (s * .30, -.035, .495), side + 'UpperArm'),
     side + 'Hand': ((s * .30, -.035, .495), (s * .35, -.045, .455), side + 'LowerArm'),
     side + 'UpperLeg': ((s * .08, .03, .23), (s * .085, .05, .12), 'Hips'),
     side + 'LowerLeg': ((s * .085, .05, .12), (s * .11, .02, .05), side + 'UpperLeg'),
     side + 'Foot': ((s * .11, .02, .05), (s * .14, -.06, .015), side + 'LowerLeg'),
     side + 'Toes': ((s * .14, -.06, .015), (s * .15, -.095, .01), side + 'Foot'),
    })
arm = bpy.data.objects.new('Armature', bpy.data.armatures.new('Armature')); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
for n, (h, t, p) in B.items():
    b = eb.new(n); b.head = V(h); b.tail = V(t)
for n, (h, t, p) in B.items():
    if p:
        eb[n].parent = eb[p]
        eb[n].use_connect = (eb[p].tail - eb[n].head).length < 1e-4
# point every bone's roll the same way so mirrored poses behave
for b in eb: b.roll = 0
bpy.ops.armature.calculate_roll(type='GLOBAL_NEG_Y')
bpy.ops.object.mode_set(mode='OBJECT')

# 3. bind with automatic (heat) weights
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
empty = [v.index for v in o.data.vertices if not v.groups]
print('verts with no weight', len(empty), 'of', len(o.data.vertices))

# 4. fix the spot where the tail touches his right leg: behind the leg line and low down is tail
vg = o.vertex_groups
def wset(v, name, w=1.0):
    for g in v.groups: g.weight = 0
    vg[name].add([v.index], w, 'REPLACE')
fixed = 0
for v in o.data.vertices:
    x, y, z = v.co
    if y > .16 and z < .2:
        t = 'Tail2' if z > .12 else 'Tail3' if z > .07 else 'Tail4' if x < .12 else 'Tail5'
        wset(v, t); fixed += 1
print('tail verts fixed', fixed)
# normalise
bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')

bpy.ops.wm.save_as_mainfile(filepath=out + '.blend')
bpy.ops.export_scene.gltf(filepath=out + '.glb', export_format='GLB', use_selection=False)
print('saved')
