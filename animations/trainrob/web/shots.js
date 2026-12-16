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
// ---------- Great Train Robbery: people ----------
const beret = (c, hx, hy, hr) => { ellipse(c, hx - hr * .15, hy - hr * .82, hr * 1.0, hr * .32); fillStroke(c, '#3a4a2a', .012); };
const wigOver = (c, hx, hy, hr) => { for (let k = -3; k <= 3; k++) { circle(c, hx + k * hr * .3, hy - hr * .85 + Math.abs(k) * hr * .12, hr * .26); fillStroke(c, '#f2f0ea', .01); } for (const k of [-1, 1]) for (let j = 0; j < 3; j++) { circle(c, hx + k * hr * 1.05, hy - hr * .3 + j * hr * .35, hr * .22); fillStroke(c, '#f2f0ea', .01); } };
const REYNOLDS = { cols: ['#2a2f3a', '#2a2f3a'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { hairSlick(c, hx, hy, hr); thinGlasses(c, hx, hy, hr); }, torsoOver: shirtTie('#7a1f1f', false) };
const BIGGS = { cols: ['#6a4a3a', '#6a4a3a'], hat: 'none', belt: false, over: hairBob('#5a3a22') };
const BIGGS2 = { cols: ['#c9a77a', '#c9a77a'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { hairSlick(c, hx, hy, hr); moustache('#3a2a1a')(c, hx, hy, hr); } };
const BIGGS_OLD = { cols: ['#6a4a3a', '#6a4a3a'], hat: 'none', belt: false, over: greyHair };
const WILSON = { cols: ['#3a4a5a', '#3a4a5a'], hat: 'none', belt: false, over: hairSlick };
const ROB4 = { cols: ['#4a4a52', '#4a4a52'], hat: 'none', belt: false, over: beanie('#1d1d24') };
const ROB5 = { cols: ['#5a4a3a', '#5a4a3a'], hat: 'none', belt: false, over: capHat };
const SIGNALMAN = { cols: ['#4a5a3a', '#4a5a3a'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { greyHair(c, hx, hy, hr); moustache('#8a8a8a')(c, hx, hy, hr); } };
const OLDDRV = { cols: ['#5a5a4a', '#5a5a4a'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { greyHair(c, hx, hy, hr); thinGlasses(c, hx, hy, hr); } };
const MILLS = { cols: ['#2f4a7a', '#2f4a7a'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { greyHair(c, hx, hy, hr); capHat(c, hx, hy, hr); } };
const WHITBY = { cols: ['#2f4a7a', '#2f4a7a'], hat: 'none', belt: false, over: capHat };
const POST = { cols: ['#7a2a2a', '#7a2a2a'], hat: 'none', belt: false, over: hairSlick };
const POST2 = { cols: ['#7a2a2a', '#7a2a2a'], hat: 'none', belt: false, over: greyHair };
const BOBBY = { cols: ['#1d2c4f', '#1d2c4f'], hat: 'none', belt: true, over: policeCap };
const JUDGE = { cols: ['#1a1a1a', '#1a1a1a'], hat: 'none', belt: false, over: wigOver };
const TGANG = [REYNOLDS, BIGGS, WILSON, ROB4, ROB5];
const soldier = o => C(o, { cols: ['#4a5a3a', '#4a5a3a'], over: beret });
const worried = { eyes: 'wide', mouth: 'flat' };

// ---------- Great Train Robbery: places + props ----------
function rails(ctx, y, off = 0) { for (let x = -440 + (off % 60 + 60) % 60; x < 2400; x += 60) { ctx.fillStyle = '#5a4030'; ctx.fillRect(x, y + 4, 40, 16); } line(ctx, -400, y, 2400, y, 10, '#9aa3ad'); line(ctx, -400, y - 5, 2400, y - 5, 3, INK); }
function hills(ctx, y, col, amp = 50, seed = 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-400, 1500); for (let x = -400; x <= 2400; x += 60) ctx.lineTo(x, y + Math.sin(x * .004 + seed) * amp + Math.sin(x * .011 + seed * 2) * amp * .4); ctx.lineTo(2400, 1500); ctx.closePath(); ctx.fill(); }
function countryNight(ctx, c, o = {}) { nightBG(ctx, c); stars(ctx, 60, 4, .6); if (o.moon !== false) moon(ctx, 1600, 170, 56); hills(ctx, 690, '#16233a', 50); if (o.trees !== false) forest(ctx, 790, 5, 12, 120, 230, .8, -200, 2200); ctx.fillStyle = '#1b2a22'; ctx.fillRect(-400, 790, 2800, 800); line(ctx, -400, 790, 2400, 790, 6); if (o.rails !== false) rails(ctx, o.railY || 870, o.off || 0); }
function countryDay(ctx, c, o = {}) { gridBG(ctx, c, '#9fc6e6', '#dcecf6', 'rgba(255,255,255,.08)'); drawCloud(ctx, 300, 180, 120, 1); drawCloud(ctx, 1500, 150, 100, 3); hills(ctx, 690, '#8fb36a', 50); hills(ctx, 760, '#6f9a52', 30, 2); ctx.fillStyle = '#7aa85a'; ctx.fillRect(-400, 830, 2800, 800); line(ctx, -400, 830, 2400, 830, 6); }
function wheelsRow(ctx, xs, y, r, t = 0) { for (const x of xs) { circle(ctx, x, y, r); fillStroke(ctx, '#2a2e36', 6); const a = -t * 8; line(ctx, x, y, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, 4, '#9aa3ad'); } }
function loco(ctx, x, base, s, o = {}) { const t = o.t || 0; ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  if (o.lights) { ctx.save(); const g = ctx.createLinearGradient(-380, -150, -1400, -100); g.addColorStop(0, 'rgba(255,236,170,.55)'); g.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-380, -170); ctx.lineTo(-1500, -320); ctx.lineTo(-1500, 40); ctx.closePath(); ctx.fill(); ctx.restore(); }
  path(ctx, [[-300, -330], [340, -330], [340, -60], [-380, -60], [-380, -230]]); fillStroke(ctx, '#2f5d46', 7);
  path(ctx, [[-380, -150], [-380, -60], [-300, -60], [-300, -150]]); fillStroke(ctx, '#f2c230', 5);
  rrect(ctx, -330, -300, 90, 70, 8); fillStroke(ctx, '#bfe0f2', 5); for (let k = 0; k < 4; k++) { rrect(ctx, -170 + k * 120, -270, 70, 60, 6); fillStroke(ctx, '#244a37', 5); }
  line(ctx, -300, -120, 340, -120, 5, '#e8e2d2'); circle(ctx, -366, -100, 14); ctx.fillStyle = o.lights ? '#fff4c2' : '#e8e2d2'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  rrect(ctx, -300, -62, 220, 30, 6); fillStroke(ctx, '#2a2e36', 5); rrect(ctx, 100, -62, 220, 30, 6); fillStroke(ctx, '#2a2e36', 5); wheelsRow(ctx, [-260, -190, -120, 140, 210, 280], -22, 30, t);
  if (o.label) text(ctx, o.label, 20, -170, 40, '#f2c230', INK, 0); ctx.restore(); }
function coach(ctx, x, base, s, o = {}) { const t = o.t || 0; ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -300, -320, 600, 260, 14); fillStroke(ctx, o.hvp ? '#5a1a1a' : '#7a2a2a', 7);
  if (o.hvp) { for (let k = 0; k < 3; k++) { rrect(ctx, -230 + k * 170, -270, 100, 70, 6); fillStroke(ctx, '#2a1a1a', 5); for (let j = 1; j < 4; j++) line(ctx, -230 + k * 170 + j * 25, -270, -230 + k * 170 + j * 25, -200, 4, '#9aa3ad'); } text(ctx, 'H.V.P.', 0, -130, 44, GOLD, INK, 0); }
  else { for (let k = 0; k < 5; k++) { rrect(ctx, -260 + k * 108, -270, 80, 70, 6); fillStroke(ctx, o.lit ? '#ffd97a' : '#cfe6f5', 5); } text(ctx, 'ROYAL MAIL', 0, -130, 36, GOLD, INK, 0); }
  if (o.smash) { path(ctx, [[-60, -300], [60, -300], [80, -70], [-80, -70]]); fillStroke(ctx, '#1a0f0f', 6); }
  wheelsRow(ctx, [-220, -150, 150, 220], -30, 30, t); ctx.restore(); }
function mailTrain(ctx, x, base, s, o = {}) { const n = o.cars == null ? 3 : o.cars; for (let k = n - 1; k >= 0; k--) coach(ctx, x + s * (380 + 310 + k * 620), base, s, { t: o.t, hvp: o.hvp === k, lit: o.lit, smash: o.smash && o.hvp === k }); loco(ctx, x, base, s, o); }
function signalPost(ctx, x, base, s, o = {}) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -14, -700, 28, 700, 4); fillStroke(ctx, '#6c727c', 6); rrect(ctx, -80, -900, 160, 260, 30); fillStroke(ctx, '#15151b', 7);
  const g = o.state === 'green' && !o.glove, r = o.state === 'red';
  circle(ctx, 0, -840, 46); ctx.fillStyle = g ? '#3ddc6a' : '#1d3a25'; ctx.fill(); if (g) { circle(ctx, 0, -840, 90); ctx.fillStyle = 'rgba(61,220,106,.25)'; ctx.fill(); }
  circle(ctx, 0, -700, 46); ctx.fillStyle = r ? '#ff3b30' : '#3a1515'; ctx.fill(); if (r) { circle(ctx, 0, -700, 100); ctx.fillStyle = 'rgba(255,59,48,.3)'; ctx.fill(); }
  if (o.glove) glove(ctx, 0, -840, o.glove); ctx.restore(); }
