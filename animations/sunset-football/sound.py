# Ambience + score for the sunset football shot, synthesised (no samples).
# usage: python sound.py OUT.wav
import sys, wave, numpy as np
OUT = sys.argv[1]
SR = 48000; DUR = 156 / 24 + 0.4
T_PASS, T_RECV, T_SHOT = 2.35, 3.35, 4.45
n = int(DUR * SR); t = np.arange(n) / SR
rng = np.random.default_rng(5)
L = np.zeros(n); R = np.zeros(n)

def lp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = a * acc + (1 - a) * x[i]; y[i] = acc
    return y
def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); m = min(len(sig), n - i)
    if m <= 0: return
    L[i:i + m] += sig[:m] * gain * (1 - pan) * 0.5 * 2; R[i:i + m] += sig[:m] * gain * (1 + pan) * 0.5 * 2

# warm pad: Dmaj9-ish, slow swell
def pad(freqs, gain):
    s = np.zeros(n)
    for k, f in enumerate(freqs):
        det = 1 + 0.0025 * np.sin(2 * np.pi * 0.13 * t + k)
        s += np.sin(2 * np.pi * f * det * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t + k)
    return s * gain
env = np.clip(t / 2.5, 0, 1) ** 1.5 * np.clip((DUR - t) / 1.2, 0, 1)
p1 = pad([146.8, 220.0, 277.2, 329.6], 0.05) * env
p2 = pad([73.4, 110.0], 0.07) * env
L += lp(p1 + p2, 0.6); R += lp(p1 * 0.9 + p2, 0.6)
# soft wind + evening field
wind = lp(rng.normal(0, 1, n), 0.995) * 3.0 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.21 * t))
L += wind * 0.12; R += lp(rng.normal(0, 1, n), 0.995) * 3.0 * 0.12
# distant birds: short chirps
for k in range(9):
    at = rng.uniform(0.3, DUR - 0.5); m = int(0.09 * SR); tt = np.arange(m) / SR
    f = rng.uniform(2800, 4200); ch = np.sin(2 * np.pi * (f + 900 * np.sin(2 * np.pi * 28 * tt)) * tt) * np.sin(np.pi * tt / tt[-1]) ** 2
    add(ch, at, 0.012, rng.uniform(-0.8, 0.8))
# footsteps on dry ground: soft thuds
for k in range(70):
    at = rng.uniform(0.0, DUR - 0.3); m = int(0.06 * SR); tt = np.arange(m) / SR
    th = (lp(rng.normal(0, 1, m), 0.8) * 3 + np.sin(2 * np.pi * 90 * tt)) * np.exp(-tt * 70)
    add(th, at, 0.035, rng.uniform(-0.6, 0.6))
# ball touches while dribbling
for at in np.arange(0.2, T_PASS - 0.2, 0.62):
    m = int(0.12 * SR); tt = np.arange(m) / SR
    add(np.sin(2 * np.pi * 150 * tt) * np.exp(-tt * 45), at, 0.12, -0.5)
def kick(at, gain, pan):
    m = int(0.3 * SR); tt = np.arange(m) / SR
    s = (np.sin(2 * np.pi * 110 * tt * (1 - 0.4 * tt)) * np.exp(-tt * 30) + lp(rng.normal(0, 1, m), 0.5) * np.exp(-tt * 90) * 0.8)
    add(s, at, gain, pan)
kick(T_PASS, 0.45, -0.4); kick(T_RECV, 0.2, 0.1); kick(T_SHOT, 0.7, 0.2)
# ball into the net: swish
m = int(0.7 * SR); tt = np.arange(m) / SR
add(lp(rng.normal(0, 1, m), 0.7) * np.exp(-tt * 6) * np.sin(np.pi * np.minimum(tt / 0.05, 1) / 2), T_SHOT + 0.55, 0.35, 0.6)
# a cheer: a few voices as formant-filtered buzz rising after the goal
for k in range(5):
    at = T_SHOT + 0.75 + rng.uniform(0, 0.25); m = int(1.1 * SR); tt = np.arange(m) / SR
    f0 = rng.uniform(170, 260) * (1 + 0.25 * np.sin(np.pi * tt / tt[-1]))
    ph = np.cumsum(2 * np.pi * f0 / SR); buzz = np.sign(np.sin(ph)) * 0.5 + np.sin(ph)
    v = lp(lp(buzz, 0.55), 0.4) * np.sin(np.pi * tt / tt[-1]) ** 1.5
    add(v, at, 0.07, rng.uniform(-0.3, 0.8))
fo = np.clip((DUR - t) / 0.8, 0, 1); L *= fo; R *= fo
st = np.stack([L, R], 1); st /= max(1e-6, np.abs(st).max()) / 0.85
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes())
print("ok")
