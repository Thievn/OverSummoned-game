# Pose the rigged Smudge and render. usage: python3 pose.py smudge_bare.blend outdir pose1 pose2 ...
import bpy, sys, math, mathutils
blend, outdir, poses = sys.argv[1], sys.argv[2], sys.argv[3:]
M, V = mathutils.Matrix, mathutils.Vector
AX = {'X': V((1, 0, 0)), 'Y': V((0, 1, 0)), 'Z': V((0, 0, 1))}
# each step: bone, world axis, degrees. Applied in order, parents first.
POSES = {
 'rest': [],
 'relaxed': [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', -52), ('LeftLowerArm', 'X', -20), ('RightLowerArm', 'X', -20),
             ('Head', 'Z', 14), ('Head', 'Y', 6), ('Tail3', 'Z', -15)],
 'wave': [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', 75), ('RightLowerArm', 'Y', 55), ('RightHand', 'Y', 10),
          ('Head', 'Y', -8), ('Chest', 'Y', -4)],
 'card': [('LeftUpperArm', 'Y', 52), ('RightUpperArm', 'Y', -45), ('RightUpperArm', 'X', -35), ('RightLowerArm', 'X', -95),
          ('RightLowerArm', 'Z', -25), ('Head', 'Z', -18), ('Head', 'X', 8)],
 'sit': [('__root', 'loc', (0, 0, -0.085)), ('LeftUpperLeg', 'X', -80), ('RightUpperLeg', 'X', -80),
         ('LeftLowerLeg', 'X', 80), ('RightLowerLeg', 'X', 80), ('LeftFoot', 'X', 0), ('Spine', 'X', -6),
         ('LeftUpperArm', 'Y', 45), ('RightUpperArm', 'Y', -45), ('LeftUpperArm', 'X', -30), ('RightUpperArm', 'X', -30),
         ('LeftLowerArm', 'X', -40), ('RightLowerArm', 'X', -40), ('Head', 'X', 6)],
}
for pname in poses:
    bpy.ops.wm.open_mainfile(filepath=blend)
    sc = bpy.context.scene; arm = bpy.data.objects['Armature']
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE')
    for step in POSES[pname]:
        if step[0] == '__root': arm.location = V(step[2]); bpy.context.view_layer.update(); continue
        bn, ax, deg = step; pb = arm.pose.bones[bn]
        bpy.context.view_layer.update()
        h = (arm.matrix_world @ pb.matrix).to_translation()
        R = M.Translation(h) @ M.Rotation(math.radians(deg), 4, AX[ax]) @ M.Translation(-h)
        pb.matrix = arm.matrix_world.inverted() @ R @ arm.matrix_world @ pb.matrix
        bpy.context.view_layer.update()
    bpy.ops.object.mode_set(mode='OBJECT')
    # camera + light
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.25
    for name, rot, en in [('key', (50, 0, 30), 3.0), ('fill', (60, 0, -60), 1.2), ('rim', (110, 0, 180), 2.0)]:
        L = bpy.data.objects.new(name, bpy.data.lights.new(name, 'SUN')); L.data.energy = en
        L.rotation_euler = [math.radians(r) for r in rot]; sc.collection.objects.link(L)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.09, 0.11, 0.2, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.6
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.device = 'CPU'
    sc.render.resolution_x = sc.render.resolution_y = 640; sc.view_settings.view_transform = 'Standard'
    for a in (0, 35, 90):
        r = math.radians(a); d = 3
        cam.location = (d * math.sin(r), -d * math.cos(r), 0.52); cam.rotation_euler = (math.radians(90), 0, r)
        sc.render.filepath = f'{outdir}/{pname}_{a:03d}.png'; bpy.ops.render.render(write_still=True)
    print('posed', pname)
