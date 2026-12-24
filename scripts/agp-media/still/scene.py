"""AGP still lifes. blender -b -P scene.py -- <scene> <out.png> <width> <height> <samples> <screen.png>
Units are centimetres. The camera looks straight down (orthographic), so anything on the phone
screen maps to the page with one rotate + scale."""
import bpy, math, sys
from mathutils import Vector

scene_name, out, W, H, samples, screen = sys.argv[sys.argv.index("--") + 1:][:6]
W, H, samples = int(W), int(H), int(samples)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
col = bpy.context.collection


def lin(hexcode):
    c = [int(hexcode[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


def mat(name, color, rough=.5, metal=0, coat=0, bump=0, bump_scale=8, trans=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .06
    b.inputs["Transmission Weight"].default_value = trans
    if bump:
        t, u = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeBump")
        c = n.new("ShaderNodeTexCoord")
        t.inputs["Scale"].default_value = bump_scale
        t.inputs["Detail"].default_value = 8
        u.inputs["Strength"].default_value = bump
        u.inputs["Distance"].default_value = .05
        l.new(c.outputs["Object"], t.inputs["Vector"])
        l.new(t.outputs["Fac"], u.inputs["Height"])
        l.new(u.outputs["Normal"], b.inputs["Normal"])
    return m


def ring(w, h, r, z, n=20):
    r = max(min(r, w / 2 - .001, h / 2 - .001), .001)
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
    return pts


def loft(name, w, h, r, profile, m, cap=True):
    """Stack rounded rectangles: profile = [(inset, z), ...] from the bottom outside to the top inside."""
    rings = [ring(w - 2 * i, h - 2 * i, r - i, z) for i, z in profile]
    k = len(rings[0])
    v = [p for g in rings for p in g]
    f = [(a * k + i, a * k + (i + 1) % k, (a + 1) * k + (i + 1) % k, (a + 1) * k + i) for a in range(len(rings) - 1) for i in range(k)]
    if cap:
        f += [tuple(range((len(rings) - 1) * k, len(rings) * k)), tuple(reversed(range(k)))]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for p in me.polygons:
        p.use_smooth = len(p.vertices) == 4
    o = bpy.data.objects.new(name, me)
    o.data.materials.append(m)
    col.objects.link(o)
    return o


def arc(z0, i0, z1, i1, n=8, outside=True):
    """Quarter-round between two profile points."""
    out = []
    for k in range(n + 1):
        a = math.pi / 2 * k / n
        s, c = math.sin(a), 1 - math.cos(a)
        out.append((i0 + (i1 - i0) * (c if outside else s), z0 + (z1 - z0) * (s if outside else c)))
    return out


def group(objs, loc, rot):
    e = bpy.data.objects.new("grp", None)
    col.objects.link(e)
    for o in objs:
        if o.parent is None:
            o.parent = e
    e.location, e.rotation_euler = loc, tuple(math.radians(a) for a in rot)
    return e


def shape(name, splines, thick, bevel, m):
    """Flat cut-out from closed outlines (later outlines are holes)."""
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth, c.bevel_resolution = "2D", "BOTH", thick / 2, bevel, 3
    for pts in splines:
        s = c.splines.new("POLY")
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (q[0], q[1], 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new(name, c)
    c.materials.append(m)
    col.objects.link(o)
    return o


def circle(cx, cy, r, n=48, r2=None):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + (r2 or r) * math.sin(2 * math.pi * i / n)) for i in range(n)]


def torus(R, r, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=20, location=loc, rotation=tuple(math.radians(a) for a in rot))
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    return o


def screen_mat(path, strength=1.0):
    m = bpy.data.materials.new("screen")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    t = n.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path)
    b.inputs["Base Color"].default_value = (.01, .01, .01, 1)
    b.inputs["Roughness"].default_value = .12
    b.inputs["Emission Strength"].default_value = strength
    l.new(t.outputs["Color"], b.inputs["Emission Color"])
    return m


def device(w, h, r, t, path, strength=1.0, bezel=.28):
    body = mat("frame", "#8d8785", .28, 1)
    glass = mat("bezel", "#0c0a0b", .1, 0, 1)
    a = loft("body", w, h, r, arc(0, .22, .22, 0)[::1] + [(0, t - .2)] + arc(t - .2, 0, t, .16), body)
    a.data.polygons
    b = loft("glass", w - .26, h - .26, r - .13, [(0, t - .02), (0, t + .015), (.03, t + .035)], glass)
    sw, sh = w - 2 * bezel, h - 2 * bezel
    pts = ring(sw, sh, r - bezel, t + .037)
    me = bpy.data.meshes.new("screen")
    me.from_pydata(pts, [], [tuple(range(len(pts)))])
    uv = me.uv_layers.new()
    for lp in me.loops:
        x, y, _ = pts[lp.vertex_index]
        uv.data[lp.index].uv = (x / sw + .5, y / sh + .5)
    s = bpy.data.objects.new("screen", me)
    me.materials.append(screen_mat(path, strength))
    col.objects.link(s)
    return [a, b, s]


def tray(w, h, r, m):
    p = arc(0, .7, .5, .12) + [(0, 1.15)] + arc(1.15, 0, 1.4, .3)[1:] + arc(1.4, .3, 1.2, .6, outside=False)[1:] + [(.95, .62)] + arc(.62, .95, .28, 1.9, outside=False)[::1][1:]
    return loft("tray", w, h, r, p, m)


def cup(m, coffee):
    def lathe(name, prof, mt):
        n = 96
        v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
        f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(prof) - 1) for i in range(n)]
        f.append(tuple(range((len(prof) - 1) * n, len(prof) * n)))
        me = bpy.data.meshes.new(name)
        me.from_pydata(v, [], f)
        for q in me.polygons:
            q.use_smooth = len(q.vertices) == 4
        o = bpy.data.objects.new(name, me)
        me.materials.append(mt)
        col.objects.link(o)
        return o
    wall = lathe("cup", [(2.1, .42), (2.4, .5), (3.2, 1.9), (3.75, 3.6), (4.0, 5.1), (4.03, 5.3), (3.95, 5.38), (3.84, 5.3), (3.72, 4.9), (3.5, 3.6), (2.5, 1.3), (.01, 1.1)], m)
    top = lathe("coffee", [(3.62, 4.42), (3.5, 4.4), (.01, 4.4)], coffee)
    c = bpy.data.curves.new("handle", "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = "3D", .34, 8, 24
    s = c.splines.new("BEZIER")
    s.bezier_points.add(2)
    for p, q in zip(s.bezier_points, ((4.05, 0, 4.5), (6.0, 0, 3.6), (3.3, 0, 2.0))):
        p.co = q
        p.handle_left_type = p.handle_right_type = "AUTO"
    handle = bpy.data.objects.new("handle", c)
    c.materials.append(m)
    col.objects.link(handle)
    return [wall, top, handle]


def light(kind, loc, energy, size, color=(1, 1, 1), target=(0, 0, 0)):
    d = bpy.data.lights.new("l", kind)
    d.energy, d.color = energy, color
    if kind == "AREA":
        d.shape, d.size, d.size_y = "RECTANGLE", size[0], size[1]
    else:
        d.angle = size
    o = bpy.data.objects.new("l", d)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    col.objects.link(o)


def ground(m):
    bpy.ops.mesh.primitive_plane_add(size=300)
    bpy.context.object.data.materials.append(m)


# ---- scenes ----
def place(objs, x, y, z=0, turn=0, size=1, lean=(0, 0)):
    e = group(objs, (x, y, z), (*lean, turn))
    e.scale = (size,) * 3
    return e


def house(x, y, turn):
    """A small wooden block house, lying flat."""
    wood, roof = mat("wood", "#e2bf95", .55, bump=.04, bump_scale=3), mat("roof", "#2f6148", .4, coat=.3)
    wall = [(-1.9, -2.3), (1.9, -2.3), (1.9, .7), (0, 2.3), (-1.9, .7)]
    door = [(-.5, -2.31), (-.5, -.9), (.5, -.9), (.5, -2.31)]
    a = shape("wall", [wall[:1] + door[:2] + door[2:] + wall[1:]], .9, .06, wood)
    b = shape("roof", [[(-2.5, .55), (0, 2.65), (2.5, .55), (2.5, 1.35), (0, 3.45), (-2.5, 1.35)]], 1.0, .06, roof)
    place([a, b], x, y, .5, turn, .78)


def lathe(name, prof, m, n=96):
    v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    f = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(prof) - 1) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for q in me.polygons:
        q.use_smooth = True
    o = bpy.data.objects.new(name, me)
    me.materials.append(m)
    col.objects.link(o)
    return o


