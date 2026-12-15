# Sunset pickup football, built in Blender (bpy) with Cycles.
# Real sky: Poly Haven "plains_sunset" (CC0). Everything else is procedural:
# players = skin-modifier bodies on a real armature with a procedural run cycle,
# grass = hair strands, ball, goal with a net. Camera low on the grass, looking into the sun.
# usage: python scene.py HDRI OUTDIR --still f1,f2 | A B   (env: RES=1920x1080 SAMPLES=32)
import bpy, bmesh, math, random, sys, os, json
from mathutils import Vector, Matrix, Quaternion, Euler

HDRI, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
os.makedirs(OUT, exist_ok=True)
FPS, NF = 24, 156
RX, RY = [int(v) for v in os.environ.get("RES", "1920x1080").split("x")]
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, NF

def new_mat(name, col, rough=0.5, sss=0.0, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.2)
        b.inputs["Subsurface Scale"].default_value = 0.01
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
    return m, b

def link(o):
    sc.collection.objects.link(o); return o

# ------------------------------------------------------------------ world (real sunset sky)
SUN_ROT = math.radians(-106.5)      # turns the HDRI so the sun sits at +Y
w = bpy.data.worlds.new("Sunset"); sc.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear(); L = nt.links
tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
mp.inputs["Rotation"].default_value = (0, 0, SUN_ROT)
L.new(tc.outputs["Generated"], mp.inputs["Vector"])
env = nt.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(HDRI)
env.image.colorspace_settings.name = "sRGB"
L.new(mp.outputs[0], env.inputs["Vector"])
lp = nt.nodes.new("ShaderNodeLightPath")
cam_bg = nt.nodes.new("ShaderNodeBackground"); cam_bg.inputs["Strength"].default_value = 1.25
lit_bg = nt.nodes.new("ShaderNodeBackground"); lit_bg.inputs["Strength"].default_value = 0.35
gam = nt.nodes.new("ShaderNodeGamma"); gam.inputs[1].default_value = 1.7
L.new(env.outputs[0], gam.inputs[0]); L.new(gam.outputs[0], cam_bg.inputs[0]); L.new(env.outputs[0], lit_bg.inputs[0])
mix = nt.nodes.new("ShaderNodeMixShader")
L.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); L.new(lit_bg.outputs[0], mix.inputs[1]); L.new(cam_bg.outputs[0], mix.inputs[2])
out = nt.nodes.new("ShaderNodeOutputWorld"); L.new(mix.outputs[0], out.inputs[0])

sun = bpy.data.lights.new("Sun", "SUN"); sun.energy = 4.5; sun.color = (1.0, 0.62, 0.32); sun.angle = math.radians(0.8)
so = link(bpy.data.objects.new("Sun", sun)); so.rotation_euler = (math.radians(-85.5), 0, 0)

# ------------------------------------------------------------------ ground
gm, gb = new_mat("Ground", (0.2, 0.12, 0.06), 0.9)
gnt = gm.node_tree; GL = gnt.links
gtc = gnt.nodes.new("ShaderNodeTexCoord")
n1 = gnt.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 0.35; n1.inputs["Detail"].default_value = 10
n2 = gnt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 14; n2.inputs["Detail"].default_value = 12
GL.new(gtc.outputs["Object"], n1.inputs["Vector"]); GL.new(gtc.outputs["Object"], n2.inputs["Vector"])
ramp = gnt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.42; ramp.color_ramp.elements[0].color = (0.16, 0.075, 0.035, 1)   # red dirt
ramp.color_ramp.elements[1].position = 0.6; ramp.color_ramp.elements[1].color = (0.36, 0.24, 0.11, 1)     # dry grass
GL.new(n1.outputs["Fac"], ramp.inputs["Fac"])
mm = gnt.nodes.new("ShaderNodeMix"); mm.data_type = "RGBA"; mm.blend_type = "MULTIPLY"; mm.inputs["Factor"].default_value = 0.5
GL.new(ramp.outputs["Color"], mm.inputs["A"]); GL.new(n2.outputs["Color"], mm.inputs["B"])
GL.new(mm.outputs[2], gb.inputs["Base Color"])
bump = gnt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.4; bump.inputs["Distance"].default_value = 0.02
GL.new(n2.outputs["Fac"], bump.inputs["Height"]); GL.new(bump.outputs[0], gb.inputs["Normal"])

