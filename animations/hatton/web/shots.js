const LS = i => { const w = WORDS.find(x => x.line === i); return w ? w.s : 0; };
const LE = i => { const ws = WORDS.filter(x => x.line === i); return ws.length ? ws[ws.length - 1].e : 0; };
const WS = (i, w) => { const x = WORDS.find(o => o.line === i && o.w.toLowerCase().replace(/[^a-z0-9$:.,]/g, '').startsWith(w)); return { t: x ? x.s : LS(i) }; };
const VO_END = WORDS[WORDS.length - 1].e + .3, END_DUR = 15;
const arrowR = (ctx, x1, y, x2, w = 26, col = GREEN) => arrow(ctx, x1, y, x2, y, w, col);
const SHOTS = [];
let _plan = [];
function shot(line, tr, draw) { _plan.push({ line, tr, draw }); }
function finalize() {
  const T0 = l => (l === 'end' ? VO_END + .35 : typeof l === 'object' ? l.t : LS(l));
  _plan.forEach((p, k) => {
    const start = k === 0 ? 0 : T0(p.line), next = _plan[k + 1], end = next ? T0(next.line) : VO_END + .35 + END_DUR, base = start;
    SHOTS.push({ start, end, tr: p.tr, draw: (ctx, lt, t) => p.draw(ctx, lt, t, i => (typeof i === 'number' ? LS(i) : typeof i === 'object' ? i.t : i) - base) });
  });
}
// ---- shared helpers ----
const D = (ctx, o, x, y, s, extra = {}) => drawStick(ctx, C(o, { x, y, s, ...extra }));
function bubble(ctx, x, y, txt, size = 46, p = 1, tail = -1, fill = '#fff') {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.font = `700 ${size}px Poppins`;
  const lines = txt.split('\n'), w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.4, h = lines.length * size * 1.3 + size * .9;
  rrect(ctx, -w / 2, -h / 2, w, h, 30); fillStroke(ctx, fill, 6);
  path(ctx, [[tail * w * .2 - 24, h / 2 - 4], [tail * w * .2 + 24, h / 2 - 4], [tail * w * .38, h / 2 + 50]]); fillStroke(ctx, fill, 6); ctx.fillStyle = fill; ctx.fillRect(tail * w * .2 - 21, h / 2 - 12, 42, 14);
  lines.forEach((l, k) => text(ctx, l, 0, -h / 2 + size * .95 + k * size * 1.3, size, INK, INK, 0)); ctx.restore();
}
function checklist(ctx, lt, x, y, items, size = 54, gap = 120, col = '#f4f1e8') {
  items.forEach(([s, ok, t0], k) => { const p = popIn(lt, t0); if (p <= 0) return; const yy = y + k * gap;
    circle(ctx, x, yy, 36 * p); fillStroke(ctx, ok ? GREEN : REDC, 6); text(ctx, ok ? '✓' : '✕', x, yy + 3, 44 * p, '#fff', INK, 0);
    text(ctx, s, x + 70, yy + 3, size * p, col, INK, 0, 'Poppins', 700, 'left'); });
}
function threeStamps(ctx, lt, words, y = 540, col = REDC) { words.forEach(([w, t0], k) => stamp(ctx, 960 + [-140, 140, -60][k], y - 220 + k * 200, w, col, [-.1, .06, -.05][k], clamp((lt - t0) / .25), 74)); }
function skyNight(ctx, lt, t, o = {}) { night(ctx, drift(t, lt, o.z0 || 1, o.z1 || 1.05)); if (o.stars !== false) stars(ctx, 50, 4, .5); if (o.moon) moon(ctx, 1600, 200, 70); if (o.clouds) cloudBank(ctx, o.cloudY || 820, t, 0, 90); }
function speed(ctx, t, a = .5) { ctx.save(); ctx.globalAlpha = a; speedLines(ctx, t, 16, 100, 1000, -1, .6); ctx.restore(); }
function fallingCooper(ctx, x, y, s, t, rot = 0, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 3) * .08); D(ctx, COOPER, 0, s * .5, s, { shadow: false, arms: { L: [2.2 + Math.sin(t * 7) * .2, .2], R: [2.0 + Math.cos(t * 7) * .2, .2] }, legs: { L: [.5, -.4], R: [-.4, -.3] }, face: { eyes: 'squint', mouth: 'flat' }, ...o }); moneyBag(ctx, s * .14, s * .14, s * .0018, t); ctx.restore(); }
function lightning(ctx, t, every = 3.3, seed = 1) { const ph = (t + seed) % every; if (ph < .12) flash(ctx, .55 * (1 - ph / .12), '#dfe8ff'); }
function bigText(ctx, s, x, y, size, col = '#f4f1e8', p = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); text(ctx, s, 0, 0, size, col, INK, size * .09); ctx.restore(); }
function counterNum(ctx, lt, t0, d, to, x, y, size, fmt = v => Math.round(v).toLocaleString('en-US'), col = AMBER) { const v = lerp(0, to, easeOut(clamp((lt - t0) / d))); bigText(ctx, fmt(v), x, y, size, col, 1); }
function runway(ctx, y = 860, nightMode = 1) { ctx.fillStyle = nightMode ? '#1d2230' : '#7d8794'; ctx.fillRect(-400, y, 2800, 700); line(ctx, -400, y, 2400, y, 6); for (let x = -300; x < 2400; x += 260) { ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x, y + 90, 140, 14); } if (nightMode) for (let x = -300; x < 2400; x += 130) { circle(ctx, x, y + 14, 6); ctx.fillStyle = '#ffd56b'; ctx.fill(); } }
function daySky(ctx, lt, t) { gridBG(ctx, drift(t, lt), '#8fc3e8', '#d8ecf7', 'rgba(255,255,255,.08)'); drawCloud(ctx, 300, 200, 140, 1); drawCloud(ctx, 1500, 160, 120, 3); }
function duskSky(ctx, lt, t) { gridBG(ctx, drift(t, lt), '#3b3f6b', '#e08a5c', 'rgba(255,255,255,.05)'); }
function cityLights(ctx, y, n = 60, seed = 3) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * 2000 - 40, h = 60 + r() * 220; rrect(ctx, x, y - h, 40 + r() * 70, h, 4); ctx.fillStyle = '#0d1322'; ctx.fill(); for (let k = 0; k < 4; k++) { circle(ctx, x + 12 + r() * 40, y - h + 20 + r() * (h - 30), 4); ctx.fillStyle = 'rgba(255,214,120,.85)'; ctx.fill(); } } }
function windowView(ctx, x, y, w, h, inner) { ctx.save(); rrect(ctx, x, y, w, h, w * .45); ctx.clip(); inner(); ctx.restore(); rrect(ctx, x, y, w, h, w * .45); ctx.lineWidth = 22; ctx.strokeStyle = '#d9ccaf'; ctx.stroke(); rrect(ctx, x, y, w, h, w * .45); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
function gauge(ctx, x, y, r, frac, label, col = AMBER) { circle(ctx, x, y, r); fillStroke(ctx, '#151b28', 8); ctx.beginPath(); ctx.arc(x, y, r * .8, Math.PI * .8, Math.PI * 2.2); ctx.lineWidth = r * .1; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * .8, Math.PI * .8, Math.PI * (.8 + 1.4 * frac)); ctx.strokeStyle = col; ctx.stroke(); const a = Math.PI * (.8 + 1.4 * frac); line(ctx, x, y, x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, 8, '#fff'); text(ctx, label, x, y + r * .55, r * .2, '#f4f1e8', INK, 0); }
function crowdGrid(ctx, lt, n, cols, x0, y0, dx, dy, s, keep = [], fade = 0) { for (let i = 0; i < n; i++) { const cx = x0 + (i % cols) * dx, cy = y0 + Math.floor(i / cols) * dy; const kept = keep.includes(i); const a = kept ? 1 : 1 - fade * .85; ctx.save(); ctx.globalAlpha = a * popIn(lt, i * .006, .25); silhouette(ctx, cx, cy, s, kept ? '#f5b942' : '#56627a'); ctx.restore(); } }
const S = 380; // standard figure size



