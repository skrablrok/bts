"""BT Inženiring hero models — built in Blender (bpy), real-world dimensions in metres.

  ograja       : horizontal lamella fence, 80x80 posts, 120x20 lamellas, RAL 7016
  stopnice     : mono-stringer staircase, oiled oak treads, flat-bar railing, inox handrail
  drsna_vrata  : cantilever sliding gate with tail, carriages, guide post, drive, concrete strip

Run:  python build_models.py <outdir>
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, Euler

sys.path.insert(0, os.path.dirname(__file__))
import textures

OUT = sys.argv[-1] if len(sys.argv) > 1 and not sys.argv[-1].endswith('.py') else '/home/claude/out3d'
os.makedirs(OUT, exist_ok=True)
TEX_DIR = os.path.join(OUT, 'tex')

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
TEX = textures.build_all(TEX_DIR)

# ------------------------------------------------------------------ materials
def lin(hexstr):
    c = [int(hexstr[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)


def material(name, color=None, metallic=0.0, rough=0.5, col_tex=None, rough_tex=None, nrm_tex=None, nrm_strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = rough
    if color:
        bsdf.inputs['Base Color'].default_value = color
    def img(t, x):
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = t; n.location = (x, 0)
        return n
    if col_tex:
        nt.links.new(img(col_tex, -600).outputs['Color'], bsdf.inputs['Base Color'])
    if rough_tex:
        sep = nt.nodes.new('ShaderNodeSeparateColor'); sep.location = (-300, -200)
        nt.links.new(img(rough_tex, -600).outputs['Color'], sep.inputs['Color'])
        nt.links.new(sep.outputs['Green'], bsdf.inputs['Roughness'])
        nt.links.new(sep.outputs['Blue'], bsdf.inputs['Metallic'])
    if nrm_tex:
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nrm_strength
        nt.links.new(img(nrm_tex, -800).outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    return m


MAT = {
    'coat':  material('RAL7016_prasno', lin('#383e42'), 0.0, 0.5, rough_tex=TEX['coat_rough'], nrm_tex=TEX['coat_nrm'], nrm_strength=0.35),
    'black': material('RAL9005_prasno', lin('#141516'), 0.0, 0.42, rough_tex=TEX['coat_rough'], nrm_tex=TEX['coat_nrm'], nrm_strength=0.35),
    'steel': material('inox_brusen', (0.80, 0.81, 0.82, 1), 1.0, 0.25, rough_tex=TEX['steel_rough'], nrm_tex=TEX['steel_nrm'], nrm_strength=0.25),
    'zinc':  material('pocinkano', (0.72, 0.73, 0.74, 1), 1.0, 0.38),
    'oak':   material('hrast_olje', None, 0.0, 0.55, col_tex=TEX['oak_col'], rough_tex=TEX['oak_rough'], nrm_tex=TEX['oak_nrm'], nrm_strength=0.4),
    'conc':  material('beton', None, 0.0, 0.85, col_tex=TEX['conc_col'], nrm_tex=TEX['conc_nrm'], nrm_strength=0.6),
}
MAT['signal'] = material('signalna_lucka', lin('#ff7a1a'), 0.0, 0.25)
MAT['galv'] = material('vroce_cinkano', None, 1.0, 0.45, col_tex=TEX['galv_col'], rough_tex=TEX['galv_rough'], nrm_tex=TEX['galv_nrm'], nrm_strength=0.3)
MAT['corten'] = material('corten', None, 0.0, 0.8, col_tex=TEX['corten_col'], rough_tex=TEX['corten_rough'], nrm_tex=TEX['corten_nrm'], nrm_strength=0.7)
_g = material('kaljeno_steklo', (0.86, 0.93, 0.92, 1), 0.0, 0.03)
_b = _g.node_tree.nodes['Principled BSDF']
_b.inputs['Transmission Weight'].default_value = 1.0
_b.inputs['IOR'].default_value = 1.52
MAT['glass'] = _g
TILE = {'signal': 1, 'galv': 0.6, 'corten': 0.8, 'glass': 1, 'coat': 0.35, 'black': 0.35, 'steel': 0.7, 'zinc': 1, 'oak': 0.9, 'conc': 1.2}

# ------------------------------------------------------------------ parts
def box_uv(bm, long_axis, tile):
    uv = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        dom = max(range(3), key=lambda i: abs(n[i]))
        tang = [i for i in range(3) if i != dom]
        if long_axis in tang:
            u_ax, v_ax = long_axis, [i for i in tang if i != long_axis][0]
        else:
            u_ax, v_ax = tang
        for l in f.loops:
            co = l.vert.co
            l[uv].uv = (co[u_ax] / tile, co[v_ax] / tile)


def finish(bm, name, mat, bevel, segs, long_axis, loc, rot, smooth=False):
    box_uv(bm, long_axis, TILE[mat])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(MAT[mat])
    if bevel > 0:
        b = ob.modifiers.new('bevel', 'BEVEL')
        b.width = bevel; b.segments = segs; b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(35); b.harden_normals = True
        ob.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def box(name, sx, sy, sz, loc, mat, bevel=0.003, segs=2, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bm.normal_update()
    dims = (sx, sy, sz)
    return finish(bm, name, mat, min(bevel, min(dims) * 0.45), segs,
                  max(range(3), key=lambda i: dims[i]), loc, rot)


def cyl(name, r, length, loc, mat, rot=(0, 0, 0), seg=32, bevel=0.0015):
    """Cylinder along local Z."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg,
                          radius1=r, radius2=r, depth=length)
    bm.normal_update()
    ob = finish(bm, name, mat, min(bevel, r * 0.3), 2, 2, loc, rot, smooth=True)
    return ob


def sphere(name, r, loc, mat):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=r)
    bm.normal_update()
    return finish(bm, name, mat, 0, 1, 2, loc, (0, 0, 0), smooth=True)


def bolt_set(prefix, cx, cy, z, spread, parts):
    for i, (dx, dy) in enumerate([(1, 1), (1, -1), (-1, 1), (-1, -1)]):
        x, y = cx + dx * spread, cy + dy * spread
        parts.append(cyl(f'{prefix}_washer{i}', 0.013, 0.003, (x, y, z + 0.0015), 'zinc', seg=24, bevel=0.0005))
        parts.append(cyl(f'{prefix}_nut{i}', 0.0105, 0.009, (x, y, z + 0.0075), 'zinc', seg=6, bevel=0.001))
        parts.append(cyl(f'{prefix}_rod{i}', 0.006, 0.016, (x, y, z + 0.015), 'zinc', seg=16, bevel=0.0008))


