// RK Beach, Visakhapatnam — painted from references: Beach Road's promenade curving north along the bay, the INS
// Kursura submarine museum on the sand, the Victory at Sea memorial, statues on pedestals, Kailasagiri hill with its
// white statues and ropeway, the city along the bay. Three depth layers (sky · far · mid) baked once and moved with
// parallax; waves, spray, palms, people (animated on twos), lamps and lightning are live.
const RKV = (() => {
  const LW = 860, LH = 1280, TS = 2;                 // layers are wider than the frame so the camera can pan
  const mk = () => { const c = makeCanvas(LW * TS, LH * TS), g = c.getContext('2d'); g.TS = TS; g.scale(TS, TS); return [c, g]; };
  // the promenade curve, near (bottom-left) to far (at the foot of the hill), and the waterline beside it
  const P = s => [(1 - s) * (1 - s) * 330 + 2 * s * (1 - s) * 300 + s * s * 360, (1 - s) * (1 - s) * 1330 + 2 * s * (1 - s) * 780 + s * s * 642];
  const Q = s => [(1 - s) * (1 - s) * 640 + 2 * s * (1 - s) * 470 + s * s * 410, (1 - s) * (1 - s) * 1330 + 2 * s * (1 - s) * 820 + s * s * 646];
  // ---- sky: a storm shelf rolling in off the sea, rain curtains on the horizon ----
  const [sky, gs] = mk(), r1 = rng(101);
  bigWash(gs, 0, 0, LW, LH, [[0, '#262c35'], [.35, '#3e4752'], [.5, '#6d757b'], [.52, '#a9aca6'], [1, '#bfc0b8']], ['30,36,46', '90,100,112', '150,155,150'], r1, 160);
  for (let k = 0; k < 9; k++) { const y = 230 + k * 18 + Math.sin(k) * 20; for (let i = 0; i < 26; i++) { const x = i * 36 + r1() * 20; blot(gs, x, y + Math.sin(x * .01 + k) * 30, 50 + r1() * 40, k < 5 ? '28,32,40' : '70,78,88', .22); } }
  for (let i = 0; i < 40; i++) { const x = r1() * LW; blot(gs, x, 420 + Math.sin(x * .012) * 30, 40 + r1() * 30, '200,205,205', .18); }        // lit underside of the shelf
  for (let i = 0; i < 14; i++) { const x = 480 + r1() * 380; const g2 = gs.createLinearGradient(0, 440, 0, 640); g2.addColorStop(0, 'rgba(60,68,78,0)'); g2.addColorStop(.3, 'rgba(60,68,78,.25)'); g2.addColorStop(1, 'rgba(60,68,78,0)'); gs.fillStyle = g2; gs.save(); gs.translate(x, 440); gs.transform(1, 0, -.18, 1, 0, 0); gs.fillRect(0, 0, 18 + r1() * 30, 200); gs.restore(); }
  specks(gs, 14000, 0, 0, LW, LH, ['30,36,46', PAPER_RGB], r1);
  // ---- far: Kailasagiri hill with its statues and ropeway, the city along the bay, the sea horizon ----
  const [far, gf] = mk(), r2 = rng(102);
  const sea = handPoly([[300, 636], [LW, 630], [LW, LH], [300, LH]], 1, r2); wash(gf, sea, '#596a70', { dark: '40,55,62', light: '140,160,165', box: [300, 630, LW - 300, 120], n: 30, r: r2 });
  const hill = handPoly([[40, 650], [90, 560], [150, 470], [210, 420], [270, 400], [330, 410], [390, 450], [450, 520], [500, 600], [540, 650]], 3, r2);
  wash(gf, hill, '#3d5a3c', { dark: '28,46,30', light: '96,128,84', box: [40, 390, 500, 260], n: 60, r0: 10, r1: 40, pool: '20,34,22', r: r2 });
  for (let i = 0; i < 180; i++) { const x = 80 + r2() * 440, y = 420 + r2() * 220; const top = 650 - Math.max(0, 250 - Math.abs(x - 290) * .9); if (y > top) { gf.fillStyle = `rgba(${r2() < .5 ? '34,58,34' : '70,100,60'},.55)`; gf.beginPath(); gf.ellipse(x, y, 4 + r2() * 5, 3 + r2() * 4, 0, 0, TAU); gf.fill(); } }   // tree canopy
  ink(gf, hill, 1.6, .75);
  gf.strokeStyle = 'rgba(200,190,170,.35)'; gf.lineWidth = 1; gf.beginPath(); gf.moveTo(140, 600); for (let k = 0; k < 6; k++) gf.lineTo(170 + (k % 2) * 160, 580 - k * 28); gf.stroke();   // the hill road
  // the white statues on the summit and their plinth
  gf.fillStyle = '#f4f0e6'; gf.fillRect(256, 392, 34, 8); ink(gf, rect(256, 392, 34, 8, .3, r2), 1, .7);
  for (const [x, h] of [[264, 30], [281, 26]]) { const s = new Path2D(); s.moveTo(x - 5, 392); s.lineTo(x - 3, 392 - h * .6); s.quadraticCurveTo(x, 392 - h, x + 3, 392 - h * .6); s.lineTo(x + 5, 392); s.closePath(); gf.fillStyle = '#fbf8f0'; gf.fill(s); ink(gf, s, .8, .7); gf.beginPath(); gf.arc(x, 392 - h - 3, 3.4, 0, TAU); gf.fill(); gf.stroke(); }
  blot(gf, 273, 380, 40, '255,240,210', .35);
  // the ropeway: towers down the slope, cable, little cabins
  const rw = [[300, 404], [360, 470], [420, 540], [470, 610]];
  for (const [x, y] of rw) inkLine(gf, [[x, y + 26], [x, y - 6]], 1.4, .8, r2, .2);
  gf.strokeStyle = 'rgba(30,28,34,.7)'; gf.lineWidth = .8; gf.beginPath(); rw.forEach(([x, y], i) => i ? gf.lineTo(x, y - 6) : gf.moveTo(x, y - 6)); gf.stroke();
  for (const [u, c] of [[.25, '#E5432B'], [.55, '#f2c230'], [.8, '#2f8a6a']]) { const i = Math.floor(u * 3), f = u * 3 - i, x = lerp(rw[i][0], rw[i + 1][0], f), y = lerp(rw[i][1], rw[i + 1][1], f) - 6; gf.fillStyle = c; gf.fillRect(x - 4, y + 2, 8, 7); }
  // the city along the bay: towers, apartments, a few domes, warm windows
  for (let i = 0; i < 46; i++) {
    const x = 470 + i * 9 + r2() * 4, y = 646 - (i / 46) * 8, w = 8 + r2() * 12, h = 14 + r2() * (i % 7 === 0 ? 60 : 30);
    const b = rect(x, y - h, w, h, .3, r2); wash(gf, b, ['#c9c2b6', '#b3ad a3'.replace(' ', ''), '#d8d1c4', '#a19b91'][i % 4], { dark: '110,105,95', light: '230,225,215', box: [x, y - h, w, h], n: 2, r: r2 }); ink(gf, b, .6, .5);
    for (let k = 0; k < h / 5; k++) if (r2() < .45) { gf.fillStyle = `rgba(255,${190 + Math.floor(r2() * 40)},120,.9)`; gf.fillRect(x + 1 + r2() * (w - 3), y - h + 2 + k * 5, 1.6, 1.6); }
  }
  specks(gf, 9000, 0, 380, LW, 300, ['30,40,30', PAPER_RGB], r2);
  // ---- mid: Beach Road, the promenade wall and railing, the beach, the submarine, the memorial, statues ----
  const [mid, gm] = mk(), r3 = rng(103);
  const road = new Path2D(); for (let i = 0; i <= 40; i++) { const s = i / 40, [x, y] = P(s); i ? road.lineTo(x, y) : road.moveTo(x, y); } for (let i = 40; i >= 0; i--) { const s = i / 40, [x, y] = P(s), w = lerp(760, 4, Math.pow(s, .7)); road.lineTo(x - w, y + w * .05); } road.closePath();
  wash(gm, road, '#2b2e34', { dark: '14,15,18', light: '90,96,108', box: [-700, 620, 1100, 720], n: 70, r: r3 });
  for (let i = 0; i < 18; i++) { const s = Math.pow(i / 18, .8), [x, y] = P(s), w = lerp(560, 4, Math.pow(s, .7)); const cx = x - w * .45, len = lerp(60, 2, s); gm.strokeStyle = 'rgba(235,230,220,.85)'; gm.lineWidth = lerp(5, .4, s); gm.beginPath(); gm.moveTo(cx, y); gm.lineTo(cx + len * .3, y - len); gm.stroke(); }
  const beach = new Path2D(); for (let i = 0; i <= 40; i++) { const [x, y] = P(i / 40); i ? beach.lineTo(x, y) : beach.moveTo(x, y); } for (let i = 40; i >= 0; i--) { const [x, y] = Q(i / 40); beach.lineTo(x, y); } beach.closePath();
  wash(gm, beach, '#c8b48a', { dark: '150,130,95', light: '235,222,190', box: [-60, 640, 540, 690], n: 60, r: r3 });
  for (const s0 of [.08, .2, .34, .5]) for (let j = 0; j < 5; j++) { const s = s0 + j * .012, [x, y] = Q(s), sz = lerp(30, 2, s) * (.6 + r3() * .7), cx = x - 6 - r3() * 20 * (1 - s); const rk = handPoly([[cx - sz, y + sz * .3], [cx - sz * .6, y - sz * .55], [cx + sz * .2, y - sz * .7], [cx + sz, y - sz * .1], [cx + sz * .8, y + sz * .35]], sz * .12, r3); wash(gm, rk, '#5e5953', { dark: '40,36,34', light: '140,135,128', box: [cx - sz, y - sz, sz * 2, sz * 1.4], n: 4, r: r3 }); ink(gm, rk, 1, .8); }   // rock clusters at the waterline
  // the promenade wall along the beach side of the road
  const wall = new Path2D(); for (let i = 0; i <= 40; i++) { const s = i / 40, [x, y] = P(s); i ? wall.lineTo(x, y) : wall.moveTo(x, y); } for (let i = 40; i >= 0; i--) { const s = i / 40, [x, y] = P(s), h = lerp(46, .6, Math.pow(s, .7)); wall.lineTo(x + h * .15, y + h); } wall.closePath();
  wash(gm, wall, '#a39b8e', { dark: '110,104,94', light: '200,195,185', box: [-60, 640, 460, 740], n: 20, r: r3 }); ink(gm, wall, 1, .6);
  // INS Kursura on its cradle on the sand
  gm.save(); gm.translate(470, 880); gm.rotate(-.06); gm.scale(.95, .95); const S = 1;
  const hull = new Path2D(); hull.moveTo(-150, 0); hull.quadraticCurveTo(-158, -22, -120, -30); hull.lineTo(110, -32); hull.quadraticCurveTo(160, -26, 172, -12); hull.quadraticCurveTo(160, 6, 120, 8); hull.lineTo(-120, 8); hull.closePath();
  wash(gm, hull, '#2c3036', { dark: '14,16,20', light: '90,96,104', box: [-160, -40, 340, 50], n: 18, r: r3 }); ink(gm, hull, 1.6, .9);
  gm.strokeStyle = 'rgba(220,225,230,.35)'; gm.lineWidth = 2; gm.beginPath(); gm.moveTo(-120, -24); gm.lineTo(110, -26); gm.stroke();
  const sail = handPoly([[-20, -32], [-14, -62], [36, -64], [48, -32]], .5, r3); wash(gm, sail, '#33373e', { dark: '16,18,22', light: '100,106,114', box: [-20, -66, 70, 36], n: 6, r: r3 }); ink(gm, sail, 1.4, .9);
  gm.fillStyle = '#f2efe6'; gm.font = '700 11px Geist, sans-serif'; gm.fillText('S20', 4, -42);
  for (const x of [-100, -40, 40, 100]) { gm.fillStyle = '#9a958c'; gm.fillRect(x - 10, 6, 20, 22); ink(gm, rect(x - 10, 6, 20, 22, .2, r3), 1, .6); }
  gm.strokeStyle = 'rgba(200,200,200,.8)'; gm.lineWidth = 1; gm.beginPath(); gm.moveTo(-60, -32); gm.lineTo(-60, -44); gm.lineTo(80, -46); gm.lineTo(80, -32); gm.stroke();
  gm.restore();
  // Victory at Sea memorial: a white pillar on a stepped base, by the road
  { const x = 250, y = 800; gm.fillStyle = '#ece6d9'; const pl = handPoly([[x - 6, y], [x - 3, y - 110], [x + 3, y - 110], [x + 6, y]], .4, r3); gm.fill(pl); ink(gm, pl, 1.2, .8); for (let k = 0; k < 3; k++) { const b = rect(x - 16 + k * 4, y + k * -4 + 4, 32 - k * 8, 5, .2, r3); gm.fill(b); ink(gm, b, .8, .7); } blot(gm, x, y - 110, 18, '255,240,200', .5); }
  // statues on pedestals along the promenade
  for (const s of [.18, .3, .52, .66]) { const [x, y] = P(s), h = lerp(70, 6, Math.pow(s, .7)); gm.fillStyle = '#6b5b4a'; gm.fillRect(x - h * .12 - 4, y - h * .25, h * .24, h * .25); const f = new Path2D(); f.moveTo(x - h * .06 - 4, y - h * .25); f.lineTo(x - h * .04 - 4, y - h * .8); f.arc(x - 4, y - h * .86, h * .06, 0, TAU); f.lineTo(x + h * .06 - 4, y - h * .25); gm.fillStyle = '#4a4036'; gm.fill(f); ink(gm, f, .8, .7); }
  specks(gm, 16000, -60, 620, LW, 700, ['30,30,34', PAPER_RGB], r3);
  return { sky, far, mid, LW, LH, P, Q };
})();
// a person in a raincoat, drawn in ink and wash; walk cycle animated on twos (12 poses a second)
function walker(x, y, h, t, col, dir = 1, umbrella = false, seed = 1) {
  const tt = Math.floor(t * 12) / 12, ph = tt * 6 + seed, sw = Math.sin(ph) * .5;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * h / 100, h / 100);
  ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(${INK},.9)`;
  for (const s of [-1, 1]) { ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(s * sw * 22, -4); ctx.stroke(); ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = `rgba(${INK},.9)`; }
  const coat = new Path2D(); coat.moveTo(-14, -88); coat.quadraticCurveTo(-20, -60, -16, -40); coat.lineTo(16, -40); coat.quadraticCurveTo(20, -60, 14, -88); coat.closePath();
  ctx.fillStyle = col; ctx.fill(coat); ctx.lineWidth = 2.5; ctx.stroke(coat); blot(ctx, -5, -74, 12, '255,255,255', .25);
  ctx.fillStyle = '#c98a62'; ctx.beginPath(); ctx.arc(0, -98, 10, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -101, 10.5, Math.PI, TAU); ctx.fill();
  if (umbrella) { ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, -80); ctx.lineTo(18 + sw * 4, -132); ctx.stroke(); const u = new Path2D(); u.moveTo(-26 + sw * 4, -124); u.quadraticCurveTo(18 + sw * 4, -170, 62 + sw * 4, -124); u.closePath(); ctx.fillStyle = '#c43c2c'; ctx.fill(u); ctx.stroke(u); }
  else { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-10, -84); ctx.lineTo(-10 - sw * 18, -56); ctx.moveTo(10, -84); ctx.lineTo(10 + sw * 18, -56); ctx.stroke(); }
  ctx.restore();
}
function rkScene(u, len) {
  const k = clamp(u / len), push = 1 + .08 * E.inOut(k), pan = 40 * E.inOut(k);    // slow 8% push-in and a gentle pan along the bay
  const lay = (img, f) => { ctx.setTransform(K * push, 0, 0, K * push, K * (W / 2 - (W / 2 + pan * f) * push) , K * (H / 2 - H / 2 * push)); ctx.drawImage(img, -70, 0, RKV.LW, RKV.LH); };
  lay(RKV.sky, .2);
  const fl = Math.max(0, Math.sin(u * 2.1) * Math.sin(u * 7.3)) > .82 ? 1 : 0;   // lightning
  if (fl) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(160,170,200,.35)'; ctx.fillRect(-200, -200, 2000, 900); ctx.strokeStyle = 'rgba(240,240,255,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); let x = 640, y = 300; ctx.moveTo(x, y); for (let i = 0; i < 8; i++) { x += (hash(i + Math.floor(u)) - .5) * 40; y += 40; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
  lay(RKV.far, .5);
  // the sea: swells rolling in to the beach, breaking white along the waterline
  ctx.save(); const sea = new Path2D(); sea.moveTo(300, 638); sea.lineTo(1000, 630); sea.lineTo(1000, 1400); sea.lineTo(260, 1400); for (let i = 40; i >= 0; i--) { const [x, y] = RKV.Q(i / 40); sea.lineTo(x, y); } sea.closePath();
  ctx.clip(sea);
  const lg = ctx.createLinearGradient(0, 640, 0, 1330); lg.addColorStop(0, '#6c7b80'); lg.addColorStop(.5, '#40535a'); lg.addColorStop(1, '#2a3b42'); ctx.fillStyle = lg; ctx.fillRect(260, 630, 800, 760);
  for (let row = 0; row < 26; row++) {
    const q = Math.pow(((row + (u * .28) % 1) / 26), 1.9), y = lerp(642, 1380, q), amp = lerp(.6, 34, q);
    const wave = x => y + Math.sin(x * .02 / (q + .25) + u * 1.9 + row * 1.7) * amp * .3 + Math.sin(x * .05 / (q + .3) - u * 1.3 + row) * amp * .12;
    ctx.beginPath(); ctx.moveTo(260, wave(260)); for (let x = 266; x <= 1060; x += 6) ctx.lineTo(x, wave(x)); ctx.lineTo(1060, y + amp * 2); ctx.lineTo(260, y + amp * 2); ctx.closePath();
    ctx.fillStyle = `rgba(${row % 2 ? '30,48,56' : '70,92,98'},${.18 + q * .12})`; ctx.fill();
    ctx.lineCap = 'round';
    for (let x = 260 + (row * 37) % 40; x < 1060; x += lerp(14, 90, q)) { if (hash(x * .13 + row) < .45) continue; const len = lerp(4, 70, q) * (.4 + hash(x + row)); ctx.strokeStyle = `rgba(240,245,246,${.25 + q * .6})`; ctx.lineWidth = .6 + q * 4; ctx.beginPath(); ctx.moveTo(x, wave(x)); ctx.lineTo(x + len, wave(x + len)); ctx.stroke(); }
  }
  for (let i = 0; i < 60; i++) { const s = hash(i * 3.3), [x, y] = RKV.Q(s), ph = (u * .5 + hash(i)) % 1, d = (1 - s); const fx = x + 8 + hash(i + 2) * 60 * d, fy = y - ph * 30 * d; blot(ctx, fx, fy, lerp(60, 5, s) * (.4 + ph * .8), '246,248,248', .75 * (1 - ph * .8)); }
  for (let i = 0; i < 90; i++) { const s = hash(i * 7.7), [x, y] = RKV.Q(s), d = 1 - s; ctx.fillStyle = `rgba(250,252,252,${.55 * hash(i + 4)})`; ctx.beginPath(); ctx.arc(x + hash(i + 1) * 90 * d, y - hash(i + 3) * 18 * d - ((u * 40 * d + i) % (24 * d + 1)), 1 + 3 * d * hash(i + 6), 0, TAU); ctx.fill(); }
  ctx.restore();
  lay(RKV.mid, .9);
  // spray bursting over the promenade wall
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const s = hash(i * 1.7) * .6, [x, y] = RKV.P(s), ph = (u * .45 + hash(i + 5)) % 1; blot(ctx, x + 20 - ph * 60 * (1 - s), y - ph * 160 * (1 - s) + ph * ph * 120 * (1 - s), lerp(40, 6, s) * (1 - ph * .4), '200,210,215', .35 * (1 - ph)); }
  ctx.restore();
  // railings, lamps (light adds), palms bending, people
  const PP = s => { const [x, y] = RKV.P(s); return [x, y]; };
  ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const s = Math.pow(i / 40, .9), [x, y] = PP(s), h = lerp(40, 1.2, Math.pow(s, .7)); ctx.fillStyle = '#2f6fb0'; ctx.fillRect(x - h * .06, y - h, h * .12, h); }
  ctx.strokeStyle = 'rgba(210,215,220,.9)'; for (const f of [.85, .5]) { ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const s = Math.pow(i / 40, .9), [x, y] = PP(s), h = lerp(40, 1.2, Math.pow(s, .7)); i ? ctx.lineTo(x, y - h * f) : ctx.moveTo(x, y - h * f); } ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const s = Math.pow((i + .5) / 9, 1.1), [x, y] = PP(s), w = lerp(760, 4, Math.pow(s, .7)), lx = x - w * .06, h = lerp(330, 6, Math.pow(s, .7)); ctx.strokeStyle = `rgba(${INK},.9)`; ctx.lineWidth = lerp(5, .5, s); ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y - h); ctx.lineTo(lx - h * .16, y - h - h * .03); ctx.moveTo(lx, y - h); ctx.lineTo(lx + h * .16, y - h - h * .03); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const d of [-1, 1]) blot(ctx, lx + d * h * .16, y - h - h * .02, lerp(50, 5, s), '255,190,110', .7); ctx.restore(); }
  for (let i = 0; i < 7; i++) { const s = Math.pow((i + .3) / 7, 1.2), [x, y] = PP(s), w = lerp(760, 4, Math.pow(s, .7)); palm(ctx, x - w * .5, y + 6, lerp(430, 10, Math.pow(s, .7)), lerp(70, 2, s), .65 + .35 * Math.sin(u * 2.6 + i), lerp(1.6, .05, Math.pow(s, .6)), i + 200); }
  walker(230, 1150, 150, u, '#f2c230', -1, true, 1); walker(150, 1010, 96, u + .3, '#2f8a6a', 1, false, 2); walker(262, 880, 58, u + .7, '#c43c2c', -1, true, 3);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
