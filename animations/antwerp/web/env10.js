// ---------- env10: Flight 19 (planes, sky, sea, radio, maps) ----------
const NAVY = '#2d4a7a', NAVY_D = '#1d3257', WHITEP = '#e9edf2';
// people
const aviator = col => (ctx, hx, hy, hr) => { ctx.beginPath(); ctx.arc(hx, hy - hr * .05, hr * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); fillStroke(ctx, col, .012);
  for (const k of [-1, 1]) { circle(ctx, hx + k * hr * .42, hy - hr * .78, hr * .2); fillStroke(ctx, '#9fd0ff', .01); } line(ctx, hx - hr * .22, hy - hr * .78, hx + hr * .22, hy - hr * .78, .012); };
const jacket = col => ctx => { ctx.fillStyle = col; };
const TAYLOR = { cols: ['#7a5233', '#7a5233'], hat: 'none', belt: false, over: pilotCap };
const COX = { cols: ['#eef0f4', '#eef0f4'], hat: 'none', belt: false, over: pilotCap, torsoOver: shirtTie('#1d2c4f', false) };
const STUD = ['#6b7a4a', '#7a6a4a', '#5f6f55', '#6a6050', '#707a58'].map((c, k) => ({ cols: [c, c], hat: 'none', belt: true, over: aviator(['#5a3b26', '#6b4a2e', '#4a3322', '#7a5233', '#5f4128'][k]) }));
const RADIO = { cols: ['#eef0f4', '#eef0f4'], hat: 'sailor', belt: false };
const MOTHER = { cols: ['#6a4a6e', '#6a4a6e'], hat: 'none', belt: false, over: hairBob('#c9c9c9') };
const GADDIS = { cols: ['#56627a', '#56627a'], hat: 'none', belt: false, over: fedora('#3b3f4a'), torsoOver: shirtTie('#7a1f1f', false) };
const thinGlasses = (c, hx, hy, hr) => { for (const k of [-1, 1]) { circle(c, hx + k * hr * .36, hy - hr * .02, hr * .3); c.lineWidth = .01; c.strokeStyle = INK; c.stroke(); } line(c, hx - hr * .06, hy - hr * .05, hx + hr * .06, hy - hr * .05, .01); };
const KUSCHE = { cols: ['#8a6a4a', '#8a6a4a'], hat: 'none', belt: false, over: thinGlasses };
const DIVER = { cols: ['#222', '#222'], hat: 'none', belt: true, over: (c, hx, hy, hr) => { rrect(c, hx - hr * .7, hy - hr * .45, hr * 1.4, hr * .6, .05); fillStroke(c, 'rgba(160,210,255,.6)', .012); } };
const SAILORS = [{ cols: ['#eef0f4', '#eef0f4'], hat: 'sailor', belt: false }, { cols: ['#1d2c4f', '#1d2c4f'], hat: 'sailor', belt: false }];

