# Bake a few test moves onto the rigged bare Smudge and export a GLB with them.
# usage: python3 anim.py smudge_bare.blend out.glb
import bpy, sys, math, mathutils
blend, out = sys.argv[1], sys.argv[2]
M, V = mathutils.Matrix, mathutils.Vector
AX = {'X': V((1, 0, 0)), 'Y': V((0, 1, 0)), 'Z': V((0, 0, 1))}
bpy.ops.wm.open_mainfile(filepath=blend)
arm = bpy.data.objects['Armature']
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE')
for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'

RELAX = [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', -52), ('LeftLowerArm', 'X', -20), ('RightLowerArm', 'X', -20)]
def pose(steps, root=(0, 0, 0)):
    for pb in arm.pose.bones: pb.matrix_basis = M.Identity(4)
    arm.pose.bones['Hips'].location = (0, 0, 0)
    bpy.context.view_layer.update()
    for bn, ax, deg in steps:
        pb = arm.pose.bones[bn]; bpy.context.view_layer.update()
        h = (arm.matrix_world @ pb.matrix).to_translation()
        R = M.Translation(h) @ M.Rotation(math.radians(deg), 4, AX[ax]) @ M.Translation(-h)
        pb.matrix = arm.matrix_world.inverted() @ R @ arm.matrix_world @ pb.matrix
    bpy.context.view_layer.update()
def key(f):
    for pb in arm.pose.bones:
        pb.keyframe_insert('rotation_quaternion', frame=f); pb.keyframe_insert('location', frame=f)

CLIPS = {
 'Idle': [(1, RELAX + [('Head', 'Z', 10), ('Tail3', 'Z', -10)]),
          (40, RELAX + [('Chest', 'X', -2), ('Head', 'Z', -12), ('Head', 'X', -4), ('Tail3', 'Z', 12), ('Tail4', 'Z', 8)]),
          (80, RELAX + [('Head', 'Z', 10), ('Tail3', 'Z', -10)])],
 'Wave': [(1, [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', 75), ('RightLowerArm', 'Y', 40), ('Head', 'Y', -8)]),
          (10, [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', 75), ('RightLowerArm', 'Y', 75), ('Head', 'Y', -8)]),
          (20, [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', 75), ('RightLowerArm', 'Y', 40), ('Head', 'Y', -8)]),
          (30, [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', 75), ('RightLowerArm', 'Y', 75), ('Head', 'Y', -8)]),
          (40, [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', 75), ('RightLowerArm', 'Y', 40), ('Head', 'Y', -8)])],
 'Raise paw': [(1, RELAX),
          (25, [('LeftUpperArm', 'Y', 52), ('LeftLowerArm', 'X', -20), ('RightUpperArm', 'Y', -45), ('RightUpperArm', 'X', -35), ('RightLowerArm', 'X', -95), ('RightLowerArm', 'Z', -25), ('Head', 'Z', -18), ('Head', 'X', 8)]),
          (55, [('LeftUpperArm', 'Y', 52), ('LeftLowerArm', 'X', -20), ('RightUpperArm', 'Y', -45), ('RightUpperArm', 'X', -35), ('RightLowerArm', 'X', -95), ('RightLowerArm', 'Z', -25), ('Head', 'Z', -18), ('Head', 'X', 8)]),
          (80, RELAX)],
 'T-pose': [(1, []), (2, [])],
}
arm.animation_data_create()
for name, keys in CLIPS.items():
    act = bpy.data.actions.new(name); act.use_fake_user = True
    arm.animation_data.action = act
    for f, steps in keys: pose(steps); key(f)
    tr = arm.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 1, act); tr.mute = True
    arm.animation_data.action = None
bpy.ops.object.mode_set(mode='OBJECT')
for pb in arm.pose.bones: pb.matrix_basis = M.Identity(4)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS')
print('exported', [a.name for a in bpy.data.actions])