bpy.ops.mesh.primitive_plane_add(size=3000); ground = bpy.context.object; ground.data.materials.append(gm)
# grass patch with hair strands around the action
bpy.ops.mesh.primitive_plane_add(size=1); patch = bpy.context.object
patch.scale = (44, 40, 1); patch.location = (0, 2, 0.002)
bpy.ops.object.transform_apply(scale=True)
patch.data.materials.append(gm)
dens = patch.vertex_groups.new(name="dens")
bm = bmesh.new(); bm.from_mesh(patch.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=40, use_grid_fill=True); bm.to_mesh(patch.data); bm.free()
for v in patch.data.vertices:
    co = v.co
    # denser in front of the camera, patchy everywhere (bald dirt spots like a real pickup pitch)
    base = 0.55 + 0.45 * math.sin(co.x * 0.37 + 1.3) * math.cos(co.y * 0.29)
    near = 1.0 if co.y < -6 else 0.8
    if co.y < -9.3: near = 0.0
    dens.add([v.index], 0.0 if near == 0 else max(0.05, min(1.0, base * near + random.uniform(-0.25, 0.25))), "REPLACE")
gmat, gbs = new_mat("Grass", (0.42, 0.29, 0.12), 0.55, sheen=0.3)
gbs.inputs["Subsurface Weight"].default_value = 0.0
gtc2 = gmat.node_tree.nodes.new("ShaderNodeHairInfo")
gr = gmat.node_tree.nodes.new("ShaderNodeValToRGB")
gr.color_ramp.elements[0].color = (0.22, 0.16, 0.07, 1); gr.color_ramp.elements[1].color = (0.55, 0.42, 0.2, 1)
gmat.node_tree.links.new(gtc2.outputs["Random"], gr.inputs["Fac"]); gmat.node_tree.links.new(gr.outputs["Color"], gbs.inputs["Base Color"])
gbs.inputs["Transmission Weight"].default_value = 0.0
patch.data.materials.append(gmat)
ps = patch.modifiers.new("grass", "PARTICLE_SYSTEM").particle_system
pset = ps.settings; pset.type = "HAIR"; pset.count = int(os.environ.get("GRASS", "90000"))
pset.hair_length = 0.13; pset.use_advanced_hair = True
pset.material_slot = "Grass"
ps.vertex_group_density = "dens"; ps.vertex_group_length = "dens"
pset.child_type = "INTERPOLATED"; pset.child_percent = 6 if not os.environ.get("FAST") else 1
pset.rendered_child_count = 6 if not os.environ.get("FAST") else 1
pset.child_length = 1.0; pset.child_length_threshold = 0.3
pset.clump_factor = 0.4; pset.roughness_1 = 0.05; pset.roughness_endpoint = 0.04; pset.roughness_2 = 0.03
pset.length_random = 0.7
pset.factor_random = 0.35
pset.root_radius = 0.0018; pset.tip_radius = 0.0002; pset.radius_scale = 1.0
pset.display_step = 3; pset.render_step = 3
pset.brownian_factor = 0.02
pset.hair_length = 0.16
pset.use_rotations = True; pset.phase_factor_random = 2.0

