const LS = i => { const w = WORDS.find(x => x.line === i); return w ? w.s : 0; };
const LE = i => { const ws = WORDS.filter(x => x.line === i); return ws.length ? ws[ws.length - 1].e : 0; };
const WS = (i, w) => { const x = WORDS.find(o => o.line === i && o.w.toLowerCase().replace(/[^a-z0-9$:.,]/g, '').startsWith(w)); return { t: x ? x.s : LS(i) }; };
const VO_END = WORDS[WORDS.length - 1].e + .3, END_DUR = 1.2;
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

function shovel(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); line(ctx, 0, -200, 0, 60, 14, WOOD_D); path(ctx, [[-50, 60], [50, 60], [40, 150], [0, 180], [-40, 150]]); fillStroke(ctx, '#9aa3ad', 6); rrect(ctx, -40, -230, 80, 30, 10); fillStroke(ctx, WOOD_D, 5); ctx.restore(); }
// ---------- Alcatraz 1962 ----------
const UNI = '#8fa3b8';
const MORRIS = { cols: [UNI, UNI], hat: 'none', belt: false, over: hairSlick };
const JOHNA = { cols: ['#9aaabb', '#9aaabb'], hat: 'none', belt: false, over: hairBob('#4a3220') };
const CLARA = { cols: ['#86a0b0', '#86a0b0'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { hairSlick(c, hx, hy, hr); moustache('#3a2a1a')(c, hx, hy, hr); } };
const WEST = { cols: ['#a0aab4', '#a0aab4'], hat: 'none', belt: false, over: beanie('#3a3f4a') };
const CON = { cols: ['#93a1ae', '#93a1ae'], hat: 'none', belt: false };
const ESC = [MORRIS, JOHNA, CLARA], FOUR = [MORRIS, JOHNA, CLARA, WEST];
const scaredF = { eyes: 'wide', mouth: 'o' }, happy = { eyes: 'happy', mouth: 'smile' };
const reach = { L: [.9, .3], R: [.9, .3] }, upA = { L: [2.8, .1], R: [2.8, .1] }, carryA = { L: [2.6, .5], R: [2.6, .5] };
function cellBG(ctx, c, o = {}) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#9fae9f'; ctx.fillRect(0, 0, W, H); cam(ctx, c);
  for (let y = -270; y < 900; y += 90) for (let x = -400; x < 2400; x += 180) { ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 3; ctx.strokeRect(x + (Math.abs(y / 90) % 2) * 90, y, 180, 90); }
  ctx.fillStyle = '#6f7a70'; ctx.fillRect(-400, 900, 2800, 400); line(ctx, -400, 900, 2400, 900, 6);
  if (o.bed !== false) bed(ctx, 520, 900, 1, o.bed);
  sink(ctx, 1320, 560, 1); vent(ctx, 1320, 790, 1, o.hole || 0, o.card || 0);
  if (o.dark) darkness(ctx, o.dark, '#050812'); }
function bed(ctx, x, base, s = 1, who) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  line(ctx, -300, 0, -300, -300, 12, '#4a4f58'); line(ctx, 300, 0, 300, -220, 12, '#4a4f58');
  rrect(ctx, -300, -230, 600, 60, 10); fillStroke(ctx, '#e8e4da', 6);
  if (who) dummyHead(ctx, -205, -280, .85); else { rrect(ctx, -280, -268, 130, 44, 18); fillStroke(ctx, '#fff', 5); }
  ctx.beginPath(); ctx.moveTo(-140, -176); ctx.quadraticCurveTo(-130, who ? -310 : -250, 20, who ? -300 : -250); ctx.quadraticCurveTo(220, who ? -290 : -250, 290, -236); ctx.lineTo(290, -176); ctx.closePath(); fillStroke(ctx, '#5a6b8a', 6);
  ctx.restore(); }
function dummyHead(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); circle(ctx, 0, 0, 70); fillStroke(ctx, '#f0d9c0', 6);
  ctx.beginPath(); ctx.arc(0, -6, 74, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fillStyle = '#4a3220'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  line(ctx, -36, 8, -14, 8, 5); line(ctx, 14, 8, 36, 8, 5); line(ctx, -12, 36, 12, 36, 4); ctx.restore(); }