// sky + sea. modes: day, dusk, storm, night
function skySea(ctx, c, mode = 'day', t = 0, horizon = 700, o = {}) {
  const sky = { day: ['#5fa8dc', '#cfe7f5'], dusk: ['#3b3f6b', '#e59a62'], storm: ['#151c2a', '#465266'], night: ['#060a14', '#1a2540'] }[mode];
  gridBG(ctx, c, sky[0], sky[1], 'rgba(255,255,255,.03)');
  if (mode === 'night') stars(ctx, 70, 7, .55);
  if (mode === 'day' && o.sun !== false) { circle(ctx, 1600, 200, 70); ctx.fillStyle = '#fff3b0'; ctx.fill(); }
  if (mode === 'dusk') { circle(ctx, 1500, horizon - 10, 120); ctx.fillStyle = 'rgba(255,190,110,.9)'; ctx.fill(); }
  if (mode === 'day') { drawCloud(ctx, 300 + (t * 8) % 300, 220, 110, 1); drawCloud(ctx, 1150 + (t * 6) % 200, 140, 90, 3); }
  if (mode === 'storm' || mode === 'night' && o.clouds) stormClouds(ctx, t, mode === 'night' ? .7 : 1);
  const sea = { day: ['#2a7fb8', '#1a5c8c'], dusk: ['#3a5a86', '#24395c'], storm: ['#1b2d44', '#0e1a2b'], night: ['#0e1a2e', '#070e1a'] }[mode];
  const g = ctx.createLinearGradient(0, horizon, 0, horizon + 500); g.addColorStop(0, sea[0]); g.addColorStop(1, sea[1]); ctx.fillStyle = g; ctx.fillRect(-500, horizon, 3000, 1400);
  const amp = mode === 'storm' ? 24 : 8; for (let k = 0; k < 7; k++) { ctx.beginPath(); for (let x = -500; x <= 2500; x += 30) ctx.lineTo(x, horizon + 20 + k * 60 + Math.sin(x * .008 + t * (1.2 + k * .2) + k) * amp * (1 + k * .15)); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.stroke(); }
  if (mode === 'storm') for (let k = 0; k < 14; k++) { const x = (k * 173 + t * 60) % 2200 - 100, y = horizon + 40 + (k * 97) % 400; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.quadraticCurveTo(x, y - 26, x + 30, y); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(230,240,255,.45)'; ctx.stroke(); }
  line(ctx, -500, horizon, 2500, horizon, 5);
}
function stormClouds(ctx, t, a = 1) { ctx.save(); ctx.globalAlpha = a; const r = rng(9);
  for (let k = 0; k < 16; k++) { const x = ((r() * 2400 + t * (20 + r() * 25)) % 2600) - 300, y = 60 + r() * 300, s = 120 + r() * 120;
    ctx.fillStyle = k % 2 ? '#2b3549' : '#353f55'; ctx.beginPath(); ctx.ellipse(x, y, s * 1.6, s * .55, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - s * .5, y - s * .3, s * .7, s * .45, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + s * .5, y - s * .25, s * .8, s * .5, 0, 0, TAU); ctx.fill(); }
  ctx.restore(); }
function lightningBolt(ctx, x, y, h, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; path(ctx, [[x, y], [x - 40, y + h * .4], [x + 10, y + h * .42], [x - 30, y + h]], false); ctx.lineWidth = 10; ctx.strokeStyle = '#eef4ff'; ctx.stroke(); ctx.restore(); }

// TBM Avenger, side view, facing right. o: {ang, t, num, prop, lights}
function avenger(ctx, x, y, s, o = {}) {
  const { ang = 0, t = 0, num = '', col = NAVY, flip = 1, a = 1 } = o; if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s * flip, s); ctx.rotate(ang);
  // tail
  path(ctx, [[-300, -20], [-360, -130], [-320, -135], [-250, -40]]); fillStroke(ctx, col, 7);
  path(ctx, [[-330, 0], [-380, 20], [-250, 26]]); fillStroke(ctx, NAVY_D, 6);
  // fuselage (fat, deep belly)
  ctx.beginPath(); ctx.moveTo(220, -40); ctx.bezierCurveTo(180, -80, 40, -95, -60, -80); ctx.lineTo(-330, -20); ctx.lineTo(-330, 10); ctx.bezierCurveTo(-200, 40, -40, 70, 120, 60); ctx.bezierCurveTo(200, 50, 240, 20, 220, -40); ctx.closePath(); fillStroke(ctx, col, 8);
  ctx.beginPath(); ctx.moveTo(-320, 8); ctx.bezierCurveTo(-200, 38, -40, 66, 120, 58); ctx.bezierCurveTo(180, 52, 215, 30, 222, 0); ctx.lineTo(-320, 0); ctx.closePath(); ctx.fillStyle = WHITEP; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  // long greenhouse canopy + turret
  rrect(ctx, -90, -122, 230, 52, 18); fillStroke(ctx, 'rgba(170,215,255,.85)', 6); for (let k = 1; k < 5; k++) line(ctx, -90 + k * 46, -120, -90 + k * 46, -72, 4);
  circle(ctx, -150, -66, 30); fillStroke(ctx, 'rgba(170,215,255,.85)', 6);
  // wing (mid)
  path(ctx, [[130, -10], [-60, -10], [-110, 18], [110, 22]]); fillStroke(ctx, NAVY_D, 7);
  // star insignia
  circle(ctx, -200, -10, 26); fillStroke(ctx, '#fff', 5); star5(ctx, -200, -10, 20, 0, NAVY_D);
  if (num) text(ctx, num, -10, 30, 34, INK, INK, 0);
  // engine + prop
  rrect(ctx, 200, -62, 50, 100, 18); fillStroke(ctx, '#3a3f4a', 7);
  const pa = t * 40; ctx.save(); ctx.translate(262, -12); ctx.fillStyle = 'rgba(200,210,220,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 115, 0, 0, TAU); ctx.fill(); line(ctx, 0, -Math.cos(pa) * 110, 0, Math.cos(pa) * 110, 10, '#2a2a30'); circle(ctx, 0, 0, 16); fillStroke(ctx, '#d9d4c7', 5); ctx.restore();
  // wheels up: none
  ctx.restore();
}
// top-down tiny plane for maps
function avTop(ctx, x, y, r, ang = 0, col = '#fff') { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); path(ctx, [[r, 0], [r * .3, -r * .12], [r * .15, -r], [-r * .15, -r], [-r * .05, -r * .14], [-r * .7, -r * .1], [-r * .9, -r * .45], [-r, -r * .45], [-r * .95, 0], [-r, r * .45], [-r * .9, r * .45], [-r * .7, r * .1], [-r * .05, r * .14], [-r * .15, r], [r * .15, r], [r * .3, r * .12]]); fillStroke(ctx, col, r * .12); ctx.restore(); }
// PBM Mariner flying boat, facing right
function mariner(ctx, x, y, s, o = {}) {
  const { t = 0, ang = 0, a = 1 } = o; if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(ang);
  // hull
  ctx.beginPath(); ctx.moveTo(330, -20); ctx.bezierCurveTo(300, -90, 150, -100, 0, -90); ctx.lineTo(-380, -60); ctx.lineTo(-420, -20); ctx.lineTo(-300, 10); ctx.lineTo(0, 60); ctx.bezierCurveTo(200, 70, 330, 40, 330, -20); ctx.closePath(); fillStroke(ctx, '#3d5a80', 8);
  ctx.beginPath(); ctx.moveTo(-300, 10); ctx.lineTo(0, 60); ctx.bezierCurveTo(200, 70, 320, 40, 328, 0); ctx.lineTo(0, 10); ctx.closePath(); ctx.fillStyle = WHITEP; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (let k = 0; k < 6; k++) { circle(ctx, 160 - k * 60, -50, 12); fillStroke(ctx, 'rgba(170,215,255,.9)', 4); }
  // twin tail
  path(ctx, [[-360, -60], [-420, -160], [-380, -165], [-300, -70]]); fillStroke(ctx, '#3d5a80', 7); rrect(ctx, -470, -175, 140, 20, 6); fillStroke(ctx, '#2c4466', 6);
  // gull wing + engines
  path(ctx, [[80, -95], [-40, -95], [-60, -150], [60, -150]]); fillStroke(ctx, '#2c4466', 6);
  rrect(ctx, -120, -175, 300, 34, 14); fillStroke(ctx, '#2c4466', 7);
  for (const ex of [130]) { rrect(ctx, ex, -195, 90, 70, 22); fillStroke(ctx, '#3a3f4a', 7); ctx.save(); ctx.translate(ex + 100, -160); ctx.fillStyle = 'rgba(200,210,220,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 90, 0, 0, TAU); ctx.fill(); line(ctx, 0, -Math.cos(t * 40) * 85, 0, Math.cos(t * 40) * 85, 9, '#2a2a30'); ctx.restore(); }
  circle(ctx, -200, -30, 24); fillStroke(ctx, '#fff', 5); star5(ctx, -200, -30, 18, 0, NAVY_D);
  ctx.restore();
}
function fireball(ctx, x, y, r, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(x, y, 10, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,220,120,.9)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5);
  burst(ctx, x, y, r, 12, '#ff8a2a', 3 + Math.floor(t * 8) % 3, .5); burst(ctx, x, y, r * .6, 10, '#ffd23a', 5, .55); ctx.restore(); }