def join(name, parts):
    """Apply modifiers and merge parts into one object (one draw call per material)."""
    dg = bpy.context.evaluated_depsgraph_get()
    for ob in parts:
        if ob.modifiers:
            me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
            ob.modifiers.clear()
            ob.data = me
    with bpy.context.temp_override(active_object=parts[0], selected_editable_objects=parts,
                                   selected_objects=parts):
        bpy.ops.object.join()
    ob = parts[0]
    ob.data.transform(ob.matrix_world)
    ob.matrix_world = Matrix.Identity(4)
    ob.name = name
    ob.data.name = name
    return ob


def along(p0, p1):
    """location + rotation for a part whose long axis is local X, spanning p0->p1 in the XZ plane."""
    d = Vector(p1) - Vector(p0)
    ang = math.atan2(d.z, d.x)
    mid = (Vector(p0) + Vector(p1)) / 2
    return d.length, tuple(mid), (0, -ang, 0)


# ================================================================== OGRAJA
def build_fence():
    P = []
    H, PW = 1.60, 0.08
    xs = [-2.0, 0.0, 2.0]
    for i, x in enumerate(xs):
        P.append(box(f'steber{i}', PW, PW, H, (x, 0, 0.012 + H / 2), 'coat', 0.004))
        P.append(box(f'kapa{i}', PW + 0.006, PW + 0.006, 0.006, (x, 0, 0.012 + H + 0.003), 'coat', 0.0025))
        P.append(box(f'plosca{i}', 0.18, 0.18, 0.012, (x, 0, 0.006), 'coat', 0.002))
        bolt_set(f'sidro{i}', x, 0, 0.012, 0.065, P)
        for s in (-1, 1):
            if (i == 0 and s == -1) or (i == 2 and s == 1):
                continue
            P.append(box(f'utor{i}{s}', 0.025, 0.034, 1.42, (x + s * (PW / 2 + 0.0125), 0, 0.85), 'coat', 0.0025))
    slat_len = 2.0 - 2 * (PW / 2 + 0.025) + 0.02
    for b, cx in enumerate((-1.0, 1.0)):
        for k in range(10):
            P.append(box(f'lamela{b}_{k}', slat_len, 0.02, 0.12, (cx, 0, 0.22 + k * 0.14), 'coat', 0.006, 3))
    return join('ograja', P)


# ================================================================== STOPNICE
def build_stairs():
    P = []
    N, R, G, W = 9, 0.18, 0.26, 0.95
    TD, TT = 0.30, 0.045            # tread depth, thickness
    slope = R / G
    a = math.atan(slope)

    for i in range(N):
        cx = i * G + G / 2 - 0.02
        top = (i + 1) * R
        P.append(box(f'nastop{i}', TD, W, TT, (cx, 0, top - TT / 2), 'oak', 0.003, 2))
        P.append(box(f'nosilna_plosca{i}', 0.22, 0.60, 0.012, (cx, 0, top - TT - 0.006), 'coat', 0.002))
        for y in ((-0.05, 0.05) if i else ()):
            P.append(box(f'rebro{i}{y}', 0.16, 0.012, 0.075, (cx, y, top - TT - 0.012 - 0.0375), 'coat', 0.002))

    # mono-stringer, 200 x 120 tube, under the bracket line
    def zb(x):                         # underside of the bracket ribs along the flight
        return slope * (x - G / 2) + R - TT - 0.012 - 0.075 + 0.02
    off = 0.10 / math.cos(a)
    x0 = (0.10 - (zb(0) - off)) / slope
    x1 = N * G + 0.02
    L, mid, rot = along((x0, 0, zb(x0) - off), (x1, 0, zb(x1) - off))
    P.append(box('kosnik', L, 0.12, 0.20, mid, 'coat', 0.006, 3, rot))
    # first tread stands on a short floor post (stringer meets the floor behind it)
    P.append(box('talni_steber', 0.10, 0.10, R - TT - 0.012, (G / 2 - 0.02, 0, (R - TT - 0.012) / 2), 'coat', 0.004))
    P.append(box('talna_plosca0', 0.18, 0.18, 0.012, (G / 2 - 0.02, 0, 0.006), 'coat', 0.002))
    P.append(box('talna_plosca', 0.32, 0.22, 0.015, (x0 - 0.02, 0, 0.0075), 'coat', 0.002))
    bolt_set('talna', x0 - 0.02, 0, 0.015, 0.075, P)
    P.append(box('stenska_plosca', 0.015, 0.24, 0.34, (x1 + 0.09, 0, zb(x1) - off), 'coat', 0.002))

    # railing on the open side: flat bars 40x12, top rail, inox handrail D42.4
    yR = W / 2 + 0.028
    def zh(x):                         # handrail top line, 900 mm above nosing line
        return slope * (x + 0.13) + R + 0.90
    for i in range(N):
        bx = i * G + G / 2 - 0.02
        tread_bot = (i + 1) * R - TT
        top = zh(bx) - 0.045 - 0.04
        P.append(box(f'palica{i}', 0.04, 0.012, top - (tread_bot - 0.04), (bx, yR, (top + tread_bot - 0.04) / 2), 'coat', 0.002))
        P.append(box(f'spojka{i}', 0.07, 0.022, 0.032, (bx, yR - 0.017, tread_bot + 0.016), 'coat', 0.002))
        for dx in (-0.02, 0.02):
            P.append(cyl(f'vijak{i}{dx}', 0.007, 0.006, (bx + dx, yR + 0.009, tread_bot + 0.016), 'zinc',
                         rot=(math.pi / 2, 0, 0), seg=6, bevel=0.0008))
    xa, xb = G / 2 - 0.02 - 0.12, (N - 1) * G + G / 2 - 0.02 + 0.12
    L, mid, rot = along((xa, yR, zh(xa) - 0.045 - 0.02), (xb, yR, zh(xb) - 0.045 - 0.02))
    P.append(box('zgornja_vez', L, 0.012, 0.04, mid, 'coat', 0.002, 2, rot))
    L, mid, rot = along((xa - 0.04, yR, zh(xa - 0.04) - 0.021), (xb + 0.04, yR, zh(xb + 0.04) - 0.021))
    P.append(cyl('rocaj', 0.0212, L, mid, 'steel', rot=(0, math.pi / 2 - a, 0), seg=40, bevel=0))
    for xe in (xa - 0.04, xb + 0.04):
        d = Vector((math.cos(a), 0, math.sin(a))) * (L / 2)
        P.append(sphere('kapica', 0.0212, (xe, yR, zh(xe) - 0.021), 'steel'))
    for i in range(0, N, 2):
        bx = i * G + G / 2 - 0.02
        P.append(box(f'sedlo{i}', 0.05, 0.012, 0.024, (bx, yR, zh(bx) - 0.045 - 0.005 + 0.012), 'steel', 0.002))
    return join('stopnice', P)