# ------------------------------------------------------------------ ball
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.11, segments=48, ring_count=24); ball = bpy.context.object
bpy.ops.object.shade_smooth()
bm_, bb = new_mat("Ball", (0.85, 0.83, 0.8), 0.45)
vor = bm_.node_tree.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 3.2
vor.feature = "DISTANCE_TO_EDGE"
btc = bm_.node_tree.nodes.new("ShaderNodeTexCoord"); bm_.node_tree.links.new(btc.outputs["Object"], vor.inputs["Vector"])
br = bm_.node_tree.nodes.new("ShaderNodeValToRGB"); br.color_ramp.elements[0].position = 0.03
br.color_ramp.elements[0].color = (0.03, 0.03, 0.03, 1); br.color_ramp.elements[1].position = 0.045; br.color_ramp.elements[1].color = (0.85, 0.83, 0.8, 1)
bm_.node_tree.links.new(vor.outputs["Distance"], br.inputs["Fac"]); bm_.node_tree.links.new(br.outputs["Color"], bb.inputs["Base Color"])
ball.data.materials.append(bm_)
ball.rotation_mode = "QUATERNION"

# ------------------------------------------------------------------ goal with net
GOAL = Vector((8.6, 7.0, 0))
pm, _ = new_mat("Post", (0.85, 0.85, 0.83), 0.35)
def cyl(p0, p1, r, mat):
    d = Vector(p1) - Vector(p0)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=16, location=(Vector(p0) + Vector(p1)) / 2)
    o = bpy.context.object; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("Z", "Y")
    o.data.materials.append(mat); return o
# goal faces -X (the attackers come from the left); mouth along Y
gw, gh, gd = 5.0, 2.0, 1.4
for s in (-1, 1):
    cyl(GOAL + Vector((0, s * gw / 2, 0)), GOAL + Vector((0, s * gw / 2, gh)), 0.05, pm)
    cyl(GOAL + Vector((0, s * gw / 2, gh)), GOAL + Vector((gd, s * gw / 2, 0)), 0.025, pm)
cyl(GOAL + Vector((0, -gw / 2, gh)), GOAL + Vector((0, gw / 2, gh)), 0.05, pm)
nm, nb = new_mat("Net", (0.8, 0.8, 0.8), 0.6)
def net_plane(verts):
    me = bpy.data.meshes.new("net"); me.from_pydata(verts, [], [list(range(len(verts)))]); o = link(bpy.data.objects.new("net", me))
    bm2 = bmesh.new(); bm2.from_mesh(me); bmesh.ops.subdivide_edges(bm2, edges=bm2.edges[:], cuts=24, use_grid_fill=True); bm2.to_mesh(me); bm2.free()
    wf = o.modifiers.new("wf", "WIREFRAME"); wf.thickness = 0.008; wf.use_replace = True
    o.data.materials.append(nm); return o
G = GOAL
net_plane([G + Vector((0, -gw / 2, gh)), G + Vector((0, gw / 2, gh)), G + Vector((gd, gw / 2, 0)), G + Vector((gd, -gw / 2, 0))])
for s in (-1, 1):
    me = bpy.data.meshes.new("side"); me.from_pydata([G + Vector((0, s * gw / 2, 0)), G + Vector((0, s * gw / 2, gh)), G + Vector((gd, s * gw / 2, 0))], [], [[0, 1, 2]])
    o = link(bpy.data.objects.new("side", me)); bm2 = bmesh.new(); bm2.from_mesh(me)
    bmesh.ops.subdivide_edges(bm2, edges=bm2.edges[:], cuts=14, use_grid_fill=True); bm2.to_mesh(me); bm2.free()
    wf = o.modifiers.new("wf", "WIREFRAME"); wf.thickness = 0.008; wf.use_replace = True; o.data.materials.append(nm)

# a few cones and a water bottle at the side of the pitch
cm, _ = new_mat("Cone", (0.9, 0.25, 0.03), 0.5)
for (x, y) in ((-6.5, 7.5), (-2.0, 8.2), (3.2, -3.6)):
    bpy.ops.mesh.primitive_cone_add(radius1=0.12, radius2=0.02, depth=0.28, location=(x, y, 0.14)); bpy.context.object.data.materials.append(cm)

