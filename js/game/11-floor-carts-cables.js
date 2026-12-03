function resolveFloor(y0){
  const p = S.plat;
  if (p && S.gnd && !((S.knockT || 0) > 0) && p.st !== 'fall' && p.st !== 'gone' && Math.abs(S.x - p.x) <= pHW(p) && S.vy >= 0) {
    S.y = p.y - GROUND_Y + sawTop(p, S.x); S.vy = 0; S.fy = S.y; return; }
  S.plat = null;
  let floor = Infinity, pl = null; const kb = (S.knockT || 0) > 0;
  if (solidAt(S.x) && (y0 <= 2 || !gaps.some(g => S.x > g.x0 - 60 && S.x < g.x1 + 60))) floor = 0;   // solid ground with no crater nearby: you can never sink through it
  for (const g of gaps) { if (S.x < g.x0 - 60 || S.x > g.x1 + 60) continue; const flyOver = S.skate && S.skate.fly && S.x < g.x1;   /* a ramp launch sails over everything except the slab it's aimed at */
    for (const q of g.plats) { if (flyOver && !q.skMid) continue; if (q.st === 'fall' || q.st === 'gone' || q.fade < 0.6 || Math.abs(S.x - q.x) > pHW(q) || (kb && q === S.knockFrom)) continue;
      const top = q.y - GROUND_Y + sawTop(q, S.x); if (y0 <= top - q.dy + (q.saw ? 14 : 3) && S.y >= top && top < floor) { floor = top; pl = q; } } }
  for (const q of RAILS) { if (Math.abs(S.x - q.x) > q.hw) continue; const top = q.y - GROUND_Y; if (y0 <= top + 3 && S.y >= top && top < floor) { floor = top; pl = q; } }
  for (const q of FURN) { if (Math.abs(S.x - q.x) > q.hw) continue;   // office furniture you can hop up on
    const top = q.y - GROUND_Y; if (y0 <= top + 3 && S.y >= top && top < floor) { floor = top; pl = q; } }
  if (S.vy >= 0 && S.y >= floor) { if (S.vy > 200) S.land = 1; S.y = floor; S.vy = 0; S.plat = pl; S.gnd = true; S.fy = floor; }
  else S.gnd = false;
  // below street level inside a crater: the broken walls stop you from walking back out
  if (!S.gnd && S.y > 2) for (const g of gaps) if (S.x > g.x0 - 30 && S.x < g.x1 + 30) S.x = Math.min(Math.max(S.x, g.x0 + GAP_TOL + 1), g.x1 - GAP_TOL - 1);
}
const CZ = {w: 430, g: 0.74, gf: 0.86};   /* close-up for the hit: view width, and where the street sits (fraction down the screen; lower when he's floating) */
function gapZoom(dt, viewW0){
  if (window.__gzForce) { S.gzv = window.__gzForce; return S.gzv; }   /* dev: hold a zoom for checks */
  let target = 1; try { if (window.__CF && window.__CF.baseZoom) target = window.__CF.baseZoom(); } catch (_) {}   /* Nov 28: test version (editor-unlocked phones only): a wider standard shot once he starts moving */
  if (S.gnd) S.bApex = 0; if (S.bApex) target = Math.min(target, Math.max(0.6, Math.min(1, 640/(S.bApex + 300))));   /* Nov 23: bounced up high: the camera pulls back (as soon as he bounces) so he and the treat up there stay in view */
  for (const g of gaps) if (S.x > g.x0 - 700 && S.x < g.x1 + 160) {
    const need = (Math.min(g.x1 - g.x0, 760) + 260)/(1 - 0.42) * 0.62;
    target = Math.max(0.72, Math.min(0.86, viewW0/need)); }
  for (const d of demons) if (['floatie', 'gate', 'slushie', 'golem'].includes(d.type) && !['dead', 'pop', 'shat', 'ash'].includes(d.state) && !(d.type === 'gate' && d.state === 'flat')) {   /* Nov 22: the new enemies get the crater pull-back as they come in */
    const ex = d.type === 'gate' ? gateHeadX(d) : d.x; if (ex - S.x < viewW0*(d.type === 'floatie' || d.type === 'golem' ? 2.6 : 1.6) && ex - S.x > -viewW0*0.5) target = Math.min(target, d.type === 'gate' ? (ex - S.x < 520 ? 0.82 : 0.88) : d.type === 'golem' ? 0.84 : 0.72); }   /* Nov 23: gator gates pull back much less */   /* the Golem: a gentler pull-back */   /* the Gator Gate is long: up close, pull back a bit more so its tail is in the shot */
  if (BOSS.on) target = BZ.zoom;
  if (CHS.on && !['wait', 'done', 'seq'].includes(CHS.st)) { const C = CHS, sh = Math.max(0, Math.min(1, window.__NEW && C.mode !== 'float' && C.st !== 'wait' ? 0.985*(1 - ((C.dist || 0) - 175)/600) : C.shown)),   /* Dec 2 (test version): the zoom follows the real distance on the street, with the same shot at the same distance as the build before (0.985*(1 - (dist - 175)/600) is the old bar value), so moving the catch point back doesn't change it */ far = C.st === 'won' ? 1 : lerp(0.52, 1, Math.pow(sh, 0.8)),
      near = C.zOutT > 0 || C.mode === 'fall' || C.mode === 'down' || C.free != null ? 0 : C.st === 'catch' || S.swing ? 1 : C.st === 'run' ? ss(Math.max(0, Math.min(1, (sh - 0.7)/0.3))) : 0, z = lerp(far, Math.max(far, viewW0/Math.max(CZ.w, (C.dist || 0) + 260)), near);   /* tight, but always wide enough for both of them */ C.zn = near;   /* the closer he gets, the tighter the shot, right up to the hit */
    target = z > 1 ? (target < 1 ? target : z) : Math.min(target, z); }   /* boss chase: the further ahead he gets, the further the camera pulls back, so the distance is real on a tall screen */
  if (S.over && S.y > 2) target = S.gzv;           // hold the framing while he falls
  if (CHS.zOutT > 0) CHS.zOutT -= dt;
  S.gzv += (target - S.gzv)*Math.min(1, dt*(CHS.zOutT > 0 || (S.bApex && target < S.gzv) ? 7 : target < S.gzv && demons.some(d => (d.type === 'floatie' || d.type === 'golem') && d.state !== 'dead') ? 3.2 : 1.6));   /* a floatie coming: pull back briskly */   /* after the hit the camera pulls back quickly */
  return S.gzv;
}
function setOverText(t, s){ const c = document.querySelector('#over .t'), d = document.querySelector('#over .s'); if (c) c.textContent = t; if (d) d.textContent = s; }
const FALL = {cash: 0, get focus(){ try { return window.__FT && (SET.ctl === 'auto' || SET.ctl === 'bot') ? 6 : 12; } catch (_) { return 12; } }, get cond(){ try { return window.__FT && (SET.ctl === 'auto' || SET.ctl === 'bot') ? 12 : 25; } catch (_) { return 25; } }};   /* Nov 28 test version, Auto: a fall costs half as much */   /* a fall costs a quarter of the shoe bar (one baking soda's worth), and no cash */
function fellOff(){ S.pitFall = null; if (window.__skfx) { window.__skfx.play('fall'); window.__skfx.quiet(0.6); }
  const g = gaps.find(q => S.x > q.x0 - 40 && S.x < q.x1 + 40);
  if (!g || (L.tutorial && !(SKT && g.skate))) { S.over = true; S.overKind = 'fall'; S.plat = null; setOverText('You fell off', 'Watch your step on those squares.'); setTimeout(() => { document.getElementById('over').style.display = 'flex'; }, 700); return; }
  if (SKT && g.skate) {   /* skate practice: no penalty, a fresh board waiting back at the start of the stretch */
    const x = g.skate.board - 140; g.skate.got = false; S.skate = null; RAILS = [];
    Object.assign(S, {x, y: 0, vy: 0, vx: 0, plat: null, gnd: true, fy: 0, maxX: x, atk: 0, pre: 0, combo: null, panicked: false, panic: 0, inv: 1.2, hurt: 0, boost: 0, knockT: 0, knockFrom: null, zip: null});
    S.camMin = S.camHold = S.camX = Math.max(0, x - 260); S.gzv = 1; bolts = []; EC_BALLS = [];
    for (const p of g.plats) { p.st = 'idle'; p.t = 0; p.fade = 1; if (p.sink) p.sink.y = 0; if (p.type === 'crumble') p.key = p.hw ? 'lc1' : 'cr1'; }
    fx.push({k:'txt', x: x + 140, y: GROUND_Y - 240, t: 0, s: 'NEW BOARD', c: '#19C3E3'}); return; }
  S.funds = Math.max(0, S.funds - FALL.cash); S.cond = Math.max(0, S.cond - FALL.cond); S.focus = Math.max(10, S.focus - FALL.focus);
  if (S.cond <= 0) { shoesDestroyed(); return; }
  let x = g.skate ? g.skate.board - 140 : (() => { let b = 130; try { if (window.__CF && window.__CF.back) b = window.__CF.back(g); } catch (_) {} let lo = -1e9; for (const q of gaps) if (q !== g && q.x1 < g.x0) lo = Math.max(lo, q.x1 + 80); return Math.max(Math.min(g.x0 - 130, lo), g.x0 - b); })();   /* Nov 28: test version, Auto: further back, never into the crater before */   /* Nov 20: a skate crater can't be crossed on foot, so he comes back before its board, with a fresh board waiting */
  if (!g.skate) try { let lo = -1e9; for (const q of gaps) if (q !== g && q.x1 < g.x0) lo = Math.max(lo, q.x1 + 80); x = VLT.back(x, Math.max(lo, START_X + 200)); } catch (_) {}   /* Dec 2 (test version): never restart right on top of a vault object */
  if (g.skate) { g.skate.got = false; S.skate = null; RAILS = []; fx.push({k:'txt', x: x + 140, y: GROUND_Y - 290, t: 0, s: 'NEW BOARD', c: '#19C3E3'}); }
  S.x = x; S.y = 0; S.vy = 0; S.vx = 0; S.plat = null; S.gnd = true; S.fy = 0; S.maxX = x; S.atk = 0; S.pre = 0; S.combo = null; S.panicked = false; S.panic = 0; S.inv = 1.6; S.hurt = 0.6; S.boost = 0; S.knockT = 0; S.knockFrom = null;
  try { VLT.rewind(x); } catch (_) {}   /* Dec 2 (test version): vault objects from here on are fresh again */
  S.camMin = S.camHold = S.camX = Math.max(0, x - 260); S.gzv = 1; bolts = []; EC_BALLS = []; g.turretOn = false; demons = demons.filter(d => !d.turret); S.zip = null; for (const q of gaps) for (const c of (q.cabs || [])) { c.p = 0; c.used = false; }
  for (const p of g.plats) { p.st = 'idle'; p.t = 0; p.fade = 1; if (p.sink) p.sink.y = 0; if (p.type === 'crumble') p.key = p.hw ? 'lc1' : 'cr1'; }
  fx.push({k:'txt', x, y: GROUND_Y - 250, t: 0, s: 'fell in!', c: '#ff4d6d'}); fx.push({k:'txt', x, y: GROUND_Y - 215, t: 0, s: `-${FALL.cond}% kicks`, c: '#ffb84d'});
}
function respawnAtCheckpoint(){ S.pitFall = null; flowBreak(); S.lamp = null; S.lampFly = null; S.skate = null; RAILS = [];
  const x = CP ? CP.x : START_X; S.cond = CP ? CP.cond : S.cond; S.focus = CP ? CP.focus : Math.max(S.focus, 40); S.lastF = null; S.boost = 0; S.bubble = null;
  S.x = x; S.y = 0; S.vy = 0; S.vx = 0; S.plat = null; S.gnd = true; S.fy = 0; S.camMin = S.camHold = S.camX = Math.max(0, x - 260); S.maxX = x; S.gzv = 1; S.atk = 0; S.pre = 0;
  try { VLT.rewind(x); } catch (_) {}   /* Dec 2 (test version) */
  bolts = [];
  for (const g of gaps) if (g.skate && g.x1 > x) g.skate.got = false;   /* Nov 20: every skate crater still ahead of the checkpoint gets its board back */
  for (const g of gaps) { g.turretOn = false; for (const p of g.plats) { p.st = 'idle'; p.t = 0; p.fade = 1; if (p.sink) p.sink.y = 0; if (p.type === 'crumble') p.key = p.hw ? 'lc1' : 'cr1'; } }
}
// ---- the fireball demon: hovers over the far side of the crater and lobs one fireball at a time ----
function updateTurret(d, dt){
  const g = d.turret;
  if (d.state === 'ignite') { d.homeX = d.x; if (d.t > 0.6) { d.state = 'turret'; d.t = 0; } return; }
  if (d.state === 'turret') {
    if (S.x > g.x1 + 260 && S.gnd) { d.state = 'leave'; d.t = 0; d.wind = 0; return; }
    { const tx = Math.min(g.x1 + 70, (S.camX ?? 0) + viewWNow - 55); d.x += (tx - d.x)*Math.min(1, dt*3); d.homeX = d.x; }   /* on long craters it hovers at the right edge of the screen, staying in sight */
    if (S.over || S.broke > 0 || rampSafe()) { d.wind = 0; d.aim = null; d.fire = Math.max(d.fire, 1.2); return; }   /* Nov 26: holds its fire while he's lining up a ramp leap */
    if (!bolts.some(b => b.src === d)) {
      d.fire -= dt; d.wind = d.fire < 0.45 ? 1 - Math.max(0, d.fire)/0.45 : 0;
      if (d.fire < 0.85 && !d.aim) { const m0 = turretMouth(d); d.aim = {x: m0.x - 600, y: m0.y}; }   /* always a flat, straight shot at its own height: jump it if you're on that level */   /* locks its aim early and shows the line, so you can read it and move */
      if (d.fire <= 0) {
        const m = turretMouth(d), tx = d.aim ? d.aim.x : S.x, ty = d.aim ? d.aim.y : GROUND_Y + S.y - 105, L = Math.hypot(tx - m.x, ty - m.y) || 1, sp = 330;
        bolts.push({x: m.x, y: m.y, vx: (tx - m.x)/L*sp, vy: (ty - m.y)/L*sp, t: 0, src: d, tr: [], seed: Math.floor(Math.random()*4)}); if (window.__skfx && d.x > (S.camX || 0) - 60 && d.x < (S.camX || 0) + viewWNow + 60) window.__skfx.play('fball');   /* F9 */
        d.fire = 4.2 + Math.random()*1.6; d.wind = 0;   /* Nov 26: every 4.2-5.8 s (was 2.6-3.6) */   /* every 2.6-3.6s (was 1.4-2.1): its hits now throw you off, so it shoots less */ d.lunge = 10; d.aim = null;
      }
    }
    d.lunge *= 0.85;
    return;
  }
  if (d.state === 'knock') { d.x = d.homeX ?? d.x; if (d.t > 0.35) { d.state = 'turret'; d.t = 0; d.fire = Math.max(d.fire, 0.9); } return; }
  if (d.state === 'ash') { if (d.t > 0.36) { d.state = 'dead'; d.t = 1; } return; }
  if (d.state === 'leave') { d.dy -= 300*dt; d.x += 140*dt; if (d.t > 1.3) { d.state = 'dead'; d.t = 1; } }
}
const TURRET_LIFT = 135; function turretChest(d){ const m = turretMouth(d); return {x: m.x - d.lunge, y: m.y + Math.sin(d.bob*3)*5}; }   /* where the drawn chest actually is this frame */
function turretMouth(d){ return {x: d.x - 14, y: GROUND_Y + DEMON.air.y + d.dy - 138 + TURRET_LIFT}; }   /* the fireball forms on its forehead; held steady so the shot's height never wobbles */

