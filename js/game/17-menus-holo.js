const HOLO = (() => {
  const c = document.getElementById('homeCv'); let tutIn = 0, smooth = 0, homeFade = 1, st0 = null, hm0 = null, flA = 0, expL = 0, g = c.getContext('2d'), off = null, blink = 0, bt = 2, raf = 0, t0 = 0, mode = 'idle', mt = 0, fall = 0, fv = 0, rise = 0, done = null;
  const flick = () => mode === 'play' && mt < 0.75 ? (Math.sin(mt*90) + Math.sin(mt*53) > 0.2 ? 1 : 0.12) * (1 - mt/0.9) : mode === 'play' ? 0 : 1;
  function square(cx, cy, side, alpha){   // a perfect square seen from above at an angle, like one chessboard tile
    const yaw = rad(-28), k = 0.42, th = side*0.12, R2 = side/2, N = 4;
    const P = (u, v) => { const x = u*Math.cos(yaw) - v*Math.sin(yaw), z = u*Math.sin(yaw) + v*Math.cos(yaw); return [cx + x, cy + z*k]; };
    const C = [P(-R2,-R2), P(R2,-R2), P(R2,R2), P(-R2,R2)];
    const line = (a, b) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
    const mix = (a, b, f) => [a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f];
    g.save(); g.globalAlpha = alpha; g.lineJoin = 'round';
    g.shadowColor = 'rgba(70,220,255,.95)'; g.shadowBlur = side*0.06;
    // side walls (the two edges nearest the viewer), gridded too
    const wall = (a, b) => { const a2 = [a[0], a[1] + th], b2 = [b[0], b[1] + th];
      g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...b2); g.lineTo(...a2); g.closePath(); g.fillStyle = 'rgba(40,190,255,.10)'; g.fill();
      g.strokeStyle = 'rgba(150,240,255,.6)'; g.lineWidth = 1;
      for (let i = 1; i < N; i++) line(mix(a, b, i/N), mix(a2, b2, i/N));
      line(mix(a, a2, 0.5), mix(b, b2, 0.5));
      g.strokeStyle = 'rgba(180,248,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...b2); g.lineTo(...a2); g.closePath(); g.stroke(); };
    wall(C[0], C[3]); wall(C[3], C[2]); wall(C[2], C[1]);
    // top face
    g.beginPath(); C.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
    const gr = g.createLinearGradient(C[0][0], C[0][1], C[2][0], C[2][1]); gr.addColorStop(0, 'rgba(60,200,255,.07)'); gr.addColorStop(1, 'rgba(60,220,255,.22)');
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(150,240,255,.75)'; g.lineWidth = 1;
    for (let i = 1; i < N; i++) { const f = -R2 + side*i/N; line(P(f, -R2), P(f, R2)); line(P(-R2, f), P(R2, f)); }
    g.strokeStyle = 'rgba(190,250,255,1)'; g.lineWidth = 2.2; g.beginPath(); C.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke();
    g.strokeStyle = 'rgba(180,248,255,.8)'; g.lineWidth = 1.6; line([C[0][0], C[0][1] + th], [C[1][0], C[1][1] + th]);   // bottom back edge, seen through the glass top
    g.restore();
  }
  function floorGrid(cx, cy, side, alpha, ts){   // floor that breathes in and out, a new pattern each time (tile grid, checkerboard, big blocks), rippling in slow 3D waves, still under his square
    const t = ts/1000, PER = 5, idx = Math.floor(t/PER) % 3, ph = (t % PER)/PER;
    const env = ph < 0.25 ? ph/0.25 : ph > 0.75 ? (1 - ph)/0.25 : 1, e = env*env*(3 - 2*env);
    const yaw = rad(-28 + (idx === 2 ? 90 : 0)), k = 0.42, th = side*0.12, y0 = cy + th, N = 9, R = side*N, A = 0.4*alpha*e;
    const wave = (u, v) => { const d = Math.hypot(u, v), m = Math.min(1, Math.max(0, (d - side*0.9)/(side*1.6))); const mm = m*m*(3 - 2*m);
      return mm*side*0.16*(Math.sin(d/side*1.7 - t*1.6) + 0.5*Math.sin(u/side*0.9 + t*1.1)); };
    const P = (u, v) => { const x = u*Math.cos(yaw) - v*Math.sin(yaw), z = u*Math.sin(yaw) + v*Math.cos(yaw); return [cx + x, y0 + z*k - wave(u, v)]; };
    const fade = (u, v) => { const d = Math.hypot(u, v)/R; return Math.max(0, 1 - d)**2*(d < 0.07 ? d/0.07 : 1); };
    g.save(); g.lineWidth = Math.max(1, side*0.008); g.lineCap = 'round';
    const seg = (u0, v0, u1, v1, m = 1) => { const n = 54; let prev = P(u0, v0); for (let i = 1; i <= n; i++) { const f = i/n, u = u0 + (u1 - u0)*f, v = v0 + (v1 - v0)*f, cur = P(u, v);
        const fd = fade(u, v), lift = 1 + wave(u, v)/(side*0.16)*0.35;
        if (fd > 0.01) { g.strokeStyle = `rgba(90,215,255,${Math.min(1, A*fd*lift*m)})`; g.beginPath(); g.moveTo(...prev); g.lineTo(...cur); g.stroke(); } prev = cur; } };
    if (idx === 1) {   // checkerboard: each lit square bends with the wave
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { if ((i + j) & 1) continue; const u = (i + 0.5)*side, v = (j + 0.5)*side, fd = fade(u, v); if (fd <= 0.02) continue;
        const lift = 1 + wave(u, v)/(side*0.16)*0.35; g.fillStyle = `rgba(70,200,255,${A*0.42*fd*lift})`; g.beginPath();
        const h = side/2, pts = [[-h,-h],[0,-h],[h,-h],[h,0],[h,h],[0,h],[-h,h],[-h,0]]; pts.forEach(([du, dv], q) => { const pt = P(u + du, v + dv); q ? g.lineTo(...pt) : g.moveTo(...pt); }); g.closePath(); g.fill(); } }
    else if (idx === 2) { for (let i = -3; i <= 3; i++) { const q = (i + 0.5)*side*3; seg(q, -R, q, R, 2.4); seg(-R, q, R, q, 2.4); } for (let i = -N; i <= N; i++) { const q = (i + 0.5)*side; seg(q, -R, q, R, 0.35); seg(-R, q, R, q, 0.35); } }
    else { for (let i = -N; i <= N; i++) { const q = (i + 0.5)*side; seg(q, -R, q, R); seg(-R, q, R, q); } }
    g.restore(); }
  function scanRing(cx, ny, side, s, alpha, ts, back){   // a thin ring that sweeps up and down around him now and then, like a body scan; back half behind him, front half over him
    const t = ts/1000, PER = 5.2, q = (t + 1) % PER, D = 2.2; if (back) { if (q < (scanRing.q ?? 99) && homeFade > 0.5) if (window.__skfx) window.__skfx.play('hscan'); if (q >= D/2 && (scanRing.q ?? 99) < D/2 && homeFade > 0.5) if (window.__skfx) window.__skfx.play('hscanR'); scanRing.q = q; }   /* R3 going up, R3 reversed coming down */   /* R3 as each sweep begins */ if (q > D) return;
    const p = q/D, up = p < 0.5 ? p*2 : 2 - p*2, e = up*up*(3 - 2*up), top = 200*s, y = ny - top*e;
    const a = alpha*Math.min(1, q/0.2, (D - q)/0.2), r = side*0.36, k = 0.38;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const arc = (w, al) => { g.lineWidth = w; g.strokeStyle = `rgba(140,240,255,${al})`; g.beginPath(); back ? g.ellipse(cx, y, r, r*k, 0, Math.PI, Math.PI*2) : g.ellipse(cx, y, r, r*k, 0, 0, Math.PI); g.stroke(); };
    if (back) { arc(side*0.03, 0.10*a); arc(side*0.012, 0.32*a); }
    else { arc(side*0.05, 0.14*a); arc(side*0.022, 0.55*a); arc(side*0.008, 0.95*a);
      const sh = g.createLinearGradient(0, y, 0, y + (e > 0.02 ? side*0.18 : 0) + 1); sh.addColorStop(0, `rgba(120,230,255,${0.16*a})`); sh.addColorStop(1, 'rgba(120,230,255,0)');   // faint trail behind the moving ring
      g.fillStyle = sh; g.beginPath(); g.ellipse(cx, y + side*0.05, r*0.98, r*k*0.98 + side*0.05, 0, 0, Math.PI); g.fill(); }
    g.restore(); }
  function wideFace(){   /* Dec 1: wide eyes with the mouth still closed: his calm face with the eyes and brows from his shocked face (both from his own art), lined up and feathered in */
    if (img.h_wide) return true; const N = img.h_neutral, K = img.h_shock; if (!N || !K || !N.naturalWidth || !K.naturalWidth) return false;
    const w = N.naturalWidth, h = N.naturalHeight, c = document.createElement('canvas'), t = document.createElement('canvas'); c.width = t.width = w; c.height = t.height = h;
    const q = t.getContext('2d'), cx = 0.675*w, cy = 0.45*h, rx = 0.155*w; q.drawImage(K, -2*w/249, 7*h/281, K.naturalWidth*w/249, K.naturalHeight*w/249);
    q.globalCompositeOperation = 'destination-in'; q.translate(cx, cy); q.scale(1, 0.085/0.155); const gr = q.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, '#000'); gr.addColorStop(0.62, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(-rx, -rx, rx*2, rx*2);
    const g2 = c.getContext('2d'); g2.drawImage(N, 0, 0); g2.globalCompositeOperation = 'source-atop'; g2.drawImage(t, 0, 0);
    img.h_wide = c; P.h_wide = P.h_neutral; return true; }
  function draw(ts){
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth*dpr), H = Math.round(innerHeight*dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }   /* Nov 23: only resize when the size really changes (resizing every frame reallocated the canvas and stuttered) */
    const dt = Math.min(0.05, (ts - (t0 || ts))/1000); t0 = ts; mt += dt;
    g.clearRect(0, 0, W, H);
    const s = H*ZOOM/WORLD_H, bob = Math.sin(ts/700)*6*dpr;          // same world scale as in the level, so Naje is his in-game size
    const side = 115*s;                                              // one chess square for him to stand on
    let cy = H*0.6 + bob; const cy0 = cy;   // the floor stays put at the resting height
    if (mode === 'tut') { if (expL <= 0) rise += dt; cy -= Math.pow(rise, 2.2)*H*1.6; if (cy < -H*0.4 && done) { const f = done; done = null; f(); } }
    const a = flick();
    flA = mode === 'idle' ? Math.min(1, flA + dt/0.4) : Math.max(0, flA - dt/0.45);   // floor fades out the moment he heads off
    if (flA > 0.01) floorGrid(W/2, cy0, side, flA, ts);
    if (a > 0) square(W/2, cy, side, a);
    let ny = cy;
    const FT = window.__NEW ? 0.75 : 0.85;   /* Dec 1: the tile is fully gone at 0.75 s: he drops right then, no hanging in the air */
    if (mode === 'play' && mt > FT) { fv += 1100*s*dt; /* real gravity for a body his size */ fall += fv*dt; ny += fall; if (ny > H + 300*s && done) { const f = done; done = null; f(); } }
    // Naje: borrow the game's own puppet drawing, lit by the hologram under him
    bt -= dt; if (bt <= 0) { blink = 0.13; bt = 2.4 + Math.random()*3.2; } blink = Math.max(0, blink - dt);
    const DV = !!window.__NEW, falling = mode === 'play' && mt > FT, startled = mode === 'play' && mt > (DV ? 0.1 : 0.2) && mt <= FT, rising = mode === 'tut', fa = falling ? mt - FT : 0;
    const keep = {vx: S.vx, gnd: S.gnd, y: S.y, fy: S.fy, atk: S.atk, combo: S.combo, face: S.face, broke: S.broke, pre: S.pre, db: S.db, blink: S.blink, hurt: S.hurt, ab: S.ab, panic: S.panic, rb: S.rb, drop: S.drop, land: S.land, vy: S.vy, phase: S.phase, panicT: S.panicT, shake: S.shake, plat: S.plat, jm: S.jm, hitstop: S.hitstop, chew: S.chew, atkType: S.atkType};
    Object.assign(S, {rb: 0, drop: null, land: 0, vy: 0, phase: 0, panicT: 0, shake: 0, plat: null, jm: 0, hitstop: 0, chew: 0});   // a clean standing pose, whatever he was doing in the level when you left it
    Object.assign(S, {vx: 0, gnd: !falling || (DV && fa < 0.05), y: falling ? (DV ? Math.min(40, fa*320) : 40) : 0, fy: falling ? (DV ? Math.min(80, fa*640) : 80) : 0, atk: 0, combo: null, face: 1, broke: 0, pre: 0,
      db: rising ? Math.min(0.5, rise*3) : startled && !DV ? 0.18 : 0, blink: DV && startled ? 0 : blink, hurt: startled && !DV ? 0.2 : 0, ab: falling ? Math.min(1, fa*(DV ? 2.8 : 2.2)) : 0, panic: 0});   /* Dec 1 (test): while the tile flickers he only goes wide-eyed; the body reacts once it's gone */   // falling: arms drift up as he drops, no flailing
    FACE_OVR = DV && startled && wideFace() ? 'h_wide' : falling || startled || (rising && rise < 0.35) ? 'h_shock' : null;
    if (!off) off = document.createElement('canvas');
    if (off.width !== W || off.height !== H) { off.width = W; off.height = H; } const o = off.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, W, H);
    const main = ctx; ctx = o;
    const ft = fa, br = Math.sin(ts/1150), sway = rad(0.7*Math.sin(ts/1900)*(falling ? 0 : 1) - Math.min(7, ft*ft*18));   // real drop: stays upright, slowly tips back as he falls
    { if (hm0 == null) hm0 = ts; if (!pupReady()) { st0 = ts; smooth = 0; hm0 = ts; } else if (st0 == null || (smooth < 3 && ts - hm0 < 300)) { st0 = ts; smooth = dt < 0.034 && dt > 0 ? smooth + 1 : 0; } else if (smooth < 3) smooth = 3;   /* Nov 23: the clock waits for his parts, not a fixed delay */   /* (never wait more than about half a second for smooth frames: while the art is still loading the phone can stutter for a while) */   /* Nov 22: the clock only starts once frames are coming smoothly, so the opening never stutters */
      const et = (ts - st0)/1000, FIN = 0.3, IN = 0.85, P2 = 6.5, q = et < IN ? 9 : ((et - IN + 1.3) % P2); if (mode === 'idle' && homeFade > 0.5 && q < (draw.q ?? 99) && (draw.q ?? 99) < P2) if (window.__skfx) window.__skfx.play('hsep'); if (mode === 'idle' && homeFade > 0.5 && q >= 1.05 && (draw.q ?? 99) < 1.05) if (window.__skfx) window.__skfx.play('hjoin'); draw.q = q;   /* J21 as they snap back together */   /* J7 as his parts separate */ homeFade = tutIn ? 1 : smooth < 3 ? 0 : Math.min(1, et/FIN); if (tutIn && et >= 0.3 && !draw.tj) { draw.tj = 1; if (window.__skfx) window.__skfx.play('hjoin'); } if (!tutIn) draw.tj = 0; if (tutIn && et > 1.2) tutIn = 0;   /* Nov 23: he arrives in pieces: the parts fade in spread apart, then snap together */   /* he fades in whole, then goes straight into a body separation */
      EXP = mode === 'idle' ? et < IN ? (et < 0.3 ? 1 : et < 0.75 ? 1 - Math.pow((et - 0.3)/0.45, 2)*(3 - 2*(et - 0.3)/0.45) : -0.06*Math.sin((et - 0.75)/0.1*Math.PI)) : (q < 0.7 ? 1 - Math.pow(1 - q/0.7, 3) : q < 1.05 ? 1 : q < 1.2 ? 1 - (q - 1.05)/0.15 : q < 1.3 ? -0.06*Math.sin((q - 1.2)/0.1*Math.PI) : 0) : 0;   /* opens already apart, pieces glide back together as the camera lands, then the regular cycle */ if (Math.abs(EXP) < 0.003) EXP = 0; if (mode !== 'idle') EXP = expL = Math.max(0, expL - dt/0.14); else expL = Math.max(0, EXP); if (window.__EXPF != null) EXP = window.__EXPF; }
    try { o.save(); o.translate(W/2, ny); o.rotate(sway); o.scale(s, s*(1 + 0.006*br)); o.scale(CHAR_SCALE, CHAR_SCALE); drawPuppet(); o.restore(); } catch (e) { o.restore(); } EXP = 0;
    ctx = main; Object.assign(S, keep); FACE_OVR = null;
    // light him like he's standing in the dark over a glowing tile: shadowed overall, cyan glow rising from his feet
    const hh = 190*s;
    o.globalCompositeOperation = 'source-atop';
    o.fillStyle = 'rgba(4,10,24,.42)'; o.fillRect(0, 0, W, H);
    const lit = a > 0 ? a : 0, lg = o.createLinearGradient(0, ny, 0, ny - hh);
    lg.addColorStop(0, `rgba(90,225,255,${0.55*lit})`); lg.addColorStop(0.35, `rgba(60,200,255,${0.22*lit})`); lg.addColorStop(1, 'rgba(60,200,255,0)');
    o.fillStyle = lg; o.fillRect(0, ny - hh, W, hh + 70*s);
    o.globalCompositeOperation = 'source-over';
    if (a > 0 && mode === 'idle') scanRing(W/2, ny, side, s, a, ts, true);
    g.globalAlpha = mode === 'idle' ? homeFade : 1; g.drawImage(off, 0, 0); g.globalAlpha = 1;
    if (a > 0 && mode === 'idle') scanRing(W/2, ny, side, s, a, ts, false);
    raf = requestAnimationFrame(draw);
  }
  return {
    start(){ st0 = null; hm0 = null; smooth = 0; homeFade = 0; mode = 'idle'; mt = 0; fall = 0; fv = 0; rise = 0; done = null; tutIn = 0;
      if (window.__homeFromTut) { window.__homeFromTut = 0; tutIn = 1; st0 = hm0 = performance.now(); smooth = 3; homeFade = 1; }   /* Nov 25: straight in from the tutorial: no fade, no zoom, parts already apart */
      cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); },
    stop(){ cancelAnimationFrame(raf); raf = 0; },
    go(m, cb){ mode = m; mt = 0; rise = 0; fall = 0; fv = 0; done = cb; if (m === 'tut') if (window.__skfx) window.__skfx.play('hrise'); if (m === 'play') { if (window.__skfx) window.__skfx.play('hevap'); setTimeout(() => { if (mode === 'play') if (window.__skfx) window.__skfx.play('hfall'); }, window.__NEW ? 750 : 850); } },   /* E14 as the tile flickers out, F15 as he drops */   /* U7 as the tile rises; F7 as he drops */
  };
})();
const beginLevel = (i, faded) => { setupLevel(i); document.getElementById('intro').style.display = 'none';
  // tutorial: keep the black menu up until the level has been drawn (in black) a few times, so the last level never flashes through
  if (LEVELS[i].tutorial) { let n = 0; const w = () => (++n < 4 ? requestAnimationFrame(w) : window.homeOff && homeOff()); requestAnimationFrame(w); S.bubble = null; }
  else if (!faded) window.homeOff && homeOff();
  S.walkIn = true; S.started = true; S.drop = null;
  CASHA = null; introClear(); if (L.tutorial) tutStart(); else if (L.boss) { bossBegin(); GAME.hold = 0; S.walkIn = false; S.x = BOSS.L + 95; S.maxX = S.x; S.drop = {t: 0, hold: !!faded}; S.y = -DROP.H; S.camX = undefined; } else { GAME.hold = dayCard(); S.walkIn = false; S.x = START_X; S.maxX = S.x; S.drop = {t: 0, hold: !!faded}; S.y = -DROP.H; S.camX = undefined; } };
