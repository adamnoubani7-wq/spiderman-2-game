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

// ---------- Fortaleza tunnel heist shots ----------
function endScreen(ctx, lt, t) { crossSection(ctx, C0, t, { p: 1, night: 1, cash: 0, hole: 1 }); darkOver(ctx, .55);
  for (const x of [250, 1010]) { rrect(ctx, x, 200, 660, 372, 26); ctx.fillStyle = 'rgba(10,14,24,.75)'; ctx.fill(); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke(); ctx.setLineDash([]); }
  text(ctx, 'More unsolved mysteries', 960, 120, 64, '#f4f1e8', INK, 0); text(ctx, "Subscribe so you don't miss the next case", 960, 660, 50, AMBER, INK, 6); }
const scr = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const XC = (t, lt, z0 = 1, z1 = 1.04) => drift(t, lt, z0, z1);
function diggers(ctx, x, base, s, t, o = {}) { [DIG1, DIG2, DIG3].forEach((ch, k) => D(ctx, ch, x + k * s * .55, base, s, { legs: o.walk ? walk(t + k * .3, 6) : undefined, arms: o.arms, face: o.face || { eyes: 'squint', mouth: 'flat', look: o.look || [1, 0] } })); }
function digPose(t, k = 0) { const s = Math.sin(t * 5 + k); return { L: [1.2 + s * .4, .5], R: [1.0 + s * .4, .6] }; }
function moneyRain(ctx, lt, n = 30, seed = 1) { for (let i = 0; i < n; i++) { const u = ((i * 0.137 + seed * .3 + lt * .18) % 1); note50(ctx, ((i * 263) % 2000) - 40, lerp(-120, 1150, u), 120, Math.sin(lt * 2 + i) * .6); } }

// ===== HOOK =====
shot(0, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t); tag(ctx, 960, 80, 'Fortaleza, Brazil, 2005', '#fff', INK, 46 * pop(lt, .3)); });
shot(1, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, drift(t, lt, 1.6, 1.7), t, 0, {}); scr(ctx); grassRoll(ctx, 1500, 1000, 1.1 * pop(lt, .2)); tag(ctx, 1500, 700, 'fake grass', GRASSG, '#fff', 56 * pop(lt, .3)); });
shot(2, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t); [DIG1, DIG2].forEach((ch, k) => { const x = (lt * 180 + k * 520) % 1600 + 100; D(ctx, ch, x, 990, 280, { legs: walk(t + k, 6), face: { eyes: 'normal', mouth: 'smile' } }); dirtBag(ctx, x + 70, 930, .55); }); });
shot(3, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, drift(t, lt, 1.5, 1.6), t); scr(ctx); stamp(ctx, 560, 300, '0 SOLD', REDC, -.1, clamp((lt - .5) / .25), 100); });
shot(4, 'cut', (ctx, lt, t, at) => { crossSection(ctx, XC(t, lt), t, { p: clamp(lt / 3) * .35, cash: 1 }); tag(ctx, 300, 80, 'under the house...', '#fff', INK, 46 * pop(lt, .2)); });
shot(5, 'cut', (ctx, lt, t, at) => { crossSection(ctx, XC(t, lt), t, { p: .35 + clamp(lt / 4) * .65, cash: 1, lit: 1 }); tag(ctx, 1560, 120, 'Central Bank of Brazil', '#fff', INK, 42 * pop(lt, at(WS(5, 'central')))); });
shot(6, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); moneyRain(ctx, lt); counterNum(ctx, lt, .3, 1.6, 70, 960, 420, 180, v => '$' + Math.round(v) + ' MILLION', GOLD); });
shot(7, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); cashHeap(ctx, 960, 1000, 1400, 5, 2); bigText(ctx, '3.5 TONS OF CASH', 960, 200, 110, '#f4f1e8', pop(lt, at(WS(7, 'weighing')))); });
shot(8, 'cut', (ctx, lt, t, at) => { crossSection(ctx, XC(t, lt), t, { p: 1, night: 1, cash: .2, hole: 1 }); stamps(ctx, lt, [['NO ALARM', .1, 760, 560], ['NO WITNESSES', at(WS(8, 'nobody')), 1160, 720]], 80); });
shot(9, 'cut', (ctx, lt, t, at) => { carLot(ctx, XC(t, lt, 1, 1.08), t); for (let k = 0; k < 3; k++) plainCar(ctx, 400 + k * 560, 900, .55, ['#d8312b', '#2f63c9', '#f2b75a'][k]); bigText(ctx, 'CAUGHT BECAUSE OF THIS', 960, 450, 90, '#fff', pop(lt, at(WS(9, 'caught')))); });

