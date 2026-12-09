"""Procedural, seamlessly tiling PBR textures for the BTS hero models.
Generated with numpy and written through Blender's image API."""
import numpy as np
import bpy, os

RNG = np.random.default_rng(7)


def blur(a, sx, sy):
    """Anisotropic gaussian blur with wraparound (FFT) -> tiles seamlessly."""
    h, w = a.shape
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.fftfreq(w)[None, :]
    k = np.exp(-2 * (np.pi ** 2) * ((fx * sx) ** 2 + (fy * sy) ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * k))


def norm01(a):
    a = a - a.min()
    return a / (a.max() + 1e-9)


def noise(n, sx, sy=None):
    return norm01(blur(RNG.standard_normal((n, n)), sx, sx if sy is None else sy))


def normal_from_height(h, strength):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5 * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5 * strength
    n = np.stack([-dx, -dy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return n * 0.5 + 0.5


def save(name, rgb, path, colorspace):
    h, w = rgb.shape[:2]
    if rgb.ndim == 2:
        rgb = np.repeat(rgb[..., None], 3, -1)
    rgba = np.concatenate([np.clip(rgb, 0, 1), np.ones((h, w, 1))], -1)
    img = bpy.data.images.new(name, w, h, alpha=False, float_buffer=False)
    img.pixels.foreach_set(rgba.astype(np.float32).ravel())
    img.filepath_raw = path
    img.file_format = 'JPEG'
    bpy.context.scene.render.image_settings.quality = 92
    img.save()
    img.colorspace_settings.name = colorspace
    return img


def packed(rough, metal):
    r = np.ones_like(rough)
    return np.stack([r, np.clip(rough, 0, 1), np.full_like(rough, metal)], -1)


def srgb(hexstr):
    return np.array([int(hexstr[i:i + 2], 16) / 255 for i in (1, 3, 5)])


def build_all(outdir, n=512, n_oak=1024):
    os.makedirs(outdir, exist_ok=True)
    tex = {}

    # --- brushed stainless (streaks run along U) ---
    streak = 0.6 * noise(n, 90, 0.5) + 0.4 * noise(n, 30, 1.2)
    scratches = (noise(n, 220, 0.35) > 0.82).astype(float) * 0.35
    rough = 0.20 + 0.14 * streak + 0.06 * noise(n, 40) + scratches * 0.2
    tex['steel_rough'] = save('steel_rough', packed(rough, 1.0), f'{outdir}/steel_rough.jpg', 'Non-Color')
    tex['steel_nrm'] = save('steel_nrm', normal_from_height(streak + scratches * 0.3, 6.0),
                            f'{outdir}/steel_nrm.jpg', 'Non-Color')

    # --- powder coat orange peel (RAL 7016 + RAL 9005 share it) ---
    peel = 0.65 * noise(n, 3.2) + 0.35 * noise(n, 9)
    tex['coat_nrm'] = save('coat_nrm', normal_from_height(peel, 3.2),
                           f'{outdir}/coat_nrm.jpg', 'Non-Color')
    tex['coat_rough'] = save('coat_rough', packed(0.50 + 0.10 * noise(n, 26) - 0.05 * peel, 0.0),
                             f'{outdir}/coat_rough.jpg', 'Non-Color')

    # --- oiled oak, grain along U ---
    n_small = n
    n = n_oak
    yy, xx = np.mgrid[0:n, 0:n] / n
    warp = (noise(n, 70, 25) - 0.5) * 0.10 + (noise(n, 16, 6) - 0.5) * 0.02
    rings = 0.5 + 0.5 * np.sin((yy + warp) * 2 * np.pi * 21)
    rings = rings ** 3
    pores = noise(n, 26, 0.45)
    flecks = (noise(n, 7, 2.2) > 0.80).astype(float)
    h = 0.55 * rings + 0.35 * pores + 0.15 * flecks
    light, dark = srgb('#c4925a'), srgb('#7c5128')
    tone = 0.85 * h + 0.15 * noise(n, 120)
    col = light[None, None] * (1 - tone[..., None] * 0.62) + dark[None, None] * (tone[..., None] * 0.62)
    col *= (0.93 + 0.07 * noise(n, 60))[..., None]
    tex['oak_col'] = save('oak_col', col, f'{outdir}/oak_col.jpg', 'sRGB')
    tex['oak_rough'] = save('oak_rough', packed(0.48 + 0.18 * pores, 0.0), f'{outdir}/oak_rough.jpg', 'Non-Color')
    tex['oak_nrm'] = save('oak_nrm', normal_from_height(0.6 * pores + 0.4 * rings, 3.0),
                          f'{outdir}/oak_nrm.jpg', 'Non-Color')

    n = n_small
    # --- concrete (gate foundation strip) ---
    c = 0.55 * noise(n, 2) + 0.3 * noise(n, 12) + 0.15 * noise(n, 60)
    pits = (noise(n, 1.5) < 0.06).astype(float)
    ccol = (0.30 + 0.10 * c - 0.12 * pits)[..., None] * np.array([1.0, 0.985, 0.95])[None, None]
    tex['conc_col'] = save('conc_col', ccol, f'{outdir}/conc_col.jpg', 'sRGB')
    tex['conc_nrm'] = save('conc_nrm', normal_from_height(c - pits, 4.0), f'{outdir}/conc_nrm.jpg', 'Non-Color')
    # --- hot-dip galvanised zinc: spangle blotches + dull patches ---
    sp = 0.5 * noise(n, 5) + 0.5 * noise(n, 14)
    sp = np.floor(sp * 7) / 7                     # faceted spangle look
    dull = noise(n, 60)
    tex['galv_rough'] = save('galv_rough', packed(0.30 + 0.25 * sp + 0.15 * dull, 1.0),
                             f'{outdir}/galv_rough.jpg', 'Non-Color')
    tex['galv_col'] = save('galv_col', (0.58 + 0.10 * sp - 0.06 * dull)[..., None] * np.array([1.0, 1.01, 1.03])[None, None],
                           f'{outdir}/galv_col.jpg', 'sRGB')
    tex['galv_nrm'] = save('galv_nrm', normal_from_height(sp, 1.5), f'{outdir}/galv_nrm.jpg', 'Non-Color')

    # --- weathered corten (planters / accent plates) ---
    r1 = noise(n, 3); r2 = noise(n, 18); r3 = noise(n, 70)
    base = srgb('#3f2316'); lite = srgb('#5c3220'); dark = srgb('#26140b')
    t = 0.55 * r2 + 0.45 * r3
    col = base[None, None] * (1 - t[..., None]) + lite[None, None] * t[..., None]
    col = col * (1 - 0.45 * (r1[..., None] > 0.72)) + dark[None, None] * 0.45 * (r1[..., None] > 0.72)
    tex['corten_col'] = save('corten_col', col, f'{outdir}/corten_col.jpg', 'sRGB')
    tex['corten_rough'] = save('corten_rough', packed(0.75 + 0.2 * r1, 0.0), f'{outdir}/corten_rough.jpg', 'Non-Color')
    tex['corten_nrm'] = save('corten_nrm', normal_from_height(0.7 * r1 + 0.3 * r2, 3.0), f'{outdir}/corten_nrm.jpg', 'Non-Color')
    return tex