// ---------- Antwerp diamond heist shots ----------
const C0 = { x: 960, y: 540, z: 1 };
const think = { L: [.3, -.1], R: { ik: [.1, -.73] } };
function stamps(ctx, lt, items, size = 74) { items.forEach(([w, t0, x, y, col], k) => stamp(ctx, x, y, w, col || REDC, [-.08, .05, -.04, .07][k % 4], clamp((lt - t0) / .25), size)); }
function mag(ctx, x, y, r, rot = -.6) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); line(ctx, r * .95, 0, r * 2.1, 0, r * .22, WOOD_D); circle(ctx, 0, 0, r); ctx.fillStyle = 'rgba(190,225,255,.35)'; ctx.fill(); ctx.lineWidth = r * .16; ctx.strokeStyle = '#c9a24a'; ctx.stroke(); ctx.restore(); }
function nightBG(ctx, c) { ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0f1c'); g.addColorStop(1, '#1a2540'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); cam(ctx, c); }
function clock(ctx, x, y, label, p = 1) { timeStamp(ctx, x, y, label, p); }
function courtroom(ctx, c) { roomBG(ctx, c, 0); ctx.fillStyle = '#6a4a30'; ctx.fillRect(-400, 0, 2800, 120); rrect(ctx, 700, 420, 520, 300, 10); fillStroke(ctx, WOOD, 7); rrect(ctx, 680, 400, 560, 40, 8); fillStroke(ctx, WOOD_D, 6); text(ctx, 'COURT', 960, 560, 40, '#f4f1e8', INK, 0, 'Lora', 700); circle(ctx, 960, 230, 70); fillStroke(ctx, '#c9a24a', 7); }
function magazine(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -170, -230, 340, 460, 8); fillStroke(ctx, '#f4f1e8', 7); rrect(ctx, -170, -230, 340, 90, 8); fillStroke(ctx, REDC, 7); text(ctx, 'MAGAZINE', 0, -183, 40, '#fff', INK, 0); circle(ctx, 0, -20, 70); fillStroke(ctx, '#e8e1cf', 6); diamond(ctx, 0, -20, 44, GEM, 1); text(ctx, '"HOW I DID IT"', 0, 110, 32, INK, INK, 0); for (let k = 0; k < 3; k++) line(ctx, -120, 155 + k * 22, 120, 155 + k * 22, 6, 'rgba(34,28,34,.35)'); ctx.restore(); }
const pop = (lt, t0) => popIn(lt, t0);
function crew(ctx, x, base, s, t, o = {}) { [GENIUS, MONSTER, SPEEDY].forEach((ch, k) => D(ctx, ch, x + k * s * .55, base, s, { legs: o.walk ? walk(t + k * .3, 6) : undefined, face: { eyes: 'squint', mouth: 'flat', look: o.look || [1, 0] }, ...(o.extra || {}) })); }
function vaultHall(ctx, lt, t, o = {}) { concreteBG(ctx, o.c || drift(t, lt), o.dark || 0); vaultDoor(ctx, o.dx || 960, o.dy || 470, o.ds || .9, { open: o.open || 0, dial: o.dial || 0, t }); }
function boxesBG(ctx, lt, t, o = {}) { vaultRoom(ctx, o.c || drift(t, lt), t, o); }
function torch(ctx, x, y, rot) { flashlight(ctx, x, y, .9, rot, 1); }
function endScreen(ctx, lt, t) { vaultRoom(ctx, C0, t, { opened: .8, dark: .6, mess: 1 });
  for (const x of [250, 1010]) { rrect(ctx, x, 200, 660, 372, 26); ctx.fillStyle = 'rgba(10,14,24,.75)'; ctx.fill(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke(); ctx.setLineDash([]); }
  text(ctx, 'More unsolved mysteries', 960, 120, 64, '#f4f1e8', INK, 0); text(ctx, "Subscribe so you don't miss the next case", 960, 660, 50, AMBER, INK, 6); }

// ---------- Hatton Garden: people ----------
const vest = c => { c.save(); c.beginPath(); c.roundRect(-.125, -.62, .25, .35, [.1, .1, .12, .12]); c.clip(); c.fillStyle = '#ffd23a'; c.fillRect(-.2, -.7, .4, .5); c.fillStyle = '#c9ccd2'; c.fillRect(-.2, -.5, .4, .03); c.fillRect(-.2, -.41, .4, .03); c.restore(); };
const READER = { cols: ['#3a3a44', '#3a3a44'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { greyHair(c, hx, hy, hr); thinGlasses(c, hx, hy, hr); } };
const PERKINS = { cols: ['#5a4a3a', '#5a4a3a'], hat: 'none', belt: false, over: beanie('#2f4a6b') };
const COLLINS = { cols: ['#4a5a3a', '#4a5a3a'], hat: 'none', belt: false, over: capHat };
const JONES = { cols: ['#2a2f3a', '#2a2f3a'], hat: 'none', belt: false, over: beanie('#1d1d24') };
const CWOOD = { cols: ['#3a4a5a', '#3a4a5a'], hat: 'none', belt: false, over: greyHair };
const BASIL = { cols: ['#2a2a32', '#2a2a32'], hat: 'none', belt: false, over: hairBob('#c2502a') };
const DET = { cols: ['#3a3f4a', '#3a3f4a'], hat: 'none', belt: false, over: hairSlick, torsoOver: shirtTie('#7a1f1f', false) };
const STAFF = { cols: ['#6a4a6e', '#6a4a6e'], hat: 'none', belt: false, over: hairBob('#3a2a1a') };
const GANG = [READER, PERKINS, COLLINS, JONES, CWOOD];
const W4 = [PERKINS, COLLINS, JONES, CWOOD];
tag = (o => (ctx, x, y, txt, bg, fg, size) => { if (size !== undefined && !(size > .5)) return; o(ctx, x, y, txt, bg, fg, size); })(tag);
const builder = o => C(o, { torsoOver: vest });
const grim = { eyes: 'squint', mouth: 'flat' };
// ---------- Hatton Garden: places + props ----------
function londonStreet(ctx, c, nightMode = 0, shop = 0) { if (nightMode) nightBG(ctx, c); else gridBG(ctx, c, '#9fc6e6', '#dcecf6', 'rgba(255,255,255,.08)');
  const cols = ['#a0523a', '#b8865a', '#8a4a3a', '#c9a77a', '#9a5a44'];
  for (let k = 0; k < 6; k++) { const x = -100 + k * 360, h = 540 + (k % 3) * 70; rrect(ctx, x, 900 - h, 340, h, 4); fillStroke(ctx, cols[k % 5], 7);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { rrect(ctx, x + 40 + q * 100, 900 - h + 50 + r * 120, 60, 80, 4); fillStroke(ctx, nightMode ? ((k * 7 + r * 3 + q) % 5 ? '#2a3550' : '#ffd97a') : '#cfe6f5', 4); }
    if (shop) { rrect(ctx, x + 30, 720, 280, 150, 6); fillStroke(ctx, nightMode ? '#3a3f4a' : '#fdf3d0', 5); for (let g = 0; g < 3; g++) diamond(ctx, x + 90 + g * 80, 800, 20); text(ctx, 'JEWELLER', x + 170, 700, 26, '#fff', INK, 0); } }
  ctx.fillStyle = nightMode ? '#2a2e36' : '#8a8f96'; ctx.fillRect(-400, 900, 2800, 600); line(ctx, -400, 900, 2400, 900, 6); }
function door88(ctx, x, open = 0) { rrect(ctx, x - 110, 560, 220, 340, 6); fillStroke(ctx, '#2a3a5a', 7); if (open > 0) { rrect(ctx, x - 100, 570, 200 * open, 330, 4); ctx.fillStyle = '#ffe9a8'; ctx.fill(); } rrect(ctx, x - 60, 500, 120, 50, 8); fillStroke(ctx, '#fff', 5); text(ctx, '88', x, 527, 36, INK, INK, 0); }
function streetSign(ctx, x, y, s, p = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * p, s * p); rrect(ctx, -300, -70, 600, 140, 12); fillStroke(ctx, '#fff', 8); rrect(ctx, -284, -54, 568, 108, 8); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); text(ctx, 'HATTON GARDEN', 0, -6, 58, INK, INK, 0); text(ctx, 'EC1', 230, 38, 26, REDC, INK, 0); ctx.restore(); }
function shaftBG(ctx, c) { concreteBG(ctx, c, 1); ctx.fillStyle = 'rgba(10,12,18,.8)'; ctx.fillRect(640, -300, 640, 1800); for (const x of [640, 1280]) line(ctx, x, -300, x, 1500, 12, '#1a1e26'); for (const x of [880, 1040]) line(ctx, x, -300, x, 1500, 5, '#7d8794'); }
function concreteWall(ctx, c, dark = 0) { concreteBG(ctx, c, dark); rrect(ctx, 900, 60, 1100, 960, 6); fillStroke(ctx, '#8a929c', 8); for (let k = 0; k < 40; k++) { const r = rng(k + 5); circle(ctx, 920 + r() * 1060, 80 + r() * 920, 3 + r() * 6); ctx.fillStyle = 'rgba(40,44,52,.35)'; ctx.fill(); } }
function holes(ctx, x, y, s, n, inside = 'dark') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < n; k++) { circle(ctx, (k - 1) * 70, 0, 80); ctx.fillStyle = inside === 'steel' ? '#aeb6c0' : inside === 'light' ? '#ffe9a8' : '#0c0f14'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); }
  if (inside === 'steel' && n) { for (let k = -2; k <= 2; k++) line(ctx, k * 50, -70, k * 50, 70, 3, '#7d8794'); } ctx.restore(); }