# ================================================================== DRSNA VRATA
def build_gate():
    P = []
    LW, LH = 4.2, 1.60
    beam_z, beam_h = 0.21, 0.10
    zb_ = beam_z + beam_h / 2                      # leaf bottom
    zt = zb_ + LH                                  # leaf top
    T = 1.6                                        # tail length

    P.append(box('nosilni_profil', LW + T, 0.10, beam_h, ((LW - T) / 2, 0, beam_z), 'coat', 0.004, 2))
    P.append(box('zobata_letev', LW + T - 0.4, 0.014, 0.03, ((LW - T) / 2 + 0.2, 0.057, beam_z - 0.02), 'black', 0.0015))
    for x in (0.03, 2.1, LW - 0.03):
        P.append(box(f'navpicnik{x}', 0.06, 0.06, LH, (x, 0, zb_ + LH / 2), 'coat', 0.004))
    P.append(box('zgornji_okvir', LW, 0.06, 0.06, (LW / 2, 0, zt - 0.03), 'coat', 0.004))
    for b, (x0, x1) in enumerate(((0.06, 2.07), (2.13, LW - 0.06))):
        for k in range(10):
            P.append(box(f'lam{b}_{k}', x1 - x0, 0.02, 0.12, ((x0 + x1) / 2, 0, zb_ + 0.10 + k * 0.14), 'coat', 0.006, 3))
    L, mid, rot = along((0.0, 0, zt - 0.05), (-T + 0.08, 0, zb_ + 0.02))
    P.append(box('diagonala_rep', L, 0.06, 0.06, mid, 'coat', 0.004, 2, rot))
    P.append(box('kapa_profila', 0.006, 0.104, beam_h + 0.004, (-T - 0.003, 0, beam_z), 'black', 0.001))
    P.append(cyl('koncno_kolo', 0.035, 0.05, (LW + 0.02, 0, beam_z - 0.01), 'black', rot=(math.pi / 2, 0, 0), seg=28))

    # concrete foundation strip + carriages
    P.append(box('temelj', T + 0.6, 0.70, 0.12, (-T / 2 + 0.05, 0.10, -0.04), 'conc', 0.008, 2))
    for c, xc in enumerate((-T + 0.30, -0.20)):
        P.append(box(f'vozicek{c}', 0.24, 0.16, 0.055, (xc, 0, 0.0475), 'black', 0.003))
        P.append(box(f'vozicek_plosca{c}', 0.28, 0.24, 0.012, (xc, 0, 0.006), 'zinc', 0.002))
        bolt_set(f'voz{c}', xc, 0, 0.012, 0.10, P)
        for dx in (-0.075, 0.075):
            for dy in (-0.034, 0.034):
                P.append(cyl(f'kolo{c}{dx}{dy}', 0.036, 0.022, (xc + dx, dy, 0.120), 'steel', rot=(math.pi / 2, 0, 0), seg=32))
                P.append(cyl(f'os{c}{dx}{dy}', 0.008, 0.06, (xc + dx, dy, 0.120), 'zinc', rot=(math.pi / 2, 0, 0), seg=12))
            P.append(box(f'nosilec_kolesa{c}{dx}', 0.06, 0.012, 0.09, (xc + dx, 0.068, 0.095), 'black', 0.002))
            P.append(box(f'nosilec_kolesa_b{c}{dx}', 0.06, 0.012, 0.09, (xc + dx, -0.068, 0.095), 'black', 0.002))

    # guide post with top rollers, catch post, drive
    P.append(box('vodilni_steber', 0.10, 0.10, zt + 0.12, (0.15, 0.14, (zt + 0.12) / 2), 'coat', 0.004))
    P.append(box('vodilo_nosilec', 0.12, 0.20, 0.012, (0.15, 0.06, zt + 0.06), 'black', 0.002))
    for y in (-0.045, 0.045):
        P.append(cyl(f'vodilno_kolo{y}', 0.028, 0.045, (0.15, y, zt + 0.025), 'black', seg=28))
    P.append(box('lovilni_steber', 0.12, 0.12, zt + 0.08, (LW + 0.16, 0, (zt + 0.08) / 2), 'coat', 0.004))
    P.append(box('lovilni_cevelj', 0.08, 0.16, 0.22, (LW + 0.07, 0, zb_ + 0.25), 'black', 0.004))
    P.append(box('lovilni_temelj', 0.30, 0.30, 0.10, (LW + 0.16, 0, -0.03), 'conc', 0.006))
    P.append(box('pogon', 0.30, 0.20, 0.34, (-0.85, 0.24, 0.17), 'black', 0.012, 3))
    P.append(box('pogon_pokrov', 0.31, 0.21, 0.02, (-0.85, 0.24, 0.35), 'coat', 0.006, 2))
    return join('drsna_vrata', P)