function sink(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line(ctx, 0, 60, 0, 150, 10, '#9aa3ad'); path(ctx, [[-130, -40], [130, -40], [100, 60], [-100, 60]]); fillStroke(ctx, '#e8ecef', 6); line(ctx, 0, -40, 0, -90, 10, '#9aa3ad'); line(ctx, 0, -90, 40, -90, 10, '#9aa3ad'); ctx.restore(); }
function vent(ctx, x, y, s = 1, hole = 0, card = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = 80 + 70 * hole, h = 60 + 50 * hole;
  const grille = (fill) => { rrect(ctx, -w, -h, w * 2, h * 2, 8); fillStroke(ctx, fill, 6); for (let k = -2; k <= 2; k++) line(ctx, -w + 20, k * h * .36, w - 20, k * h * .36, 6, '#3a3f46'); };
  if (hole > 0) { rrect(ctx, -w, -h, w * 2, h * 2, 18); ctx.fillStyle = '#0b0e14'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#5a5a55'; ctx.stroke(); }
  if (card > 0) { ctx.globalAlpha = clamp(card); grille('#a89a7a'); ctx.globalAlpha = 1; } else if (hole <= 0) grille('#8a9096');
  ctx.restore(); }
function spoon(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); line(ctx, 0, -40, 0, 180, 18, INK); line(ctx, 0, -40, 0, 180, 10, '#cfd5dc'); ellipse(ctx, 0, -100, 46, 70); fillStroke(ctx, '#cfd5dc', 7); path(ctx, [[0, 180], [-9, 215], [9, 215]]); fillStroke(ctx, '#cfd5dc', 4); ctx.restore(); }
function vacuum(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -160, -180, 320, 150, 50); fillStroke(ctx, '#c0504a', 7); circle(ctx, -110, -20, 30); fillStroke(ctx, '#333', 5); circle(ctx, 110, -20, 30); fillStroke(ctx, '#333', 5); ctx.beginPath(); ctx.moveTo(160, -120); ctx.quadraticCurveTo(330, -150, 300, -380); ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
function drillTool(ctx, x, y, s = 1, t = 0, on = 0) { const j = on ? Math.sin(t * 60) * 3 : 0; ctx.save(); ctx.translate(x + j, y); ctx.scale(s, s); rrect(ctx, -120, -60, 200, 120, 30); fillStroke(ctx, '#6a707a', 7); circle(ctx, -40, 0, 30); fillStroke(ctx, '#c0504a', 5); line(ctx, 80, 0, 260, 0, 16, '#9aa3ad'); for (let k = 0; k < 5; k++) line(ctx, 110 + k * 30, -10, 125 + k * 30, 10, 4, INK); ctx.restore(); }
function cellBlock(ctx, c, o = {}) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = o.night ? '#1e232b' : '#bfc5c2'; ctx.fillRect(0, 0, W, H); cam(ctx, c);
  for (let r = 0; r < 3; r++) { const y = 60 + r * 270; for (let k = -2; k < 12; k++) { const x = k * 230 - 40; rrect(ctx, x, y, 210, 240, 4); ctx.fillStyle = o.night ? '#0d1016' : '#6a7078'; ctx.fill(); for (let b = 1; b < 8; b++) line(ctx, x + b * 26, y, x + b * 26, y + 240, 5, o.night ? '#59616b' : '#a7afb8'); line(ctx, x, y + 40, x + 210, y + 40, 5, o.night ? '#59616b' : '#a7afb8'); } line(ctx, -400, y + 250, 2400, y + 250, 12, '#5a6068'); }
  ctx.fillStyle = o.night ? '#262c34' : '#8a8f88'; ctx.fillRect(-400, 900, 2800, 400); line(ctx, -400, 900, 2400, 900, 6); }
function corridor(ctx, c, t, o = {}) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#14181f'; ctx.fillRect(0, 0, W, H); cam(ctx, c);
  for (let k = 0; k < 5; k++) line(ctx, -400, 120 + k * 170, 2400, 120 + k * 170, 18, '#2f343d');
  for (let k = 0; k < 9; k++) { const x = -200 + k * 280; line(ctx, x, -300, x, 1300, 26, '#3f444d'); line(ctx, x - 6, -300, x - 6, 1300, 6, '#5d636d'); }
  if (o.holes) for (const x of o.holes) { rrect(ctx, x - 80, 690, 160, 120, 14); ctx.fillStyle = 'rgba(255,214,140,.8)'; ctx.fill(); }
  ctx.fillStyle = '#1c2029'; ctx.fillRect(-400, 900, 2800, 400); line(ctx, -400, 900, 2400, 900, 6, '#000'); }
