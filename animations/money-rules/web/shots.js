// ---------- 7 Money Rules (Vestorique, 16:9) ----------
const C = (base, extra) => Object.assign({}, base, extra);
const LS = i => { const w = WORDS.find(x => x.line === i); return w ? w.s : 0; };
const WS = (i, w) => { const x = WORDS.find(o => o.line === i && o.w.toLowerCase().replace(/[^a-z0-9$:.,']/g, '').startsWith(w)); return { t: x ? x.s : LS(i) }; };
const VO_END = WORDS[WORDS.length - 1].e + .3, END_DUR = 12;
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

// ---------- shots ----------
// hook
shot(0, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.06); D(ctx, JAY, 960, 900, 460, { arms: point, face: happy }); for (let k = 0; k < 8; k++) { const p = clamp((lt - k * .15) / 1.2); if (p > 0) bill(ctx, 300 + k * 190, lerp(-100, 300 + (k % 3) * 60, ease(p)), 150, k * .3); } bigText(ctx, 'WANT TO BE RICH?', 960, 120, 100, GREEN_D, pop(lt, .2), 10); });
shot(1, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 520, 900, 400, { arms: shrug, face: { eyes: 'normal', mouth: 'flat' } }); card(ctx, 900, 260, 760, 380); text(ctx, 'SECRET TRICK', 1280, 450, 80, INK, INK, 0); crossOut(ctx, 1280, 450, 220, clamp((lt - at(WS(1, 'there'))) / .3)); });
shot(2, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); [SAM, JAY, { cols: ['#c97bd1', '#c97bd1'], hat: 'none', belt: false }].forEach((o, k) => D(ctx, o, 520 + k * 440, 900, 360, { arms: cheer, face: happy })); bigText(ctx, 'THE SAME 7 RULES', 960, 150, 100, GREEN_D, pop(lt, at(WS(2, 'same'))), 10); });
shot(3, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); for (let k = 0; k < 7; k++) { const p = pop(lt, .2 + k * .15); if (p <= 0) continue; ctx.save(); ctx.translate(300 + k * 220, 360); ctx.scale(p, p); circle(ctx, 0, 0, 80); fillStroke(ctx, '#fff', 7); text(ctx, String(k + 1), 0, 4, 80, INK, INK, 0); ctx.restore(); crossOut(ctx, 300 + k * 220, 360, 70, clamp((lt - 1.2 - k * .12) / .25)); } D(ctx, FRIEND, 960, 900, 320, { arms: shrug, face: { eyes: 'normal', mouth: 'flat' } }); });
shot(4, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 360, 900, 400, { arms: point, face: happy }); check(ctx, lt, 700, 380, [['all 7 rules', 1, .3], ["the one you're breaking", 0, at(WS(4, 'which'))]], 64, 170); });
shot(5, 'cut', (ctx, lt, t, at) => { paper(ctx, drift(t, lt)); circle(ctx, 960, 420, 190 * pop(lt, .1)); fillStroke(ctx, GOLD, 10); text(ctx, '7', 960, 432, 260 * pop(lt, .1), INK, INK, 0); tag(ctx, 960, 760, 'the most powerful one', GREEN, '#fff', 54 * pop(lt, at(WS(5, 'most')))); });
shot(6, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, lerp(-200, 960, ease(clamp(lt / 1.4))), 900, 460, { legs: lt < 1.4 ? walk(t) : undefined, arms: lt > 1.4 ? { L: [.2, -.05], R: [2.6, .3] } : undefined, face: happy }); tag(ctx, 960, 200, 'JAY', JAYC, '#fff', 70 * pop(lt, .9)); });
shot(7, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 420, 900, 420, { face: happy }); tag(ctx, 420, 300, 'age 25', '#fff', INK, 46 * pop(lt, .2)); payStub(ctx, 1220, 480, 1.3 * pop(lt, at(WS(7, 'takes'))), '$3,000'); });
shot(8, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); payStub(ctx, 960, 400, 1, '$3,000'); bigText(ctx, 'A NORMAL SALARY', 960, 700, 90, GREEN_D, pop(lt, at(WS(8, 'normal'))), 8); });

