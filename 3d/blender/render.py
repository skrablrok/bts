"""Studio renders (Cycles) of the hero models + an equirect studio HDR for the web viewer.
usage: python render.py <blend> <outdir> <samples> <res> [models...] [--hdr]"""
import bpy, math, sys, os
from mathutils import Vector

args = sys.argv[1:]
blend, out, samples, res = args[0], args[1], int(args[2]), int(args[3])
names = [a for a in args[4:] if not a.startswith('--')]
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = samples
sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = res
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'

w = bpy.data.worlds.new('w'); sc.world = w
w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.012, 0.013, 0.016, 1)


def area(name, size, loc, energy, color=(1, 1, 1), shape='RECTANGLE', size_y=None):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.color = color
    d.shape = shape; d.size = size; d.size_y = size_y or size
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    o.location = loc
    direction = -Vector(loc)
    o.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    return o

area('key', 3.0, (4.0, -5.0, 6.0), 900, (1.0, 0.97, 0.93), size_y=1.6)
area('fill', 4.0, (-6.0, -3.0, 2.5), 220, (0.80, 0.88, 1.0), size_y=2.0)
area('rim', 2.0, (-2.0, 6.0, 4.0), 700, (0.85, 0.92, 1.0), size_y=0.6)
area('kick', 1.2, (6.0, 3.0, 1.0), 160, (1.0, 0.85, 0.7))

# shadow catcher floor
bpy.ops.mesh.primitive_plane_add(size=40)
floor = bpy.context.active_object
floor.is_shadow_catcher = True
sc.render.film_transparent = True

cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 70
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam)
sc.camera = cam

for n in names:
    for o in bpy.data.objects:
        if o.type == 'MESH' and o != floor:
            o.hide_render = (o.name != n)
    ob = bpy.data.objects[n]
    dims = ob.dimensions
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    zmin = min(v.z for v in bb)
    if zmin > 0.5:                                   # wall-mounted canopy: show it at eye level
        ob.location.z -= zmin - 0.05
    r = max(dims.x, dims.z) * 1.05 + dims.y * 0.6
    target = Vector((0, 0, dims.z * 0.47))
    az, el = math.radians(-32), math.radians(14)
    cam.location = target + Vector((math.sin(az) * r * 1.9, -math.cos(az) * r * 1.9, math.sin(el) * r * 1.9))
    cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(out, f'{n}_render.png')
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    bpy.ops.render.render(write_still=True)
    print('RENDERED', n)

if '--hdr' in args:
    for o in list(bpy.data.objects):
        if o.type == 'MESH':
            o.hide_render = True
    sc.render.film_transparent = False
    # emissive floor gives a horizon in the reflections
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.02))
    fl = bpy.context.active_object
    m = bpy.data.materials.new('fl'); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0.05, 0.05, 0.055, 1)
    b.inputs['Roughness'].default_value = 0.6
    fl.data.materials.append(m)
    for o in bpy.data.objects:
        if o.type == 'LIGHT':
            o.data.cycles.is_portal = False
            o.visible_camera = True
    cam_d.type = 'PANO'
    try:
        cam_d.panorama_type = 'EQUIRECTANGULAR'
    except Exception:
        cam_d.cycles.panorama_type = 'EQUIRECTANGULAR'
    cam.location = (0, 0, 1.0)
    cam.rotation_euler = (math.radians(90), 0, math.radians(0))
    sc.render.resolution_x, sc.render.resolution_y = 1024, 512
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'HDR'
    sc.render.image_settings.color_mode = 'RGB'
    sc.render.filepath = os.path.join(out, 'studio.hdr')
    bpy.ops.render.render(write_still=True)
    print('RENDERED hdr')