function workshop(ctx, c, t, o = {}) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#171b22'; ctx.fillRect(0, 0, W, H); cam(ctx, c);
  for (let k = 0; k < 9; k++) { const x = -200 + k * 280; line(ctx, x, -300, x, 820, 20, '#2f343d'); }
  for (let k = 0; k < 4; k++) { const x = 120 + k * 450, sw = Math.sin(t * 1.2 + k) * 8; path(ctx, [[x, 70], [x + 400, 70], [x + 390 + sw, 640], [x + 10 + sw, 660]]); fillStroke(ctx, ['#5a4a7a', '#6a5a3a', '#4a6a5a', '#7a4a4a'][k], 6); line(ctx, x - 20, 70, x + 420, 70, 10, '#2a2a2a'); }
  ctx.fillStyle = '#2a2f38'; ctx.fillRect(-400, 820, 2800, 500); line(ctx, -400, 820, 2400, 820, 6, '#000');
  ctx.save(); const g = ctx.createRadialGradient(960, 760, 20, 960, 760, 760); g.addColorStop(0, 'rgba(255,200,120,.32)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-400, -300, 2800, 1700); ctx.restore(); }
function raincoat(ctx, x, y, s = 1, rot = 0, col = '#4a5a48') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); path(ctx, [[-40, -120], [40, -120], [110, -80], [90, -20], [60, -40], [70, 120], [-70, 120], [-60, -40], [-90, -20], [-110, -80]]); fillStroke(ctx, col, 6); line(ctx, 0, -110, 0, 120, 4, 'rgba(0,0,0,.35)'); for (let k = 0; k < 3; k++) { circle(ctx, 12, -60 + k * 50, 7); ctx.fillStyle = INK; ctx.fill(); } ctx.restore(); }
function raft(ctx, x, y, s = 1, inf = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const h = 30 + 50 * inf;
  rrect(ctx, -330, -h, 660, h * 1.6, h); fillStroke(ctx, '#4a5a48', 8); ctx.save(); ctx.setLineDash([14, 12]); for (const xx of [-180, -40, 100, 230]) line(ctx, xx, -h + 8, xx - 10, h * .6 - 8, 4, '#20281f'); ctx.restore();
  rrect(ctx, -260, -h * .35, 520, h * .6, h * .3); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill(); ctx.restore(); }
function paddle(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); line(ctx, 0, -160, 0, 90, 14, WOOD_D); ellipse(ctx, 0, 140, 36, 70); fillStroke(ctx, WOOD, 6); ctx.restore(); }
function accordion(ctx, x, y, s = 1, sq = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = 50 + 50 * (1 - sq); rrect(ctx, -w - 70, -90, 70, 180, 10); fillStroke(ctx, '#b83a3a', 6); rrect(ctx, w, -90, 70, 180, 10); fillStroke(ctx, '#b83a3a', 6);
  path(ctx, [[-w, -80], [w, -80], [w, 80], [-w, 80]]); fillStroke(ctx, '#f4f1e8', 5); for (let k = 1; k < 6; k++) { const xx = -w + k * (2 * w / 6); line(ctx, xx, -80, xx, 80, 5, INK); } for (let k = 0; k < 3; k++) { circle(ctx, -w - 35, -50 + k * 50, 10); fillStroke(ctx, '#fff', 3); } ctx.restore(); }