function fireOnWater(ctx, x, y, w, t) { for (let k = 0; k < 7; k++) { const fx = x - w / 2 + k * w / 6, h = 40 + Math.sin(t * 9 + k * 2) * 18 + (k % 3) * 20; path(ctx, [[fx - 22, y], [fx, y - h], [fx + 22, y]]); fillStroke(ctx, k % 2 ? '#ff8a2a' : '#ffd23a', 4); } }
function oilSlick(ctx, x, y, w, a = 1) { ctx.save(); ctx.globalAlpha = a * .8; ellipse(ctx, x, y, w, w * .16); const g = ctx.createLinearGradient(x - w, y, x + w, y); g.addColorStop(0, '#2a2240'); g.addColorStop(.35, '#4a3a6a'); g.addColorStop(.6, '#2a4a4a'); g.addColorStop(1, '#2a2240'); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }

// airfield in the sun, palm trees, hangar
function palm(ctx, x, base, h, t = 0) { const sw = Math.sin(t * 1.3 + x) * 6; ctx.beginPath(); ctx.moveTo(x - 10, base); ctx.quadraticCurveTo(x + 20, base - h * .5, x + sw, base - h); ctx.lineWidth = 18; ctx.strokeStyle = '#7a5a3a'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .55; ctx.save(); ctx.translate(x + sw, base - h); ctx.rotate(a); ellipse(ctx, 70, 0, 80, 18, 0); fillStroke(ctx, '#3e8a4a', 5); ctx.restore(); } }
function airfield(ctx, c, t, o = {}) { skySea(ctx, c, o.mode || 'day', t, 640, { sun: true });
  ctx.fillStyle = '#c9b98a'; ctx.fillRect(-400, 640, 2800, 140); ctx.fillStyle = '#8a8f96'; ctx.fillRect(-400, 760, 2800, 600); line(ctx, -400, 760, 2400, 760, 6);
  for (let x = -300; x < 2400; x += 260) { ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x, 900, 140, 12); }
  if (o.hangar !== false) { rrect(ctx, 1380, 460, 460, 300, 8); fillStroke(ctx, '#d9d4c7', 7); ctx.beginPath(); ctx.moveTo(1360, 470); ctx.quadraticCurveTo(1610, 330, 1860, 470); ctx.closePath(); fillStroke(ctx, '#9aa3ad', 7); rrect(ctx, 1460, 560, 300, 200, 4); fillStroke(ctx, '#3a404c', 6); text(ctx, 'NAS FORT LAUDERDALE', 1610, 505, 26, INK, INK, 0); }
  palm(ctx, 160, 760, 300, t); palm(ctx, 1250, 760, 260, t + 1); palm(ctx, 1900, 760, 320, t + 2); }