# ------------------------------------------------------------------ people
SKIN = [(0.32, 0.17, 0.1), (0.55, 0.33, 0.2), (0.2, 0.1, 0.06), (0.62, 0.4, 0.28)]
J = {  # joint: (position, radius)  model faces +X, left is +Y
    "pelvis": ((0, 0, 0.98), 0.14), "spine": ((0.0, 0, 1.17), 0.135), "chest": ((0.01, 0, 1.36), 0.15),
    "neck": ((0.0, 0, 1.53), 0.055), "head": ((0.01, 0, 1.64), 0.1), "top": ((0.0, 0, 1.76), 0.085),
    "shL": ((0, 0.2, 1.44), 0.06), "elL": ((0, 0.23, 1.16), 0.045), "wrL": ((0.0, 0.235, 0.92), 0.034), "hdL": ((0.0, 0.235, 0.84), 0.04),
    "shR": ((0, -0.2, 1.44), 0.06), "elR": ((0, -0.23, 1.16), 0.045), "wrR": ((0.0, -0.235, 0.92), 0.034), "hdR": ((0.0, -0.235, 0.84), 0.04),
    "hpL": ((0, 0.095, 0.93), 0.085), "knL": ((0.01, 0.1, 0.52), 0.056), "anL": ((0, 0.1, 0.09), 0.04), "toL": ((0.17, 0.1, 0.03), 0.042),
    "hpR": ((0, -0.095, 0.93), 0.085), "knR": ((0.01, -0.1, 0.52), 0.056), "anR": ((0, -0.1, 0.09), 0.04), "toR": ((0.17, -0.1, 0.03), 0.042),
}
EDGES = [("pelvis", "spine"), ("spine", "chest"), ("chest", "neck"), ("neck", "head"), ("head", "top"),
         ("chest", "shL"), ("shL", "elL"), ("elL", "wrL"), ("wrL", "hdL"), ("chest", "shR"), ("shR", "elR"), ("elR", "wrR"), ("wrR", "hdR"),
         ("pelvis", "hpL"), ("hpL", "knL"), ("knL", "anL"), ("anL", "toL"), ("pelvis", "hpR"), ("hpR", "knR"), ("knR", "anR"), ("anR", "toR")]
BONES = {  # bone: (head joint, tail joint, parent)
    "root": ("pelvis", "spine", None), "chest": ("spine", "chest", "root"), "neck": ("chest", "neck", "chest"), "head": ("neck", "top", "neck"),
    "upL": ("shL", "elL", "chest"), "loL": ("elL", "hdL", "upL"), "upR": ("shR", "elR", "chest"), "loR": ("elR", "hdR", "upR"),
    "thL": ("hpL", "knL", "root"), "shinL": ("knL", "anL", "thL"), "ftL": ("anL", "toL", "shinL"),
    "thR": ("hpR", "knR", "root"), "shinR": ("knR", "anR", "thR"), "ftR": ("anR", "toR", "shinR"),
}
CLOTH = {"root": 1, "chest": 0, "upL": 0, "upR": 0, "thL": 1, "thR": 1, "shinL": 3, "shinR": 3, "ftL": 4, "ftR": 4}

def seg_dist(p, a, b):
    ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * t)).length, t