// rule 1
shot(9, 'whip', (ctx, lt, t) => ruleCard(ctx, lt, t, 1, 'Pay yourself first'));
shot(10, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); splitBar(ctx, 260, 360, 1400, 160, [[.6, '#e9725b', 'rent + bills'], [.3, '#f2b75a', 'fun + food'], [.1, '#7cc576', 'save?']], clamp(lt / 2)); D(ctx, FRIEND, 960, 900, 300, { face: { eyes: 'normal', mouth: 'flat' } }); text(ctx, 'SPEND FIRST, SAVE WHAT\'S LEFT', 960, 220, 56, INK, INK, 0); });
shot(11, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); calendarGrid(ctx, 1080, 200, 640, 30, lt, 0, '#e9725b'); D(ctx, FRIEND, 560, 900, 420, { arms: shrug, face: sad }); bigText(ctx, '$0 LEFT', 560, 230, 110, REDC, pop(lt, at(WS(11, 'never'))), 10); });
shot(12, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); const f = lt > 1; bigText(ctx, f ? '1. SAVE   2. SPEND' : '1. SPEND   2. SAVE', 960, 440, 120, f ? GREEN_D : INK, f ? pop(lt, 1) : 1, f ? 10 : 0); if (!f) strike(ctx, 960, 440, 1100, clamp((lt - .4) / .4)); });
shot(13, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); payStub(ctx, 460, 360, .9, '$3,000'); indexBasket(ctx, 1460, 640, 1, 12, 1); for (let k = 0; k < 4; k++) flyBill(ctx, 560, 380, 1460, 540, (lt - at(WS(13, '$600')) - k * .3) / 1, k); tag(ctx, 1000, 180, '$600 moves out automatically', GREEN, '#fff', 50 * pop(lt, at(WS(13, 'automatically')))); });
shot(14, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); splitBar(ctx, 260, 380, 1400, 200, [[.2, GREEN, '$600 saved'], [.8, '#7a8fd6', '$2,400 to live on']], clamp(lt / 1.5)); bigText(ctx, '20%', 540, 250, 110, GREEN_D, pop(lt, .2), 10); });
shot(15, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); const n = at(WS(15, 'then')); D(ctx, JAY, 960, 900, 440, { face: lt < n ? { eyes: 'normal', mouth: 'frown' } : happy }); tag(ctx, 960, 260, lt < n ? 'month 1-2: hard' : 'month 3: normal', lt < n ? REDC : GREEN, '#fff', 56); });
shot(16, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); phone(ctx, 960, 470, 1.1, c => { text(c, 'BALANCE', 0, -150, 34, '#5f5862', INK, 0); text(c, '$2,400', 0, -70, 70, INK, INK, 0); text(c, 'saved: hidden', 0, 40, 30, GREEN_D, INK, 0); }); bigText(ctx, "CAN'T SPEND WHAT YOU DON'T SEE", 960, 100, 64, INK, pop(lt, .3)); });
shot(17, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 700, 900, 440, { arms: point, face: happy }); bigText(ctx, "DON'T WAIT", 1300, 380, 120, REDC, pop(lt, at(WS(17, 'didn')))); });
shot(18, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); [[480, '$3,000', '$600', .2], [1440, '$10,000', '$2,000', at(WS(18, '$10,000'))]].forEach(([x, a, b, t0]) => { const p = pop(lt, t0); if (p <= 0) return; card(ctx, x - 330, 220, 660, 420); text(ctx, a + ' salary', x, 340, 64 * p, INK, INK, 0); text(ctx, '20% = ' + b, x, 480, 64 * p, GREEN_D, INK, 0); }); bigText(ctx, 'A HABIT, NOT AN AMOUNT', 960, 780, 90, GREEN_D, pop(lt, at(WS(18, 'habit'))), 10); });