def lying(prof, m, x, y, r, turn, n=64):
    """A turned object (pen, capsule, pencil) resting on its side."""
    o = lathe("turned", prof, m, n)
    o.rotation_euler = (math.radians(90), 0, 0)
    return place([o], x, y, r, turn)


def capsule(x, y, turn, c1, c2):
    dome = [(.62 * math.sin(math.pi / 2 * i / 10), -1.05 - .62 * math.cos(math.pi / 2 * i / 10)) for i in range(11)]
    e = group([], (x, y, .62), (0, 0, turn))
    for prof, c, sgn in ((dome + [(.62, 0)], c1, 1), ([(r * .96, z) for r, z in dome] + [(.595, .05)], c2, -1)):
        o = lathe("cap", prof, mat("cap", c, .18, coat=.8), 48)
        o.rotation_euler = (math.radians(90 * sgn), 0, 0)
        o.parent = e


def pencil(x, y, turn, color):
    wood, lead, paint = mat("wood", "#e3c39b", .6), mat("lead", "#2b2728", .4), mat("paint", color, .3, coat=.5)
    band, rub = mat("band", "#c9c5c1", .25, 1), mat("rub", "#e0a39b", .7)
    for prof, m in (([(.38, -6), (.38, 4.6)], paint), ([(.36, 4.6), (.12, 5.7)], wood), ([(.12, 5.7), (.01, 6.05)], lead), ([(.4, -6.6), (.4, -6)], band), ([(.01, -7.3), (.3, -7.25), (.36, -7.1), (.36, -6.6)], rub)):
        lying(prof, m, x, y, .4, turn, 6 if m in (paint,) else 32)