def make_person(name, shirt, shorts, skin, height=1.0, build=1.0):
    P = {k: Vector(v[0]) for k, v in J.items()}
    me = bpy.data.meshes.new(name); keys = list(J)
    me.from_pydata([P[k] for k in keys], [(keys.index(a), keys.index(b)) for a, b in EDGES], [])
    o = link(bpy.data.objects.new(name, me))
    sk = o.modifiers.new("skin", "SKIN"); sk.use_smooth_shade = True
    for i, k in enumerate(keys):
        r = J[k][1] * (build if k in ("pelvis", "spine", "chest", "shL", "shR", "hpL", "hpR") else 1.0)
        sv = me.skin_vertices[0].data[i]; sv.radius = (r, r * (1.25 if k in ("chest", "spine", "pelvis") else 1.0))
        if k == "pelvis": sv.use_root = True
    sub = o.modifiers.new("sub", "SUBSURF"); sub.levels = 2; sub.render_levels = 2
    dg = bpy.context.evaluated_depsgraph_get()
    body = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o); o = link(bpy.data.objects.new(name, body))
    for mt in (shirt, shorts, skin, new_mat(name + "sock", (0.75, 0.75, 0.72), 0.8)[0], new_mat(name + "shoe", (0.05, 0.05, 0.05), 0.4)[0], HAIR):
        body.materials.append(mt)
    # material index 2 = skin; head/neck/forearms/knees = skin
    arm = bpy.data.armatures.new(name + "_rig"); ao = link(bpy.data.objects.new(name + "_rig", arm))
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode="EDIT")
    for bn, (h, t, par) in BONES.items():
        eb = arm.edit_bones.new(bn); eb.head = P[h]; eb.tail = P[t]
        if par: eb.parent = arm.edit_bones[par]; eb.use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    segs = {bn: (P[h], P[t]) for bn, (h, t, _) in BONES.items()}
    groups = {bn: o.vertex_groups.new(name=bn) for bn in BONES}
    for v in body.vertices:
        ds = sorted(((seg_dist(v.co, *segs[bn])[0], bn) for bn in BONES))
        d0, b0 = ds[0]; d1, b1 = ds[1]
        w0 = 1.0; w1 = max(0.0, 1.0 - (d1 - d0) / 0.035) * 0.5
        groups[b0].add([v.index], w0, "REPLACE")
        if w1 > 0: groups[b1].add([v.index], w1, "REPLACE")
    for poly in body.polygons:
        c = poly.center; d, bn = min((seg_dist(c, *segs[b])[0], b) for b in BONES)
        mi = CLOTH.get(bn, 2)
        if bn == "shinL" or bn == "shinR":
            mi = 3 if c.z < 0.42 else 2
        if bn in ("upL", "upR"):
            mi = 0 if seg_dist(c, *segs[bn])[1] < 0.55 else 2
        if bn in ("thL", "thR"):
            mi = 1 if c.z > 0.62 else 2
        if bn in ("head", "neck") and (c.z > 1.68 or (c.x < -0.02 and c.z > 1.6)):
            mi = 5
        poly.material_index = mi
        poly.use_smooth = True
    mod = o.modifiers.new("arm", "ARMATURE"); mod.object = ao; o.parent = ao
    ao.scale = (height, height, height)
    for pb in ao.pose.bones: pb.rotation_mode = "QUATERNION"
    return ao

def set_pose(ao, rots):
    """rots: bone -> armature-space Quaternion delta (relative to parent)."""
    for bn, q in rots.items():
        B = ao.data.bones[bn].matrix_local.to_3x3()
        ao.pose.bones[bn].rotation_quaternion = (B.inverted() @ q.to_matrix() @ B).to_quaternion()

def qy(a): return Quaternion((0, 1, 0), a)
def qx(a): return Quaternion((1, 0, 0), a)
def qz(a): return Quaternion((0, 0, 1), a)