// rule 2
shot(19, 'whip', (ctx, lt, t) => ruleCard(ctx, lt, t, 2, "Don't let your lifestyle grow"));
shot(20, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 520, 900, 440, { arms: cheer, face: happy }); tag(ctx, 520, 200, 'age 27', '#fff', INK, 44 * pop(lt, .2)); bigText(ctx, '+$500/month', 1300, 420, 110, GREEN_D, pop(lt, at(WS(20, '$500'))), 10); tag(ctx, 1300, 560, 'RAISE', GOLD, INK, 56 * pop(lt, at(WS(20, 'raise')))); });
shot(21, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, FRIEND, 320, 900, 400, { arms: cheer, face: happy }); const it = [['apartment', () => apt(ctx, 820, 900, 380, 520, '#e8e3d7', 1)], ['phone', () => phoneIcon(ctx, 1220, 560, .6)], ['car', () => drawCarSide(ctx, 1600, 880, .55, { col: REDC })]]; it.forEach(([w, f]) => { if (lt > at(WS(21, w))) f(); }); });
shot(22, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, FRIEND, 960, 900, 440, { arms: shrug, face: sad }); bigText(ctx, 'COSTS MORE', 500, 300, 90, REDC, pop(lt, .2)); bigText(ctx, 'NOT RICHER', 1420, 300, 90, INK, pop(lt, at(WS(22, 'didn')))); });
shot(23, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 420, 900, 420, { face: happy }); splitBar(ctx, 760, 360, 900, 170, [[.5, '#f2b75a', '$250 life'], [.5, GREEN, '$250 invest']], clamp((lt - at(WS(23, 'half'))) / 1)); tag(ctx, 1210, 240, 'the $500 raise', '#fff', INK, 44 * pop(lt, at(WS(23, 'half')))); });
shot(24, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); bigText(ctx, '$250 / month', 960, 440, 150, GREEN_D, pop(lt, .1), 12); });
shot(25, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.04, 0); text(ctx, 'in 20 years', 960, 230, 64, '#5f5862', INK, 0); counter(ctx, lt, .4, 2, 130000, 960, 440, 170, GREEN_D); pile(ctx, 960, 860, 130000, 130000, 700); });
shot(26, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); bigText(ctx, 'LIFESTYLE CREEP', 960, 200, 120, REDC, pop(lt, at(WS(26, 'lifestyle'))), 10); for (let k = 0; k < 4; k++) { const p = clamp((lt - at(WS(26, 'every')) - k * .3) / .6); if (p <= 0) continue; ctx.save(); ctx.globalAlpha = 1 - p; bill(ctx, 500 + k * 300, 560 - p * 160, 170, k * .3); ctx.restore(); } D(ctx, FRIEND, 960, 900, 300, { arms: shrug, face: { eyes: 'normal', mouth: 'o' } }); });

// rule 3
shot(27, 'whip', (ctx, lt, t) => ruleCard(ctx, lt, t, 3, 'Never borrow for things that lose value'));
shot(28, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); drawCarSide(ctx, 760, 880, .9, { col: REDC }); const p = clamp((lt - at(WS(28, 'half'))) / 1.6); counter(ctx, lt, at(WS(28, 'half')), 1.6, 20000, 1460, 380, 110, p > .2 ? REDC : GREEN_D, 40000); tag(ctx, 1460, 520, 'in ~5 years', '#fff', INK, 46 * pop(lt, at(WS(28, '5')))); });
shot(29, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); drawCarSide(ctx, 560, 880, .6, { col: REDC }); card(ctx, 1000, 260, 720, 440); text(ctx, 'LOAN', 1360, 340, 60, INK, INK, 0); text(ctx, 'price', 1180, 450, 44, INK, INK, 0, 'Poppins', 700, 'left'); text(ctx, '+ extra cost', 1180, 540, 44, REDC, INK, 0, 'Poppins', 700, 'left'); tag(ctx, 960, 140, 'paying extra for something shrinking', '#fff', INK, 46 * pop(lt, at(WS(29, 'paying')))); });
shot(30, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); creditCard(ctx, 620, 440, 1.6 * pop(lt, .1), -.1); bankBuilding(ctx, 1460, 860, .9); for (let k = 0; k < 4; k++) flyBill(ctx, 760, 420, 1460, 560, (lt - at(WS(30, 'part')) - k * .3) / 1, k); });
shot(31, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, SAM, 520, 900, 440, { arms: think, face: happy }); check(ctx, lt, 900, 380, [['borrow rarely', 1, .3], ['buy what you can afford', 1, at(WS(31, 'they'))]], 50, 130); });
shot(32, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); drawCarSide(ctx, 1100, 880, .8, { col: '#9aa3ad' }); D(ctx, JAY, 420, 900, 420, { arms: cheer, face: happy }); tag(ctx, 1100, 360, 'USED. PAID IN CASH.', GREEN, '#fff', 54 * pop(lt, .3)); stamp(ctx, 1100, 560, 'PAID', GREEN_D, -.1, clamp((lt - at(WS(32, 'paid'))) / .25), 100); });
shot(33, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); drawCarSide(ctx, 1100, 880, .8, { col: REDC }); D(ctx, FRIEND, 420, 900, 420, { face: { eyes: 'normal', mouth: 'flat' } }); tag(ctx, 1100, 340, '$500 / month', REDC, '#fff', 60 * pop(lt, at(WS(33, '$500')))); tag(ctx, 1100, 460, 'for 6 years', '#fff', INK, 46 * pop(lt, at(WS(33, '6')))); });
shot(34, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); bill(ctx, 700, 450, 360, -.05); crossOut(ctx, 700, 450, 200, clamp((lt - .5) / .3)); indexBasket(ctx, 1300, 700, 1, 12, .2); bigText(ctx, 'NEVER INVESTED', 960, 150, 90, REDC, pop(lt, at(WS(34, 'never')))); });