def comb(x, y, turn, color):
    pts = [(-6, 0), (-6, 1.0), (-5.6, 1.35), (5.6, 1.35), (6, 1.0), (6, 0)]
    t = 5.75
    while t > -5.7:
        pts += [(t, 0), (t - .05, -1.75), (t - .15, -1.75), (t - .2, 0)]
        t -= .4
    place([shape("comb", [pts], .22, .05, mat("comb", color, .16, coat=.8))], x, y, .3, turn)


def compass(x, y, turn):
    brass, face = mat("brass", "#c9a86c", .26, 1), mat("face", "#f6f1ea", .4, coat=.9)
    north, dark = mat("north", "#2f6f95", .35), mat("dark", "#2b2728", .35)
    e = [lathe("case", [(2.7, 0), (2.95, .15), (3, .6), (2.95, .95), (2.8, 1.02), (2.6, 1.0), (2.5, .8)], brass), lathe("face", [(2.55, .8), (.001, .8)], face)]
    for i in range(24):
        tick = shape("tick", [[(-.02, 2.05 if i % 6 else 1.8), (.02, 2.05 if i % 6 else 1.8), (.02, 2.3), (-.02, 2.3)]], .02, 0, dark)
        tick.rotation_euler[2], tick.location[2] = math.radians(15 * i), .82
        e.append(tick)
    for m, d in ((north, 1), (dark, -1)):
        nd = shape("needle", [[(-.22, 0), (0, 1.75 * d), (.22, 0)]], .05, .01, m)
        nd.location[2], nd.rotation_euler[2] = .92, math.radians(28)
        e.append(nd)
    e += [torus(.62, .12, brass, (0, 3.45, .5))]
    place(e, x, y, 0, turn, .82)


def loupe(x, y):
    dark, glass = mat("dark", "#2b2728", .3, coat=.5), mat("lens", "#ffffff", 0, trans=1)
    place([lathe("rim", [(2.0, 0), (2.3, .05), (2.35, 1.5), (2.2, 1.7), (1.95, 1.7), (1.9, 1.4), (1.9, .1), (2.0, 0)], dark), lathe("lens", [(1.92, 1.2), (1.4, 1.42), (.7, 1.52), (.001, 1.55)], glass)], x, y, .85)


def plaster(c):
    ground(mat("plaster", c, .75, bump=.25, bump_scale=.7))


PLACE = {  # ground of each industry picture: about oklch(0.91 0.035 h), so only the hue changes
    "hospital": "#c9ebe8", "school": "#ebe2c7", "office": "#d9e8cd", "property": "#f8dccd", "salon": "#f0daee", "travel": "#cfe7f9"}
PHONE, TILT, VIEW = (5.2, -.6), 9, 36

if scene_name in ("hero", "hero-tall"):
    tall = scene_name == "hero-tall"
    plaster("#efecea")
    clay = mat("glaze", "#cf9c94", .38, coat=.3)
    if tall:
        PHONE, VIEW = (0, -3.2), 17
        group([tray(17.6, 11.6, 2.4, clay)], (0, -3.2, 0), (0, 0, 90))
    else:
        group([tray(18, 13.6, 3, clay)], (PHONE[0] + 2.2, PHONE[1], 0), (0, 0, 0))  # just wide enough for the phone and the cup
        m, c = mat("china", "#f3efec", .22, coat=.6), mat("coffee", "#2a130b", .06, coat=.6)
        place(cup(m, c), PHONE[0] + 7.1, PHONE[1] - 2.9, .05, 52, .58)
    group(device(7.2, 15.2, 1.12, .82, screen, 1.5), (*PHONE, 1.42), (0, 0, TILT))
