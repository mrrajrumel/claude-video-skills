"""Photo-real shots, drawn with Blender's Cycles (pip install bpy). make.py runs this file; you can also run it by hand:

  python hero.py job.json out_folder [first last]

launch   the car drives out of a giant phone, the day's offers float beside it
nearby   the driver stands on a map, the road circles him, pins land on the shops
total    the money saved as big glossy numbers, with the things he bought and falling coins
"""
import json, math, random, subprocess, sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent.parent
job = json.loads(Path(sys.argv[1]).read_text())
OUT = Path(sys.argv[2]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
FPS, SEC, NAME = job["fps"], job["seconds"], job["name"]
FRAMES = round(FPS * SEC)
B, APP = job["brand"], job["app"]
W, H = job["size"]
TALL = H / W
random.seed(7)


# ---------- helpers ----------
def lin(h, a=1):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c], a)


def mix(a, b, k):
    a, b = a.lstrip("#"), b.lstrip("#")
    return "#" + "".join(f"{round(int(a[i:i + 2], 16) * (1 - k) + int(b[i:i + 2], 16) * k):02x}" for i in (0, 2, 4))


clamp = lambda v: max(0, min(1, v))
smooth = lambda t: (lambda x: x * x * (3 - 2 * x))(clamp(t))
expo = lambda t: 1 if t >= 1 else 0 if t <= 0 else 1 - 2 ** (-10 * t)
spring = lambda t: 0 if t <= 0 else 1 - math.exp(-6.5 * t) * (math.cos(11 * t) + .5 * math.sin(11 * t))


def fonts():
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont
    r = {}
    for w in (650, 800):
        p = OUT / f"font{w}.ttf"
        if not p.exists():
            f = TTFont(HERE / "assets" / "PlusJakartaSans.woff2")
            f.flavor = None
            f = instantiateVariableFont(f, {"wght": w}, overlap=OverlapMode.REMOVE)
            t = p.with_suffix(f".{random.random()}")
            f.save(t)
            t.replace(p)
        r[w] = str(p)
    return r


FONT = fonts()


def mat(name, color, rough=.4, metal=0, coat=0, glow=0, img=None, alpha=False, trans=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, p = m.node_tree.nodes, m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = lin(color)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = .04
    p.inputs["Transmission Weight"].default_value = trans
    if glow:
        p.inputs["Emission Color"].default_value = lin(color)
        p.inputs["Emission Strength"].default_value = glow
    if img:
        t = n.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(str(img), check_existing=True)
        t.extension = "EXTEND"
        m.node_tree.links.new(t.outputs["Color"], p.inputs["Base Color"])
        if glow:
            m.node_tree.links.new(t.outputs["Color"], p.inputs["Emission Color"])
        if alpha:
            m.node_tree.links.new(t.outputs["Alpha"], p.inputs["Alpha"])
    return m


def add(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def mesh(name, verts, faces, m=None, uv=None, flat=False):
    d = bpy.data.meshes.new(name)
    d.from_pydata(verts, [], faces)
    if uv:
        l = d.uv_layers.new()
        for p in d.polygons:
            for i in p.loop_indices:
                l.data[i].uv = uv[d.loops[i].vertex_index]
    if m:
        d.materials.append(m)
    if not flat:
        for p in d.polygons:
            p.use_smooth = True
    return add(bpy.data.objects.new(name, d))


def rounded(w, h, r, n=10):
    pts = []
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270)):
        pts += [(cx + r * math.cos(math.radians(a + 90 * i / n)), cy + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return pts


def slab(name, w, h, r, depth, m, bevel=.02):
    """A rounded plate standing up, its front towards -Y."""
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth, c.bevel_resolution = "2D", "BOTH", depth / 2 - bevel, bevel, 4
    pts = rounded(w - 2 * bevel, h - 2 * bevel, r)
    s = c.splines.new("POLY")
    s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts):
        p.co = (*q, 0, 1)
    s.use_cyclic_u = True
    c.materials.append(m)
    o = add(bpy.data.objects.new(name, c))
    o.data.transform(Matrix.Rotation(math.pi / 2, 4, "X"))
    return o


def face(name, w, h, r, m, y=0, parent=None):
    pts = rounded(w, h, r)
    o = mesh(name, [(x, y, z) for x, z in pts], [list(range(len(pts)))], m, [(x / w + .5, z / h + .5) for x, z in pts], True)
    o.parent = parent
    return o


def lathe(name, prof, m, n=64):
    v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(prof) - 1) for i in range(n)]
    o = mesh(name, v, f, m)
    o.data.set_sharp_from_angle(angle=math.radians(35))
    return o