// ===== PART 1 =====
shot(10, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 1', 'The bank'));
shot(11, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, drift(t, lt, 1.4, 1.5), t, 0, { hx: -600, bx: 960 }); scr(ctx); for (let k = 0; k < 6; k++) note50(ctx, 960 + Math.cos(lt + k) * 600, 300 + Math.sin(lt * 1.3 + k) * 120, 140, k); tag(ctx, 960, 80, 'makes the money, and controls it', '#fff', INK, 44 * pop(lt, at(WS(11, 'makes')))); });
shot(12, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); brazilMap(ctx, 560, 90, 800, 800, pop(lt, at(WS(12, 'fortaleza')))); tag(ctx, 960, 960, 'northeast coast', '#fff', INK, 44 * pop(lt, at(WS(12, 'northeast')))); });
shot(13, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt)); table(ctx, 960, 980, 1.8); for (let k = 0; k < 5; k++) brick(ctx, 700 + k * 130, 600, .9); D(ctx, STAFF, 400, 950, 380, { arms: think, face: { eyes: 'normal', mouth: 'flat', look: [1, .3] } }); checklist(ctx, lt, 1250, 260, [['checked', 1, at(WS(13, 'checked'))], ['counted', 1, at(WS(13, 'counted'))], ['taken out of circulation', 1, at(WS(13, 'taken'))]], 40, 90, INK); });
shot(14, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt)); for (let k = 0; k < 5; k++) cashBox(ctx, 260 + k * 350, 900, 1); note50(ctx, 960, 340, 420 * pop(lt, at(WS(14, 'mostly'))), -.05); });
shot(15, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); for (let k = 0; k < 7; k++) note50(ctx, 560 + Math.sin(k * 2.3) * 300, 300 + k * 70, 260, Math.sin(k * 1.7) * .5); card(ctx, 1160, 300, 600, 400); text(ctx, 'USED NOTES', 1460, 400, 56, INK, INK, 0); text(ctx, 'random serial numbers', 1460, 490, 36, '#5f5862', INK, 0); stamp(ctx, 1460, 600, 'HARD TO TRACE', REDC, -.06, clamp((lt - at(WS(15, 'hard'))) / .25), 64); });
shot(16, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); silhouette(ctx, 960, 960, 500); bigText(ctx, 'PERFECT', 960, 240, 150, GOLD, pop(lt, at(WS(16, 'perfect')))); });