// rule 4
shot(35, 'whip', (ctx, lt, t) => ruleCard(ctx, lt, t, 4, 'Own things that make money'));
shot(36, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, FRIEND, 560, 900, 380, { face: sad }); D(ctx, JAY, 1360, 900, 380, { face: happy }); tag(ctx, 560, 240, 'BROKE', REDC, '#fff', 56 * pop(lt, .3)); tag(ctx, 1360, 240, 'RICH', GREEN, '#fff', 56 * pop(lt, .3)); line(ctx, 960, 200, 960, 880, 6, 'rgba(34,28,34,.25)'); });
shot(37, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, FRIEND, 560, 900, 400, { face: sad }); for (let k = 0; k < 4; k++) { const p = ((lt * .6 + k * .25) % 1); bill(ctx, 640 + p * 900, 520 - Math.sin(p * Math.PI) * 120, 140, p); } arrowR(ctx, 760, 300, 1500, 26, REDC); tag(ctx, 1130, 220, 'money OUT', REDC, '#fff', 48 * pop(lt, .3)); });
shot(38, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 1360, 900, 400, { arms: cheer, face: happy }); for (let k = 0; k < 4; k++) { const p = ((lt * .6 + k * .25) % 1); bill(ctx, 400 + p * 860, 520 - Math.sin(p * Math.PI) * 120, 140, p); } arrow(ctx, 420, 300, 1160, 300, 26, GREEN); tag(ctx, 790, 220, 'money IN', GREEN, '#fff', 48 * pop(lt, .3)); });
shot(39, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); const it = [['phone', 'new phone', () => phoneIcon(ctx, 0, 0, .6)], ['expensive', 'subscriptions', () => subCard(ctx, 0, 0, 260, 'STREAM', '#e9725b', '$15/mo')], ['fancy', 'fancy clothes', () => { path(ctx, [[-90, -110], [90, -110], [130, -60], [100, 120], [-100, 120], [-130, -60]]); fillStroke(ctx, '#c97bd1', 7); }]]; it.forEach(([w, n, f], k) => { if (lt < at(WS(39, w))) return; ctx.save(); ctx.translate(420 + k * 540, 460); f(); ctx.restore(); text(ctx, n, 420 + k * 540, 720, 46, INK, INK, 0); }); tag(ctx, 960, 150, 'money OUT', REDC, '#fff', 54 * pop(lt, at(WS(39, 'those')))); });
shot(40, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); const it = [['skill', 'a skill', () => laptop(ctx, 0, 100, .9, t)], ['business', 'a business', () => apt(ctx, 0, 140, 260, 260, '#f2b75a')], ['investment', 'an investment', () => indexBasket(ctx, 0, 120, .7, 12, 1)]]; it.forEach(([w, n, f], k) => { if (lt < at(WS(40, w))) return; ctx.save(); ctx.translate(420 + k * 540, 460); f(); ctx.restore(); text(ctx, n, 420 + k * 540, 720, 46, INK, INK, 0); }); tag(ctx, 960, 150, 'money IN', GREEN, '#fff', 54 * pop(lt, at(WS(40, 'those')))); });
shot(41, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); const it = [['small', 'business', () => apt(ctx, 0, 140, 260, 260, '#f2b75a')], ['rental', 'rental property', () => apt(ctx, 0, 140, 240, 340, '#e8e3d7')], ['pieces', 'pieces of companies', () => indexBasket(ctx, 0, 120, .7, 12, 1)]]; it.forEach(([w, n, f], k) => { if (lt < at(WS(41, w))) return; ctx.save(); ctx.translate(420 + k * 540, 460); f(); ctx.restore(); text(ctx, n, 420 + k * 540, 720, 46, INK, INK, 0); }); if (lt > at(WS(41, 'simplest'))) { ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = GOLD; rrect(ctx, 1260 - 220, 220, 440, 560, 30); ctx.stroke(); ctx.restore(); } });
shot(42, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 420, 900, 420, { arms: point, face: happy }); indexBasket(ctx, 1260, 720, 1.4 * pop(lt, .2), 12, 1); tag(ctx, 1260, 180, 'a good index fund', GREEN, '#fff', 56 * pop(lt, at(WS(42, 'good')))); });
shot(43, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); indexBasket(ctx, 960, 760, 1.2, 12, 1); for (let k = 0; k < 24; k++) { const p = pop(lt, .2 + k * .05); if (p <= 0) continue; const a = Math.PI + k / 23 * Math.PI; ctx.save(); ctx.translate(960 + Math.cos(a) * 700, 600 + Math.sin(a) * 380); ctx.scale(p, p); rrect(ctx, -40, -60, 80, 120, 8); fillStroke(ctx, ['#e9725b', '#7a8fd6', '#5fbf9a', '#f2b75a', '#c97bd1'][k % 5], 5); ctx.restore(); } tag(ctx, 960, 120, 'hundreds of companies', '#fff', INK, 50 * pop(lt, at(WS(43, 'hundreds')))); });
shot(44, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); marketLine(ctx, 260, 1660, 760, 420, clamp(lt / 4)); [['sleeps', 'while he sleeps'], ['works', 'while he works'], ['holiday', 'on holiday']].forEach(([w, n], k) => tag(ctx, 460 + k * 500, 180, n, '#fff', INK, 46 * pop(lt, at(WS(44, w))))); });