function coreDrill(ctx, x, base, s, on = 0, t = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -170, -34, 340, 34, 6); fillStroke(ctx, '#3a414c', 6); rrect(ctx, -22, -460, 44, 430, 8); fillStroke(ctx, '#9aa3ad', 6);
  const j = on ? Math.sin(t * 70) * 3 : 0; ctx.save(); ctx.translate(j, 0); rrect(ctx, -120, -330, 210, 160, 20); fillStroke(ctx, '#d8312b', 7); text(ctx, 'DRILL', -15, -250, 34, '#fff', INK, 0); rrect(ctx, 90, -280, 300, 56, 10); fillStroke(ctx, '#c3cad3', 6); for (let k = 0; k < 6; k++) line(ctx, 110 + k * 46, -280, 110 + k * 46, -224, 3, '#7d8794');
  if (on) for (let k = 0; k < 10; k++) { const p = (t * 2 + k / 10) % 1; circle(ctx, 400 + p * 120, -252 + Math.sin(k * 7) * 60 * p, 8 * (1 - p) + 2); ctx.fillStyle = 'rgba(200,205,212,' + (1 - p) + ')'; ctx.fill(); }
  ctx.restore(); ctx.restore(); }
function cabinet(ctx, x, base, s, tilt = 0) { ctx.save(); ctx.translate(x + 200 * s, base); ctx.rotate(tilt); ctx.translate(-200 * s, 0); ctx.scale(s, s); rrect(ctx, -200, -700, 400, 700, 10); fillStroke(ctx, '#8a929c', 8); for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) { rrect(ctx, -170 + q * 115, -670 + r * 110, 100, 90, 6); fillStroke(ctx, '#aeb6c0', 5); circle(ctx, -120 + q * 115, -625 + r * 110, 8); fillStroke(ctx, '#5c6470', 3); } ctx.restore(); }
function hpump(ctx, x, y, s, broken = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -220, -40, 300, 80, 30); fillStroke(ctx, '#2f63c9', 7); rrect(ctx, 80, -24, 200, 48, 20); fillStroke(ctx, '#c3cad3', 6); rrect(ctx, 280, -60, 30, 120, 8); fillStroke(ctx, '#5c6470', 5);
  ctx.beginPath(); ctx.moveTo(-220, 0); ctx.bezierCurveTo(-320, 0, -320, 160, -420, 160); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); rrect(ctx, -500, 120, 120, 90, 12); fillStroke(ctx, '#d8312b', 6);
  if (broken > 0) { ctx.globalAlpha = broken; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + t * 3; line(ctx, 80 + Math.cos(a) * 40, Math.sin(a) * 40, 80 + Math.cos(a) * 110, Math.sin(a) * 110, 7, GOLD); } path(ctx, [[60, -40], [90, -5], [70, 10], [100, 40]], false); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore(); }
function van(ctx, x, base, s, col = '#f2f2f2', lights = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -330, -310, 480, 260, 18); fillStroke(ctx, col, 7); path(ctx, [[150, -310], [240, -310], [330, -170], [330, -50], [150, -50]]); fillStroke(ctx, col, 7); path(ctx, [[172, -288], [228, -288], [296, -178], [172, -178]]); fillStroke(ctx, '#9fd0ff', 5);
  if (lights) { circle(ctx, 320, -110, 14); ctx.fillStyle = '#ffe9a8'; ctx.fill(); } for (const k of [-200, 200]) { circle(ctx, k, -45, 56); fillStroke(ctx, '#2a2e36', 7); circle(ctx, k, -45, 22); fillStroke(ctx, '#9aa3ad', 5); } ctx.restore(); }