# ================================================================== POZARNE STOPNICE
def build_fire_escape():
    P = []
    R, G, W, N = 0.18, 0.25, 1.0, 9
    H1 = N * R
    LD = 1.1                                   # landing depth
    run = N * G
    gap = 0.12
    y1, y2 = 0.0, W + gap                      # flight centrelines

    def grating(name, x0, x1, y0, yw, z, t=0.03):
        """pressed grating: frame + bearing bars every 34 mm + cross bars"""
        P.append(box(name + '_okvir_a', x1 - x0, 0.005, t, ((x0 + x1) / 2, y0 - yw / 2 + 0.0025, z), 'galv', 0.001))
        P.append(box(name + '_okvir_b', x1 - x0, 0.005, t, ((x0 + x1) / 2, y0 + yw / 2 - 0.0025, z), 'galv', 0.001))
        k = 0
        y = y0 - yw / 2 + 0.017
        while y < y0 + yw / 2 - 0.01:
            P.append(box(f'{name}_n{k}', x1 - x0, 0.003, t, ((x0 + x1) / 2, y, z), 'galv', 0)); y += 0.034; k += 1
        xx = x0 + 0.05
        while xx < x1 - 0.02:
            P.append(box(f'{name}_p{xx:.2f}', 0.004, yw - 0.01, 0.006, (xx, y0, z + t / 2 - 0.003), 'galv', 0)); xx += 0.1

    def flight(tag, xs, xe, zs, ze, yc):
        sgn = 1 if xe > xs else -1
        for i in range(N):
            tx = xs + sgn * (i * G + G / 2)
            tz = zs + (i + 1) * R
            grating(f'{tag}_n{i}', tx - G / 2 - 0.02 * sgn, tx + G / 2, yc, W - 0.03, tz - 0.015)
            P.append(box(f'{tag}_nosik{i}', 0.03, W - 0.03, 0.035, (tx + sgn * (G / 2 - 0.015) - sgn * G + sgn * 0.01, yc, tz - 0.0175), 'galv', 0.002))
        for side in (-1, 1):
            yy = yc + side * (W / 2 + 0.03)
            L, mid, rot = along((xs - sgn * 0.06, yy, zs - 0.02), (xe + sgn * 0.06, yy, ze + 0.0))
            rot = (0, -math.atan2(ze - zs, (xe - xs)) if sgn > 0 else math.atan2(ze - zs, (xs - xe)), 0)
            P.append(box(f'{tag}_kosnik{side}', L, 0.065, 0.16, mid, 'galv', 0.003, 2, rot))
        # railing (outer side)
        yy = yc - (W / 2 + 0.08) if tag == 'k1' else yc + (W / 2 + 0.08)
        for j in range(0, N + 1, 3):
            px = xs + sgn * j * G
            pz = zs + j * R
            P.append(box(f'{tag}_steber{j}', 0.04, 0.04, 1.0, (px, yy, pz + 0.5), 'galv', 0.002))
        for hz, rr in ((1.0, 0.021), (0.5, 0.012)):
            L, mid, rot = along((xs, yy, zs + hz), (xe, yy, ze + hz))
            ang = math.atan2(ze - zs, abs(xe - xs))
            P.append(cyl(f'{tag}_cev{hz}', rr, L, mid, 'galv', rot=(0, (math.pi / 2 - ang) * sgn, 0), seg=24, bevel=0))

    flight('k1', 0.0, run, 0.0, H1, y1)
    xl = run + LD / 2
    grating('podest1', run, run + LD, (y1 + y2) / 2, 2 * W + gap, H1 - 0.015)
    P.append(box('podest1_okvir', LD + 0.02, 2 * W + gap + 0.08, 0.14, (xl, (y1 + y2) / 2, H1 - 0.1), 'galv', 0.003))
    flight('k2', run, 0.0, H1, 2 * H1, y2)
    grating('podest2', -LD, 0.0, y2, W, 2 * H1 - 0.015)
    P.append(box('podest2_okvir', LD + 0.02, W + 0.06, 0.14, (-LD / 2, y2, 2 * H1 - 0.1), 'galv', 0.003))
    # columns + base plates
    for (cx, cy, h) in ((run + LD, y1 - W / 2, H1), (run + LD, y2 + W / 2, H1), (-LD, y2 - W / 2, 2 * H1), (-LD, y2 + W / 2, 2 * H1)):
        P.append(box(f'stebrc{cx}{cy}', 0.10, 0.10, h - 0.17, (cx, cy, (h - 0.17) / 2 + 0.012), 'galv', 0.004))
        P.append(box(f'plosca{cx}{cy}', 0.22, 0.22, 0.012, (cx, cy, 0.006), 'galv', 0.002))
        bolt_set(f'sid{cx}{cy}', cx, cy, 0.012, 0.08, P)
    # landing railings
    for yy in (y1 - W / 2 - 0.08, y2 + W / 2 + 0.08):
        P.append(cyl(f'pod_rocaj{yy}', 0.021, LD, (xl, yy, H1 + 1.0), 'galv', rot=(0, math.pi / 2, 0), seg=24, bevel=0))
        P.append(box(f'pod_st{yy}', 0.04, 0.04, 1.0, (run + LD - 0.02, yy, H1 + 0.5), 'galv', 0.002))
    P.append(cyl('pod_rocaj_x', 0.021, 2 * W + gap + 0.16, (run + LD + 0.0, (y1 + y2) / 2, H1 + 1.0), 'galv', rot=(math.pi / 2, 0, 0), seg=24, bevel=0))
    P.append(box('pod_st_mid', 0.04, 0.04, 1.0, (run + LD + 0.0, (y1 + y2) / 2, H1 + 0.5), 'galv', 0.002))
    P.append(cyl('vrh_rocaj', 0.021, LD, (-LD / 2, y2 + W / 2 + 0.08, 2 * H1 + 1.0), 'galv', rot=(0, math.pi / 2, 0), seg=24, bevel=0))
    P.append(box('vrh_st', 0.04, 0.04, 1.0, (-LD + 0.02, y2 + W / 2 + 0.08, 2 * H1 + 0.5), 'galv', 0.002))
    return join('pozarne_stopnice', P)