// rule 5
shot(45, 'whip', (ctx, lt, t) => ruleCard(ctx, lt, t, 5, 'Grow your income'));
shot(46, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); bucket(ctx, 960, 820, 1.2, .3, 0); bigText(ctx, 'SAVING HAS A LIMIT', 960, 200, 100, INK, pop(lt, .2)); });
shot(47, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); arrow(ctx, 260, 860, 260, lerp(860, 120, ease(clamp(lt / 1.2))), 60, GREEN); bigText(ctx, 'INCOME: NO LIMIT', 960, 500, 110, GREEN_D, pop(lt, at(WS(47, 'no'))), 10); });
shot(48, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 760, 900, 400, { arms: { L: [1.2, .6], R: [1.2, .6] }, face: { eyes: 'normal', mouth: 'flat', look: [1, .2] } }); laptop(ctx, 1160, 760, 1, t); tag(ctx, 1500, 200, '1 hour every evening', '#fff', INK, 46 * pop(lt, at(WS(48, '1')))); });
shot(49, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); [['coding', 'coding'], ['design', 'design'], ['sales', 'sales'], ['video', 'video editing'], ['trade', 'a trade']].forEach(([w, n], k) => tag(ctx, 380 + (k % 3) * 580, 360 + Math.floor(k / 3) * 220, n, ['#7a8fd6', '#c97bd1', '#f2b75a', '#e9725b', '#5fbf9a'][k], '#fff', 62 * pop(lt, at(WS(49, w))))); });
shot(50, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 760, 900, 400, { arms: { L: [1.2, .6], R: [1.2, .6] }, face: { eyes: 'squint', mouth: 'flat', look: [1, .2] } }); laptop(ctx, 1160, 760, 1, t); bubble(ctx, 600, 300, 'Just one episode...?', 44, pop(lt, at(WS(50, 'most'))), 1); });
shot(51, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 420, 900, 420, { arms: cheer, face: happy }); tag(ctx, 420, 200, '3 years later', '#fff', INK, 44 * pop(lt, .1)); payStub(ctx, 1260, 420, 1.1, '$4,000+'); tag(ctx, 1260, 680, '+$1,000/month', GREEN, '#fff', 60 * pop(lt, at(WS(51, 'jumps')))); });
shot(52, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 960, 900, 440, { arms: point, face: happy }); bigText(ctx, 'BEST INVESTMENT: YOURSELF', 960, 200, 84, GREEN_D, pop(lt, at(WS(52, 'himself'))), 8); });
shot(53, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); payStub(ctx, 460, 380, .9, '$4,000+'); indexBasket(ctx, 1460, 700, 1.1, 12, 1); for (let k = 0; k < 5; k++) flyBill(ctx, 560, 400, 1460, 580, (lt - .6 - k * .3) / 1, k); tag(ctx, 1460, 220, 'back to rule #4', GREEN, '#fff', 48 * pop(lt, at(WS(53, 'rule')))); });