def text(s, size, depth, m, bevel=.02):
    c = bpy.data.curves.new("text", "FONT")
    c.body, c.size, c.extrude, c.bevel_depth, c.bevel_resolution = s, size, depth, bevel, 5
    c.font = bpy.data.fonts.load(FONT[800], check_existing=True)
    c.align_x, c.resolution_u = "CENTER", 12
    c.materials.append(m)
    o = add(bpy.data.objects.new("text", c))
    o.rotation_euler.x = math.pi / 2
    return o


def empty(name):
    return add(bpy.data.objects.new(name, None))


def light(loc, to, size, power, color="#ffffff"):
    d = bpy.data.lights.new("area", "AREA")
    d.shape, d.size, d.size_y, d.energy, d.color = "RECTANGLE", *size, power, lin(color)[:3]
    o = add(bpy.data.objects.new("area", d))
    o.location = loc
    o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def ribbon(name, path, width, m, thick=.05, lift=0, edge=None):
    """A road: path is a list of points on the ground line."""
    v, f, uv, run = [], [], [], 0
    for i, p in enumerate(path):
        p = Vector(p)
        d = (Vector(path[min(i + 1, len(path) - 1)]) - Vector(path[max(i - 1, 0)])).normalized()
        s = d.cross(Vector((0, 0, 1))).normalized() if abs(d.z) < .98 else Vector((1, 0, 0))
        up = s.cross(d).normalized()
        if i:
            run += (p - Vector(path[i - 1])).length
        for side, h in ((-1, 0), (1, 0), (1, -thick), (-1, -thick)):
            v.append(tuple(p + s * side * width / 2 + up * (h + lift)))
            uv.append(((side + 1) / 2, run / width))
        if i:
            a, b = (i - 1) * 4, i * 4
            f += [(a + j, a + (j + 1) % 4, b + (j + 1) % 4, b + j) for j in range(4)]
    return mesh(name, v, f, m, uv, True)


def pic(name, size, draw):
    p = OUT / f"{name}.png"
    im = Image.new("RGBA", size, (0, 0, 0, 0))
    draw(im, ImageDraw.Draw(im))
    t = OUT / f"{name}{random.random()}.png"
    im.save(t)
    t.replace(p)
    return p


def fnt(s, w=800):
    return ImageFont.truetype(FONT[w], s)


def icon(d, kind, x, y, s, c, bg):
    """Small line pictures: fuel, cup, basket."""
    u = s / 24
    R = lambda a, b, e, g, r=2, **k: d.rounded_rectangle((x + a * u, y + b * u, x + e * u, y + g * u), r * u, **k)
    if kind == "fuel":
        R(4, 3, 14, 21, 2, fill=c), R(6, 5.5, 12, 10.5, 1, fill=bg)
        d.line([(x + 14 * u, y + 12 * u), (x + 17 * u, y + 12 * u), (x + 17 * u, y + 18 * u), (x + 20 * u, y + 18 * u), (x + 20 * u, y + 9 * u), (x + 17 * u, y + 5.5 * u)], c, round(1.8 * u), "curve")
    elif kind == "cup":
        d.polygon([(x + a * u, y + b * u) for a, b in ((5.5, 8), (18.5, 8), (16.8, 22), (7.2, 22))], c)
        R(4.5, 4, 19.5, 7, 1.2, fill=c), d.rectangle((x + 6.4 * u, y + 11.5 * u, x + 17.6 * u, y + 17 * u), bg)
    else:
        d.arc((x + 6.5 * u, y + 2 * u, x + 17.5 * u, y + 15 * u), 180, 360, c, round(2 * u))
        d.polygon([(x + a * u, y + b * u) for a, b in ((2.5, 9), (21.5, 9), (19, 21.5), (5, 21.5))], c)
        [d.line([(x + a * u, y + 12 * u), (x + a * u, y + 18.5 * u)], bg, round(1.6 * u)) for a in (8.5, 12, 15.5)]


KIND = {"fuel": "fuel", "id": "cup", "shop": "basket"}


def money(v):
    return f"{round(v * 100)}p" if v < 1 and APP["currency"] == "£" else f"{APP['currency']}{v:.2f}"