# ================================================================== NADSTRESEK
def build_canopy():
    P = []
    W, D, Z = 3.2, 1.7, 2.7
    P.append(box('stenska_letev', W + 0.1, 0.012, 0.16, (0, 0.006, Z), 'coat', 0.002))
    for k, x in enumerate((-W / 2 + 0.05, 0.0, W / 2 - 0.05)):
        # tapered cantilever: two boxes overlapped
        P.append(box(f'konzola{k}', 0.06, D, 0.08, (x, -D / 2, Z - 0.02), 'coat', 0.004))
        P.append(box(f'konzola_k{k}', 0.06, D * 0.55, 0.14, (x, -D * 0.275, Z - 0.05), 'coat', 0.004))
        P.append(box(f'stenska_plosca{k}', 0.16, 0.015, 0.26, (x, -0.0075, Z - 0.04), 'coat', 0.002))
        # tie rod to wall
        L, mid, _ = along((0, 0, Z + 0.9), (D - 0.08, 0, Z + 0.02))
        rod = cyl(f'natezna{k}', 0.009, L, (x, -mid[0], mid[2]), 'steel', rot=(-(math.pi / 2 - math.atan2(0.88, D - 0.08)), 0, 0), seg=16, bevel=0)
        P.append(rod)
        P.append(box(f'uho_stena{k}', 0.05, 0.03, 0.08, (x, -0.015, Z + 0.9), 'steel', 0.003))
        P.append(cyl(f'zatic{k}', 0.012, 0.07, (x, -0.035, Z + 0.9), 'steel', rot=(0, math.pi / 2, 0), seg=16))
    P.append(box('celni_profil', W + 0.06, 0.08, 0.12, (0, -D + 0.04, Z - 0.03), 'coat', 0.004))
    for i, x in enumerate((-W / 4, W / 4)):
        P.append(box(f'steklo{i}', W / 2 - 0.03, D - 0.06, 0.017, (x, -D / 2 + 0.01, Z + 0.06), 'glass', 0.001, 1))
        for (dx, dy) in ((-1, 1), (1, 1), (-1, -1), (1, -1)):
            P.append(cyl(f'tocka{i}{dx}{dy}', 0.022, 0.012, (x + dx * (W / 4 - 0.12), -D / 2 + dy * (D / 2 - 0.12), Z + 0.075), 'steel', seg=24))
            P.append(cyl(f'distancnik{i}{dx}{dy}', 0.012, 0.05, (x + dx * (W / 4 - 0.12), -D / 2 + dy * (D / 2 - 0.12), Z + 0.03), 'steel', seg=16))
    # drip gutter
    P.append(box('odkapnik', W + 0.06, 0.03, 0.03, (0, -D + 0.015, Z + 0.045), 'coat', 0.003))
    return join('nadstresek', P)


# ================================================================== VHODNA VRATA + NABIRALNIK
def build_entry():
    P = []
    GW, GH = 1.1, 1.55
    z0 = 0.06
    for x in (-GW / 2 - 0.07, GW / 2 + 0.07):
        P.append(box(f'steber{x}', 0.12, 0.12, GH + 0.18, (x, 0, (GH + 0.18) / 2), 'coat', 0.004))
        P.append(box(f'kapa{x}', 0.13, 0.13, 0.008, (x, 0, GH + 0.184), 'coat', 0.003))
    # leaf frame
    for x in (-GW / 2 + 0.025, GW / 2 - 0.025):
        P.append(box(f'okvir_v{x}', 0.05, 0.05, GH, (x, 0, z0 + GH / 2), 'coat', 0.003))
    for z in (z0 + 0.025, z0 + GH - 0.025):
        P.append(box(f'okvir_h{z}', GW, 0.05, 0.05, (0, 0, z), 'coat', 0.003))
    P.append(box('okvir_sredina', GW, 0.04, 0.04, (0, 0, z0 + GH * 0.36), 'coat', 0.003))
    x = -GW / 2 + 0.05 + 0.04
    k = 0
    while x < GW / 2 - 0.06:
        P.append(box(f'palica{k}', 0.02, 0.04, GH - 0.1, (x, 0, z0 + GH / 2), 'coat', 0.002)); x += 0.06; k += 1
    # hinges
    for z in (z0 + 0.2, z0 + GH - 0.2):
        P.append(cyl(f'tecaj{z}', 0.016, 0.12, (-GW / 2 - 0.012, 0.03, z), 'black', seg=20))
    # lock box + inox lever handle
    P.append(box('kljucavnica', 0.09, 0.07, 0.24, (GW / 2 - 0.08, 0, z0 + 0.98), 'black', 0.006, 2))
    for side in (-1, 1):
        P.append(cyl(f'kljuka_os{side}', 0.009, 0.05, (GW / 2 - 0.08, side * 0.06, z0 + 1.02), 'steel', rot=(math.pi / 2, 0, 0), seg=16))
        P.append(cyl(f'kljuka{side}', 0.011, 0.14, (GW / 2 - 0.14, side * 0.085, z0 + 1.02), 'steel', rot=(0, math.pi / 2, 0), seg=20))
        P.append(cyl(f'rozeta{side}', 0.028, 0.008, (GW / 2 - 0.08, side * 0.039, z0 + 1.02), 'steel', rot=(math.pi / 2, 0, 0), seg=28))
    # mailbox on the right post: corten body, inox flap
    mx = GW / 2 + 0.07 + 0.06 + 0.2
    P.append(box('nabiralnik', 0.40, 0.14, 0.38, (mx, -0.02, 1.15), 'corten', 0.004, 2))
    P.append(box('nab_rega', 0.30, 0.004, 0.03, (mx, -0.092, 1.25), 'black', 0.001))
    P.append(box('nab_loputa', 0.32, 0.006, 0.045, (mx, -0.096, 1.275), 'steel', 0.002))
    P.append(box('nab_stevilka', 0.10, 0.003, 0.06, (mx + 0.1, -0.092, 1.08), 'steel', 0.001))
    P.append(box('nab_nosilec', 0.08, 0.06, 0.06, (mx - 0.22, -0.02, 1.15), 'coat', 0.003))
    # corten plinth planter
    P.append(box('korito', 0.9, 0.35, 0.42, (-GW / 2 - 0.07 - 0.06 - 0.47, 0.05, 0.21), 'corten', 0.004, 2))
    return join('vhodna_vrata', P)


# ================================================================== SHARED: pressed grating panel
def grating_panel(P, name, cx, cy, z, lx, ly, mat='black', t=0.03, pitch=0.034):
    """bearing bars along X every `pitch`, cross bars every 0.1 m, flat frame"""
    for sgn in (-1, 1):
        P.append(box(f'{name}_fa{sgn}', lx, 0.005, t, (cx, cy + sgn * (ly / 2 - 0.0025), z), mat, 0.001))
        P.append(box(f'{name}_fb{sgn}', 0.005, ly, t, (cx + sgn * (lx / 2 - 0.0025), cy, z), mat, 0.001))
    y = cy - ly / 2 + pitch / 2; k = 0
    while y < cy + ly / 2 - pitch / 2 + 1e-6:
        P.append(box(f'{name}_b{k}', lx - 0.01, 0.003, t, (cx, y, z), mat, 0)); y += pitch; k += 1
    x = cx - lx / 2 + 0.05
    while x < cx + lx / 2 - 0.03:
        P.append(box(f'{name}_c{x:.3f}', 0.004, ly - 0.01, 0.008, (x, cy, z + t / 2 - 0.004), mat, 0)); x += 0.1


