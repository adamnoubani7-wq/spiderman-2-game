// ---------- env11: Mary Celeste (sailing ship, cabin, hold, court) ----------
const SAILC = '#f1e9d2', HULL = '#2a2f3a', WOOD = '#8a5a2a', WOOD_D = '#5a3b26';
const capHat = (c, hx, hy, hr) => { rrect(c, hx - hr * .95, hy - hr * 1.2, hr * 1.9, hr * .48, .03); fillStroke(c, '#1d2433', .012); ellipse(c, hx + hr * .2, hy - hr * .72, hr * .8, hr * .13); fillStroke(c, '#111', .01); };
const BRIGGS = { cols: ['#1d2433', '#1d2433'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { capHat(c, hx, hy, hr); ctx9beard(c, hx, hy, hr, '#3a2a1a'); } };
const MOREHOUSE = { cols: ['#3a2f4a', '#3a2f4a'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { capHat(c, hx, hy, hr); ctx9beard(c, hx, hy, hr, '#8a6a4a'); } };
const SARAH = { cols: ['#7a3b5a', '#7a3b5a'], hat: 'none', belt: false, over: hairBob('#5a3b26') };
const SOPHIA = { cols: ['#e8a0b8', '#e8a0b8'], hat: 'none', belt: false, over: hairBob('#8a5a2a') };
const DEVEAU = { cols: ['#2e5a4a', '#2e5a4a'], hat: 'none', belt: true, over: (c, hx, hy, hr) => ctx9beard(c, hx, hy, hr, '#2a2a2a') };
const CREW = [{ cols: ['#eef0f4', '#eef0f4'], hat: 'sailor', belt: false }, { cols: ['#3b5b92', '#3b5b92'], hat: 'sailor', belt: false }, { cols: ['#5a6a7a', '#5a6a7a'], hat: 'bandana', hatCol: '#2f63c9', belt: true }, { cols: ['#7a5a3a', '#7a5a3a'], hat: 'bandana', hatCol: '#c0392b', belt: true }];
const moustache = col => (c, hx, hy, hr) => { c.save(); c.fillStyle = col; c.beginPath(); c.ellipse(hx - hr * .2, hy + hr * .3, hr * .24, hr * .08, .2, 0, TAU); c.ellipse(hx + hr * .2, hy + hr * .3, hr * .24, hr * .08, -.2, 0, TAU); c.fill(); c.restore(); };
const DOYLE = { cols: ['#4a4a3a', '#4a4a3a'], hat: 'none', belt: false, over: moustache('#5a3b26'), torsoOver: shirtTie('#7a1f1f', false) };
const SOLLY = { cols: ['#222', '#222'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { c.save(); c.fillStyle = '#e8e4da'; for (const k of [-1, 1]) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(hx + k * hr * 1.0, hy - hr * .3 + j * hr * .35, hr * .22, 0, TAU); c.fill(); c.lineWidth = .008; c.strokeStyle = INK; c.stroke(); } c.beginPath(); c.arc(hx, hy - hr * .3, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = hr * .3; c.strokeStyle = '#e8e4da'; c.stroke(); c.restore(); } };
const SCIENTIST = { cols: ['#f4f4f4', '#f4f4f4'], hat: 'none', belt: false, over: (c, hx, hy, hr) => { for (const k of [-1, 1]) { circle(c, hx + k * hr * .36, hy - hr * .02, hr * .3); c.lineWidth = .01; c.strokeStyle = INK; c.stroke(); } } };

// two-masted brigantine, facing right. o: {t, sails:[fore1,fore2,fore3,main,jib] 0..1, torn, name, boat, rope, tilt, dark}
function brig(ctx, x, y, s, o = {}) {
  const { t = 0, sails = [1, 1, 1, 1, 1], torn = 0, name = '', boat = 1, rope = 0, tilt = 0, a = 1 } = o; if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + Math.sin(t * 1.4) * 5 * s); ctx.rotate(tilt + Math.sin(t * 1.1) * .015); ctx.scale(s, s);
  // masts
  line(ctx, 160, -40, 160, -700, 14, WOOD_D); line(ctx, -170, -40, -170, -680, 14, WOOD_D);
  line(ctx, 160, -700, 160, -760, 8, WOOD_D);
  // rigging
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,30,20,.6)'; for (const [x1, y1, x2, y2] of [[160, -700, 470, -60], [160, -700, -170, -680], [-170, -680, -420, -50], [160, -700, 330, -50], [-170, -680, -300, -50]]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  // square sails on foremast
  const sq = [[-560, 120, 150, 115], [-420, 150, 125, 100], [-300, 120, 105, 85]];
  sq.forEach(([yy, h, wb, wt], k) => { const f = sails[k] ?? 1; if (f <= 0) { line(ctx, 160 - wb, yy + h, 160 + wb, yy + h, 8, WOOD_D); return; } const hh = h * f, bil = Math.sin(t * 2 + k) * 6;
    ctx.beginPath(); ctx.moveTo(160 - wt, yy + h - hh); ctx.lineTo(160 + wt, yy + h - hh); ctx.quadraticCurveTo(160 + wb + 14 + bil, yy + h - hh / 2, 160 + wb, yy + h); ctx.lineTo(160 - wb, yy + h); ctx.quadraticCurveTo(160 - wb + 14 + bil, yy + h - hh / 2, 160 - wt, yy + h - hh); ctx.closePath(); fillStroke(ctx, SAILC, 6);
    if (torn && k === 1) { path(ctx, [[160 + 20, yy + h], [160 + 50, yy + h - 50], [160 + 70, yy + h - 20], [160 + 100, yy + h]]); ctx.fillStyle = '#1b2333'; ctx.fill(); }
    line(ctx, 160 - wb - 10, yy + h, 160 + wb + 10, yy + h, 6, WOOD_D); });
  // main gaff sail
  const fm = sails[3] ?? 1; if (fm > 0) { ctx.beginPath(); ctx.moveTo(-180, -620); ctx.lineTo(-180, -90); ctx.lineTo(-180 - 330 * fm, -100); ctx.lineTo(-180 - 300 * fm, -560); ctx.closePath(); fillStroke(ctx, SAILC, 6); if (torn) { path(ctx, [[-380, -330], [-340, -380], [-300, -310], [-330, -260]]); ctx.fillStyle = '#1b2333'; ctx.fill(); } }
  line(ctx, -180, -90, -520, -100, 8, WOOD_D);
  // jibs
  const fj = sails[4] ?? 1; if (fj > 0) { path(ctx, [[175, -660], [175 + 260 * fj, -80], [175, -90]]); fillStroke(ctx, SAILC, 6); path(ctx, [[175, -520], [175 + 360 * fj, -70], [300, -70]]); fillStroke(ctx, SAILC, 5); }
  // hull
  ctx.beginPath(); ctx.moveTo(-470, -70); ctx.lineTo(460, -70); ctx.quadraticCurveTo(450, 30, 360, 70); ctx.lineTo(-380, 70); ctx.quadraticCurveTo(-460, 30, -470, -70); ctx.closePath(); fillStroke(ctx, HULL, 8);
  ctx.fillStyle = '#e8e2d2'; ctx.fillRect(-455, -54, 900, 14); line(ctx, 460, -70, 640, -110, 12, WOOD_D); // bowsprit
  rrect(ctx, -470, -100, 930, 34, 6); fillStroke(ctx, WOOD, 6); // rail
  rrect(ctx, -320, -150, 140, 56, 8); fillStroke(ctx, '#c9b48a', 5); // deckhouse
  if (boat) { ctx.save(); ctx.translate(-30, -110); path(ctx, [[-90, -20], [90, -20], [60, 18], [-60, 18]]); fillStroke(ctx, '#d9d4c7', 5); ctx.restore(); }
  if (rope) { ctx.beginPath(); ctx.moveTo(-470, -80); ctx.quadraticCurveTo(-600, 20, -700 - Math.sin(t * 2) * 20, 100); ctx.lineWidth = 5; ctx.strokeStyle = '#c9a36a'; ctx.stroke(); }
  if (name) text(ctx, name, 120, 20, 40, '#f4f1e8', INK, 0, 'Lora', 700);
  ctx.restore();
}
function lifeboat(ctx, x, y, s, people = 0, t = 0) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6 * s); ctx.rotate(Math.sin(t * 1.5) * .04); ctx.scale(s, s);
  for (let k = 0; k < people; k++) { circle(ctx, -90 + k * (180 / Math.max(1, people - 1)), -40, 18); fillStroke(ctx, '#f4f1e8', 4); }
  path(ctx, [[-150, -20], [150, -20], [110, 30], [-110, 30]]); fillStroke(ctx, '#d9d4c7', 6); ctx.restore(); }