// ===== PART 2 =====
shot(17, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 2', 'The fake grass company'));
shot(18, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t); diggers(ctx, lerp(-200, 440, ease(clamp(lt / 2.5))), 990, 260, t, { walk: lt < 2.5 }); D(ctx, BOSS, lerp(-400, 300, ease(clamp(lt / 2.5))), 990, 260, { legs: lt < 2.5 ? walk(t, 6) : undefined }); if (lt > at(WS(18, 'short'))) { ctx.save(); ctx.setLineDash([18, 12]); line(ctx, 760, 600, 1180, 600, 8, AMBER); ctx.restore(); tag(ctx, 970, 600, 'a short walk', AMBER, INK, 40); } });
shot(19, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, drift(t, lt, 1.6, 1.65), t); scr(ctx); grassRoll(ctx, 320, 1000, .9); grassRoll(ctx, 760, 1010, .8); card(ctx, 1040, 200, 760, 320); checklist(ctx, lt, 1110, 300, [['gardens', 1, at(WS(19, 'gardens'))], ['sports fields', 1, at(WS(19, 'sports'))]], 50, 120, INK); });
shot(20, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t); bigText(ctx, 'THE PERFECT COVER', 960, 160, 100, '#fff', pop(lt, .2)); });
shot(21, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt)); grassRoll(ctx, 1500, 960, .8); D(ctx, BOSS, 700, 950, 400, { arms: shrug, face: { eyes: 'happy', mouth: 'smile' } }); tag(ctx, 960, 120, 'lots of space ✓', GREEN, '#fff', 50 * pop(lt, at(WS(21, 'space')))); });
shot(22, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt)); for (let k = 0; k < 7; k++) dirtBag(ctx, 300 + k * 200, 960, .9, (k % 3 - 1) * .08); tag(ctx, 960, 120, 'bags of dirt ✓', GREEN, '#fff', 50 * pop(lt, at(WS(22, 'bags')))); });
shot(23, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t); carCarrier(ctx, lerp(2300, -400, clamp(lt / 7)), 1060, .5, t); tag(ctx, 960, 120, 'trucks? totally normal ✓', GREEN, '#fff', 50 * pop(lt, at(WS(23, 'totally')))); });
shot(24, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t); NEIGH.forEach((n, k) => D(ctx, n, 1100 + k * 260, 990, 280, { face: { eyes: 'happy', mouth: 'smile', look: [-1, 0] } })); D(ctx, DIG1, 600, 990, 280, { arms: { L: [.2, .1], R: [2.6, .4] }, face: { eyes: 'happy', mouth: 'smile' } }); bubble(ctx, 1230, 560, 'Nice guys!', 44, pop(lt, at(WS(24, 'polite'))), -1); });
shot(25, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, drift(t, lt, 1, 1.08), t); bigText(ctx, 'NOBODY SUSPECTED A THING', 960, 160, 90, '#fff', pop(lt, .2)); });

// ===== PART 3 =====
shot(26, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 3', 'The tunnel'));
shot(27, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .2); ctx.fillStyle = '#2a1c12'; ctx.beginPath(); ctx.ellipse(960, 900, 260 * clamp(lt / 2), 60 * clamp(lt / 2), 0, 0, TAU); ctx.fill(); diggers(ctx, 500, 950, 320, t, { arms: digPose(t) }); shovel(ctx, 1500, 760, 1, -.3); });
shot(28, 'cut', (ctx, lt, t, at) => { crossSection(ctx, drift(t, lt, 1.1, 1.15), t, { p: clamp(lt / 5) * .4 }); tag(ctx, 300, 200, 'down, then sideways', '#fff', INK, 40 * pop(lt, .3)); });
shot(29, 'cut', (ctx, lt, t, at) => { tunnelInside(ctx, XC(t, lt), t, { lights: 0, dark: .3 }); bigText(ctx, 'NOT A ROUGH HOLE', 960, 540, 110, '#fff', pop(lt, .2)); });
shot(30, 'cut', (ctx, lt, t, at) => { crossSection(ctx, XC(t, lt), t, { p: .9 }); if (lt > .5) { ctx.save(); ctx.setLineDash([14, 10]); line(ctx, XS.hx, XS.ty + 70, XS.bx, XS.ty + 70, 6, AMBER); ctx.restore(); tag(ctx, (XS.hx + XS.bx) / 2, XS.ty + 70, '~80 meters', AMBER, INK, 50 * pop(lt, .5)); } });
shot(31, 'cut', (ctx, lt, t, at) => { tunnelInside(ctx, XC(t, lt), t, { lights: 0 }); tag(ctx, 500, 200, 'wood', WOOD, '#fff', 50 * pop(lt, at(WS(31, 'wood')))); tag(ctx, 1400, 200, 'plastic', '#dfe8f0', INK, 50 * pop(lt, at(WS(31, 'plastic')))); });
shot(32, 'cut', (ctx, lt, t, at) => { tunnelInside(ctx, XC(t, lt), t, { lights: lt > at(WS(32, 'electric')) ? 1 : 0, ac: lt > at(WS(32, 'air')) ? 1 : 0, dark: lt > at(WS(32, 'electric')) ? 0 : .4 }); tag(ctx, 1510, 440, 'air conditioning', '#fff', INK, 40 * pop(lt, at(WS(32, 'air')))); });
shot(33, 'cut', (ctx, lt, t, at) => { tunnelInside(ctx, XC(t, lt), t, { ac: 1 }); diggers(ctx, 620, 1000, 300, t, { arms: digPose(t) }); clock(ctx, 260, 120, '3 MONTHS', pop(lt, at(WS(33, '3')))); tag(ctx, 1500, 960, 'mostly by hand', '#fff', INK, 44 * pop(lt, at(WS(33, 'mostly')))); });
shot(34, 'cut', (ctx, lt, t, at) => { crossSection(ctx, drift(t, lt, 1.8, 1.9, 6), t, { p: .62, lit: 1 }); scr(ctx); tag(ctx, 960, 120, 'a busy avenue, right above', '#fff', INK, 40 * pop(lt, .4)); });
shot(35, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .1); for (let r = 0; r < 3; r++) for (let k = 0; k < 8 - r; k++) dirtBag(ctx, 300 + k * 170 + r * 85, 960 - r * 140, .85); grassRoll(ctx, 1640, 960, .6); tag(ctx, 960, 120, 'just part of the grass business', GRASSG, '#fff', 46 * pop(lt, at(WS(35, 'just')))); });