def card(k, w=1.9, dark=False):
    s, bg, fg = APP["savings"][k], ("#1b0c36" if dark else "#ffffff"), ("#ffffff" if dark else "#1a1030")

    def draw(im, d):
        d.rectangle((0, 0, 900, 340), bg)
        d.rounded_rectangle((44, 60, 264, 280), 62, B["main"])
        icon(d, KIND[k], 90, 106, 128, "#ffffff", B["main"])
        d.text((312, 56), s["shop"], mix(fg, bg, .25), fnt(68, 650))
        d.text((308, 134), money(s["off"]) + " off", fg, fnt(116))
    h = w * 340 / 900
    root = empty("card")
    a = slab("cardbody", w, h, h * .26, .07, mat("cardside", bg, .25, coat=.6), .015)
    a.parent = root
    face("cardface", w - .03, h - .03, h * .25, mat("cardface" + k, "#ffffff", .3, coat=.5, glow=.25 if not dark else .5, img=pic("card" + k, (900, 340), draw)), -.0365, root)
    return root


def map_pic(name, size, dark=True):
    a, b, c = (mix(B["deep"], "#000000", .35), mix(B["main"], "#ffffff", .22), mix(B["deep"], B["main"], .5)) if dark else (B["tint"], "#ffffff", mix(B["tint"], B["main"], .14))

    def draw(im, d):
        w, h = size
        d.rectangle((0, 0, w, h), a)
        rnd = random.Random(4)
        big = Image.new("RGBA", (w * 2, h * 2), a)
        g = ImageDraw.Draw(big)
        for _ in range(60):
            x, y = rnd.randrange(w * 2), rnd.randrange(h * 2)
            g.rounded_rectangle((x, y, x + rnd.randrange(80, 300), y + rnd.randrange(80, 260)), 16, c)
        for i in range(-2, 16):
            t = 34 if i % 4 == 0 else 14
            g.line([(0, i * 190 + 60), (w * 2, i * 190 + 260)], b, t)
            g.line([(i * 210, 0), (i * 210 - 220, h * 2)], b, t)
        im.paste(big.rotate(-8, Image.BICUBIC).crop((w // 2, h // 2, w + w // 2, h + h // 2)))
    return pic(name, size, draw)


def road_mat():
    def draw(im, d):
        d.rectangle((0, 0, 512, 512), mix("#17131f", B["deep"], .35))
        d.rectangle((20, 0, 34, 512), "#ffffff"), d.rectangle((478, 0, 492, 512), "#ffffff")
        d.rounded_rectangle((248, 60, 264, 300), 6, B["accent"])
    m = mat("road", "#ffffff", .42, coat=.25, img=pic("road", (512, 512), draw))
    [setattr(n, "extension", "REPEAT") for n in m.node_tree.nodes if n.type == "TEX_IMAGE"]
    return m


def logo_plane(w, m_color=None, glow=0):
    im = Image.open(job["logo"]).convert("RGBA")
    im = im.crop(im.getbbox())
    if m_color:
        solid = Image.new("RGBA", im.size, m_color)
        solid.putalpha(im.getchannel("A"))
        im = solid
    p = OUT / f"logo{(m_color or 'x').strip('#')}.png"
    t = OUT / f"logo{random.random()}.png"
    im.save(t)
    t.replace(p)
    h = w * im.height / im.width
    return mesh("logo", [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [(0, 1, 2, 3)],
                mat("logo", "#ffffff", .3, coat=.4, glow=glow, img=p, alpha=True), [(0, 0), (1, 0), (1, 1), (0, 1)], True), h


def car(scale=1, sign=True):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(HERE / "assets" / "car.glb"))
    new = [o for o in bpy.data.objects if o not in before]
    root, wheels = empty("car"), []
    paint = mat("carpaint", mix(B["main"], B["deep"], .2), .28, .55, 1)
    trim = mat("cartrim", "#0c0a12", .3, .3, .6)
    for o in new:
        if o.parent is None:
            o.parent = root
        if o.name.startswith("Wheel") and o.name.split(".")[0] in ("WheelFrontL", "WheelFrontR", "WheelRearL", "WheelRearR"):
            wheels.append(o)
        if o.name.startswith("License"):
            o.hide_render = True
        if o.type == "MESH":
            for s in o.material_slots:
                n = s.material.name if s.material else ""
                if n.startswith("Paint"):
                    s.material = paint if n.startswith("Paint 1") else trim
                elif n.startswith("License"):
                    s.material = trim
    for w in wheels:
        w.rotation_mode = "XYZ"
    if sign:  # a lit roof sign with the logo on both sides
        s = slab("sign", 1.02, .34, .1, .26, mat("signbody", "#ffffff", .25, glow=.9), .04)
        s.parent, s.location = root, (0, .1, 1.31)
        for y, r in ((-.14, 0), (.34, math.pi)):
            l, _ = logo_plane(.62, B["main"])
            l.parent, l.location, l.rotation_euler.z = root, (0, y - .04 if y < 0 else y, 1.31), r
    root.scale = [scale] * 3
    return root, wheels


PLAY = []


def person(move, a, b, height, swing=False):
    """The main character, playing one of his filmed moves from second a to b. Then he slows to a stop, or swings back."""
    d = OUT / ("him-" + move)
    if not (d / "ok").exists():
        d.mkdir(exist_ok=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(HERE / "poses" / f"{move}.mp4"), str(d / "%03d.png")], check=True)
        (d / "ok").touch()
    n = len(list(d.glob("[0-9]*.png")))
    iw, ih = Image.open(d / "001.png").size
    w = height * iw / (ih / 2)
    height, low = height * 1.07, height * -.017
    w *= 1.07

    def frame(t):
        k, x, y = t * 30, a * 30, min(n - 1, b * 30)
        g = y - x
        if swing:
            k %= 2 * g
            k = x + (2 * g - k if k > g else k)
        else:
            k = x + (k if k < g - 8 else g - 8 + 8 * (1 - math.exp(-(k - g + 8) / 8)))
        k = max(0, min(n - 1, round(k)))
        q = d / f"cut{k:03d}.png"
        if not q.exists():
            im = Image.open(d / f"{k + 1:03d}.png").convert("RGB")
            c = im.crop((0, 0, iw, ih // 2))
            c.putalpha(im.crop((0, ih // 2, iw, ih)).convert("L"))
            c.save(q)
        return q
    m = mat("person" + move, "#ffffff", .75, img=frame(0), alpha=True, glow=.36)
    o = mesh("person", [(-w / 2, 0, low), (w / 2, 0, low), (w / 2, 0, low + height), (-w / 2, 0, low + height)], [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)], True)
    PLAY.append((next(q for q in m.node_tree.nodes if q.type == "TEX_IMAGE"), frame))
    return o


def turn_to(o, eye):
    o.rotation_euler = (0, 0, math.atan2(eye[0] - o.location.x, o.location.y - eye[1]))


def pin(kind, s=1):
    root = empty("pin")
    prof = [(0.001, 0)] + [(.5 * math.sin(a) if a < math.pi * .62 else 0, 0) for a in []]
    for i in range(41):
        a = -math.pi / 2 + math.pi * i / 40
        z = .95 + .5 * math.sin(a)
        r = .5 * math.cos(a)
        if a < -.42:
            k = (a + math.pi / 2) / (math.pi / 2 - .42)
            z, r = k * (.95 + .5 * math.sin(-.42)), .5 * math.cos(-.42) * (k ** 1.08)
        prof.append((max(r, .001), z))
    b = lathe("pinbody", prof, mat("pin", B["accent"], .22, coat=1))
    b.parent = root

    def draw(im, d):
        d.ellipse((4, 4, 508, 508), "#ffffff")
        icon(d, kind, 116, 116, 280, B["main"], "#ffffff")
    q = pic("pin" + kind, (512, 512), draw)
    face("pinface", .72, .72, .355, mat("pinface" + kind, "#ffffff", .3, img=q, glow=.3, alpha=True), -.505, root).location.z = .97
    disc = lathe("pindisc", [(.001, 0), (.37, 0), (.37, .1), (.001, .1)], mat("pinring", "#ffffff", .3, coat=.6))
    disc.parent, disc.rotation_euler.x, disc.location = root, math.pi / 2, (0, -.4, .97)
    root.scale = [s] * 3
    return root


# ---------- scene set-up ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.world = bpy.data.worlds.new("w")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[0].default_value = lin(mix(B["main"], "#ffffff", .72))
sc.world.node_tree.nodes["Background"].inputs[1].default_value = .5
cam = add(bpy.data.objects.new("cam", bpy.data.cameras.new("cam")))
sc.camera = cam
aim = empty("aim")
c = cam.constraints.new("TRACK_TO")
c.target, c.track_axis, c.up_axis = aim, "TRACK_NEGATIVE_Z", "UP_Y"
MOVE = [cam, aim]


def studio(back=9, glow=1.0):
    """A curved paper backdrop in the brand colour, as in a photo studio."""
    prof = [(-26, 0), (back - 4, 0)] + [(back - 4 + 4 * math.sin(a), 4 - 4 * math.cos(a)) for a in [math.pi / 2 * i / 14 for i in range(1, 15)]] + [(back, 26)]
    m = mat("paper", mix(B["main"], "#ffffff", .1), .3)
    n, l, p = m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]
    g, r = n.new("ShaderNodeNewGeometry"), n.new("ShaderNodeMapRange")  # a shiny floor that turns into a matt wall
    s, r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = n.new("ShaderNodeSeparateXYZ"), .28, 1
    l.new(g.outputs["Position"], s.inputs[0]), l.new(s.outputs["Z"], r.inputs["Value"]), l.new(r.outputs[0], p.inputs["Roughness"])
    p.inputs["Specular IOR Level"].default_value = .35
    v = [(x, y, z) for y, z in prof for x in (-30, 30)]
    mesh("paper", v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)], m)
    d = bpy.data.lights.new("halo", "SPOT")
    d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size = 2600 * glow, lin(mix(B["accent"], B["main"], .25))[:3], 1.3, 1, 1
    h = add(bpy.data.objects.new("halo", d))
    h.location = (0, back - 7, 9.5)
    h.rotation_euler = (Vector((0, back, 5)) - h.location).to_track_quat("-Z", "Y").to_euler()


def wheels_turn(ws, dist, r=.385):
    for w in ws:
        w.rotation_euler.x = dist / r


# ---------- the shots ----------
if NAME == "launch":
    studio(7.5)
    light((-6, -7, 8), (0, -1, 1), (5, 3), 900)
    light((7, -3, 6), (0, -2, 1), (2, 7), 650, mix(B["accent"], "#ffffff", .35))
    light((0, -3, 9), (0, -2, 0), (7, 2.2), 700)
    PW, PH = 3.5, 7.3
    phone = empty("phone")
    slab("body", PW, PH, .56, .36, mat("steel", "#2c2538", .22, .9, .4), .07).parent = phone
    face("glass", PW - .1, PH - .1, .52, mat("bezel", "#050408", .08, coat=1), -.184, phone)
    s = map_pic("screen", (880, 1880))
    im = Image.open(s)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((60, 150, 820, 330), 90, "#ffffff")
    lg = Image.open(job["logo"]).convert("RGBA")
    lg = lg.crop(lg.getbbox())
    lg = lg.resize((330, round(330 * lg.height / lg.width)))
    ink = Image.new("RGBA", lg.size, B["main"])
    im.paste(ink, (275, 240 - lg.height // 2), lg.getchannel("A"))
    d.rounded_rectangle((305, 40, 575, 100), 30, "#000000")
    t = OUT / f"screen{random.random()}.png"
    im.save(t)
    t.replace(s)
    face("screen", PW - .28, PH - .28, .44, mat("screen", "#ffffff", .12, coat=1, glow=.9, img=s), -.188, phone)
    phone.location = (0, 0, PH / 2 + .02)
    path = [(.0, .1, .06)] + [(1.15 * math.sin(k * 2.2) * k * .9, -.1 - 13 * k, .06) for k in [i / 60 for i in range(61)]]
    ribbon("road", path, 2.75, road_mat(), .06)
    cr, ws = car()
    cards = [(card("fuel", 2.25), (-1.5, -1.1, 5.2), .5), (card("id", 2.15), (1.5, -.9, 4.75), .66), (card("shop", 2.15), (1.62, -.9, 3.55), .82)]
    guy = person("phone-stand", .4, 1.75, 3.75)
    guy.location = (-2.35, -1.5, 0)
    MOVE += [cr, phone, guy, *ws, *[q[0] for q in cards]]
    cam.data.lens = 40

    def pose(t):
        k = t / SEC
        go = 1 - (1 - clamp(t / (SEC * .92))) ** 2.6
        q = go * .37
        y = 3.4 - go * 7.6
        x = 1.15 * math.sin(max(0, -y - .1) / 13 * 2.2) * max(0, -y - .1) / 13 * .9
        cr.location = (x, y, .06)
        cr.rotation_euler = (math.radians(-1.6 * math.sin(go * math.pi)), 0, .10 * go)
        wheels_turn(ws, go * 7.6)
        phone.rotation_euler = (0, 0, .05 * math.sin(k * 2))
        for i, (c_, p, at) in enumerate(cards):
            a = spring((t - at) / .9)
            c_.location = (p[0] * (.3 + .7 * a), p[1] - .1, p[2] + .07 * math.sin(t * 2 + i * 2))
            c_.scale = [max(a, .001)] * 3
            c_.rotation_euler = (0, (-1) ** i * .05, (.26 if p[0] > 0 else -.26) * -1)
        cam.location = (-3.0 + 1.5 * k, -13.6 + 1.0 * k, 2.1 + .5 * k)
        aim.location = (-.3, -.6, 3.75 if TALL > 1.4 else 3)
        turn_to(guy, cam.location)

elif NAME == "nearby":
    studio(8)
    light((-5, -6, 7), (0, 0, 1), (4, 3), 620)
    light((6, -3, 5), (0, 0, 1), (2, 5), 420, mix(B["accent"], "#ffffff", .3))
    light((0, 3, 7), (0, 0, 1), (5, 2), 380)
    m = mat("mapboard", "#ffffff", .35, coat=.4, img=map_pic("ground", (1024, 1024), False))
    base = slab("board", 5.0, 5.0, .7, .2, mat("boardside", "#ffffff", .3, coat=.6), .05)
    base.rotation_euler.x, base.location.z = -math.pi / 2, .1
    top = face("boardtop", 4.86, 4.86, .66, m)
    top.rotation_euler.x, top.location.z = -math.pi / 2, .202
    ring = [(1.55 * math.cos(a), 1.3 * math.sin(a) - .1, .25) for a in [math.radians(i * 3) for i in range(121)]]
    ribbon("road", ring, .56, road_mat(), .05)
    guy = person("phone-stand", 0, 2.0, 3.5)
    guy.location = (0, -.1, .2)
    cr, ws = car(.225)
    pins = [(pin("fuel", .72), (-1.45, 1.35, .22), .3), (pin("cup", .62), (1.62, 1.05, .22), .5), (pin("basket", .6), (-1.2, -1.75, .22), .7)]
    MOVE += [cr, guy, *ws, *[q[0] for q in pins]]
    cam.data.lens = 46

    def pose(t):
        k = t / SEC
        a = math.radians(35 - 165 * (k * .85 + .08))
        cr.location = (1.55 * math.cos(a), 1.3 * math.sin(a) - .1, .26)
        dx, dy = 1.55 * math.sin(a), -1.3 * math.cos(a)
        cr.rotation_euler = (0, 0, math.atan2(dy, dx) + math.pi / 2)
        wheels_turn(ws, k * 14)
        for i, (p_, p, at) in enumerate(pins):
            b = clamp((t - at) / .32)
            hop = abs(math.sin(clamp((t - at - .32) / .3) * math.pi)) * .16
            p_.location = (p[0], p[1], p[2] + 3.6 * (1 - b * b) + hop)
            p_.rotation_euler = (0, 0, .25 * math.sin(t * 2 + i))
        s_ = math.radians(-12 + 20 * k)
        cam.location = (9.0 * math.sin(s_), -9.0 * math.cos(s_), 3.7 - .4 * k)
        aim.location = (0, 0, 2.2 if TALL > 1.4 else 1.5)
        guy.rotation_euler = (0, 0, s_)

else:  # total
    studio(8, 1.2)
    light((-6, -6, 7), (0, 0, 1.5), (4, 4), 470)
    light((6, -4, 5), (0, 0, 1.5), (2, 6), 430, mix(B["accent"], "#ffffff", .3))
    light((0, -2, 9), (0, 0, 1), (7, 2), 300)
    total = money(sum(v["off"] for v in APP["savings"].values()))
    gloss = mat("digits", B["accent"], .16, coat=1)
    glyphs, x = [], 0
    probe = ImageFont.truetype(FONT[800], 1000)
    size = 2.3 * 5 / max(5, len(total))
    adv = [probe.getlength(ch) / 1000 * .715 for ch in total]
    x = -sum(adv) / 2
    for ch, a in zip(total, adv):
        g = text(ch, size * 1.0, .3, gloss, .045)
        g.location = ((x + a / 2) * size * 1.0, 0, 2.0)
        glyphs.append(g)
        x += a
    stage = lathe("stage", [(.001, 0), (2.75, 0), (2.8, .05), (2.8, .3), (2.75, .35), (.001, .35)], mat("stage", mix(B["main"], "#ffffff", .3), .22, coat=1), 128)
    stage2 = lathe("stage2", [(.001, .35), (2.2, .35), (2.24, .39), (2.24, .56), (2.2, .6), (.001, .6)], mat("stagetop", "#ffffff", .25, coat=.8), 128)
    # coffee
    cup = empty("cup")
    lathe("cupbody", [(.001, 0), (.28, 0), (.3, .02), (.4, .95), (.38, .95), (.001, .93)], mat("paperw", "#fbf8f4", .5)).parent = cup
    lathe("sleeve", [(.325, .25), (.338, .25), (.385, .7), (.372, .7)], mat("sleeve", B["main"], .55)).parent = cup
    lathe("lid", [(.42, .93), (.435, .95), (.435, 1.0), (.4, 1.02), (.37, 1.1), (.34, 1.11), (.32, 1.07), (.001, 1.07)], mat("lid", mix(B["accent"], "#ffffff", .15), .35, coat=.5)).parent = cup
    l, _ = logo_plane(.36, "#ffffff")
    l.parent, l.location = cup, (0, -.375, .48)
    # shopping bag with bread and greens
    bag = empty("bag")
    kraft = mat("kraft", mix("#c89b6a", B["accent"], .3), .8)
    w, dp, h = 1.0, .52, 1.15
    vb = [(-w / 2, -dp / 2, 0), (w / 2, -dp / 2, 0), (w / 2, dp / 2, 0), (-w / 2, dp / 2, 0), (-w / 2 - .03, -dp / 2 - .02, h), (w / 2 + .03, -dp / 2 - .02, h), (w / 2 + .03, dp / 2 + .02, h), (-w / 2 - .03, dp / 2 + .02, h)]
    mesh("bagbody", vb, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0)], kraft, flat=True).parent = bag
    l, _ = logo_plane(.66, B["main"])
    l.parent, l.location, l.rotation_euler.x = bag, (0, -dp / 2 - .022, .58), .0175
    crust = mat("crust", "#b8702f", .55)
    for i, (bx, tilt, z) in enumerate(((-.2, -.12, .55), (.02, .06, .7))):
        r = lathe("bread", [(.001, 0), (.1, .06), (.13, .2), (.13, .85), (.1, 1.0), (.001, 1.05)], crust, 32)
        r.parent, r.location, r.rotation_euler = bag, (bx, .02, z), (.05, tilt, 0)
    green = mat("green", "#4f9a3c", .5)
    for i in range(16):
        a, tl = i * 2.4, .25 + .3 * random.random()
        lf = mesh("leaf", [(0, 0, 0), (-.06, .02, .25), (0, .05, .55), (.06, .02, .25)], [(0, 1, 2, 3)], green)
        lf.parent, lf.location, lf.rotation_euler = bag, (.3 + .06 * math.cos(a), .06 * math.sin(a), .95), (tl * math.cos(a), tl * math.sin(a), a)
    # fuel can
    can = empty("can")
    red = mat("can", B["main"], .3, coat=1)
    slab("canbody", .92, 1.05, .16, .42, red, .07).parent = can
    can.children[0].location.z = .53
    hd = slab("canhandle", .62, .3, .12, .16, red, .05)
    hd.parent, hd.location = can, (-.08, 0, 1.1)
    hole = slab("canhole", .4, .11, .05, .17, mat("hole", B["deep"], .5), .01)
    hole.parent, hole.location = can, (-.08, 0, 1.12)
    sp = lathe("spout", [(.11, 0), (.11, .16), (.075, .2), (.06, .42), (.001, .42)], mat("spout", B["accent"], .3, coat=.6), 32)
    sp.parent, sp.location, sp.rotation_euler = can, (.33, 0, 1.0), (0, .45, 0)

    def lab(im, d):
        d.ellipse((4, 4, 508, 508), "#ffffff")
        icon(d, "fuel", 126, 116, 280, B["main"], "#ffffff")
    f_ = face("canlabel", .56, .56, .279, mat("canlabel", "#ffffff", .3, coat=.6, img=pic("canlabel", (512, 512), lab), alpha=True), -.213, can)
    f_.location.z = .52
    # coins
    gold = mat("gold", "#ffcf6e", .24, 1, .3)
    coins = []
    for i in range(13):
        r_ = empty("coin")
        co = lathe("coinbody", [(.001, -.02), (.19, -.02), (.2, -.035), (.23, -.035), (.24, -.02), (.24, .02), (.23, .035), (.2, .035), (.19, .02), (.001, .02)], gold, 48)
        co.parent, co.rotation_euler.x = r_, math.pi / 2
        for s_, rot in ((-1, 0), (1, math.pi)):
            g = text(APP["currency"], .3, .012, gold, .004)
            g.parent, g.location, g.rotation_euler = r_, (0, s_ * .02, -.105), (math.pi / 2, 0, rot)
        coins.append((r_, random.uniform(-2.6, 2.6), random.uniform(-1.6, 1.2), random.uniform(0, 1.2), random.uniform(2, 6), random.uniform(0, 6)))
    things = [(can, (-1.45, -.95, .6), .30, .22), (cup, (.05, -1.35, .6), .45, -.1), (bag, (1.42, -.85, .6), .6, -.2)]
    guy = person("phone-stand", 0, .8, 5.1, True)
    guy.location = (0, 1.0, .6)
    MOVE += [guy, *glyphs, *[q[0] for q in things], *[q[0] for q in coins]]
    cam.data.lens = 46

    def pose(t):
        k = t / SEC
        for i, g in enumerate(glyphs):
            a = spring((t - .05 - i * .07) / .85)
            g.scale = [max(a, .001)] * 3
            g.location.z = 2.0 + .05 * math.sin(t * 2.2 + i * .7)
            g.rotation_euler = (math.pi / 2, 0, (1 - clamp(a)) * 1.2)
        for q, p, at, r_ in things:
            b = clamp((t - at) / .3)
            sq = .1 * math.exp(-max(0, t - at - .3) * 9) * math.cos(max(0, t - at - .3) * 24) * (b >= 1)
            q.location = (p[0], p[1], p[2] + 4.2 * (1 - b * b))
            q.scale = (1 + sq * .6, 1 + sq * .6, 1 - sq) if t >= at else (.001,) * 3
            q.rotation_euler = (0, 0, r_ + .05 * math.sin(t * 1.4))
        for q, x_, y_, at, sp_, ph in coins:
            z = 8.4 - (t - at + .5) * 3.6
            q.location = (x_, y_, z)
            q.rotation_euler = (t * sp_, ph, t * sp_ * .7 + ph)
        s_ = math.radians(-13 + 19 * k)
        cam.location = (12.6 * math.sin(s_), -12.6 * math.cos(s_), 3.7 - .6 * k)
        aim.location = (0, 0, 2.75 if TALL > 1.4 else 2)
        turn_to(guy, cam.location)

# ---------- motion and render ----------
for n in range(-1, FRAMES + 1):
    sc.frame_set(n + 1) if n < 0 else None
    sc.frame_current = n + 1
    pose(n / FPS)
    for o in MOVE:
        for ch in ("location", "rotation_euler", "scale"):
            o.keyframe_insert(ch, frame=n + 1)

sc.render.engine = "CYCLES"
cy = sc.cycles
cy.device, cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = "CPU", job.get("samples", 24), True, .04
cy.use_denoising, cy.denoiser, cy.denoising_input_passes = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL"
cy.denoising_prefilter, cy.denoising_quality = "FAST", "HIGH"
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.transparent_max_bounces = 5, 1, 3, 4, 6
cy.caustics_reflective = cy.caustics_refractive = False
cy.sample_clamp_indirect = 4
sc.render.use_motion_blur, sc.render.motion_blur_shutter = True, .4
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.render.fps = FPS
sc.render.image_settings.file_format, sc.render.image_settings.quality = "JPEG", 95
sc.view_settings.view_transform = "Khronos PBR Neutral"
sc.view_settings.exposure = job.get("exposure", 0)
if job.get("threads"):
    sc.render.threads_mode, sc.render.threads = "FIXED", job["threads"]
todo = [int(v) for v in sys.argv[3].split(",")] if len(sys.argv) == 4 else range(*(map(int, sys.argv[3:5]) if len(sys.argv) > 4 else (0, FRAMES)))
for n in todo:
    p = OUT / f"f{n:04d}.jpg"
    if p.exists():
        continue
    sc.frame_set(n + 1)
    for node, frame in PLAY:
        node.image = bpy.data.images.load(str(frame(n / FPS)), check_existing=True)
    sc.render.filepath = str(OUT / f"tmp{n:04d}.jpg")
    bpy.ops.render.render(write_still=True)
    Path(sc.render.filepath).replace(p)
    print("hero frame", n, flush=True)