function telescope(ctx, x, y, s, ang = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); rrect(ctx, 0, -14, 160, 28, 6); fillStroke(ctx, '#c9a24a', 5); rrect(ctx, 150, -18, 30, 36, 6); fillStroke(ctx, '#8a6a2a', 5); ctx.restore(); }
function scope(ctx, inner) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05070d'; ctx.fillRect(0, 0, W, H); ctx.beginPath(); ctx.arc(960, 540, 440, 0, TAU); ctx.clip(); inner(); ctx.restore(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.arc(960, 540, 440, 0, TAU); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }

// interiors
function cabin(ctx, c, o = {}) { roomBG(ctx, c, o.dark || 0); ctx.save(); ctx.globalAlpha = .25; for (let x = -400; x < 2400; x += 90) line(ctx, x, 120, x, 900, 3, '#5a3b26'); ctx.restore();
  // porthole
  circle(ctx, 1600, 330, 90); fillStroke(ctx, '#6fa8d0', 12); ctx.save(); ctx.beginPath(); ctx.arc(1600, 330, 84, 0, TAU); ctx.clip(); ctx.fillStyle = '#2a7fb8'; ctx.fillRect(1500, 330 + Math.sin((o.t || 0) * 1.4) * 20, 200, 200); ctx.restore(); }