// radio room
function radioRoom(ctx, c, t, o = {}) { const { dark = 0 } = o; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#3c4a44'; ctx.fillRect(0, 0, W, H); cam(ctx, c);
  ctx.fillStyle = '#4a5a52'; ctx.fillRect(-400, 0, 2800, 900); for (let x = -400; x < 2400; x += 160) line(ctx, x, 0, x, 900, 3, 'rgba(0,0,0,.1)');
  ctx.fillStyle = '#5a4030'; ctx.fillRect(-400, 900, 2800, 400); line(ctx, -400, 900, 2400, 900, 6);
  // radio set
  rrect(ctx, 1000, 330, 700, 420, 14); fillStroke(ctx, '#2a2f2a', 8); rrect(ctx, 1040, 370, 620, 160, 8); fillStroke(ctx, '#1a1f1a', 6);
  for (let k = 0; k < 4; k++) { circle(ctx, 1110 + k * 160, 620, 46); fillStroke(ctx, '#111', 6); line(ctx, 1110 + k * 160, 620, 1110 + k * 160 + Math.cos(k * 1.7) * 34, 620 + Math.sin(k * 1.7) * 34, 5, '#ddd'); }
  // signal trace
  ctx.beginPath(); for (let x = 0; x <= 600; x += 6) { const n = (Math.sin(x * .3 + t * 30) + Math.sin(x * .11 - t * 17)) * (o.static ? 40 : 14); ctx.lineTo(1050 + x, 450 + n * Math.random()); } ctx.lineWidth = 4; ctx.strokeStyle = '#7dff9a'; ctx.stroke();
  rrect(ctx, 900, 750, 900, 40, 8); fillStroke(ctx, '#7a5a3a', 6); line(ctx, 960, 790, 960, 900, 12, '#5a3b26'); line(ctx, 1740, 790, 1740, 900, 12, '#5a3b26');
  if (o.log !== false) { rrect(ctx, 120, 160, 560, 380, 10); fillStroke(ctx, '#efe4c6', 6); text(ctx, 'RADIO LOG', 400, 215, 36, INK, INK, 0, 'Lora', 700); for (let k = 0; k < 5; k++) line(ctx, 160, 270 + k * 52, 640, 270 + k * 52, 3, 'rgba(0,0,0,.25)'); }
  if (o.clock !== false) clockFace(ctx, 820, 200, 80, o.h ?? 4, o.m ?? 0);
  if (dark) darkOver(ctx, dark);
}
function radioWaves(ctx, x, y, t, n = 4, col = '#9fd0ff', dir = 1, a = 1) { ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < n; k++) { const p = ((t * .8 + k / n) % 1); ctx.beginPath(); ctx.arc(x, y, 30 + p * 160, dir > 0 ? -.7 : Math.PI - .7, dir > 0 ? .7 : Math.PI + .7); ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.globalAlpha = a * (1 - p); ctx.stroke(); } ctx.restore(); }
function staticNoise(ctx, a = .2, seed = 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const r = rng(seed); ctx.globalAlpha = a; for (let i = 0; i < 400; i++) { ctx.fillStyle = r() > .5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H, 3 + r() * 8, 2); } ctx.restore(); }
function headset(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 60, Math.PI, 0); ctx.lineWidth = 12; ctx.strokeStyle = '#222'; ctx.stroke(); for (const k of [-1, 1]) { rrect(ctx, k * 60 - 20, -10, 40, 50, 12); fillStroke(ctx, '#333', 6); } ctx.restore(); }