function merc(ctx, x, base, s) { plainCar(ctx, x, base, s, '#f4f4f4'); ctx.save(); ctx.translate(x, base); ctx.scale(s, s); circle(ctx, 0, -230, 22); fillStroke(ctx, '#c3cad3', 4); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3; line(ctx, 0, -230, Math.cos(a) * 18, -230 + Math.sin(a) * 18, 3, INK); } ctx.restore(); }
function bug(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -50, -30, 100, 60, 12); fillStroke(ctx, '#1d1d24', 6); circle(ctx, 30, -6, 9); ctx.fillStyle = (t * 2 % 1) < .5 ? '#ff4d4d' : '#7a1f1f'; ctx.fill(); for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(0, 0, 50 + k * 34 + ((t * 40) % 34), -Math.PI * .8, -Math.PI * .2); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(245,185,66,' + (1 - k / 4) + ')'; ctx.stroke(); } ctx.restore(); }
function bag(ctx, x, base, s, full = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); path(ctx, [[-110, 0], [-130, -120 - 60 * full], [130, -120 - 60 * full], [110, 0]]); fillStroke(ctx, '#3a3f4a', 7); ctx.beginPath(); ctx.moveTo(-80, -130 - 60 * full); ctx.quadraticCurveTo(0, -260 - 60 * full, 80, -130 - 60 * full); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); if (full > .5) { diamond(ctx, -40, -190 - 60 * full + 50, 26); goldBar(ctx, 40, -170 - 60 * full + 50, .5); } ctx.restore(); }
function liftDoors(ctx, x, base, open = 0, up = 0) { rrect(ctx, x - 230, base - 560, 460, 560, 8); fillStroke(ctx, '#5c6470', 8); const w = 210 * (1 - open); rrect(ctx, x - 210, base - 540, w, 540, 4); fillStroke(ctx, '#c3cad3', 5); rrect(ctx, x + 210 - w, base - 540, w, 540, 4); fillStroke(ctx, '#c3cad3', 5); if (open > 0) { ctx.fillStyle = '#0c0f14'; ctx.fillRect(x - 210 + w, base - 540, 420 - 2 * w, 540); }
  rrect(ctx, x + 260, base - 400, 80, 160, 10); fillStroke(ctx, '#e9edf2', 5); circle(ctx, x + 300, base - 350, 20); fillStroke(ctx, up ? GOLD : '#fff', 4); circle(ctx, x + 300, base - 290, 20); fillStroke(ctx, '#fff', 4); }
function pubBG(ctx, c) { roomBG(ctx, c, 0); ctx.fillStyle = '#6a3a22'; ctx.fillRect(-400, 0, 2800, 200); rrect(ctx, 1240, 560, 760, 340, 8); fillStroke(ctx, '#7a4a2a', 7); for (let k = 0; k < 5; k++) { rrect(ctx, 1290 + k * 130, 470, 60, 90, 8); fillStroke(ctx, k % 2 ? '#e8a33a' : '#3a1f12', 5); } rrect(ctx, 760, 70, 400, 90, 12); fillStroke(ctx, '#2a4a2a', 6); text(ctx, 'THE PUB', 960, 117, 46, GOLD, INK, 0);
  rrect(ctx, 220, 700, 720, 30, 8); fillStroke(ctx, '#5a3a22', 6); for (const x of [260, 900]) line(ctx, x, 730, x, 900, 12, '#5a3a22'); }
function pint(ctx, x, y) { rrect(ctx, x - 26, y - 80, 52, 80, 6); fillStroke(ctx, '#e8a33a', 5); rrect(ctx, x - 26, y - 92, 52, 18, 6); fillStroke(ctx, '#fff', 4); }
function pie(ctx, x, y, r, frac, p = 1) { if (p <= 0) return; circle(ctx, x, y, r); fillStroke(ctx, GREEN, 8); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * frac * clamp(p)); ctx.closePath(); fillStroke(ctx, REDC, 8); }
function lineup(ctx, list, x0, dx, base, s, o = {}) { list.forEach((ch, k) => D(ctx, ch, x0 + k * dx, base, s, { face: o.face || grim, arms: o.arms, legs: o.walk ? walk(o.t + k * .4, 6) : undefined })); }
function crossSection(ctx, c, t, nightMode = 1) { if (nightMode) nightBG(ctx, c); else gridBG(ctx, c, '#9fc6e6', '#dcecf6', 'rgba(255,255,255,.08)'); rrect(ctx, 660, 120, 600, 420, 6); fillStroke(ctx, '#a0523a', 7); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { rrect(ctx, 700 + q * 140, 160 + r * 120, 80, 80, 4); fillStroke(ctx, nightMode ? '#2a3550' : '#cfe6f5', 4); }
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(-400, 540, 2800, 700); line(ctx, -400, 540, 2400, 540, 8); for (let k = 0; k < 2; k++) { rrect(ctx, 660, 580 + k * 190, 600, 170, 4); fillStroke(ctx, '#6c6458', 6); } rrect(ctx, 700, 790, 520, 140, 6); fillStroke(ctx, '#3a414c', 6); }
// ---------- shots ----------
// ===== HOOK =====
shot(0, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt, 1, 1.05)); coreDrill(ctx, 560, 900, 1.1, 1, t); holes(ctx, 1300, 600, 1.4, Math.min(3, 1 + Math.floor(lt / 1.5)));
  tag(ctx, 400, 140, 'LONDON, APRIL 2015', '#fff', INK, 54 * pop(lt, .2)); bigText(ctx, 'HALF A METRE OF CONCRETE', 1350, 200, 70, AMBER, pop(lt, at(WS(0, 'half'))));
  const pg = pop(lt, at(WS(0, 'emptied'))); if (pg > 0) gemPile(ctx, 1300, 1000, 500 * pg, 26, 3, t); });
shot(1, 'cut', (ctx, lt, t, at) => { vaultRoom(ctx, drift(t, lt), t, { opened: .6, mess: 1, dark: .3 }); bigText(ctx, 'THE BIGGEST BURGLARY', 960, 330, 100, '#f4f1e8', pop(lt, at(WS(1, 'biggest'))));
  text(ctx, 'in English legal history', 960, 450, 50, AMBER, INK, 6); if (lt > at(WS(1, '14'))) counterNum(ctx, lt, at(WS(1, '14')), 1.4, 14000000, 960, 650, 150, v => '£' + Math.round(v).toLocaleString('en-US'), AMBER); });
shot(2, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); newspaper(ctx, 960, 500, 1000, -.02, 'HEIST GANG CAUGHT', 'and nobody expected this'); bigQ(ctx, 1580, 260, 180 * pop(lt, at(WS(2, 'shocked')))); });
shot(3, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, [JONES, CWOOD, PERKINS, COLLINS, READER], 330, 315, 900, 360, { face: grim });
  const a = pop(lt, at(WS(3, '58'))), b = pop(lt, at(WS(3, '76'))); if (a > 0) tag(ctx, 330, 360, 'AGE 58', GREEN, '#fff', 56 * a); if (b > 0) tag(ctx, 1590, 360, 'AGE 76', REDC, '#fff', 56 * b);
  if (b > 0) bigText(ctx, 'PENSIONERS?!', 960, 170, 110, AMBER, b); });
shot(4, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt, 1.02, 1.07), 1, 1); streetSign(ctx, 960, 300, 1.1, pop(lt, .1)); bigText(ctx, 'THE HATTON GARDEN HEIST', 960, 520, 96, AMBER, pop(lt, at(WS(4, 'hatton')))); });
// ===== HATTON GARDEN =====
shot(5, 'whip', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0, 1); streetSign(ctx, 960, 180, .9, pop(lt, .1)); tag(ctx, 960, 340, "LONDON'S JEWELLERY DISTRICT", GOLD, INK, 54 * pop(lt, at(WS(5, 'jewellery')))); tag(ctx, 960, 440, '100+ years', '#fff', INK, 44 * pop(lt, at(WS(5, 'hundred')))); });
shot(6, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0, 1); for (let k = 0; k < 5; k++) D(ctx, [STAFF, DET, EXPERT, STAFF, DET][k], ((lt * 120 + k * 420) % 2200) - 200, 900, 300, { legs: walk(t + k, 6), face: smooth });
  const p = pop(lt, at(WS(6, 'one'))); if (p > 0) { tag(ctx, 960, 200, 'ONE SAFE PLACE', '#1d2a5a', '#fff', 60 * p); arrow(ctx, 960, 260, 960, 520, 26, GOLD); } });
