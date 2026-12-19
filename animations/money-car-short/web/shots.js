// ---------- 7 Money Rules (Vestorique, 16:9) ----------
const C = (base, extra) => Object.assign({}, base, extra);
const LS = i => { const w = WORDS.find(x => x.line === i); return w ? w.s : 0; };
const WS = (i, w) => { const x = WORDS.find(o => o.line === i && o.w.toLowerCase().replace(/[^a-z0-9$:.,']/g, '').startsWith(w)); return { t: x ? x.s : LS(i) }; };
const VO_END = WORDS[WORDS.length - 1].e + .3, END_DUR = 1.2;
const SHOTS = [];
let _plan = [];
function shot(line, tr, draw) { _plan.push({ line, tr, draw }); }
function finalize() {
  const T0 = l => (l === 'end' ? VO_END + .35 : typeof l === 'object' ? l.t : LS(l));
  _plan.forEach((p, k) => { const start = k === 0 ? 0 : T0(p.line), next = _plan[k + 1], end = next ? T0(next.line) : VO_END + .35 + END_DUR, base = start;
    SHOTS.push({ start, end, tr: p.tr, draw: (ctx, lt, t) => p.draw(ctx, lt, t, i => (typeof i === 'number' ? LS(i) : typeof i === 'object' ? i.t : i) - base) }); });
}
// ---- people, poses ----
const SAVER = { cols: [GREEN, GREEN], hat: 'none', belt: false };
const walk = (t, sp = 8, amp = .5) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const cheer = { L: [2.6, .2], R: [2.6, .2] }, shrug = { L: [1.3, -2.2], R: [1.3, -2.2] }, hips = { L: [.9, -2.2], R: [.9, -2.2] }, think = { L: [.3, -.1], R: { ik: [.1, -.73] } };
const D = (ctx, o, x, y, s, e = {}) => drawStick(ctx, C(o, { x, y, s, ...e }));
const holdCup = t => (c, k, p) => { if (k === 'R') { c.save(); c.translate(p[0], p[1]); c.scale(1 / 380, 1 / 380); cup(c, 0, -20, .9, t); c.restore(); } };
function duoBG(ctx, lt, t, z0, z1) { paper(ctx, drift(t, lt, z0 || 1, z1 || 1.04)); floorLine(ctx, 900); }
// ---- props ----
function cup(ctx, x, y, s = 1, t = 0, steam = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  path(ctx, [[-50, -110], [50, -110], [38, 40], [-38, 40]]); fillStroke(ctx, '#fff', 6);
  path(ctx, [[-46, -60], [46, -60], [42, -10], [-42, -10]]); fillStroke(ctx, '#b07a4a', 5);
  rrect(ctx, -58, -134, 116, 28, 10); fillStroke(ctx, '#3a2a22', 6);
  if (steam) for (let k = 0; k < 3; k++) { const p = (t * .6 + k / 3) % 1; ctx.beginPath(); ctx.moveTo(-20 + k * 20, -140 - p * 80); ctx.quadraticCurveTo(-5 + k * 20 + Math.sin(p * 6 + k) * 14, -170 - p * 80, -20 + k * 20, -200 - p * 80); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(160,160,170,${.6 * (1 - p)})`; ctx.stroke(); }
  ctx.restore();
}
function cafe(ctx, x, base) { rrect(ctx, x - 360, base - 520, 720, 520, 10); fillStroke(ctx, '#f2e3c8', 7); rrect(ctx, x - 380, base - 600, 760, 100, 18); fillStroke(ctx, '#7a4e26', 7); text(ctx, 'CAFÉ', x, base - 550, 60, '#fff', INK, 0);
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x - 360 + k * 144, base - 500); ctx.lineTo(x - 360 + (k + 1) * 144, base - 500); ctx.lineTo(x - 360 + (k + .5) * 144, base - 440); ctx.closePath(); fillStroke(ctx, k % 2 ? '#fff' : REDC, 5); }
  rrect(ctx, x - 300, base - 380, 260, 200, 10); fillStroke(ctx, '#9fd0ff', 6); rrect(ctx, x + 60, base - 380, 200, 380, 10); fillStroke(ctx, '#8a5a2a', 6); circle(ctx, x + 230, base - 190, 10); ctx.fillStyle = GOLD; ctx.fill(); }
function priceTag(ctx, x, y, txt, p = 1, col = REDC) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.rotate(-.12); path(ctx, [[-90, -45], [70, -45], [110, 0], [70, 45], [-90, 45]]); fillStroke(ctx, col, 6); circle(ctx, 70, 0, 9); ctx.fillStyle = '#fff'; ctx.fill(); text(ctx, txt, -10, 3, 52, '#fff', INK, 0); ctx.restore(); }
function coffeeMaker(ctx, x, base, s = 1, t = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -110, -300, 220, 300, 20); fillStroke(ctx, '#3a404c', 7); rrect(ctx, -80, -270, 160, 70, 12); fillStroke(ctx, '#56627a', 5); rrect(ctx, -60, -180, 120, 120, 12); fillStroke(ctx, '#1b2b3b', 5); cup(ctx, 0, -10, .55, t); ctx.restore(); }
function calendarGrid(ctx, x, y, w, n, lt, t0, col = '#b07a4a') { const cols = 7, cw = w / cols; for (let i = 0; i < 30; i++) { const cx = x + (i % cols) * cw, cy = y + Math.floor(i / cols) * cw; rrect(ctx, cx + 4, cy + 4, cw - 8, cw - 8, 8); fillStroke(ctx, '#fff', 4); if (i < n) { const p = popIn(lt, t0 + i * .05, .2); if (p > 0) cup(ctx, cx + cw / 2, cy + cw * .66, .32 * p, 0, 0); } } }
function subCard(ctx, x, y, w, label, col, price, p = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); rrect(ctx, -w / 2, -w * .35, w, w * .7, 22); fillStroke(ctx, col, 6); path(ctx, [[-30, -40], [-30, 40], [40, 0]]); fillStroke(ctx, '#fff', 5); text(ctx, label, 0, -w * .24, 30, '#fff', INK, 0); text(ctx, price, 0, w * .24, 36, '#fff', INK, 0); ctx.restore(); }
function snack(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); path(ctx, [[-70, -110], [70, -110], [80, 110], [-80, 110]]); fillStroke(ctx, '#e9725b', 6); for (const k of [-1, 1]) { path(ctx, [[-80, k * 110], [-60, k * 125], [-30, k * 110], [0, k * 125], [30, k * 110], [60, k * 125], [80, k * 110]], false); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); } text(ctx, 'CHIPS', 0, 0, 40, '#fff', INK, 6); ctx.restore(); }
function deliveryBag(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -110, -90, 220, 190, 16); fillStroke(ctx, '#f2b75a', 7); rrect(ctx, -50, -130, 100, 50, 20); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); text(ctx, 'FOOD', 0, 10, 44, '#fff', INK, 6); ctx.restore(); }
function phone(ctx, x, y, s, inner) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -150, -290, 300, 580, 40); fillStroke(ctx, '#2a2f3a', 8); rrect(ctx, -130, -250, 260, 500, 16); fillStroke(ctx, '#fff', 4); if (inner) inner(ctx); ctx.restore(); }
function notepad(ctx, x, y, w, h, rows, lt, t0 = 0, gap = 70, size = 38) { card(ctx, x, y, w, h, '#fffdf4'); for (let k = 0; k < 9; k++) line(ctx, x + 30, y + 90 + k * gap, x + w - 30, y + 90 + k * gap, 2, 'rgba(60,90,160,.2)');
  rows.forEach(([s, price, mark, tt], k) => { const p = fadeIn(lt, tt ?? t0 + k * .35); if (p <= 0) return; ctx.save(); ctx.globalAlpha = p; text(ctx, s, x + 50, y + 70 + k * gap, size, '#26272f', INK, 0, 'Lora', 700, 'left'); text(ctx, price, x + w - 50, y + 70 + k * gap, size, '#26272f', INK, 0, 'Lora', 700, 'right');
    if (mark === 'keep') { circle(ctx, x + w + 50, y + 66 + k * gap, 26); fillStroke(ctx, GREEN, 5); text(ctx, '✓', x + w + 50, y + 68 + k * gap, 30, '#fff', INK, 0); } if (mark === 'cut') { line(ctx, x + 40, y + 66 + k * gap, x + w - 40, y + 66 + k * gap, 6, REDC); circle(ctx, x + w + 50, y + 66 + k * gap, 26); fillStroke(ctx, REDC, 5); text(ctx, '✕', x + w + 50, y + 68 + k * gap, 30, '#fff', INK, 0); } ctx.restore(); }); }
const fadeIn = (lt, t0, d = .35) => clamp((lt - t0) / d);
function bigText(ctx, s, x, y, size, col = INK, p = 1, sw = 0) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); text(ctx, s, 0, 0, size, col, INK, sw); ctx.restore(); }
function counter(ctx, lt, t0, d, to, x, y, size, col = GREEN_D, from = 0) { const v = lerp(from, to, easeOut(clamp((lt - t0) / d))); text(ctx, money(v), x, y, size, col, INK, col === INK ? 0 : size * .1); }
function check(ctx, lt, x, y, items, size = 54, gap = 120) { items.forEach(([s, ok, t0], k) => { const p = popIn(lt, t0); if (p <= 0) return; const yy = y + k * gap; circle(ctx, x, yy, 36 * p); fillStroke(ctx, ok ? GREEN : REDC, 6); text(ctx, ok ? '✓' : '✕', x, yy + 3, 44 * p, '#fff', INK, 0); text(ctx, s, x + 70, yy + 3, size * p, INK, INK, 0, 'Poppins', 700, 'left'); }); }
// growth chart for $150/month, scaled to $400k
const CO = { monthly: 150, start: 25 };
function chartK(ctx, vmax = 420000) { CH.vmax = vmax; card(ctx, CH.x0 - 170, CH.y1 - 90, CH.x1 - CH.x0 + 260, CH.y0 - CH.y1 + 200);
  for (let v = 0; v <= vmax; v += 100000) { line(ctx, CH.x0, vy(v), CH.x1, vy(v), 2, 'rgba(34,28,34,.12)'); text(ctx, moneyK(v), CH.x0 - 24, vy(v), 30, '#5f5862', INK, 0, 'Poppins', 700, 'right'); }
  for (let age = 25; age <= CH.a1; age += (CH.a1 - 25 <= 10 ? 1 : CH.a1 - 25 <= 30 ? 5 : 10)) { line(ctx, ax(age), CH.y0, ax(age), CH.y0 + 14, 5); text(ctx, 'year ' + (age - 25), ax(age), CH.y0 + 44, 30, '#5f5862', INK, 0); }
  line(ctx, CH.x0, CH.y0, CH.x1, CH.y0, 6); line(ctx, CH.x0, CH.y0, CH.x0, CH.y1 - 20, 6); }
function putInLine(ctx, upTo, start = 25) { const pts = []; for (let a = start; a <= upTo + 1e-6; a += .5) pts.push([ax(a), vy(150 * 12 * (a - start))]); if (pts.length < 2) return; ctx.save(); ctx.setLineDash([18, 12]); path(ctx, pts, false); ctx.lineWidth = 8; ctx.strokeStyle = '#8a8290'; ctx.stroke(); ctx.restore(); }


function bubble(ctx, x, y, txt, size = 46, p = 1, tail = -1, fill = '#fff') {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.font = `700 ${size}px Poppins`;
  const lines = txt.split('\n'), w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.4, h = lines.length * size * 1.3 + size * .9;
  rrect(ctx, -w / 2, -h / 2, w, h, 30); fillStroke(ctx, fill, 6);
  path(ctx, [[tail * w * .2 - 24, h / 2 - 4], [tail * w * .2 + 24, h / 2 - 4], [tail * w * .38, h / 2 + 50]]); fillStroke(ctx, fill, 6); ctx.fillStyle = fill; ctx.fillRect(tail * w * .2 - 21, h / 2 - 12, 42, 14);
  lines.forEach((l, k) => text(ctx, l, 0, -h / 2 + size * .95 + k * size * 1.3, size, INK, INK, 0)); ctx.restore();
}
function bigQ(ctx, x, y, size) { if (size <= 0) return; text(ctx, '?', x, y, size, GOLD, INK, size * .08); }

// ---------- Never Work Again: characters + props ----------
const longHair = col => (c, hx, hy, hr) => { c.save(); c.beginPath(); c.rect(hx - hr * 1.5, hy - hr * 1.5, hr * 3, hr * .8); c.clip(); circle(c, hx, hy, hr * 1.08); fillStroke(c, col, .012); c.restore(); for (const k of [-1, 1]) { rrect(c, hx + k * hr * 1.0 - .03, hy - .07, .06, .28, .03); fillStroke(c, col, .01); } };
const MAYAC = '#7b4bc4';
const MAYA = { cols: [MAYAC, MAYAC], hat: 'none', belt: false, over: longHair('#3a2418') };
const BIGEARN = { cols: ['#2a2f3a', '#2a2f3a'], hat: 'none', belt: false };
const GUESSERS = [SAM, ALEX, { cols: ['#d8312b', '#d8312b'], hat: 'none', belt: false }];
const point = { L: [.3, -.1], R: [1.5, .1] }, relax = { L: [2.9, -.6], R: [2.9, -.6] }, down = { L: [.2, -.05], R: [.2, -.05] };
const run = (t, sp = 12) => ({ L: [Math.sin(t * sp) * .9 + .3, -Math.max(0, Math.sin(t * sp + 1)) * 1.1], R: [-Math.sin(t * sp) * .9 + .3, -Math.max(0, -Math.sin(t * sp + 1)) * 1.1] });
const runArms = (t, sp = 12) => ({ L: [Math.sin(t * sp) * 1 + .2, -.9], R: [-Math.sin(t * sp) * 1 + .2, -.9] });
const fmtM = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(v % 1e6 ? 2 : 0).replace(/\.?0+$/, '') + 'M' : moneyK(v);
function bg(ctx, lt, t, z0 = 1, z1 = 1.04, fl = 900) { paper(ctx, drift(t, lt, z0, z1)); if (fl) floorLine(ctx, fl); }
function eq(ctx, x, y, parts, size, lt, ts) { // parts: [[text, col], ...] revealed at ts[k]
  ctx.save(); ctx.font = `700 ${size}px Poppins`; const gap = size * .35; const ws = parts.map(p => ctx.measureText(p[0]).width); const tot = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let cx = x - tot / 2; parts.forEach(([s, col], k) => { const p = popIn(lt, ts[k] ?? 0); if (p > 0) { ctx.save(); ctx.translate(cx + ws[k] / 2, y); ctx.scale(p, p); text(ctx, s, 0, 0, size, col || INK, INK, col && col !== INK ? size * .08 : 0); ctx.restore(); } cx += ws[k] + gap; }); ctx.restore(); }
function splitBar(ctx, x, y, w, h, parts, p = 1) { // parts: [[frac, col, label]]
  let cx = x; parts.forEach(([f, col, lab], k) => { const ww = w * f * clamp(p * parts.length - k); if (ww <= 0) { cx += w * f; return; } rrect(ctx, cx, y, ww, h, 18); fillStroke(ctx, col, 6); if (ww > w * f * .9) { ctx.font = `700 ${h * .32}px Poppins`; const fs = Math.min(h * .32, h * .32 * (w * f - 30) / ctx.measureText(lab).width); text(ctx, lab, cx + ww / 2, y + h / 2 + 2, fs, '#fff', INK, 7); } cx += w * f; }); }
function payStub(ctx, x, y, s, amt, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -260, -120, 520, 240, 14); fillStroke(ctx, '#e8f6ec', 6); text(ctx, 'TAKE-HOME PAY', -60, -70, 32, GREEN_D, INK, 0); text(ctx, amt, 0, 15, 92, GREEN_D, INK, 0); text(ctx, 'per month', 0, 80, 30, '#5f5862', INK, 0); ctx.restore(); }
function yacht(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); path(ctx, [[-260, -60], [260, -60], [190, 40], [-200, 40]]); fillStroke(ctx, '#fff', 7); rrect(ctx, -150, -150, 260, 90, 12); fillStroke(ctx, '#e8eef6', 6); for (let k = 0; k < 4; k++) { rrect(ctx, -130 + k * 60, -130, 40, 40, 6); fillStroke(ctx, '#9fd0ff', 4); } rrect(ctx, -90, -210, 140, 60, 10); fillStroke(ctx, '#fff', 6); ctx.restore(); }
function crossOut(ctx, x, y, r, p) { if (p <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, p); ctx.lineCap = 'round'; for (const [a, b] of [[-1, -1], [1, -1]]) { ctx.beginPath(); ctx.moveTo(x + a * r, y + b * r); ctx.lineTo(x - a * r, y - b * r); ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = REDC; ctx.stroke(); } ctx.restore(); }
function strike(ctx, x, y, w, p) { if (p <= 0) return; line(ctx, x - w / 2, y, x - w / 2 + w * clamp(p), y, 16, INK); line(ctx, x - w / 2, y, x - w / 2 + w * clamp(p), y, 9, REDC); }
function chair(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); line(ctx, -120, 0, 60, -170, 12); line(ctx, 120, 0, -20, -150, 12); path(ctx, [[-150, -110], [80, -110], [150, -260], [-60, -250]]); fillStroke(ctx, '#f2b75a', 7); ctx.restore(); }
function sun(ctx, x, y, r, t) { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + t * .2; line(ctx, x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6, 10, GOLD_D); } circle(ctx, x, y, r); fillStroke(ctx, GOLD, 7); }
function flag(ctx, x, base, s, txt) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); line(ctx, 0, 0, 0, -420, 12); path(ctx, [[0, -420], [220, -370], [0, -320]]); fillStroke(ctx, GOLD, 7); ctx.restore(); if (txt) tag(ctx, x, base + 50 * s, txt, INK, '#fff', 40 * s); }
function pile(ctx, x, base, amt, maxAmt, w = 520) { // a heap of coins whose height shows an amount
  const n = Math.max(1, Math.round(16 * amt / maxAmt)); const cols = 5; for (let c = 0; c < cols; c++) { const h = Math.max(1, Math.round(n * (1 - Math.abs(c - 2) * .18))); coinStack(ctx, x - w / 2 + (c + .5) * w / cols, base, h, w / cols * .42); } }
// growth chart for Maya (age 30 to 60, $0 to $1M)
const MC = { x0: 330, x1: 1640, y0: 860, y1: 190, a0: 30, a1: 60, vmax: 1000000 };
const mx = a => lerp(MC.x0, MC.x1, (a - MC.a0) / (MC.a1 - MC.a0)), my = v => lerp(MC.y0, MC.y1, v / MC.vmax);
const mayaVal = (age, monthly = 1000) => balanceAt(monthly, .07, Math.max(0, age - 30));
function mayaChart(ctx) { card(ctx, MC.x0 - 190, MC.y1 - 80, MC.x1 - MC.x0 + 280, MC.y0 - MC.y1 + 190);
  for (let v = 0; v <= MC.vmax; v += 250000) { line(ctx, MC.x0, my(v), MC.x1, my(v), 2, 'rgba(34,28,34,.12)'); text(ctx, fmtM(v), MC.x0 - 24, my(v), 30, '#5f5862', INK, 0, 'Poppins', 700, 'right'); }
  for (let a = 30; a <= 60; a += 5) { line(ctx, mx(a), MC.y0, mx(a), MC.y0 + 14, 5); text(ctx, 'age ' + a, mx(a), MC.y0 + 44, 30, '#5f5862', INK, 0); }
  line(ctx, MC.x0, MC.y0, MC.x1, MC.y0, 6); line(ctx, MC.x0, MC.y0, MC.x0, MC.y1 - 20, 6); }
function goalLine(ctx, v, txt, col = GOLD_D, gx = MC.x0 + 220) { ctx.save(); ctx.setLineDash([22, 14]); line(ctx, MC.x0, my(v), MC.x1, my(v), 7, col); ctx.restore(); tag(ctx, gx, my(v) - 46, txt, col, '#fff', 34); }
function mayaLine(ctx, upTo, monthly = 1000, col = MAYAC) { const pts = []; for (let a = 30; a <= upTo + 1e-6; a += .25) pts.push([mx(a), my(mayaVal(a, monthly))]); if (pts.length < 2) return null; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (const [c, w] of [[INK, 20], [col, 12]]) { path(ctx, pts, false); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore(); const e = pts[pts.length - 1]; circle(ctx, e[0], e[1], 12); fillStroke(ctx, col, 5); return e; }
function marketLine(ctx, x0, x1, y, amp, p, seed = 3) { const pts = []; const n = 60; for (let i = 0; i <= n * p; i++) { const u = i / n; pts.push([lerp(x0, x1, u), y - u * amp * 1.2 + Math.sin(u * 23 + seed) * amp * .25 + Math.sin(u * 61 + seed * 2) * amp * .12 - (u > .45 && u < .55 ? amp * .35 * Math.sin((u - .45) / .1 * Math.PI) * -1 : 0)]); } if (pts.length < 2) return; ctx.save(); ctx.lineJoin = 'round'; for (const [c, w] of [[INK, 18], [GREEN, 10]]) { path(ctx, pts, false); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore(); }
function hbar(ctx, x, y, w, h, frac, col, lab, val, p) { rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = 'rgba(34,28,34,.08)'; ctx.fill(); const ww = Math.max(h, w * frac * clamp(p)); if (p > 0) { rrect(ctx, x, y, ww, h, h / 2); fillStroke(ctx, col, 5); } text(ctx, lab, x - 30, y + h / 2 + 2, 46, INK, INK, 0, 'Poppins', 700, 'right'); if (p >= 1) text(ctx, val, x + ww + 24, y + h / 2 + 2, 46, INK, INK, 0, 'Poppins', 700, 'left'); }
function stepCard(ctx, lt, n, title, sub, lines) { bg(ctx, lt, 0, 1, 1.03, 0); card(ctx, 180, 150, 1560, 760); text(ctx, 'STEP ' + n, 960, 250, 54, GREEN_D, INK, 0); text(ctx, title, 960, 360, 80, INK, INK, 0); if (sub) text(ctx, sub, 960, 460, 46, '#5f5862', INK, 0); }

// ---------- 7 rules: characters + props ----------
const JAYC = '#2f8f83';
const JAY = { cols: [JAYC, JAYC], hat: 'none', belt: false };
const FRIEND = ALEX;
const happy = { eyes: 'happy', mouth: 'smile' }, sad = { eyes: 'normal', mouth: 'frown' }, wow = { eyes: 'wide', mouth: 'o' };
function stamp(ctx, x, y, txt, col = REDC, rot = -.12, p = 1, size = 90) {
  if (p <= 0) return; const s = lerp(2.2, 1, easeOut(clamp(p))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 1.5) * .92;
  ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(txt).width + size * .7, h = size * 1.35;
  rrect(ctx, -w / 2, -h / 2, w, h, 14); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.stroke(); text(ctx, txt, 0, size * .05, size, col, col, 0); ctx.restore();
}
const pop = (lt, t0) => popIn(lt, t0);
const handsHeadM = { L: [2.3, -2.3], R: [2.3, -2.3] };
function ruleCard(ctx, lt, t, n, title) { paper(ctx, drift(t, lt)); const p = popIn(lt, .05, .4); ctx.save(); ctx.translate(960, 470); ctx.scale(p, p); circle(ctx, 0, -170, 110); fillStroke(ctx, GREEN, 9); text(ctx, String(n), 0, -162, 130, '#fff', INK, 0); text(ctx, 'RULE #' + n, 0, 20, 48, GREEN_D, INK, 0); text(ctx, title, 0, 130, title.length > 26 ? 74 : 92, INK, INK, 0); ctx.restore(); }
function creditCard(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -170, -105, 340, 210, 22); fillStroke(ctx, '#3a5bd6', 7); ctx.fillStyle = INK; ctx.fillRect(-170, -60, 340, 36); rrect(ctx, -130, 0, 70, 50, 8); fillStroke(ctx, GOLD, 5); text(ctx, '•••• 4821', 50, 70, 30, '#fff', INK, 0); ctx.restore(); }
function laptop(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -170, -230, 340, 220, 14); fillStroke(ctx, '#2a2f3a', 7); rrect(ctx, -150, -212, 300, 184, 6); fillStroke(ctx, '#1d2a44', 4); for (let k = 0; k < 5; k++) line(ctx, -120 + (k % 2) * 30, -180 + k * 30, -120 + (k % 2) * 30 + 80 + ((k * 53 + Math.floor(t * 3)) % 120), -180 + k * 30, 9, ['#6fd08c', '#f2b75a', '#7a8fd6'][k % 3]); path(ctx, [[-210, 0], [210, 0], [180, -14], [-180, -14]]); fillStroke(ctx, '#9aa3ad', 6); ctx.restore(); }
function cashJar(ctx, x, base, s, fill, txt) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -150, -360, 300, 360, 40); ctx.fillStyle = 'rgba(200,230,250,.35)'; ctx.fill(); const h = 320 * clamp(fill); if (h > 0) { rrect(ctx, -130, -20 - h, 260, h, 24); fillStroke(ctx, '#7cc576', 5); for (let k = 0; k < h / 40; k++) line(ctx, -110, -40 - k * 40, 110, -40 - k * 40, 4, '#4f9a4a'); } rrect(ctx, -150, -360, 300, 360, 40); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); rrect(ctx, -120, -400, 240, 50, 12); fillStroke(ctx, '#c9a24a', 6); ctx.restore(); if (txt) tag(ctx, x, base - 380 * s - 60, txt, INK, '#fff', 40); }
function apt(ctx, x, base, w, h, col, fancy = 0) { rrect(ctx, x - w / 2, base - h, w, h, 8); fillStroke(ctx, col, 7); const cols = Math.max(2, Math.round(w / 110)), rows = Math.max(2, Math.round(h / 120)); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { rrect(ctx, x - w / 2 + 24 + c * (w - 48) / cols, base - h + 30 + r * (h - 60) / rows, (w - 48) / cols - 22, (h - 60) / rows - 34, 6); fillStroke(ctx, fancy ? '#ffe9a8' : '#bcd6ec', 4); } if (fancy) { path(ctx, [[x - w / 2 - 20, base - h], [x, base - h - 90], [x + w / 2 + 20, base - h]]); fillStroke(ctx, GOLD, 7); } }
function phoneIcon(ctx, x, y, s, col = '#2a2f3a') { phone(ctx, x, y, s, c => { circle(c, 0, -60, 60); c.fillStyle = col === '#2a2f3a' ? '#7a8fd6' : col; c.fill(); }); }
function flyBill(ctx, x0, y0, x1, y1, p, k = 0) { if (p <= 0 || p >= 1) return; const u = ease(p); bill(ctx, lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * 120, 150, (u - .5) * .6 + k * .1); }
// growth chart for rule 7: $600/month from 25 to 50
const RC = { x0: 330, x1: 1640, y0: 860, y1: 190, a0: 25, a1: 50.5, vmax: 500000 };
const rx = a => lerp(RC.x0, RC.x1, (a - RC.a0) / (RC.a1 - RC.a0)), ry = v => lerp(RC.y0, RC.y1, v / RC.vmax);
const jayVal = age => balanceAt(600, .07, Math.max(0, age - 25));
const MILES = [[100000, 34.75], [200000, 40.5], [300000, 44.6], [400000, 47.75], [500000, 50.4]];
function rChart(ctx) { card(ctx, RC.x0 - 190, RC.y1 - 80, RC.x1 - RC.x0 + 280, RC.y0 - RC.y1 + 190);
  for (let v = 0; v <= RC.vmax; v += 100000) { line(ctx, RC.x0, ry(v), RC.x1, ry(v), 2, 'rgba(34,28,34,.12)'); text(ctx, moneyK(v), RC.x0 - 24, ry(v), 30, '#5f5862', INK, 0, 'Poppins', 700, 'right'); }
  for (let a = 25; a <= 50; a += 5) { line(ctx, rx(a), RC.y0, rx(a), RC.y0 + 14, 5); text(ctx, 'age ' + a, rx(a), RC.y0 + 44, 30, '#5f5862', INK, 0); }
  line(ctx, RC.x0, RC.y0, RC.x1, RC.y0, 6); line(ctx, RC.x0, RC.y0, RC.x0, RC.y1 - 20, 6); }
function rLine(ctx, upTo) { const pts = []; for (let a = 25; a <= Math.min(upTo, 50.5) + 1e-6; a += .25) pts.push([rx(a), ry(jayVal(a))]); if (pts.length < 2) return; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; for (const [c, w] of [[INK, 20], [JAYC, 12]]) { path(ctx, pts, false); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore(); const [x, y] = pts[pts.length - 1]; circle(ctx, x, y, 16); fillStroke(ctx, JAYC, 6); }
function mile(ctx, k, p, txt) { if (p <= 0) return; const [v, a] = MILES[k]; const x = rx(a), y = ry(v); circle(ctx, x, y, 22 * p); fillStroke(ctx, GOLD, 6); if (txt) tag(ctx, k === 4 ? x - 220 : x - 40, k === 4 ? y + 10 : y - 70, txt, GOLD, INK, 34 * p); }
function rulesList(ctx, lt, upto, ts) { const R = ['Pay yourself first', "Don't let lifestyle grow", 'Never borrow for things that lose value', 'Own things that make money', 'Grow your income', 'Build a safety net', 'Be patient']; card(ctx, 240, 70, 1440, 800); R.forEach((s, k) => { if (k >= upto) return; const p = popIn(lt, ts[k] ?? 0); if (p <= 0) return; const y = 160 + k * 104; circle(ctx, 340, y, 38 * p); fillStroke(ctx, GREEN, 6); text(ctx, String(k + 1), 340, y + 3, 44 * p, '#fff', INK, 0); text(ctx, s, 410, y + 3, 50 * p, INK, INK, 0, 'Poppins', 700, 'left'); }); }

// ---------- lottery helpers ----------
const cowboy = (c, hx, hy, hr) => { ellipse(c, hx, hy - hr * .6, hr * 1.6, hr * .3); fillStroke(c, '#2a2320', hr * .09); path(c, [[hx - hr * .78, hy - hr * .66], [hx - hr * .66, hy - hr * 1.45], [hx, hy - hr * 1.22], [hx + hr * .66, hy - hr * 1.45], [hx + hr * .78, hy - hr * .66]]); fillStroke(c, '#2a2320', hr * .09); line(c, hx - hr * .76, hy - hr * .8, hx + hr * .76, hy - hr * .8, hr * .12, '#b8862f'); };
const capHat = col => (c, hx, hy, hr) => { c.save(); c.beginPath(); c.arc(hx, hy - hr * .15, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); fillStroke(c, col, hr * .09); path(c, [[hx + hr * .5, hy - hr * .5], [hx + hr * 1.55, hy - hr * .42], [hx + hr * 1.5, hy - hr * .28], [hx + hr * .5, hy - hr * .32]]); fillStroke(c, col, hr * .09); c.restore(); };
const JACKC = '#3b4a6b', MIKEC = '#e2722b';
const JACK = { cols: [JACKC, JACKC], hat: 'none', belt: false, over: cowboy };
const MIKE = { cols: [MIKEC, MIKEC], hat: 'none', belt: false, over: capHat('#2f63c9') };
const YOU = { cols: [GREEN, GREEN], hat: 'none', belt: false };
const RICH2 = { cols: ['#7b4bc4', '#7b4bc4'], hat: 'none', belt: false };
const NIGHT = '#1d2740', NIGHT_L = 'rgba(255,255,255,.05)';
const meh = { eyes: 'normal', mouth: 'flat' };
function nightBG(ctx, lt, t, z0 = 1, z1 = 1.04) { paper(ctx, drift(t, lt, z0, z1), NIGHT, NIGHT_L); ctx.fillStyle = '#141b2e'; ctx.fillRect(-400, 900, 2800, 600); line(ctx, -400, 900, 2400, 900, 8, '#0c111d'); }
function snow(ctx, t, n = 50) { const r = rng(9); for (let k = 0; k < n; k++) { const x0 = r() * 2000 - 40, sp = 40 + r() * 60, y = ((r() * 1100 + t * sp) % 1100) - 20; circle(ctx, x0 + Math.sin(t + k) * 20, y, 4 + r() * 5); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); } }
function ticket(ctx, x, y, s, rot = 0, nums = [7, 12, 23, 41, 50]) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -200, -110, 400, 220, 16); fillStroke(ctx, '#ffd9e8', 7); ctx.save(); ctx.setLineDash([10, 10]); line(ctx, -120, -100, -120, 100, 4, '#d76b98'); ctx.restore(); text(ctx, 'LOTTO', -160, 4, 34, '#d8312b', INK, 0, 'Poppins', 700, 'center'); ctx.save(); ctx.translate(-160, 0); ctx.restore(); nums.forEach((n, k) => { circle(ctx, -70 + k * 62, -20, 26); fillStroke(ctx, k === 4 ? REDC : '#fff', 5); text(ctx, String(n), -70 + k * 62, -18, 24, k === 4 ? '#fff' : INK, INK, 0); }); line(ctx, -80, 50, 170, 50, 6, '#d76b98'); line(ctx, -80, 76, 100, 76, 6, '#d76b98'); ctx.restore(); }
function bigCheque(ctx, x, y, s, amt, name = 'WINNER', rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -330, -150, 660, 300, 18); fillStroke(ctx, '#f4fbff', 8); ctx.fillStyle = '#7ec7f0'; ctx.fillRect(-326, -146, 652, 50); line(ctx, -330, -96, 330, -96, 6); text(ctx, 'PAY TO: ' + name, -300, -30, 34, INK, INK, 0, 'Poppins', 700, 'left'); rrect(ctx, 20, -10, 280, 80, 10); fillStroke(ctx, '#fff', 5); text(ctx, amt, 160, 32, amt.length > 8 ? 38 : 48, GREEN_D, INK, 0); line(ctx, -300, 110, -40, 110, 4); text(ctx, 'LOTTERY', -170, 70, 30, '#d8312b', INK, 0); ctx.restore(); }
function envelope(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -110, -70, 220, 140, 8); fillStroke(ctx, '#fff8e6', 6); path(ctx, [[-110, -70], [0, 10], [110, -70]], false); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); text(ctx, '$?', 50, 40, 34, REDC, INK, 0); ctx.restore(); }
function briefcase(ctx, x, y, s, open = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -60, -150, 120, 50, 18); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); rrect(ctx, -200, -110, 400, 240, 22); fillStroke(ctx, '#6b4428', 7); if (open > 0) { for (let k = 0; k < 6; k++) bill(ctx, -130 + (k % 3) * 130, -40 + Math.floor(k / 3) * 90 - open * 30, 130, (k - 2.5) * .08); } else { line(ctx, -200, 0, 200, 0, 6); rrect(ctx, -30, -16, 60, 32, 6); fillStroke(ctx, GOLD, 5); } ctx.restore(); }
function mansion(ctx, x, base, s, broken = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -420, -380, 840, 380, 6); fillStroke(ctx, '#f6efe0', 8); path(ctx, [[-460, -380], [0, -560], [460, -380]]); fillStroke(ctx, '#c0504a', 8); for (const cx of [-300, -150, 150, 300]) for (const cy of [-320, -170]) { rrect(ctx, cx - 45, cy, 90, 100, 6); fillStroke(ctx, '#ffe9a8', 5); } rrect(ctx, -70, -200, 140, 200, 8); fillStroke(ctx, '#7a4a2a', 6); for (const cx of [-380, 380]) { rrect(ctx, cx - 18, -380, 36, 380, 4); fillStroke(ctx, '#fff', 5); } if (broken) { ctx.save(); ctx.globalAlpha = broken; path(ctx, [[-300, -300], [-330, -250], [-290, -240], [-320, -200]], false); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); path(ctx, [[150, -150], [120, -110], [170, -100]], false); ctx.stroke(); ctx.restore(); } ctx.restore(); }
function church(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -180, -280, 360, 280, 6); fillStroke(ctx, '#fff8ea', 7); path(ctx, [[-200, -280], [0, -400], [200, -280]]); fillStroke(ctx, '#8a5a3a', 7); rrect(ctx, -50, -560, 100, 200, 4); fillStroke(ctx, '#fff8ea', 7); path(ctx, [[-65, -560], [0, -650], [65, -560]]); fillStroke(ctx, '#8a5a3a', 7); line(ctx, 0, -650, 0, -720, 8); line(ctx, -26, -695, 26, -695, 8); rrect(ctx, -50, -150, 100, 150, 50); fillStroke(ctx, '#7a4a2a', 6); ctx.restore(); }
function heart(ctx, x, y, r, col = '#e5484d') { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, r * .9); ctx.bezierCurveTo(-r * 1.4, -r * .1, -r * .7, -r * 1.2, 0, -r * .45); ctx.bezierCurveTo(r * .7, -r * 1.2, r * 1.4, -r * .1, 0, r * .9); ctx.closePath(); fillStroke(ctx, col, r * .12); ctx.restore(); }
function gavel(ctx, x, y, s, ang) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -150, 60, 300, 50, 10); fillStroke(ctx, '#8a5a3a', 6); ctx.rotate(ang); rrect(ctx, -12, -260, 24, 240, 8); fillStroke(ctx, '#a8703f', 6); rrect(ctx, -90, -320, 180, 80, 16); fillStroke(ctx, '#7a4a2a', 6); ctx.restore(); }
function docPaper(ctx, x, y, s, rot, txt = 'LAWSUIT', col = REDC) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -110, -140, 220, 280, 8); fillStroke(ctx, '#fff', 6); text(ctx, txt, 0, -90, 34, col, INK, 0); for (let k = 0; k < 5; k++) line(ctx, -80, -40 + k * 34, 80 - (k % 2) * 40, -40 + k * 34, 6, '#c9c2b4'); ctx.restore(); }
function coalBag(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); path(ctx, [[-110, -120], [110, -120], [130, 110], [-130, 110]]); fillStroke(ctx, '#c9b48a', 7); for (let k = 0; k < 5; k++) { circle(ctx, -60 + k * 30, -130 - (k % 2) * 16, 22); fillStroke(ctx, '#2a2a2e', 4); } text(ctx, 'COAL', 0, 10, 46, INK, INK, 0); ctx.restore(); }
function chain(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 13; k++) { const a = Math.PI * (.1 + .8 * k / 12); ellipse(ctx, Math.cos(a) * 140, Math.sin(a) * 140, 22, 14, a + Math.PI / 2); ctx.lineWidth = 10; ctx.strokeStyle = GOLD_D; ctx.stroke(); } circle(ctx, 0, 160, 40); fillStroke(ctx, GOLD, 6); text(ctx, '$', 0, 164, 50, GOLD_D, INK, 0); ctx.restore(); }
function giftBox(ctx, x, y, s, col = '#e5484d') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -90, -80, 180, 160, 10); fillStroke(ctx, col, 6); rrect(ctx, -105, -110, 210, 40, 8); fillStroke(ctx, col, 6); ctx.fillStyle = GOLD; ctx.fillRect(-14, -108, 28, 186); line(ctx, -14, -108, -14, 78, 4); line(ctx, 14, -108, 14, 78, 4); ellipse(ctx, -36, -126, 36, 18, -.3); fillStroke(ctx, GOLD, 5); ellipse(ctx, 36, -126, 36, 18, .3); fillStroke(ctx, GOLD, 5); ctx.restore(); }
function discoBall(ctx, x, y, r, t) { line(ctx, x, 0, x, y - r, 6); circle(ctx, x, y, r); fillStroke(ctx, '#cfd6e0', 6); for (let k = -2; k <= 2; k++) { line(ctx, x - r * .95, y + k * r * .35, x + r * .95, y + k * r * .35, 3, '#8a93a0'); } for (let k = 0; k < 6; k++) { const a = t * 1.5 + k; ctx.save(); ctx.globalAlpha = .25; path(ctx, [[x, y], [x + Math.cos(a) * 900 - 60, y + Math.abs(Math.sin(a)) * 900], [x + Math.cos(a) * 900 + 60, y + Math.abs(Math.sin(a)) * 900]]); ctx.fillStyle = ['#ff6fb5', '#6fd0ff', '#ffe14d'][k % 3]; ctx.fill(); ctx.restore(); } }
function note(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line(ctx, 20, -60, 20, 20, 8); ellipse(ctx, 0, 24, 24, 18, -.4); fillStroke(ctx, INK, 4); path(ctx, [[20, -60], [56, -40], [56, -20], [20, -40]]); fillStroke(ctx, INK, 4); ctx.restore(); }
function bus(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -300, -360, 600, 320, 30); fillStroke(ctx, '#d8312b', 8); line(ctx, -300, -200, 300, -200, 6); for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { rrect(ctx, -270 + k * 112, -330 + r * 160, 90, 90, 10); fillStroke(ctx, '#bfe3f5', 5); } for (const wx of [-180, 180]) { circle(ctx, wx, -40, 50); fillStroke(ctx, '#2a2a2e', 6); circle(ctx, wx, -40, 18); fillStroke(ctx, '#9aa3ad', 4); } ctx.restore(); }
function binTruck(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -320, -300, 460, 250, 16); fillStroke(ctx, '#5fbf9a', 8); rrect(ctx, 140, -230, 180, 180, 16); fillStroke(ctx, '#f6efe0', 8); rrect(ctx, 180, -200, 110, 70, 8); fillStroke(ctx, '#bfe3f5', 5); for (const wx of [-220, 40, 230]) { circle(ctx, wx, -40, 48); fillStroke(ctx, '#2a2a2e', 6); circle(ctx, wx, -40, 16); fillStroke(ctx, '#9aa3ad', 4); } ctx.restore(); }
function wheelieBin(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); path(ctx, [[-90, -260], [90, -260], [75, 0], [-75, 0]]); fillStroke(ctx, '#3a7d5a', 7); rrect(ctx, -105, -290, 210, 36, 8); fillStroke(ctx, '#2f6a4b', 6); circle(ctx, -60, 0, 24); fillStroke(ctx, '#2a2a2e', 5); ctx.restore(); }
function mistakeCard(ctx, lt, t, n, title) { paper(ctx, drift(t, lt)); const p = popIn(lt, .05, .4); ctx.save(); ctx.translate(960, 470); ctx.scale(p, p); circle(ctx, 0, -170, 110); fillStroke(ctx, REDC, 9); text(ctx, String(n), 0, -162, 130, '#fff', INK, 0); text(ctx, 'MISTAKE #' + n, 0, 20, 48, REDC, INK, 0); text(ctx, title, 0, 130, title.length > 26 ? 70 : 88, INK, INK, 0); ctx.restore(); }
function safeBox(ctx, x, y, s, lock = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -220, -220, 440, 440, 30); fillStroke(ctx, '#7d8794', 9); rrect(ctx, -180, -180, 360, 360, 20); fillStroke(ctx, '#9aa3ad', 6); circle(ctx, 0, 0, 80); fillStroke(ctx, '#c9d0d8', 7); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; line(ctx, Math.cos(a) * 55, Math.sin(a) * 55, Math.cos(a) * 75, Math.sin(a) * 75, 5); } line(ctx, 0, 0, Math.cos(lock * 2) * 50, Math.sin(lock * 2) * 50, 9); ctx.restore(); }
function calendar(ctx, x, y, s, txt, sub) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -160, -150, 320, 300, 20); fillStroke(ctx, '#fff', 7); ctx.save(); rrect(ctx, -160, -150, 320, 80, 20); ctx.clip(); ctx.fillStyle = REDC; ctx.fillRect(-160, -150, 320, 80); ctx.restore(); rrect(ctx, -160, -150, 320, 300, 20); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); if (sub) text(ctx, sub, 0, -108, 36, '#fff', INK, 0); text(ctx, txt, 0, 50, txt.length > 4 ? 70 : 110, INK, INK, 0); ctx.restore(); }
function hourglass(ctx, x, y, s, p) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line(ctx, -110, -170, 110, -170, 14); line(ctx, -110, 170, 110, 170, 14); path(ctx, [[-90, -160], [90, -160], [10, 0], [90, 160], [-90, 160], [-10, 0]]); fillStroke(ctx, 'rgba(200,230,250,.5)', 7); const top = 1 - p; if (top > .02) { path(ctx, [[-70 * top, -10 - 130 * top], [70 * top, -10 - 130 * top], [0, -10]]); ctx.fillStyle = GOLD; ctx.fill(); } if (p > .02) { path(ctx, [[-80 * p, 155], [80 * p, 155], [0, 155 - 120 * p]]); ctx.fillStyle = GOLD; ctx.fill(); } ctx.restore(); }
function pitch(ctx, x, y, w, txt, icon, p = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); card(ctx, -w / 2, -170, w, 340); icon(ctx); text(ctx, txt, 0, 120, 44, INK, INK, 0); ctx.restore(); }
// bankruptcy bars for the Florida study (illustration, not exact data)
function studyBars(ctx, lt, upto, hi) { card(ctx, 260, 170, 1400, 720); const base = 800; line(ctx, 360, base, 1580, base, 7); const SM = [.5, .5, .5, .5, .5], BG = [.22, .3, .75, .8, .78]; for (let y = 0; y < 5; y++) { const x = 470 + y * 240; text(ctx, 'year ' + (y + 1), x + 30, base + 50, 36, INK, INK, 0); if (y >= upto) continue; const p = easeOut(clamp((lt - y * .25) / .5)); const h1 = SM[y] * 480 * p, h2 = BG[y] * 480 * p; rrect(ctx, x - 40, base - h1, 64, h1, 8); fillStroke(ctx, '#9aa3ad', 5); rrect(ctx, x + 36, base - h2, 64, h2, 8); fillStroke(ctx, y >= 2 ? REDC : GREEN, 5); if (hi && y >= 2) { ctx.save(); ctx.globalAlpha = .18 + .1 * Math.sin(lt * 6); rrect(ctx, x - 70, 260, 200, 540, 20); ctx.fillStyle = REDC; ctx.fill(); ctx.restore(); } } rrect(ctx, 330, 210, 40, 40, 8); fillStroke(ctx, '#9aa3ad', 5); text(ctx, 'small winners', 390, 232, 34, INK, INK, 0, 'Poppins', 700, 'left'); rrect(ctx, 720, 210, 40, 40, 8); fillStroke(ctx, GREEN, 5); text(ctx, 'big winners', 780, 232, 34, INK, INK, 0, 'Poppins', 700, 'left'); text(ctx, 'bankruptcies (simplified)', 1440, 232, 30, '#6b6470', INK, 0); }
// a $10M pile over the years: invested (4% a year) vs spent ($2M a year)
function potBar(ctx, x, base, frac, col, lab) { const h = 520 * clamp(frac); rrect(ctx, x - 130, base - 520, 260, 520, 22); ctx.fillStyle = 'rgba(34,28,34,.06)'; ctx.fill(); if (h > 2) { rrect(ctx, x - 130, base - h, 260, h, 22); fillStroke(ctx, col, 6); } rrect(ctx, x - 130, base - 520, 260, 520, 22); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); if (lab) tag(ctx, x, base - 580, lab, '#fff', INK, 40); }
function ten(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); pile(ctx, 0, 0, 10, 10, 520); ctx.restore(); }

// ---------- shots ----------
// ---------- rule of 72 (vertical short) ----------
const FL = 1250;
const vbg = (ctx, lt, t, z0 = 1, z1 = 1.05) => bg(ctx, lt, t, z0, z1, FL);
const head = (ctx, s, y, col, p, size = 96) => bigText(ctx, s, 540, y, size, col, p, size * .09);
const MIAC = '#c2477a';
const MIA = { cols: [MIAC, MIAC], hat: 'none', belt: false, over: longHair('#3a2418') };
const LEO = { cols: [GREEN, GREEN], hat: 'none', belt: false };
const F3 = [[SAM, 'SAM', SAMC, 4, 347000, 18], [MIA, 'MIA', MIAC, 7, 610000, 10], [LEO, 'LEO', GREEN_D, 10, 1130000, 7]];
const X3 = [190, 540, 890];
const meh2 = { eyes: 'normal', mouth: 'flat' };
function nameTag(ctx, x, y, s, col, p = 1) { tag(ctx, x, y, s, col, '#fff', 46 * p); }
function bar(ctx, x, base, h, col, w = 200) { if (h <= 2) return; rrect(ctx, x - w / 2, base - h, w, h, 18); fillStroke(ctx, col, 8); }
const kfmt = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(2).replace(/0$/, '') + 'M' : '$' + Math.round(v / 1000) + 'K';
function rateCard(ctx, lt, t, at, k, line) { vbg(ctx, lt, t); const [ch, nm, col, r, , yrs] = F3[k];
  nameTag(ctx, 540, 190, nm, col, pop(lt, .05)); bigText(ctx, r + '%', 540, 380, 220, col, pop(lt, .1), 20); text(ctx, 'GROWTH A YEAR', 540, 510, 50, '#5f5862', INK, 0);
  const p = pop(lt, .6); if (p > 0) { ctx.save(); ctx.translate(540, 680); ctx.scale(p, p); card(ctx, -420, -90, 840, 180); text(ctx, '72 ÷ ' + r + (k === 0 ? ' = ' : ' ≈ ') + yrs + ' YEARS', 0, 14, 76, INK, INK, 0); ctx.restore(); }
  const d = pop(lt, 1.1); if (d > 0) { bill(ctx, 360, 900, 180 * d, -.08); text(ctx, '→', 540, 905, 110 * d, INK, INK, 0); bill(ctx, 700, 880, 180 * d, -.08); bill(ctx, 740, 930, 180 * d, .06); text(ctx, 'x2', 900, 900, 80 * d, GREEN_D, '#fff', 8); }
  D(ctx, ch, 540, FL, 300, { face: happy, arms: cheer }); }
// ---------- same SUV, two prices (vertical short) ----------
const DEALC = '#2a2f3a';
const scaredF = wow, sadF = sad;
function kbar(ctx, x, base, h, col, w = 260, maxH = 700) { rrect(ctx, x - w / 2, base - maxH, w, maxH, 22); ctx.fillStyle = 'rgba(34,28,34,.06)'; ctx.fill(); if (h > 2) { rrect(ctx, x - w / 2, base - h, w, h, 22); fillStroke(ctx, col, 8); } }
const KBASE = 1180;
const tie = (c, hx, hy, hr) => {};
const DEALER = { cols: [DEALC, DEALC], hat: 'none', belt: false, over: (c, hx, hy, hr) => { c.save(); c.beginPath(); c.arc(hx, hy - hr * .15, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fillStyle = '#1a1414'; c.fill(); c.restore(); } };
function flash(ctx, a, col = '#fff') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
const usd2 = v => '$' + Math.round(v).toLocaleString('en-US');
function suv(ctx, x, base, s = 1, col = '#d8312b', o = {}) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const sp = o.spin || 0;
  path(ctx, [[-330, -70], [-320, -190], [-220, -205], [-150, -330], [170, -330], [250, -205], [330, -185], [340, -70]]); fillStroke(ctx, col, 9);
  path(ctx, [[-130, -305], [0, -305], [0, -215], [-205, -215]]); fillStroke(ctx, '#bfe3f5', 6); path(ctx, [[25, -305], [155, -305], [225, -215], [25, -215]]); fillStroke(ctx, '#bfe3f5', 6);
  rrect(ctx, 290, -170, 40, 30, 8); fillStroke(ctx, '#fff3b0', 5); rrect(ctx, -325, -170, 26, 30, 6); fillStroke(ctx, '#ff6b5a', 5); line(ctx, -40, -150, -10, -150, 7);
  for (const wx of [-195, 205]) { circle(ctx, wx, -60, 70); fillStroke(ctx, '#2a2a2e', 8); circle(ctx, wx, -60, 34); fillStroke(ctx, '#c9ced6', 6); for (let k = 0; k < 4; k++) { const a = sp + k * Math.PI / 2; line(ctx, wx, -60, wx + Math.cos(a) * 30, -60 + Math.sin(a) * 30, 5); } }
  if (o.shine) { ctx.save(); ctx.globalAlpha = .5; line(ctx, -120, -290, -60, -230, 10, '#fff'); ctx.restore(); }
  ctx.restore(); }
function priceTag(ctx, x, y, txt, col, p = 1, rot = -.08, size = 110) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(p, p); ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(txt).width + size * .9, h = size * 1.4;
  path(ctx, [[-w / 2 - h * .35, 0], [-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]); fillStroke(ctx, col, 10); circle(ctx, -w / 2 - h * .05, 0, h * .1); fillStroke(ctx, '#fff', 5); text(ctx, txt, size * .1, 4, size, '#fff', INK, size * .08); ctx.restore(); }
function shake2(lt, t0, amp = 14) { const k = lt - t0; if (k < 0 || k > .35) return [0, 0]; const f = (1 - k / .35) * amp; return [Math.sin(k * 90) * f, Math.cos(k * 70) * f]; }
function showroom(ctx, lt, t) { vbg(ctx, lt, t, 1, 1.04); for (let k = 0; k < 4; k++) { ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(140 + k * 260, 0); ctx.lineTo(220 + k * 260, 0); ctx.lineTo(320 + k * 260, FL); ctx.lineTo(160 + k * 260, FL); ctx.fill(); ctx.restore(); } text(ctx, 'CAR DEALER', 540, 140, 60, '#5f5862', INK, 0); }
function receipt(ctx, x, y, items, total, p = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); const h = 220 + items.length * 90; path(ctx, [[-330, -110], [330, -110], [330, h - 110], [-330, h - 110]]); fillStroke(ctx, '#fff', 7);
  text(ctx, 'SUV', -290, -40, 50, INK, INK, 0, 'Poppins', 700, 'left'); text(ctx, '$37,000', 290, -40, 50, INK, INK, 0, 'Poppins', 700, 'right');
  items.forEach(([n, v, q], k) => { if (q <= 0) return; ctx.save(); ctx.globalAlpha = clamp(q); text(ctx, '+ ' + n, -290, 50 + k * 90, 46, REDC, INK, 0, 'Poppins', 700, 'left'); text(ctx, v, 290, 50 + k * 90, 46, REDC, INK, 0, 'Poppins', 700, 'right'); ctx.restore(); });
  const yT = 50 + items.length * 90; line(ctx, -290, yT - 30, 290, yT - 30, 5); text(ctx, 'TOTAL', -290, yT + 30, 56, INK, INK, 0, 'Poppins', 700, 'left'); text(ctx, usd2(total), 290, yT + 30, 60, REDC, INK, 0, 'Poppins', 700, 'right'); ctx.restore(); }
const CX = [290, 790];
// 0 HOOK: everything on screen from frame 0, two slams, constant motion
shot(0, 'cut', (ctx, lt, t, at) => { const s1 = at(WS(0, '$54')), s2 = at(WS(0, '$25')); const [jx, jy] = lt > s2 ? shake2(lt, s2) : shake2(lt, s1);
  ctx.save(); ctx.translate(jx, jy); vbg(ctx, lt, t, 1.12, 1.0); burst(ctx, 540, 960, 430 + Math.sin(t * 3) * 12, 16, '#ffe07a');
  bigText(ctx, 'SAME SUV', 540, 200, 150, INK, 1, 14); suv(ctx, 540, FL, .95, '#d8312b', { spin: t * 4, shine: 1 });
  D(ctx, SAM, 125, FL, 330, { face: lt > s1 ? scaredF : meh2 }); D(ctx, LEO, 955, FL, 330, { face: lt > s2 ? happy : meh2 });
  nameTag(ctx, 125, 870, 'SAM', SAMC); nameTag(ctx, 955, 870, 'LEO', GREEN_D);
  if (lt < s1) priceTag(ctx, 375, 430, '$ ???', '#9aa3ad', 1, -.08, 96); else priceTag(ctx, 375, 430, '$54,000', REDC, Math.min(1.25, popIn(lt, s1, .25)), -.08, 96);
  if (lt < s2) priceTag(ctx, 750, 610, '$ ???', '#9aa3ad', 1, .06, 96); else priceTag(ctx, 750, 610, '$25,000', GREEN_D, Math.min(1.25, popIn(lt, s2, .25)), .06, 96);
  ctx.restore(); if (lt > s1 && lt < s1 + .08) flash(ctx, .5, '#fff'); if (lt > s2 && lt < s2 + .08) flash(ctx, .5, '#fff'); });
// 1 dealer
shot(1, 'whip', (ctx, lt, t, at) => { showroom(ctx, lt, t); suv(ctx, 640, 1080, 1.1, '#d8312b', { shine: 1 }); D(ctx, DEALER, 900, FL, 320, { face: happy, arms: cheer });
  const x = lerp(-120, 220, clamp(lt / 1.6)); D(ctx, SAM, x, FL, 320, { face: happy, legs: lt < 1.6 ? walk(t, 8) : undefined }); const n = pop(lt, at(WS(1, 'no'))); if (n > 0) tag(ctx, 220, 420, 'NO PLAN', REDC, '#fff', 52 * n);
  const p = pop(lt, at(WS(1, '$37'))); if (p > 0) priceTag(ctx, 640, 520, '$37,000', GOLD_D, p, -.05, 96); });
// 2 extras
shot(2, 'cut', (ctx, lt, t, at) => { vbg(ctx, lt, t); const it = [['Paint protection', '$1,000', pop(lt, at(WS(2, 'paint')))], ['Warranty', '$1,500', pop(lt, at(WS(2, 'warranty')))], ['Fees', '$500', pop(lt, at(WS(2, 'fees')))]];
  const tot = 37000 + (it[0][2] > 0 ? 1000 : 0) + (it[1][2] > 0 ? 1500 : 0) + (it[2][2] > 0 ? 500 : 0); receipt(ctx, 540, 400, it, tot, pop(lt, .05));
  bigText(ctx, 'THE EXTRAS', 540, 190, 110, REDC, pop(lt, at(WS(2, 'extras'))), 10); D(ctx, SAM, 300, FL, 260, { face: lt > at(WS(2, '$40')) ? scaredF : meh2 }); D(ctx, DEALER, 800, FL, 260, { face: happy, arms: cheer }); });
// 3 the question
shot(3, 'cut', (ctx, lt, t, at) => { showroom(ctx, lt, t); D(ctx, DEALER, 760, FL, 400, { face: happy, arms: { L: [.3, -.1], R: [1.5, .1] }, flip: -1 }); D(ctx, SAM, 300, FL, 400, { face: meh2, arms: think });
  const p = pop(lt, at(WS(3, 'how'))); if (p > 0) { ctx.save(); ctx.translate(560, 380); ctx.scale(p, p); card(ctx, -420, -130, 840, 260); text(ctx, 'How much do you want', 0, -30, 58, INK, INK, 0); text(ctx, 'to pay A MONTH?', 0, 60, 66, REDC, INK, 0); ctx.restore(); }
  const q = pop(lt, at(WS(3, 'one'))); if (q > 0 && p <= 0) tag(ctx, 540, 380, 'ONE QUESTION', GOLD, INK, 60 * q); });
// 4 the loan
shot(4, 'cut', (ctx, lt, t, at) => { vbg(ctx, lt, t, 1, 1.05); const a = pop(lt, at(WS(4, '$644'))), b = pop(lt, at(WS(4, '7'))), c = at(WS(4, '$54'));
  if (a > 0) bigText(ctx, '$644 / MONTH', 540, 260, 120, INK, a, 12); if (b > 0) tag(ctx, 540, 420, '× 7 YEARS', REDC, '#fff', 70 * b); const l = pop(lt, at(WS(4, 'loan'))); if (l > 0) tag(ctx, 540, 540, '9% CAR LOAN', '#5f5862', '#fff', 52 * l);
  const k = easeOut(clamp((lt - c) / .8)); if (k > 0) { bigText(ctx, usd2(40000 + 14059 * k), 540, 760, 160, REDC, 1, 14); text(ctx, 'TOTAL PAID', 540, 880, 56, '#5f5862', INK, 0); }
  D(ctx, SAM, 540, FL, 250 + 0 * k, { face: k > .9 ? scaredF : meh2 }); });
// 5 Leo
shot(5, 'whip', (ctx, lt, t, at) => { vbg(ctx, lt, t); suv(ctx, 600, 1080, 1.1, '#d8312b', {}); const o = pop(lt, at(WS(5, '3'))); if (o > 0) tag(ctx, 600, 560, '3 YEARS OLD', '#5f5862', '#fff', 54 * o);
  const p = pop(lt, at(WS(5, 'total'))); if (p > 0) tag(ctx, 540, 200, 'ONE TOTAL PRICE', INK, '#fff', 60 * p); const q = pop(lt, at(WS(5, '$25'))); if (q > 0) priceTag(ctx, 540, 380, '$25,000', GREEN_D, q, -.05, 100);
  D(ctx, LEO, 160, FL, 320, { face: happy, arms: lt > at(WS(5, 'saved')) ? cheer : undefined }); const m = pop(lt, at(WS(5, 'money'))); if (m > 0) { for (let k = 0; k < 6; k++) bill(ctx, 880 + (k % 2) * 40, 1180 - k * 30, 170 * m, (k % 3 - 1) * .1); tag(ctx, 900, 980, 'PAID IN CASH', GREEN_D, '#fff', 44 * m); } });
// 6 the gap
shot(6, 'cut', (ctx, lt, t, at) => { vbg(ctx, lt, t, 1, 1.05); const h = v => 700 * v / 54059, ys = KBASE - h(54059), yl = KBASE - h(25000);
  kbar(ctx, CX[0], KBASE, h(54059), REDC); kbar(ctx, CX[1], KBASE, h(25000), GREEN_D); text(ctx, '$54,059', CX[0], ys - 50, 78, REDC, INK, 8); text(ctx, '$25,000', CX[1], yl - 50, 78, GREEN_D, INK, 8);
  nameTag(ctx, CX[0], KBASE + 60, 'SAM · NEW + LOAN', SAMC); nameTag(ctx, CX[1], KBASE + 60, 'LEO · USED + CASH', GREEN_D);
  const g = easeOut(clamp((lt - at(WS(6, '$29'))) / .6)); if (g > 0) { ctx.save(); ctx.setLineDash([16, 14]); line(ctx, CX[0] + 140, ys, CX[1] + 140, ys, 6, INK); ctx.restore(); line(ctx, CX[1] + 165, yl, CX[1] + 165, lerp(yl, ys, g), 10, INK); }
  const p = pop(lt, at(WS(6, '$29'))); if (p > 0) stamp(ctx, 540, 230, '$29,000 APART', REDC, -.06, p, 104); });
// 7 value drop
shot(7, 'cut', (ctx, lt, t, at) => { vbg(ctx, lt, t); card(ctx, 90, 300, 900, 620); text(ctx, 'NEW CAR VALUE', 540, 380, 54, INK, INK, 0); const n = clamp((lt - .3) / 2.6);
  ctx.beginPath(); for (let i = 0; i <= 60 * n; i++) { const x = 170 + i * 12.5, y = 470 + 330 * (1 - Math.exp(-i / 22)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = 14; ctx.strokeStyle = REDC; ctx.lineCap = 'round'; ctx.stroke();
  text(ctx, 'year 0', 190, 870, 34, '#5f5862', INK, 0); text(ctx, 'year 3', 900, 870, 34, '#5f5862', INK, 0); const p = pop(lt, at(WS(7, 'big'))); if (p > 0) tag(ctx, 640, 560, 'BIG DROP', REDC, '#fff', 56 * p);
  const q = pop(lt, at(WS(7, 'sam'))); D(ctx, SAM, 540, FL, 260, { face: q > 0 ? sadF : meh2 }); if (q > 0) tag(ctx, 540, 1000, 'SAM PAID FOR THAT TOO', INK, '#fff', 44 * q); });
// 8 payment vs price
shot(8, 'cut', (ctx, lt, t, at) => { vbg(ctx, lt, t); line(ctx, 540, 140, 540, FL, 6, 'rgba(34,28,34,.2)'); const a = pop(lt, at(WS(8, 'monthly'))), b = pop(lt, at(WS(8, 'price')));
  D(ctx, SAM, 290, FL, 360, { face: sadF }); D(ctx, LEO, 790, FL, 360, { face: happy, arms: cheer }); if (a > 0) { tag(ctx, 290, 300, 'SHOPPED FOR A', '#fff', INK, 40 * a); tag(ctx, 290, 400, 'MONTHLY PAYMENT', REDC, '#fff', 44 * a); }
  if (b > 0) { tag(ctx, 790, 300, 'SHOPPED FOR A', '#fff', INK, 40 * b); tag(ctx, 790, 400, 'PRICE', GREEN_D, '#fff', 64 * b); } });
// 9 question
shot(9, 'whip', (ctx, lt, t, at) => { vbg(ctx, lt, t, 1, 1.06); head(ctx, 'WHICH ONE', 230, INK, pop(lt, .05), 130); head(ctx, 'ARE YOU?', 380, GOLD, pop(lt, .25), 130);
  D(ctx, SAM, 290, FL, 380, { face: meh2 }); D(ctx, LEO, 790, FL, 380, { face: happy }); nameTag(ctx, 290, 780, '$54K', REDC); nameTag(ctx, 790, 780, '$25K', GREEN_D); tag(ctx, 540, 560, 'Tell me in the comments', '#fff', INK, 50 * pop(lt, at(WS(9, 'tell')))); });
finalize();