elif scene_name in PLACE:
    VIEW = 20
    plaster(PLACE[scene_name])
    # The same picture six times: device in one place, one kind of thing beside it, everything parallel
    group(device(11.6, 16.05, .95, .7, screen, 1.35, .3), (1.9, 0, 0), (0, 0, -7))
    X, Y, TURN = -6.7, .6, -7
    if scene_name == "hospital":
        for i, y in enumerate((2.6, 0, -2.6)):
            capsule(X + .12 * y, Y + y, 83, *(("#f7f4f0", "#2f8272") if i != 1 else ("#2f8272", "#f7f4f0")))
    if scene_name == "school":
        pencil(X - .75, Y, TURN, "#1f2b4d"), pencil(X + .75, Y - .18, TURN, "#2f8272")
    if scene_name == "office":
        steel, body = mat("steel", "#cfcac5", .2, 1), mat("pen", "#24312b", .16, coat=.9)
        for prof, m in (([(.02, -6.6), (.42, -6.5), (.5, -6.2), (.52, 1.2)], body), ([(.54, 1.2), (.54, 1.45)], steel), ([(.5, 1.45), (.4, 4.6)], body), ([(.3, 4.6), (.26, 5.0), (.02, 6.3)], steel)):
            lying(prof, m, X, Y, .54, TURN)
    if scene_name == "travel":
        compass(X, Y - .6, TURN)
    if scene_name == "property":
        house(X, Y - .4, TURN)
    if scene_name == "salon":
        comb(X, Y, 90 + TURN, "#4a3158")
elif scene_name == "untouch":
    VIEW = 47
    plaster("#dfe5e2")
    base = screen.rsplit("/", 1)[0]
    group(device(26, 17.4, .9, .7, base + "/untouch-stats.png", 1.35, .35), (-7.6, 0, 0), (0, 0, 4))
    group(device(7.6, 16.4, 1.12, .82, base + "/untouch-inbox.png", 1.35), (8.2, 2.0, .9), (0, 0, 4))
    group(device(7.6, 16.4, 1.12, .82, base + "/untouch-needs.png", 1.35), (16.8, -1.8, 0), (0, 0, 4))
elif scene_name == "janshakti":
    VIEW = 40
    plaster("#ebe4da")
    base = screen.rsplit("/", 1)[0]
    group(device(30, 18.9, .9, .7, base + "/janshakti-epaper.png", 1.35, .35), (2.2, .2, 0), (0, 0, -5))
    loupe(-16.2, -8.0)

light("AREA", (-34, 30, 42), 40000 if scene_name in PLACE else 52000, (26, 34), (1, .955, .91))
light("AREA", (40, -10, 40), 9000, (40, 40), (.9, .94, 1))
S.world = bpy.data.worlds.new("w")
S.world.use_nodes = True
S.world.node_tree.nodes["Background"].inputs[0].default_value = (.93, .93, .96, 1)
S.world.node_tree.nodes["Background"].inputs[1].default_value = .8 if scene_name in PLACE else .42

cam = bpy.data.cameras.new("c")
cam.type, cam.ortho_scale, cam.sensor_fit, cam.clip_end = "ORTHO", VIEW, "HORIZONTAL", 300
co = bpy.data.objects.new("c", cam)
co.location = (0, 0, 90)
col.objects.link(co)
S.camera = co

S.render.engine = "CYCLES"
prefs = bpy.context.preferences.addons["cycles"].preferences
try:
    prefs.compute_device_type = "ONEAPI"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == "ONEAPI"
    S.cycles.device = "GPU"
except Exception as e:
    print("CPU render:", e)
S.cycles.samples, S.cycles.use_denoising, S.cycles.max_bounces = samples, True, 8
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = W, H, 100
if scene_name in PLACE:  # keeps the colours of the screens and the pastel grounds true
    S.view_settings.view_transform, S.view_settings.exposure = "Khronos PBR Neutral", -.42
else:
    S.view_settings.view_transform, S.view_settings.look, S.view_settings.exposure = "AgX", "AgX - Medium High Contrast", .38
S.render.filepath = out
bpy.ops.render.render(write_still=True)