function melodeon(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -160, -230, 320, 230, 10); fillStroke(ctx, WOOD, 6); rrect(ctx, -140, -170, 280, 40, 4); fillStroke(ctx, '#f4f1e8', 4); for (let k = 0; k < 11; k++) line(ctx, -130 + k * 26, -170, -130 + k * 26, -130, 3); for (let k = 0; k < 7; k++) { rrect(ctx, -120 + k * 36, -170, 16, 24, 2); ctx.fillStyle = '#111'; ctx.fill(); } ctx.restore(); }
function sewingMachine(ctx, x, base, s) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -120, -30, 240, 30, 6); fillStroke(ctx, WOOD, 5); path(ctx, [[-90, -30], [-90, -150], [80, -150], [80, -110], [-50, -110], [-50, -30]]); fillStroke(ctx, '#222', 5); line(ctx, 70, -110, 70, -50, 6, '#999'); circle(ctx, -90, -110, 30); fillStroke(ctx, '#c9a24a', 4); ctx.restore(); }
function toyDoll(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(ctx, 0, -60, 26); fillStroke(ctx, '#f4e1c8', 4); path(ctx, [[-30, -34], [30, -34], [40, 30], [-40, 30]]); fillStroke(ctx, '#e8a0b8', 4); ctx.restore(); }
function hold(ctx, c, t, o = {}) { const { water = 0, empty = 0, fumes = 0, n = 30 } = o; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2a1e14'; ctx.fillRect(0, 0, W, H); cam(ctx, c);
  for (let k = 0; k < 8; k++) line(ctx, -200 + k * 330, -100, -200 + k * 330, 1300, 26, '#4a3422'); for (let k = 0; k < 3; k++) line(ctx, -400, 120 + k * 260, 2400, 120 + k * 260, 18, '#4a3422');
  for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) { const idx = r * 10 + k; const x = 140 + k * 180 + (r % 2) * 90, y = 1000 - r * 170; drawBarrel(ctx, x, y, .95, 0); if (empty && [3, 8, 14, 17, 22, 26, 5, 11, 28].includes(idx)) { ctx.save(); ctx.globalAlpha = Math.min(1, empty); text(ctx, 'EMPTY', x, y - 70, 26, '#fff', INK, 5); ctx.restore(); } }
  if (fumes > 0) { ctx.save(); ctx.globalAlpha = fumes * .5; for (let k = 0; k < 10; k++) { const p = (t * .15 + k / 10) % 1; circle(ctx, 200 + k * 170 + Math.sin(t + k) * 40, 700 - p * 600, 60 + p * 80); ctx.fillStyle = '#c9d27a'; ctx.fill(); } ctx.restore(); }
  if (water > 0) { const wy = 1080 - water * 300; ctx.save(); ctx.globalAlpha = .7; ctx.fillStyle = '#2a6f9a'; ctx.beginPath(); ctx.moveTo(-400, wy); for (let x = -400; x <= 2400; x += 40) ctx.lineTo(x, wy + Math.sin(x * .01 + t * 2) * 10); ctx.lineTo(2400, 1400); ctx.lineTo(-400, 1400); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function pump(ctx, x, base, s, apart = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); rrect(ctx, -30, -300, 60, 300, 8); fillStroke(ctx, '#6a6f7a', 6); if (!apart) { line(ctx, 0, -300, 120, -360, 12, WOOD_D); } else { ctx.save(); ctx.translate(160, -40); ctx.rotate(1.3); rrect(ctx, -10, -140, 20, 140, 6); fillStroke(ctx, WOOD_D, 5); ctx.restore(); for (let k = 0; k < 3; k++) { circle(ctx, 80 + k * 50, -14, 14); fillStroke(ctx, '#888', 4); } } ctx.restore(); }