# ================================================================== DRSNA VRATA – ŽALUZIJSKA (ref. 1)
def build_louver_gate():
    P = []
    LW, LH = 4.4, 1.6                      # leaf (opening part)
    T = 1.9                                # cantilever tail
    beam_z, beam_h = 0.20, 0.10
    zb = beam_z + beam_h / 2
    zt = zb + LH
    F = 0.06
    # bottom carrier beam (whole length) + frame
    P.append(box('nosilec', LW + T, 0.10, beam_h, (T / 2, 0, beam_z), 'coat', 0.004))
    x0, x1 = -LW / 2, LW / 2
    P.append(box('okvir_zg', LW, F, F, (0, 0, zt - F / 2), 'coat', 0.004))
    P.append(box('okvir_sp', LW, F, 0.05, (0, 0, zb + 0.025), 'coat', 0.004))
    for x in (x0 + F / 2, x1 - F / 2):
        P.append(box(f'okvir_v{x:.2f}', F, F, LH, (x, 0, zb + LH / 2), 'coat', 0.004))
    # two intermediate posts -> 3 louvre fields
    fields = []
    inner0, inner1 = x0 + F, x1 - F
    w = (inner1 - inner0 - 2 * 0.06) / 3
    for k in range(2):
        xm = inner0 + (k + 1) * w + k * 0.06 + 0.03
        P.append(box(f'vmes{k}', 0.06, 0.05, LH - 0.11, (xm, 0, zb + 0.05 + (LH - 0.11) / 2), 'coat', 0.003))
    for k in range(3):
        a = inner0 + k * (w + 0.06)
        fields.append((a, a + w))
    # louvres: 75 mm blades, 1.5 mm, tilted 35°, pitch 58 mm
    zlo, zhi = zb + 0.08, zt - F - 0.03
    for k, (a, b) in enumerate(fields):
        z = zlo; j = 0
        while z <= zhi:
            P.append(box(f'lam{k}_{j}', b - a, 0.075, 0.004, ((a + b) / 2, 0, z), 'coat', 0.0012, 1, rot=(math.radians(-35), 0, 0)))
            z += 0.058; j += 1
        # vertical lamella holders inside each field
        for xs in (a + 0.008, b - 0.008):
            P.append(box(f'drzalo{k}{xs:.2f}', 0.016, 0.03, zhi - zlo + 0.06, (xs, 0, (zlo + zhi) / 2), 'coat', 0.002))
    # tail: diagonal + end post of tail
    tx = x1 + T
    P.append(box('rep_navp', F, F, 0.42, (x1 + 0.03, 0, zb + 0.21), 'coat', 0.003))
    L, mid, rot = along((x1, 0, zt - 0.04), (tx - 0.05, 0, zb + 0.03))
    P.append(box('rep_diag', L, F, F, mid, 'coat', 0.004, 2, rot))
    P.append(box('rep_kapa', 0.006, 0.104, beam_h + 0.004, (tx + 0.003, 0, beam_z), 'black', 0.001))
    # catch post (left) with rubber stops, guide post (right) with signal lamp
    P.append(box('lovilni', 0.12, 0.12, zt + 0.15, (x0 - 0.16, 0, (zt + 0.15) / 2), 'coat', 0.005))
    P.append(box('lovilni_kapa', 0.124, 0.124, 0.012, (x0 - 0.16, 0, zt + 0.156), 'black', 0.003))
    for z in (0.6, 1.3):
        P.append(cyl(f'odbojnik{z}', 0.016, 0.03, (x0 - 0.085, 0, z), 'black', rot=(0, math.pi / 2, 0), seg=16))
    P.append(box('sprejemnik', 0.03, 0.05, 0.12, (x0 + 0.015, 0.035, zt - 0.25), 'black', 0.004))
    gx = x1 + 0.22
    P.append(box('vodilni', 0.12, 0.12, zt + 0.05, (gx, -0.14, (zt + 0.05) / 2), 'coat', 0.005))
    P.append(box('vodilni_kapa', 0.124, 0.124, 0.012, (gx, -0.14, zt + 0.056), 'black', 0.003))
    P.append(box('vodilo_nosilec', 0.10, 0.17, 0.012, (gx, -0.06, zt + 0.02), 'black', 0.002))
    for y in (-0.04, 0.04):
        P.append(cyl(f'vod_kolo{y}', 0.024, 0.04, (gx, y, zt - 0.01), 'black', seg=24))
    P.append(box('lucka_podnozje', 0.09, 0.07, 0.03, (gx, -0.14, zt + 0.077), 'black', 0.004))
    P.append(cyl('lucka', 0.04, 0.07, (gx, -0.14, zt + 0.127), 'signal', seg=32, bevel=0.004))
    P.append(cyl('antena', 0.003, 0.18, (gx + 0.035, -0.14, zt + 0.18), 'black', seg=8, bevel=0))
    # carriages + end roller
    for c, xc in enumerate((x1 + 0.35, tx - 0.45)):
        P.append(box(f'voz{c}', 0.24, 0.16, 0.06, (xc, 0, 0.06), 'black', 0.003))
        P.append(box(f'voz_pl{c}', 0.28, 0.24, 0.012, (xc, 0, 0.006), 'zinc', 0.002))
        for dx in (-0.075, 0.075):
            P.append(cyl(f'kolo{c}{dx}', 0.034, 0.10, (xc + dx, 0, 0.115), 'steel', rot=(math.pi / 2, 0, 0), seg=28))
    P.append(cyl('koncno_kolo', 0.03, 0.05, (x0 + 0.06, 0, beam_z - 0.075), 'black', rot=(math.pi / 2, 0, 0), seg=24))
    P.append(box('pogon', 0.28, 0.18, 0.32, (x1 + 0.75, -0.24, 0.16), 'black', 0.012, 3))
    return join('drsna_vrata_zaluzija', P)


