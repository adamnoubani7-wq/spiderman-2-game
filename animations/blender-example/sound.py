# Sound designed from the motion (blender-film skill, step 8), synthesised - no samples needed.
# usage: python sound.py FRAMES_DIR OUT.wav
import json, sys, numpy as np, wave, os
D, OUT = sys.argv[1], sys.argv[2]
SR, FPS = 48000, 24
CLAY_S = 84 / FPS; WIPE = 0.25; NIGHT0 = CLAY_S - WIPE
motion = json.load(open(os.path.join(D, "motion.json")))
lands = json.load(open(os.path.join(D, "landings.json")))
TOTAL = NIGHT0 + len(motion) / FPS + 0.6
n = int(TOTAL * SR); t = np.arange(n) / SR
rng = np.random.default_rng(3)
L = np.zeros(n); R = np.zeros(n)

def lp(x, a):          # one-pole low-pass, a in (0,1): higher = darker
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = a * acc + (1 - a) * x[i]; y[i] = acc
    return y
def env_at(times, vals):
    return np.interp(t, times, vals, left=vals[0], right=vals[-1])

# --- clay: soft thuds as pieces land, getting denser
for k, f in enumerate(lands):
    t0 = f / FPS; i0 = int(t0 * SR); m = int(0.25 * SR)
    if i0 + m >= n: continue
    tt = np.arange(m) / SR
    f0 = rng.uniform(55, 90)
    th = np.sin(2 * np.pi * f0 * tt * (1 - 0.3 * tt)) * np.exp(-tt * 22) * 0.10
    pan = rng.uniform(-0.6, 0.6)
    L[i0:i0 + m] += th * (1 - pan) / 2 * 2; R[i0:i0 + m] += th * (1 + pan) / 2 * 2
room = lp(rng.normal(0, 1, n), 0.995) * 0.6
fade_room = np.clip((NIGHT0 + 0.3 - t) / 0.3, 0, 1)
L += room * fade_room * 0.08; R += room * fade_room * 0.08

# --- whoosh into the wipe
w0 = NIGHT0 - 0.45; wl = 0.9
mask = (t > w0) & (t < w0 + wl)
x = (t[mask] - w0) / wl
noise = rng.normal(0, 1, mask.sum())
sw = lp(noise, 0.9) * np.sin(np.pi * x) ** 2 * 0.5
L[mask] += sw; R[mask] += sw

# --- night: city ambience (low rumble + distant traffic hiss), fades in at the wipe
city_on = np.clip((t - NIGHT0) / 0.4, 0, 1)
rum = lp(rng.normal(0, 1, n), 0.998) * 2.0
hiss = lp(rng.normal(0, 1, n), 0.97) * 0.25
L += (rum + hiss) * city_on * 0.18; R += (lp(rng.normal(0, 1, n), 0.998) * 2.0 + hiss) * city_on * 0.18

# --- drone motors: pitch from thrust, loudness from distance, wind from speed
mt = np.array([NIGHT0 + m["t"] for m in motion])
thr = np.array([m["thrust"] for m in motion]); spd = np.array([m["speed"] for m in motion]); dist = np.array([m["dist"] for m in motion])
freq = env_at(mt, 150 + thr * 7.0)
gain = env_at(mt, 1.0 / np.maximum(dist, 2.0) ** 0.9)
on = (t >= NIGHT0) & (t <= mt[-1] + 0.05)
ph = np.cumsum(2 * np.pi * freq / SR)
motor = (np.sin(ph) + 0.55 * np.sin(2 * ph + 0.3) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4.02 * ph)) * (1 + 0.25 * np.sin(2 * np.pi * 31 * t))
buzz = lp(rng.normal(0, 1, n), 0.6) * 0.5
d = (motor * 0.5 + buzz) * gain * on * 0.9
L += d; R += d
wind = lp(rng.normal(0, 1, n), 0.93) * env_at(mt, (spd / 35.0) ** 2) * on * 0.35
L += wind; R += lp(rng.normal(0, 1, n), 0.93) * env_at(mt, (spd / 35.0) ** 2) * on * 0.35

# end fade
fo = np.clip((TOTAL - t) / 0.6, 0, 1); L *= fo; R *= fo
st = np.stack([L, R], 1); st /= max(1e-6, np.abs(st).max()) / 0.8
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print("ok", TOTAL)