function fadeToLevel(i){   /* menu -> black -> level: the level is built and drawn under solid black before any of it shows */ window.__koMus = null; window.__koCut = 1; window.__lvT0 = performance.now(); if (PAUSED) setPause(false);   /* Nov 25: a level never opens paused */
  const f = document.getElementById('fade'); f.style.transition = 'none'; f.style.opacity = 1; f.style.display = 'block';
  beginLevel(i, true); let n = 0;
  SKT = SKATE_GO; SKATE_GO = false; chaseReset(CHASE_GO); CHASE_GO = false; KICK_HIDE = 0; KICK_GLOW = 0; BSQ = null;
  if (SKT) { const g = gaps.find(q => q.skate);
    introClear(); S.drop = null; S.walkIn = false; S.bubble = null; S.y = 0; S.vy = 0; S.gnd = true; S.cond = 100; demons.length = 0; END_X = 1e9;
    if (g && !CHS.on) window.__tp(window.__NEW && GOLEM_TEST === 'poles' ? START_X + 100 : g.skate.board - 420);   /* Dec 1 (editor version): the pole test street starts at its beginning: 4 poles on foot, then the board */
    if (CHS.on && L.standing) { CHS.st = 'seq'; CUST = {x: S.x + 330, ph: 0, walking: false, static: true}; startEnding(); if (S.end) S.end.boss = true; } }   /* boss chase: it opens at the buyer, waiting for the tap to confirm */
  if (SALE_JUMP != null) { const c = SALE_JUMP; SALE_JUMP = null;   /* skip the level: drop Naje right at the buyer with the kicks in the chosen shape */
    introClear(); SALE_BOSS = false; S.drop = null; S.y = 0; S.vy = 0; S.gnd = true; S.cond = c; S.lvT = 1e9; demons.length = 0; window.__tp(endTrigger() - 40); startEnding(); }
  const w = () => { if (++n < 6) return requestAnimationFrame(w); window.homeOff && homeOff(); f.style.transition = 'opacity .7s ease'; f.style.opacity = 0; { const d = S.drop; if (d) { const lead = 1500, ms = Math.max((GAME.hold || 0)*1000, lead);   /* (he waits at least 1.5 s so the whole rush can build first) */ d.snd = 1;   /* F16 starts 1.5 s before he appears, so its whole build-up plays and it peaks as he lands */
      const go = () => window.__skfx && window.__skfx.play('lfall', Math.max(0, lead - ms)/1000); if (ms > lead) INTRO_T.push(setTimeout(go, ms - lead)); else go();
      INTRO_T.push(setTimeout(() => { d.hold = false; }, ms)); } } setTimeout(() => { f.style.display = 'none'; }, 750); };
  requestAnimationFrame(w); }