function glove(ctx, x, y, s = 1) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -58, -60, 116, 120, 40); fillStroke(ctx, '#8a5a2a', 6); rrect(ctx, 40, -20, 50, 34, 16); fillStroke(ctx, '#8a5a2a', 5); for (let k = -1; k <= 1; k++) line(ctx, k * 28, -60, k * 28, -20, 4, '#5a3a1a'); rrect(ctx, -58, 40, 116, 30, 8); fillStroke(ctx, '#6a4a2a', 5); ctx.restore(); }
function battery(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -60, -90, 120, 180, 12); fillStroke(ctx, '#2a2e36', 6); rrect(ctx, -60, -90, 120, 50, 12); fillStroke(ctx, GOLD, 6); rrect(ctx, -16, -110, 32, 22, 4); fillStroke(ctx, '#c3cad3', 4); text(ctx, '6V', 0, 30, 44, '#fff', INK, 0); ctx.restore(); }
function wire(ctx, x1, y1, x2, y2, col = '#d8312b') { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(x1, y1 + 120, x2, y2 + 120, x2, y2); ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke(); }
function trackPhone(ctx, x, base, s, cut = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); line(ctx, 0, 0, 0, -420, 16, '#6a4a30'); rrect(ctx, -70, -420, 140, 160, 10); fillStroke(ctx, '#2a2e36', 6); rotaryPhone(ctx, 0, -330, .3);
  line(ctx, 0, -420, 0, -600, 5, INK); if (cut) { line(ctx, 0, -600, 260, -660, 5, INK); line(ctx, 330, -680, 700, -700, 5, INK); path(ctx, [[260, -700], [330, -640], [300, -700]]); ctx.fillStyle = GOLD; ctx.fill(); } else line(ctx, 0, -600, 700, -700, 5, INK); ctx.restore(); }
function lorry(ctx, x, base, s, col = '#4a5a3a') { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -380, -360, 520, 300, 12); fillStroke(ctx, '#7a8a5a', 7); ctx.beginPath(); ctx.moveTo(-380, -360); ctx.quadraticCurveTo(-120, -440, 140, -360); ctx.closePath(); fillStroke(ctx, '#7a8a5a', 7);
  path(ctx, [[160, -300], [300, -300], [360, -170], [360, -60], [160, -60]]); fillStroke(ctx, col, 7); rrect(ctx, 200, -280, 100, 90, 8); fillStroke(ctx, '#bfe0f2', 5); for (const k of [-280, -80, 260]) { circle(ctx, k, -50, 55); fillStroke(ctx, '#2a2e36', 7); circle(ctx, k, -50, 20); fillStroke(ctx, '#9aa3ad', 5); } ctx.restore(); }
function mailbag(ctx, x, base, s = 1, rot = 0) { ctx.save(); ctx.translate(x, base); ctx.rotate(rot); ctx.scale(s, s); path(ctx, [[-90, 0], [-110, -140], [-40, -190], [40, -190], [110, -140], [90, 0]]); fillStroke(ctx, '#b8a88a', 6); line(ctx, -40, -190, 40, -190, 10, '#6a4a2a'); rrect(ctx, -46, -110, 92, 46, 6); fillStroke(ctx, '#fff', 4); text(ctx, 'GPO', 0, -82, 28, INK, INK, 0); ctx.restore(); }
function gbp(ctx, x, y, w, rot = 0, five = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -w / 2, -w * .26, w, w * .52, w * .04); fillStroke(ctx, five ? '#7fa6d6' : '#8cc48a', Math.max(3, w * .025)); circle(ctx, w * .26, 0, w * .13); ctx.lineWidth = Math.max(2, w * .015); ctx.strokeStyle = INK; ctx.stroke(); text(ctx, five ? '£5' : '£1', -w * .22, w * .04, w * .24, INK, INK, 0); ctx.restore(); }
function notePile(ctx, x, base, w, n, seed = 1) { const r = rng(seed); for (let k = 0; k < n; k++) { const rr = Math.sqrt(k / n); gbp(ctx, x + (r() - .5) * w * (1 - rr * .7), base - rr * w * .35 - 20, 120, (r() - .5) * .9, r() < .5 ? 1 : 0); } }
function ukMap(ctx, x, y, s, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const pts = [[-40, -420], [40, -440], [80, -360], [40, -300], [70, -220], [120, -120], [150, -20], [190, 80], [230, 170], [220, 240], [120, 280], [0, 300], [-120, 320], [-60, 250], [-30, 180], [-80, 110], [-40, 40], [-70, -40], [-100, -120], [-60, -200], [-110, -280], [-80, -350]];
  path(ctx, pts); fillStroke(ctx, '#a9c98a', 8); const G = [-50, -210], L = [150, 230], B = [110, 190];
  circle(ctx, G[0], G[1], 16); fillStroke(ctx, REDC, 5); circle(ctx, L[0], L[1], 16); fillStroke(ctx, REDC, 5); text(ctx, 'Glasgow', G[0] - 30, G[1] - 40, 40, INK, '#fff', 6); text(ctx, 'London', L[0] + 40, L[1] + 50, 40, INK, '#fff', 6);
  const p = o.route || 0; if (p > 0) { ctx.save(); ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(G[0], G[1]); const n = 30; for (let k = 1; k <= n * p; k++) { const u = k / n; ctx.lineTo(lerp(G[0], L[0], u) + Math.sin(u * Math.PI) * 60, lerp(G[1], L[1], u)); } ctx.lineWidth = 10; ctx.strokeStyle = '#2f63c9'; ctx.stroke(); ctx.restore(); }
  if (o.bridge) { star5(ctx, B[0] - 30, B[1] - 30, 30 * o.bridge); ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore(); }
function bridgeScene(ctx, c, t, o = {}) { nightBG(ctx, c); stars(ctx, 50, 6, .5); moon(ctx, 260, 150, 50); hills(ctx, 640, '#16233a', 40, 3);
  ctx.fillStyle = '#1b2a22'; path(ctx, [[-400, 600], [1250, 600], [1650, 980], [2400, 980], [2400, 1500], [-400, 1500]]); ctx.fill(); line(ctx, -400, 600, 1250, 600, 6); line(ctx, 1250, 600, 1650, 980, 6); line(ctx, 1650, 980, 2400, 980, 6);
  rrect(ctx, 300, 640, 360, 330, 6); fillStroke(ctx, '#0c111a', 6); ctx.fillStyle = '#5a5f68'; ctx.fillRect(250, 600, 460, 50); line(ctx, 250, 650, 710, 650, 6); text(ctx, 'BRIDEGO BRIDGE', 480, 630, 28, '#fff', INK, 0);
  rails(ctx, 600, 0); }
function farmScene(ctx, c, o = {}) { if (o.night) { nightBG(ctx, c); stars(ctx, 50, 2, .5); hills(ctx, 700, '#16233a', 40); ctx.fillStyle = '#1b2a22'; } else { countryDay(ctx, c); ctx.fillStyle = '#7aa85a'; } ctx.fillRect(-400, 830, 2800, 800);
  rrect(ctx, 1150, 520, 520, 310, 6); fillStroke(ctx, '#8a4a3a', 7); path(ctx, [[1120, 530], [1410, 380], [1700, 530]]); fillStroke(ctx, '#5a3a2a', 7); rrect(ctx, 1340, 640, 140, 190, 6); fillStroke(ctx, '#3a2a1a', 6);
  house(ctx, 650, 830, 1.25); if (o.night) { ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = '#ffd97a'; for (const k of [-1, 1]) ctx.fillRect(650 + k * 162 - 56, 830 - 250, 112, 100); ctx.restore(); }
  if (o.sign !== false) { line(ctx, 260, 830, 260, 690, 10, WOOD_D); rrect(ctx, 120, 620, 300, 80, 8); fillStroke(ctx, '#f4ead2', 6); text(ctx, 'LEATHERSLADE FARM', 270, 662, 24, INK, INK, 0); } }
function farmRoom(ctx, c, dark = 0) { roomBG(ctx, c, dark); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-400, 880, 2800, 600); line(ctx, -400, 880, 2400, 880, 6); rrect(ctx, 1600, 160, 240, 240, 8); fillStroke(ctx, '#2a3550', 7); line(ctx, 1720, 160, 1720, 400, 6); line(ctx, 1600, 280, 1840, 280, 6); }
function bigTable(ctx, x, y, w) { rrect(ctx, x - w / 2, y, w, 34, 8); fillStroke(ctx, WOOD, 6); for (const k of [-1, 1]) line(ctx, x + k * (w / 2 - 50), y + 34, x + k * (w / 2 - 50), 880, 14, WOOD_D); }
function monopoly(ctx, x, y, s, rot = 0, o = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -300, -300, 600, 600, 10); fillStroke(ctx, '#dfeedd', 8); rrect(ctx, -220, -220, 440, 440, 4); fillStroke(ctx, '#cfe5cc', 5);
  const cols = ['#8a4a2a', '#8fd0f0', '#d84a9a', '#f29a2a', REDC, GOLD, GREEN, '#2f4aa0']; for (let side = 0; side < 4; side++) { ctx.save(); ctx.rotate(side * Math.PI / 2); for (let k = 0; k < 7; k++) { rrect(ctx, -220 + k * 62.8, 220, 62.8, 80, 2); fillStroke(ctx, '#f4f1e8', 3); ctx.fillStyle = cols[(side * 2 + (k > 3 ? 1 : 0)) % 8]; ctx.fillRect(-218 + k * 62.8, 222, 59, 20); } ctx.restore(); }
  ctx.save(); ctx.rotate(-.7); rrect(ctx, -190, -40, 380, 80, 8); fillStroke(ctx, REDC, 6); text(ctx, 'MONOPOLY', 0, 14, 52, '#fff', INK, 0); ctx.restore();
  if (o.prints) for (let k = 0; k < 3; k++) fingerprint(ctx, [-150, 120, 30][k], [-120, -40, 140][k], 46, '#2f63c9', o.prints); ctx.restore(); }