function logbook(ctx, x, y, w, rot, lines, p = 1) { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(p, p); const h = w * .7; rrect(ctx, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 10); fillStroke(ctx, '#5a2a1a', 6); rrect(ctx, -w / 2, -h / 2, w / 2 - 6, h, 4); fillStroke(ctx, '#f4ecd6', 4); rrect(ctx, 6, -h / 2, w / 2 - 6, h, 4); fillStroke(ctx, '#f4ecd6', 4);
  for (let k = 0; k < 8; k++) { line(ctx, -w / 2 + 20, -h / 2 + 50 + k * h / 9, -20, -h / 2 + 50 + k * h / 9, 2, 'rgba(0,0,0,.2)'); line(ctx, 26, -h / 2 + 50 + k * h / 9, w / 2 - 20, -h / 2 + 50 + k * h / 9, 2, 'rgba(0,0,0,.2)'); }
  lines.forEach((l, k) => text(ctx, l, -w / 4, -h / 2 + 70 + k * w * .09, w * .058, '#2a2440', INK, 0, 'Lora', 400)); ctx.restore(); }
function courtroom(ctx, c) { roomBG(ctx, c, 0); ctx.fillStyle = '#6a4a30'; ctx.fillRect(-400, 0, 2800, 120); rrect(ctx, 700, 420, 520, 300, 10); fillStroke(ctx, WOOD, 7); rrect(ctx, 680, 400, 560, 40, 8); fillStroke(ctx, WOOD_D, 6); text(ctx, 'GIBRALTAR', 960, 560, 40, '#f4f1e8', INK, 0, 'Lora', 700); circle(ctx, 960, 230, 70); fillStroke(ctx, '#c9a24a', 7); }
function sword(ctx, x, y, s, rot = 0, stain = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); path(ctx, [[-300, -10], [180, -10], [220, 0], [180, 10], [-300, 10]]); fillStroke(ctx, '#d9dee6', 5); rrect(ctx, -330, -40, 20, 80, 4); fillStroke(ctx, '#c9a24a', 5); rrect(ctx, -420, -12, 90, 24, 6); fillStroke(ctx, WOOD_D, 5); if (stain) { ctx.fillStyle = 'rgba(122,74,42,.8)'; for (const [sx, r] of [[-120, 9], [-60, 6], [40, 8]]) { circle(ctx, sx, 0, r); ctx.fill(); } } ctx.restore(); }
function writerDesk(ctx, c, t) { roomBG(ctx, c, 0); rrect(ctx, 900, 640, 900, 40, 8); fillStroke(ctx, WOOD, 6); line(ctx, 960, 680, 960, 900, 14, WOOD_D); line(ctx, 1740, 680, 1740, 900, 14, WOOD_D); rrect(ctx, 1180, 560, 300, 80, 6); fillStroke(ctx, '#f4ecd6', 5); oilLamp(ctx, 1600, 640, .6, 1, t); }
function teacup(ctx, x, y, s, steam = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(ctx, 0, 10, 90, 16); fillStroke(ctx, '#f4f1e8', 5); path(ctx, [[-60, -60], [60, -60], [45, 5], [-45, 5]]); fillStroke(ctx, '#f4f1e8', 6); ctx.beginPath(); ctx.arc(70, -30, 22, -1.2, 1.2); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); if (steam) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-25 + k * 25, -70); ctx.quadraticCurveTo(-45 + k * 25 + Math.sin(t * 3 + k) * 15, -110, -25 + k * 25, -150); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); } ctx.restore(); }
function reef(ctx, y, t) { ctx.fillStyle = '#7a6a5a'; for (let k = 0; k < 8; k++) { path(ctx, [[k * 260 - 40, y + 60], [k * 260 + 60, y - 30 - (k % 3) * 20], [k * 260 + 180, y + 60]]); fillStroke(ctx, '#7a6a5a', 5); } }
function atlanticMap(ctx, x, y, w, h, o = {}) { const { route = 0, drift = 0, labels = 1, ship = null, dg = 0 } = o; card(ctx, x, y, w, h, '#f1e8cf'); const X = u => x + u * w, Y = v => y + v * h;
  ctx.save(); rrect(ctx, x, y, w, h, 28); ctx.clip(); ctx.fillStyle = '#a9cfe0'; ctx.fillRect(x, y, w, h);
  // North America (left)
  ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(.2), Y(0)); ctx.bezierCurveTo(X(.22), Y(.15), X(.16), Y(.25), X(.14), Y(.35)); ctx.bezierCurveTo(X(.12), Y(.45), X(.08), Y(.55), X(.06), Y(.75)); ctx.lineTo(X(0), Y(.8)); ctx.closePath(); fillStroke(ctx, '#cfe0a8', 6);
  // Europe + Africa (right)
  ctx.beginPath(); ctx.moveTo(X(1), Y(0)); ctx.lineTo(X(.86), Y(0)); ctx.bezierCurveTo(X(.84), Y(.15), X(.88), Y(.25), X(.84), Y(.35)); ctx.bezierCurveTo(X(.82), Y(.42), X(.86), Y(.48), X(.84), Y(.55)); ctx.bezierCurveTo(X(.8), Y(.7), X(.86), Y(.85), X(.9), Y(1)); ctx.lineTo(X(1), Y(1)); ctx.closePath(); fillStroke(ctx, '#cfe0a8', 6);
  // Mediterranean hint
  ctx.fillStyle = '#a9cfe0'; ctx.beginPath(); ctx.ellipse(X(.95), Y(.42), w * .06, h * .03, 0, 0, TAU); ctx.fill();
  // Azores
  for (const [u, v] of [[.6, .4], [.62, .42], [.65, .41], [.66, .45]]) { circle(ctx, X(u), Y(v), 7); fillStroke(ctx, '#cfe0a8', 3); }
  const R = [[.15, .33], [.4, .38], [.66, .45], [.94, .42]];
  if (route > 0) { ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 7; ctx.strokeStyle = '#1d3257'; ctx.beginPath(); const n = R.length - 1, f = route * n; ctx.moveTo(X(R[0][0]), Y(R[0][1])); for (let i = 1; i <= n; i++) { if (f >= i) ctx.lineTo(X(R[i][0]), Y(R[i][1])); else { const q = f - (i - 1); if (q > 0) ctx.lineTo(X(lerp(R[i - 1][0], R[i][0], q)), Y(lerp(R[i - 1][1], R[i][1], q))); break; } } ctx.stroke(); ctx.restore(); }
  if (drift > 0) { ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = REDC; ctx.beginPath(); ctx.moveTo(X(.66), Y(.45)); ctx.lineTo(X(lerp(.66, .78, drift)), Y(lerp(.45, .4, drift))); ctx.stroke(); ctx.restore(); }
  if (ship) { const [u, v, col] = ship; circle(ctx, X(u), Y(v), 16); fillStroke(ctx, col || '#fff', 5); }
  if (dg) { circle(ctx, X(.78), Y(.4), 16); fillStroke(ctx, GOLD, 5); }
  if (labels) { tag(ctx, X(.1), Y(.2), 'New York', '#fff', INK, 28); tag(ctx, X(.93), Y(.33), 'Genoa', '#fff', INK, 28); tag(ctx, X(.63), Y(.52), 'Azores', '#fff', INK, 26); tag(ctx, X(.9), Y(.5), 'Portugal', '#cfe0a8', INK, 24); tag(ctx, X(.4), Y(.6), 'ATLANTIC OCEAN', 'rgba(255,255,255,0)', '#2a5a7a', 34); }
  ctx.restore(); rrect(ctx, x, y, w, h, 28); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); return { X, Y }; }
