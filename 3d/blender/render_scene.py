"""Architectural stills: each model on a poured-concrete slab in front of a board-formed concrete wall,
late-afternoon sun. usage: python render_scene.py <blend> <outdir> <samples> <width> <height> model[:az:el:dist:wallgap] ..."""
import bpy, math, sys, os
from mathutils import Vector

a = sys.argv[1:]
blend, out, samples, W, H = a[0], a[1], int(a[2]), int(a[3]), int(a[4])
specs = a[5:]
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = samples
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.view_settings.exposure = 0.15

# ---- world: soft sky gradient
w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True
nt = w.node_tree
bg = nt.nodes['Background']
grad = nt.nodes.new('ShaderNodeTexGradient'); grad.gradient_type = 'LINEAR'
tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
mp.inputs['Rotation'].default_value = (0, math.radians(-90), 0)
ramp = nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (0.62, 0.66, 0.72, 1)
ramp.color_ramp.elements[1].color = (0.30, 0.42, 0.62, 1)
nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
nt.links.new(mp.outputs['Vector'], grad.inputs['Vector'])
nt.links.new(grad.outputs['Fac'], ramp.inputs['Fac'])
nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 0.42

sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 6.0; sun_d.angle = math.radians(2.2)
sun_d.color = (1.0, 0.86, 0.70)
sun = bpy.data.objects.new('sun', sun_d); sc.collection.objects.link(sun)

conc = bpy.data.materials['beton']
img_nodes = [n for n in conc.node_tree.nodes if n.type == 'TEX_IMAGE']


def concrete(name, tint, scale, rough=0.82):
    m = conc.copy(); m.name = name
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    # tint + uv scale
    tcn = m.node_tree.nodes.new('ShaderNodeTexCoord'); mpn = m.node_tree.nodes.new('ShaderNodeMapping')
    mpn.inputs['Scale'].default_value = (scale, scale, scale)
    m.node_tree.links.new(tcn.outputs['UV'], mpn.inputs['Vector'])
    for n in m.node_tree.nodes:
        if n.type == 'TEX_IMAGE':
            m.node_tree.links.new(mpn.outputs['Vector'], n.inputs['Vector'])
            if n.image.name.startswith('conc_col'):
                mix = m.node_tree.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
                mix.inputs['Factor'].default_value = 1.0
                mix.inputs['B'].default_value = tint
                m.node_tree.links.new(n.outputs['Color'], mix.inputs['A'])
                m.node_tree.links.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m

floor_m = concrete('beton_tla', (1.15, 1.15, 1.13, 1), 4.0)
wall_m = concrete('beton_stena', (1.45, 1.47, 1.48, 1), 1.0, 0.9)


def plane(name, size, loc, rot, mat):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    o.scale = (size[0], size[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.mesh.uv_texture_add() if not o.data.uv_layers else None
    # world-scale UVs
    for loop in o.data.loops:
        v = o.data.vertices[loop.vertex_index].co
        uv = o.data.uv_layers.active.data[loop.index].uv
        uv[0], uv[1] = (v.x / 8, v.y / 8)
    o.data.materials.append(mat)
    return o

floor = plane('tla', (40, 40), (0, 0, 0), (0, 0, 0), floor_m)
# expansion joints in the slab
jm = bpy.data.materials.new('fuga'); jm.use_nodes = True
jm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.05, 0.05, 0.05, 1)
for i in range(-6, 7):
    for rot in (0, math.pi / 2):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0.0008), rotation=(0, 0, rot))
        j = bpy.context.active_object; j.scale = (40, 0.008, 1)
        if rot == 0: j.location.y = i * 3.0 + 1.5
        else: j.location.x = i * 3.0 + 1.5
        j.data.materials.append(jm); j.name = 'fuga'

fac = bpy.data.materials.new('fasada'); fac.use_nodes = True
fnt = fac.node_tree; fb_ = fnt.nodes['Principled BSDF']
fb_.inputs['Base Color'].default_value = (0.72, 0.715, 0.70, 1); fb_.inputs['Roughness'].default_value = 0.92
nz = fnt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 180; nz.inputs['Detail'].default_value = 6
bmp = fnt.nodes.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.12; bmp.inputs['Distance'].default_value = 0.002
fnt.links.new(nz.outputs['Fac'], bmp.inputs['Height']); fnt.links.new(bmp.outputs['Normal'], fb_.inputs['Normal'])
wall = plane('stena', (60, 12), (0, 3, 6.0), (math.radians(90), 0, 0), fac)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 3, 0.15))
plinth = bpy.context.active_object; plinth.name = 'cokl'; plinth.scale = (60, 0.06, 0.3); plinth.data.materials.append(wall_m)
blk = bpy.data.objects.new('ploscad', bpy.data.meshes.new('ploscad')); sc.collection.objects.link(blk)
bpy.ops.mesh.primitive_cube_add(size=1); blk = bpy.context.active_object; blk.name = 'ploscad'; blk.data.materials.append(wall_m)
# board-formed tie holes
th = bpy.data.materials.new('tie'); th.use_nodes = True
th.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.08, 0.08, 0.08, 1)
ties = []
for ix in range(0):
    for iz in range(0):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.012, depth=0.01, rotation=(math.radians(90), 0, 0),
                                            location=(ix * 1.2 + 0.6, 2.996, 0.5 + iz * 0.9))
        t = bpy.context.active_object; t.data.materials.append(th); ties.append(t); t.parent = wall