function ketchup(ctx, x, base, s = 1, prints = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); path(ctx, [[-70, 0], [-80, -200], [-40, -280], [-30, -360], [30, -360], [40, -280], [80, -200], [70, 0]]); fillStroke(ctx, '#d8312b', 7); rrect(ctx, -34, -400, 68, 44, 8); fillStroke(ctx, '#f4f1e8', 6); rrect(ctx, -60, -170, 120, 90, 8); fillStroke(ctx, '#f4f1e8', 5); text(ctx, 'KETCHUP', 0, -122, 22, INK, INK, 0); if (prints) fingerprint(ctx, 10, -230, 34, '#2f63c9', prints); ctx.restore(); }
function plate(ctx, x, y, s = 1, prints = 0) { ellipse(ctx, x, y, 120 * s, 40 * s); fillStroke(ctx, '#f4f1e8', 6); ellipse(ctx, x, y, 70 * s, 22 * s); ctx.lineWidth = 3; ctx.strokeStyle = '#c3cad3'; ctx.stroke(); if (prints) fingerprint(ctx, x + 40 * s, y - 4, 24 * s, '#2f63c9', prints); }
function fingerprint(ctx, x, y, r, col = '#2f63c9', a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); for (let k = 1; k <= 6; k++) { ctx.beginPath(); ctx.ellipse(0, 0, r * k / 6, r * 1.3 * k / 6, 0, Math.PI * .1 * (k % 2), Math.PI * (1.9 + .1 * (k % 2))); ctx.lineWidth = r * .07; ctx.strokeStyle = col; ctx.stroke(); } ctx.restore(); }
function cabInside(ctx, c) { roomBG(ctx, c, 1); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(30,60,45,.55)'; ctx.fillRect(0, 0, W, H); cam(ctx, c); rrect(ctx, 260, 120, 1400, 360, 20); fillStroke(ctx, '#0b0f18', 8); stars(ctx, 30, 9, .4);
  rrect(ctx, 200, 600, 1520, 300, 14); fillStroke(ctx, '#3a414c', 8); for (let k = 0; k < 4; k++) { circle(ctx, 420 + k * 200, 700, 56); fillStroke(ctx, '#e8e2d2', 6); line(ctx, 420 + k * 200, 700, 420 + k * 200 + 30, 670, 6); }
  for (let k = 0; k < 3; k++) { line(ctx, 1250 + k * 130, 640, 1220 + k * 130, 520, 14, '#9aa3ad'); circle(ctx, 1220 + k * 130, 515, 26); fillStroke(ctx, [REDC, GOLD, '#2f63c9'][k], 6); } }
function prisonWall(ctx, c, t, o = {}) { nightBG(ctx, c); stars(ctx, 40, 8, .5); ctx.fillStyle = '#8a8478'; ctx.fillRect(-400, 220, 1500, 1300); for (let y = 240; y < 1000; y += 60) for (let x = -400 + (y / 60 % 2) * 60; x < 1100; x += 120) { ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, 120, 60); }
  line(ctx, 1100, 220, 1100, 1500, 8); text(ctx, 'PRISON', 500, 330, 60, '#3a3a3a', INK, 0); ctx.fillStyle = '#2a2e36'; ctx.fillRect(1100, 900, 1300, 600); line(ctx, 1100, 900, 2400, 900, 6);
  if (o.ladder) { const L = o.ladder; for (const k of [1150, 1230]) line(ctx, k, 220, k, 220 + 520 * L, 6, '#c9a77a'); for (let y = 260; y < 220 + 520 * L; y += 60) line(ctx, 1150, y, 1230, y, 6, '#c9a77a'); } }