function rcVest(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); path(ctx, [[-60, -70], [-20, -70], [0, -40], [20, -70], [60, -70], [70, 70], [-70, 70]]); fillStroke(ctx, '#4a5a48', 6); for (const yy of [-10, 30]) line(ctx, -60, yy, 60, yy, 4, '#20281f'); ctx.restore(); }
function steamPuffs(ctx, x, y, t, n = 5) { for (let k = 0; k < n; k++) { const p = (t * .6 + k / n) % 1; ctx.save(); ctx.globalAlpha = (1 - p) * .7; circle(ctx, x + Math.sin(p * 6 + k) * 30, y - p * 260, 26 + p * 50); ctx.fillStyle = '#e8ecef'; ctx.fill(); ctx.restore(); } }
function roofScene(ctx, c, t, o = {}) { nightBG(ctx, c); stars(ctx, 50, 4, .6); moon(ctx, 1650, 160, 50); cityLights(ctx, 640, 40, 5);
  ctx.fillStyle = '#1a2236'; ctx.fillRect(-400, 600, 2800, 120); ctx.fillStyle = '#3a3f48'; ctx.fillRect(-400, 720, 2800, 600); line(ctx, -400, 720, 2400, 720, 6);
  if (o.beam !== false) searchlight(ctx, 1500, 300, 2.3 + Math.sin(t * .6) * .4, 1100, .16);
  rrect(ctx, 300, 560, 260, 160, 10); fillStroke(ctx, '#5a606a', 6); if (o.vent) { rrect(ctx, 325, 580, 210, 120, 8); ctx.fillStyle = '#05070c'; ctx.fill(); } else for (let k = 0; k < 4; k++) line(ctx, 320, 590 + k * 34, 540, 590 + k * 34, 6, '#2a2e36'); }
function wallPipe(ctx, c) { nightBG(ctx, c); stars(ctx, 30, 6, .5); ctx.fillStyle = '#4a4f58'; ctx.fillRect(100, -300, 1000, 1200); for (let y = -300; y < 900; y += 60) line(ctx, 100, y, 1100, y, 3, 'rgba(0,0,0,.25)');
  line(ctx, 1180, -300, 1180, 900, 24, '#8a8f96'); line(ctx, 1174, -300, 1174, 900, 6, '#c8ced6'); ctx.fillStyle = '#262b33'; ctx.fillRect(-400, 900, 2800, 400); line(ctx, -400, 900, 2400, 900, 6); }