// rule 6
shot(54, 'whip', (ctx, lt, t) => ruleCard(ctx, lt, t, 6, 'Build a safety net'));
shot(55, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); [['car', 'car breaks down', () => drawCarSide(ctx, 0, 120, .45, { col: '#9aa3ad', crush: .4 })], ['job', 'job disappears', () => payStub(ctx, 0, 0, .55, '$0')], ['sick', 'someone gets sick', () => { rrect(ctx, -110, -90, 220, 180, 20); fillStroke(ctx, '#fff', 7); line(ctx, 0, -55, 0, 55, 30, REDC); line(ctx, -55, 0, 55, 0, 30, REDC); }]].forEach(([w, n, f], k) => { if (lt < at(WS(55, w))) return; ctx.save(); ctx.translate(380 + k * 580, 460); f(); ctx.restore(); text(ctx, n, 380 + k * 580, 720, 46, REDC, INK, 0); }); bigText(ctx, 'LIFE HAPPENS', 960, 150, 90, INK, pop(lt, .1)); });
shot(56, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, FRIEND, 960, 900, 420, { arms: handsHeadM, face: wow }); creditCard(ctx, 420, 420, 1 * pop(lt, at(WS(56, 'borrow'))), -.2); marketLine(ctx, 1240, 1720, 560, -200, clamp((lt - at(WS(56, 'sell'))) / 1)); tag(ctx, 1480, 260, 'sell at the worst time', REDC, '#fff', 40 * pop(lt, at(WS(56, 'sell')))); });
shot(57, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 480, 900, 420, { face: happy }); cashJar(ctx, 1260, 880, 1.2, clamp((lt - .3) / 1.5), '3 to 6 months of spending'); tag(ctx, 1260, 860, 'cash, not invested', '#fff', INK, 40 * pop(lt, at(WS(57, 'not')))); });
shot(58, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); cashJar(ctx, 960, 880, 1.2, 1); bigText(ctx, 'STOPS YOU FROM BECOMING POOR', 960, 120, 74, GREEN_D, pop(lt, at(WS(58, 'stops'))), 8); });