function postcard(ctx, x, y, w, h, label, bg, p = 1, inner) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.rotate(-.03); rrect(ctx, -w / 2, -h / 2, w, h, 16); fillStroke(ctx, '#f4f1e8', 8); rrect(ctx, -w / 2 + 24, -h / 2 + 24, w - 48, h - 120, 10); fillStroke(ctx, bg, 5); ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 120); ctx.clip(); if (inner) inner(); ctx.restore(); text(ctx, label, 0, h / 2 - 48, 48, INK, INK, 0); ctx.restore(); }
function grill(ctx, x, base, s, t) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); line(ctx, -80, 0, -50, -160, 8); line(ctx, 80, 0, 50, -160, 8); ctx.beginPath(); ctx.arc(0, -170, 130, 0, Math.PI); fillStroke(ctx, '#2a2e36', 7); for (let k = 0; k < 4; k++) { const p = (t * .6 + k / 4) % 1; circle(ctx, Math.sin(p * 9 + k) * 30, -200 - p * 260, 26 + p * 30); ctx.fillStyle = `rgba(220,220,220,${.5 * (1 - p)})`; ctx.fill(); } ctx.restore(); }
function micStand(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); line(ctx, 0, 0, 0, -420, 8); line(ctx, -70, 0, 70, 0, 10); rrect(ctx, -24, -500, 48, 90, 22); fillStroke(ctx, '#2a2e36', 6); ctx.restore(); }
function musicNotes(ctx, x, y, t) { for (let k = 0; k < 4; k++) { const p = (t * .5 + k / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - p; text(ctx, k % 2 ? '♪' : '♫', x + k * 70 + Math.sin(p * 6) * 20, y - p * 220, 70, GOLD, INK, 4); ctx.restore(); } }
function crowdChain(ctx, pts, t) { pts.forEach(([x, y], k) => { const ph = Math.sin(t * 4 + k * 1.1); D(ctx, soldier(TGANG[k % 5]), x, y, 260, { face: grim, arms: { L: [1.9 + ph * .4, .4], R: [1.7 - ph * .4, .4] } }); const bx = x + ph * 60; if (k < pts.length - 1) mailbag(ctx, bx + 40, y - 180, .55, ph * .2); }); }

// ---------- shots ----------
// ===== HOOK =====
shot(0, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt, 1, 1.06), { off: 0 }); const stop = lt > at(WS(0, 'stopped')); signalPost(ctx, 1500, 870, .75, { state: lt > at(WS(0, 'glove')) ? 'red' : 'green', glove: lt > at(WS(0, 'glove')) ? 1 : 0 });
  const x = stop ? 520 : lerp(-900, 520, ease(clamp(lt / Math.max(.1, at(WS(0, 'stopped'))))));  mailTrain(ctx, x, 870, .62, { lights: 1, t: stop ? 0 : t, cars: 3, lit: 1 });
  tag(ctx, 440, 120, 'ENGLAND, AUGUST 1963', '#fff', INK, 52 * pop(lt, .2)); const g = pop(lt, at(WS(0, 'glove'))), b = pop(lt, at(WS(0, 'batteries')));
  if (g > 0) { glove(ctx, 1150, 380, 1.1 * g); tag(ctx, 1150, 230, 'A GLOVE', GOLD, INK, 48 * g); } if (b > 0) { battery(ctx, 1690, 430, .9 * b); tag(ctx, 1690, 260, 'BATTERIES', GOLD, INK, 48 * b); } });
shot(1, 'cut', (ctx, lt, t, at) => { farmRoom(ctx, drift(t, lt), 0); bigTable(ctx, 960, 760, 1300); notePile(ctx, 960, 760, 1100 * clamp(lt / 2 + .3), 70, 4);
  if (lt > at(WS(1, '2.6'))) counterNum(ctx, lt, at(WS(1, '2.6')), 1.3, 2600000, 960, 280, 150, v => '£' + Math.round(v).toLocaleString('en-US'), AMBER);
  const p = pop(lt, at(WS(1, 'today'))); if (p > 0) tag(ctx, 960, 450, "TODAY: MORE THAN £50 MILLION", REDC, '#fff', 56 * p); });
shot(2, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); newspaper(ctx, 960, 470, 1100, -.02, 'THE GREAT TRAIN ROBBERY', 'Mail train raided, millions gone'); const p = pop(lt, at(WS(2, 'never'))); if (p > 0) stamp(ctx, 1450, 800, 'MOST NEVER FOUND', REDC, -.08, p, 70); });
shot(3, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, TGANG, 300, 160, 900, 300, { face: grim }); const p = pop(lt, at(WS(3, 'board'))); if (p > 0) monopoly(ctx, 1420, 480, .85 * p, -.12); bigQ(ctx, 1420, 150, 150 * pop(lt, at(WS(3, 'mistake')))); tag(ctx, 620, 240, 'ONE SILLY MISTAKE', REDC, '#fff', 58 * pop(lt, at(WS(3, 'silly')))); });
shot(4, 'cut', (ctx, lt, t, at) => { prisonWall(ctx, drift(t, lt), t, { ladder: clamp(lt / 1.5) }); D(ctx, BIGGS, 1190, lerp(260, 640, ease(clamp((lt - .8) / 2))), 300, { face: sly, arms: { L: [2.8, .3], R: [2.9, .3] } }); van(ctx, 1700, 900, 1.1, '#c9a77a');
  const p = pop(lt, at(WS(4, '36'))); if (p > 0) { bigText(ctx, '36 YEARS', 1560, 300, 110, AMBER, p); tag(ctx, 1560, 430, 'ON THE RUN', '#fff', INK, 50 * p); } });
// ===== THE MAIL TRAIN =====
shot(5, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); ukMap(ctx, 760, 560, 1.15, { route: clamp((lt - at(WS(5, 'glasgow'))) / 2.5) }); mailTrain(ctx, 1500, 900, .38, { t, cars: 2 });
  tag(ctx, 1480, 250, 'THE TRAVELLING POST OFFICE', GOLD, INK, 46 * pop(lt, at(WS(5, 'travelling')))); });
shot(6, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt), 0); for (let k = 0; k < 4; k++) { rrect(ctx, 200 + k * 420, 220, 340, 380, 8); fillStroke(ctx, '#c9a77a', 6); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { rrect(ctx, 220 + k * 420 + q * 80, 240 + r * 90, 64, 74, 3); fillStroke(ctx, '#f4ead2', 3); } }
  D(ctx, POST, 520, 920, 340, { face: smooth, arms: { L: [1.6 + Math.sin(t * 6) * .3, .3], R: [1.4, .2] } }); D(ctx, POST2, 1340, 920, 340, { face: smooth, arms: { L: [1.4, .2], R: [1.6 + Math.cos(t * 6) * .3, .3] } });
  const p = pop(lt, at(WS(6, 'one'))); if (p > 0) tag(ctx, 960, 120, 'BUT ONE CARRIAGE WAS DIFFERENT', REDC, '#fff', 52 * p); });
shot(7, 'cut', (ctx, lt, t, at) => { countryDay(ctx, drift(t, lt, 1.08, 1.12)); rails(ctx, 900); coach(ctx, 960, 900, 1.25, { hvp: 1 }); tag(ctx, 960, 140, 'HIGH VALUE PACKAGES', GOLD, INK, 56 * pop(lt, at(WS(7, 'high'))));
  const p = pop(lt, at(WS(7, 'used'))); if (p > 0) { notePile(ctx, 300, 600, 300 * p, 18, 2); tag(ctx, 300, 330, 'USED BANKNOTES', '#fff', INK, 42 * p); } const d = pop(lt, at(WS(7, 'destroyed'))); if (d > 0) stamp(ctx, 1480, 460, 'TO BE DESTROYED', REDC, .08, d, 54); });
shot(8, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); gbp(ctx, 960, 460, 720, -.04, 1); const p = pop(lt, at(WS(8, 'no'))); if (p > 0) { bigText(ctx, 'SERIAL Nº ???', 960, 800, 90, REDC, p); } const q = pop(lt, at(WS(8, 'impossible'))); if (q > 0) stamp(ctx, 1500, 220, 'UNTRACEABLE', REDC, -.1, q, 70); });
shot(9, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt), { off: -t * 400 }); coach(ctx, 960, 870, 1.0, { hvp: 1, t }); speed(ctx, t, .25); const p = pop(lt, at(WS(9, 'few'))); if (p > 0) tag(ctx, 960, 250, 'A NORMAL NIGHT: A FEW £100,000', '#fff', INK, 50 * p); });
shot(10, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); calPage(ctx, 420, 430, 1.2, 'HOLIDAY', 'MON', 'SCOTLAND', pop(lt, at(WS(10, 'bank')))); const f = clamp((lt - at(WS(10, 'packed'))) / 1.5);
  rrect(ctx, 900, 200, 820, 620, 14); fillStroke(ctx, '#5a1a1a', 8); notePile(ctx, 1310, 800, 700 * (.25 + .75 * f), Math.round(14 + 70 * f), 7); tag(ctx, 1310, 150, 'FAR MORE CASH', GOLD, INK, 56 * pop(lt, at(WS(10, 'far')))); });