function fence(ctx, x0, x1, top, base) { ctx.save(); ctx.beginPath(); ctx.rect(x0, top, x1 - x0, base - top); ctx.clip(); ctx.strokeStyle = 'rgba(200,205,210,.5)'; ctx.lineWidth = 3; for (let x = x0 - 400; x < x1; x += 34) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 300, base); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 300, top); ctx.lineTo(x, base); ctx.stroke(); } ctx.restore(); for (let x = x0; x <= x1; x += 160) line(ctx, x, top - 10, x, base, 8, '#8a8f96'); line(ctx, x0, top, x1, top, 6, '#8a8f96'); }
function shoreNight(ctx, c, t) { bay(ctx, c, t, 'night'); cityLights(ctx, 640, 50, 9); stars(ctx, 40, 2, .5); ctx.fillStyle = '#2a2620'; ctx.beginPath(); ctx.moveTo(-400, 1300); ctx.lineTo(-400, 820); ctx.quadraticCurveTo(400, 800, 760, 900); ctx.quadraticCurveTo(940, 980, 1000, 1300); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
function darkSea(ctx, c, t) { nightBG(ctx, c); stars(ctx, 60, 7, .6); ctx.fillStyle = '#0f1628'; ctx.fillRect(-400, 620, 2800, 800); for (let k = 0; k < 10; k++) { const yy = 660 + k * 50, off = (t * 30 + k * 90) % 200; for (let x = -300 + off; x < 2300; x += 200) { ctx.beginPath(); ctx.arc(x, yy, 26, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(160,190,230,.25)'; ctx.stroke(); } } }
function bayMap(ctx, o = {}) { card(ctx, 260, 90, 1400, 760, '#cfe6f2'); ctx.save(); rrect(ctx, 260, 90, 1400, 760, 28); ctx.clip(); ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.moveTo(200, 900); ctx.lineTo(200, 600); ctx.lineTo(520, 610); ctx.quadraticCurveTo(900, 650, 1250, 690); ctx.lineTo(1700, 700); ctx.lineTo(1700, 900); ctx.fill();
  ctx.beginPath(); ctx.moveTo(200, 60); ctx.lineTo(200, 440); ctx.quadraticCurveTo(420, 400, 560, 320); ctx.quadraticCurveTo(700, 220, 860, 60); ctx.fill();
  ellipse(ctx, 1180, 270, 130, 85); ctx.fill(); ctx.restore(); rrect(ctx, 260, 90, 1400, 760, 28); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ellipse(ctx, 960, 480, 40, 22); fillStroke(ctx, '#8a7a5a', 5);
  text(ctx, 'ALCATRAZ', 960, 535, 36, INK, '#fff', 6); text(ctx, 'SAN FRANCISCO', 1000, 780, 42, INK, '#fff', 6); text(ctx, 'ANGEL ISLAND', 1180, 275, 32, INK, '#fff', 6); text(ctx, 'GOLDEN GATE', 420, 520, 32, INK, '#fff', 6); text(ctx, 'OCEAN', 330, 560, 26, '#3a6a8a', '#fff', 0); }
function plasticBag(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -190, -150, 380, 300, 24); ctx.fillStyle = 'rgba(220,235,245,.55)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(-90 + k * 90, 0); ctx.rotate(-.15 + k * .15); rrect(ctx, -60, -80, 120, 150, 6); fillStroke(ctx, '#f4f1e8', 4); rrect(ctx, -48, -68, 96, 100, 4); fillStroke(ctx, '#b0a890', 3); ctx.restore(); } line(ctx, -190, -110, 190, -110, 5, '#3a6a8a'); ctx.restore(); }
function bouquet(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 3; k++) line(ctx, 0, 140, -50 + k * 50, -40, 8, GREEN); path(ctx, [[-70, 60], [70, 60], [20, 150], [-20, 150]]); fillStroke(ctx, '#f4ead2', 6); const cols = [REDC, GOLD, '#d84a9a', '#f29a2a', REDC]; [[-70, -70], [0, -100], [70, -70], [-35, -20], [35, -20]].forEach(([a, b], k) => { circle(ctx, a, b, 42); fillStroke(ctx, cols[k], 6); circle(ctx, a, b, 14); fillStroke(ctx, GOLD, 4); }); ctx.restore(); }
function oldLetter(ctx, x, y, w, rot = 0, p = 1, lines) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(p, p); const h = w * 1.3; rrect(ctx, -w / 2, -h / 2, w, h, 6); fillStroke(ctx, '#fbf7ec', 6); for (let k = 0; k < 12; k++) line(ctx, -w * .4, -h * .36 + k * h * .065, w * .4, -h * .36 + k * h * .065, 2, 'rgba(60,90,140,.25)'); if (lines) lines.forEach((l, k) => text(ctx, l, -w * .4, -h * .38 + k * h * .13, w * .075, '#1d2a5a', INK, 0, 'Lora', 700, 'left')); ctx.restore(); }
function prisonGrid(ctx, lt, n, x0, y0, cols, dx, dy, s, fade = 0, t0 = 0) { for (let i = 0; i < n; i++) { const x = x0 + (i % cols) * dx, y = y0 + Math.floor(i / cols) * dy, p = popIn(lt, t0 + i * .03, .25); if (p <= 0) continue; ctx.save(); ctx.globalAlpha = (1 - fade * .8); D(ctx, CON, x, y, s * p, { face: grim, shadow: false }); ctx.restore(); } }
function endScreen(ctx, lt, t) { bay(ctx, C0, t, 'night'); alcatraz(ctx, 960, 800, .8); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const x of [250, 1010]) { rrect(ctx, x, 200, 660, 372, 26); ctx.fillStyle = 'rgba(10,14,24,.75)'; ctx.fill(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke(); ctx.setLineDash([]); }
  text(ctx, 'More true crime stories', 960, 120, 64, '#f4f1e8', INK, 0); text(ctx, "Subscribe so you don't miss the next case", 960, 660, 50, AMBER, INK, 6); }
// ---------- vertical crime short helpers ----------
const A = (i, w) => WS(i, w);
const V = (t, lt, z0 = 1, z1 = 1.05, dx = 0) => { const d = drift(t, lt, z0, z1); return { x: d.x + dx, y: d.y, z: d.z, cy: 760, sc: 1.5 }; };
const scr = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const Hd = (ctx, s, y, col = '#f4f1e8', size = 110, p = 1) => bigText(ctx, s, 540, y, size, col, p);
function shake2(lt, t0, amp = 14) { const k = lt - t0; if (k < 0 || k > .35) return 0; return Math.sin(k * 90) * (1 - k / .35) * amp; }
const ESC3 = [MORRIS, JOHNA, CLARA];
const OWNER = { cols: ['#6b7d4a', '#6b7d4a'], hat: 'none', belt: false, over: capHat };
// 0 HOOK
shot(0, 'cut', (ctx, lt, t, at) => { const ts = at(A(0, 'sandwich')); vaultRoom(ctx, V(t, lt, 1.08, 1, shake2(lt, ts, 12)), t, { opened: .7, dark: .45, mess: 1 });
  scr(ctx); for (let k = 0; k < 14; k++) { const y = ((t * 260 + k * 173) % 1500) - 100; diamond(ctx, 80 + (k * 151) % 940, y, 22 + (k % 3) * 8, k % 5 ? GEM : '#ffe6a8', .9, t + k); }
  Hd(ctx, '$100M HEIST', 190, AMBER, 130); Hd(ctx, 'RUINED BY THIS', 330, '#f4f1e8', 96);
  sandwich(ctx, 540, 760 + Math.sin(t * 2.5) * 14, 2.1 + .06 * Math.sin(t * 3), 1, -.08 + Math.sin(t * 1.3) * .05);
  const p = pop(lt, ts); if (p > 0) stamp(ctx, 540, 1080, 'CAUGHT', REDC, -.08, p, 110); if (lt > ts && lt < ts + .08) flash(ctx, .45); });
// 1 Antwerp 2003
shot(1, 'whip', (ctx, lt, t, at) => { antwerpStreet(ctx, V(t, lt), t, 1); scr(ctx); const p = pop(lt, at(A(1, 'february'))); if (p > 0) timeStamp(ctx, 540, 220, 'FEB 2003', p);
  const q = pop(lt, at(A(1, 'antwerp'))); if (q > 0) Hd(ctx, 'ANTWERP', 380, AMBER, 140, q); const b = pop(lt, at(A(1, 'belgium'))); if (b > 0) tag(ctx, 540, 500, 'BELGIUM', '#f4f1e8', INK, 54 * b); });
// 1b the vault
shot(A(1, 'vault'), 'cut', (ctx, lt, t, at) => { concreteBG(ctx, V(t, lt, 1, 1.06), .2); vaultDoor(ctx, 960, 560, .75, { dial: t * .4, t });
  scr(ctx); tag(ctx, 540, 200, '2 FLOORS UNDERGROUND', '#111', AMBER, 54 * pop(lt, .05)); const p = pop(lt, at(A(1, '10'))); if (p > 0) stamp(ctx, 540, 1200, '10 LAYERS OF SECURITY', REDC, -.05, p, 64); });
// 2 the security
shot(2, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, V(t, lt), .25); const P = [[780, 340, 'heat', 'HEAT'], [1140, 340, 'motion', 'MOTION'], [780, 660, 'magnetic', 'MAGNETIC'], [1140, 660, 'lock', 'LOCK']];
  P.forEach(([x, y, w], k) => { const p = pop(lt, at(A(2, w))); if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); if (k === 0) heatSensor(ctx, 0, 0, 1.1, 0, Math.sin(t * 6) > 0 ? 1 : 0); else if (k === 1) lightSensor(ctx, 0, 0, 1.1, 0); else if (k === 2) magSensor(ctx, 0, 0, 1.1, 0, 0); else dialLock(ctx, 0, 0, 110, t * 2); ctx.restore(); });
  scr(ctx); const sp = [[300, 640], [780, 640], [300, 1130], [780, 1130]]; P.forEach(([x, y, w, s], k) => { const p = pop(lt, at(A(2, w))); if (p > 0) tag(ctx, sp[k][0], sp[k][1], s, '#111', AMBER, 48 * p); });
  const c = pop(lt, at(A(2, '100'))); if (c > 0) Hd(ctx, '100 MILLION COMBOS', 260, '#f4f1e8', 76, c); });