def run_pose(p, amt, lean, kick=None):
    """p = gait phase, amt = 0 (standing) .. 1 (sprint)."""
    sL, sR = math.sin(p), math.sin(p + math.pi)
    def knee(s_phase):
        return 0.12 + amt * (0.35 + 0.95 * max(0.0, math.sin(s_phase + 1.9)) ** 1.4)
    r = {
        "chest": qy(lean * 0.6) @ qz(0.12 * amt * math.sin(p)),
        "root": qy(lean * 0.4) @ qz(-0.1 * amt * math.sin(p)),
        "head": qy(-lean * 0.7),
        "thL": qy(-0.62 * amt * sL), "thR": qy(-0.62 * amt * sR),
        "shinL": qy(knee(p)), "shinR": qy(knee(p + math.pi)),
        "ftL": qy(-0.15 * amt * max(0, -sL)), "ftR": qy(-0.15 * amt * max(0, -sR)),
        "upL": qy(0.65 * amt * sL) @ qx(0.12 + 0.05 * amt), "upR": qy(0.65 * amt * sR) @ qx(-0.12 - 0.05 * amt),
        "loL": qy(-(0.35 + 1.05 * amt) - 0.25 * amt * sL), "loR": qy(-(0.35 + 1.05 * amt) - 0.25 * amt * sR),
    }
    if kick is not None:     # right-foot strike; kick in -1..1 around contact (0)
        k = kick
        th = -0.9 * math.sin(math.pi * (k + 1) / 2) if k < 0 else 1.25 * math.sin(math.pi * min(k, 1) / 2) * (1 - 0.6 * max(0, k - 0.5))
        r["thR"] = qy(-th) if k >= 0 else qy(-th * -1 * 0.0 + 0.7 * math.sin(math.pi * (k + 1) / 2))
        r["shinR"] = qy(1.5 * math.sin(math.pi * (k + 1) / 2) if k < 0 else 0.15 + 0.4 * max(0, k - 0.3))
        r["upL"] = qy(-0.6) @ qx(0.6); r["upR"] = qy(0.5) @ qx(-0.5)
        r["chest"] = qy(-0.15 if k > 0 else 0.15)
        r["thL"] = qy(0.05); r["shinL"] = qy(0.25)
    return r

# ------------------------------------------------------------------ choreography
def lerpv(a, b, s): return a + (b - a) * s
def smooth(s): s = max(0, min(1, s)); return s * s * (3 - 2 * s)
def path_fn(keys):
    """keys: list of (t, (x,y)); Catmull-Rom position in time."""
    ks = [(t, Vector((x, y, 0))) for t, (x, y) in keys]
    def f(t):
        if t <= ks[0][0]: return ks[0][1].copy()
        if t >= ks[-1][0]: return ks[-1][1].copy()
        for i in range(len(ks) - 1):
            if ks[i][0] <= t <= ks[i + 1][0]:
                p0 = ks[max(0, i - 1)][1]; p1 = ks[i][1]; p2 = ks[i + 1][1]; p3 = ks[min(len(ks) - 1, i + 2)][1]
                s = (t - ks[i][0]) / (ks[i + 1][0] - ks[i][0])
                return 0.5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s + (-p0 + 3 * p1 - 3 * p2 + p3) * s ** 3)
    return f

T_PASS, T_RECV, T_SHOT = 2.35, 3.35, 4.45
A = path_fn([(0, (-10.5, 0.6)), (1.2, (-6.6, 0.2)), (2.35, (-3.2, 0.7)), (3.3, (-1.8, 1.9)), (6.5, (0.5, 4.6))])
Bp = path_fn([(0, (3.5, 4.8)), (1.6, (2.6, 3.2)), (3.35, (1.6, 1.6)), (4.45, (3.6, 2.6)), (5.2, (4.4, 3.3)), (6.5, (5.2, 3.4))])
D1 = path_fn([(0, (-4.5, 3.0)), (1.5, (-5.2, 1.8)), (2.5, (-4.0, 1.4)), (3.6, (-0.6, 1.9)), (5.0, (1.8, 3.0)), (6.5, (3.2, 3.6))])
D2 = path_fn([(0, (1.0, -1.2)), (2.0, (-0.6, -0.4)), (3.4, (0.8, 0.6)), (4.6, (2.6, 1.6)), (6.5, (3.8, 2.4))])
GK = path_fn([(0, (8.2, 6.0)), (3.4, (8.0, 5.4)), (4.6, (8.0, 6.2)), (6.5, (8.1, 6.4))])
F1 = path_fn([(0, (-8.5, 9.5)), (3.0, (-3.5, 10.5)), (6.5, (1.0, 11.0))])
F2 = path_fn([(0, (-2.0, 12.5)), (6.5, (4.5, 13.0))])