// ===== THE GANG =====
shot(11, 'whip', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0); plainCar(ctx, 1300, 900, 1.2, '#c9312b'); D(ctx, REYNOLDS, 620, 900, 440, { face: sly }); tag(ctx, 620, 280, 'BRUCE REYNOLDS', '#fff', INK, 56 * pop(lt, at(WS(11, 'bruce'))));
  const p = pop(lt, at(WS(11, 'giant'))); if (p > 0) bubble(ctx, 1150, 300, 'One giant job.', 54, p, -1); });
shot(12, 'cut', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); silhouette(ctx, 960, 900, 460, '#05070c'); ctx.save(); ctx.globalAlpha = .9; bigQ(ctx, 960, 300, 260 * pop(lt, at(WS(12, 'nobody')))); ctx.restore(); tag(ctx, 960, 120, '"THE ULSTERMAN"', GOLD, INK, 64 * pop(lt, at(WS(12, 'ulsterman')))); });
shot(13, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); checklist(ctx, lt, 640, 360, [['Which train', 1, at(WS(13, 'which'))], ['Which coach', 1, at(WS(13, 'coach'))], ['When the money is on board', 1, at(WS(13, 'when'))]], 64, 170, INK); });
shot(14, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); for (let k = 0; k < 15; k++) { const p = pop(lt, .1 + k * .08); if (p <= 0) continue; D(ctx, [ROB4, ROB5, WILSON, BIGGS, REYNOLDS, SIGNALMAN][k % 6], 220 + (k % 8) * 210 + (k >= 8 ? 105 : 0), k >= 8 ? 960 : 640, 250 * p, { face: grim }); }
  bigText(ctx, 'AROUND 15 MEN', 960, 150, 100, AMBER, pop(lt, at(WS(14, '15')))); });
shot(15, 'cut', (ctx, lt, t, at) => { countryDay(ctx, drift(t, lt)); rails(ctx, 900); signalPost(ctx, 380, 900, .7, { state: 'green' }); D(ctx, SIGNALMAN, 650, 900, 380, { face: sly }); tag(ctx, 650, 300, 'SIGNALS EXPERT', '#fff', INK, 46 * pop(lt, at(WS(15, 'signals'))));
  const p = pop(lt, at(WS(15, 'retired'))); if (p > 0) { D(ctx, OLDDRV, 1350, 900, 380 * p, { face: smooth }); tag(ctx, 1350, 300, 'RETIRED TRAIN DRIVER', GOLD, INK, 46 * p); } });
shot(16, 'cut', (ctx, lt, t, at) => { londonStreet(ctx, drift(t, lt), 0); D(ctx, OLDDRV, 1300, 900, 380, { face: smooth }); D(ctx, BIGGS, 650, 900, 420, { face: sly, arms: { L: [.3, -.1], R: [1.5, .3] } });
  tag(ctx, 650, 300, 'RONNIE BIGGS', REDC, '#fff', 58 * pop(lt, at(WS(16, 'ronnie')))); const p = pop(lt, at(WS(16, 'remember'))); if (p > 0) bigText(ctx, 'REMEMBER THIS NAME', 960, 140, 90, AMBER, p); });
shot(17, 'cut', (ctx, lt, t, at) => { farmScene(ctx, drift(t, lt), {}); tag(ctx, 960, 140, 'THE HIDEOUT', REDC, '#fff', 60 * pop(lt, at(WS(17, 'hideout')))); const p = pop(lt, at(WS(17, '45'))); if (p > 0) tag(ctx, 1500, 300, '45 km from the spot', '#fff', INK, 46 * p); });
shot(18, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); ukMap(ctx, 760, 560, 1.15, { route: 1, bridge: pop(lt, at(WS(18, 'bridego'))) }); tag(ctx, 1450, 420, 'BUCKINGHAMSHIRE', '#fff', INK, 50 * pop(lt, at(WS(18, 'buckinghamshire')))); tag(ctx, 1450, 560, 'BRIDEGO BRIDGE', GOLD, INK, 56 * pop(lt, at(WS(18, 'bridego')))); });
// ===== THE NIGHT =====
shot(19, 'whip', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt), { rails: false }); calPage(ctx, 260, 250, .9, 'AUGUST', '8', '1963', pop(lt, .1)); lorry(ctx, 1450, 900, 1.0); for (let k = 0; k < 4; k++) D(ctx, soldier(TGANG[k]), 380 + k * 190, 900, 330, { face: grim, legs: walk(t + k * .4, 6) });
  tag(ctx, 760, 420, 'DRESSED LIKE SOLDIERS', GOLD, INK, 50 * pop(lt, at(WS(19, 'soldiers')))); });
shot(20, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt), { off: -t * 900 }); mailTrain(ctx, lerp(2300, -900, clamp(lt / 6)), 870, .6, { lights: 1, t, lit: 1 }); speed(ctx, t, .3); timeStamp(ctx, 300, 130, '3:00 AM', pop(lt, at(WS(20, '3')))); });
shot(21, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt, 1.05, 1.1), {}); const r = lt > at(WS(21, 'red')); signalPost(ctx, 960, 900, .85, { state: r ? 'red' : 'green' });
  const g = pop(lt, at(WS(21, 'green'))), q = pop(lt, at(WS(21, 'red'))); if (g > 0) tag(ctx, 500, 250, 'GREEN = KEEP GOING', '#3ddc6a', INK, 50 * g); if (q > 0) tag(ctx, 1440, 400, 'RED = STOP', REDC, '#fff', 50 * q); });
shot(22, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt, 1.1, 1.14), { rails: false }); const gl = clamp((lt - at(WS(22, 'glove'))) / .5); signalPost(ctx, 760, 900, .9, { state: lt > at(WS(22, 'wired')) + .6 ? 'red' : 'green', glove: gl });
  const b = pop(lt, at(WS(22, 'batteries'))); if (b > 0) { battery(ctx, 1450, 760, b); if (lt > at(WS(22, 'wired'))) wire(ctx, 1450, 660, 820, 270); } D(ctx, soldier(SIGNALMAN), 1150, 900, 330, { face: sly }); });
shot(23, 'cut', (ctx, lt, t, at) => { cabInside(ctx, drift(t, lt)); ctx.save(); circle(ctx, 1450, 260, 40); ctx.fillStyle = '#ff3b30'; ctx.fill(); circle(ctx, 1450, 260, 80); ctx.fillStyle = 'rgba(255,59,48,.3)'; ctx.fill(); ctx.restore(); D(ctx, MILLS, 760, 960, 420, { face: worried, arms: { L: [.4, -.1], R: [1.7, .2] } });
  tag(ctx, 760, 330, 'DRIVER JACK MILLS', '#fff', INK, 50 * pop(lt, at(WS(23, 'jack')))); const p = pop(lt, at(WS(23, 'stopped'))); if (p > 0) stamp(ctx, 1450, 560, 'STOPPED', REDC, -.08, p, 80); });
shot(24, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt), {}); trackPhone(ctx, 1150, 870, 1, lt > at(WS(24, 'cut')) - .3 ? 1 : 0); D(ctx, WHITBY, 860, 870, 380, { face: lt > at(WS(24, 'cut')) ? shock : flat, arms: { L: [.3, -.1], R: [2.2, .3] } });
  tag(ctx, 860, 290, 'FIREMAN DAVID WHITBY', '#fff', INK, 46 * pop(lt, at(WS(24, 'david')))); const p = pop(lt, at(WS(24, 'cut'))); if (p > 0) stamp(ctx, 1550, 430, 'WIRES CUT', REDC, .08, p, 70); });