shot(7, 'cut', (ctx, lt, t, at) => { crossSection(ctx, drift(t, lt), t, 0); door88(ctx, 960, 0); const p = clamp((lt - at(WS(7, 'two'))) / 1); arrow(ctx, 1400, 300, 1400, 300 + 520 * ease(p), 24, GOLD); tag(ctx, 1640, 620, '2 floors down', '#fff', INK, 44 * pop(lt, at(WS(7, 'two'))));
  tag(ctx, 960, 1000, 'HATTON GARDEN SAFE DEPOSIT', AMBER, INK, 46 * pop(lt, at(WS(7, 'safe')))); });
shot(8, 'cut', (ctx, lt, t, at) => { vaultRoom(ctx, drift(t, lt, 1.02, 1.06), t, { opened: 0 }); const ps = [['JEWELS', 'jewels', 400, GEM], ['GOLD', 'gold', 960, GOLD], ['SECRET CASH', 'cash', 1520, '#7fc48d']];
  ps.forEach(([w, k0, x, col]) => { const p = pop(lt, at(WS(8, k0))); if (p > 0) tag(ctx, x, 980, w, col, INK, 56 * p); }); tag(ctx, 960, 130, 'nearly 1,000 boxes', '#fff', INK, 48 * pop(lt, at(WS(8, 'nearly')))); });
// ===== THE GANG =====
shot(9, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); D(ctx, READER, 700, 900, 480, { face: sly, arms: think }); tag(ctx, 1300, 300, 'BRIAN READER', '#1d2a5a', '#fff', 64 * pop(lt, at(WS(9, 'brian')))); tag(ctx, 1300, 420, 'AGE 76', '#fff', INK, 52 * pop(lt, at(WS(9, 'seventy'))));
  bigText(ctx, '"THE MASTER"', 1300, 600, 100, AMBER, pop(lt, at(WS(9, 'master')))); });
shot(10, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); D(ctx, PERKINS, 560, 900, 420, { face: grim }); D(ctx, COLLINS, 1360, 900, 420, { face: flat }); tag(ctx, 560, 300, 'TERRY PERKINS, 67', '#fff', INK, 46 * pop(lt, at(WS(10, 'terry'))));
  tag(ctx, 1360, 300, 'KENNY COLLINS, 70s', '#fff', INK, 46 * pop(lt, at(WS(10, 'kenny')))); stamp(ctx, 1360, 180, 'LOOKOUT', AMBER, -.08, pop(lt, at(WS(10, 'lookout'))), 70); });
shot(11, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); D(ctx, JONES, 640, 900, 420, { face: sly }); D(ctx, CWOOD, 1280, 900, 420, { face: grim }); tag(ctx, 640, 300, 'DANNY JONES', '#fff', INK, 50 * pop(lt, at(WS(11, 'danny')))); tag(ctx, 1280, 300, 'CARL WOOD', '#fff', INK, 50 * pop(lt, at(WS(11, 'carl'))));
  tag(ctx, 960, 160, 'late 50s', GREEN, '#fff', 50 * pop(lt, at(WS(11, 'late')))); });
shot(12, 'cut', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); vignetteDark(ctx, .4); D(ctx, BASIL, 760, 900, 460, { face: grim }); tag(ctx, 760, 260, '"BASIL"', REDC, '#fff', 70 * pop(lt, at(WS(12, 'basil'))));
  const pk = pop(lt, at(WS(12, 'key'))); if (pk > 0) bigKey(ctx, 1360, 520, .9 * pk, -.3, 1); });
shot(13, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); card(ctx, 660, 180, 600, 640, '#fff'); D(ctx, BASIL, 960, 760, 360, { face: grim, shadow: false }); ctx.save(); ctx.globalAlpha = .85; ctx.fillStyle = '#1d1d24'; ctx.fillRect(820, 240, 280, 200); ctx.restore(); bigQ(ctx, 960, 350, 160, AMBER); tag(ctx, 960, 900, 'WHO WAS BASIL?', REDC, '#fff', 56 * pop(lt, .3)); });
shot(14, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, GANG, 1050, 180, 900, 300, { face: flat }); card(ctx, 120, 160, 760, 640);
  checklist(ctx, lt, 200, 250, [['young hackers', 0, at(WS(14, 'young'))], ['fancy gadgets', 0, at(WS(14, 'fancy'))], ['pensions', 1, at(WS(14, 'pensions'))], ['free bus passes', 1, at(WS(14, 'free'))], ['bad knees', 1, at(WS(14, 'bad'))]], 52, 120, INK); });
shot(15, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); newspaper(ctx, 1240, 420, 760, .03, 'GOLD ROBBERY', '1980s: Reader jailed'); for (let k = 0; k < 6; k++) goldBar(ctx, 1000 + (k % 3) * 160, 860 - Math.floor(k / 3) * 70, .9); D(ctx, READER, 460, 900, 440, { face: sly }); tag(ctx, 460, 300, 'EXPERIENCE', AMBER, INK, 56 * pop(lt, at(WS(15, 'experience')))); });
// ===== EASTER WEEKEND =====
shot(16, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); bigText(ctx, 'EASTER WEEKEND', 960, 180, 110, AMBER, pop(lt, at(WS(16, 'easter'))));
  ['THU', 'FRI', 'SAT', 'SUN', 'MON'].forEach((d, k) => { const x = 360 + k * 300, p = pop(lt, .3 + k * .2); if (p <= 0) return; card(ctx, x - 120, 360, 240, 260, '#fff'); text(ctx, d, x, 430, 60, INK, INK, 0); if (k > 0) stamp(ctx, x, 540, 'CLOSED', REDC, -.12, pop(lt, at(WS(16, 'empty')) + k * .15), 44); }); tag(ctx, 960, 780, '4 quiet days', '#fff', INK, 52 * pop(lt, at(WS(16, '4')))); });
shot(17, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 1); door88(ctx, 1500, 0); van(ctx, lerp(-400, 900, ease(clamp(lt / 2))), 900, .9, '#f2f2f2', 1); tag(ctx, 960, 120, 'THURSDAY NIGHT, 2 APRIL', '#fff', INK, 52 * pop(lt, .2)); });
shot(18, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 1); door88(ctx, 1500, .6); van(ctx, 500, 900, .8, '#f2f2f2', 1); [CWOOD, JONES, PERKINS].forEach((o, k) => { const x = lerp(700 + k * 180, 1500, clamp((lt - .5 - k * .4) / 2.5)); D(ctx, builder(o), x, 900, 340, { legs: walk(t + k, 6), face: grim, prop: (c, h, p) => { if (h === 'R') { c.save(); c.translate(p[0], p[1] + .12); c.scale(1 / 600, 1 / 600); bag(c, 0, 0, .8, 1); c.restore(); } } }); });
  tag(ctx, 900, 220, 'just builders?', '#fff', INK, 52 * pop(lt, at(WS(18, 'looked')))); });