people = [
    ("A", A, (0.55, 0.06, 0.04), (0.04, 0.04, 0.05), 0, 1.0, 1.0, "kickL"),
    ("B", Bp, (0.55, 0.06, 0.04), (0.04, 0.04, 0.05), 2, 1.03, 1.05, "shot"),
    ("D1", D1, (0.05, 0.12, 0.35), (0.85, 0.85, 0.85), 1, 0.98, 1.0, None),
    ("D2", D2, (0.05, 0.12, 0.35), (0.85, 0.85, 0.85), 3, 1.04, 1.1, None),
    ("GK", GK, (0.12, 0.45, 0.12), (0.04, 0.04, 0.05), 2, 1.0, 1.1, "keeper"),
    ("F1", F1, (0.55, 0.06, 0.04), (0.04, 0.04, 0.05), 1, 0.97, 0.95, None),
    ("F2", F2, (0.05, 0.12, 0.35), (0.85, 0.85, 0.85), 0, 1.01, 1.0, None),
]
HAIR = new_mat('Hair', (0.015, 0.01, 0.008), 0.45, sheen=0.5)[0]
skin_mats = [new_mat(f"Skin{i}", c, 0.5, sss=0.25)[0] for i, c in enumerate(SKIN)]
rigs = []
for name, fn, shirt, shorts, sk, h, bld, role in people:
    rigs.append((make_person(name, new_mat(name + "shirt", shirt, 0.8, sheen=0.4)[0], new_mat(name + "shorts", shorts, 0.75, sheen=0.3)[0], skin_mats[sk], h, bld), fn, role, h))

# ball path
def ball_pos(t):
    if t < T_PASS:      # dribble: ahead of A's feet, little touches
        p = A(t + 0.18); touch = abs(math.sin(t * math.pi * 1.6))
        return p + Vector((0, 0, 0.11 + 0.05 * touch))
    if t < T_RECV:      # ground pass to B, slowing down
        s = (t - T_PASS) / (T_RECV - T_PASS); s = 1 - (1 - s) ** 1.6
        a = A(T_PASS + 0.18); b = Bp(T_RECV) + Vector((0.35, -0.25, 0))
        return lerpv(a, b, s) + Vector((0, 0, 0.11))
    if t < T_SHOT:      # B's touch and carry
        p = Bp(t + 0.2); return p + Vector((0.05, -0.18, 0.11))
    s = (t - T_SHOT); a = Bp(T_SHOT + 0.2) + Vector((0.05, -0.18, 0.11))
    target = GOAL + Vector((0.6, 1.4, 1.3)); fl = 0.55
    if s < fl:
        u = s / fl; p = lerpv(a, target, u); p.z = a.z + (target.z - a.z) * u + 1.1 * math.sin(math.pi * u) * 0.6
        return p
    # in the net: drop and settle
    u = min(1.0, (s - fl) / 0.6); p = target + Vector((0.5 * u, 0.2 * u, 0)); p.z = max(0.11, target.z - 1.2 * u * u)
    return p