// ===== PART 4 =====
shot(36, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 4', 'The floor of the vault'));
shot(37, 'cut', (ctx, lt, t, at) => { crossSection(ctx, drift(t, lt, 1, 1.3, 4), t, { p: .985, lit: 1 }); });
shot(38, 'cut', (ctx, lt, t, at) => { tunnelInside(ctx, XC(t, lt), t, { dark: .2 }); concreteSlab(ctx, 960, 200, 1200, 260); D(ctx, DIG2, 960, 1000, 380, { arms: shrug, face: { eyes: 'normal', mouth: 'flat', look: [0, -1] } }); });
shot(39, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt)); concreteSlab(ctx, 960, 480, 1400, 420); tag(ctx, 960, 200, 'steel + concrete', '#fff', INK, 50 * pop(lt, at(WS(39, 'steel')))); tag(ctx, 960, 780, 'over 1 meter thick', AMBER, INK, 56 * pop(lt, at(WS(39, 'over')))); });
shot(40, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); calPage(ctx, 960, 520, 1.6, 'AUG', 6, 2005, pop(lt, .3)); });
shot(41, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t, 1); stamp(ctx, 1420, 360, 'CLOSED', REDC, -.1, clamp((lt - .3) / .25), 90); tag(ctx, 960, 960, 'until Monday', AMBER, INK, 46 * pop(lt, .5)); });
shot(42, 'cut', (ctx, lt, t, at) => { tunnelInside(ctx, drift(t, lt, 1.1, 1.15), t, { dark: .25 }); concreteSlab(ctx, 960, 220, 1200, 280, clamp(lt / 3)); D(ctx, MONSTER, 960, 1000, 380, { arms: { L: [2.4, .2], R: [2.4, .2] }, face: { eyes: 'squint', mouth: 'teeth', look: [0, -1] } }); if (Math.sin(lt * 20) > .7) flash(ctx, .15, '#fff6c8'); });
shot(43, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt), .3); for (let k = 0; k < 5; k++) cashBox(ctx, 260 + k * 350, 700, 1); ctx.fillStyle = '#0c0f14'; ctx.beginPath(); ctx.ellipse(960, 960, 200, 50, 0, 0, TAU); ctx.fill(); D(ctx, DIG3, 960, 980 + (1 - clamp(lt / 1.2)) * 300, 380, { face: { eyes: 'wide', mouth: 'grin' } }); });