shot(19, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt, 1.03, 1.08), 1); door88(ctx, 1100, clamp((lt - .5) / 1)); D(ctx, BASIL, 760, 900, 440, { face: sly, arms: { L: [.2, -.05], R: [1.6, .1] } }); bigKey(ctx, 900, 640, .35, -.4, 1); });
shot(20, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt), 1); const up = lt > at(WS(20, 'sent')); liftDoors(ctx, 900, 900, 0, up); lineup(ctx, [builder(JONES), builder(CWOOD)], 300, 180, 900, 320, { face: grim });
  if (up) { arrow(ctx, 1400, 800, 1400, 300, 26, GOLD); tag(ctx, 1560, 240, '2nd floor', '#fff', INK, 44); } stamp(ctx, 1500, 560, 'SWITCHED OFF', REDC, -.08, pop(lt, at(WS(20, 'switched'))), 56); });
shot(21, 'cut', (ctx, lt, t, at) => { shaftBG(ctx, drift(t, lt)); [JONES, CWOOD, PERKINS].forEach((o, k) => { const y = lerp(-200 - k * 300, 1000 - k * 280, clamp(lt / 4)); D(ctx, builder(o), 960 + (k - 1) * 90, y, 260, { face: shock, arms: { L: [2.6, -.3], R: [2.6, -.3] }, shadow: false }); }); tag(ctx, 1550, 160, 'down the lift shaft', '#fff', INK, 48 * pop(lt, .3)); });
shot(22, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt), 1); D(ctx, builder(JONES), 500, 900, 400, { face: grim, arms: hips }); const p = pop(lt, at(WS(22, 'half'))); if (p > 0) { arrow(ctx, 1000, 980, 1900, 980, 18, AMBER); bigText(ctx, '50 CM', 1450, 900, 90, AMBER, p); } tag(ctx, 1450, 160, 'THE VAULT WALL', '#fff', INK, 56 * pop(lt, .2)); });
shot(23, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt, 1.02, 1.08), 1); const p = pop(lt, at(WS(23, 'monster'))); if (p > 0) { burst(ctx, 760, 560, 340 * p, 14, GOLD); coreDrill(ctx, 700, 860, 1.4 * p, 0, t); } tag(ctx, 960, 120, 'DIAMOND CORE DRILL', REDC, '#fff', 60 * pop(lt, at(WS(23, 'diamond')))); });
shot(24, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt), 1); coreDrill(ctx, 560, 900, 1.05, 1, t); const n = lt < at(WS(24, 'three')) ? 1 : Math.min(3, 1 + Math.floor((lt - at(WS(24, 'three'))) / .6) + 1); holes(ctx, 1380, 560, 1.3, n);
  timeStamp(ctx, 300, 150, 'hour after hour', pop(lt, .1)); const p = pop(lt, at(WS(24, '25'))); if (p > 0) { tag(ctx, 1380, 820, '25 cm × 45 cm', AMBER, INK, 56 * p); } });
shot(25, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt, 1.04, 1.1), 1); holes(ctx, 1200, 560, 2.2, 3); ctx.save(); ctx.beginPath(); ctx.ellipse(1200, 560, 330, 176, 0, 0, TAU); ctx.clip(); D(ctx, builder(JONES), 1200, 900 + 300 * (1 - ease(clamp(lt / 1.5))), 420, { face: shock, arms: { L: [2.6, -.3], R: [2.6, -.3] }, shadow: false }); ctx.restore(); tag(ctx, 500, 200, 'a tight squeeze', '#fff', INK, 52 * pop(lt, .3)); });
// ===== THE ALARM =====
shot(26, 'whip', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); const on = lt > at(WS(26, 'alarm')); if (on && (lt * 3) % 1 < .5) flash(ctx, .25, '#ff3b3b'); alarmButton(ctx, 960, 520, 170, on ? 1 : 0); clockFace(ctx, 400, 300, 120, 0, 10); bigText(ctx, 'ALARM!', 960, 860, 130, REDC, pop(lt, at(WS(26, 'alarm')))); });
shot(27, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt)); telephone(ctx, 600, 620, 1.2); D(ctx, GUARD, 1300, 900, 400, { face: flat, arms: shrug }); stamp(ctx, 960, 240, 'NO RESPONSE NEEDED', REDC, -.06, pop(lt, at(WS(27, 'didn'))), 72); });
shot(28, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 1); door88(ctx, 1200, 0); D(ctx, GUARD, lerp(300, 950, ease(clamp(lt / 2))), 900, 380, { legs: lt < 2 ? walk(t, 6) : undefined, face: flat }); flashlight(ctx, lerp(380, 1030, ease(clamp(lt / 2))), 640, .6, .2, 1);
  bubble(ctx, 900, 300, 'All fine here...', 46, pop(lt, at(WS(28, 'saw'))), 1); tag(ctx, 1600, 140, 'reportedly', '#fff', INK, 40 * pop(lt, .3)); });
shot(29, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt), 1); coreDrill(ctx, 560, 900, 1.05, 1, t); holes(ctx, 1380, 560, 1.3, 3); D(ctx, builder(CWOOD), 220, 900, 340, { face: grim }); tag(ctx, 1380, 160, 'still drilling', '#fff', INK, 50 * pop(lt, .2)); });
// ===== THE CABINET =====
shot(30, 'whip', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt, 1.02, 1.08), 1); const st = lt > at(WS(30, 'right')); holes(ctx, 1200, 540, 2.1, 3, st ? 'steel' : 'dark'); D(ctx, builder(JONES), 480, 900, 420, { face: st ? shock : sly }); stamp(ctx, 1200, 180, 'STEEL CABINET', REDC, -.06, pop(lt, at(WS(30, 'steel'))), 70); });
shot(31, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt), 1); holes(ctx, 1500, 540, 1.6, 3, 'steel'); const br = clamp((lt - at(WS(31, 'broke'))) / .3); hpump(ctx, 1000, 560, 1.1, br, t); D(ctx, builder(PERKINS), 380, 900, 380, { face: br > 0 ? shock : grim, arms: br > 0 ? handsHead : undefined }); stamp(ctx, 960, 220, 'BROKEN', REDC, -.1, br, 100); });
shot(32, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0); door88(ctx, 1600, .3); lineup(ctx, W4.map(builder), lerp(1500, 300, clamp(lt / 4)), -170, 900, 320, { face: sadF, walk: 1, t }); tag(ctx, 960, 140, 'FRIDAY MORNING', '#111', AMBER, 58 * pop(lt, .2)); bigText(ctx, 'NOTHING', 960, 330, 120, REDC, pop(lt, at(WS(32, 'nothing')))); });
shot(33, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0); D(ctx, READER, lerp(900, 2100, ease(clamp((lt - .6) / 3))), 900, 420, { legs: lt > .6 ? walk(t, 5) : undefined, face: flat }); tag(ctx, 900, 200, 'THE MASTER QUITS', REDC, '#fff', 60 * pop(lt, at(WS(33, 'master')))); });
shot(34, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt, 1.02, 1.06)); lineup(ctx, W4, 420, 360, 900, 420, { face: sly }); bigText(ctx, 'BUT THEY CAME BACK', 960, 200, 100, AMBER, pop(lt, .2)); });
shot(35, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt), 1); timeStamp(ctx, 300, 140, 'SATURDAY NIGHT', pop(lt, .1)); const fall = clamp((lt - at(WS(35, 'crashed'))) / .6); hpump(ctx, 700, 560, 1, 0, t); cabinet(ctx, 1250, 900, .9, ease(fall) * 1.3); if (fall > .8) { burst(ctx, 1500, 880, 260, 12, '#c3cad3'); bigText(ctx, 'CRASH!', 1500, 300, 120, AMBER, 1); } });
shot(36, 'cut', (ctx, lt, t, at) => { concreteWall(ctx, drift(t, lt, 1.03, 1.08), 1); holes(ctx, 1300, 540, 2, 3, 'light'); lineup(ctx, W4.map(builder), 260, 170, 900, 320, { face: smooth, arms: cheer }); bigText(ctx, 'THEY WERE IN', 1300, 900, 100, AMBER, pop(lt, .2)); });
// ===== INSIDE THE VAULT =====
shot(37, 'whip', (ctx, lt, t, at) => { const o = clamp(lt / 4) * .55; vaultRoom(ctx, drift(t, lt), t, { opened: o, mess: o }); counterNum(ctx, lt, at(WS(37, '73')), 1, 73, 960, 760, 120, v => Math.round(v) + ' BOXES', AMBER); });
shot(38, 'cut', (ctx, lt, t, at) => { vaultRoom(ctx, drift(t, lt, 1.02, 1.06), t, { opened: .6, dark: .4, mess: .6 }); gemPile(ctx, 600, 980, 500, 30, 4, t); for (let k = 0; k < 4; k++) goldBar(ctx, 1150 + k * 120, 960, .9); cashStack(ctx, 1500, 990, 6, 220); bag(ctx, 960, 1010, 1, 1);
  [['GOLD', 'gold', 380], ['DIAMONDS', 'diamonds', 760], ['RUBIES', 'rubies', 1160], ['CASH', 'piles', 1540]].forEach(([w, k0, x]) => { const p = pop(lt, at(WS(38, k0))); if (p > 0) tag(ctx, x, 90, w, GOLD, INK, 52 * p); }); });