function squid(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-60 + k * 24, 80); ctx.bezierCurveTo(-80 + k * 30 + Math.sin(t * 2 + k) * 40, 200, -40 + k * 20, 260, -90 + k * 36 + Math.sin(t * 3 + k) * 50, 360); ctx.lineWidth = 22; ctx.strokeStyle = '#b0506a'; ctx.lineCap = 'round'; ctx.stroke(); } ellipse(ctx, 0, 0, 90, 140); fillStroke(ctx, '#c0607a', 7); for (const k of [-1, 1]) { circle(ctx, k * 36, 40, 20); fillStroke(ctx, '#fff', 4); circle(ctx, k * 36, 44, 9); ctx.fillStyle = INK; ctx.fill(); } ctx.restore(); }
function pirateFlag(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line(ctx, 0, 0, 0, -300, 8, WOOD_D); path(ctx, [[0, -300], [180, -290 + Math.sin(t * 5) * 8], [170, -180], [0, -190]]); fillStroke(ctx, '#111', 5); circle(ctx, 85, -255, 26); ctx.fillStyle = '#fff'; ctx.fill(); line(ctx, 50, -210, 120, -230, 8, '#fff'); line(ctx, 50, -230, 120, -210, 8, '#fff'); ctx.restore(); }
function waterspout(ctx, x, base, h, t) { ctx.save(); ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(x - 140, base - h); ctx.bezierCurveTo(x - 20 + Math.sin(t * 3) * 30, base - h * .5, x - 30, base - 60, x - 40, base); ctx.lineTo(x + 40, base); ctx.bezierCurveTo(x + 30, base - 60, x + 40 + Math.sin(t * 3) * 30, base - h * .5, x + 140, base - h); ctx.closePath(); ctx.fillStyle = '#9aa8b8'; ctx.fill(); ctx.restore(); }
function labFlame(ctx, x, y, w, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 9; k++) { const fx = x - w / 2 + k * w / 8, h = 90 + Math.sin(t * 12 + k * 1.7) * 30 + (k % 3) * 30; path(ctx, [[fx - 34, y], [fx, y - h], [fx + 34, y]]); ctx.fillStyle = k % 2 ? 'rgba(90,150,255,.8)' : 'rgba(150,200,255,.75)'; ctx.fill(); } ctx.restore(); }
function boxModel(ctx, x, y, w, h) { rrect(ctx, x, y, w, h, 8); ctx.lineWidth = 8; ctx.strokeStyle = WOOD_D; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill(); for (let k = 0; k < 4; k++) { rrect(ctx, x + 40 + k * (w - 80) / 4, y + h - 70, 50, 60, 6); fillStroke(ctx, '#f4f1e8', 4); } }