shot(25, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt, 1.02, 1.06), {}); loco(ctx, 1250, 870, .8, {}); for (let k = 0; k < 3; k++) D(ctx, soldier(TGANG[k + 1]), lerp(-300, 300 + k * 170, ease(clamp(lt / 1.2))), 870, 330, { face: grim, legs: walk(t + k, 8) });
  const p = pop(lt, at(WS(25, 'hit'))); if (p > 0) { tag(ctx, 1250, 200, 'BADLY HURT', REDC, '#fff', 56 * p); flash(ctx, .5 * (1 - clamp((lt - at(WS(25, 'hit'))) / .3))); } const q = pop(lt, at(WS(25, 'never'))); if (q > 0) tag(ctx, 1250, 320, 'never fully recovered', '#fff', INK, 42 * q); });
shot(26, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt), {}); loco(ctx, 1200, 870, .8, {}); D(ctx, OLDDRV, 600, 870, 400, { face: smooth, legs: lt < 1.5 ? walk(t, 6) : undefined }); const p = pop(lt, at(WS(26, 'problem'))); if (p > 0) bigQ(ctx, 600, 300, 200 * p); });
shot(27, 'cut', (ctx, lt, t, at) => { cabInside(ctx, drift(t, lt)); D(ctx, OLDDRV, 900, 960, 440, { face: worried, arms: { L: [1.6 + Math.sin(t * 5) * .3, .3], R: [1.8, .3] } }); tag(ctx, 960, 210, 'NEWER DIESEL ENGINE', GOLD, INK, 50 * pop(lt, at(WS(27, 'diesel'))));
  const p = pop(lt, at(WS(27, 'couldnt'))); if (p > 0) { stamp(ctx, 1480, 360, "WON'T MOVE", REDC, .08, p, 70); bigQ(ctx, 600, 380, 140 * p); } });
shot(28, 'cut', (ctx, lt, t, at) => { countryNight(ctx, drift(t, lt), { off: -t * 120 }); const x = lerp(700, 300, clamp((lt - 1) / 5)); mailTrain(ctx, x, 870, .6, { t, lit: 1 }); tag(ctx, 960, 200, 'JACK MILLS WAS FORCED TO DRIVE', REDC, '#fff', 50 * pop(lt, at(WS(28, 'forced')))); arrow(ctx, 600, 470, 200, 470, 26, GOLD); tag(ctx, 400, 380, 'to the bridge', '#fff', INK, 44 * pop(lt, at(WS(28, 'bridge')))); });
// ===== THE ROBBERY =====
shot(29, 'whip', (ctx, lt, t, at) => { bridgeScene(ctx, drift(t, lt), t); mailTrain(ctx, -120, 600, .55, { hvp: 0, cars: 2, smash: lt > at(WS(29, 'smashed')) + .2 }); const s = pop(lt, at(WS(29, 'smashed'))); if (s > 0) stamp(ctx, 400, 200, 'SMASH!', REDC, -.1, s, 80);
  const p = pop(lt, at(WS(29, 'lie'))); if (p > 0) tag(ctx, 1450, 200, '"LIE ON THE FLOOR"', '#fff', INK, 50 * p); });
shot(30, 'cut', (ctx, lt, t, at) => { bridgeScene(ctx, drift(t, lt), t); coach(ctx, 900, 600, .55, { hvp: 1, smash: 1 }); lorry(ctx, 2000, 980, .8); crowdChain(ctx, [[1150, 600], [1320, 700], [1480, 850], [1640, 980]], t); tag(ctx, 640, 230, 'A HUMAN CHAIN', GOLD, INK, 56 * pop(lt, at(WS(30, 'human')))); });
shot(31, 'cut', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); clockFace(ctx, 640, 520, 260, (lt * .08) % 1, 0); D(ctx, REYNOLDS, 1350, 900, 440, { face: grim, arms: { L: [.3, -.1], R: [2.3, .4] } }); bigText(ctx, '30 MINUTES', 1350, 200, 110, AMBER, pop(lt, at(WS(31, '30')))); tag(ctx, 1350, 330, 'not one second more', '#fff', INK, 44 * pop(lt, at(WS(31, 'not')))); });
shot(32, 'cut', (ctx, lt, t, at) => { bridgeScene(ctx, drift(t, lt), t); coach(ctx, 700, 600, .55, { hvp: 1, smash: 1 }); for (let k = 0; k < 4; k++) mailbag(ctx, 960 + k * 90, 600, .45, (k - 1.5) * .1); lorry(ctx, lerp(1900, 2700, clamp((lt - 1.5) / 3)), 980, .8);
  const p = pop(lt, at(WS(32, 'left'))); if (p > 0) tag(ctx, 700, 230, 'BAGS LEFT BEHIND', '#fff', INK, 50 * p); });
shot(33, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); const n = Math.round(120 * easeOut(clamp((lt - at(WS(33, '120'))) / 1.6))); for (let k = 0; k < Math.min(n, 60); k++) mailbag(ctx, 280 + (k % 15) * 100, 980 - Math.floor(k / 15) * 110, .45, ((k * 7) % 5 - 2) * .05);
  if (lt > at(WS(33, '120'))) bigText(ctx, n + ' MAILBAGS', 960, 180, 100, AMBER, 1); const p = pop(lt, at(WS(33, '2.6'))); if (p > 0) tag(ctx, 960, 320, '£2.6 MILLION', GREEN, '#fff', 64 * p); });
shot(34, 'cut', (ctx, lt, t, at) => { roomBG(ctx, drift(t, lt), 1); D(ctx, POST, 1300, 900, 360, { face: worried }); D(ctx, POST2, 1600, 900, 360, { face: worried }); D(ctx, soldier(ROB5), 560, 900, 420, { face: grim, arms: { L: [.3, -.1], R: [2.1, .3] } });
  const p = pop(lt, at(WS(34, 'not'))); if (p > 0) bubble(ctx, 760, 300, "Don't move for\n30 minutes.", 52, p, -1); });
shot(35, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt, 1.05, 1.1)); bubble(ctx, 960, 420, "Don't move for\n30 minutes.", 70, 1, -1); const p = pop(lt, at(WS(35, 'clue'))); if (p > 0) { mag(ctx, 1350, 560, 150); stamp(ctx, 960, 820, 'A BIG CLUE', REDC, -.06, p, 80); } });
// ===== THE FARM =====
shot(36, 'whip', (ctx, lt, t, at) => { farmRoom(ctx, drift(t, lt), 0); bigTable(ctx, 960, 760, 1400); for (let k = 0; k < 5; k++) notePile(ctx, 420 + k * 270, 760, 220 * clamp((lt - k * .5) / 1.2 + .1), 14, k + 3); lineup(ctx, TGANG, 360, 300, 1060, 260, { face: sly });
  tag(ctx, 960, 160, 'A PILE FOR EACH MAN', GOLD, INK, 54 * pop(lt, at(WS(36, 'piles')))); });
shot(37, 'cut', (ctx, lt, t, at) => { farmScene(ctx, drift(t, lt), { night: 1 }); bigQ(ctx, 960, 260, 200 * pop(lt, at(WS(37, 'strange')))); });
shot(38, 'cut', (ctx, lt, t, at) => { farmRoom(ctx, drift(t, lt, 1.02, 1.06), 0); bigTable(ctx, 960, 760, 1300); ctx.save(); ctx.translate(960, 700); ctx.scale(1, .35); monopoly(ctx, 0, 0, .9, 0); ctx.restore();
  for (let k = 0; k < 6; k++) gbp(ctx, 420 + k * 70, 740 - k * 3, 120, (k - 3) * .15, k % 2); lineup(ctx, [BIGGS, WILSON, ROB4], 300, 140, 1060, 260, { face: smooth }); lineup(ctx, [REYNOLDS, ROB5], 1500, 160, 1060, 260, { face: smooth });
  bigText(ctx, 'MONOPOLY', 960, 200, 110, AMBER, pop(lt, at(WS(38, 'monopoly')))); const p = pop(lt, at(WS(38, 'real'))); if (p > 0) tag(ctx, 960, 330, 'WITH REAL MONEY', GREEN, '#fff', 58 * p); });