// ===== PART 5 =====
shot(44, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 5', 'The weekend'));
shot(45, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt), .4); cctv(ctx, 400, 220, 1.4, .4); heatSensor(ctx, 1400, 260, 1.6); tag(ctx, 960, 960, 'alarms and cameras', '#fff', INK, 46 * pop(lt, .2)); });
shot(46, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt), .5); cctv(ctx, 400, 220, 1.4, .4); heatSensor(ctx, 1400, 260, 1.6); diggers(ctx, 560, 980, 300, t, { walk: true }); bigQ(ctx, 1400, 560, 160, AMBER, pop(lt, .6)); });
shot(47, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .2); D(ctx, FBI_A, 600, 950, 400, { arms: shrug, face: { eyes: 'normal', mouth: 'flat' } }); card(ctx, 1000, 250, 760, 400); text(ctx, 'SENSORS', 1380, 330, 56, INK, INK, 0); text(ctx, 'not working properly?', 1380, 450, 40, '#5f5862', INK, 0); text(ctx, 'or just missed them?', 1380, 540, 40, '#5f5862', INK, 0); });
shot(48, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt), .3); for (let k = 0; k < 5; k++) cashBox(ctx, 260 + k * 350, 900, 1); note50(ctx, 960, 380, 520 * pop(lt, .3), .04); });
shot(49, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt), .35); for (let k = 0; k < 5; k++) cashBox(ctx, 260 + k * 350, 900, 1, k > lt * 2 ? 1 : 0); diggers(ctx, 640, 980, 300, t, { arms: { L: [1.2, .5], R: [1.2, .5] } }); for (let k = 0; k < 6; k++) brick(ctx, 700 + ((lt * 300 + k * 160) % 900), 600 - k * 10, .8); });
shot(50, 'cut', (ctx, lt, t, at) => { crossSection(ctx, XC(t, lt), t, { p: 1, night: 1, hole: 1, flow: 1, lit: 1, cash: 1 - clamp(lt / 6) * .8 }); });
shot(51, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); cashHeap(ctx, 960, 1000, 1500, 5, 4); counterNum(ctx, lt, .2, 1.4, 70, 960, 200, 140, v => '$' + Math.round(v) + ' MILLION', GOLD); bigText(ctx, '3,000,000+ NOTES', 960, 380, 80, '#f4f1e8', pop(lt, at(WS(51, 'more')))); });
shot(52, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t, 1); diggers(ctx, lerp(500, 2300, clamp(lt / 3)), 990, 240, t, { walk: true }); clock(ctx, 1640, 120, 'SUNDAY', pop(lt, .2)); });

// ===== PART 6 =====
shot(53, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 6', 'Monday morning'));
shot(54, 'cut', (ctx, lt, t, at) => { fortStreet(ctx, XC(t, lt), t); [STAFF, STAFF].forEach((s, k) => D(ctx, s, lerp(-200, 1300 + k * 200, ease(clamp(lt / 2.5))), 990, 260, { legs: lt < 2.5 ? walk(t + k, 6) : undefined })); calPage(ctx, 260, 250, .6, 'AUG', 8, 2005, pop(lt, .2)); });
shot(55, 'cut', (ctx, lt, t, at) => { concreteBG(ctx, XC(t, lt)); for (let k = 0; k < 5; k++) cashBox(ctx, 260 + k * 350, 700, 1, 0); ctx.fillStyle = '#0c0f14'; ctx.beginPath(); ctx.ellipse(960, 930, 200 * pop(lt, at(WS(55, 'hole'))), 40, 0, 0, TAU); ctx.fill(); tag(ctx, 960, 820, 'a hole in the floor', REDC, '#fff', 46 * pop(lt, at(WS(55, 'hole')))); D(ctx, STAFF, 1500, 950, 380, { arms: handsHead, face: { eyes: 'wide', mouth: 'o', look: [-1, .3] } }); });
shot(56, 'cut', (ctx, lt, t, at) => { crossSection(ctx, XC(t, lt), t, { p: 1, hole: 1, cash: .1 }); const u = clamp(lt / 4); const d = u * ((XS.bx - XS.hx) + (XS.ty - XS.gy)); const x = d < XS.bx - XS.hx ? XS.bx - d : XS.hx, y = d < XS.bx - XS.hx ? XS.ty : XS.ty - (d - (XS.bx - XS.hx)); flashlight(ctx, x, y, .4, Math.PI, 1); });
shot(57, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .25); D(ctx, COP, 960, 950, 400, { face: { eyes: 'normal', mouth: 'flat', look: [-1, 0] } }); bigText(ctx, 'EMPTY', 960, 200, 140, '#fff', pop(lt, .2)); });
shot(58, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .2); const it = [['tools', () => shovel(ctx, 300, 640, 1, -.2)], ['lights', () => { line(ctx, 700, 300, 700, 520, 4); circle(ctx, 700, 540, 26); ctx.fillStyle = '#ffe9a8'; ctx.fill(); }], ['dirt', () => { dirtBag(ctx, 1050, 960, 1); dirtBag(ctx, 1180, 960, .9, .2); }], ['powder', () => limePile(ctx, 1600, 960, 1)]]; it.forEach(([w, f]) => { if (lt > at(WS(58, w))) f(); }); });
shot(59, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .2); limePile(ctx, 960, 900, 2); D(ctx, FBI_A, 1500, 950, 380, { arms: think, face: { eyes: 'squint', mouth: 'flat', look: [-1, .3] } }); tag(ctx, 960, 200, 'lime: to hide fingerprints?', '#fff', INK, 46 * pop(lt, at(WS(59, 'cover')))); });
shot(60, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); stamps(ctx, lt, [['MONEY: GONE', .1, 700, 400], ['MEN: GONE', at(WS(60, 'men')), 1220, 600]], 90); });
shot(61, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt, 1, 1.1)); bigText(ctx, 'THEIR FIRST MISTAKE...', 960, 540, 110, AMBER, pop(lt, at(WS(61, 'first')))); });