// compass
function compass(ctx, x, y, r, ang, o = {}) { const { broken = 0, label = '' } = o; circle(ctx, x, y, r + 16); fillStroke(ctx, '#3a3f4a', 8); circle(ctx, x, y, r); fillStroke(ctx, '#f4f1e8', 6);
  [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(([s, k]) => text(ctx, s, x + Math.sin(k * Math.PI / 2) * r * .75, y - Math.cos(k * Math.PI / 2) * r * .75 + r * .08, r * .22, k === 0 ? REDC : INK, INK, 0));
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); path(ctx, [[0, -r * .62], [r * .1, 0], [0, r * .62], [-r * .1, 0]]); fillStroke(ctx, '#fff', 5); path(ctx, [[0, -r * .62], [r * .1, 0], [-r * .1, 0]]); fillStroke(ctx, REDC, 5); ctx.restore(); circle(ctx, x, y, r * .07); fillStroke(ctx, '#333', 4);
  if (broken) { ctx.save(); ctx.globalAlpha = broken; line(ctx, x - r * .7, y - r * .5, x + r * .1, y + r * .1, 6, 'rgba(0,0,0,.6)'); line(ctx, x + r * .1, y + r * .1, x + r * .5, y - r * .2, 6, 'rgba(0,0,0,.6)'); ctx.restore(); }
  if (label) tag(ctx, x, y + r + 70, label, '#fff', INK, 40); }