// 3 one weekend, 123 boxes
shot(3, 'cut', (ctx, lt, t, at) => { const tb = at(A(3, '123')); vaultRoom(ctx, V(t, lt, 1.05, 1), t, { opened: clamp((lt - .5) / Math.max(1, tb - .5)) * .77, dark: .25, mess: clamp((lt - 1) / 3) });
  scr(ctx); tag(ctx, 540, 200, 'ONE WEEKEND', '#111', AMBER, 60 * pop(lt, .05)); crew(ctx, 330, 1300, 300, t, {});
  const p = pop(lt, tb); if (p > 0) { Hd(ctx, '123 BOXES', 380, AMBER, 130, p); stamp(ctx, 540, 520, 'EMPTIED', REDC, -.06, p, 84); } });
// 4 the trash in the woods
shot(4, 'whip', (ctx, lt, t, at) => { woods(ctx, V(t, lt), t, 0); trashBag(ctx, 880, 900, 1.1, '#2a2e36', -.1); trashBag(ctx, 1060, 905, .9, '#2a2e36', .15);
  const m = at(A(4, 'man')); if (lt > m) D(ctx, OWNER, 1400 - Math.min(1, (lt - m) / 1.6) * 230, 900, 380, { face: lt - m > 1.6 ? scaredF : { eyes: 'normal', mouth: 'flat', look: [-1, 0] }, legs: lt - m < 1.6 ? walk(t, 6) : undefined });
  scr(ctx); Hd(ctx, 'ONE MISTAKE', 230, REDC, 120, pop(lt, .05)); const d = pop(lt, at(A(4, 'trash'))); if (d > 0) tag(ctx, 540, 380, 'THE TRASH, IN A FOREST', '#f4f1e8', INK, 52 * d);
  const f = pop(lt, at(A(4, 'found'))); if (f > 0) stamp(ctx, 540, 1120, 'FOUND', REDC, -.07, f, 96); });