// ===== PART 7 =====
shot(62, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 7', 'The car shop'));
shot(63, 'cut', (ctx, lt, t, at) => { carLot(ctx, XC(t, lt), t); D(ctx, BOSS, lerp(-200, 700, ease(clamp(lt / 2))), 980, 360, { legs: lt < 2 ? walk(t, 6) : undefined, face: { eyes: 'happy', mouth: 'grin' } }); D(ctx, DEALER, 1400, 980, 360, { face: { eyes: 'happy', mouth: 'smile', look: [-1, 0] } }); });
shot(64, 'cut', (ctx, lt, t, at) => { carLot(ctx, XC(t, lt), t); for (let k = 0; k < 11; k++) { const p = pop(lt, at(WS(64, '11')) + k * .08); if (p <= 0) continue; plainCar(ctx, 200 + (k % 6) * 300, 600 + Math.floor(k / 6) * 300, .42 * p, ['#d8312b', '#2f63c9', '#f2b75a', '#5fbf4a', '#e9edf2', '#2a2f3a'][k % 6]); } tag(ctx, 960, 440, '11 cars, paid in cash', GOLD, INK, 56 * pop(lt, at(WS(64, '11')))); });
shot(65, 'cut', (ctx, lt, t, at) => { carLot(ctx, XC(t, lt), t); D(ctx, DEALER, 1400, 980, 380, { face: { eyes: 'wide', mouth: 'o', look: [-1, 0] } }); D(ctx, BOSS, 500, 980, 380, { arms: { L: [.2, .1], R: [1.6, .3] }, face: { eyes: 'happy', mouth: 'grin' } }); for (let k = 0; k < 8; k++) brick(ctx, 760 + (k % 4) * 130, 760 - Math.floor(k / 4) * 70, .8 * pop(lt, .3 + k * .08)); tag(ctx, 960, 400, 'ALL IN CASH', GOLD, INK, 60 * pop(lt, at(WS(65, 'cash')))); });
shot(66, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt)); newspaper(ctx, 640, 520, 700, -.05, 'TUNNEL BANK HEIST', 'R$50 notes stolen', pop(lt, .1)); D(ctx, DEALER, 1450, 950, 420, { arms: handsHead, face: { eyes: 'wide', mouth: 'o', look: [-1, 0] } }); });
shot(67, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt)); D(ctx, DEALER, 960, 950, 420, { arms: { L: [.2, .1], R: { ik: [.25, -.62] } }, face: { eyes: 'wide', mouth: 'flat' } }); policeCar(ctx, lerp(2300, 1550, ease(clamp(lt / 1.5))), 1000, .5, t, 1); });
shot(68, 'cut', (ctx, lt, t, at) => { woods(ctx, XC(t, lt), t); carCarrier(ctx, 900, 740, .6, t); plainCar(ctx, 720, 560, .22, '#d8312b'); plainCar(ctx, 900, 560, .22, '#2f63c9'); policeCar(ctx, lerp(2300, 1500, ease(clamp(lt / 1.5))), 720, .45, t, 1); tag(ctx, 960, 90, 'a few days later, on a highway', '#fff', INK, 44 * pop(lt, .2)); });
shot(69, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); plainCar(ctx, 960, 900, 1.3, '#2f63c9'); for (let k = 0; k < 6; k++) brick(ctx, 760 + (k % 3) * 200, 560 - Math.floor(k / 3) * 80, 1.1 * pop(lt, at(WS(69, 'nearly')) + k * .1)); tag(ctx, 960, 140, 'nearly $1 million inside', GOLD, INK, 56 * pop(lt, at(WS(69, 'nearly')))); });
shot(70, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); bigText(ctx, 'THE FIRST BREAK', 960, 540, 130, GREEN, pop(lt, .3)); });