/* ================= NEW CRATER & SETTING PIECES (Nov 15 art) =================
   bounce pads, lava geysers, rising tide (Riverwalk), the Ember Caster, and runaway shopping carts (Thrift) */
const BPAD = {w: 280, h: 280*216/240, sx: 140, sy: 280*216/240*0.477 + 6};   // big, easy-to-hit pads
let EC_BALLS = [], CARTS = [], cartT = 6;
const GY_BASE = GROUND_Y + 300, GY_H = 560, GY_CYC = 3.6;
function gyPhase(gy){ const c = ((TT + gy.ph) % GY_CYC + GY_CYC) % GY_CYC; return c < 1.5 ? 1 : c < 2.1 ? 2 : c < 3.0 ? 3 : c < 3.3 ? 4 : 5; }
/* Nov 22: 12 frames for a smooth eruption (same 3.6 s cycle and the same burn window, 2.08-3.12 s): glow, bubbles, a burst, a spout, rising, the full column flowing (6-7-8 looping), breaking up, falling, smoke */
function gyFrame(gy){ const c = ((TT + gy.ph) % GY_CYC + GY_CYC) % GY_CYC;
  return c < 0.75 ? 1 : c < 1.2 ? 2 : c < 1.5 ? 3 : c < 1.8 ? 4 : c < 2.08 ? 5 : c < 3.0 ? 6 + Math.floor((c - 2.08)/0.09) % 3 : c < 3.12 ? 9 : c < 3.3 ? 10 : c < 3.45 ? 11 : 12; }
