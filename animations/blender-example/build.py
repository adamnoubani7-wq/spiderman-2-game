# Night-city FPV drone shot + white clay build-up, built procedurally (no downloaded assets).
# Follows the blender-film skill: physics attitude for the drone, practical night lights,
# lit windows from a window mask, wet asphalt, chase camera with handheld shake, clay build-up reveal.
# usage: python build.py MODE OUTDIR [frame_start frame_end] [--still f1,f2]
#   MODE = night | clay
import bpy, bmesh, math, random, sys, json, os
from mathutils import Vector, Matrix, Euler

MODE = sys.argv[1]
OUT = os.path.abspath(sys.argv[2])
FPS = 24
NIGHT_FRAMES = 150            # 1..30 high establishing cam, 31..150 chase cam
CLAY_FRAMES = 84
os.makedirs(OUT, exist_ok=True)
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = FPS

# ---------------------------------------------------------------- materials
def mat(name, color=(0.5, 0.5, 0.5), rough=0.5, emit=None, strength=0.0, metal=0.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m

def node(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        setattr(n, k, v)
    return n

def math_node(nt, op, a=None, b=None):
    n = nt.nodes.new("ShaderNodeMath"); n.operation = op
    for i, v in enumerate((a, b)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: nt.links.new(v, n.inputs[i])
    return n.outputs[0]

def facade_material():
    """Concrete/glass facade; windows from world position, a random subset lit warm or cool."""
    m = bpy.data.materials.new("Facade"); m.use_nodes = True
    nt = m.node_tree; L = nt.links
    b = nt.nodes["Principled BSDF"]
    geo = node(nt, "ShaderNodeNewGeometry")
    sep = node(nt, "ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sep.inputs[0])
    nsep = node(nt, "ShaderNodeSeparateXYZ"); L.new(geo.outputs["Normal"], nsep.inputs[0])
    obj = node(nt, "ShaderNodeObjectInfo")
    h = math_node(nt, "DIVIDE", math_node(nt, "ADD", sep.outputs["X"], sep.outputs["Y"]), 2.4)
    v = math_node(nt, "DIVIDE", sep.outputs["Z"], 3.4)
    fh = math_node(nt, "FRACT", h); fv = math_node(nt, "FRACT", v)
    mask = math_node(nt, "MULTIPLY", math_node(nt, "GREATER_THAN", fh, 0.16), math_node(nt, "LESS_THAN", fh, 0.84))
    mask = math_node(nt, "MULTIPLY", mask, math_node(nt, "GREATER_THAN", fv, 0.26))
    mask = math_node(nt, "MULTIPLY", mask, math_node(nt, "LESS_THAN", fv, 0.80))
    mask = math_node(nt, "MULTIPLY", mask, math_node(nt, "GREATER_THAN", sep.outputs["Z"], 3.6))
    mask = math_node(nt, "MULTIPLY", mask, math_node(nt, "LESS_THAN", math_node(nt, "ABSOLUTE", nsep.outputs["Z"]), 0.5))
    # per-window random
    comb = node(nt, "ShaderNodeCombineXYZ")
    L.new(math_node(nt, "FLOOR", h), comb.inputs[0]); L.new(math_node(nt, "FLOOR", v), comb.inputs[1])
    L.new(math_node(nt, "MULTIPLY", obj.outputs["Random"], 97.0), comb.inputs[2])
    wn = node(nt, "ShaderNodeTexWhiteNoise"); wn.noise_dimensions = "3D"; L.new(comb.outputs[0], wn.inputs["Vector"])
    wsep = node(nt, "ShaderNodeSeparateColor"); L.new(wn.outputs["Color"], wsep.inputs[0])
    lit = math_node(nt, "MULTIPLY", math_node(nt, "GREATER_THAN", wn.outputs["Value"], 0.68), mask)
    warm = node(nt, "ShaderNodeMix"); warm.data_type = "RGBA"
    warm.inputs["A"].default_value = (1.0, 0.42, 0.12, 1); warm.inputs["B"].default_value = (0.55, 0.72, 1.0, 1)
    L.new(math_node(nt, "GREATER_THAN", wsep.outputs[0], 0.72), warm.inputs["Factor"])
    L.new(warm.outputs[2], b.inputs["Emission Color"])
    strength = math_node(nt, "MULTIPLY", lit, math_node(nt, "ADD", math_node(nt, "MULTIPLY", wsep.outputs[1], 2.2), 0.8))
    L.new(strength, b.inputs["Emission Strength"])
    # wall colour varies per building
    wall = node(nt, "ShaderNodeMix"); wall.data_type = "RGBA"
    wall.inputs["A"].default_value = (0.025, 0.025, 0.03, 1); wall.inputs["B"].default_value = (0.09, 0.07, 0.06, 1)
    L.new(obj.outputs["Random"], wall.inputs["Factor"])
    base = node(nt, "ShaderNodeMix"); base.data_type = "RGBA"
    L.new(mask, base.inputs["Factor"]); L.new(wall.outputs[2], base.inputs["A"])
    base.inputs["B"].default_value = (0.01, 0.012, 0.016, 1)
    L.new(base.outputs[2], b.inputs["Base Color"])
    rough = node(nt, "ShaderNodeMapRange"); L.new(mask, rough.inputs["Value"])
    rough.inputs["To Min"].default_value = 0.85; rough.inputs["To Max"].default_value = 0.06
    L.new(rough.outputs[0], b.inputs["Roughness"])
    return m

def road_material():
    """Wet asphalt: noise puddles drive roughness; dashed centre line and lane lines."""
    m = bpy.data.materials.new("Road"); m.use_nodes = True
    nt = m.node_tree; L = nt.links; b = nt.nodes["Principled BSDF"]
    geo = node(nt, "ShaderNodeNewGeometry")
    sep = node(nt, "ShaderNodeSeparateXYZ"); L.new(geo.outputs["Position"], sep.inputs[0])
    nz = node(nt, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.09; nz.inputs["Detail"].default_value = 8
    L.new(geo.outputs["Position"], nz.inputs["Vector"])
    pud = node(nt, "ShaderNodeMapRange"); L.new(nz.outputs["Fac"], pud.inputs["Value"])
    pud.inputs["From Min"].default_value = 0.47; pud.inputs["From Max"].default_value = 0.56
    pud.inputs["To Min"].default_value = 0.42; pud.inputs["To Max"].default_value = 0.03
    L.new(pud.outputs[0], b.inputs["Roughness"])
    fine = node(nt, "ShaderNodeTexNoise"); fine.inputs["Scale"].default_value = 3.0; fine.inputs["Detail"].default_value = 10
    L.new(geo.outputs["Position"], fine.inputs["Vector"])
    ay = math_node(nt, "ABSOLUTE", sep.outputs["Y"])
    dash = math_node(nt, "LESS_THAN", math_node(nt, "FRACT", math_node(nt, "DIVIDE", sep.outputs["X"], 9.0)), 0.45)
    centre = math_node(nt, "LESS_THAN", ay, 0.12)
    lanes = math_node(nt, "MULTIPLY", math_node(nt, "LESS_THAN", math_node(nt, "ABSOLUTE", math_node(nt, "SUBTRACT", ay, 3.6)), 0.08), dash)
    paint = math_node(nt, "MAXIMUM", centre, lanes)
    # no paint inside the crossing
    paint = math_node(nt, "MULTIPLY", paint, math_node(nt, "GREATER_THAN", math_node(nt, "ABSOLUTE", math_node(nt, "SUBTRACT", sep.outputs["X"], 120)), 9))
    col = node(nt, "ShaderNodeMix"); col.data_type = "RGBA"
    L.new(paint, col.inputs["Factor"])
    tar = node(nt, "ShaderNodeMix"); tar.data_type = "RGBA"; L.new(fine.outputs["Fac"], tar.inputs["Factor"])
    tar.inputs["A"].default_value = (0.012, 0.012, 0.013, 1); tar.inputs["B"].default_value = (0.04, 0.038, 0.036, 1)
    L.new(tar.outputs[2], col.inputs["A"])
    cc = node(nt, "ShaderNodeCombineColor"); L.new(centre, cc.inputs[1]); cc.inputs[0].default_value = 0.6; cc.inputs[2].default_value = 0.35
    lane_c = node(nt, "ShaderNodeMix"); lane_c.data_type = "RGBA"; L.new(centre, lane_c.inputs["Factor"])
    lane_c.inputs["A"].default_value = (0.55, 0.55, 0.52, 1); lane_c.inputs["B"].default_value = (0.6, 0.42, 0.05, 1)
    L.new(lane_c.outputs[2], col.inputs["B"])
    L.new(col.outputs[2], b.inputs["Base Color"])
    bump = node(nt, "ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.15
    L.new(fine.outputs["Fac"], bump.inputs["Height"]); L.new(bump.outputs[0], b.inputs["Normal"])
    return m

M = {
    "facade": facade_material(),
    "road": road_material(),
    "walk": mat("Sidewalk", (0.07, 0.07, 0.07), 0.55),
    "pole": mat("Pole", (0.03, 0.03, 0.035), 0.35, metal=0.8),
    "lamp": mat("LampHead", (1, 1, 1), 0.3, emit=(1.0, 0.82, 0.62), strength=40),
    "tail": mat("Tail", (0.5, 0, 0), 0.3, emit=(1.0, 0.02, 0.01), strength=18),
    "head": mat("Headlight", (1, 1, 1), 0.2, emit=(1.0, 0.95, 0.85), strength=60),
    "glass": mat("CarGlass", (0.01, 0.01, 0.012), 0.05),
    "tire": mat("Tire", (0.01, 0.01, 0.01), 0.8),
    "red": mat("SignalRed", (0.4, 0, 0), 0.3, emit=(1, 0.04, 0.02), strength=30),
    "dbody": mat("DroneBody", (0.25, 0.26, 0.28), 0.25, metal=0.5),
    "dcarbon": mat("Carbon", (0.015, 0.015, 0.015), 0.25, metal=0.3),
    "cyan": mat("LedCyan", (0, 0.5, 0.6), 0.3, emit=(0.0, 0.85, 1.0), strength=120),
    "mag": mat("LedMagenta", (0.6, 0, 0.5), 0.3, emit=(1.0, 0.05, 0.75), strength=120),
    "prop": mat("Prop", (0.1, 0.1, 0.12), 0.3, alpha=0.35),
    "roof": mat("RoofBox", (0.06, 0.06, 0.065), 0.7),
}
CAR_COLS = [(0.5, 0.02, 0.02), (0.02, 0.05, 0.25), (0.6, 0.6, 0.62), (0.02, 0.02, 0.02), (0.15, 0.15, 0.16), (0.55, 0.35, 0.05)]
car_mats = [mat(f"Paint{i}", c, 0.15, metal=0.6) for i, c in enumerate(CAR_COLS)]

# ---------------------------------------------------------------- mesh helpers
def box(bm, c, s, mi=0):
    r = bmesh.ops.create_cube(bm, size=1.0)
    for v in r["verts"]:
        v.co = Vector((c[0] + v.co.x * s[0], c[1] + v.co.y * s[1], c[2] + v.co.z * s[2]))
        pass
    for f in {f for v in r["verts"] for f in v.link_faces}:
        f.material_index = mi

def cyl(bm, c, r, h, mi=0, seg=12, axis="Z"):
    res = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h)
    rot = Matrix.Identity(3)
    if axis == "X": rot = Matrix.Rotation(math.pi / 2, 3, "Y")
    if axis == "Y": rot = Matrix.Rotation(math.pi / 2, 3, "X")
    for v in res["verts"]:
        v.co = rot @ v.co + Vector(c)
    for f in {f for v in res["verts"] for f in v.link_faces}:
        f.material_index = mi

def make_obj(name, build, mats, loc=(0, 0, 0), group="misc"):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); build(bm); bm.to_mesh(me); bm.free()
    for m_ in mats: me.materials.append(m_)
    o = bpy.data.objects.new(name, me); o.location = loc
    sc.collection.objects.link(o); o["group"] = group
    for p in me.polygons: p.use_smooth = False
    return o

OBJS = []   # (object, group) for the clay build order

# ---------------------------------------------------------------- city
make_obj("Road", lambda bm: (box(bm, (150, 0, -0.05), (420, 16, 0.1)), box(bm, (120, 0, -0.049), (16, 420, 0.1))), [M["road"]], group="ground")
def walks(bm):
    for sx in (-1, 1):
        for x0, x1 in ((-60, 112), (128, 360)):
            box(bm, ((x0 + x1) / 2, sx * 10.5, 0.08), (x1 - x0, 5, 0.16))
    for sy in (-1, 1):
        for y0, y1 in ((13, 200),):
            box(bm, (109.5, sy * (y0 + y1) / 2, 0.08), (5, y1 - y0, 0.16))
            box(bm, (130.5, sy * (y0 + y1) / 2, 0.08), (5, y1 - y0, 0.16))
make_obj("Sidewalks", walks, [M["walk"]], group="ground")

def building(name, x, y, w, d, h):
    def b(bm):
        box(bm, (0, 0, h / 2), (w, d, h), 0)
        # rooftop clutter
        for _ in range(random.randint(1, 3)):
            box(bm, (random.uniform(-w / 3, w / 3), random.uniform(-d / 3, d / 3), h + 0.9), (random.uniform(2, 5), random.uniform(2, 5), 2.0), 1)
    o = make_obj(name, b, [M["facade"], M["roof"]], (x, y, 0), group="building")
    OBJS.append(o)

bi = 0
for side in (-1, 1):
    for row, (y0, depth) in enumerate(((13.5, 14), (32, 18))):
        x = -60.0
        while x < 360:
            w = random.uniform(10, 22)
            if x < 128 and x + w > 112:
                x = 128.5; continue
            h = random.uniform(18, 45) if row == 0 else random.uniform(35, 90)
            building(f"B{bi}", x + w / 2, side * (y0 + depth / 2), w - 0.6, depth, h); bi += 1
            x += w + random.uniform(0.0, 1.5)
# cross-street buildings + far skyline
for side in (-1, 1):
    for row in range(3):
        for k in range(10):
            yy = side * (60 + k * 22 + random.uniform(0, 6))
            for xx in (98 - row * 20, 142 + row * 20):
                building(f"B{bi}", xx, yy, random.uniform(12, 18), random.uniform(14, 20), random.uniform(30, 110)); bi += 1
for k in range(40):
    building(f"B{bi}", random.uniform(380, 560), random.uniform(-160, 160), random.uniform(15, 30), random.uniform(15, 30), random.uniform(60, 180)); bi += 1

# street lamps
LAMP_LIGHTS = []
for i, x in enumerate(range(-50, 360, 22)):
    side = 1 if i % 2 else -1
    def lb(bm, side=side):
        cyl(bm, (0, 0, 4.5), 0.12, 9, 0)
        box(bm, (0, -side * 1.2, 8.9), (0.15, 2.6, 0.15), 0)
        box(bm, (0, -side * 2.4, 8.75), (0.5, 0.9, 0.12), 1)
    o = make_obj(f"Lamp{i}", lb, [M["pole"], M["lamp"]], (x, side * 8.6, 0), group="lamp")
    OBJS.append(o)
    if MODE == "night":
        ld = bpy.data.lights.new(f"LampL{i}", "SPOT"); ld.energy = 2600; ld.spot_size = math.radians(125)
        ld.spot_blend = 0.6; ld.color = (1.0, 0.8, 0.6); ld.shadow_soft_size = 0.3
        lo = bpy.data.objects.new(f"LampL{i}", ld); lo.location = (x, side * (8.6 - 2.4), 8.6)
        sc.collection.objects.link(lo)

# traffic signals at the crossing
for j, (x, y) in enumerate(((110, -9), (130, 9))):
    def tb(bm):
        cyl(bm, (0, 0, 2.8), 0.1, 5.6, 0)
        box(bm, (0, 0, 5.4), (0.45, 0.45, 1.4), 0)
        box(bm, (0.24, 0, 5.8), (0.04, 0.3, 0.3), 1)
    OBJS.append(make_obj(f"Signal{j}", tb, [M["pole"], M["red"]], (x, y, 0), group="lamp"))

# cars (single mesh each)
def car_mesh(bm):
    box(bm, (0, 0, 0.7), (4.5, 1.85, 0.75), 0)
    box(bm, (-0.3, 0, 1.3), (2.4, 1.6, 0.55), 1)
    box(bm, (2.26, 0.62, 0.78), (0.04, 0.35, 0.14), 2); box(bm, (2.26, -0.62, 0.78), (0.04, 0.35, 0.14), 2)
    box(bm, (-2.26, 0.65, 0.85), (0.04, 0.3, 0.12), 3); box(bm, (-2.26, -0.65, 0.85), (0.04, 0.3, 0.12), 3)
    for wx in (1.45, -1.45):
        for wy in (0.85, -0.85):
            cyl(bm, (wx, wy, 0.36), 0.36, 0.28, 4, seg=14, axis="Y")
CARS = []
for i in range(18):
    lane = random.choice((-5.2, -1.8, 1.8, 5.2))
    direction = 1 if lane < 0 else -1
    x0 = random.uniform(-40, 330)
    o = make_obj(f"Car{i}", car_mesh, [random.choice(car_mats), M["glass"], M["head"], M["tail"], M["tire"]], (x0, lane, 0), group="car")
    o.rotation_euler.z = 0 if direction > 0 else math.pi
    CARS.append((o, x0, direction, random.uniform(7, 12)))
    OBJS.append(o)
for i in range(10):     # parked
    side = random.choice((-1, 1))
    o = make_obj(f"Parked{i}", car_mesh, [random.choice(car_mats), M["glass"], M["pole"], M["pole"], M["tire"]], (random.uniform(-30, 330), side * 7.0, 0), group="car")
    o.rotation_euler.z = 0 if side < 0 else math.pi
    OBJS.append(o)

# ---------------------------------------------------------------- drone
def drone_body(bm):
    box(bm, (0, 0, 0), (0.24, 0.11, 0.045), 0)
    box(bm, (0.13, 0, 0.02), (0.05, 0.05, 0.04), 0)                       # FPV camera
    for sx in (1, -1):
        for sy in (1, -1):
            # arms on the diagonals
            d = Vector((sx, sy, 0)).normalized()
            for k in range(6):
                p = d * (0.03 + k * 0.035)
                box(bm, (p.x, p.y, -0.005), (0.04, 0.04, 0.012), 1)
            cyl(bm, (d.x * 0.22, d.y * 0.22, 0.015), 0.022, 0.03, 1, seg=10)
            box(bm, (d.x * 0.13, d.y * 0.13, -0.02), (0.14, 0.02, 0.01), 2 if sx > 0 else 3)
    box(bm, (-0.125, 0, 0.0), (0.012, 0.09, 0.03), 3)
drone = make_obj("Drone", drone_body, [M["dbody"], M["dcarbon"], M["cyan"], M["mag"]], group="drone")
drone.scale = (2.4, 2.4, 2.4)
drone.rotation_mode = "QUATERNION"
props = []
for sx in (1, -1):
    for sy in (1, -1):
        d = Vector((sx, sy, 0)).normalized() * 0.22
        p = make_obj("Prop", lambda bm: cyl(bm, (0, 0, 0), 0.075, 0.003, 0, seg=20), [M["prop"]], (d.x, d.y, 0.035), group="drone")
        p.parent = drone; props.append((p, sx * sy))
if MODE == "night":
    gd = bpy.data.lights.new("DroneGlow", "POINT"); gd.energy = 60; gd.color = (0.3, 0.8, 1.0); gd.shadow_soft_size = 0.2
    go = bpy.data.objects.new("DroneGlow", gd); go.parent = drone; go.location = (0, 0, -0.08); sc.collection.objects.link(go)

# flight: Catmull-Rom through timed waypoints, then attitude from physics
WP = [(-14, 0, 36), (8, 1.5, 22), (34, -2.0, 7.5), (64, 3.0, 4.6), (98, -3.0, 5.6), (132, 2.0, 8.5), (166, -1.0, 13.5), (196, 0.5, 7.0), (224, 0, 6.0)]
WP = [Vector(p) for p in WP]
def cr(t):
    i = min(int(t), len(WP) - 2); s = t - i
    p0 = WP[max(i - 1, 0)] if i > 0 else WP[0] * 2 - WP[1]
    p1, p2 = WP[i], WP[i + 1]
    p3 = WP[i + 2] if i + 2 < len(WP) else WP[-1] * 2 - WP[-2]
    return 0.5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s + (-p0 + 3 * p1 - 3 * p2 + p3) * s ** 3)
N = NIGHT_FRAMES + 4
P = [cr(min((f / FPS), len(WP) - 1.0001)) for f in range(N)]
V = [(P[min(i + 1, N - 1)] - P[max(i - 1, 0)]) * (FPS / 2) for i in range(N)]
A = [(V[min(i + 1, N - 1)] - V[max(i - 1, 0)]) * (FPS / 2) for i in range(N)]
def blur(seq, r=3):
    return [sum(seq[max(0, i - r):i + r + 1], Vector()) / len(seq[max(0, i - r):i + r + 1]) for i in range(len(seq))]
A = blur(A, 4)
G = Vector((0, 0, 9.81))
ROLL = (4.35, 4.95)    # barrel roll window (s)
ROT = []; THR = []
for i in range(N):
    v = V[i]; thrust = A[i] + G + v * v.length * 0.008
    up = thrust.normalized()
    fwd0 = Vector((v.x, v.y, 0)).normalized()
    left = up.cross(fwd0).normalized(); fwd = left.cross(up).normalized()
    m = Matrix((fwd, left, up)).transposed()
    t = i / FPS
    if ROLL[0] < t < ROLL[1]:
        s = (t - ROLL[0]) / (ROLL[1] - ROLL[0]); s = s * s * (3 - 2 * s)
        m = Matrix.Rotation(2 * math.pi * s, 3, fwd) @ m
    ROT.append(m.to_quaternion()); THR.append(thrust.length)
for i in range(1, N):
    if ROT[i].dot(ROT[i - 1]) < 0: ROT[i].negate()

# ---------------------------------------------------------------- cameras
def look(cam_obj, target, roll=0.0):
    d = (target - cam_obj.location)
    cam_obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    cam_obj.rotation_euler.rotate_axis("Z", roll)

hi = bpy.data.objects.new("HighCam", bpy.data.cameras.new("HighCam")); sc.collection.objects.link(hi)
hi.data.lens = 26; hi.location = (-78, 0.5, 52); look(hi, Vector((70, 0, 2)))
ch = bpy.data.objects.new("ChaseCam", bpy.data.cameras.new("ChaseCam")); sc.collection.objects.link(ch)
ch.data.lens = 20; ch.data.clip_start = 0.05; ch.data.clip_end = 2000; hi.data.clip_end = 2000

def shake(t, amp):
    return Vector((math.sin(t * 7.1) * 0.6 + math.sin(t * 13.3 + 1) * 0.4,
                   math.sin(t * 5.7 + 2) * 0.6 + math.sin(t * 11.9) * 0.4,
                   math.sin(t * 6.3 + 4) * 0.6 + math.sin(t * 17.1 + 3) * 0.4)) * amp

if MODE == "night":
    lag = 2
    for f in range(1, NIGHT_FRAMES + 1):
        i = f - 1; sc.frame_set(f)
        drone.location = P[i]; drone.rotation_quaternion = ROT[i]
        drone.keyframe_insert("location", frame=f); drone.keyframe_insert("rotation_quaternion", frame=f)
        j = max(0, i - lag)
        vh = Vector((V[j].x, V[j].y, 0)).normalized()
        c = P[j] - vh * 2.0 + Vector((0, 0, 0.55)) + shake(i / FPS, 0.04)
        ch.location = c
        look(ch, P[i] + V[i].normalized() * 2.5 + Vector((0, 0, 0.15)), roll=-0.25 * (A[i].dot(vh.cross(Vector((0, 0, 1))))) / 15)
        ch.keyframe_insert("location", frame=f); ch.keyframe_insert("rotation_euler", frame=f)
        hi.location = Vector((-78, 0.5, 52)) + shake(i / FPS, 0.12); look(hi, Vector((70, 0, 2)))
        hi.keyframe_insert("location", frame=f); hi.keyframe_insert("rotation_euler", frame=f)
        for o, x0, d, spd in CARS:
            o.location.x = x0 + d * spd * i / FPS; o.keyframe_insert("location", frame=f)
    for p, s in props:
        p.rotation_euler.z = 0; p.keyframe_insert("rotation_euler", index=2, frame=1)
        p.rotation_euler.z = s * NIGHT_FRAMES * 2.35; p.keyframe_insert("rotation_euler", index=2, frame=NIGHT_FRAMES + 1)
    for o in [drone, ch, hi] + [c[0] for c in CARS] + [p for p, _ in props]:
        if o.animation_data:
            for fc in o.animation_data.action.fcurves if hasattr(o.animation_data.action, "fcurves") else []:
                for k in fc.keyframe_points: k.interpolation = "LINEAR"
    # camera switch at frame 25
    m1 = sc.timeline_markers.new("hi", frame=1); m1.camera = hi
    m2 = sc.timeline_markers.new("chase", frame=31); m2.camera = ch
    sc.camera = hi
    # motion data for the sound mix
    motion = []
    for f in range(1, NIGHT_FRAMES + 1):
        i = f - 1
        cam = (hi.matrix_world if f < 31 else None)
        camp = Vector((-78, 0.5, 52)) if f < 31 else (P[max(0, i - lag)] - Vector((V[max(0, i - lag)].x, V[max(0, i - lag)].y, 0)).normalized() * 2.0)
        motion.append({"t": i / FPS, "speed": V[i].length, "thrust": THR[i], "dist": (P[i] - camp).length, "height": P[i].z})
    json.dump(motion, open(os.path.join(OUT, "motion.json"), "w"))

    # world: dark sky with warm city glow at the horizon
    w = bpy.data.worlds.new("Night"); sc.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear(); L = nt.links
    tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sp.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -0.02; mr.inputs["From Max"].default_value = 0.5
    L.new(sp.outputs["Z"], mr.inputs["Value"])
    rp = nt.nodes.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].color = (0.05, 0.03, 0.025, 1); rp.color_ramp.elements[1].color = (0.002, 0.0035, 0.009, 1)
    L.new(mr.outputs[0], rp.inputs["Fac"])
    bg = nt.nodes.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = 1.0
    out = nt.nodes.new("ShaderNodeOutputWorld"); L.new(rp.outputs["Color"], bg.inputs["Color"]); L.new(bg.outputs[0], out.inputs[0])
    # faint moonlight for shape
    mn = bpy.data.lights.new("Moon", "SUN"); mn.energy = 0.06; mn.color = (0.6, 0.7, 1.0); mn.angle = math.radians(2)
    mo = bpy.data.objects.new("Moon", mn); mo.rotation_euler = (math.radians(50), 0, math.radians(140)); sc.collection.objects.link(mo)
    sc.frame_start, sc.frame_end = 1, NIGHT_FRAMES

else:   # ------------------------------------------------ clay build-up
    clay = bpy.data.materials.new("Clay"); clay.use_nodes = True
    cb = clay.node_tree.nodes["Principled BSDF"]
    cb.inputs["Base Color"].default_value = (0.82, 0.8, 0.77, 1); cb.inputs["Roughness"].default_value = 0.7
    sc.view_layers[0].material_override = clay
    w = bpy.data.worlds.new("Studio"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.58, 0.62, 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.8
    sn = bpy.data.lights.new("Sun", "SUN"); sn.energy = 3.5; sn.angle = math.radians(3)
    so = bpy.data.objects.new("Sun", sn); so.rotation_euler = (math.radians(40), math.radians(10), math.radians(-35)); sc.collection.objects.link(so)
    drone.hide_render = True
    for p, _ in props: p.hide_render = True
    sc.camera = hi
    camloc = Vector((-78, 0.5, 52))
    order = {"car": 0, "building": 1, "lamp": 2}
    def dist(o): return (o.location - camloc).length
    near = sorted([o for o in OBJS if o["group"] in ("car",)], key=dist)
    blds = sorted([o for o in OBJS if o["group"] == "building"], key=dist)
    lamps = sorted([o for o in OBJS if o["group"] == "lamp"], key=dist)
    seq = near + blds + lamps
    start, span = 4, 66
    FALL = 9
    for k, o in enumerate(seq):
        f0 = start + int(span * (k / len(seq)))
        rest = o.location.copy()
        o.hide_render = True; o.keyframe_insert("hide_render", frame=1)
        o.hide_render = False; o.keyframe_insert("hide_render", frame=f0)
        hgt = 50 if o["group"] != "building" else 70
        for j in range(FALL + 1):
            s = j / FALL
            o.location = rest + Vector((0, 0, hgt * (1 - s * s)))
            o.keyframe_insert("location", frame=f0 + j)
        o.location = rest + Vector((0, 0, 0.6)); o.keyframe_insert("location", frame=f0 + FALL + 1)
        o.location = rest; o.keyframe_insert("location", frame=f0 + FALL + 3)
    hi.location = camloc; look(hi, Vector((70, 0, 2)))
    sc.frame_start, sc.frame_end = 1, CLAY_FRAMES
    json.dump([start + int(span * (k / len(seq))) + FALL for k in range(len(seq))], open(os.path.join(OUT, "landings.json"), "w"))

# ---------------------------------------------------------------- render settings
r = sc.render
r.engine = "CYCLES"; sc.cycles.device = "CPU"
r.resolution_x, r.resolution_y, r.resolution_percentage = 960, 540, 100
sc.cycles.samples = int(os.environ.get("SAMPLES", "32")); sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.05
sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transparent_max_bounces = 4
sc.cycles.use_light_tree = True
r.use_motion_blur = MODE == "night"; r.motion_blur_shutter = 0.25
r.use_persistent_data = True
try:
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    sc.view_settings.view_transform = "AgX"
sc.view_settings.exposure = 0.0 if MODE == "night" else 0.0
r.image_settings.file_format = "PNG"
r.threads_mode = "AUTO"

def setcam(f):
    sc.camera = hi if (MODE == "clay" or f < 31) else ch
args = sys.argv[3:]
if args and args[0] == "--still":
    for f in [int(x) for x in args[1].split(",")]:
        sc.frame_set(f); setcam(f); r.filepath = os.path.join(OUT, f"still_{MODE}_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
elif args:
    a, b = int(args[0]), int(args[1])
    for f in range(a, b + 1):
        path = os.path.join(OUT, f"{MODE}_{f:04d}.png")
        if os.path.exists(path): continue
        sc.frame_set(f); setcam(f); r.filepath = path
        bpy.ops.render.render(write_still=True)