// sea map: Florida, Keys, Bahamas, Bermuda, Puerto Rico. coords in [0..1]
const SEAPTS = { lauder: [.25, .46], miami: [.25, .52], keys: [.17, .66], hens: [.38, .5], grandBahama: [.37, .36], bahamas: [.45, .58], bermuda: [.9, .1], pr: [.86, .86], lost: [.55, .22], hav: [.5, .3] };
function seaMap(ctx, x, y, w, h, o = {}) {
  const { route = 0, wander = 0, tri = 0, search = 0, labels = 1, plane = null, pr = 0, guess = 0, t = 0 } = o;
  card(ctx, x, y, w, h, '#f1e8cf'); const X = u => x + u * w, Y = v => y + v * h;
  ctx.save(); rrect(ctx, x, y, w, h, 28); ctx.clip(); ctx.fillStyle = '#a9cfe0'; ctx.fillRect(x, y, w, h);
  for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let u = 0; u <= 1; u += .02) ctx.lineTo(X(u), Y(.12 + k * .16) + Math.sin(u * 20 + k) * 4); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(); }
  // Florida
  ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(.2), Y(0)); ctx.bezierCurveTo(X(.22), Y(.15), X(.26), Y(.3), X(.27), Y(.48)); ctx.bezierCurveTo(X(.27), Y(.56), X(.24), Y(.62), X(.2), Y(.6)); ctx.bezierCurveTo(X(.14), Y(.5), X(.1), Y(.34), X(.05), Y(.26)); ctx.lineTo(X(0), Y(.24)); ctx.closePath(); fillStroke(ctx, '#cfe0a8', 6);
  // Keys
  for (let k = 0; k < 7; k++) { ellipse(ctx, X(.205 - k * .018), Y(.64 + k * .01), w * .009, h * .008); fillStroke(ctx, '#cfe0a8', 3); }
  // Bahamas
  for (const [u, v, rx, ry, r] of [[.37, .36, .035, .01, -.2], [.42, .4, .02, .012, .3], [.4, .48, .012, .03, .1], [.44, .55, .015, .035, .2], [.48, .6, .02, .015, 0], [.52, .66, .03, .012, -.2], [.55, .72, .025, .01, .1], [.6, .76, .02, .012, 0]]) { ellipse(ctx, X(u), Y(v), w * rx, h * ry, r); fillStroke(ctx, '#cfe0a8', 4); }
  // Cuba hint
  ctx.beginPath(); ctx.moveTo(X(.05), Y(.82)); ctx.bezierCurveTo(X(.25), Y(.76), X(.45), Y(.84), X(.6), Y(.95)); ctx.lineTo(X(.6), Y(1.05)); ctx.lineTo(X(.05), Y(1.05)); ctx.closePath(); fillStroke(ctx, '#cfe0a8', 5);
  // PR + Bermuda
  ellipse(ctx, X(.86), Y(.86), w * .03, h * .014); fillStroke(ctx, '#cfe0a8', 4); circle(ctx, X(.9), Y(.1), w * .008); fillStroke(ctx, '#cfe0a8', 4);
  if (tri > 0) { const P = [[.25, .52], [.9, .1], [.86, .86]]; ctx.save(); ctx.globalAlpha = tri * .35; path(ctx, P.map(([u, v]) => [X(u), Y(v)])); ctx.fillStyle = REDC; ctx.fill(); ctx.globalAlpha = tri; ctx.setLineDash([18, 12]); path(ctx, P.map(([u, v]) => [X(u), Y(v)])); ctx.lineWidth = 7; ctx.strokeStyle = REDC; ctx.stroke(); ctx.restore(); }
  if (search > 0) { ctx.save(); ctx.globalAlpha = .3 * Math.min(1, search * 2); ellipse(ctx, X(.5), Y(.35), w * .45 * easeOut(clamp(search)), h * .4 * easeOut(clamp(search))); ctx.fillStyle = '#e8c23a'; ctx.fill(); ctx.restore(); }
  // planned route: base -> hens -> east -> north over Grand Bahama -> home
  const R = [[.25, .46], [.38, .5], [.52, .48], [.47, .32], [.25, .46]];
  if (route > 0) { ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 7; ctx.strokeStyle = '#1d3257'; ctx.beginPath(); const n = R.length - 1, f = route * n; ctx.moveTo(X(R[0][0]), Y(R[0][1])); for (let i = 1; i <= n; i++) { if (f >= i) ctx.lineTo(X(R[i][0]), Y(R[i][1])); else { const q = f - (i - 1); if (q > 0) ctx.lineTo(X(lerp(R[i - 1][0], R[i][0], q)), Y(lerp(R[i - 1][1], R[i][1], q))); break; } } ctx.stroke(); ctx.restore(); }
  // wandering track: from north of Bahamas, zigzag NE out to sea
  const WA = [[.47, .32], [.53, .27], [.46, .25], [.55, .21], [.5, .19], [.6, .15], [.56, .13], [.66, .1]];
  if (wander > 0) { ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = REDC; ctx.beginPath(); const n = WA.length - 1, f = wander * n; ctx.moveTo(X(WA[0][0]), Y(WA[0][1])); for (let i = 1; i <= n; i++) { if (f >= i) ctx.lineTo(X(WA[i][0]), Y(WA[i][1])); else { const q = f - (i - 1); if (q > 0) ctx.lineTo(X(lerp(WA[i - 1][0], WA[i][0], q)), Y(lerp(WA[i - 1][1], WA[i][1], q))); break; } } ctx.stroke(); ctx.restore(); }
  if (guess > 0) { ctx.save(); ctx.globalAlpha = guess; ctx.setLineDash([10, 10]); circle(ctx, X(.17), Y(.66), w * .06); ctx.lineWidth = 6; ctx.strokeStyle = '#7a4fd6'; ctx.stroke(); ctx.restore(); }
  if (plane) { const [u, v, a] = plane; avTop(ctx, X(u), Y(v), w * .022, a, '#fff'); }
  if (labels) { const L = (s, u, v, bg = '#fff', fg = INK, sz = 30) => tag(ctx, X(u), Y(v), s, bg, fg, sz);
    L('FLORIDA', .1, .3, '#cfe0a8'); L('Fort Lauderdale', .25, .43, '#fff', INK, 24); if (labels > 1) { L('Florida Keys', .14, .72, '#fff', INK, 24); L('Bahamas', .52, .58, '#fff', INK, 24); }
    if (labels > 2) { L('Bermuda', .9, .16, '#fff', INK, 24); L('Puerto Rico', .86, .93, '#fff', INK, 24); L('Miami', .2, .52, '#fff', INK, 22); }
    L('ATLANTIC OCEAN', .72, .45, 'rgba(255,255,255,.0)', '#2a5a7a', 34); }
  ctx.restore(); rrect(ctx, x, y, w, h, 28); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  return { X, Y };
}
function fuelBar(ctx, x, y, w, h, frac, label = 'FUEL') { rrect(ctx, x, y, w, h, 14); fillStroke(ctx, '#1a1f2a', 7); const f = clamp(frac); rrect(ctx, x + 10, y + h - 10 - (h - 20) * f, w - 20, (h - 20) * f, 8); ctx.fillStyle = f < .2 ? REDC : f < .45 ? AMBER : GREEN; ctx.fill(); text(ctx, label, x + w / 2, y + h + 50, 36, '#f4f1e8', INK, 0); }
function newspaper(ctx, x, y, w, rot, head, sub = '', a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); const h = w * .7; rrect(ctx, -w / 2, -h / 2, w, h, 6); fillStroke(ctx, '#efe9da', 6); text(ctx, 'THE DAILY NEWS', 0, -h / 2 + 50, w * .06, INK, INK, 0, 'Lora', 700); line(ctx, -w / 2 + 30, -h / 2 + 75, w / 2 - 30, -h / 2 + 75, 4);
  const ls = head.split('\n'); ls.forEach((l, k) => text(ctx, l, 0, -h / 2 + 150 + k * w * .085, w * .075, INK, INK, 0, 'Poppins', 700)); if (sub) text(ctx, sub, 0, -h / 2 + 170 + ls.length * w * .085, w * .04, '#444', INK, 0, 'Lora', 400);
  for (let k = 0; k < 5; k++) { line(ctx, -w / 2 + 40, h / 2 - 170 + k * 30, -20, h / 2 - 170 + k * 30, 4, 'rgba(0,0,0,.25)'); line(ctx, 20, h / 2 - 170 + k * 30, w / 2 - 40, h / 2 - 170 + k * 30, 4, 'rgba(0,0,0,.25)'); } ctx.restore(); }