dm = bpy.data.materials.new('vrata_stavbe'); dm.use_nodes = True
db = dm.node_tree.nodes['Principled BSDF']; db.inputs['Base Color'].default_value = (0.02, 0.022, 0.025, 1)
db.inputs['Roughness'].default_value = 0.3; db.inputs['Metallic'].default_value = 0.6
fm = bpy.data.materials.new('okvir_stavbe'); fm.use_nodes = True
fb = fm.node_tree.nodes['Principled BSDF']; fb.inputs['Base Color'].default_value = (0.03, 0.032, 0.035, 1); fb.inputs['Roughness'].default_value = 0.4
def door(name, x, z0, w, h):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0, z0 + h / 2))
    d = bpy.context.active_object; d.name = name; d.scale = (w, 0.06, h); d.data.materials.append(dm)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0, z0 + h / 2))
    f = bpy.context.active_object; f.name = name + '_okvir'; f.scale = (w + 0.1, 0.05, h + 0.05); f.data.materials.append(fm)
    return [d, f]
extras = {
  'nadstresek': door('vhod', 0, 0.0, 1.4, 2.45),
  'pozarne_stopnice': door('izhod', 0, 0, 1.0, 2.2),
}
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d)
sc.collection.objects.link(cam); sc.camera = cam
cam_d.sensor_width = 36

models = [o for o in bpy.data.objects if o.type == 'MESH' and o.name in
          ('ograja', 'stopnice', 'drsna_vrata', 'pozarne_stopnice', 'nadstresek', 'vhodna_vrata', 'drsna_vrata_zaluzija', 'ograja_panel', 'nadstresek_avto', 'ploscad_stopnice')]

for spec in specs:
    parts = spec.split(':')
    name = parts[0]
    az = math.radians(float(parts[1]) if len(parts) > 1 else -30)
    el = math.radians(float(parts[2]) if len(parts) > 2 else 8)
    dist_k = float(parts[3]) if len(parts) > 3 else 1.0
    wall_gap = float(parts[4]) if len(parts) > 4 else 1.4
    for m in models:
        m.hide_render = (m.name != name)
    for k, objs in extras.items():
        for o in objs: o.hide_render = (k != name)
    ob = bpy.data.objects[name]
    ob.location = (0, 0, 0)
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    mn = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb)))
    mx = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
    if name == 'nadstresek':
        ob.location.z = 2.6 - mn.z + 0.0     # wall-mounted at door height
        mn.z += ob.location.z; mx.z += ob.location.z
    wall.location.y = mx.y + wall_gap
    plinth.location.y = wall.location.y - 0.03
    blk.hide_render = name != 'stopnice'
    if name == 'stopnice':
        blk.scale = (2.4, mx.y - mn.y + wall_gap + 0.2, 1.80)
        blk.location = (mx.x + 1.2 - 0.12, (mn.y + wall.location.y) / 2 + 0.1, 0.90)
    for k, objs in extras.items():
        for o in objs:
            o.location.y = wall.location.y - 0.01
    if name == 'pozarne_stopnice':
        for o in extras[name]:
            o.location.x = mn.x + 0.65
            o.location.z = (2 * 1.62) + 1.1 if not o.name.endswith('okvir') else (2 * 1.62) + 1.1
    if name == 'nadstresek':
        for o in extras[name]:
            o.location.x = centre_x if False else (mn.x + mx.x) / 2
    size = mx - mn
    centre = (mn + mx) / 2
    if name == 'nadstresek':
        centre.z = 2.1
        size.z = 3.2
    lens = 38
    cam_d.lens = lens
    span = max(size.x * 1.15, size.z * 1.55 * W / H)
    dist = span / (36 / lens) * 1.05 * dist_k
    target = Vector((centre.x, centre.y, centre.z * 0.92))
    cam.location = target + Vector((math.sin(az) * dist, -math.cos(az) * dist, 0)) + Vector((0, 0, math.tan(el) * dist))
    if cam.location.z < 1.1: cam.location.z = 1.1
    cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
    # sun from front-left, low
    sun.rotation_euler = (math.radians(58), 0, math.radians(-38))
    sc.render.filepath = os.path.join(out, f'{name}_scene.png')
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGB'
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name, flush=True)