// rule 7
shot(59, 'whip', (ctx, lt, t) => ruleCard(ctx, lt, t, 7, 'Be patient. Very patient.'));
shot(60, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); const x = lerp(300, 700, clamp(lt / 8)); D(ctx, JAY, x, 900, 380, { legs: walk(t, 3, .3), face: { eyes: 'normal', mouth: 'flat' } }); snowball(ctx, x + 260, 820, 60, lt); bigText(ctx, 'PAINFULLY SLOW START', 960, 200, 90, INK, pop(lt, at(WS(60, 'painfully')))); });
shot(61, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); bigText(ctx, '$600 / month', 960, 300, 120, GREEN_D, pop(lt, .1), 10); bigText(ctx, '~7% a year', 960, 520, 100, INK, pop(lt, at(WS(61, '7')))); text(ctx, 'close to the long-term stock market average, after inflation', 960, 680, 40 * pop(lt, at(WS(61, 'close'))), '#5f5862', INK, 0); });
shot(62, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.02, 0); rChart(ctx); const a = lerp(25, 34.75, ease(clamp(lt / 3))); rLine(ctx, a); mile(ctx, 0, pop(lt, 3), '$100K: ~10 years'); });
shot(63, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, FRIEND, 960, 900, 420, { arms: shrug, face: sad }); bigText(ctx, '10 YEARS?!', 960, 200, 120, REDC, pop(lt, .1), 10); tag(ctx, 960, 380, 'most people quit here', '#fff', INK, 50 * pop(lt, at(WS(63, 'most')))); });
shot(64, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1.1, 1.15, 0); rChart(ctx); rLine(ctx, 34.75); mile(ctx, 0, 1); bigText(ctx, 'WATCH THIS', 960, 300, 100, GREEN_D, pop(lt, .3), 10); });
shot(65, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.02, 0); rChart(ctx); rLine(ctx, lerp(34.75, 40.5, ease(clamp(lt / 2)))); mile(ctx, 0, 1); mile(ctx, 1, pop(lt, 2), '2nd $100K: <6 years'); });
shot(66, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.02, 0); rChart(ctx); rLine(ctx, lerp(40.5, 44.6, ease(clamp(lt / 1.5)))); mile(ctx, 0, 1); mile(ctx, 1, 1); mile(ctx, 2, pop(lt, 1.5), '3rd: ~4 years'); });
shot(67, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.02, 0); rChart(ctx); rLine(ctx, lerp(44.6, 47.75, ease(clamp(lt / 1.2)))); for (let k = 0; k < 3; k++) mile(ctx, k, 1); mile(ctx, 3, pop(lt, 1.2), '4th: ~3 years'); });
shot(68, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.02, 0); rChart(ctx); rLine(ctx, lerp(47.75, 50.4, ease(clamp(lt / 2)))); for (let k = 0; k < 4; k++) mile(ctx, k, 1); mile(ctx, 4, pop(lt, 2), '~$500K at 50'); if (lt > at(WS(68, 'growing'))) tag(ctx, 900, 300, 'growth > what he puts in', GREEN, '#fff', 44 * pop(lt, at(WS(68, 'growing')))); });
shot(69, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); D(ctx, JAY, 960, 900, 440, { arms: cheer, face: happy }); bigText(ctx, 'SAME $600', 520, 300, 100, GREEN_D, pop(lt, .1), 10); bigText(ctx, '+ TIME', 1400, 300, 100, GOLD_D, pop(lt, at(WS(69, 'time'))), 10); });

// recap
shot(70, 'whip', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.02, 0); bigText(ctx, 'ALL 7 RULES', 960, 480, 140, GREEN_D, pop(lt, .1), 12); });
shot(71, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.01, 0); rulesList(ctx, lt, 7, [0, at(72), at(73), at(74), at(75), at(76), at(77)]); });
shot(78, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); crossOut(ctx, 560, 420, 140, 0); D(ctx, JAY, 960, 900, 440, { arms: shrug, face: happy }); tag(ctx, 500, 300, 'no secrets', '#fff', INK, 50 * pop(lt, .2)); tag(ctx, 1420, 300, 'no big salary', '#fff', INK, 50 * pop(lt, at(WS(78, 'none')))); });
shot(79, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t); [SAM, FRIEND, { cols: ['#c97bd1', '#c97bd1'], hat: 'none', belt: false }].forEach((o, k) => D(ctx, o, 520 + k * 440, 900, 340, { arms: shrug, face: { eyes: 'normal', mouth: 'flat', look: [k - 1, 0] } })); bigText(ctx, '"TOO SIMPLE TO WORK"', 960, 200, 90, INK, pop(lt, at(WS(79, 'they')))); });
shot(80, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.03, 0); bigText(ctx, 'NOT ONE LUCKY MOMENT', 960, 300, 90, REDC, pop(lt, .2)); bigText(ctx, 'BORING THINGS, FOR A LONG TIME', 960, 520, 80, GREEN_D, pop(lt, at(WS(80, 'doing'))), 8); });
shot(81, 'cut', (ctx, lt, t, at) => { bg(ctx, lt, t, 1, 1.02, 0); ctx.save(); ctx.translate(960, 30); ctx.scale(.86, .86); ctx.translate(-960, 0); rulesList(ctx, lt, 7, [0, 0, 0, 0, 0, 0, 0]); ctx.restore(); tag(ctx, 960, 860, 'Which one are you breaking? Tell me in the comments', GOLD, INK, 44 * pop(lt, at(WS(81, 'be')))); });
shot('end', 'cut', (ctx, lt, t) => endScreen(ctx, lt, t));
finalize();