document.getElementById('hPlay').addEventListener('click', () => { const h = document.getElementById('home'); if (h.classList.contains('busy')) return;
  if (window.__DEV) document.getElementById('playPick').classList.add('on'); else if (window.__playPickMode) window.__playPickMode(); else document.querySelector('#playPick span[data-n]').click(); });   /* editor tools: pick a level first; players: Play starts a normal game */
document.querySelectorAll('#playPick span').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const h = document.getElementById('home'); if (h.classList.contains('busy')) return;
  GOLEM_TEST = false; GAME.on = false; CH_PICKN = null; window.__VC = false;   /* Nov 23: every pick from this menu starts a fresh run at the chosen level number */
  if (b.dataset.golem || b.dataset.en) {   /* test: St Pete, a normal run, and every enemy on foot is the Trash Golem */
    document.getElementById('playPick').classList.remove('on'); h.classList.add('busy'); GAME.on = false; TOD_PICK = null; PICK_BUYER = SALE_JUMP = null; GOLEM_TEST = b.dataset.en || 'golem'; SKATE_GO = true; if (b.dataset.cr) { window.__VC = true; SKATE_GO = false; }   /* the skate-practice street: no craters */
    const lv = LEVELS.findIndex(l => (l.theme || 'day') === 'beach' && !l.tutorial); HOLO.go('play', () => { fadeToLevel(lv); spawnT = 2; }); return; }
  if (b.dataset.skate) {   /* skate practice: St Pete, straight to the board, no demons, no buyer at the end */
    document.getElementById('playPick').classList.remove('on'); h.classList.add('busy'); GAME.on = false; TOD_PICK = null; PICK_BUYER = SALE_JUMP = null; SKATE_GO = true;
    const lv = LEVELS.findIndex(l => (l.theme || 'day') === 'beach' && !l.tutorial); HOLO.go('play', () => fadeToLevel(lv)); return; }
  if (b.dataset.chase) {   /* boss chase prototype: St Pete skate run with the Scammer ahead of you */
    document.getElementById('playPick').classList.remove('on'); document.getElementById('chasePick').classList.add('on'); return; }   /* world, time of day and customer first */
  if (b.dataset.boss) { document.getElementById('playPick').classList.remove('on'); h.classList.add('busy'); TOD_PICK = null; PICK_BUYER = SALE_JUMP = null; const lv = LEVELS.findIndex(l => l.boss); HOLO.go('play', () => fadeToLevel(lv)); return; }
  if (b.dataset.n) {   /* a normal game, exactly as a player gets it: $100, day 1, a random world in the morning or afternoon, a random buyer */
    document.getElementById('playPick').classList.remove('on'); h.classList.add('busy'); startRun(window.DEV_N || 0); LV = -1; PICK_BUYER = SALE_JUMP = null;
    const pk = runPick(), th = LEVELS[pk.lv].theme || 'day'; GAME.todWant = pk.c; TOD_PICK = pk.c;
    const load = TOD_SETS[th] ? Promise.race([todLoad(th, pk.c), new Promise(r => setTimeout(r, 15000))]) : Promise.resolve();
    let went = false, ready = false; const go = () => { if (went && ready) fadeToLevel(pk.lv); };
    load.then(() => { ready = true; go(); }); HOLO.go('play', () => { went = true; go(); }); return; }
  const lv = +b.dataset.l, th = LEVELS[lv].theme || 'day', set = TOD_SETS[th];
  document.getElementById('playPick').classList.remove('on');
  if (set) { todOpen(lv, th, set, b.textContent); return; }   /* worlds with more than one time of day: pick the time next */
  TOD_PICK = null; custOpen(lv, () => document.getElementById('playPick').classList.add('on')); }));
{ const cp = document.getElementById('chasePick'); let cw = 'beach';   /* Boss chase: pick the world, then day / sunset / night (each has its own storm) */
  let ct = null; const step = n => { cp.querySelectorAll('span').forEach(b => { b.style.display = [b.dataset.w, b.dataset.t, b.dataset.b, b.dataset.k, b.dataset.s, b.dataset.c][n] != null ? '' : 'none'; }); cp.querySelector('b').textContent = ['Boss chase', 'Time of day', 'Customer', 'Take-off impact', 'Start at', 'Which chase of the run'][n]; }; let cb = 'Ian';
  cp.addEventListener('click', e => { e.stopPropagation(); cp.classList.remove('on'); step(0); document.getElementById('playPick').classList.add('on'); });
  cp.querySelectorAll('span').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const h = document.getElementById('home'); if (h.classList.contains('busy')) return;
    if (b.dataset.w) { cw = b.dataset.w; if (TOD_SETS[cw]) step(1); else { ct = null; step(2); } return; }   /* indoor worlds (Thrift) have no time of day */
    if (b.dataset.t) { ct = b.dataset.t; step(2); return; }
    if (b.dataset.b) { cb = b.dataset.b; TK_STYLE = 0; step(4); return; }   /* Nov 21: the take-off impact pick is gone, it's always the rings */
    if (b.dataset.k) { TK_STYLE = +b.dataset.k; step(4); return; }
    if (b.dataset.s) { CH_FINAL = b.dataset.s === 'f'; step(5); return; }   /* test helper: jump straight to the last catch */
    CH_PICKN = +b.dataset.c || 1;   /* Nov 26: which chase of the run this is: each one is harder than the last */
    cp.classList.remove('on'); step(0); h.classList.add('busy'); GAME.on = false; const set = TOD_SETS[cw], c = !set ? null : ct === 'D' ? (set.times.includes('A') ? 'A' : 'M') : ct === 'M' && !set.times.includes('M') ? (set.times.includes('A') ? 'A' : set.times[0]) : ct;   /* Nov 27: Morning added to the menu (a world with no morning gets its day look) */ TOD_PICK = c; PICK_BUYER = SALE_JUMP = null; SKATE_GO = CHASE_GO = true; PICK_BUYER = cb;
    const lv = LEVELS.findIndex(l => (l.theme || 'day') === cw && !l.tutorial), load = set ? Promise.race([todLoad(cw, c), new Promise(r => setTimeout(r, 15000))]) : Promise.resolve();
    let went = false, ready = false; const go = () => { if (went && ready) fadeToLevel(lv); }; load.then(() => { ready = true; go(); }); HOLO.go('play', () => { went = true; go(); }); })); }