shot(39, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); ukMap(ctx, 700, 560, 1.15, { route: 1, bridge: 1 }); ctx.save(); const r = 160 * pop(lt, at(WS(39, 'hideout'))); if (r > 0) { circle(ctx, 810, 750, r * 1.3); ctx.fillStyle = 'rgba(216,49,43,.18)'; ctx.fill(); ctx.setLineDash([16, 10]); ctx.lineWidth = 6; ctx.strokeStyle = REDC; ctx.stroke(); } ctx.restore();
  D(ctx, BOBBY, 1500, 900, 400, { face: { eyes: 'squint', mouth: 'flat', look: [-1, 0] }, arms: think }); const p = pop(lt, at(WS(39, '30'))); if (p > 0) bubble(ctx, 1500, 280, 'Within 30 minutes\nof the bridge!', 46, p, -1); });
shot(40, 'cut', (ctx, lt, t, at) => { countryDay(ctx, drift(t, lt)); for (let k = 0; k < 3; k++) house(ctx, 300 + k * 650, 830, .8); for (let k = 0; k < 3; k++) D(ctx, BOBBY, ((lt * 200 + k * 650) % 2400) - 200, 900, 300, { face: grim, legs: walk(t + k, 6) }); policeCar(ctx, 1500, 1000, .9, t, 1);
  tag(ctx, 960, 140, 'SEARCHING EVERY FARM', '#1d2c4f', '#fff', 56 * pop(lt, at(WS(40, 'searching')))); });
shot(41, 'cut', (ctx, lt, t, at) => { farmScene(ctx, drift(t, lt), {}); const go = clamp((lt - at(WS(41, 'split'))) / 3); TGANG.forEach((g, k) => D(ctx, g, 650 + (k - 2) * 120 + (k % 2 ? 1 : -1) * go * (900 + k * 120), 900, 280, { face: worried, legs: go > 0 ? walk(t + k, 9) : undefined }));
  const p = pop(lt, at(WS(41, 'panicked'))); if (p > 0) tag(ctx, 960, 150, 'PANIC', REDC, '#fff', 64 * p); });
shot(42, 'cut', (ctx, lt, t, at) => { farmScene(ctx, drift(t, lt), {}); D(ctx, ROB4, 1500, 900, 400, { face: grim }); const p = pop(lt, at(WS(42, 'wipe'))), q = pop(lt, at(WS(42, 'burn')));
  if (p > 0) tag(ctx, 1500, 260, 'WIPE EVERYTHING', '#fff', INK, 46 * p); if (q > 0) tag(ctx, 1500, 360, 'OR BURN IT DOWN', REDC, '#fff', 46 * q); });
shot(43, 'cut', (ctx, lt, t, at) => { farmScene(ctx, drift(t, lt, 1.05, 1.1), {}); stamp(ctx, 960, 170, 'NEVER DONE', REDC, -.08, pop(lt, .3), 110); });
// ===== CAUGHT =====
shot(44, 'whip', (ctx, lt, t, at) => { farmScene(ctx, drift(t, lt), {}); policeCar(ctx, 1650, 1000, .9, t, 1); D(ctx, BOBBY, 1050, 900, 340, { face: shock }); D(ctx, BOBBY, 1250, 900, 340, { face: grim });
  tag(ctx, 960, 140, '5 DAYS LATER', '#fff', INK, 56 * pop(lt, at(WS(44, 'five')))); const p = pop(lt, at(WS(44, 'monopoly'))); if (p > 0) { monopoly(ctx, 1500, 380, .42 * p, .1); tag(ctx, 1500, 200, 'THE BOARD GAME', GOLD, INK, 40 * p); } const m = pop(lt, at(WS(44, 'empty'))); if (m > 0) mailbag(ctx, 180, 900, .6 * m, -.2); });
shot(45, 'cut', (ctx, lt, t, at) => { farmRoom(ctx, drift(t, lt), 0); bigTable(ctx, 960, 760, 1500); monopoly(ctx, 520, 470, .55, -.08, { prints: clamp((lt - at(WS(45, 'board'))) / .5) }); ketchup(ctx, 1080, 740, .9, clamp((lt - at(WS(45, 'ketchup'))) / .5)); plate(ctx, 1500, 740, 1.2, clamp((lt - at(WS(45, 'plates'))) / .5));
  bigText(ctx, 'FINGERPRINTS', 960, 140, 100, '#8fb8ff', pop(lt, at(WS(45, 'fingerprints')))); });
shot(46, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); TGANG.forEach((g, k) => { const tk = .2 + k * .4; D(ctx, g, 300 + k * 330, 800, 300, { face: lt > tk ? sadF : grim }); if (lt > tk) stamp(ctx, 300 + k * 330, 420, 'ARRESTED', REDC, (k % 2 ? 1 : -1) * .1, pop(lt, tk), 40); });
  const p = pop(lt, at(WS(46, 'ronnie'))); if (p > 0) { ketchup(ctx, 1700, 860, .7 * p, 1); tag(ctx, 630, 220, 'RONNIE BIGGS', REDC, '#fff', 50 * p); } });
shot(47, 'cut', (ctx, lt, t, at) => { courtroom(ctx, drift(t, lt)); D(ctx, JUDGE, 960, 420, 250, { face: grim }); calPage(ctx, 300, 250, .8, 'TRIAL', '1964', '', pop(lt, .2)); const p = pop(lt, at(WS(47, 'message'))); if (p > 0) bubble(ctx, 1450, 260, 'A message to\nall criminals.', 46, p, -1); });
shot(48, 'cut', (ctx, lt, t, at) => { courtroom(ctx, drift(t, lt)); lineup(ctx, TGANG, 260, 170, 900, 300, { face: sadF }); bigText(ctx, '30 YEARS', 1450, 330, 150, REDC, pop(lt, at(WS(48, '30')))); const p = pop(lt, at(WS(48, 'longer'))); if (p > 0) tag(ctx, 1450, 500, 'longer than for many violent crimes', '#fff', INK, 36 * p); });
shot(49, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); const a = pop(lt, at(WS(49, 'harsh'))), b = pop(lt, at(WS(49, 'exactly'))); D(ctx, POST2, 600, 900, 380, { face: worried }); D(ctx, BOBBY, 1320, 900, 380, { face: grim });
  if (a > 0) bubble(ctx, 600, 330, 'Too harsh!', 56, a, -1); if (b > 0) bubble(ctx, 1320, 330, 'They deserved it.', 52, b, 1); });
// ===== THE ESCAPES =====
shot(50, 'whip', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); jailTower(ctx, 960, 1000, .9); bigQ(ctx, 1450, 300, 200 * pop(lt, at(WS(50, 'didnt')))); });
shot(51, 'cut', (ctx, lt, t, at) => { prisonWall(ctx, drift(t, lt), t, {}); D(ctx, WILSON, lerp(700, 1820, ease(clamp((lt - 1) / 3))), lt > 2 ? 900 : 600, 340, { face: sly, legs: walk(t, 8) }); for (let k = 0; k < 2; k++) silhouette(ctx, 1300 + k * 180, 900, 320, '#05070c');
  tag(ctx, 500, 160, 'CHARLIE WILSON, 1964', '#fff', INK, 50 * pop(lt, at(WS(51, 'charlie')))); });
shot(52, 'cut', (ctx, lt, t, at) => { prisonWall(ctx, drift(t, lt), t, { ladder: clamp(lt / 1.2) }); van(ctx, 1600, 900, 1.15, '#c9a77a'); const k = clamp((lt - at(WS(52, 'dropped'))) / .8); const y = lt < at(WS(52, 'dropped')) ? lerp(260, 560, ease(clamp((lt - .6) / 2.5))) : lerp(560, 560, k);
  D(ctx, BIGGS, lerp(1190, 1500, k), lerp(y, 520, k), 300, { face: sly, arms: { L: [2.8, .3], R: [2.9, .3] } }); tag(ctx, 500, 160, 'RONNIE BIGGS, 1965', REDC, '#fff', 50 * pop(lt, at(WS(52, 'ronnie')))); tag(ctx, 1600, 440, 'FURNITURE VAN', '#fff', INK, 40 * pop(lt, at(WS(52, 'furniture')))); });