// ===== PART 8 =====
shot(71, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 8', 'The hunt'));
shot(72, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .2); corkBoard(ctx, 160, 100, 1600, 780); [[420, 300, 'DIGGERS'], [960, 280, 'THE BOSS'], [1500, 300, 'CAR SHOP'], [700, 640, 'THE TRUCK'], [1240, 640, 'THE HOUSE']].forEach(([x, y, l], k) => polaroid(ctx, x, y, 220, (k % 2 ? .04 : -.05), null, l)); redString(ctx, [[420, 300], [960, 280], [1500, 300], [1240, 640], [700, 640], [420, 300]], clamp(lt / 3)); });
shot(73, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .1); const it = [['phone', 'phone records'], ['witnesses', 'witnesses'], ['people', 'sudden spending']]; it.forEach(([w, n], k) => tag(ctx, 380 + k * 580, 420, n, ['#7a8fd6', '#f2b75a', REDC][k], '#fff', 56 * pop(lt, at(WS(73, w))))); D(ctx, FBI_A, 960, 950, 340, { arms: think, face: { eyes: 'squint', mouth: 'flat' } }); });
shot(74, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .2); for (let k = 0; k < 8; k++) { const p = pop(lt, .2 + k * .15); if (p > 0) D(ctx, [DIG1, DIG2, DIG3, BOSS][k % 4], 220 + k * 210, 950, 260 * p, { face: { eyes: 'normal', mouth: 'frown' } }); } handcuffs(ctx, 960, 300, 1.2 * pop(lt, .3)); });
shot(75, 'cut', (ctx, lt, t, at) => { roomBG(ctx, XC(t, lt), .2); [['diggers', DIG2], ['hide', DIG3], ['spend', BOSS]].forEach(([w, ch], k) => { const p = pop(lt, at(WS(75, w))); if (p <= 0) return; D(ctx, ch, 420 + k * 540, 950, 340, { face: { eyes: 'normal', mouth: 'frown' } }); tag(ctx, 420 + k * 540, 380, ['dug', 'hid money', 'spent it'][k], '#fff', INK, 44 * p); }); });
shot(76, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); cashHeap(ctx, 960, 1000, 900, 4, 6); ctx.save(); ctx.strokeStyle = REDC; ctx.lineWidth = 10; for (const r of [120, 220, 320]) { circle(ctx, 960, 760, r * pop(lt, .3)); ctx.stroke(); } ctx.restore(); bigText(ctx, 'A TARGET', 960, 200, 120, REDC, pop(lt, at(WS(76, 'target')))); });
shot(77, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); for (let k = 0; k < 3; k++) silhouette(ctx, 400 + k * 260, 960, 380); D(ctx, BOSS, 1450, 960, 380, { face: { eyes: 'wide', mouth: 'o', look: [-1, 0] } }); });
shot(78, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); silhouette(ctx, 960, 960, 480); stamp(ctx, 960, 300, 'NEVER CAME HOME', REDC, -.06, clamp((lt - at(WS(78, 'never'))) / .25), 100); });