const DEV_PICK = !!window.__DEV;   // editing helper (pick the buyer / jump to the sale). Set to false before release and Play goes straight into the level
function custOpen(lv, back){   /* pop-up: who's buying, and whether to skip straight to the sale */
  if (!DEV_PICK) { PICK_BUYER = SALE_JUMP = null; document.getElementById('home').classList.add('busy'); HOLO.go('play', () => fadeToLevel(lv)); return; }
  const p = document.getElementById('custPick'), box = document.getElementById('custBtns'), tog = document.getElementById('saleTog');
  box.innerHTML = '<span class="rnd" data-b="">🎲 Random</span>' + BUYERS.map(b => `<span data-b="${b.buyer}">${b.buyer}</span>`).join('');
  tog.classList.remove('on'); tog.textContent = '☐ Start at the sale';
  tog.onclick = e => { e.stopPropagation(); const on = tog.classList.toggle('on'); tog.textContent = (on ? '☑' : '☐') + ' Start at the sale'; };
  p.querySelector('em').onclick = e => { e.stopPropagation(); p.classList.remove('on'); back(); };
  box.querySelectorAll('span').forEach(s => s.onclick = e => { e.stopPropagation(); const h = document.getElementById('home'); if (h.classList.contains('busy')) return;
    PICK_BUYER = s.dataset.b || null; p.classList.remove('on');
    if (tog.classList.contains('on')) { saleOpen(lv, () => p.classList.add('on')); return; }
    SALE_JUMP = null; h.classList.add('busy'); HOLO.go('play', () => fadeToLevel(lv)); });
  p.classList.add('on'); }