shot(53, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); postcard(ctx, 560, 480, 640, 520, 'PARIS', '#9fc6e6', pop(lt, at(WS(53, 'paris'))), () => { eiffel(ctx, 0, 140, .35, {}); });
  const a = pop(lt, at(WS(53, 'change'))); if (a > 0) { D(ctx, BIGGS, 1200, 680, 300 * a, { face: flat }); arrow(ctx, 1320, 520, 1480, 520, 24, GOLD); D(ctx, BIGGS2, 1640, 680, 300 * a, { face: sly }); } const b = pop(lt, at(WS(53, 'australia'))); if (b > 0) tag(ctx, 1420, 880, 'THEN AUSTRALIA', GOLD, INK, 52 * b); });
shot(54, 'cut', (ctx, lt, t, at) => { beach(ctx, drift(t, lt), 'day', t); airliner(ctx, lerp(-300, 2200, clamp(lt / 4)), 220, .5, { t }); D(ctx, BIGGS2, 960, 900, 400, { face: smooth }); tag(ctx, 960, 230, 'BRAZIL', GREEN, '#fff', 64 * pop(lt, at(WS(54, 'brazil'))));
  const p = pop(lt, at(WS(54, 'couldnt'))); if (p > 0) tag(ctx, 960, 340, "BRITAIN COULDN'T BRING HIM BACK", '#fff', INK, 44 * p); });
shot(55, 'cut', (ctx, lt, t, at) => { beach(ctx, drift(t, lt), 'day', t); const a = pop(lt, at(WS(55, 'barbecue'))), b = pop(lt, at(WS(55, 'punk'))); D(ctx, BIGGS2, 900, 900, 380, { face: smooth, arms: { L: [.3, -.1], R: [1.6, .3] } });
  if (a > 0) { grill(ctx, 500, 900, a, t); for (let k = 0; k < 2; k++) D(ctx, [EXPERT, STAFF][k], 200 + k * 140, 900, 300, { face: smooth }); tag(ctx, 420, 300, 'BARBECUE WITH BIGGS', GOLD, INK, 44 * a); } if (b > 0) { micStand(ctx, 1150, 900, b); musicNotes(ctx, 1300, 500, t); tag(ctx, 1500, 260, 'PUNK ROCK SONG', REDC, '#fff', 46 * b); } });
shot(56, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); airliner(ctx, lerp(1800, 400, clamp(lt / 4)), 260, .5, { t }); const p = pop(lt, at(WS(56, '2001'))); D(ctx, BIGGS_OLD, 960, 900, 400, { face: sadF });
  bigText(ctx, '36 YEARS ON THE RUN', 960, 360, 80, AMBER, pop(lt, at(WS(56, '36')))); if (p > 0) stamp(ctx, 1500, 780, 'BACK TO PRISON, 2001', REDC, -.06, p, 50); });
shot(57, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); D(ctx, REYNOLDS, 600, 900, 420, { face: sadF }); tag(ctx, 600, 280, 'BRUCE REYNOLDS', '#fff', INK, 50 * pop(lt, .2)); const a = pop(lt, at(WS(57, 'mexico'))), b = pop(lt, at(WS(57, 'caught')));
  if (a > 0) tag(ctx, 1400, 300, 'MEXICO + CANADA: 5 YEARS', GOLD, INK, 46 * a); if (b > 0) { stamp(ctx, 1400, 480, 'CAUGHT 1968', REDC, .06, b, 70); tag(ctx, 1400, 660, 'almost no money left', '#fff', INK, 42 * b); } });
// ===== THE MISSING MONEY =====
shot(58, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); pie(ctx, 760, 520, 260, .88, clamp((lt - at(WS(58, 'small'))) / 1.2)); const p = pop(lt, at(WS(58, 'small'))); if (p > 0) { tag(ctx, 1420, 420, 'MOST NEVER FOUND', REDC, '#fff', 54 * p); tag(ctx, 1420, 540, 'a small part recovered', GREEN, '#fff', 42 * p); } });
shot(59, 'cut', (ctx, lt, t, at) => { countryDay(ctx, drift(t, lt)); house(ctx, 960, 830, 1.1); const a = pop(lt, at(WS(59, 'spent'))), b = pop(lt, at(WS(59, 'hidden'))), c = pop(lt, at(WS(59, 'lost')));
  if (a > 0) tag(ctx, 380, 300, 'SPENT?', GOLD, INK, 54 * a); if (b > 0) tag(ctx, 960, 200, 'HIDDEN?', GOLD, INK, 54 * b); if (c > 0) tag(ctx, 1540, 300, 'LOST?', GOLD, INK, 54 * c); bigQ(ctx, 960, 620, 120 * pop(lt, .3)); });
shot(60, 'cut', (ctx, lt, t, at) => { nightBG(ctx, drift(t, lt)); silhouette(ctx, 960, 900, 460, '#05070c'); tag(ctx, 960, 140, '"THE ULSTERMAN"', GOLD, INK, 60 * pop(lt, .2)); const p = pop(lt, at(WS(60, 'never'))); if (p > 0) stamp(ctx, 960, 560, 'NEVER NAMED', REDC, -.08, p, 90); });
// ===== WHY IT MATTERS =====
shot(61, 'whip', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, TGANG, 320, 320, 900, 320, { face: sly }); bigText(ctx, 'A PERFECT PLAN', 960, 200, 110, AMBER, pop(lt, at(WS(61, 'perfectly')))); });
shot(62, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); checklist(ctx, lt, 640, 300, [['The signal', 1, at(WS(62, 'signal'))], ['The bridge', 1, at(WS(62, 'bridge'))], ['The time limit', 1, at(WS(62, 'time'))], ['The disguises', 1, at(WS(62, 'disguises'))]], 64, 150, INK); });
shot(63, 'cut', (ctx, lt, t, at) => { farmRoom(ctx, drift(t, lt, 1.02, 1.08), 0); monopoly(ctx, 700, 500, .85, -.05, { prints: 1 }); checklist(ctx, lt, 1150, 560, [['What came after', 0, at(WS(63, 'after'))]], 52, 100, INK); const p = pop(lt, at(WS(63, 'cost'))); if (p > 0) stamp(ctx, 1320, 250, 'GAME OVER', REDC, -.06, p, 80); });
shot(64, 'cut', (ctx, lt, t, at) => { filePaper(ctx, drift(t, lt)); lineup(ctx, TGANG, 320, 320, 960, 300, { face: sly }); const a = pop(lt, at(WS(64, 'clever'))), b = pop(lt, at(WS(64, 'lucky')));
  if (a > 0) tag(ctx, 600, 300, 'CLEVER CRIMINALS?', GOLD, INK, 50 * a); if (b > 0) tag(ctx, 1320, 300, 'JUST LUCKY?', REDC, '#fff', 50 * b); tag(ctx, 960, 440, 'Tell me in the comments', '#fff', INK, 42 * pop(lt, at(WS(64, 'tell')))); });
function endScreen(ctx, lt, t) { countryNight(ctx, C0, { off: 0 }); mailTrain(ctx, 300, 870, .5, { lit: 1, lights: 1 }); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const x of [250, 1010]) { rrect(ctx, x, 200, 660, 372, 26); ctx.fillStyle = 'rgba(10,14,24,.75)'; ctx.fill(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke(); ctx.setLineDash([]); }
  text(ctx, 'More true crime stories', 960, 120, 64, '#f4f1e8', INK, 0); text(ctx, "Subscribe so you don't miss the next case", 960, 660, 50, AMBER, INK, 6); }
shot('end', 'cut', (ctx, lt, t) => endScreen(ctx, lt, t));
finalize();
function shovel(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); line(ctx, 0, -200, 0, 60, 14, WOOD_D); path(ctx, [[-50, 60], [50, 60], [40, 150], [0, 180], [-40, 150]]); fillStroke(ctx, '#9aa3ad', 6); rrect(ctx, -40, -230, 80, 30, 10); fillStroke(ctx, WOOD_D, 5); ctx.restore(); }