# ================================================================== OGRAJNI PANEL (ref. 2)
def build_panel_fence():
    P = []
    PW, H = 0.10, 1.30
    GAP = 2.10
    xs = (-GAP / 2 - PW / 2, GAP / 2 + PW / 2)
    for i, x in enumerate(xs):
        P.append(box(f'steber{i}', PW, PW, H, (x, 0, H / 2), 'coat', 0.004))
        P.append(box(f'kapa{i}', PW + 0.008, PW + 0.008, 0.022, (x, 0, H + 0.011), 'black', 0.004, 2))
    n, sh, gp = 8, 0.112, 0.018              # 8 slats 112 mm, 18 mm gaps
    z0 = 0.16
    for k in range(n):
        P.append(box(f'deska{k}', GAP - 0.03, 0.02, sh, (0, 0, z0 + sh / 2 + k * (sh + gp)), 'coat', 0.003, 2))
    top = z0 + n * sh + (n - 1) * gp
    # hidden vertical connectors at the panel ends + brackets to the posts
    for sgn in (-1, 1):
        x = sgn * (GAP / 2 - 0.05)
        P.append(box(f'vez{sgn}', 0.03, 0.012, top - z0, (x, 0.016, (top + z0) / 2), 'coat', 0.002))
        for z in (z0 + 0.12, top - 0.12):
            P.append(box(f'nosilec{sgn}{z:.2f}', 0.06, 0.03, 0.05, (sgn * (GAP / 2 - 0.012), 0, z), 'black', 0.003))
    return join('ograja_panel', P)


# ================================================================== NADSTREŠEK ZA AVTO (ref. 3)
def build_carport():
    P = []
    W, D, H = 3.2, 5.4, 2.45                # width (x), depth (y), clear height
    PW = 0.10
    px, py = W / 2 - 0.25, D / 2 - 0.55
    for i, (x, y) in enumerate([(-px, -py), (px, -py), (-px, py), (px, py)]):
        P.append(box(f'steber{i}', PW, PW, H, (x, y, H / 2), 'black', 0.004))
        P.append(box(f'plosca{i}', 0.2, 0.2, 0.012, (x, y, 0.006), 'black', 0.002))
    # main beams along depth on top of posts
    for x in (-px, px):
        P.append(box(f'glavni{x:.2f}', 0.08, D - 0.2, 0.16, (x, 0, H + 0.08), 'black', 0.004))
    # perimeter fascia
    FH = 0.22
    for y in (-D / 2, D / 2):
        P.append(box(f'cel{y}', W, 0.05, FH, (0, y, H + FH / 2), 'black', 0.004))
    for x in (-W / 2, W / 2):
        P.append(box(f'bok{x}', 0.05, D, FH, (x, 0, H + FH / 2), 'black', 0.004))
    # ceiling battens (the slatted soffit) running front-to-back
    x = -W / 2 + 0.11; k = 0
    while x < W / 2 - 0.09:
        P.append(box(f'letev{k}', 0.05, D - 0.06, 0.04, (x, 0, H + 0.18), 'black', 0.002)); x += 0.11; k += 1
    # roof sheet + slight overhang lip
    P.append(box('streha', W + 0.04, D + 0.04, 0.03, (0, 0, H + FH + 0.015), 'black', 0.004))
    # gutter + downpipe at one corner
    P.append(box('zleb', 0.08, D * 0.35, 0.07, (W / 2 + 0.06, -D / 2 + D * 0.175, H + 0.14), 'black', 0.004))
    P.append(cyl('odtok_kol', 0.03, 0.22, (W / 2 + 0.06, -py + 0.0, H + 0.02), 'black', seg=20, bevel=0))
    P.append(cyl('odtok', 0.03, H - 0.12, (px + 0.12, -py, (H - 0.12) / 2 + 0.03), 'black', seg=20, bevel=0))
    L, mid, rot = along((px + 0.12, -py, H - 0.12), (W / 2 + 0.06, -py, H + 0.1))
    P.append(cyl('odtok_lok', 0.03, L, (mid[0], mid[1], mid[2]), 'black', rot=(0, rot[1] + math.pi / 2, 0), seg=20, bevel=0))
    for z in (0.6, 1.4, 2.1):
        P.append(box(f'objemka{z}', 0.06, 0.07, 0.02, (px + 0.09, -py, z), 'black', 0.002))
    return join('nadstresek_avto', P)