function saleOpen(lv, back){   /* pop-up: how the sale goes (sets how beat-up the kicks are) */
  const p = document.getElementById('salePick');
  p.querySelector('em').onclick = e => { e.stopPropagation(); p.classList.remove('on'); back(); };
  p.querySelectorAll('span').forEach(s => s.onclick = e => { e.stopPropagation(); const h = document.getElementById('home'); if (h.classList.contains('busy')) return;
    SALE_BOSS = s.dataset.c === 'boss'; SALE_JUMP = SALE_BOSS ? 100 : +s.dataset.c;
    if (SALE_BOSS) { if (!GAME.on) startRun(0); GAME.bossAt = GAME.n; GAME.bosses = Math.max(1, GAME.bosses); }   /* the scam reveal only happens inside a run, on its boss level */
    p.classList.remove('on'); h.classList.add('busy'); HOLO.go('play', () => fadeToLevel(lv)); });
  p.classList.add('on'); }
function todOpen(lv, th, set, wname){   /* pop-up: which time of day for this world */
  const p = document.getElementById('todPick'), box = document.getElementById('todBtns'); p.classList.remove('wait');
  document.getElementById('todW').textContent = wname + ' · time of day';
  box.innerHTML = set.times.split('').map(c => `<span data-c="${c}"><q>${TOD_ICON[c]}</q>${TOD_LABEL[c]}</span>`).join('');
  box.querySelectorAll('span').forEach(s => s.addEventListener('click', e => { e.stopPropagation(); const h = document.getElementById('home'); if (h.classList.contains('busy') || p.classList.contains('wait')) return;
    TOD_PICK = s.dataset.c; p.classList.add('wait');
    Promise.race([todLoad(th, TOD_PICK), new Promise(r => setTimeout(r, 15000))]).then(() => { p.classList.remove('on', 'wait'); custOpen(lv, () => p.classList.add('on')); }); }));
  p.classList.add('on'); }