shot(39, 'cut', (ctx, lt, t, at) => { duskSky(ctx, lt, t); londonStreet(ctx, drift(t, lt), 1); van(ctx, lerp(900, 2400, easeIn(clamp((lt - 1) / 2.5))), 900, .9, '#f2f2f2', 1); timeStamp(ctx, 960, 140, 'SUNDAY, EARLY MORNING', pop(lt, .2)); });
shot(40, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0); door88(ctx, 1300, 0); D(ctx, STAFF, lerp(200, 900, ease(clamp(lt / 2))), 900, 400, { legs: lt < 2 ? walk(t, 6) : undefined, face: smooth }); calPage(ctx, 400, 300, .8, 'APRIL', '7', 'TUESDAY', pop(lt, at(WS(40, 'tuesday')))); });
shot(41, 'cut', (ctx, lt, t, at) => { vaultRoom(ctx, drift(t, lt, 1.02, 1.08), t, { opened: .7, mess: 1, dark: .2 }); D(ctx, STAFF, 1500, 980, 380, { face: shock, arms: handsHead }); stamp(ctx, 760, 420, 'ROBBED', REDC, -.1, pop(lt, at(WS(41, 'huge'))), 120); });
// ===== THE HUNT =====
shot(42, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); newspaper(ctx, 640, 480, 760, -.06, 'HEIST OF THE CENTURY', 'Easter vault raid', pop(lt, .1)); newspaper(ctx, 1300, 560, 700, .05, 'FOREIGN EXPERTS?', 'Who did it?', pop(lt, at(WS(42, 'some')))); });
shot(43, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt)); lineup(ctx, [DET, DET, DET], 560, 400, 900, 400, { face: grim, arms: hips }); tag(ctx, 960, 160, 'THE FLYING SQUAD', '#1d2a5a', '#fff', 66 * pop(lt, at(WS(43, 'flying')))); });
shot(44, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt), 1); for (let k = 0; k < 6; k++) tvSet(ctx, 420 + (k % 3) * 540, 300 + Math.floor(k / 3) * 380, .8, c => { c.fillStyle = '#2a3550'; c.fillRect(-200, -130, 400, 260); for (let j = 0; j < 8; j++) line(c, -180, -110 + j * 30 + ((t * 60 + k * 20) % 30), 180, -110 + j * 30 + ((t * 60 + k * 20) % 30), 2, 'rgba(255,255,255,.15)'); });
  D(ctx, DET, 960, 1080, 360, { face: grim, shadow: false }); });
shot(45, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt), 1); tvSet(ctx, 960, 480, 1.6, c => { c.fillStyle = '#3a4256'; c.fillRect(-200, -130, 400, 260); c.save(); c.scale(.25, .25); merc(c, 0, 400, 1); c.restore(); });
  const p = pop(lt, at(WS(45, 'white'))); if (p > 0) { ctx.save(); ctx.globalAlpha = p; circle(ctx, 960, 540, 200); ctx.lineWidth = 12; ctx.strokeStyle = REDC; ctx.stroke(); ctx.restore(); tag(ctx, 960, 900, 'WHITE MERCEDES', '#fff', INK, 60 * p); } });
shot(46, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0); merc(ctx, 1200, 900, 1); D(ctx, COLLINS, 560, 900, 420, { face: flat }); tag(ctx, 560, 260, 'KENNY COLLINS', '#fff', INK, 56 * pop(lt, at(WS(46, 'kenny')))); stamp(ctx, 1200, 360, 'HIS CAR', REDC, -.08, pop(lt, at(WS(46, 'belonged'))), 80); });
shot(47, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 1); merc(ctx, 960, 900, 1.3); const p = pop(lt, at(WS(47, 'hid'))); if (p > 0) bug(ctx, 960, 560, 1.1 * p, t); tag(ctx, 960, 140, 'BUGGED', REDC, '#fff', 70 * pop(lt, at(WS(47, 'microphones')))); });
shot(48, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, [PERKINS, JONES, COLLINS], 480, 480, 900, 400, { face: sly }); bubble(ctx, 480, 300, 'Biggest job\never!', 44, pop(lt, at(WS(48, 'bragged'))), 1); bubble(ctx, 960, 220, "Where's my\nshare?", 44, pop(lt, at(WS(48, 'argued'))), 1); bubble(ctx, 1440, 300, 'Reader\nbottled it!', 44, pop(lt, at(WS(48, 'complained'))), -1); bug(ctx, 1750, 900, .6, t); });
shot(49, 'cut', (ctx, lt, t, at) => { pubBG(ctx, drift(t, lt)); lineup(ctx, [PERKINS, CWOOD, JONES], 340, 260, 900, 340, { face: sly }); for (let k = 0; k < 3; k++) pint(ctx, 360 + k * 220, 700); D(ctx, DET, 1700, 900, 360, { face: grim, arms: think }); tag(ctx, 1700, 260, 'listening...', '#1d2a5a', '#fff', 44 * pop(lt, at(WS(49, 'detectives')))); });
// ===== ARRESTED =====
shot(50, 'whip', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); policeCar(ctx, 600, 900, 1, t, 1); policeCar(ctx, 1450, 900, 1, t + 1, 1); calPage(ctx, 960, 300, .8, 'MAY', '19', '2015', pop(lt, .2)); stamp(ctx, 960, 680, 'ARRESTED', REDC, -.08, pop(lt, at(WS(50, 'arrested'))), 110); });
shot(51, 'cut', (ctx, lt, t, at) => { courtroom(ctx, drift(t, lt)); lineup(ctx, W4, 300, 170, 900, 300, { face: sadF }); stamp(ctx, 1450, 240, 'GUILTY', REDC, -.08, pop(lt, at(WS(51, 'pleaded'))), 90); bigText(ctx, 'UP TO 7 YEARS', 1560, 600, 90, AMBER, pop(lt, at(WS(51, 'sentenced')))); });
shot(52, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt)); D(ctx, JONES, 600, 900, 420, { face: sly, arms: { L: [.2, -.05], R: [1.6, .2] } }); D(ctx, DET, 1360, 900, 420, { face: shock }); bubble(ctx, 760, 280, "I'll show you\nwhere it is.", 46, pop(lt, at(WS(52, 'offered'))), 1); });
shot(53, 'cut', (ctx, lt, t, at) => { duskSky(ctx, lt, t); ctx.fillStyle = '#3f5a36'; ctx.fillRect(-400, 900, 2800, 600); grave(ctx, 960, 900, .8, ['IN LOVING', 'MEMORY']); grave(ctx, 400, 900, .55, ['REST', 'IN PEACE']); grave(ctx, 1520, 900, .55, ['FOREVER', 'LOVED']);
  D(ctx, DET, 1220, 900, 380, { face: grim }); shovel(ctx, 1330, 760, .8, .3); const p = pop(lt, at(WS(53, 'police'))); if (p > 0) { bag(ctx, 760, 990, .7 * p, 1); for (let k = 0; k < 4; k++) sparkle(ctx, 700 + k * 40, 820, 16, t + k); } tag(ctx, 960, 140, 'A CEMETERY IN NORTH LONDON', '#fff', INK, 50 * pop(lt, at(WS(53, 'cemetery')))); });