function gyHot(gy){ const c = ((TT + gy.ph) % GY_CYC + GY_CYC) % GY_CYC; return c >= 2.08 && c < 3.12; }
function tideY(g){ return 210 + 120*Math.sin(TT*2*Math.PI/7 + g.x0*0.001); }   /* water surface below street level: 90 (high tide) to 330 (low) */
function ecHand(e){ return {x: e.x - 52*e.dir, y: e.y - 40}; }
function updateExtras(dt){
  const hot = [];
  for (const g of gaps) {
    // bounce pads
    for (const p of g.plats) if (p.type === 'bounce') { p.t2 = (p.t2 || 0) + dt;
      if (!p.bst && S.plat === p && S.gnd && !S.over) { p.bst = 'squash'; p.t2 = 0; p.key = 'bp2'; }
      if (p.bst === 'squash' && p.t2 > 0.12) { p.bst = 'pop'; p.t2 = 0; p.key = 'bp3';
        if (S.plat === p) { if (window.__skfx) window.__skfx.play('bpad'); S.vy = -1560; S.gnd = false; S.plat = null; S.stretch = 1; flowLink('pad', p.flT || (p.flT = {})); }
        for (let i = 0; i < 12; i++) fx.push({k:'ember', x: p.x + (Math.random() - .5)*90, y: p.y - 10, vx: (Math.random() - .5)*220, vy: -120 - Math.random()*260, t: 0, r: 0.5 + Math.random()*0.5, rot: Math.random()*6}); }
      if (p.bst === 'pop' && p.t2 > 0.4) { p.bst = null; p.key = 'bp1'; } }
    for (const gy of g.geys) { const ph = gyPhase(gy); if (ph === 2 && gy.__ph === 1 && Math.abs(gy.x - S.x) < 650 && !S.over) if (window.__skfx) window.__skfx.play('geyser'); gy.__ph = ph; if (window.__crfx) { const f = gyFrame(gy); window.__crfx.geyser(gy, f >= 4 && f <= 10 && !S.over && !PAUSED, Math.abs(gy.x - S.x)); } }   /* the burst, when it's on screen */
    /* Dec 1 (16:30, editor version): FAIR GEYSERS. A geyser never starts erupting while Naje is coming up on it or crossing it (it keeps rumbling and waits until he's past),
       and in Auto, which can't stop or wait, a column that's already up drops early as he gets close. So no geyser rhythm can ever line up to block a crater. */
    if (window.__NEW && !window.__noFair && !S.over) { let auto = false; try { auto = SET.ctl === 'auto' || SET.ctl === 'bot'; } catch (_) {}
      for (const gy of g.geys) { const c = ((TT + gy.ph) % GY_CYC + GY_CYC) % GY_CYC, dx = gy.x - S.x, near = dx > -70 && dx < 300;
        if (near && c >= 1.5 && c < 2.08) gy.ph -= dt;   /* hold the rumble */
        else if (near && auto && dx > 30 && c >= 2.08 && c < 3.12) gy.ph += 3.12 - c;   /* Auto: the column drops before he gets there */ } }
    // lava geysers: burn on contact while the column is up
    for (const gy of g.geys) if (gyHot(gy) && !S.over) {
      const top = GY_BASE - GY_H*0.94, bot = GROUND_Y + S.y, tp = bot - 175;
      if (Math.abs(S.x - gy.x) < 34 && bot > top && tp < GY_BASE) { hurtPlayer({type: 'air'});
        if (Math.random() < 0.3) fx.push({k:'ember', x: S.x, y: bot - 60, vx: (Math.random() - .5)*200, vy: -100 - Math.random()*150, t: 0, r: 0.5, rot: 0}); } }
    // rising tide: if the water reaches his feet inside this crater, he's washed off
    if (g.tide && !S.over && S.x > g.x0 + GAP_TOL && S.x < g.x1 - GAP_TOL && S.y > 2 && S.y > tideY(g) - 4) { fx.push({k:'txt', x: S.x, y: GROUND_Y - 200, t: 0, s: 'SPLASH!', c: '#7fd8ff'}); fellOff(); }
    // the Ember Caster
    if (g.caster) {
      if (!g.ec && !S.over && S.x > g.x0 - 420 && S.x < g.x1) g.ec = {x: (S.camX ?? 0) + viewWNow + 160, y: GROUND_Y - 420, st: 'in', t: 0, cool: 1.2, dir: 1, flap: 0};
      const e = g.ec; if (!e) continue; e.t += dt; e.flap += dt;
      if (e.st !== 'leave' && (S.x > g.x1 + 260 || S.end)) { e.st = 'leave'; e.t = 0; }
      if (e.st === 'leave') { e.x += 420*dt; e.y -= 260*dt; if (e.t > 2) g.ec = null; continue; }
      const tx = Math.min(g.x1 + 40, Math.max(S.x + 330, g.x0 + 140)), ty = GROUND_Y - 300 + Math.sin(TT*2.2)*14;
      e.x += (tx - e.x)*Math.min(1, dt*2.2); e.y += (ty - e.y)*Math.min(1, dt*2.2); e.dir = S.x < e.x ? 1 : -1;
      if (e.st === 'in' && e.t > 0.6) { e.st = 'hover'; e.t = 0; }
      if (e.st === 'hover') { e.cool -= dt; if (e.cool <= 0 && !S.over && S.x > g.x0 - 200) { e.st = 'wind'; e.t = 0; } }
      if (e.st === 'wind' && e.t > 0.55) { e.st = 'throw'; e.t = 0; const h = ecHand(e), T = 0.95, G = 900;
        const tx2 = S.x + S.vx*0.45, ty2 = GROUND_Y + S.y - 70;
        EC_BALLS.push({x: h.x, y: h.y, vx: (tx2 - h.x)/T, vy: (ty2 - h.y - 0.5*G*T*T)/T, t: 0, G}); }
      if (e.st === 'throw' && e.t > 0.35) { e.st = 'hover'; e.t = 0; e.cool = 3.2 - Math.min(0.6, craterDiff(gaps.indexOf(g))*0.08); }   /* 2.6-3.2s between throws (was 1.3-1.9) */
    }
  }
  // the Caster's fireballs: lobbed in an arc; a punch knocks them away; they burst where they land and leave a scorch mark
  for (const b of EC_BALLS) { b.t += dt; b.vy += b.G*dt; b.x += b.vx*dt; b.y += b.vy*dt;
    if (S.atk > 0 && (S.atkType === 'punch' || S.atkType === 'mma')) { const h = toWorld(S.atkType === 'mma' ? FOOT : HAND); if (Math.hypot(h.x - b.x, h.y - b.y) < 50) { b.dead = true; fx.push({k:'impact', x: b.x, y: b.y, t: 0, kick: false, big: false, word: 'BLOCK!'}); fx.push({k:'ecboom', x: b.x, y: b.y, t: 0}); continue; } }
    const bot = GROUND_Y + S.y, tp = bot - (S.db > 0.5 ? 112 : 190);
    if (!S.over && Math.abs(b.x - S.x) < 34 && b.y > tp && b.y < bot) { b.dead = true; fx.push({k:'ecboom', x: b.x, y: b.y, t: 0}); if (window.__crfx) window.__crfx.hit(); if (S.inv <= 0 && !rampRun() && !rampSafe()) { hurtPlayer({type: 'air'}); S.hurt = 0.5; knockOff(b.vx); } continue; }
    if (b.vy > 0) { let floor = solidAt(b.x) ? GROUND_Y : null, pl = null;
      for (const g of gaps) for (const q of g.plats) if (q.st !== 'fall' && q.st !== 'gone' && Math.abs(b.x - q.x) < pHW(q) && b.y >= q.y - 6 && b.y < q.y + 30 && (floor == null || q.y < floor)) { floor = q.y; pl = q; }
      if (floor != null && b.y >= floor - 4) { b.dead = true; fx.push({k:'ecboom', x: b.x, y: floor - 30, t: 0}); fx.push({k:'scorch', x: b.x, y: floor + 2, t: 0, pl, dx: pl ? b.x - pl.x : 0}); } }
    if (b.y > GROUND_Y + 500 || b.t > 4) b.dead = true; }
  EC_BALLS = EC_BALLS.filter(b => !b.dead);
  // Thrift: a runaway shopping cart rolls down the aisle behind him now and then (just scenery now: it can't hurt him)
  if (L.theme === 'thrift' && S.started && !S.end && !S.over) {
    cartT -= dt; const sx = (S.camX ?? S.x) + viewWNow + 140;
    if (cartT <= 0 && CARTS.length === 0 && sx < END_X - 600 && !gaps.some(g => g.x1 > S.x - 100 && g.x0 < sx + 100)) { CARTS.push({x: sx, vx: -195 - Math.random()*40, t: 0, st: 'roll'});   /* Nov 20: slowed down (was 300-360) */ cartT = 7 + Math.random()*5; } }
  for (const c of CARTS) { c.t += dt; c.x += c.vx*dt;
    if (c.st === 'roll' && gaps.some(g => c.x > g.x0 && c.x < g.x1)) { c.st = 'crash'; c.t = 0; c.vx = -40; }
    if (c.st === 'crash') c.vx *= 0.96; }
  CARTS = CARTS.filter(c => !(c.st === 'crash' && c.t > 1.2) && c.x > (S.camMin || 0) - 400);
}
window.__cartGo = () => { cartT = 0; }; window.__pHW = p => pHW(p); window.__ec = () => gaps.map(g => g.ec);
/* ---- stadium zip-line ---- */
const ZIP = {hw: 36.8, wheel: 55, bar: 310, feet: 220, sc: 0.8, A: [[124, 24], [85.4, 24.8]]};   /* handle drawn 73.6 wide; wheel-to-bar 55; Naje frames are stored at 1.25x */
function cabPos(c){ const x0 = c.xA + 45, x1 = c.xB - 50, x = lerp(x0, x1, c.p), y = lerp(c.yA, c.yB, (x - c.xA)/(c.xB - c.xA)); return {x, y, bar: y + ZIP.wheel}; }
function zipGrab(){
  let li = S.boost > 0; try { li = li || (!!window.__FT && (SET.ctl === 'auto' || SET.ctl === 'bot')); } catch (_) {}   /* Locked In: running across the force-field bridge, a jump anywhere near the handle grabs it */
  if (S.zip || S.gnd || (S.vy < -700 && !li) || S.hurt > 0.3) return;
  for (const g of gaps) for (const c of (g.cabs || [])) { if (c.used) continue; const q = cabPos(c), hand = GROUND_Y + S.y - 205;
    if (Math.abs(S.x - q.x) < (li ? 95 : 60) && hand > q.bar - (li ? 150 : 45) && hand < q.bar + (li ? 110 : 80)) { c.used = true; flowLink('zip', c); if (window.__skfx) window.__skfx.play(L.theme === 'stadium' ? 'cswing' : 'zip'); S.zip = {c, v: Math.max(li ? 700 : 300, Math.abs(S.vx)*0.8), t: 0}; S.vy = 0; S.combo = null; S.atk = 0; return; } }
}
/* Dec 1 (14:10, editor version): the grab blends him onto the handle over 0.16 s instead of snapping him up to ~95 px sideways (and up) in one frame */
/* Dec 1 (17:30, editor version): ZIPLINE SWING. th = how far his body swings from straight down (+ = legs forward), om = how fast.
   A pendulum: pulled back toward hanging straight, and leaning back against the ride's speed-up. On the grab his running momentum throws his legs
   forward (the swing), and the handle catches his weight with a little bounce (jy, the jolt). sag = how far the cable bows under him. */