document.querySelector('#todPick em').addEventListener('click', e => { e.stopPropagation(); const p = document.getElementById('todPick'); if (p.classList.contains('wait')) return; p.classList.remove('on'); document.getElementById('playPick').classList.add('on'); });       // tile flickers off, Naje drops out the bottom
document.querySelectorAll('#playPick .lvn i').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const u = document.getElementById('lvNum'), n = Math.max(1, Math.min(20, +u.textContent + (+b.dataset.d))); u.textContent = n; window.DEV_N = n - 1; }));
document.querySelector('#playPick em').addEventListener('click', e => { e.stopPropagation(); document.getElementById('playPick').classList.remove('on'); });       // tile flickers off, Naje drops out the bottom, Level 1
document.getElementById('hTut').addEventListener('click', () => { const h = document.getElementById('home'); if (h.classList.contains('busy')) return;
  if (window.__tutPickMode) { window.__tutPickMode(); return; } document.querySelector('#tutPick span[data-t="river"]').click(); });   /* the tutorial only happens on the Riverwalk now: straight in, no picker */
document.querySelectorAll('#tutPick span').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (b.dataset.t === 'thrift') return;   /* thrift is a real level now: button kept, does nothing */
  const h = document.getElementById('home'); if (h.classList.contains('busy')) return;
  LEVELS[3].theme = b.dataset.t; document.getElementById('tutPick').classList.remove('on'); h.classList.add('busy');
  HOLO.go('tut', () => beginLevel(3)); }));        // tile rockets up with him on it