// ===== PART 9 =====
shot(79, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 9', 'Where is the money?'));
shot(80, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); bigQ(ctx, 960, 520, 300, AMBER, pop(lt, .2)); });
shot(81, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); cashHeap(ctx, 960, 1000, 1400, 5, 7); stamp(ctx, 960, 300, 'NEVER FOUND', REDC, -.06, clamp((lt - at(WS(81, 'never'))) / .25), 120); });
shot(82, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); const p = clamp((lt - .3) / 1.2); rrect(ctx, 260, 400, 1400, 160, 30); fillStroke(ctx, '#2a2f3a', 6); if (p > 0) { rrect(ctx, 260, 400, 1400 * .15 * p, 160, 30); fillStroke(ctx, GREEN, 6); } text(ctx, 'recovered', 260 + 105, 640, 44, GREEN, INK, 6); text(ctx, 'still missing', 1100, 640, 44, REDC, INK, 6); });
shot(83, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); bigText(ctx, '~15%', 960, 480, 260, GREEN, pop(lt, .1)); tag(ctx, 960, 740, 'recovered', '#fff', INK, 56 * pop(lt, .4)); });
shot(84, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); const p = clamp(lt / 2); cashHeap(ctx, 960, 1000, 1400, 5, 7); darkOver(ctx, p * .9); bigText(ctx, '85% DISAPPEARED', 960, 500, 110, REDC, pop(lt, .3)); });
shot(85, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); [['spent', 'SPENT'], ['hidden', 'HIDDEN'], ['buried', 'BURIED'], ['waiting', 'WAITING?']].forEach(([w, n], k) => tag(ctx, 300 + k * 440, 480, n, [REDC, '#7a8fd6', DIRT, AMBER][k], '#fff', 60 * pop(lt, at(WS(85, w))))); });

// ===== PART 10 =====
shot(86, 'whip', (ctx, lt, t) => sectionTitle(ctx, lt, t, 'Part 10', 'Why it still matters'));
shot(87, 'cut', (ctx, lt, t, at) => { crossSection(ctx, drift(t, lt, 1, 1.05), t, { p: 1, hole: 1, cash: 0 }); bigText(ctx, 'ONE OF THE BIGGEST EVER', 960, 140, 80, '#fff', pop(lt, .3)); });
shot(88, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); bigText(ctx, 'IT SHOWS SOMETHING SIMPLE', 960, 540, 90, AMBER, pop(lt, .2)); });
shot(89, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); diggers(ctx, 600, 960, 360, t, { face: { eyes: 'happy', mouth: 'smile' } }); stamps(ctx, lt, [['NO FIGHT', .2, 700, 260], ['NO SHOTS', at(WS(89, 'didn')), 1300, 380]], 84); });
shot(90, 'cut', (ctx, lt, t, at) => { crossSection(ctx, drift(t, lt, 1.3, 1.35), t, { p: .3 + clamp(lt / 5) * .6, lit: 1 }); NEIGH.forEach((n, k) => D(ctx, n, 700 + k * 200, XS.gy, 90, { legs: walk(t + k, 5) })); });
shot(91, 'cut', (ctx, lt, t, at) => { crossSection(ctx, XC(t, lt), t, { p: 1, hole: 1, cash: 0, night: 1 }); bigText(ctx, 'ALMOST PERFECT', 960, 140, 110, GOLD, pop(lt, .2)); });
shot(92, 'cut', (ctx, lt, t, at) => { carLot(ctx, XC(t, lt), t); for (let k = 0; k < 3; k++) plainCar(ctx, 400 + k * 560, 900, .55, ['#d8312b', '#2f63c9', '#f2b75a'][k]); bigText(ctx, 'SPENDING IT TOO FAST', 960, 520, 100, REDC, pop(lt, at(WS(92, 'spending')))); });
shot(93, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); D(ctx, BOSS, 960, 960, 440, { arms: think, face: { eyes: 'normal', mouth: 'flat', look: [.3, -.6] } }); bubble(ctx, 960, 260, 'What if we had just waited?', 46, pop(lt, at(WS(93, 'would'))), 0); });
shot(94, 'cut', (ctx, lt, t, at) => { nightBG(ctx, XC(t, lt)); cashHeap(ctx, 960, 1000, 900, 4, 8); bigQ(ctx, 960, 380, 220, AMBER, 1); tag(ctx, 960, 620, 'Tell me in the comments', '#fff', INK, 54 * pop(lt, at(WS(94, 'tell')))); });
shot('end', 'cut', (ctx, lt, t) => endScreen(ctx, lt, t));
finalize();