// 5 inside the bag
shot(5, 'cut', (ctx, lt, t, at) => { woods(ctx, V(t, lt, 1.06, 1), t, 0); trashBag(ctx, 960, 920, 1.2, '#2a2e36', 0);
  scr(ctx); const v = pop(lt, at(A(5, 'tapes'))); if (v > 0) { vhs(ctx, 330, 560, 1.1 * v, -.2); vhs(ctx, 740, 600, 1.1 * v, .15); tag(ctx, 540, 380, 'CAMERA TAPES', '#111', AMBER, 52 * v); }
  const s = pop(lt, at(A(5, 'half'))); if (s > 0) sandwich(ctx, 540, 860, 1.9 * s, 1, -.06); const q = pop(lt, at(A(5, 'salami'))); if (q > 0) stamp(ctx, 540, 1100, 'HALF EATEN SANDWICH', REDC, -.05, q, 62); });
// 6 linked, 10 years
shot(6, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, V(t, lt), .45); scr(ctx); sandwich(ctx, 330, 640, 1, 1, -.1); text(ctx, '=', 590, 650, 110, '#f4f1e8', INK, 8);
  const c = pop(lt, at(A(6, 'crew'))); if (c > 0) { ctx.save(); ctx.translate(820, 640); ctx.scale(c, c); D(ctx, MONSTER, 0, 200, 340, { face: scaredF }); ctx.restore(); }
  Hd(ctx, 'LINKED', 260, AMBER, 120, pop(lt, at(A(6, 'linked'))));
  const y = pop(lt, at(A(6, 'leader'))); if (y > 0) { handcuffs(ctx, 540, 990, 1.1 * y, .1); stamp(ctx, 540, 1130, 'LEADER: 10 YEARS', REDC, -.05, y, 70); } });
// 7 never found + question
shot(7, 'whip', (ctx, lt, t, at) => { vaultRoom(ctx, V(t, lt, 1, 1.06), t, { opened: 1, dark: .55, mess: 1 }); scr(ctx);
  Hd(ctx, 'DIAMONDS', 220, '#f4f1e8', 110, pop(lt, .05)); Hd(ctx, 'NEVER FOUND', 350, REDC, 110, pop(lt, at(A(7, 'never'))));
  const h = pop(lt, at(A(7, 'heist'))); if (h > 0) tag(ctx, 540, 620, 'Heist of the century?', '#f4f1e8', INK, 58 * h); const m = pop(lt, at(A(7, 'mistake'))); if (m > 0) tag(ctx, 540, 760, 'Or mistake of the century?', AMBER, INK, 54 * m);
  const q = pop(lt, at(A(7, 'tell'))); if (q > 0) tag(ctx, 540, 1130, 'Tell me in the comments', '#f4f1e8', INK, 54 * q); });
finalize();