document.querySelector('#tutPick em').addEventListener('click', e => { e.stopPropagation(); document.getElementById('tutPick').classList.remove('on'); });        // tile rockets up with him on it
/* Nov 29 (test version only): Tutorial asks Manual or Auto first. Manual = the tutorial as it was. Auto = the Auto tutorial, with the controls switched to Auto */
(() => { if (!window.__FT) return; const tp = document.getElementById('tutPick'); if (!tp) return;
  const st = document.createElement('style'); st.textContent = '#modePick{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55);z-index:5}#modePick.on{display:flex;animation:tpIn .25s ease}#modePick .tp{display:flex;flex-direction:column;align-items:center;gap:14px;padding:22px 26px;min-width:230px;border:1.5px solid rgba(120,230,255,.8);border-radius:14px;background:rgba(6,18,30,.92);box-shadow:0 0 18px rgba(60,200,255,.35)}#modePick b{font:300 11px "Helvetica Neue","Avenir Next",system-ui;letter-spacing:.35em;text-transform:uppercase;color:#7fdcff}#modePick span{box-sizing:border-box;width:100%;text-align:center;padding:12px 18px;border:1px solid rgba(150,240,255,.6);border-radius:10px;font:300 15px "Helvetica Neue","Avenir Next",system-ui;letter-spacing:.25em;text-transform:uppercase;color:#dff8ff;text-shadow:0 0 10px rgba(80,220,255,.7);cursor:pointer}#modePick span:active{background:rgba(80,220,255,.2)}#modePick span small{display:block;margin-top:6px;font:400 10px system-ui;letter-spacing:.08em;text-transform:none;color:#9fdcf0;text-shadow:none}#modePick b{max-width:230px;text-align:center;line-height:1.7}#modePick em{font:300 11px system-ui;letter-spacing:.2em;text-transform:uppercase;color:#6c8a99;font-style:normal;cursor:pointer}';
  document.head.appendChild(st);
  const mp = document.createElement('div'); mp.id = 'modePick'; mp.innerHTML = '<div class="tp"><b>Tutorial</b><span data-m="auto">Auto<small>He runs by himself, you time the moves</small></span><span data-m="manual">Manual<small>You steer, run and jump</small></span><em>cancel</em></div>'; tp.parentNode.appendChild(mp);
  window.__tutPickMode = () => { mp.dataset.for = 'tut'; mp.querySelector('b').textContent = 'Tutorial'; mp.classList.add('on'); };
  window.__playPickMode = () => { mp.dataset.for = 'play'; mp.querySelector('b').textContent = 'How do you want to play?'; mp.classList.add('on'); };   /* Nov 29 (public): Auto or Manual, every time Play is pressed */
  mp.querySelectorAll('span').forEach(s => s.addEventListener('click', e => { e.stopPropagation(); const h = document.getElementById('home'); if (h && h.classList.contains('busy')) return; mp.classList.remove('on');
    const auto = s.dataset.m === 'auto', forPlay = mp.dataset.for === 'play'; if (!forPlay) window.__tutMode = auto ? 'auto' : 'manual';
    try { let man = 'joy'; try { man = window.__NEW ? (localStorage.getItem('fgj_man2') === 'joy' ? 'joy' : 'pad') : (localStorage.getItem('fgj_man') || 'joy'); } catch (_) {} if (man !== 'pad') man = 'joy';   /* Dec 1 (test): Manual defaults to the D-pad */
      const c = window.__CF, cur = SET.ctl, want = auto ? 'auto' : (window.__NEW || cur === 'auto' || cur === 'bot') ? man : null; if (want) { if (c && c.setMode) c.setMode(want); else { SET.ctl = want; setSave(); } } } catch (_) {}   /* Manual: back to his Stick or D-pad choice */
    try { window.__skfx && window.__skfx.play('tap'); } catch (_) {}
    if (forPlay) document.querySelector('#playPick span[data-n]').click(); else document.querySelector('#tutPick span[data-t="river"]').click(); }));
  mp.querySelector('em').addEventListener('click', e => { e.stopPropagation(); mp.classList.remove('on'); }); })();