# ================================================================== STOPNICE S PLOŠČADJO (ref. 4)
def build_platform_stair():
    P = []
    PH = 2.0                                 # platform walking level
    PX, PY = 1.5, 1.5                        # platform size
    cx, cy = 0.0, 0.0
    LEG = 0.08
    # legs + base plates
    for i, (x, y) in enumerate([(-PX / 2 + 0.06, -PY / 2 + 0.06), (PX / 2 - 0.06, -PY / 2 + 0.06), (-PX / 2 + 0.06, PY / 2 - 0.06), (PX / 2 - 0.06, PY / 2 - 0.06)]):
        P.append(box(f'noga{i}', LEG, LEG, PH - 0.14, (x, y, (PH - 0.14) / 2), 'black', 0.003))
        P.append(box(f'plosca{i}', 0.18, 0.18, 0.012, (x, y, 0.006), 'black', 0.002))
    # platform frame (channel 140) + grating
    for y in (-PY / 2, PY / 2):
        P.append(box(f'okvir_y{y}', PX, 0.06, 0.14, (0, y + (0.03 if y < 0 else -0.03), PH - 0.07), 'black', 0.003))
    for x in (-PX / 2, PX / 2):
        P.append(box(f'okvir_x{x}', 0.06, PY, 0.14, (x + (0.03 if x < 0 else -0.03), 0, PH - 0.07), 'black', 0.003))
    grating_panel(P, 'pod', 0, 0, PH - 0.015, PX - 0.12, PY - 0.12, pitch=0.04)
    # guardrail on three sides (open on the stair side, -y edge left part)
    RH, MID = 1.1, 0.55
    posts = [(-PX / 2 + 0.03, PY / 2 - 0.03), (PX / 2 - 0.03, PY / 2 - 0.03), (PX / 2 - 0.03, -PY / 2 + 0.03),
             (-PX / 2 + 0.03, -PY / 2 + 0.03), (0.0, PY / 2 - 0.03), (PX / 2 - 0.03, 0.0)]
    for i, (x, y) in enumerate(posts):
        P.append(box(f'ogr_st{i}', 0.04, 0.04, RH, (x, y, PH + RH / 2), 'black', 0.002))
    for h in (RH, MID):
        P.append(box(f'ogr_zad{h}', PX - 0.02, 0.04, 0.04, (0, PY / 2 - 0.03, PH + h), 'black', 0.002))
        P.append(box(f'ogr_des{h}', 0.04, PY - 0.02, 0.04, (PX / 2 - 0.03, 0, PH + h), 'black', 0.002))
        P.append(box(f'ogr_lev{h}', 0.04, PY - 0.02, 0.04, (-PX / 2 + 0.03, 0, PH + h), 'black', 0.002))
    # stair: comes down along -y in front of the platform, 11 risers
    N = 11
    R = PH / N
    G = 0.25
    run = (N - 1) * G
    SW = 0.80                                # clear width
    sx = -PX / 2 + 0.06 + SW / 2 + 0.03      # stair centreline x (left part of platform edge)
    y_top = -PY / 2
    y_bot = y_top - run - G
    ang = math.atan2(PH, run + G)
    for side in (-1, 1):
        xs = sx + side * (SW / 2 + 0.008)
        L = math.hypot(run + G, PH) + 0.12
        st = box(f'kosnik{side}', 0.016, L, 0.20, (xs, (y_top + y_bot) / 2, PH / 2 - 0.08), 'black', 0.002)
        st.rotation_euler = (ang, 0, 0)
        P.append(st)
    for i in range(N - 1):
        z = (i + 1) * R
        y = y_bot + G / 2 + i * G + G / 2
        grating_panel(P, f'n{i}', sx, y, z - 0.015, SW, 0.22, pitch=0.034) if False else None
        # tread: grating oriented with bearing bars across the width
        tP = []
        grating_panel(tP, f'n{i}', 0, 0, 0, 0.22, SW, pitch=0.034)
        for o in tP:
            o.location = (sx + o.location.y, y + o.location.x, z - 0.015 + o.location.z)
            o.rotation_euler = (0, 0, math.radians(90))
        P.extend(tP)
        for side in (-1, 1):
            P.append(box(f'kotnik{i}{side}', 0.012, 0.22, 0.04, (sx + side * (SW / 2 - 0.006), y, z - 0.05), 'black', 0.0015))
    # handrails both sides: posts at bottom, middle, top + sloped top & mid rail
    for side in (-1, 1):
        xh = sx + side * (SW / 2 + 0.04)
        pts = [y_bot + 0.15, (y_bot + y_top) / 2, y_top - 0.05]
        zat = lambda yy: clamp_z(yy)
        for j, yy in enumerate(pts):
            zz = max(0.0, (yy - y_bot - G / 2) / (run + G) * PH)
            P.append(box(f'rp{side}{j}', 0.04, 0.04, 1.0, (xh, yy, zz + 0.5), 'black', 0.002))
        for h in (1.0, 0.5):
            p0 = (pts[0], max(0.0, (pts[0] - y_bot - G / 2) / (run + G) * PH) + h)
            p1 = (y_top - 0.03, PH + h * (1.1 if h == 1.0 else 1.0))
            L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
            r = box(f'rr{side}{h}', 0.04, L, 0.04, (xh, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2), 'black', 0.002)
            r.rotation_euler = (math.atan2(p1[1] - p0[1], p1[0] - p0[0]), 0, 0)
            P.append(r)
    return join('ploscad_stopnice', P)


def clamp_z(v):
    return v

# ================================================================== studio HDR (rendered, not downloaded)
def render_studio_hdr(path):
    sc = bpy.data.scenes.new('studio')
    bpy.context.window_manager  # noqa
    w = bpy.data.worlds.new('studio_world'); w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.010, 0.011, 0.013, 1)
    sc.world = w
    def panel(name, size, loc, rot, strength, color=(1, 1, 1, 1)):
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
        for v in bm.verts: v.co.x *= size[0]; v.co.y *= size[1]
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
        ob.location = loc; ob.rotation_euler = rot
        m = bpy.data.materials.new(name + '_m'); m.use_nodes = True
        nt = m.node_tree; nt.nodes.clear()
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = strength
        e.inputs['Color'].default_value = color
        o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
        me.materials.append(m)
        return ob
    panel('key_softbox', (3.0, 1.6), (0.6, -0.8, 3.4), (math.radians(-15), 0, 0), 9.0)
    panel('strip_L', (0.5, 3.2), (-3.0, 0.5, 1.6), (0, math.radians(90), 0), 7.0, (0.86, 0.92, 1.0, 1))
    panel('strip_R', (0.4, 2.6), (3.2, -1.2, 1.5), (0, math.radians(-90), math.radians(20)), 5.0)
    panel('warm_back', (2.2, 0.9), (-1.0, 3.2, 1.0), (math.radians(90), 0, 0), 2.5, (1.0, 0.78, 0.55, 1))
    floor = panel('floor', (30, 30), (0, 0, 0), (0, 0, 0), 0.03, (0.6, 0.6, 0.62, 1))
    cam_d = bpy.data.cameras.new('pano'); cam_d.type = 'PANO'
    try:
        cam_d.panorama_type = 'EQUIRECTANGULAR'
    except Exception:
        cam_d.cycles.panorama_type = 'EQUIRECTANGULAR'
    cam = bpy.data.objects.new('pano', cam_d); sc.collection.objects.link(cam)
    cam.location = (0, 0, 1.2); cam.rotation_euler = (math.radians(90), 0, 0)
    sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = 1024, 512
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'HDR'
    sc.render.filepath = path
    bpy.context.window.scene = sc if bpy.context.window else None
    with bpy.context.temp_override(scene=sc):
        bpy.ops.render.render(write_still=True, scene=sc.name)
    return path


# ================================================================== build + export
models = {'ograja': build_fence(), 'stopnice': build_stairs(), 'drsna_vrata': build_gate(),
          'pozarne_stopnice': build_fire_escape(), 'nadstresek': build_canopy(), 'vhodna_vrata': build_entry(),
          'drsna_vrata_zaluzija': build_louver_gate(), 'ograja_panel': build_panel_fence(), 'nadstresek_avto': build_carport(), 'ploscad_stopnice': build_platform_stair()}
for name, ob in models.items():
    # pivot at the bottom-centre of the bounding box
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    cx = (min(v.x for v in bb) + max(v.x for v in bb)) / 2
    cy = (min(v.y for v in bb) + max(v.y for v in bb)) / 2
    me = ob.data
    me.transform(Matrix.Translation((-cx, -cy, 0)))
    ob.location = (0, 0, 0)
    ob.hide_render = True

for name, ob in models.items():
    for o in bpy.data.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, f'{name}.glb'), use_selection=True,
                              export_format='GLB', export_image_format='JPEG',
                              export_yup=True, export_apply=True)
    v = len(ob.data.vertices)
    print(f'EXPORT {name}: {v} verts, dims {tuple(round(d, 2) for d in ob.dimensions)}')

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'bts_hero.blend'))
print('SAVED blend')