function zipSwing(z, dt, acc){ if (z.th == null) { z.th = 0.42; z.om = 1.1; z.jy = 0; z.jv = 340; z.sag = 0; }
  const eq = -0.75*Math.atan(Math.max(0, acc)/2300), K = 26, D = 3.1, n = Math.max(1, Math.ceil(dt/0.008)), h = dt/n;
  for (let i = 0; i < n; i++) { z.om += (-K*(z.th - eq) - D*z.om)*h; z.th += z.om*h; z.jv += (-260*z.jy - 15*z.jv)*h; z.jy += z.jv*h; }
  const c = z.c, mid = Math.sin(Math.PI*Math.min(1, Math.max(0, c.p)));   /* the cable bows most in the middle of its span */ z.sag = (10 + 16*mid)*Math.min(1, z.t/0.2); }
/* the cable after he lets go: it snaps back up and wobbles for a moment */
function cabTw(c){ const T = c.tw; if (!T) return 0; const t = TT - T.t0; if (t > 1.6 || t < 0) { c.tw = null; return 0; } return -T.amp*Math.exp(-3.2*t)*Math.cos(t*24); }
function zipOff(z){ if (!window.__NEW || z.ox == null) return [0, 0]; const u = Math.min(1, z.t/0.16), k = 1 - u*u*(3 - 2*u); return [z.ox*k, z.oy*k]; }
function updateZip(dt){
  const z = S.zip, c = z.c; z.t += dt; const v0z = z.v; z.v = S.boost > 0 ? Math.min(1450, z.v + 1600*dt) : Math.min(900, z.v + 900*dt);
  if (window.__NEW) zipSwing(z, dt, (z.v - v0z)/Math.max(dt, 1e-3));   /* Dec 1 (17:30, editor version): the hanging puppet's swing, the grab jolt and the cable's sag */   /* Nov 22: faster rides */   /* Locked In: the ride is extra fast */
  c.p = Math.min(1, c.p + z.v*dt/(c.xB - c.xA - 95)); const q = cabPos(c);
  if (window.__NEW && z.ox == null) { z.ox = S.x - q.x; z.oy = S.y - (q.bar + ZIP.feet - GROUND_Y); }   /* Dec 1 (14:10, editor version): where he was when he grabbed, relative to the handle */
  const [ox, oy] = zipOff(z); S.x = q.x + ox; S.y = q.bar + ZIP.feet - GROUND_Y + oy + (window.__NEW ? (z.jy || 0) + (z.sag || 0) : 0); S.vx = z.v; S.vy = 0; S.gnd = false; S.plat = null; S.maxX = Math.max(S.maxX ?? S.x, S.x);
  const let_go = c.p >= 1 || (jumpQueued && z.t > 0.25);
  if (let_go && window.__NEW) { const end = c.p >= 1, sw = Math.sin(z.th || 0);   /* Dec 1 (17:30, editor version): BIG RELEASE: he launches off the handle with more of the ride's speed and real height, more if his swing is carrying him forward; the cable snaps back up and twangs */
    S.zip = null; S.vx = (end ? Math.min(z.v, 700)*0.75 : z.v*0.72) + Math.max(0, (z.om || 0))*60; S.jvx = S.vx; S.jm = 1; S.vy = (end ? -560 : -760) - Math.max(0, sw)*160; S.jumped = true; S.offT = 1;
    c.tw = {t0: TT, x: q.x, amp: 26 + (z.sag || 0)*0.6}; if (window.__skfx) try { window.__skfx.play('jump'); } catch (_) {} return; }
  if (let_go) { S.zip = null; S.vx = (c.p >= 1 ? Math.min(z.v, 620) : z.v)*0.55;   /* (riding off the end: same landing as before, so he doesn't overshoot) */ S.jvx = S.vx; S.jm = 1; S.vy = c.p >= 1 ? -260 : -520; S.jumped = true; S.offT = 1; }
}
function drawCables(g, cam){
  if (CAB_ID && !CAB_GC[CAB_ID] && (g.cabs || []).length) cabSample();
  for (const c of (g.cabs || [])) { const ax = c.xA - cam, bx = c.xB - cam; if (bx < -300 || ax > viewWNow + 300) continue;
    const W = img.cb_wire, A = img.cb_anchor, ang = Math.atan2(c.yB - c.yA, c.xB - c.xA), len = Math.hypot(c.xB - c.xA, c.yB - c.yA);
    const post = (x, y, flip, floorY) => { if (!A) return; const w = 92, h = w*A.height/A.width, wy = y - h*0.4;   /* the wire meets the bracket 40% down the block */
      ctx.save(); ctx.translate(x, 0); if (flip) ctx.scale(-1, 1); const px = -w*0.45;
      const sl = 30, sy = A.height - sl; for (let yy = wy + h - 4; yy < floorY; yy += sl*w/A.width - 2) ctx.drawImage(A, 0, sy, A.width, sl, px, yy, w, sl*w/A.width);   /* concrete column runs down to the slab */
      ctx.drawImage(A, px, wy, w, h); ctx.restore(); };
    const flr = y => { let best = GROUND_Y + 400; for (const p of g.plats) if (Math.abs(p.bx - (y.x + cam)) < (p.hw || PLAT_HW) + 10) best = Math.min(best, p.y); return best; };
    const seg = (x1, y1, x2, y2) => { const a2 = Math.atan2(y2 - y1, x2 - x1), l2 = Math.hypot(x2 - x1, y2 - y1); ctx.save(); ctx.translate(x1, y1); ctx.rotate(a2); const th = 9, tw = th*W.width/W.height; for (let u = 0; u < l2; u += tw - 1) ctx.drawImage(W, u, -th/2, Math.min(tw, l2 - u + 1), th); ctx.restore(); };
    let bend = null; if (window.__NEW && W) { const z = S.zip && S.zip.c === c ? S.zip : null; if (z) { const q = cabPos(c); bend = [q.x - cam, q.y + (z.sag || 0) + (z.jy || 0)*0.6]; } else if (c.tw) { const d = cabTw(c); if (d) bend = [c.tw.x - cam, lerp(c.yA, c.yB, (c.tw.x - c.xA)/(c.xB - c.xA)) + d]; } }   /* Dec 1 (editor version): the cable bows under him, then twangs after he lets go */
    if (W && bend) { seg(ax, c.yA, bend[0], bend[1]); seg(bend[0], bend[1], bx, c.yB); }
    else if (W) { ctx.save(); ctx.translate(ax, c.yA); ctx.rotate(ang); const th = 9, tw = th*W.width/W.height; for (let u = 0; u < len; u += tw - 1) ctx.drawImage(W, u, -th/2, Math.min(tw, len - u + 1), th); ctx.restore(); }
    post(ax - 30, c.yA, true, flr({x: ax})); post(bx + 30, c.yB, false, flr({x: bx}));
    if (S.zip && S.zip.c === c) continue;
    const q = cabPos(c), H = img.cb_handle; if (H) { const w = ZIP.hw*2, h = w*H.height/H.width; ctx.drawImage(H, q.x - cam - w/2, q.y - h*0.17, w, h); } }
}
/* ===== Nov 28: VAULT (test version only: editor-unlocked phones). Waist-high street props Naje kong-vaults over. Tap Jump as he reaches one:
   on time = a clean vault that keeps his speed (dead on = a little faster); no tap = he clips it and scrambles over, slower. Each prop reacts
   (a wobble, or its own 6-frame animation: raccoon dumpster, newspaper box, cones, sandcastle, mower, rooster on the crate, cat on the bins).
   Art: packs/p11.json (its own pack, fetched only when the editor tools are unlocked). Naje's motion is his normal puppet, posed by keyframes. ===== */