/* ================= PUDDLE IMP =================
   a puddle lies on the pavers ahead -> as Naje gets close the imp rises out of it -> launches in a splash and arcs at him
   kick it while it's rising, punch it in the air, or jump over it. A hit bursts it into a splash. */
const IMP = {wake: 270, rise: 0.55, launch: 0.16, fly: 0.9, peak: 50, sink: 0.55};   /* a low, long skim that dives past him: jump clean over it */
function spawnImp(){
  const x = Math.max((S.camX ?? S.camMin ?? 0) + viewWNow + 70, S.x + IMP.wake + 60) + Math.random()*80;   /* slides in from the right edge, never pops into view */
  demons.push({type: 'imp', x, x0: x, hp: 1, state: 'lurk', t: 0, speed: 1, flash: 0, bob: 0, lunge: 0, dy: 0});
}
function impSplat(d){ if (window.__skfx) window.__skfx.play('isplat');
  d.splat = {x: d.x, t: 0}; d.state = 'ash'; d.t = 0; S.smirk = 1.1;
  for (let i = 0; i < 10; i++) fx.push({k: 'dust', x: d.x + (Math.random() - .5)*40, y: GROUND_Y + (d.dy || 0) - 40 - Math.random()*40, vx: (Math.random() - .5)*260, vy: -120 - Math.random()*140, t: 0, r: 3 + Math.random()*3});
  spawnT = 1.8;
}
function updateImp(d, dt){
  const dx = d.x - S.x;
  if (S.skate && ['lurk', 'rise', 'launch'].includes(d.state)) {   /* on the board: the imp rises out of the puddle well ahead (a warning), and he either jumps it or rolls into it */
    if (d.state === 'lurk' && dx < 760) { d.state = 'rise'; d.t = 0; if (window.__skfx) window.__skfx.play('irise'); }
    if (d.state === 'launch') d.t = Math.min(d.t, IMP.launch*0.6);   /* hold the crouched, ready-to-spring pose */
    if (!d.skPassed && Math.abs(dx) < 58) { d.skPassed = true;
      if (S.y > -55 && !(S.plat && S.plat.rail)) { d.didHit = true; hurtPlayer(d); impSplat(d); }
      else fx.push({k:'txt', x: S.x, y: GROUND_Y - 230, t: 0, s: 'dodged!', c: '#fff'}); }
    if (dx < -300) { d.state = 'sink'; d.t = 0; }
    if (d.state === 'rise' && d.t > IMP.rise) { d.state = 'launch'; d.t = 0; }
    return; }
  switch (d.state) {
    case 'lurk':   d.dy = 0; if (dx < IMP.wake && dx > -40) { d.state = 'rise'; d.t = 0; } if (dx < -viewWNow) { d.state = 'dead'; d.miss = true; } break;
    case 'rise':   d.dy = 0; if (d.t > IMP.rise) { d.state = 'launch'; d.t = 0; } break;
    case 'launch': d.dy = 0; if (d.t > IMP.launch) { d.state = 'leap'; d.t = 0; d.fx0 = d.x; d.fx1 = S.x - 110; } break;
    case 'leap': { const p = Math.min(1, d.t/IMP.fly); d.x = lerp(d.fx0, d.fx1, p); d.dy = -IMP.peak*Math.sin(p*Math.PI);
      const feet = S.y, head = S.y - 150, top = d.dy - 78;   /* his feet must be fully above the imp to clear it */
      if (!d.didHit && Math.abs(d.x - S.x) < 62 && feet > top && head < d.dy + 10) { d.didHit = true; hurtPlayer(d); }
      if (p >= 1 && !d.didHit && Math.abs(d.x - S.x) < 60 && S.y > -12) { d.didHit = true; hurtPlayer(d); }   /* landed while he's still touching the puddle */
      if (p >= 1) { d.state = 'sink'; d.t = 0; d.dy = 0; d.miss = !!d.didHit; if (!d.didHit) fx.push({k:'txt', x:S.x, y:GROUND_Y-230, t:0, s:'dodged!', c:'#fff'}); } break; }
    case 'sink':   if (d.t > IMP.sink) { d.state = 'dead'; d.t = 1; spawnT = ECO.respawnQuick; } break;
    case 'ash':    if (d.t > 0.45) { d.state = 'dead'; d.t = 0; } break;
    case 'exitR': case 'knock': case 'retract': case 'prepare': case 'pass': d.state = 'dead'; d.miss = true; break;
  }
}