# camera: low on the grass, slow lateral move, looking into the sun
cam = link(bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")))
cam.data.lens = 42; cam.data.sensor_width = 36
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 2.2
sc.camera = cam
focus = link(bpy.data.objects.new("Focus", None)); cam.data.dof.focus_object = focus

def shake(t):
    return Vector((math.sin(t * 1.9) * 0.6 + math.sin(t * 4.3 + 1) * 0.25, 0, math.sin(t * 2.3 + 2) * 0.5 + math.sin(t * 5.1) * 0.2)) * 0.025

prev_dir = {}
for f in range(1, NF + 1):
    t = (f - 1) / FPS
    for ao, fn, role, h in rigs:
        p = fn(t); v = (fn(t + 0.04) - fn(t - 0.04)) / 0.08
        spd = v.length
        if spd > 0.4: d = math.atan2(v.y, v.x)
        else: d = prev_dir.get(ao.name, math.atan2((ball_pos(t) - p).y, (ball_pos(t) - p).x))
        if role == "keeper": d = math.atan2((ball_pos(t) - p).y, (ball_pos(t) - p).x)
        pd = prev_dir.get(ao.name, d); dd = (d - pd + math.pi) % (2 * math.pi) - math.pi
        d = pd + dd * 0.25; prev_dir[ao.name] = d
        amt = max(0.0, min(1.0, spd / 5.5)); phase_rate = 2 * math.pi * (1.5 + 0.9 * amt)
        ao["phase"] = ao.get("phase", random.uniform(0, 6)) + phase_rate / FPS
        kick = None
        if role == "kickL" and abs(t - T_PASS) < 0.35: kick = (t - T_PASS) / 0.35
        if role == "shot" and abs(t - T_SHOT) < 0.4: kick = (t - T_SHOT) / 0.4
        if role == "keeper":
            amt = 0.15; lean = 0.25
        lean = 0.12 + 0.25 * amt
        bob = 0.035 * amt * abs(math.cos(ao["phase"]))
        ao.location = p + Vector((0, 0, bob * h - 0.04 * amt * h)); ao.rotation_euler = (0, 0, d)
        if role == "keeper" and t > T_SHOT + 0.15:      # keeper dives to his right
            s = smooth((t - T_SHOT - 0.15) / 0.5)
            ao.rotation_euler = (math.radians(-80) * s, 0, d); ao.location = p + Vector((0, 0.9 * s, 0.35 * math.sin(math.pi * min(s, 1)) ))
        set_pose(ao, run_pose(ao["phase"], amt, lean, kick))
        ao.keyframe_insert("location", frame=f); ao.keyframe_insert("rotation_euler", frame=f)
        for pb in ao.pose.bones: pb.keyframe_insert("rotation_quaternion", frame=f)
    bp = ball_pos(t); ball.location = bp; ball.keyframe_insert("location", frame=f)
    vb = (ball_pos(t + 0.02) - ball_pos(t - 0.02)) / 0.04
    if vb.length > 0.05:
        axis = Vector((0, 0, 1)).cross(vb).normalized()
        ball.rotation_quaternion = Quaternion(axis, vb.length / FPS / 0.11) @ ball.rotation_quaternion
    ball.keyframe_insert("rotation_quaternion", frame=f)
    # camera: dolly right with the play, tiny handheld drift
    cx = -4.2 + 6.6 * smooth(t / 6.5)
    cam.location = Vector((cx, -11.5, 0.55)) + shake(t)
    tgt = lerpv(Vector((-5.5, 1.0, 1.05)), Vector((4.5, 3.6, 1.15)), smooth(t / 6.5))
    cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
    focus.location = bp if t < T_SHOT + 0.3 else Bp(t) + Vector((0, 0, 1.0)); focus.keyframe_insert("location", frame=f)

# ------------------------------------------------------------------ render
r = sc.render; r.engine = "CYCLES"; sc.cycles.device = "CPU"
r.resolution_x, r.resolution_y, r.resolution_percentage = RX, RY, 100
sc.cycles.samples = int(os.environ.get("SAMPLES", "32")); sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.04
sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
r.use_motion_blur = True; r.motion_blur_shutter = 0.5
r.use_persistent_data = True
sc.view_settings.view_transform = "AgX"
try: sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass
sc.view_settings.exposure = float(os.environ.get("EXPOSURE", "0.0"))
r.image_settings.file_format = "PNG"; r.image_settings.color_depth = "16"

args = sys.argv[3:]
if args[0] == "--still":
    for f in [int(x) for x in args[1].split(",")]:
        sc.frame_set(f); r.filepath = os.path.join(OUT, f"still_{f:04d}.png"); bpy.ops.render.render(write_still=True)
else:
    for f in range(int(args[0]), int(args[1]) + 1):
        pth = os.path.join(OUT, f"f_{f:04d}.png")
        if os.path.exists(pth): continue
        sc.frame_set(f); r.filepath = pth; bpy.ops.render.render(write_still=True)