function magazine(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -170, -230, 340, 460, 8); fillStroke(ctx, '#e8c23a', 7); text(ctx, 'ARGOSY', 0, -170, 64, REDC, INK, 0); path(ctx, [[0, -90], [110, 100], [-110, 100]]); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); text(ctx, 'THE DEADLY', 0, 150, 30, INK, INK, 0); text(ctx, 'BERMUDA TRIANGLE', 0, 190, 30, INK, INK, 0); ctx.restore(); }
function tvSet(ctx, x, y, s, inner) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -260, -200, 520, 380, 30); fillStroke(ctx, '#7a5233', 8); rrect(ctx, -220, -165, 360, 300, 40); fillStroke(ctx, '#1a2030', 6); ctx.save(); rrect(ctx, -220, -165, 360, 300, 40); ctx.clip(); if (inner) inner(ctx); ctx.restore(); for (let k = 0; k < 2; k++) { circle(ctx, 200, -90 + k * 90, 22); fillStroke(ctx, '#d9d4c7', 5); } line(ctx, -60, -200, -140, -300, 6); line(ctx, 60, -200, 140, -300, 6); ctx.restore(); }
function seafloor(ctx, c, t) { ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f4a6a'); g.addColorStop(1, '#05182a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); cam(ctx, c);
  ctx.save(); ctx.globalAlpha = .12; for (let k = 0; k < 6; k++) { path(ctx, [[200 + k * 330 + Math.sin(t + k) * 30, -100], [280 + k * 330, -100], [120 + k * 330, 900], [40 + k * 330, 900]]); ctx.fillStyle = '#bfe6ff'; ctx.fill(); } ctx.restore();
  ctx.fillStyle = '#7a6a4a'; ctx.beginPath(); ctx.moveTo(-400, 880); for (let x = -400; x <= 2400; x += 80) ctx.lineTo(x, 860 + Math.sin(x * .01) * 20); ctx.lineTo(2400, 1400); ctx.lineTo(-400, 1400); ctx.closePath(); fillStroke(ctx, '#7a6a4a', 6);
  for (let k = 0; k < 14; k++) { const bx = (k * 157) % 1920, by = (900 - ((t * 60 + k * 90) % 900)); circle(ctx, bx, by, 6 + k % 3 * 3); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(220,240,255,.5)'; ctx.stroke(); } }
function wreckAv(ctx, x, y, s, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); avenger(ctx, 0, 0, s, { col: '#4a5a5a' }); ctx.restore(); ctx.save(); ctx.globalAlpha = .35; ellipse(ctx, x, y + 60 * s, 300 * s, 40 * s); ctx.fillStyle = '#3a3a2a'; ctx.fill(); ctx.restore(); }
function searchlight(ctx, x, y, ang, len = 900, a = .25) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, `rgba(255,245,200,${a})`); g.addColorStop(1, 'rgba(255,245,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, -len * .18); ctx.lineTo(len, len * .18); ctx.closePath(); ctx.fill(); ctx.restore(); }
function lifeJacket(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); path(ctx, [[-60, -70], [-20, -70], [0, -40], [20, -70], [60, -70], [70, 70], [-70, 70]]); fillStroke(ctx, '#f39c12', 6); ctx.restore(); }
function telephone(ctx, x, y, s) { if (typeof rotaryPhone === 'function') rotaryPhone(ctx, x, y, s); }
function airliner(ctx, x, y, s, o = {}) { const { t = 0, col = '#e9edf2' } = o; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  path(ctx, [[-60, -10], [-160, -150], [-110, -150], [40, -10]]); fillStroke(ctx, '#b9c2cc', 7);
  ctx.beginPath(); ctx.moveTo(380, 0); ctx.bezierCurveTo(370, -60, 300, -70, 200, -70); ctx.lineTo(-300, -60); ctx.lineTo(-420, -170); ctx.lineTo(-460, -170); ctx.lineTo(-420, -20); ctx.lineTo(-300, 30); ctx.lineTo(200, 40); ctx.bezierCurveTo(320, 40, 385, 30, 380, 0); ctx.closePath(); fillStroke(ctx, col, 8);
  ctx.fillStyle = '#2f63c9'; ctx.fillRect(-300, -10, 600, 14); for (let k = 0; k < 9; k++) { circle(ctx, 240 - k * 56, -30, 11); fillStroke(ctx, '#9fd0ff', 4); }
  path(ctx, [[60, 10], [-120, 10], [-200, 150], [-140, 150]]); fillStroke(ctx, '#b9c2cc', 7);
  for (const [ex, ey] of [[-20, 50], [-90, 110]]) { rrect(ctx, ex - 40, ey - 18, 90, 36, 14); fillStroke(ctx, '#555c66', 6); ctx.fillStyle = 'rgba(200,210,220,.35)'; ctx.beginPath(); ctx.ellipse(ex + 58, ey, 8, 46, 0, 0, TAU); ctx.fill(); }
  ctx.restore(); }
function bookStack(ctx, x, base, s, cols = ['#2f63c9', '#c0392b', '#2e8b57', '#e8c23a']) { cols.forEach((c, k) => { rrect(ctx, x + k * 70 * s, base - 260 * s, 64 * s, 260 * s, 6); fillStroke(ctx, c, 6); line(ctx, x + k * 70 * s + 10 * s, base - 220 * s, x + k * 70 * s + 54 * s, base - 220 * s, 5, 'rgba(255,255,255,.6)'); }); }
function cockpitWindow(ctx, x, y, w, h, who, face, t) { windowView(ctx, x, y, w, h, () => { const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#3b3f6b'); g.addColorStop(1, '#d98a5c'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); D(ctx, who, x + w / 2, y + h * 1.25, h * 1.1, { face, shadow: false }); }); }
