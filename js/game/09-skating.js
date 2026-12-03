/* ================= SKATE STRETCH =================
   A board lies on the sidewalk before some craters. Touch it and Naje rides: fast, ollie with jump, grind the rail for speed,
   time a jump just before landing for a PERFECT boost (stacks x3), then the ramp at the lip launches him over the whole crater. */
const SKATE = {base: RUN_SPEED*1.4*1.0, railTop: -64, perfect: 0.16};   /* (1.4 = BOOST_SPEED, which is declared further down) */
let RAILS = []; window.__noRails = () => { RAILS = []; }; window.__fx = () => fx; const RAIL_TOP = {busch: 0, beach: 0, day: 0, night: 0, river: 0.008, thrift: 0.008, stadium: 0}, SK_THEMES = ['beach', 'day', 'night', 'river', 'thrift', 'stadium', 'busch'];   /* rail art: fraction of the image above the pipe top (filled in when the art is cut) */
function skateUpdate(dt){
  try { courseTick(dt); } catch (_) {}
  bailGrab();
  if (!S.skate && !S.over && !S.end && !CHS.on) for (const g of gaps) { const k = g.skate; if (!k || !k.got || S.x < k.board + 150 || S.x > k.ramp - 1000) continue;   /* Nov 23: lost the board inside a skate stretch: a fresh one waits before the next rail */
    const nx = (k.rails || []).find(([a]) => a > S.x + 650); if (!nx) continue; k.board = nx[0] - 520; k.got = false; fx.push({k: 'txt', x: k.board, y: GROUND_Y - 240, t: 0, s: 'NEW BOARD', c: '#19C3E3'}); }
  for (const g of gaps) { const k = g.skate; if (!k) continue;
    if (!k.got && GOLEM_TEST !== 'vault' && !S.skate && !(window.__NEW && S.lamp) && !(window.__NEW && S.hs) && !S.over && !S.end && !(CHS.on && CHS.st === 'seq') && S.x > k.board - 30 && (S.y > -150 || S.x > k.board + 20)) {   /* jumping clean over it still counts: once he's past it, it's his */   /* grab it (it floats at chest height, so a hop into it counts too) */
      k.got = true; S.skate = {g, stack: 0, v: SKATE.base, jT: -9, fly: false, airFrom: 0, grind: 0}; flowLink('board', k);
      RAILS = (k.rails || [[k.r0, k.r1]]).map(([a0, a1]) => ({x: (a0 + a1)/2, hw: (a1 - a0)/2, y: GROUND_Y + SKATE.railTop, dx: 0, rail: true}));
      for (const d of demons) if (!['dead', 'ash'].includes(d.state) && !['thief', ...NEWT].includes(d.type)) { if (window.__NEW) { clearAway(d); continue; } d.state = 'ash'; d.t = 0; }   /* Nov 30 test version: they back off, never a kill he didn't make */   /* (the big new enemies stay: they're built to be fought on the board too) */
      fx.push({k:'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: 'SKATE!', c: '#19C3E3'}); } }
  if (SKDROP) { SKDROP.t += dt; const u = Math.min(1, SKDROP.t/0.4), e = u*u*(3 - 2*u); S.x = SKDROP.x0 + (SKDROP.x1 - SKDROP.x0)*e; S.vx = S.jvx = 0; if (u >= 1 || S.gnd || S.skate) SKDROP = null; }   /* gliding over the platform he's dropping onto */
  const K = S.skate; if (!K) return;
  if (K.post && !CHS.on) { for (const q of gaps) { if (q === K.g) continue; const k2 = q.skate;   /* Nov 29: riding on after a clean crater leap: the next board's stretch takes him over, or he steps off well before a plain crater */
      if (k2 && !k2.got && S.x > k2.board - 30) { k2.got = true; K.g = q; K.post = false; K.leg = 0; K.fly = false; RAILS = (k2.rails || [[k2.r0, k2.r1]]).map(([a0, a1]) => ({x: (a0 + a1)/2, hw: (a1 - a0)/2, y: GROUND_Y + SKATE.railTop, dx: 0, rail: true})); break; }
      if (!k2 && q.x0 > S.x && q.x0 - S.x < 1100 && S.gnd) { S.skate = null; RAILS = []; S.db = 0; return; } }
    try { if (S.gnd && window.__VLT.list.some(o => !o.done && !o.hip && o.x > S.x && o.x - S.x < 950)) { S.skate = null; RAILS = []; S.db = 0; return; } } catch (_) {} }   /* ...or a vault object: he is back on foot with time to read the prompt */
  attackQueued = false; S.face = 1;
  K.age = (K.age || 0) + dt; const SPD = 1 + Math.min(0.6, K.age*0.022);   /* the longer he stays on the board, the faster it rolls (up to +60% after about half a minute) */
  if (S.gnd) { S.db = keys.duck ? 0.85 : 0.22; if (!K.wasGnd && K.airFrom) {   /* (holding down on the board: a low crouch-ride) */   /* just landed */
      K.landT = S.t; if (!(S.plat && S.plat.rail)) { K.pushT = S.t + 0.45; K.first = 0; }
      if (S.t - K.jT < SKATE.perfect && !K.fly) { K.stack = Math.min(3, K.stack + 1); fx.push({k:'txt', x: S.x, y: GROUND_Y + S.y - 230, t: 0, s: 'PERFECT ×' + K.stack, c: '#5BE3A0'}); jumpQueued = true; flowLink('perfect'); chGain(0.03); }
      else if (!K.fly) { if (K.stack) fx.push({k:'txt', x: S.x, y: GROUND_Y + S.y - 230, t: 0, s: 'combo lost', c: '#9fc4ff'}); K.stack = 0; } } }
  else if (jumpQueued) K.jT = S.t;   /* pressed jump mid-air: if it lands within the window, it's a PERFECT */
  if (!S.gnd && K.wasGnd) K.airFrom = S.t;
  K.wasGnd = S.gnd;
  const onRail = S.plat && S.plat.rail;
  if (onRail) { if (S.t - (K.railT ?? -9) > 0.25) K.rEarn = chEarned(1.2); K.railT = S.t; K.grind += dt; if (K.rEarn) chGain(0.04*dt);   /* Nov 27: a grind only fills the chase bar if he jumped onto the rail */ K.v = Math.min(K.v + 160*dt, SKATE.base*1.6*SPD); if (Math.random() < dt*40) fx.push({k:'spark', x: S.x + (Math.random() - .5)*30, y: GROUND_Y + SKATE.railTop, vx: -120 - Math.random()*160, vy: -60 - Math.random()*120, t: 0}); }
  else { const bst = CHS.on ? Math.min(1, CHS.boost || 0) : 0; K.v += (SKATE.base*SPD*(1 + 0.14*K.stack)*(1 + 0.55*bst)*(CHS.on ? CHS.mul : 1)*(1 + (flowSpeed() - 1)*0.6) - K.v)*Math.min(1, dt*(bst > 0.05 ? 6 : 2)); }   /* boss chase: landed tricks fire him forward */
  if (!S.gnd && !(S.plat && S.plat.rail)) { if (K.tq && K.trick && S.t - K.trick.t >= 0.3) { const q = K.tq; K.tq = null; airTrick(q, 'q'); } }   /* tricks in the air come from swipes (see SWIPE below); a swipe that came too soon plays once the last trick has had its moment */
  else if (K.trick) { if (NTON()) { try { ntLand(K); } catch (_) {} } K.trick = null; S.focus = Math.min(100, S.focus + 2);   /* landed: style cash for chaining tricks in one jump */
    const n = K.combo || 1, pay = GAME.on && !K.fly ? 2*(n - 1) : 0; K.combo = 0; K.tq = null; for (let q = 0; q < Math.min(3, n); q++) flowLink('trick'); chGain(0.05*(CHS.on && K.tVal ? K.tVal : n)); K.tVal = 0;
    if (CHS.on && CHS.mul < 1) { CHS.mulT = 1; CHS.mulV = 0.6; }   /* any landed trick brings back the speed the wind took */
    if (!CHS.on) fx.push({k:'txt', x: S.x, y: GROUND_Y - 230, t: 0, s: n > 1 ? `LANDED ×${n}` : 'LANDED!', c: '#5BE3A0'});
    if (pay) { S.funds += pay; GAME.money = S.funds; GAME.best = Math.max(GAME.best, GAME.money); cashFlash(pay); } }
  if (!K.fly && !onRail && !S.bubble && !CHS.on) {   /* hazards on the board run on their own clock: a puddle or a ground demon every few seconds */
    K.hz = (K.hz ?? 2.2) - dt;
    if (K.hz <= 0) { if (!(window.__NEW && SKT) && enRoom() && !nearGap(1100) && (!L.tutorial || TUT.demons) && !rampRun()) {   /* (Nov 26: the tutorial's skate lessons stay clear unless a lesson asks for enemies) */ const n = demons.length; spawnDemon(); K.hz = demons.length > n ? 1.7 + Math.random()*1.4 : 0.5; } else K.hz = 0.5; } }
  for (const d of demons) if (d.type === 'ground' && !['dead', 'ash'].includes(d.state) && !d.skPassed && Math.abs(d.x - S.x) < 60) { d.skPassed = true;   /* rolling past a ground demon */
    if (S.y > -70 && !onRail) hurtPlayer(d); else fx.push({k:'txt', x: S.x, y: GROUND_Y - 230, t: 0, s: 'dodged!', c: '#fff'}); }
  const g = K.g;
  const mids = g.skate.mids || [], leg = K.leg || 0, tgt = leg < mids.length ? mids[leg].land : g.x1 + 170;   /* where this launch is meant to come down */
  if (K.fly && S.gnd && leg < mids.length && S.plat === mids[leg].p) {   /* touched down on the slab: roll on to its ramp */
    K.fly = false; K.leg = leg + 1; SLOMO.target = 1; SLOMO.k = 1; ARW.end(); S.vx = K.v; S.db = 0.22;
    fx.push({k:'txt', x: S.x, y: GROUND_Y + S.y - 240, t: 0, s: K.rampTricks ? 'NAILED IT' : 'LANDED!', c: '#5BE3A0'});
    if (K.rampTricks && GAME.on) { const pay = 3*K.rampTricks; S.funds += pay; GAME.money = S.funds; GAME.best = Math.max(GAME.best, GAME.money); cashFlash(pay); } K.rampTricks = 0; }
  const rampAt = (K.leg || 0) === 0 ? g.skate.ramp : mids[K.leg - 1].ramp, onSlab = (K.leg || 0) > 0 && S.plat === mids[K.leg - 1].p;
  if (!K.fly && !onRail && S.x >= rampAt && ((K.leg || 0) === 0 ? S.x < g.x0 + 30 : onSlab)) {   /* the ramp: launch clean over the crater (or the next stretch of it) */
    K.fly = true; const T = 1.23; S.vy = -1340;   /* Nov 22: ~15% higher, so the tricks have room */ S.gnd = false; S.plat = null; S.stretch = 1; S.jumped = true;
    S.vx = S.jvx = Math.max(K.v, (((K.leg || 0) < mids.length ? mids[K.leg || 0].land : g.x1 + 170) - S.x)/T); S.jm = 1; S.flip = 0.6;
    fx.push({k:'txt', x: S.x, y: GROUND_Y - 260, t: 0, s: K.stack >= 2 ? 'SEND IT!!' : 'SEND IT!', c: '#FFB020'});
    K.rampTricks = 0; SLOMO.target = SLOMO.k = SLOMO.slow; if (window.__skfx) window.__skfx.play('cslow');   /* S6 / S11 take turns */ setTimeout(() => { if (S.skate === K && K.fly) ARW.start(K); }, 160);
    for (let i = 0; i < 14; i++) fx.push({k:'dust', x: S.x, y: GROUND_Y - 6, vx: -Math.random()*260, vy: -Math.random()*120, t: 0, r: 3 + Math.random()*5}); }
  if (K.fly && S.gnd && S.x > g.x1) {   /* landed on the far side: the board shoots off, back on foot */
    SLOMO.target = 1; SLOMO.k = 1; ARW.end();
    if (K.rampTricks && GAME.on) { const pay = 3*K.rampTricks; S.funds += pay; GAME.money = S.funds; GAME.best = Math.max(GAME.best, GAME.money); cashFlash(pay); }
    if (K.rampTricks) fx.push({k:'txt', x: S.x, y: GROUND_Y - 275, t: 0, s: K.rampTricks >= 3 ? `PERFECT ×${K.rampTricks}` : K.rampTricks === 2 ? 'STYLE ×2' : 'NAILED IT', c: '#FFB020'});
    chGain(0.06 + 0.08*(K.rampTricks || 0)); if (CHS.on) { S.skate = null; RAILS = []; S.db = 0; } else { K.fly = false; K.post = true; RAILS = []; S.vx = K.v; }   /* Nov 29: every arrow nailed = he rides on, still on his board */ flowLink('ramp'); fx.push({k:'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: 'CLEAN!', c: '#5BE3A0'}); S.focus = Math.min(100, S.focus + 3 + 2*K.stack); }
  if (S.over || S.y > 60) { S.skate = null; RAILS = []; SLOMO.target = 1; SLOMO.k = 1; ARW.end(); }
}
let SKDROP = null;
function skDrop(K){ const g = K.g; SLOMO.target = SLOMO.k = 1; ARW.end(); if (window.__skfx) window.__skfx.play('cmiss');   /* M1 / M9 take turns */
  let best = null; for (const p of g.plats) { if (p.st === 'fall' || p.st === 'gone' || p.st === 'crack' || p.type === 'bounce' || p.blink || p.type === 'crumble' || p.sink) continue; const d = Math.abs(p.x - S.x) + (p.type === 'static' ? 0 : 160);   /* Nov 23: never a disappearing slab (blinking, crumbling, sinking): if there's no steady one, the nearest solid street */ if (!best || d < best.d) best = {p, d}; }   /* Nov 23: a steady slab first: never one that's crumbling, sinking, blinking or a bounce pad */
  let reachFail = false;   /* Nov 30 test version, Auto: he can't move on the slab he's set down on, so his next jump has to reach the next surface. Checked with the game's own jump arc. */
  if (best && window.__NEW && window.__CF && window.__CF.spdNow && (SET.ctl === 'auto' || SET.ctl === 'bot')) {
    const v = window.__CF.spdNow(), jv = Math.max(v, 436.2)*1.2;
    const airT = dh => { let y = 0, vy = -950, t = 0; const dt = 1/240; for (let i = 0; i < 1500; i++) { const gr = vy < -110 ? 2500 : vy < 110 ? 1500 : 2300; vy += gr*dt; y += vy*dt; t += dt; if (vy > 0 && y >= dh) return t; } return 99; };
    const reaches = q => { const x0 = q.x + pHW(q) - 20; let nx = null; for (const o of g.plats) if (o !== q && o.x > q.x + 40 && o.st !== 'gone' && o.st !== 'fall' && (!nx || o.x < nx.x)) nx = o;
      const top = nx ? nx.y : GROUND_Y, left = nx ? nx.x - pHW(nx) : g.x1, right = nx ? nx.x + pHW(nx) : 1e9, t = airT(top - q.y) - 0.05; if (t > 5) return false;
      const xl = x0 + 0.085*v + jv*t; return xl >= left + 14 && xl <= right - 14; };
    let ok = null; for (const q of g.plats) { if (q.st === 'fall' || q.st === 'gone' || q.st === 'crack' || q.type === 'bounce' || q.blink || q.type === 'crumble' || q.sink || q.saw || q.zip || !reaches(q)) continue; const d = Math.abs(q.x - S.x); if (!ok || d < ok.d) ok = {p: q, d}; }
    if (ok) best = ok; else if (!reaches(best.p)) { best = null; reachFail = true; } }
  BAILB = {x: S.x + 10, vx: 520, y: S.y, vy: -380, r: 0, t: 0, K};   /* the board sails on without him */
  S.skate = null; RAILS = []; S.db = 0; S.flip = 0; S.vy = Math.max(S.vy, 60);
  fx.push({k:'txt', x: S.x, y: GROUND_Y + S.y - 240, t: 0, s: 'MISSED!', c: '#FF5E8A'});
  if (!best && reachFail && g.skate) { const x = g.skate.board - 140; g.skate.got = false; S.x = x; S.y = 0; S.vy = 0; S.vx = S.jvx = 0; S.gnd = true; S.plat = null; S.fy = 0; S.inv = Math.max(S.inv || 0, 1); S.camMin = S.camHold = S.camX = Math.max(0, x - 260); fx.push({k: 'txt', x: x + 140, y: GROUND_Y - 290, t: 0, s: 'NEW BOARD', c: '#19C3E3'}); }   /* no slab here can be jumped from: back to the street before the crater, with a fresh board */
  else if (!best) { const fx1 = Math.abs(S.x - g.x0) < Math.abs(S.x - g.x1) ? g.x0 - 70 : g.x1 + 70; S.x = fx1; S.y = 0; S.vy = 0; S.vx = S.jvx = 0; S.gnd = true; S.plat = null; S.fy = 0; S.inv = Math.max(S.inv || 0, 1); }   /* no slab left at all: the nearest solid street */
  if (best) { const p = best.p; for (let i = 0; i < 10; i++) fx.push({k:'dust', x: S.x, y: GROUND_Y + S.y - 60, vx: (Math.random() - .5)*260, vy: -Math.random()*140, t: 0, r: 3 + Math.random()*4});
    const lng = window.__NEW && !p.saw && p.type === 'static' && (p.key === 'sl_long' || 2*pHW(p) >= 400);   /* Dec 2 (editor version): a long slab: he's set down at its start, already running */
    if (lng) { const au = SET.ctl === 'auto' || SET.ctl === 'bot', v = au && window.__CF && window.__CF.spdNow ? window.__CF.spdNow() : RUN_SPEED; S.x = p.x - pHW(p) + 36; S.y = p.y - GROUND_Y + sawTop(p, S.x); S.vy = 0; S.vx = v; S.jvx = 0; S.rb = au && window.__CF ? window.__CF.jog : 1; S.face = 1; S.gnd = true; S.plat = p; S.land = 0.3; S.jumped = false; S.inv = Math.max(S.inv || 0, 1); S.dropHold = null; }
    else {     S.x = p.x; S.y = p.y - GROUND_Y + sawTop(p, S.x); S.vy = 0; S.vx = S.jvx = 0; S.gnd = true; S.plat = p; S.land = 0.3; S.jumped = false; S.inv = Math.max(S.inv || 0, 1); S.dropHold = {p, t: 0.7}; }   /* set down on it, never into the crater (and held there a beat so nothing knocks him off) */
    for (let i = 0; i < 8; i++) fx.push({k:'dust', x: S.x + (Math.random() - .5)*40, y: GROUND_Y + S.y - 4, vx: (Math.random() - .5)*200, vy: -Math.random()*90, t: 0, r: 3 + Math.random()*4}); } }
const SLOMO = {k: 1, target: 1, slow: 0.12, burst: 0.6};   /* slow: the ramp flight; burst: a nailed trick plays faster, then it's slow motion again */ window.__slomo = () => [SLOMO.k, SLOMO.target];
/* everyday air tricks: swipe anywhere in the air. right = nose grab, left = tail grab, down = indy grab, up = pop shove-it. Chain them in one jump for a combo */
const SWIPE_TRICK = {r: 1, l: 2, d: 4, u: 3}, SWIPE_ALT = {r: 9, l: 10}, SW_N = {r: 0, l: 0};   /* right and left swipes alternate: right = 360 nose grab, then airwalk, then 360...; left = 360 tail grab, then Benihana, then 360... */
let NT_LD = 'r'; function swipeTrick(dir){ NT_LD = dir; if (NTON()) { const q = ntPick(dir); if (q) return q; } if (!SWIPE_ALT[dir]) return SWIPE_TRICK[dir]; return SW_N[dir]++ % 2 ? SWIPE_ALT[dir] : SWIPE_TRICK[dir]; }
function airTrick(k, from){ const K = S.skate; if (!K || S.hip) return;
  if (NTON() && !CHS.on && from === 'ramp' && k >= 5 && k <= 8 && ctReady()) k = ctPick();   /* Dec 2 (test version): crater-leap arrow tricks are the five new frame-drawn tricks (Superman, Front flip, No-Footer, Rodeo flip, Madonna, Method air, Christ air), each in turn */
  else if (NT_ONLY && NTON() && !CHS.on && from === 'ramp' && k >= 5 && k <= 8) k = {5: 15, 6: 16, 7: 13, 8: 14}[k];   /* ramp flights too: only new tricks */
  if (CHS.on && from !== 'ramp') { if (S.chAir && !S.bApex && (K.combo || 0) >= 2) return;   /* Nov 25: off a bouncer he's in big air: tricks all the way up and down */   /* a normal jump fits two tricks; three or more is for big air */
    if (from !== 'q' && K.trick && S.t - K.trick.t < 0.3) { K.tq = k; return; } }   /* each trick gets at least 0.3 s on screen */
  { const gd = demons.find(q => q.type === 'golem' && tgStage(q) === 2 && q.state !== 'ash' && q.state !== 'dead' && q.x - S.x > -30 && q.x - S.x < 210); if (gd && !CHS.on && !K.fly && !S.combo) { skStomp(gd); return; } }   /* the golem: rails or not */
  if (skCanStomp(K)) { const d = skStompTarget(); if (d) { skStomp(d); return; } }   /* off the rails only */
  if (!CHS.on && !K.fly && !S.gnd && !(S.plat && S.plat.rail) && tkFlyer() && !window.__NEW) k = 9;   /* any swipe at a flyer is an airwalk kick (Nov 30 test version: any trick, the jab does the hit) */
  K.trick = {k, t: S.t}; K.combo = (K.combo || 0) + 1;    /* a trick in the air arms the grounder stomp */
  if (CHS.on) { const C = CHS, grp = (NTON() ? ({1: 'r', 9: 'r', 10: 'r', 6: 'r', 2: 'l', 7: 'l', 3: 'u', 11: 'u', 12: 'u', 13: 'u', 14: 'u', 15: 'd', 4: NT_LD === 'l' ? 'l' : 'd'})[k] : ({1: 'r', 9: 'r', 2: 'l', 10: 'l', 3: 'u', 4: 'd'})[k]) || 'k' + k,   /* Dec 2: with the new lists every swipe direction counts as one trick, so mixing directions is what keeps the speed full */ H = C.tHist || (C.tHist = []);
    C.tRun = H.length && H[H.length - 1] === grp ? (C.tRun || 1) + 1 : 1; K.tVal = (K.tVal || 0) + [1, 0.6, 0.3][Math.min(2, C.tRun - 1)];   /* the same trick over and over goes stale: full, then 60%, then 30% of the speed */
    if (H.length >= 2 && !H.slice(-3).includes(grp)) FRESH = [{t0: performance.now(), w: freshWord()}];   /* one tag at a time */   /* a trick he hasn't done lately */
    H.push(grp); if (H.length > 6) H.shift(); }
  if (CHS.on) { fx.push({k: 'cfx', x: S.x, y: 0, t: 0, rot: Math.random()*6.28}); S.shake = Math.max(S.shake || 0, 0.08); return; }   /* boss chase: a sharp burst instead of the trick name */
  fx.push({k:'txt', x: S.x, y: GROUND_Y + S.y - 250, t: 0, s: TRICKS[k - 1].n, c: '#FFB020'});
  if (K.combo > 1 && from !== 'ramp') fx.push({k:'txt', x: S.x, y: GROUND_Y + S.y - 290, t: 0, s: 'COMBO ×' + K.combo, c: '#7FE9FF'}); }
/* big ramp launches: slow motion, and a short arrow combo to swipe. Nail it and the trick plays at full speed, then slow motion again for the next one */
const ARW_GRACE = 300;   /* ms after an arrow prompt appears when a wrong first swipe doesn't count */
const ARW = (() => { let shownAt = 0;
  const PAT = {1: ['r', 'u'], 2: ['l', 'd', 'l'], 3: ['l', 'r', 'l', 'r'], 4: ['d', 'u', 'd']}, PATH = {r: 'M4 13h17M15 7l6 6-6 6', l: 'M22 13H5M11 7l-6 6 6 6', u: 'M13 22V5M7 11l6-6 6 6', d: 'M13 4v17M7 15l6 6 6-6'};
  let el = null, K = null, seq = [], i = 0, k = 0, timer = 0, gapT = 0, last = 0, cb = null;
  /* Nov 25: kalimba melodies, one note per correct arrow (picked on the Intro & Arrow Sounds page). tone: B classic, G muted pluck, K warm low.
     tunes in semitones from middle C: D = Dusk, E = Ember, V = Velvet, N = Nocturne. A prompt picks one of the tunes made for its length */
  const KF0 = {B: 264.12, G: 409.1, K: 220.7}, KT = {D: {2: [-3, 11], 3: [-3, 4, 11], 4: [-3, 4, 7, 11], 5: [-3, 0, 4, 7, 11]}, E: {5: [16, 12, 11, 7, 9]}, V: {2: [5, 16], 3: [5, 9, 16], 4: [5, 9, 12, 16], 5: [5, 9, 12, 16, 14]}, N: {2: [4, 11], 3: [4, 7, 14], 4: [4, 11, 7, 14], 5: [4, 7, 11, 14, 9]}},
    KPOOL = {2: ['BD', 'BV', 'BN', 'GD', 'KD'], 3: ['BD', 'BV', 'BN', 'GD', 'KD'], 4: ['BD', 'BV', 'BN', 'KD'], 5: ['BE', 'BV', 'BN', 'KD']};
  let mel = null, melLast = '';
  function pickMel(n){ const m = Math.max(2, Math.min(5, n)), P = KPOOL[m].filter(c => c !== melLast), c = P[Math.floor(Math.random()*P.length)]; melLast = c; mel = {tone: c[0], notes: KT[c[1]][m]}; }
  function playNote(n){ if (!mel || !window.__skfx || !window.__skfx.note) return; const s = mel.notes[n % mel.notes.length]; window.__skfx.note('kal' + mel.tone, 261.63*Math.pow(2, s/12)/KF0[mel.tone]); }
  function ask(seq0, label, ms, done){ if (label !== 'CATCH HIM') ms *= ((window.__CF && window.__CF.arwK) || 1); cb = done; seq = seq0; i = 0; const b = box(), row = b.querySelector('.row'); row.innerHTML = seq.map((d, n) => `<div class="ar${n ? '' : ' nx'}"><svg viewBox="0 0 26 26"><path d="${PATH[d]}"/></svg></div>`).join(''); mel = null;   /* Nov 25: no kalimba on the chase catch prompts: those notes are for the crater trick leaps */
    b.querySelector('.lab').textContent = ''; b.dataset.gh = '1'; delete b.dataset.cr; b.className = 'on'; shownAt = performance.now();   /* boss chase catch: the see-through 'ghost' look, no label */ const bar = b.querySelector('.tb i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = `arwT ${ms}ms linear forwards`; clearTimeout(timer); timer = setTimeout(miss, ms); }   /* a one-off pattern with its own ending (the boss chase catch) */
  const box = () => el || (el = Object.assign(document.createElement('div'), {id: 'arw'}), el.innerHTML = '<div class="lab">SWIPE IT</div><div class="row"></div><div class="tb"><i></i></div>', document.body.appendChild(el), el);
  function airLeft(){ let y = S.y, vy = S.vy, t = 0; const h = 1/120; while (t < 4 && !(y >= 0 && vy > 0)) { vy += (vy < -110 ? 2500 : vy < 110 ? 1500 : 2300)*h; y += vy*h; t += h; } return t; }   /* game seconds until he's back down */
  function next(){ if (!K || !K.fly || S.skate !== K) return;
    if (airLeft() < 0.42) { if (el) el.className = ''; SLOMO.target = 1; return; }   /* no room to show another trick: no prompt, he just lands */
    const ks = [1, 2, 3, 4].filter(x => x !== last); k = ks[Math.floor(Math.random()*ks.length)]; last = k; i = 0;
    const tier = K.leg || 0;   /* Nov 23: the 2nd, 3rd... ramp of the same crater asks for more, faster; the first ramp stays as it was */
    if (tier < 1) seq = PAT[k];
    else { const n = Math.min(5, 3 + Math.ceil(tier*0.8)), D = ['l', 'r', 'u', 'd'], opp = {l: 'r', r: 'l', u: 'd', d: 'u'}; seq = [];
      for (let q = 0; q < n; q++) { let d; do { d = q && Math.random() < Math.min(0.35, 0.1 + 0.08*tier) ? opp[seq[q - 1]] : D[(Math.random()*4) | 0]; } while (q >= 2 && d === seq[q - 1] && d === seq[q - 2]); seq.push(d); } }   /* longer runs, with snap-back reversals the deeper he goes */
    const b = box(), row = b.querySelector('.row'); row.innerHTML = seq.map((d, n) => `<div class="ar${n ? '' : ' nx'}"><svg viewBox="0 0 26 26"><path d="${PATH[d]}"/></svg></div>`).join(''); pickMel(seq.length);
    b.querySelector('.lab').textContent = ''; b.dataset.gh = '1'; if (window.__NEW) b.dataset.cr = '1'; else delete b.dataset.cr; b.className = 'on'; shownAt = performance.now();   /* Dec 2 (test version): crater prompts sit up in the sky (data-cr) */   /* same see-through look as the boss chase, no trick name */
    const bar = b.querySelector('.tb i'); bar.style.animation = 'none'; void bar.offsetWidth; const tier2 = K.leg || 0, ms = ((window.__CF && window.__CF.arwK) || 1)*(tier2 < 1 ? 900 + seq.length*420 : Math.max(220, 1000 - 190*tier2)*0 + seq.length*Math.max(280, 390 - 40*tier2) + Math.max(500, 800 - 100*tier2));   /* Nov 23: a medium step up, not a wall */   /* deeper ramps: much less time per arrow */ bar.style.animation = `arwT ${ms}ms linear forwards`;
    clearTimeout(timer); timer = setTimeout(miss, ms); }
  function miss(){ if (!el) return; if (cb) { el.className = 'on miss'; const c = cb; cb = null; clearTimeout(gapT); gapT = setTimeout(() => { el.className = ''; c(false); }, 320); return; } el.className = 'on miss'; SLOMO.target = SLOMO.slow; clearTimeout(gapT); const k0 = K; gapT = setTimeout(() => { if (k0 && k0.fly && S.skate === k0) skDrop(k0); }, 300); }   /* missed it: he loses the board and drops onto the nearest platform */
  function input(dir){ if (!el || !/\bon\b/.test(el.className) || el.classList.contains('miss') || el.classList.contains('ok')) return;
    const a = el.querySelectorAll('.ar');
    if (i === 0 && dir !== seq[0] && performance.now() - shownAt < ARW_GRACE) return;   /* Nov 25: a wrong swipe in the first split second is a trick still on its way, not an answer: ignored (the timer keeps running) */
    if (dir !== seq[i]) { a[i] && a[i].classList.add('bad'); clearTimeout(timer); miss(); return; }
    playNote(i); a[i].classList.remove('nx'); a[i].classList.add('ok'); i++; if (a[i]) a[i].classList.add('nx');
    if (i >= seq.length && cb) { clearTimeout(timer); el.className = 'on ok'; const c = cb; cb = null; clearTimeout(gapT); gapT = setTimeout(() => { if (el && !cb && !K) el.className = ''; }, 450); c(true); return; }
    if (i >= seq.length) { clearTimeout(timer); el.className = 'on ok'; K.rampTricks = (K.rampTricks || 0) + 1; airTrick(k + 4, 'ramp');
      { const left = airLeft(); SLOMO.target = left < 0.31 ? Math.max(0.12, 0.9*left/0.48) : SLOMO.burst; }   /* the trick plays sped up... unless he's nearly down: then slow enough that it finishes before he lands */
      clearTimeout(gapT); gapT = setTimeout(() => { if (K && K.fly && S.skate === K) { SLOMO.target = SLOMO.slow; next(); } }, 480); } }   /* ...then back to slow motion for the next one */
  return { start(k0){ cb = null; K = k0; last = 0; next(); }, input, ask, asking: () => !!cb, active: () => !!(el && /\bon\b/.test(el.className)),
    end(){ K = null; cb = null; clearTimeout(timer); clearTimeout(gapT); if (el) el.className = ''; } };
})();
window.__ARW = ARW;
/* swipe reader: only while skating, never from the joystick or the buttons */
(() => {
  let P = null; const tr = () => document.getElementById('swTrail');
  const drawT = () => { const t = tr(); if (!t || !P) return; t.querySelector('path').setAttribute('d', 'M' + P.pts.map(p => p[0] + ' ' + p[1]).join(' L')); t.style.opacity = 1; };
  document.addEventListener('pointerdown', e => { if (!S.skate || PAUSED || (CHS.on && CHS.st === 'won') || e.target.closest('#joy, .btn, #bp, #paused, #pb, #home, #scr2, #result, #over')) return; P = {id: e.pointerId, pts: [[e.clientX, e.clientY]]}; }, true);
  document.addEventListener('pointermove', e => { if (!P || e.pointerId !== P.id) return; P.pts.push([e.clientX, e.clientY]); if (P.pts.length > 2) drawT(); }, true);
  const up = e => { if (!P || e.pointerId !== P.id) return; const pts = P.pts; P = null; const t = tr(); if (t) t.style.opacity = 0;
    const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1], dx = x1 - x0, dy = y1 - y0; let len = 0, turn = 0, pa = null;
    for (let n = 1; n < pts.length; n++) { const ddx = pts[n][0] - pts[n - 1][0], ddy = pts[n][1] - pts[n - 1][1], l = Math.hypot(ddx, ddy); if (l < 3) continue; len += l; const a = Math.atan2(ddy, ddx); if (pa !== null) { let d = a - pa; while (d > Math.PI) d -= 2*Math.PI; while (d < -Math.PI) d += 2*Math.PI; turn += d; } pa = a; }
    if (len < 36) { if (S.skate && !S.skate.fly && !ARW.asking()) golemRailHit('r'); return; }   /* a tap, not a swipe (Nov 23: a tap next to a Trash Golem is the board strike) */
    const dir = Math.abs(turn) > 4.6 && len > 110 ? 'c' : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u');
    attackQueued = false; const K = S.skate; if (!K) return;
    if (K.fly || ARW.asking()) { ARW.input(dir); return; }
    if (!S.gnd && !(S.plat && S.plat.rail) && SWIPE_TRICK[dir]) airTrick(swipeTrick(dir)); else if (SWIPE_TRICK[dir]) { try { if (window.__VLT && window.__VLT.hipPlant && window.__VLT.hipPlant()) return; } catch (_) {} golemRailHit(dir); } };
  document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true);
  window.__swipe = (dir) => { const K = S.skate; if (!K) return; if (K.fly || ARW.asking()) ARW.input(dir); else if (!S.gnd && !(S.plat && S.plat.rail) && SWIPE_TRICK[dir]) airTrick(swipeTrick(dir)); else if (SWIPE_TRICK[dir]) { try { if (window.__VLT && window.__VLT.hipPlant && window.__VLT.hipPlant()) return; } catch (_) {} golemRailHit(dir); } };
})();
const TRICKS = [{n: 'NOSE GRAB!'}, {n: 'TAIL GRAB!'}, {n: 'POP SHOVE-IT!'}, {n: 'INDY GRAB!'}, {n: 'METHOD AIR!'}, {n: 'JUDO AIR!'}, {n: 'ROCKET AIR!'}, {n: 'CHRIST AIR!'}, {n: 'AIRWALK!'}, {n: 'BENIHANA!'}, {n: 'KICKFLIP!'}, {n: 'HEELFLIP!'}, {n: 'TRE FLIP!'}, {n: 'IMPOSSIBLE!'}, {n: 'BOARD TOSS!'}, {n: 'COFFIN!'}, {n: 'HANDPLANT!'}, {n: 'SUPERMAN!'}, {n: 'FRONT FLIP!'}, {n: 'NO-FOOTER!'}, {n: 'RODEO FLIP!'}, {n: 'MADONNA!'}, {n: 'METHOD AIR!'}, {n: 'CHRIST AIR!'}];   /* 9-10 (Nov 21): two-frame tricks that alternate with the 360 grabs */
const TRK2 = {9: 1, 10: 1};   /* two-frame tricks: pose a in the air, pose b as he comes down to land */
function trkKey(T){ if (window.__NEW && (T.k === 6 || T.k === 7) && img['sk_t' + T.k + 'c'] && img['sk_t' + T.k + 'c'].naturalWidth) return 't' + T.k + 'c';   /* Dec 2 (test version): Judo Air / Rocket Air with skin and clothes colour-matched to his skating picture */
  if (T.k >= 11) { if (T.k === 16 && img.sk_nt_cof && img.sk_nt_cof.naturalWidth) return 'nt_cof'; if (T.k === 17 && img.sk_nt_hp && img.sk_nt_hp.naturalWidth) return 'nt_hp'; return 'jp'; } if (!TRK2[T.k]) return 't' + T.k; return 't' + T.k + ((S.t - T.t) > 0.32 && S.vy > 0 ? 'b' : 'a'); }   /* 1-4: everyday swipe tricks; 5-8: the big ramp tricks */
/* the drawn skating poses: st/c1/c2 = standing and crouching (chest to camera), jp = jump, p0 = side-on standing, p1..p6 = the kick-push loop, t1..t8 = tricks.
   Every picture was saved with his head 150px tall, so one scale fits them all (his head is 58 world px). ax: where the board's middle (or his front toe, side-on) sits in the picture */
const SKP = {"st":{"w":397,"h":970,"ax":198.0,"kind":"g34"},"c1":{"w":397,"h":824,"ax":199.8,"kind":"g34"},"c2":{"w":566,"h":607,"ax":273.7,"kind":"g34"},"jp":{"w":588,"h":692,"ax":null,"kind":"air"},"p0":{"w":350,"h":964,"ax":265.6,"kind":"gside"},"p1":{"w":434,"h":876,"ax":380.6,"kind":"gside"},"p2":{"w":537,"h":791,"ax":488.1,"kind":"gside"},"p3":{"w":575,"h":782,"ax":525.6,"kind":"gside"},"p4":{"w":500,"h":781,"ax":446.2,"kind":"gside"},"p5":{"w":358,"h":824,"ax":326.8,"kind":"gside"},"p6":{"w":384,"h":837,"ax":330.6,"kind":"gside"},"t1":{"w":639,"h":639,"ax":null,"kind":"air"},"t2":{"w":634,"h":663,"ax":null,"kind":"air"},"t3":{"w":689,"h":672,"ax":null,"kind":"air"},"t4":{"w":551,"h":559,"ax":null,"kind":"air"},"t5":{"w":965,"h":582,"ax":null,"kind":"air"},"t6":{"w":643,"h":681,"ax":null,"kind":"air"},"t7":{"w":429,"h":592,"ax":null,"kind":"air"},"t8":{"w":1110,"h":926,"ax":null,"kind":"air"},"t9a":{"w": 824, "h": 748, "ax": null, "kind": "air"},"t9b":{"w": 620, "h": 611, "ax": null, "kind": "air"},"t10a":{"w": 546, "h": 819, "ax": null, "kind": "air"},"t10b":{"w": 671, "h": 637, "ax": null, "kind": "air"}}, SK_K = 31/150*(window.__NEW ? 1.05 : 1);   /* Nov 30 test version: skating pictures 5% bigger, to match the walking puppet */   /* his head on foot is 31 world px tall */
/* ===== NEW SKATE TRICKS (Dec 2, test version only: window.__NEW) =====
   Swipes in the air now cycle through more tricks: up = pop shove-it, kickflip, heelflip, tre flip, impossible; down = indy grab, board toss; left = tail grab, benihana, coffin; right = nose grab, airwalk, handplant (only when there's time to land).
   Rails: each new grind alternates boardslide, darkslide and the old 50-50. A trick landing sometimes rolls out in a nose manual. */
const NTON = () => !!(window.__NEW && window.__NEW && window.__FT)   /* Dec 2 (19:10, test version): the chase uses the new trick lists too (no Coffin, no crater-leap tricks; see airTrick, ntPick) */;
/* Dec 2 (18:14, user): the full trick families: up = flips (shove-it, kickflip, heelflip, tre flip, impossible); left = grabs (360 tail grab clockwise, indy, rocket air); right = kicks (360 nose grab counterclockwise, airwalk, benihana, judo air); down = showstoppers (board toss, coffin; an indy grab when the air is too short). Rails: 50-50, boardslide, darkslide. Nose manual every other landing. */
const NT_ONLY = false;   /* TEMPORARY (Dec 2, user): the swipe matrix shows ONLY the new tricks; set false to bring back the old ones in the mix */
/* Dec 2 (13:30): the handplant is out of the air: it only happens on hippie-jump objects (a swipe at the cue). 14:16: left adds Rocket Air (7), right adds Judo Air (6) */
const NT_SEQ = NT_ONLY ? {u: [11, 12, 13, 14], d: [15, 16], l: [16, 7], r: [15, 6]} : {u: [3, 11, 12, 13, 14], l: [2, 4, 7], r: [1, 9, 10, 6], d: [15, 16]}, NT_N = {u: 0, d: 0, l: 0, r: 0};
function ntAirLeft(){ let y = S.y, vy = S.vy, t = 0; const h = 1/120; while (t < 4 && !(y >= 0 && vy > 0)) { vy += (vy < -110 ? 2500 : vy < 110 ? 1500 : 2300)*h; y += vy*h; t += h; } return t; }
function ntPick(dir){ const q = NT_SEQ[dir]; if (!q) return 0; const left = ntAirLeft(); for (let i = 0; i < q.length; i++) { const k = q[NT_N[dir]++ % q.length]; if (k === 17 && left < 0.6) continue; if (k === 15 && left < 0.5) continue; if (k >= 11 && k <= 14 && left < 0.5) continue; if (k === 16 && (left < 0.5 || CHS.on)) continue; return k; } return NT_ONLY ? 11 : dir === 'd' ? 4 : q[0]; }
function atkTrick(dir){ let k = swipeTrick(dir); if (!window.__NEW) return k; for (let i = 0; i < 4 && k === 16; i++) k = swipeTrick(dir); return k === 16 ? 7 : k; }   /* Dec 2 (editor version): the coffin is a trick only, never an attack */
function ntLand(K){ if (!K.trick || K.trick.rail || S.hip || (S.plat && S.plat.rail) || !S.gnd) return;
  try { if (window.__VLT && window.__VLT.list.some(o => !o.done && o.x > S.x && o.x - S.x < 760)) return; } catch (_) {}
  if (!NT_ONLY && ((K.nmN = (K.nmN || 0) + 1) % 2) === 0) return;   /* every other landing (every landing while NT_ONLY) */
  K.nmT = S.t + 0.2; fx.push({k: 'txt', x: S.x, y: GROUND_Y + S.y - 235, t: 0, s: 'NOSE MANUAL!', c: '#FFB020'}); S.focus = Math.min(100, S.focus + 2); }
const NT_RS = NT_ONLY ? ['nt_bs', 'nt_dk'] : ['nt_bs', 'nt_dk', null], NT_RN = ['BOARDSLIDE!', 'DARKSLIDE!'], NT_R = {n: 0};
/* ===== CRATER-LEAP TRICKS (Dec 2, test version only) =====
   Five momentous tricks for the arrow prompts on crater ramps, made with the image robot (claude/crater-tricks.md): Superman, Front flip, No-Footer, Rodeo flip, Madonna.
   Each is a sheet of 12 frames (4 x 3, assets/ct_<name>.png), 24 fps = 0.5 s of game time. Frame size, the board's centre / wheel-bottom anchor (ax, ay, in sheet px) and the scale
   (ks: world px per sheet px, in SK_K units) come from CT_META, matched on the board's length so the board is the same size as everywhere else. */
const CT_META = {"superman": {"fw": 588, "fh": 378, "ax": 316.5, "ay": 366.6, "ks": 1.8851}, "frontflip": {"fw": 364, "fh": 391, "ax": 183.3, "ay": 377.4, "ks": 1.9068}, "nofooter": {"fw": 350, "fh": 359, "ax": 232.5, "ay": 347.4, "ks": 1.999}, "rodeo": {"fw": 339, "fh": 359, "ax": 164.1, "ay": 354.6, "ks": 1.9068}, "madonna": {"fw": 395, "fh": 369, "ax": 198.3, "ay": 364.2, "ks": 1.8744}, "method": {"fw": 742, "fh": 546, "ax": 376, "ay": 528.6, "ks": 1.334}, "christ": {"fw": 940, "fh": 884, "ax": 566.5, "ay": 754.6, "ks": 1.334}}, CT_ORDER = ['superman', 'frontflip', 'nofooter', 'rodeo', 'madonna', 'method', 'christ'], CTI = {}; let ctSt = 0, ctN = 0;
function ctLoad(){ if (ctSt) return; ctSt = 1; CT_ORDER.forEach(n => { fetch('assets/ct_' + n + '.png').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { const i = new Image(); i.onload = () => { if (window.__NEW) ctShrink(n, i); else CTI[n] = i; }; i.src = URL.createObjectURL(b); }).catch(() => { ctSt = 0; }); }); }   /* (plain files, not in a pack: only the test version fetches them) */
if (window.__NEW) { try { ctLoad(); } catch (_) {} }
const ctReady = () => CT_ORDER.every(n => CTI[n] && (CTI[n].naturalWidth || CTI[n].width));
/* Dec 2 (test): the trick sheets are huge (Christ air 3760x2652 = about 40 MB once unpacked) but are drawn at less than half that size. Each sheet is unpacked
   once, off to the side, then copied into a smaller canvas (only as sharp as the screen can show, plus a margin), one sheet at a time with a pause between.
   A canvas never has to be unpacked again, so the first leap of each trick no longer stalls, and the phone keeps about 4x less in memory. */
const CTQ = []; let ctBusy = false;
function ctShrink(n, i){ CTQ.push([n, i]); if (!ctBusy) ctNext(); }
function ctNext(){ const j = CTQ.shift(); if (!j) { ctBusy = false; return; } ctBusy = true; const [n, i] = j, M = CT_META[n];
  const go = () => { try { const q = Math.min(1, M.ks*SK_K*1.7), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth*q); c.height = Math.round(i.naturalHeight*q); const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); c.__q = c.width/i.naturalWidth; CTI[n] = c; try { URL.revokeObjectURL(i.src); } catch (_) {} } catch (_) { CTI[n] = i; } setTimeout(ctNext, 250); };
  try { (i.decode ? i.decode() : Promise.resolve()).then(go, go); } catch (_) { go(); } }
const ctPick = () => 18 + (ctN++ % 7);
function ctDraw(sx, e, by, k){ const n = CT_ORDER[k - 18], im = CTI[n], M = CT_META[n], DUR = 0.5; if (e >= DUR || !im || !M) return drawSkPose(sx, 'jp');
  const f = Math.min(11, Math.floor(e/DUR*12)), s = M.ks*SK_K, wb = by - 11.6*SK_K;   /* wb: where the board's wheels are in the flip tricks too */
  ctx.save(); if (S.inv > 0 && Math.floor(S.inv*14)%2 === 0 && (!window.__NEW || S.t < (S.blinkTo || 0))) ctx.globalAlpha = 0.45;
  const q = im.__q || 1; ctx.drawImage(im, (f % 4)*M.fw*q, Math.floor(f/4)*M.fh*q, M.fw*q, M.fh*q, sx - M.ax*s, wb - M.ay*s, M.fw*s, M.fh*s); ctx.restore(); return true; }
const NT = (() => {
  const sm = x => x*x*(3 - 2*x), eo = x => 1 - (1 - x)*(1 - x);
  function ok(k){ const im = img['sk_' + k]; return im && im.naturalWidth; }
  function poseKey(K){ if (!NTON() || S.hip || !K) return null;
    const rail = S.plat && S.plat.rail;
    if (rail && S.gnd) { if (K._rp !== S.plat) { K._rp = S.plat; K._rs = NT_RS[NT_R.n++ % NT_RS.length]; if (K._rs) fx.push({k: 'txt', x: S.x, y: GROUND_Y + S.y - 250, t: 0, s: NT_RN[K._rs === 'nt_bs' ? 0 : 1], c: '#FFB020'}); }
      if (K._rs && ok(K._rs)) return K._rs; return null; }
    K._rp = null;
    if (!rail && S.gnd && K.nmT != null && S.t >= K.nmT && S.t < K.nmT + 0.85 && !S.pre && !keys.duck && ok('nt_nm')) return 'nt_nm';
    return null; }
  function draw(sx, T){ const e = S.t - T.t, k = T.k, by = GROUND_Y + S.y + RISE_Y + 7, jp = img.sk_jp, bd = img.sk_board;
    if (!jp || !jp.naturalWidth) return false;
    if (k >= 18 && k <= 24) return ctDraw(sx, e, by, k);
    if (k === 16 || k === 17) return art(sx, T, e, by, k);
    const DUR = {11: 0.55, 12: 0.55, 13: 0.66, 14: 0.62, 15: 0.56}[k]; if (e >= DUR || !bd || !bd.naturalWidth) return drawSkPose(sx, 'jp');
    /* Dec 2 (12:20, test version): the pop. A beat in the crouch, then he snaps into a flip pose (flick, heel kick or knees-up) and rises while the board drops away and rolls
       side -> grip -> side -> bottom (its own pictures), then he is back in the crouch to catch it */
    const u = e/DUR, s = sm(u), bw = 397*SK_K, bh = 184*397/787*SK_K, hop = Math.sin(Math.PI*Math.min(1, u*1.15))*(k === 15 ? 12 : 9);
    const A = 0.12, B = 0.86, v = u < A ? 0 : u > B ? 1 : (u - A)/(B - A), mid = u >= A && u < B, lift = 70*SK_K*Math.sin(Math.PI*v), gap = (k === 15 ? 0 : 30*SK_K)*Math.sin(Math.PI*v);
    const bk = {11: 'nt_ff', 12: 'nt_hk', 13: 'nt_ff', 14: 'nt_t3', 15: 'nt_t3'}[k], bim = img['sk_' + bk], feet = by - 115*SK_K;
    ctx.save(); if (S.inv > 0 && Math.floor(S.inv*14)%2 === 0 && (!window.__NEW || S.t < (S.blinkTo || 0))) ctx.globalAlpha = 0.45;   /* Dec 2: blink only after a real hit (as drawMe does), never for the tiny guard timers vaults and rolls keep */
    if (mid && bim && bim.naturalWidth) { const P = SKP[bk], w = P.w*SK_K, h = P.h*SK_K, pz = 0.9 + 0.1*eo(Math.min(1, (u - A)/0.08));   /* snaps in with a small pop */
      ctx.save(); ctx.translate(sx + (P.dx || 0)*SK_K, feet - lift - hop); ctx.scale(pz, pz); ctx.drawImage(bim, -w/2, -h, w, h); ctx.restore(); }
    else ctx.drawImage(jp, 0, 0, 588, 577, sx - 588*SK_K/2, by - 692*SK_K - hop, 588*SK_K, 577*SK_K);   /* the crouch: Naje alone, the board drawn on its own */
    let bx = sx, by2 = by - 58*SK_K + hop*0.6 + gap, rot = 0, sxs = 1, px = bx, py = by2, th = 0, dir = 1;
    if (k === 11) th = Math.PI*2*sm(v);   /* kickflip */
    else if (k === 12) { th = Math.PI*2*sm(v); dir = -1; rot = -0.12*Math.sin(Math.PI*v); bx += 6*Math.sin(Math.PI*v); }   /* heelflip: rolls the other way */
    else if (k === 13) { th = Math.PI*2*sm(v); sxs = Math.max(0.12, Math.abs(Math.cos(Math.PI*2*sm(Math.min(1, v*1.05))))); }   /* tre flip: shove-it spin and flip together */
    else if (k === 14) { rot = -Math.PI*2*sm(v); px = sx - bw*0.2; py = by2 - 4; bx = px + bw*0.2*Math.cos(rot); by2 = py + bw*0.2*Math.sin(rot); }   /* impossible: wraps round his back foot */
    else if (k === 15) { const q = Math.sin(Math.PI*v); bx = sx + 120*SK_K*q; by2 = by - 58*SK_K + hop*0.6 - 470*SK_K*q; rot = Math.PI*2*sm(v); }   /* board toss (Dec 2, 13:30): kicked up across the front of him (drawn over him), faster, one smooth end-over-end flip, back flat under his feet for the catch */
    const bp = 1;   /* Dec 2 (12:30): no more swell: the board's own flip pictures carry the trick now */
    ctx.translate(bx, by2); ctx.rotate(rot); ctx.scale(sxs*bp, bp);
    const tg = k === 15 ? Math.sin(Math.PI*v) : 0;   /* Dec 2 (13:35): board toss: a twinkling glow around the flying board */
    if (tg > 0.01) { ctx.shadowColor = 'rgba(110,225,255,' + (0.8 + 0.2*Math.sin(S.t*31)).toFixed(3) + ')'; ctx.shadowBlur = (16 + 12*tg + 5*Math.sin(S.t*23))*(VIEW.scale || 1); }
    const c = Math.cos(th), sn = Math.sin(th)*dir, fl = sn > 0 ? img.sk_nt_bg : img.sk_nt_bb;
    if (c*c >= sn*sn || !fl || !fl.naturalWidth) { ctx.save(); ctx.scale(1, Math.abs(c) < 0.1 ? 0.1*Math.sign(c) : c); ctx.drawImage(bd, -bw/2, -bh/2, bw, bh); ctx.restore(); }   /* side view (upside down past halfway); whichever face is turned more toward us is drawn */
    else { const fh = fl.naturalHeight*bw/fl.naturalWidth; ctx.save(); ctx.scale(1, Math.abs(sn)); ctx.drawImage(fl, -bw/2, -fh/2, bw, fh); ctx.restore(); }   /* grip or bottom facing us */
    if (tg > 0.01) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; const bhh = 184*397/787*SK_K;   /* the twinkles: small four-point stars popping on and off along the deck */
      for (let i = 0; i < 6; i++) { const ph = S.t*9 + i*1.9, a = Math.min(1, 1.3*Math.pow(Math.max(0, Math.sin(ph)), 2)*Math.min(1, tg*2)); if (a < 0.03) continue;
        const px2 = (-0.55 + i*0.22)*bw + 6*Math.sin(i*2.3), py2 = (i % 2 ? -1 : 1)*bhh*(0.75 + 0.25*Math.sin(i*1.7)), r = (1.5 + 1.3*a)*(1 + 0.15*(i % 3));
        ctx.save(); ctx.translate(px2, py2); ctx.rotate(Math.PI/4*(i % 2)); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(120,225,255,1)'; ctx.shadowBlur = 6*(VIEW.scale || 1); ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(0, -r*2); ctx.lineTo(r*0.35, -r*0.35); ctx.lineTo(r*2, 0); ctx.lineTo(r*0.35, r*0.35); ctx.lineTo(0, r*2); ctx.lineTo(-r*0.35, r*0.35); ctx.lineTo(-r*2, 0); ctx.lineTo(-r*0.35, -r*0.35); ctx.closePath(); ctx.fill(); ctx.restore(); } }
    ctx.restore();
    if (u < 0.5) { ctx.save(); ctx.globalAlpha = 0.5*(1 - u*2); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, by - 50*SK_K, 24 + 90*u, 0, 6.3); ctx.stroke(); ctx.restore(); }
    return true; }
  function art(sx, T, e, by, k){ const key = k === 16 ? 'nt_cof' : 'nt_hp', P = SKP[key], im = img['sk_' + key], DUR = k === 16 ? 0.62 : 0.66; if (e >= DUR || !P || !im || !im.naturalWidth) return drawSkPose(sx, 'jp');
    const F = k === 16 ? 0.78 : 0.84, u = e/DUR, a = u < 0.14 ? eo(u/0.14) : u > 0.84 ? 1 - sm((u - 0.84)/0.16) : 1, w = P.w*SK_K*F, h = P.h*SK_K*F, c = k === 16 ? by - h/2 - 22*SK_K - 5*Math.sin(Math.PI*u) : by - 346*SK_K*F;   /* Dec 2 (13:20): coffin and handplant scaled to match his other poses (head size) */
    ctx.save(); if (S.inv > 0 && Math.floor(S.inv*14)%2 === 0 && (!window.__NEW || S.t < (S.blinkTo || 0))) ctx.globalAlpha = 0.45;   /* Dec 2: blink only after a real hit (as drawMe does), never for the tiny guard timers vaults and rolls keep */
    ctx.translate(sx, c); const sc = 0.55 + 0.45*a; ctx.rotate(k === 16 ? (-0.07 + 0.14*u) : 0.06*Math.sin(u*Math.PI*2)); ctx.scale(sc, sc); ctx.globalAlpha *= Math.min(1, 0.25 + a);
    ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore();
    if (u < 0.45) { ctx.save(); ctx.globalAlpha = 0.5*(1 - u/0.45); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, c, 30 + 110*u, 0, 6.3); ctx.stroke(); ctx.restore(); }
    return true; }
  return {poseKey, draw}; })();
Object.assign(SKP, {t6c: {"w":643,"h":681,"ax":null,"kind":"air"}, t7c: {"w":429,"h":592,"ax":null,"kind":"air"}, nt_cof: {w: 1024, h: 286, ax: 512, kind: 'air'}, nt_nm: {w: 546, h: 863, ax: 273, kind: 'air'}, nt_dk: {w: 705, h: 637, ax: 340, ay: 584, kind: 'g34'}, nt_hp: {w: 590, h: 982, ax: 295, kind: 'air'}, nt_bs: {w: 683, h: 709, ax: 342, ay: 590, kind: 'g34'}, nt_ff: {w: 696, h: 607, kind: 'air'}, nt_hk: {w: 709, h: 586, kind: 'air'}, nt_t3: {w: 689, h: 518, kind: 'air'}, nt_bb: {w: 787, h: 241, kind: 'air'}, nt_bg: {w: 787, h: 249, kind: 'air'}});
function skPoseKey(){ const K = S.skate; if (!K || S.zip || S.bubble || XF) return null;
  if (S.hip) { try { const hk = VLT.hipKey(); if (hk) return hk; } catch (_) {} }   /* Dec 2: hippie jump poses (hipA = Naje alone in the air, the board drawn under the object) */
  { const nk = NT.poseKey(K); if (nk) return nk; }   /* Dec 2 test version: boardslide / darkslide on rails, nose manual after a trick landing */
  let k; const rail = S.plat && S.plat.rail, now = S.t;
  if (!S.gnd && !rail) k = 'jp';
  else if (S.pre > 0) k = 'c2';
  else if (keys.duck) { k = 'c2'; if (!rail) { K.pushT = now + 0.15; K.first = 0; } }   /* (on a rail too: he sinks into the deep crouch on the grind) */   /* holding down on the board: the deep crouch-ride (the jump wind-up pose); kick-pushes pick up again a beat after letting go */
  else if (CHS.on && (CHS.boost || 0) > 0.25 && !rail) k = 'c1';   /* boss chase speed burst: he tucks low on the board */
  else if (rail) k = 'c1';
  else if (K.landT != null && now - K.landT >= 0 && now - K.landT < 0.2) k = now - K.landT < 0.09 ? 'c2' : 'c1';   /* soaks up the landing */
  else { if (K.pushT == null) { K.pushT = now; K.first = 1; }   /* hopping on: straight into kick-pushes */
    const F = 0.105, pre = K.first ? 0.2 : 0, e = now - K.pushT, n = (K.first ? 2 : 1)*6;
    if (e < 0) k = 'st';
    else if (e < pre) k = 'p0';
    else { const i = Math.floor((e - pre)/F); if (i < n) k = 'p' + (1 + i % 6); else { k = 'st'; if (e > pre + n*F + 2.6) { K.pushT = now; K.first = 0; } } } }
  const im = img['sk_' + k]; return im && im.naturalWidth ? k : null; }
function drawSkPose(sx, k){ if (k === 'hipA') { try { return VLT.hipDraw(sx); } catch (_) { return false; } } const P = SKP[k], im = img['sk_' + k]; if (!P || !im || !im.naturalWidth) return false;
  const w = P.w*SK_K, h = P.h*SK_K, by = GROUND_Y + S.y + RISE_Y + 7;   /* by: where the wheels touch */
  ctx.save(); if (S.inv > 0 && Math.floor(S.inv*14)%2 === 0 && (!window.__NEW || S.t < (S.blinkTo || 0))) ctx.globalAlpha = 0.45;   /* Dec 2: blink only after a real hit (as drawMe does), never for the tiny guard timers vaults and rolls keep */
  ctx.drawImage(im, P.kind === 'air' ? sx - w/2 : sx - P.ax*SK_K + (P.kind === 'gside' ? 15 : 0), by - (P.ay != null ? P.ay*SK_K : h), w, h);
  ctx.restore(); return true; }
function drawTrick(sx){ if (S.skate.trick.k >= 11) { try { return NT.draw(sx, S.skate.trick); } catch (_) { return false; } } const T = S.skate.trick, fk = trkKey(T), P = SKP[fk], im = img['sk_' + fk]; if (!P || !im || !im.naturalWidth) return false;
  /* snapping into a trick: he punches up in size and springs back, buzzes for a beat, flashes, and a ring with sparks bursts out behind him, so it reads even at phone size */
  const e = Math.max(0, S.t - T.t), u = Math.min(1, e/0.12), GROW = T.k === 3 || T.k === 4, eo = x => 1 - (1 - x)*(1 - x), sm = x => x*x*(3 - 2*x),
    /* indy + shove-it: snap up to 1.275x with a little overshoot, hold, snap back down with a tiny dip */
    punch = GROW ? (e < 0.07 ? 1 + 0.335*eo(e/0.07) : e < 0.13 ? 1.335 - 0.06*sm((e - 0.07)/0.06) : e < 0.3 ? 1.275 : e < 0.38 ? 1.275 - 0.315*sm((e - 0.3)/0.08) : e < 0.46 ? 0.96 + 0.04*sm((e - 0.38)/0.08) : 1) : 1 + 0.34*Math.exp(-e*13)*Math.cos(e*36),
    sq = GROW && e < 0.14 ? 0.16*(1 - e/0.14) : 0,   /* stretches tall and thin for a blink as he pops */
    /* nose + tail grab: whip over to 40 degrees, hold it, then level back out before he comes down */
    SPIN = 0.45, sdir = T.k === 2 ? 1 : T.k === 1 ? -1 : 0, rot = sdir && e < SPIN ? sdir*Math.PI*2*sm(e/SPIN) : 0,   /* tail grab: one full turn to the right; nose grab: one full turn to the left; both ease in and out */ buzz = e < 0.2 ? 1 - e/0.2 : 0, SH = T.k === 3, sqN = SH ? 0 : sq, bzN = SH ? 0 : buzz;   /* pop shove-it: the snap (stretch, shake, echoes, rings, flash) belongs to the board, not to him */
  const h = P.h*SK_K*punch*(1 + sqN), w = P.h*SK_K*punch*(1 - sqN*0.6)*P.w/P.h, cy = GROUND_Y + S.y + RISE_Y + 7 - P.h*SK_K/2 + Math.cos(e*170)*3.5*bzN; sx += Math.sin(e*150)*4.5*bzN;
  const CUT = 0.778, bdrop = SH ? 8*Math.sin(Math.PI*Math.min(1, e/0.4)) : 0, bcx = SH ? (325/689 - 0.5)*w : 0, bcy = SH ? (600/672 - 0.5)*h + bdrop : 0, fxX = sx + bcx, fxY = cy + bcy;
  if (e < 0.34) { const q = e/0.34, r = 34 + 96*(1 - (1 - q)*(1 - q)); ctx.save(); ctx.globalAlpha = (1 - q)*0.9; ctx.strokeStyle = '#FFD25A'; ctx.lineWidth = 6*(1 - q) + 1; ctx.beginPath(); ctx.arc(fxX, fxY, r, 0, 6.3); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { const a = i*0.628 + T.k, r0 = r*0.72, r1 = r*1.12; ctx.beginPath(); ctx.moveTo(fxX + Math.cos(a)*r0, fxY + Math.sin(a)*r0); ctx.lineTo(fxX + Math.cos(a)*r1, fxY + Math.sin(a)*r1); ctx.stroke(); } ctx.restore(); }
  /* pop shove-it: he hangs above the board (and swells with it); the board whips round under him (it narrows to a sliver, comes back mirrored, and round again), pops bigger than he does, stretches and shakes */
  const flip = SH ? Math.cos(Math.PI*2*sm(Math.min(1, e/0.36))) : 1, bp = SH ? 1 + 0.32*(e < 0.07 ? eo(e/0.07) : e < 0.3 ? 1 : e < 0.4 ? 1 - sm((e - 0.3)/0.1) : 0) : 1;
  const put = part => { if (!SH) { ctx.drawImage(im, -w/2, -h/2, w, h); return; }   /* part 1: the board alone */
    if (!part) ctx.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight*CUT, -w/2, -h/2, w, h*CUT);
    ctx.save(); ctx.translate(bcx + Math.sin(e*150)*5*buzz, bcy + Math.cos(e*170)*4*buzz); ctx.scale(Math.sign(flip || 1)*Math.max(0.07, Math.abs(flip))*bp*(1 - sq*0.6), bp*(1 + sq)); ctx.translate(-bcx, -bcy);
    ctx.drawImage(im, 0, im.naturalHeight*CUT, im.naturalWidth, im.naturalHeight*(1 - CUT), -w/2, -h/2 + h*CUT, w, h*(1 - CUT)); ctx.restore(); };
  if (GROW && e < 0.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter';   /* two bright echoes of him burst outward, plus a second fast white ring */
    for (let n = 0; n < 2; n++) { const q = (e - n*0.07)/0.2; if (q < 0 || q > 1) continue; const k = 1.15 + 0.75*eo(q); ctx.globalAlpha = 0.42*(1 - q); if (SH) { ctx.save(); ctx.translate(fxX, fxY); ctx.scale(k, k); ctx.translate(-bcx, -bcy); put(1); ctx.restore(); } else ctx.drawImage(im, sx - w*k/2, cy - h*k/2, w*k, h*k); }
    if (e > 0.06 && e < 0.26) { const q = (e - 0.06)/0.2; ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4*(1 - q) + 1; ctx.beginPath(); ctx.arc(fxX, fxY, 26 + 150*eo(q), 0, 6.3); ctx.stroke(); } ctx.restore(); }
  /* slow motion: fading afterimages trail behind him */
  const slow = SLOMO.k < 0.8, now = performance.now(), G = T.gh || (T.gh = []);
  if (slow && (!G.length || now - G[G.length - 1].t > 70)) { G.push({wx: S.x, cy, t: now}); if (G.length > 5) G.shift(); } else if (!slow) G.length = 0;
  for (let n = 0; n < G.length - 1; n++) { const g = G[n], a = 0.07 + 0.05*n; ctx.save(); ctx.globalAlpha = a; ctx.filter = 'blur(1.5px)'; ctx.drawImage(im, sx + (g.wx - S.x) - w/2, g.cy - h/2, w, h); ctx.restore(); }
  if (e < 0.42) { const g = 1 - e/0.42; ctx.save(); ctx.shadowColor = `rgba(255,214,110,${g})`; ctx.shadowBlur = 30*VIEW.scale*g; ctx.translate(sx, cy); ctx.rotate(rot); put(1); put(1); ctx.restore(); }   /* a warm glow that fades */
  if (sdir && e < SPIN) { const uu = e/SPIN, om = sdir*Math.PI*2*6*uu*(1 - uu)/SPIN;   /* motion blur: fading copies smeared back along the turn, longer the faster he's spinning */
    for (let i = 7; i >= 1; i--) { ctx.save(); ctx.globalAlpha = 0.3*(1 - i/8); ctx.translate(sx, cy); ctx.rotate(rot - om*0.0085*i); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore(); } }
  ctx.save(); ctx.globalAlpha = Math.min(1, 0.4 + u); ctx.translate(sx, cy); ctx.rotate(rot); put();   /* nose grab tips 40 degrees back, tail grab 40 degrees forward; indy and shove-it swell and settle */
  if (e < 0.1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75*(1 - e/0.1); put(1); }   /* a quick bright flash on the first frames */
  ctx.restore(); return true; }
/* ===== BOSS CHASE (prototype): the Scammer grabs the shoes and runs; skate him down in three rounds =====
   Gap meter: tricks, grinds and clean landings close the gap; hits and time on foot open it. Full meter = a catch (swipe pattern) that takes one of his three health chunks. */
let CHASE_GO = false, CH_FINAL = false;
const CH_NO_THROW = true;   /* for now: no throwing, he just runs */
const CHS = {on: false};
/* ---- Nov 22: the Scammer's wind wall. His attacks don't hurt any more: a gust of pushed air slows Naje down.
   On a hit his speed drops (to 60% in the first chase), comes back on its own to 85% over 1.5 s, and the last bit only comes back when he lands a trick.
   It never drops below a floor, and there's 1 s of grace after a hit. Jump over a gust to dodge it. Each boss chase in a run throws them more often, with less warning. ---- */
const WIND = [
  {every: [7, 8],   warn: 0.8, drop: 0.60, auto: 0.85, floor: 0.70, pair: 0,   fake: 0},      /* chase 1 */
  {every: [5, 6],   warn: 0.6, drop: 0.55, auto: 0.80, floor: 0.70, pair: 0,   fake: 0},      /* chase 2 */
  {every: [4, 5],   warn: 0.5, drop: 0.50, auto: 0.75, floor: 0.65, pair: 0.3, fake: 0},      /* chase 3: sometimes two in a row */
  {every: [3.5, 4], warn: 0.4, drop: 0.50, auto: 0.75, floor: 0.65, pair: 0.3, fake: 0.25}];  /* chase 4 and on: and fake-out wind-ups */