// ===== BASIL =====
shot(54, 'whip', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); vignetteDark(ctx, .5); D(ctx, BASIL, 960, 900, 440, { face: grim }); bigQ(ctx, 960, 230, 160 * pop(lt, .2)); tag(ctx, 1500, 500, 'almost 3 years', '#fff', INK, 50 * pop(lt, at(WS(54, 'almost')))); });
shot(55, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt)); D(ctx, BASIL, 600, 900, 420, { face: shock, arms: { L: [2.6, .2], R: [2.6, .2] } }); D(ctx, DET, 1000, 900, 400, { face: grim }); tag(ctx, 600, 260, 'MICHAEL SEED', REDC, '#fff', 60 * pop(lt, at(WS(55, 'michael')))); tag(ctx, 600, 370, 'alarm expert', '#fff', INK, 46 * pop(lt, at(WS(55, 'alarm'))));
  const p = pop(lt, at(WS(55, 'jewels'))); if (p > 0) { gemPile(ctx, 1450, 900, 360 * p, 18, 6, t); goldBar(ctx, 1450, 760, .9 * p); } });
shot(56, 'cut', (ctx, lt, t, at) => { courtroom(ctx, drift(t, lt)); D(ctx, BASIL, 600, 900, 380, { face: sadF }); bigText(ctx, '10 YEARS', 1400, 300, 130, REDC, pop(lt, at(WS(56, '10')))); tag(ctx, 1400, 460, '2019', '#fff', INK, 50 * pop(lt, .2)); });
// ===== THE MISSING LOOT =====
shot(57, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); pie(ctx, 640, 520, 280, 2 / 3, clamp((lt - at(WS(57, 'two'))) / 1)); tag(ctx, 1300, 420, '2/3 NEVER FOUND', REDC, '#fff', 64 * pop(lt, at(WS(57, 'never')))); tag(ctx, 1300, 560, '1/3 recovered', GREEN, '#fff', 48 * pop(lt, at(WS(57, 'never')) + .3)); });
shot(58, 'cut', (ctx, lt, t, at) => { crossSection(ctx, drift(t, lt), t, 0); const sp = [['under floors', 'under', 520, 640], ['behind walls', 'behind', 1500, 300], ['in a garden', 'buried', 1560, 760]]; sp.forEach(([w, k0, x, y]) => { const p = pop(lt, at(WS(58, k0))); if (p > 0) { gemPile(ctx, x, y + 60, 200 * p, 10, 7, t); tag(ctx, x, y - 60, w, GOLD, INK, 44 * p); } }); bigQ(ctx, 960, 900, 120 * pop(lt, .2)); });
shot(59, 'cut', (ctx, lt, t, at) => { vaultRoom(ctx, drift(t, lt, 1.02, 1.06), t, { opened: 0, dark: .5 }); stamps(ctx, lt, [['???', at(WS(59, 'never')), 600, 400], ['SECRET', at(WS(59, 'because')), 1300, 600]], 90); });
// ===== WHY IT MATTERS =====
shot(60, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, GANG, 400, 280, 900, 380, { face: sly, arms: cheer }); bigText(ctx, 'OLD SCHOOL', 960, 200, 120, AMBER, pop(lt, at(WS(60, 'old')))); });
shot(61, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); card(ctx, 140, 220, 780, 620); card(ctx, 1000, 220, 780, 620); text(ctx, 'ANALOGUE', 530, 300, 66, INK, INK, 0); text(ctx, 'DIGITAL', 1390, 300, 66, FBIB, INK, 0); telephone(ctx, 530, 560, 1); D(ctx, PERKINS, 760, 820, 220, { face: grim });
  cctv(ctx, 1250, 520, 1.1, .3); bug(ctx, 1550, 700, .7, t); tag(ctx, 960, 960, '"analogue criminals in a digital world"', AMBER, INK, 46 * pop(lt, at(WS(61, 'analogue')))); });
shot(62, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 1); for (let k = 0; k < 5; k++) cctv(ctx, 160 + k * 400, 300 + (k % 2) * 80, .8, .3 + (k % 2) * .2); merc(ctx, 960, 900, 1); bug(ctx, 960, 620, .7, t); tag(ctx, 960, 120, 'NOWHERE TO HIDE', REDC, '#fff', 60 * pop(lt, at(WS(62, 'couldn')))); });
shot(63, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, GANG, 400, 280, 900, 360, { face: sly }); tag(ctx, 560, 200, 'GENIUS MASTERMINDS?', GOLD, INK, 52 * pop(lt, at(WS(63, 'genius')))); tag(ctx, 1360, 200, 'LUCKY & GREEDY?', REDC, '#fff', 52 * pop(lt, at(WS(63, 'lucky')))); tag(ctx, 960, 330, 'Tell me in the comments', '#fff', INK, 46 * pop(lt, at(WS(63, 'tell')))); });
function endScreen(ctx, lt, t) { vaultRoom(ctx, C0, t, { opened: .7, dark: .6, mess: 1 });
  for (const x of [250, 1010]) { rrect(ctx, x, 200, 660, 372, 26); ctx.fillStyle = 'rgba(10,14,24,.75)'; ctx.fill(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke(); ctx.setLineDash([]); }
  text(ctx, 'More true crime stories', 960, 120, 64, '#f4f1e8', INK, 0); text(ctx, "Subscribe so you don't miss the next case", 960, 660, 50, AMBER, INK, 6); }
shot('end', 'cut', (ctx, lt, t) => endScreen(ctx, lt, t));
finalize();
function shovel(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); line(ctx, 0, -200, 0, 60, 14, WOOD_D); path(ctx, [[-50, 60], [50, 60], [40, 150], [0, 180], [-40, 150]]); fillStroke(ctx, '#9aa3ad', 6); rrect(ctx, -40, -230, 80, 30, 10); fillStroke(ctx, WOOD_D, 5); ctx.restore(); }
