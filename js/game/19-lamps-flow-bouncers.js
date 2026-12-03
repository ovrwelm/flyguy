/* Nov 30 (picked on the Pole spin sounds page, test version only): T3 metal thunk on the grab, W9 bamboo whoosh through the spin, W6 whoosh at the leap. All CC0 (Freesound). Follows the Sound FX setting. */
const PSN = {ac: null, b: {}, st: 0, out: null};
function psnInit(){ if (!window.__NEW) return; if (PSN.ac) { if (PSN.ac.state !== 'running') { try { PSN.ac.resume(); } catch (_) {} } return; }
  try { PSN.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; } const ac = PSN.ac; ac.__dk = ac.createGain(); ac.__dk.connect(ac.destination); (window.__dks = window.__dks || []).push(ac); PSN.out = ac.__dk;
  if (!PSN.st) { PSN.st = 1; fetch('packs/psnd.json').then(r => r.json()).then(J => { for (const k in J) { const bin = atob(J[k]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); ac.decodeAudioData(u8.buffer, b => { PSN.b[k] = b; }, () => {}); } PSN.st = 2; }).catch(() => { PSN.st = 0; }); } }
['pointerdown', 'touchend', 'keydown', 'click'].forEach(e => addEventListener(e, psnInit, true));
const PSN_VOL = {grab: 0.8, spin: 0.7, leap: 0.7, hsHand: 0.8, hsPush: 0.7, rlDive: 0.7, rlCloth: 0.8};   /* (+ the dive roll's two, Dec 1: #860376 Whoosh, single, dry by DeqstersLab CC BY 4.0; #494797 Jacket/Cloth Rustle 9 by brandondelehoy CC0) */   /* (+ the handspring's two, Nov 30) */
function psn(k, dl){ try { const ac = PSN.ac; if (!window.__NEW || !ac || ac.state !== 'running' || !PSN.b[k] || SET.sfx <= 0) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = PSN.b[k]; g.gain.value = (PSN_VOL[k] ?? 0.7)*(SET.sfx/100); s.connect(g); g.connect(PSN.out); s.start(ac.currentTime + (dl || 0)); } catch (_) {} }
let LAMPS = [];   /* Nov 23: street lamps to whip around */
const LP = {k: 0.8, poleX: 48, gripH: 120, r: 52, dur: 0.5, vx: window.__NEW ? 1600 : 900, vy: window.__NEW ? 1130 : 1000};   /* Dec 1 test version: peak lowered from ~540 to 430 px above the street (vy 1350 to 1130); forward speed 1600 (10:29): lands ~1,870 px past the pole */   /* Dec 1 test version: forward speed cut in half (2600 to 1300): half the distance, same height and time in the air */   /* Nov 30 test version: the SLINGSHOT: about twice as far and a bit higher than before (the street layout reads these, so bounces still line up with the landing) */   /* Nov 23: a bigger throw */
/* Dec 1 (editor version, 11:06): the throw BURSTS off the pole: forward speed starts at LP.vx*LPB (3200) and eases out to LP.vx (1600) by the landing.
   u = time in the air / whole flight time: speed = vx*(1 + (LPB-1)*(1-u)^2), so distance = vx*T*(1 + (LPB-1)/3). Height and time in the air are unchanged.
   lampArc / lampPath are flowArc / flowPath for this throw, so the landing guard, the spark streak and the level layout follow the same curve. */
const LPB = window.__NEW ? 2 : 1;
const poleEaseX = (t, T, vx) => { const k = LPB - 1, u = Math.min(1, t/Math.max(T, 1e-3)); return vx*(Math.min(t, T) + Math.max(0, t - T) + k*T*(1 - Math.pow(1 - u, 3))/3); };
function lampArc(ly, top = 178, vx = LP.vx){ const T = flowArc(LP.vy, top, 1, ly), A = flowArc(LP.vy, top, 1, 0); return {dx: poleEaseX(T.dx, A.dx, vx), apex: T.apex, xa: poleEaseX(T.xa, A.dx, vx), vy: T.vy}; }
function lampPath(ly){ const A = flowArc(LP.vy, 178, 1, 0).dx; let y = -178, vy = -LP.vy, t = 0; const out = [], dt = 1/120; let lx = -99;
  while (t < 4) { vy += (vy < -110 ? 2500 : vy < 110 ? 1500 : 2300)*dt; y += vy*dt; t += dt; const x = poleEaseX(t, A, LP.vx); if (x - lx >= 58) { out.push({dx: x, y}); lx = x; } if (vy > 0 && y >= ly) break; }
  return out; }
function poleEase(){ if (!window.__NEW) return;
  if (S.poleFl != null && Math.max(S.rideT ?? -9, S.bncT ?? -9) > S.poleFl + 0.02) S.poleFl = null;   /* a bounce or another ride caught him mid-throw: that ride is in charge now */
  if (S.poleFl == null || !S.poleV) { if (!S.gnd) S.poleAirV = 0; return; }
  if (S.gnd) return; const u = Math.min(1, (S.t - S.poleFl)/S.poleT), v = S.poleV*(1 + (LPB - 1)*(1 - u)*(1 - u)); S.vx = S.jvx = v; S.poleAirV = v;
  if (!S.skate && S.vy > 0 && S.pRollTry !== S.poleFl && !attackQueued && !S.combo && window.__HSP) { const h = -S.y, tl = (-S.vy + Math.sqrt(S.vy*S.vy + 2*2300*Math.max(0, h)))/2300;   /* Dec 1 (editor version, 11:32): thrown on foot = he lands in a barrel roll (several, slowing to his running speed) */
    if (tl < 0.36 && h > 0) { S.pRollTry = S.poleFl; const vE = FLOW_VX()*1.05; if (window.__HSP.roll('pole', vE, v)) { S.poleFl = null; S.lampFly = null; S.poleAirV = 0; S.pCar = null; } } } }
/* Dec 1 (editor version, 11:26): the throw's momentum carries into the LANDING. He touches down at the throw's speed (~1,600) and eases back to his normal
   speed (running speed on foot, board speed on the board) over PCAR_T seconds: holds most of it at first, then fades smoothly. Only a clean landing from a
   throw starts it (not a hit mid-throw, not a bounce); it ends early if he's hurt, knocked off, grabs a pole or zip line, attacks into a combo, or turns back. */
const PCAR_T = 1.4;
function poleCarry(dt, target, dir){ if (!window.__NEW) return;
  if (S.poleAirV && S.gnd) { const v0 = Math.abs(S.poleAirV); S.poleAirV = 0; if (v0 > Math.max(0, target) + 60) S.pCar = {v0, t: 0, sk: S.skate || null}; }
  const C = S.pCar; if (!C) return;
  if (S.over || S.end || S.lamp || S.zip || S.combo || (S.knockT || 0) > 0 || S.hurt > 0.3 || C.sk !== (S.skate || null) || (!S.skate && dir < 0)) { S.pCar = null; return; }
  C.t += dt; const u = Math.min(1, C.t/PCAR_T), f = 1 - u*u*(3 - 2*u); if (u >= 1) { S.pCar = null; return; }
  if (!S.gnd || (!S.skate && dir <= 0)) return;   /* (in the air his jump keeps its own momentum; standing still in Manual: no push) */
  const v = target + (C.v0 - target)*f; if (v > S.vx) S.vx = v; }
function touchCheck(){ if (S.zip || S.combo || S.over || S.lamp || (S.knockT || 0) > 0) return;   /* any contact with a stand-in springs him */
  for (const b of BNC) { const B = BN[b.k]; if (!B.touch || S.t - (b.cd ?? -9) < 0.6 || Math.abs(S.x - b.x) > B.hw + 14) continue;
    try { if (B.touch === 'side' && window.__CF && window.__CF.rideOK && !window.__CF.rideOK(b)) continue; } catch (_) {}   /* Nov 28 test version, Auto: a street ride only fires if TAP was hit in the green zone */
    const hit = B.touch === 'side' ? S.y > -B.top + 6 : (S.y - 200 < -B.under && S.y > -B.top + 40 && S.vy < 200);
    if (!hit) continue; b.cd = S.t; b.sq = 0.28; S.ff = false; S.ffArm = false; S.vy = -B.v; S.gnd = false; S.plat = null; S.stretch = 1; S.jumped = true; S.land = 0; S.bApex = B.top + B.v*B.v/(2*2200);
    if (!S.skate && S.vx > -50) S.vx = S.jvx = FLOW_VX()*(B.touch === 'under' ? 1.6 : 1);   /* Nov 26: awnings fling him much higher (v 1250 -> 1720, about twice the height) and much farther */
    S.shake = Math.max(S.shake || 0, 0.09); S.bncT = S.rideT = S.t; flowLink('bounce', b); try { if (window.__CF && window.__CF.ride) window.__CF.ride(b, () => { S.funds += 3; if (GAME.on) GAME.money = S.funds; cashFlash(3); S.focus = Math.min(100, S.focus + 4); fx.push({k: 'txt', x: S.x, y: GROUND_Y + S.y - 250, t: 0, s: 'PERFECT! +$3', c: '#5BE3A0'}); }); } catch (_) {}   /* Nov 28 test version, Auto: tap jump just as a ride fires */ { const R = {can: 'trashride', truck: 'truckride', awn: 'awnride', mat: 'bpad', bw: 'wrapride', yoga: 'ballride', ball: 'ballride'}[b.k]; if (R) if (window.__skfx) window.__skfx.play(R); if (b.k === 'can' && window.__canclang) window.__canclang.play(); }  fx.push({k: 'txt', x: b.x, y: GROUND_Y - B.top - 60, t: 0, s: B.word, c: B.c}); return; } }
/* Nov 23: the WINDMILL. He grabs the pole up high and whips his whole body around his hand, faster and faster, lets go at full speed
   already aimed forward-up, and keeps tumbling out of it into the leap, settling upright as he flies. One unbroken motion. */
const HS_MIN = 0, HS_MAX = 100, HS_K = 0.6;   /* the old grip is the lowest; only jumping into it raises it */
const WM = {lift: 0.1, dur: window.__NEW ? 0.5 : 0.38, R: 220, a0: -0.25, aRel: -0.83 - 2*Math.PI, grip: 362};
function wmCenter(L0, a){ return [L0.x + 8 - Math.sin(a)*WM.R/2, -(WM.grip + (window.__NEW && L0.hs || 0)) + Math.cos(a)*WM.R/2]; }   /* Nov 30 test version: L0.hs = how much higher (or lower) he grips this time */
/* Nov 30 test version: a GUARD at the end of each pole's slingshot. A fire demon waits right where the throw comes down; slingshot into it and it's taken out.
   It stands still until he gets close on foot (or passes the pole without grabbing it), then fights like any other. */
const landDX = () => 80 + (window.__NEW ? lampArc(0).dx : flowArc(LP.vy, 178, LP.vx, 0).dx);
function poleGuards(){ window.__pgD = demons; if (!window.__NEW || (window.__NEW && SKT) || L.tutorial || CHS.on || BOSS.on || S.over || S.end) return;
  for (const L0 of LAMPS) { if (L0.en || L0.x - S.x > viewWNow + 500 || L0.x < S.x + 150) continue; L0.en = 1; const x = L0.x + landDX();
    if (!solidAt(x) || gaps.some(g => x > g.x0 - 120 && x < g.x1 + 120) || demons.some(d => d.state !== 'dead' && Math.abs(d.x - x) < 300)) continue;
    demons.push({type: 'ground', x, igOff: 0, hp: 2, state: 'guard', t: 0, speed: 1, flash: 0, bob: Math.random()*6, lunge: 0, stolen: 0, band: 'high', pole: L0}); }
  for (const d of demons) { if (d.state !== 'guard') continue; const L0 = d.pole, dx = d.x - S.x;
    if ((S.lampFly || (window.__NEW && S.hs && S.hs.dr && S.hs.dr.kind === 'pole')) && dx + 12 > -95 && dx + 12 < 95 && S.y > -130) {   /* (Dec 1: rolling into it counts too) */   /* Nov 30: only when his feet actually come down on it (was 140 px and up to 260 px high) */ d.state = 'approach'; d.hp = 1; S.atkType = 'kick'; hitDemon(d); fx.push({k: 'txt', x: d.x, y: GROUND_Y - 300, t: 0, s: 'SLINGSHOT!', c: '#ffd76a'}); S.shake = Math.max(S.shake || 0, 0.14); continue; }
    if (!S.lamp && !S.lampFly && !(window.__NEW && S.hs && S.hs.dr && S.hs.dr.kind === 'pole') && (dx < STOP.ground + 160 || (S.x > L0.x + 60 && L0.used === 0) || (L0.used && S.t - L0.used > 3))) { d.state = 'approach'; d.t = 0; } } }
function lampUpdate(dt){ const W = S.lamp; if (window.__NEW && LAMPS.length && !psSt) psLoad(); try { poleGuards(); } catch (_) {}
  if (S.lampFly) { const F = S.lampFly; F.t += dt; if (S.gnd || S.zip || S.combo || S.over || (S.bncT ?? -9) > F.t0 || F.t > 1.4) { if (window.__NEW && S.gnd && !S.skate && !S.zip && !S.combo && !S.over && F.t > 0.25) S.lampLand = {t: 0, x: S.x}; S.lampFly = null; } else wmTrail(); }
  if (S.lampLand) { S.lampLand.t += dt; if (S.lampLand.t > 0.26 || S.hs || S.vault || S.skate || S.zip || S.combo || S.over || S.lamp || (S.atk || 0) > 0 || !S.gnd) S.lampLand = null; }   /* Nov 30 test version: the pole-spin landing frames */
  if (!W) { const K = S.skate; if (S.zip || S.combo || S.over || (K && (K.fly || (S.plat && S.plat.rail))) || TKL.zip || S.end || S.drop || (S.knockT || 0) > 0 || (K ? K.v : S.vx) < 150) return;   /* Nov 23: on the board too (not mid crater-leap or on a rail) */
    for (const L0 of LAMPS) { if (L0.used && S.t - L0.used < 2) continue; const dx = L0.x - S.x; if (dx < 0 || dx > 46 || S.y < -300) continue;   /* runs (or jumps) into the pole: reaches up and grabs it high */
      L0.used = S.t; if (window.__NEW) L0.hs = Math.max(HS_MIN, Math.min(HS_MAX, HS_MIN + Math.max(0, -S.y)*HS_K));   /* Nov 30 test version: running into it = a lower grip; the higher he is when he reaches it, the higher he grips, spins and lets go */
      if (window.__NEW) { if (S.hs) S.hs = null; const x1 = L0.x + landDX() - 220; for (const d of demons) if (!d.pole && !['dead', 'ash'].includes(d.state) && !['thief', 'scam'].includes(d.type) && !d.turret && d.x > L0.x - 60 && d.x < x1) clearAway(d); }   /* Dec 1 (editor version): the flight path is cleared as he grabs the pole (the guard waiting at the landing stays): a hit mid-fling stops it, so nothing may sit in the way */   /* Dec 1 (editor version): grabbing a pole ends a handspring in progress (it used to finish after the release and snap him down to the street, so the fling stopped short of its spark trail) */
      S.lamp = {L: L0, t: 0, x0: S.x, y0: S.y, board: S.skate || null}; if (S.skate) { S.skate = null; RAILS = []; }   /* the board rides along under his feet: it's handed back at the release */ S.lampFly = null; S.wmTr = []; S.vy = 0; S.gnd = false; S.plat = null; S.atk = 0; S.ff = false; return; } return; }
  W.t += dt; const L0 = W.L; let cx, cy, a;
  if (W.t < WM.lift) { const u = W.t/WM.lift, e = u*u*(3 - 2*u), [sx, sy] = wmCenter(L0, WM.a0); cx = W.x0 + (sx - W.x0)*e; cy = (W.y0 - WM.R/2) + (sy - (W.y0 - WM.R/2))*e; a = WM.a0*e; }   /* reaching up into the grab */
  else { const u = Math.min(1, (W.t - WM.lift)/WM.dur); a = WM.a0 + (WM.aRel - WM.a0)*Math.pow(u, 1.6); [cx, cy] = wmCenter(L0, a); }
  W.a = a; W.cx = cx; W.cy = cy;
  if (window.__NEW && W.t >= WM.lift && !W.snd) { W.snd = 1; psn('grab'); psn('spin', 0.06); }
  if (W.t >= WM.lift && window.__skfx && !window.__NEW) { const spun = (WM.a0 - a)/(2*Math.PI), all = (WM.a0 - WM.aRel)/(2*Math.PI); if (spun >= (W.lp || 0) && all - spun > 0.5) { W.lp = (W.lp || 0) + 1; window.__skfx.play('lamp'); } }   /* V9: one whoosh for each loop around the pole */ S.x = cx; S.y = cy + WM.R/2; S.vx = 0; S.vy = 0; S.gnd = false; S.face = 1; wmTrail();
  if (W.t >= WM.lift + WM.dur) { if (window.__NEW) psn('leap'); else if (window.__skfx) window.__skfx.play('lampgo');   /* V3: the launch off the pole */ S.lamp = null; S.lampFly = {t: 0, t0: S.t, a: WM.aRel, w: (WM.aRel - WM.a0)*1.6/WM.dur*0.55};   /* let go at full speed: the throw and the spin carry straight on */
    if (W.board) { const K = W.board; S.skate = K; K.v = Math.max(K.v, Math.min(LP.vx, 900)); K.trick = null; K.airFrom = S.x; const k = K.g && K.g.skate; if (k && k.rails) RAILS = k.rails.map(([a0, a1]) => ({x: (a0 + a1)/2, hw: (a1 - a0)/2, y: GROUND_Y + SKATE.railTop, dx: 0, rail: true})); }
    const vxH = window.__NEW && L0.hs ? LP.vx*flowArc(LP.vy, 178, 1, 0).dx/flowArc(LP.vy, 178 + L0.hs, 1, 0).dx : LP.vx;   /* a higher grip falls further: the throw is eased off so he still comes down on the same spot */
    S.vx = S.jvx = vxH*LPB; S.poleV = vxH; S.poleT = flowArc(LP.vy, 178 + (window.__NEW && L0.hs || 0), 1, 0).dx; S.jm = 1; S.vy = -LP.vy; S.jumped = true; S.poleFl = S.t; S.offT = 1; S.stretch = 0; S.bncT = S.rideT = S.t; flowLink('swing', L0);
    fx.push({k: 'txt', x: L0.x, y: GROUND_Y - 430, t: 0, s: 'WHIP!', c: '#7fe6ff'}); S.shake = Math.max(S.shake || 0, window.__NEW ? 0.18 : 0.08); } }
function wmPose(){ if (S.lamp && S.lamp.a != null) return {cx: S.lamp.cx, cy: S.lamp.cy, a: S.lamp.a};   /* where his body is and how it's turned */
  const F = S.lampFly; if (!F) return null; const tau = 0.32, aU = F.a + F.w*tau*(1 - Math.exp(-F.t/tau)), set = Math.min(1, F.t/0.55), tgt = Math.round(aU/(2*Math.PI))*2*Math.PI + 0.3;
  return {cx: S.x, cy: S.y - WM.R/2, a: aU + (tgt - aU)*set*set}; }
function wmTrail(){ const P = wmPose(); if (!P) return; const T = S.wmTr || (S.wmTr = []); T.unshift({cx: P.cx, cy: P.cy, a: P.a}); if (T.length > 16) T.length = 16; }

/* Nov 30 test version: the hand-made pole-spin frames (18 of them, sheet at assets/pole_sheet.webp). Frames are drawn at 0.5 per sheet pixel (= 0.2 of the original art, the same scale as his puppet). */
const PSH = [[0, 0, 217, 393, -232.4, -394.0, -112.7, -214.6, -190.4, -1.6], [219, 0, 250, 395, -226.8, -410.0, -98.5, -222.8, -28.1, -13.2], [471, 0, 270, 487, -22.0, -485.2, 95.5, -206.4, 35.9, 1.2], [743, 0, 290, 428, -33.2, -426.4, 87.2, -200.3, 61.9, 1.2], [1035, 0, 720, 441, -240.0, -439.6, -12.0, -204.1, -37.6, 1.2], [0, 489, 343, 453, -97.6, -451.2, 86.1, -225.8, 82.7, 1.2], [345, 489, 289, 456, -36.8, -454.4, 91.6, -234.3, 67.0, 1.2], [636, 489, 329, 516, -175.2, -514.8, -64.3, -241.4, -72.6, 1.2], [967, 489, 223, 485, -25.2, -488.4, 73.4, -242.5, 76.1, 1.2], [1192, 489, 194, 309, -41.6, -469.6, 63.6, -312.8, 0.3, 1.2], [1388, 489, 280, 352, -24.4, -476.8, 108.0, -336.1, -0.8, 1.2], [1670, 489, 230, 320, 14.8, -480.0, 128.9, -333.6, -3.1, 1.2], [0, 1007, 262, 270, 129.2, -480.0, 265.8, -352.6, 238.5, -210.8], [264, 1007, 132, 241, 293.6, -501.2, 363.0, -381.6, 347.7, -260.8], [398, 1007, 263, 334, 328.4, -511.6, 474.2, -355.5, 545.5, -178.4], [663, 1007, 280, 405, 412.0, -442.4, 572.2, -246.1, 665.8, -37.6], [945, 1007, 297, 257, 484.0, -257.6, 625.0, -139.3, 623.4, -1.2], [1244, 1007, 219, 360, 577.2, -360.8, 719.2, -183.7, 610.9, -1.6]];   /* per frame: [sheetX, sheetY, w, h, left, top (against the pole's foot), bodyX, bodyY, feetX, feetBottom] */
const PS_W = [55, 55, 55, 75, 55, 55, 55, 55, 55, 55];   /* frames 3-12: relative lengths while he whips around */
const PS_WOB = {4: 3.2, 5: 2.4, 6: -2, 7: 1.4, 8: -0.8};   /* the pole's shiver after the grab, by frame */
let PSI = null, psSt = 0;
function psLoad(){ if (psSt) return; psSt = 1; fetch('assets/pole_sheet.webp').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { const i = new Image(); i.onload = () => { PSI = i; psSt = 2; }; i.src = URL.createObjectURL(b); }).catch(() => { psSt = 0; setTimeout(() => { psSt = psSt || 0; }, 5000); }); }   /* (its own loader: the sheet is a plain file, not in a pack) */
const PS_UNT = 0.21;   /* Dec 1 (editor version, 12:33): no untuck frame: straight from the tucked frame (14) to the puppet in his jump pose at 0.21 s (22-main-loop.js). Was 0.29 (12:28), 0.35 before */
function psFrame(){ if (S.lamp) { const t = S.lamp.t; if (t < WM.lift) return {n: t < WM.lift/2 ? 1 : 2, m: 'pole'};
    const u = Math.min(0.9999, (t - WM.lift)/WM.dur), tot = PS_W.reduce((a, b) => a + b, 0); let c = 0, n = 12; for (let i = 0; i < PS_W.length; i++) { c += PS_W[i]/tot; if (u < c) { n = 3 + i; break; } } return {n, m: 'pole'}; }
  if (S.lampFly) { const t = S.lampFly.t; return {n: t < 0.09 ? 13 : t < 0.21 ? 14 : t < (window.__NEW ? PS_UNT : 0.35) ? 15 : 16, m: 'fly'}; }
  if (S.lampLand) return {n: S.lampLand.t < 0.12 ? 17 : 18, m: 'land'}; return null; }
function psPuff(x, y, t, big){ ctx.save(); for (const [dx, dy, r] of [[-12, 0, 10], [4, -3, 13], [20, 1, 9], [-28, -2, 7]]) { const rr = (r + t*70*big)*0.9, al = Math.max(0, 0.55*(1 - t*2.2)); if (al <= 0) continue; ctx.fillStyle = `rgba(214,204,190,${al.toFixed(3)})`; ctx.beginPath(); ctx.ellipse(x + dx*(1 + t*3*big), y - 2 - t*30*big, rr, rr*0.7, 0, 0, 6.2832); ctx.fill(); } ctx.restore(); }
function psDraw(cam){ const im = PSI, f = psFrame(); if (!im || !im.naturalWidth || !f) return false; const m = PSH[f.n - 1], K = 0.5; let L, T;
  if (f.m === 'pole') { const W = S.lamp, x0 = W.L.x; const hs = W.L.hs || 0; L = x0 - cam + m[4]*K; T = GROUND_Y + m[5]*K - hs; S.psLast = {x: x0 + m[6]*K, y: GROUND_Y + m[7]*K - hs};
    if (W.t < 0.32) psPuff(x0 - 38 - cam, GROUND_Y, W.t/0.32, 1); }
  else if (f.m === 'fly') { const F = S.lampFly, X = S.x, Y = GROUND_Y + S.y - 100; if (!F.po) F.po = S.psLast ? {x: S.psLast.x - X, y: S.psLast.y - Y} : {x: 0, y: 0}; const k = Math.pow(Math.max(0, 1 - F.t/0.16), 2);
    L = X - cam + (m[4] - m[6])*K + F.po.x*k; T = Y + (m[5] - m[7])*K + F.po.y*k; }
  else { const X = S.x, Y = GROUND_Y + S.y, t = S.lampLand.t/0.26; L = X - cam + (m[4] - m[8])*K; T = Y + m[5]*K;
    ctx.save(); const al = Math.max(0, 1 - t*1.15), r = 30 + t*120; ctx.strokeStyle = `rgba(160,150,138,${(0.7*al).toFixed(3)})`; ctx.lineWidth = Math.max(1, 5*(1 - t)); ctx.beginPath(); ctx.ellipse(X - cam, Y + 4, r, r*0.16, 0, 0, 6.2832); ctx.stroke(); ctx.restore(); psPuff(X - cam - 40, Y, t, 1.6); psPuff(X - cam + 40, Y, t, 1.6); }
  ctx.drawImage(im, m[0], m[1], m[2], m[3], L, T, m[2]*K, m[3]*K); return true; }
function psWob(L0){ if (!window.__NEW || !S.lamp || S.lamp.L !== L0) return 0; const f = psFrame(); return f && f.m === 'pole' ? (PS_WOB[f.n] || 0) : 0; }
function drawLampNaje(cam){ if (window.__NEW && psDraw(cam)) return; const P = wmPose(); if (!P) return; const im = (window.__NEW && (img.nh1pc || img.nh1c)) || img.nh1p || img.nh1, a1 = ZIP.A[0], k = ZIP.sc, T = S.wmTr || [];
  if (!im || !im.naturalWidth) return;
  const one = (st, al) => { ctx.save(); ctx.translate(st.cx - cam, GROUND_Y + st.cy); ctx.rotate(st.a); ctx.globalAlpha = al; ctx.drawImage(im, -a1[0]*k, -a1[1]*k - WM.R/2, im.width*k, im.height*k); ctx.restore(); };
  const fade = S.lampFly ? Math.max(0, 1 - S.lampFly.t/0.45) : 1;
  if (T.length > 2 && fade > 0) { const pts = T.map(st => [st.cx - Math.sin(st.a)*WM.R*0.42 - cam, GROUND_Y + st.cy + Math.cos(st.a)*WM.R*0.42]);   /* the swirl: one smooth cyan smear along the path his feet just swept */
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    for (const [w, al] of [[70, 0.10], [40, 0.17], [14, 0.32]]) for (let i = 0; i < pts.length - 1; i++) { const f = 1 - i/(pts.length - 1); ctx.strokeStyle = `rgba(63,211,238,${(al*f*fade).toFixed(3)})`; ctx.lineWidth = w*(0.35 + 0.65*f); ctx.beginPath(); ctx.moveTo(...pts[i]); ctx.lineTo(...pts[i + 1]); ctx.stroke(); }
    ctx.restore();
    for (let i = Math.min(6, T.length - 1); i >= 1; i -= 1) one(T[i], (0.05 + 0.08*(6 - i)/6)*fade); }   /* ghost copies from a moment ago */
  if (S.lamp && S.lamp.board) { const c = Math.cos(P.a), sn = Math.sin(P.a), lx = -68, ly = 112; drawBoard(P.cx + lx*c - ly*sn - cam, GROUND_Y + P.cy + lx*sn + ly*c, P.a + 0.6); }   /* Nov 23: swinging on the board: it stays stuck to his feet */
  one(P, 1); }
function drawLamps(cam, front){ const im = img.lp_lamp; if (!im || !im.naturalWidth) return;
  for (const L0 of LAMPS) { if (front && !(S.lamp && S.lamp.L === L0 && S.lamp.back)) continue; const x = L0.x - cam; if (x < -200 || x > viewWNow + 260) continue;
    const w = im.width*LP.k, h = im.height*LP.k, px = LP.poleX*LP.k, wb = psWob(L0);
    if (wb) { const nn = psFrame().n, sl = 6; for (let sy = 0; sy < im.height; sy += sl) { const yw = (im.height - sy)*LP.k, dx = wb*Math.sin(yw/34 + nn)*Math.min(1, yw/110 + 0.3); ctx.drawImage(im, 0, sy, im.width, Math.min(sl, im.height - sy), x - px + dx, GROUND_Y + 4 - h + sy*LP.k, w, Math.min(sl, im.height - sy)*LP.k + 0.6); } }
    else ctx.drawImage(im, x - px, GROUND_Y + 4 - h, w, h); } }
var BNC = [], FOODL = [];
function drawFoodL(cam){ const g = GROUND_Y + 2; FOODL = FOODL.filter(f => (f.t += 1/60) < 5); for (const f of FOODL) { const im = img['fd_' + f.food + '_l']; if (!im || !im.naturalWidth) continue; const w = im.width*PG.fk, h = im.height*PG.fk; ctx.save(); ctx.globalAlpha = Math.min(1, (5 - f.t)/0.8); ctx.drawImage(im, f.x - cam - w/2, g - h + 3, w, h); ctx.restore(); } }
/* ===== Nov 23: FLOW CHAIN. Every clean move is a link: a takedown, a bounce, a crater hop, a zip line, a grind, a landed trick, a treat
   snatched out of the air, a crater cleared. Links have to keep coming: a clock runs down between them (only really on the ground: it
   holds still on a zip line, a rail or a ramp flight, and runs at half speed in the air). The chain builds speed on the open street and a
   little focus per link, and the level's best chain pays a bonus at the sale. A hit, a fall or a bail breaks it. Each thing links once. ===== */
const FLOW = {n: 0, t: 0, best: 0, seen: new WeakSet(), plat: null, gap: null, rail: null, lost: 0, shown: -1, el: null};
function flowOn(){ return (!L.tutorial || TUT.flow) && !CHS.on && !BOSS.on && !S.over && !S.end && !S.bubble && S.started; }
function flowWin(){ return Math.max(2.5, 3.5 - 0.05*FLOW.n); }
function flowReset(){ FLOW.n = 0; FLOW.t = 0; FLOW.best = 0; FLOW.seen = new WeakSet(); FLOW.plat = FLOW.gap = FLOW.rail = null; FLOW.lost = 0; }
function flowLink(kind, src){ if (L.tutorial) TUT.ev[kind] = (TUT.ev[kind] || 0) + 1;   /* the tutorial watches for these */ if (!flowOn()) return;
  if (src) { if (FLOW.seen.has(src)) return; FLOW.seen.add(src); }
  FLOW.n++; if (window.__skfx) window.__skfx.play('flow'); FLOW.t = flowWin(); FLOW.best = Math.max(FLOW.best, FLOW.n); FLOW.pop = 1; FLOW.kind = kind; window.__flowLog && window.__flowLog.push([kind, FLOW.n, Math.round(S.x)]);
  if (window.__NEW ? FLOW.n >= 3 && !(S.boost > 0) : FLOW.n >= 5 && FLOW.n % 2 === 1 && !(S.boost > 0)) S.focus = Math.min(100, S.focus + (window.__NEW ? 2 : 1));   /* Dec 1 (editor version): +2 for every link from ×3 */   /* Nov 23: Locked In is rarer: from ×5, every other link */
  if (FLOW.n % 5 === 0) { fx.push({k: 'txt', x: S.x, y: GROUND_Y + S.y - 290, t: 0, s: 'FLOW ×' + FLOW.n, c: FLOW.n >= 15 ? '#FFB020' : FLOW.n >= 10 ? '#5BE3A0' : '#3FD3EE'}); S.shake = Math.max(S.shake || 0, 0.05); } }
function flowKeep(){ if (FLOW.n && flowOn()) FLOW.t = Math.max(FLOW.t, flowWin()*0.7); }   /* a hit that doesn't finish the job: buys time, no link */
function flowBreak(){ if (FLOW.n >= 3) FLOW.lost = 0.7; FLOW.n = 0; FLOW.t = 0; FLOW.seen = new WeakSet(); FLOW.gap = null; }
function flowSpeed(){ return FLOW.n < 3 || nearGap(420) ? 1 : 1 + Math.min(0.12, 0.015*(FLOW.n - 2)); }   /* momentum on the open street only: craters keep their exact jump distances */
function flowBonus(){ return FLOW.best >= 5 ? Math.min(40, Math.round(FLOW.best*1.5)) : 0; }
function flowUpdate(dt){
  const el = FLOW.el || (FLOW.el = document.getElementById('flow')); if (!el) return;
  if (L.tutorial && TUT.flowDemo) { const u = (performance.now() - TUT.flowDemo)/1000, n = Math.min(8, 2 + Math.floor(Math.max(0, u - 0.5)/0.28));   /* Nov 25: the Flow card: the meter ticks up so you can see it */
    el.classList.add('on'); el.classList.remove('lost', 't2', 't3'); if (FLOW.shown !== n) { FLOW.shown = n; el.children[1].textContent = '×' + n; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    el.lastChild.firstChild.style.transform = 'scaleX(1)'; return; }
  if (flowOn()) {
    const g = gaps.find(q => S.x > q.x0 && S.x < q.x1);
    if (g && !g.bridge) FLOW.gap = g;
    if (S.gnd && S.plat && S.plat !== FLOW.plat && !S.plat.rail && g && g.plats.includes(S.plat)) { FLOW.plat = S.plat; flowLink('hop', S.plat); }   /* a new slab under his feet */
    if (S.gnd && !S.plat && FLOW.gap && S.x >= FLOW.gap.x1 - GAP_TOL) { const q = FLOW.gap; FLOW.gap = null; flowLink('cleared', q); }   /* back on solid street on the far side */
    if (S.gnd && !S.plat && FLOW.gap && S.x <= FLOW.gap.x0 + GAP_TOL) FLOW.gap = null;
    const K = S.skate, rail = K && S.plat && S.plat.rail ? S.plat : null; if (rail && rail !== FLOW.rail) flowLink('grind', rail); FLOW.rail = rail;
    if (FLOW.n > 0) { const hold = S.zip || S.lamp || rail || (K && K.fly) || S.combo || TKL.zip || TKL.lunge || TKL.stomp || (S.hitstop || 0) > 0 || S.drop;
      FLOW.t -= dt*(hold ? 0 : !S.gnd ? 0.5 : g ? 0.6 : 1);   /* (down in a crater the clock runs slower: some slabs make him wait) */ if (FLOW.t <= 0) flowBreak(); } }
  else if (FLOW.n && (S.over || CHS.on)) flowBreak();
  FLOW.lost = Math.max(0, FLOW.lost - dt);
  const on = FLOW.n >= 2 && flowOn(); el.classList.toggle('on', on); el.classList.toggle('lost', FLOW.lost > 0 && !on);
  if (on) { if (FLOW.shown !== FLOW.n) { FLOW.shown = FLOW.n; el.children[1].textContent = '×' + FLOW.n; el.classList.toggle('t2', FLOW.n >= 10 && FLOW.n < 15); el.classList.toggle('t3', FLOW.n >= 15); }
    if (FLOW.pop) { FLOW.pop = 0; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    el.lastChild.firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, FLOW.t/flowWin())).toFixed(3)})`; }
  else FLOW.shown = -1; }
window.__spawnMix = (n = 400) => { const c = {}, keep = demons.slice(); for (let i = 0; i < n; i++) { demons.length = 0; spawnDemon0(); const d = demons[demons.length - 1]; const k = d ? d.type : 'none'; c[k] = (c[k] || 0) + 1; } demons.length = 0; demons.push(...keep); return c; }; window.__gyBad = () => { let n = 0, t = 0; for (const g of gaps) for (const y of g.geys) { t++; if (g.plats.some(q => Math.abs(q.bx - y.x) < (q.hw || PLAT_HW) + (q.type === 'h' ? (q.amp || 0) : 0) + 10)) n++; } return [n, t]; }; window.__ovl = () => { let n = 0; const ext = q => (q.hw || PLAT_HW) + (q.type === 'h' ? (q.amp || 0) : 0); for (const g of gaps) for (let i = 0; i < g.plats.length; i++) for (let j = i + 1; j < g.plats.length; j++) { const a = g.plats[i], b = g.plats[j]; if (Math.abs(a.bx - b.bx) < ext(a) + ext(b) && Math.abs(a.by - b.by) < 150) n++; } return n; };
window.__jumpD = () => flowArc(950, 0, FLOW_VX(), -BN.mat.top).dx;
window.__flow = () => [FLOW.n, +FLOW.t.toFixed(2), FLOW.best]; window.__flowSet = n => { FLOW.best = n; };
window.__lay = () => ({th: L.theme || 'day', start: Math.round(START_X), end: Math.round(END_X), gaps: gaps.map(g => [Math.round(g.x0), Math.round(g.x1), g.rooms.join('+'), g.flowIn && Math.round(g.flowIn), g.flowDbg, g.plats[0] && g.plats[0].type, g.skate ? g.skate.rails.map(r => r.map(Math.round)) : 0]), bnc: BNC.map(b => b.k + Math.round(b.x) + (b.entry ? 'E' : '')), lamps: LAMPS.map(l => Math.round(l.x))});
window.__itemCheck = () => { itemFix(); const L2 = items.filter(i => !i.got); return [L2.length, L2.filter(it => !it.crater && !it.plat && !it.roof && it.h > -300 && gaps.some(q => it.x > q.x0 - 40 && it.x < q.x1 + 40)).length, L2.filter((a, i) => L2.some((b, j) => j > i && Math.abs(a.x - b.x) < 90 && Math.abs(a.h - b.h) < 110)).length]; };
window.__lampN = () => LAMPS.length; window.__bncAt = (k, dx) => { if (k === 'lamp') LAMPS.push({x: S.x + dx, used: 0}); else BNC.push({k, x: S.x + dx, sq: 0}); };
window.__lvGo = th => { PICK_BUYER = 'Kevin'; SALE_BOSS = false; SALE_JUMP = null; if (!GAME.on || window.DEV_N != null) startRun(window.DEV_N || 0); fadeToLevel(LEVELS.findIndex(l => (l.theme || 'day') === th && !l.tutorial && !l.boss)); };
/* where a bounce carries him at a full run: the same gravity the game uses (snappy on the way up, floaty at the top, quick on the way down) */
const FLOW_VX = () => RUN_SPEED*BOOST_SPEED*1.2;   /* his speed through the air off a running jump: every bounce line is measured at this pace */
function flowPath(v, top, vx, landY){ let y = -top, vy = -v, t = 0; const out = [], dt = 1/120; let lx = -99;
  while (t < 4) { vy += (vy < -110 ? 2500 : vy < 110 ? 1500 : 2300)*dt; y += vy*dt; t += dt; const x = t*vx; if (x - lx >= 58) { out.push({dx: x, y}); lx = x; } if (vy > 0 && y >= landY) break; }
  return out; }
/* Nov 23: TRAIL SPARKS. Little glints that trace the line: the running jump onto a mattress, the arc it throws him on, the next one.
   Follow them and you're on the line. Each spark keeps the flow clock topped up; a whole trail is a link of its own. */
let TRAILS = []; window.__trails = () => TRAILS.map(T => [Math.round(T.pts[0].x), Math.round(T.pts[0].y), T.pts.length, T.n, T.done]);
function trailAdd(x0, pts, hy = -95){ if (!pts.length || CHS.on) return; TRAILS.push({pts: pts.map(p => ({x: x0 + p.dx, y: p.y + hy, got: 0, ph: Math.random()*6})), n: 0, done: false}); }
function trailUpdate(dt){ if (!TRAILS.length || S.over || S.end) return;
  for (const T of TRAILS) { if (T.done) continue; const last = T.pts[T.pts.length - 1];
    for (const p of T.pts) { if (p.got) { p.got += dt; continue; } if (Math.abs(p.x - S.x) < 34 && p.y > S.y - 205 && p.y < S.y + 12) { p.got = 0.001; T.n++; flowKeep();
        for (let i = 0; i < 4; i++) fx.push({k: 'spark', x: p.x, y: GROUND_Y + p.y, vx: (Math.random() - .5)*160, vy: -40 - Math.random()*120, t: 0}); } }
    if (T.n >= Math.max(2, Math.ceil(T.pts.length*0.75))) { T.done = true; flowLink('trail', T); }
    else if (S.x > last.x + 250) T.done = true; } }
function drawTrails(cam){ if (CHS.on && TRAILS.length) TRAILS = []; if (!TRAILS.length) return;   /* Nov 23: never in a boss chase, however the chase began */ ctx.save(); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.setLineDash([]); ctx.globalCompositeOperation = 'lighter';
  for (const T of TRAILS) for (const p of T.pts) { const x = p.x - cam; if (x < -40 || x > viewWNow + 40) continue; if (p.got > 0.35) continue;
    const pop = p.got ? p.got/0.35 : 0, tw = 0.72 + 0.28*Math.sin(TT*7 + p.ph), r = (12 + (pop ? 14*pop : 0))*(pop ? 1 : tw), a = (pop ? 1 - pop : 1)*(T.done && !p.got ? 0.35 : 1), y = GROUND_Y + p.y;
    const gl = ctx.createRadialGradient(x, y, 0, x, y, r*2.6); gl.addColorStop(0, `rgba(150,240,255,${(0.55*a).toFixed(3)})`); gl.addColorStop(1, 'rgba(60,200,255,0)'); ctx.fillStyle = gl; ctx.fillRect(x - r*2.6, y - r*2.6, r*5.2, r*5.2);
    ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); const q = r*0.3, rot = TT*1.2 + p.ph;   /* a little four-point star: cyan with a dark rim so it reads on a bright sky or sand too */
    for (let k = 0; k < 8; k++) { const rr = k % 2 ? q : r*1.15, an = rot + k*Math.PI/4; ctx.lineTo(x + Math.cos(an)*rr, y + Math.sin(an)*rr); } ctx.closePath();
    ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(4,40,60,${(0.7*a).toFixed(3)})`; ctx.stroke(); ctx.fillStyle = `rgba(63,211,238,${a.toFixed(3)})`; ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r*0.32, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; }
  ctx.restore(); }
function flowArc(v, top, vx, landY){ let y = -top, vy = -v, t = 0, apex = y, xa = 0; const dt = 1/120;
  while (t < 4) { vy += (vy < -110 ? 2500 : vy < 110 ? 1500 : 2300)*dt; y += vy*dt; t += dt; if (y < apex) { apex = y; xa = t*vx; } if (vy > 0 && y >= landY) break; }
  return {dx: t*vx, apex, xa, vy}; }
/* Nov 23: the street is laid out as lines of momentum. Every crater that opens on a steady slab gets a launch mattress whose bounce, at a
   full run, comes down on that first slab. Every crater exit gets a landing strip and then a mattress (often chained into bubble wrap or a
   ball, spaced exactly one bounce apart at a full run). Long empty stretches get one more bounce spot, so the next link is never more than
   a couple of seconds of running away. Treats hang at the top of each arc. Nothing sits under a rail, by a board, a hoop or the customer. */
function makeBouncers(){ BNC = []; TRAILS = []; LAMPS = []; try { VLT.mix(null); } catch (_) {} if (L.tutorial || CHS.on || BOSS.on) return;
  if (GOLEM_TEST === 'poles') { for (let x = START_X + 900; x < START_X + 120000; x += 5200) LAMPS.push({x, used: 0}); return; }   /* Nov 30 test street: a pole every 3400 px (room for the slingshot), nothing else but the guard at each landing */
  if (GOLEM_TEST === 'vault') { try { VLT.street(); } catch (_) {} return; }   /* Nov 28 test street: one vault prop after another, no bounce spots */ if (GOLEM_TEST === 'bfly') { let i = 0; for (let x = START_X + 1500; x < START_X + 120000; x += 1500, i++) { const ch = ['', 'bw', 'ball'][i % 3];   /* test street: a bounce spot every 1500 px: mattress, mattress+wrap, mattress+ball, repeat */
      BNC.push({k: 'mat', x, sq: 0}); if (ch) { BNC.push({k: ch, x: x + 290, sq: 0}); items.push({type: 'cash', x: x + 330, h: -700, bob: 0, roof: true}); } else items.push({type: 'snack', x: x + 60, h: -520, bob: 0, roof: true}); } return; } const pool = ['snack', 'taco', 'cash', 'brush', 'snack', 'cash'];
  const RUNV = FLOW_VX(), M = BN.mat, rnd = (a, b) => a + Math.random()*(b - a), th = L.theme || 'day', own = (BN_SET[th] || []).filter(k => !SALE_BOSS || (k !== 'awn' && k !== 'truck')), lampOK = th !== 'thrift' && th !== 'river' && !SALE_BOSS;   /* Nov 24: boss-chase streets get no awnings, swing poles or vans at all */   /* Nov 23: no lamp poles on the Riverwalk */
  /* ===== Nov 29: VAULT OBJECTS in the flow lines (test version). A vault is a ground link: it goes where a ride sets him down, with just enough
     street for him to land, take two or three strides and read the prompt (the tap window opens about a third of a second after he lands at top
     speed, about two thirds at his normal run). A clean vault sets him down a short run-up before the next ride, so ride, vault, ride plays as one
     unbroken line, every link inside the flow meter's window. Sometimes two vaults come back to back, one stride pattern apart. Kept clear of:
     craters (a full stumble's length of street before an on-foot crater; right up to a launcher is fine, a stumble ends at the launcher and it
     still throws him onto the first slab), skate stretches and the street right after them (he may still be riding), hoops, the buyer, lamp posts
     and every bounce spot. Objects are picked to suit the world, never the same one twice in a row. ===== */
  const VT = {beach: ['cooler', 'rboard', 'chairs', 'surf', 'kayak', 'sand', 'bench', 'bikerack', 'icecart', 'bins', 'cone', 'hotdog', 'barricade'],
    day: ['mailbox', 'mow', 'couch', 'bins', 'lemonade', 'hydrant', 'bench', 'planter', 'boxes', 'ac', 'cone', 'barricade', 'scooters'],
    night: ['cafe', 'news', 'bikerack', 'hydrant', 'bins', 'rac', 'amp', 'scooters', 'crate', 'barricade', 'boxes', 'sbench', 'hotdog'],
    river: ['sbench', 'bench', 'bikerack', 'planter', 'cafe', 'scooters', 'hydrant', 'news', 'kayak', 'bins', 'icecart', 'barrier'],
    stadium: ['barrier', 'barricade', 'cone', 'hotdog', 'icecart', 'cart', 'cooler', 'bins', 'bench', 'boxes', 'rac'],
    busch: ['bench', 'sbench', 'planter', 'icecart', 'hotdog', 'lemonade', 'bins', 'cone', 'barricade', 'cart', 'cafe'],
    thrift: ['cart', 'boxes', 'couch', 'crate', 'amp', 'chairs', 'cooler', 'ac', 'bins']};
  const VZ = [], VL = [], VON = !!window.__FT && !SALE_BOSS && !GOLEM_TEST, vpool = VT[th] || VT.day;
  const vclear = (a, b) => a > START_X + 600 && b < END_X - 2000 && !gaps.some(g => b > g.x0 - 300 && a < g.x1 + 120) && !gaps.some(g => g.skate && b > g.skate.board - 700 && a < g.x1 + 1800)
    && !(CP && CP.x > a - 420 && CP.x < b + 420) && !hoops.some(h => h && h.x > a - 150 && h.x < b + 150) && !BNC.some(q => q.x + BN[q.k].hw > a && q.x - BN[q.k].hw < b + 60) && !LAMPS.some(l => l.x > a - 60 && l.x < b + 200);
  /* land: where he is down and running. Returns where a clean vault sets him down, or null if no object fits there */
  const vput = (land, to, ent, tight) => { if (!VON) return null;
    for (let tr = 0; tr < 5; tr++) { const k = vpool[(Math.random()*vpool.length) | 0]; if (VL.slice(-3).some(v => v[0] === k)) continue; let f = null; try { f = VLT.foot(k); } catch (_) {} if (!f) continue;
      if (f.h > 170 && (VL.length < 2 || VL.slice(-4).some(v => VLT.foot(v[0]).h > 170))) continue;   /* the tall carts (a crash if missed) come rarely, and never first */
      const cx = land + f.pre - (tight ? 110 : 0) + rnd(0, 60), b = cx + f.post;
      if (b + (ent ? 130 : 480) > to || !vclear(land - 20, b)) continue;
      VZ.push([cx - f.w/2 - 260, b]); VL.push([k, cx]); return b; }
    return null; };
  const JUMP = flowArc(950, 0, RUNV, -M.top).dx;   /* a running jump's length onto a mattress */
  const railAt = x => gaps.some(g => g.skate && (Math.abs(x - g.skate.board) < 320 || (x > g.skate.ramp - 420 && x < g.x1) || (g.skate.rails || []).some(([a, b]) => x > a - 320 && x < b + 320)));
  const free = (x, edge = 240, lim = END_X - 1900) => x > START_X + 900 && x < lim && !VZ.some(z => x > z[0] && x < z[1] + 60) && !gaps.some(g => x > g.x0 - edge && x < g.x1 + edge) && !(CP && Math.abs(CP.x - x) < 420) && !hoops.some(h => h && Math.abs(h.x - x) < 190) && !railAt(x) && !BNC.some(b => Math.abs(b.x - x) < 190 + BN[b.k].hw*0.6) && !LAMPS.some(l => Math.abs(l.x - x) < 230);
  const treat = (x, h) => items.push({type: pool[(Math.random()*pool.length) | 0], x, h, bob: Math.random()*6, roof: true});
  /* one ride: xt is where he sets it off (side-touch rides and lamps: where he runs into them; a mattress: its middle, reached by a running
     jump; an awning: its middle, jumped into). Returns where he comes back down at height landY, or null if it doesn't fit. */
  const R = {
    mat:  {pre: 240, arc: ly => flowArc(M.v, 0, RUNV, ly), obj: xt => xt + M.hw + 12, hw: M.hw, path: ly => flowPath(M.v, 0, RUNV, ly), from: xt => xt},
    can:  {pre: 230, arc: ly => flowArc(BN.can.v, 0, RUNV, ly), obj: xt => xt + BN.can.hw + 12, hw: BN.can.hw, path: ly => flowPath(BN.can.v, 0, RUNV, ly), from: xt => xt},
    truck: {pre: 260, arc: ly => flowArc(BN.truck.v, 0, RUNV, ly), obj: xt => xt + BN.truck.hw + 12, hw: BN.truck.hw, path: ly => flowPath(BN.truck.v, 0, RUNV, ly), from: xt => xt},
    awn:  {pre: 330, arc: ly => flowArc(BN.awn.v, 40, RUNV*1.15, ly), obj: xt => xt + 60, hw: BN.awn.hw, path: ly => flowPath(BN.awn.v, 40, RUNV*1.15, ly), from: xt => xt},
    lamp: {pre: 240, arc: ly => window.__NEW ? lampArc(ly) : flowArc(LP.vy, 178, LP.vx, ly), obj: xt => xt + 40, hw: 30, path: ly => window.__NEW ? lampPath(ly) : flowPath(LP.vy, 178, LP.vx, ly), from: xt => xt + 120} };   /* (he lets go up high, ahead of the pole) */
  const ride = (kind, xt, landY = 0, o = {}) => { const r = R[kind], ox = r.obj(xt), lim = o.lim ?? END_X - 1900, edge = o.edge ?? 240;
    if (!free(ox, edge, lim) || (r.hw > 60 && (!free(ox - r.hw + 50, edge, lim) || !free(ox + r.hw - 50, edge, lim)))) return null;
    const a = r.arc(landY), fx0 = r.from(xt);
    if (kind === 'lamp') LAMPS.push({x: ox, used: 0}); else BNC.push({k: kind, x: ox, sq: 0, entry: !!o.entry});
    trailAdd(fx0, r.path(landY).slice(1, -1)); if (!o.noTreat && Math.random() < (o.treat ?? 0.7)) treat(fx0 + a.xa, a.apex - 100);
    return fx0 + a.dx; };
  const kinds = () => { const k = ['mat']; for (const q of own) { k.push(q); k.push(q); } if (lampOK) { k.push('lamp'); k.push('lamp'); } return k; };
  /* a chain: 2 to 4 rides in a row, each one set where the last one drops him, so one clean line carries through all of them */
  const chain = (start, stop, n) => { const K = kinds(); let c = start, done = 0, last = null, land = null;
    for (let q = 0; q < n; q++) { let ok = null;
      for (let tr = 0; tr < 5 && ok == null; tr++) { let k = K[(Math.random()*K.length) | 0]; if (k === last && K.length > 1) continue; if (k === 'awn' && q < n - 1 && Math.random() < 0.7) continue;   /* an awning's fling is loose: best as the last link */
        if (k === 'mat' && q === n - 1 && Math.random() < 0.3 && done) {   /* a mattress into bubble wrap or the ball: the big one */
          const pk = Math.random() < 0.6 ? 'bw' : 'ball', C = BN[pk], xt = c + R.mat.pre, a = flowArc(M.v, 0, RUNV, -C.top), x2 = xt + a.dx, mx = xt + M.hw + 12;
          if (x2 + 900 < stop && free(mx) && free(x2, 200)) { const v2 = Math.min(2000, Math.max(C.v, a.vy*C.gain + C.add)), b = flowArc(v2, C.top, RUNV, 0);
            BNC.push({k: 'mat', x: mx, sq: 0}); BNC.push({k: pk, x: x2, sq: 0}); trailAdd(xt, flowPath(M.v, 0, RUNV, -C.top).slice(1, -1)); trailAdd(x2, flowPath(v2, C.top, RUNV, 0).slice(1, -1)); treat(x2 + b.xa, b.apex - 100); ok = x2 + b.dx; last = pk; break; } }
        if (k === 'lamp') {   /* a lamp never leads nowhere: its throw comes down right on a bounce, or the lamp isn't placed */
          const xt = c + R.lamp.pre, land = R.lamp.from(xt) + R.lamp.arc(0).dx, nb = ['mat', ...own.filter(q => q === 'can' || q === 'truck')], k2 = nb[(Math.random()*nb.length) | 0], r2 = R[k2];
          if (land + r2.arc(0).dx > stop) continue; const nT = TRAILS.length, nI = items.length, nL = LAMPS.length;
          if (ride('lamp', xt, 0, {noTreat: true}) == null) continue;
          const l3 = ride(k2, land - (k2 === 'mat' ? M.hw*0.4 : r2.hw) - 12, 0, {treat: 0.8});
          if (l3 == null) { LAMPS.length = nL; TRAILS.length = nT; items.length = nI; continue; }
          ok = l3; last = k2; done++; break; }
        const xt = c + R[k].pre + (q ? rnd(0, 40) : 0); if (xt + R[k].arc(0).dx > stop) continue; const l2 = ride(k, xt, 0, {treat: q === n - 1 ? 0.9 : 0.4}); if (l2 != null) { ok = l2; last = k; } }
      if (ok == null) break; c = ok; land = ok; done++; }
    return land; };
  /* the launcher into each crater: a ride whose throw comes down on the crater's first steady slab */
  const entries = [];
  for (const g of gaps) { const p = g.plats[0]; g.flowIn = null;
    if (g.skate || !p || p.type !== 'static' || p.saw || g.x1 > END_X - 700) continue;
    const tx = p.bx - (p.hw ? p.hw*0.45 : 0), ly = p.by - GROUND_Y, opts = ['mat', 'mat']; if (own.includes('can')) opts.push('can', 'can');
    let placed = false;
    for (let tr = 0; tr < 4 && !placed; tr++) { const k = tr < 3 ? opts[(Math.random()*opts.length) | 0] : 'mat', r = R[k], a = r.arc(ly), xt = tx - a.dx - (r.from(0)), ox = r.obj(xt);
      if (ox + r.hw > g.x0 - 34 || ox - r.hw < g.x0 - 640 || gaps.some(q => q !== g && ox > q.x0 - 300 && ox < q.x1 + 300)) continue;
      for (const h of hoops) if (h && Math.abs(h.x - ox) < 200 + r.hw*0.5) h.x = Math.min(h.x, ox - r.hw - 190);   /* the hoop steps back to make room */
      if (ride(k, xt, ly, {edge: 0, lim: END_X - 900, entry: true, treat: 0.5}) != null) { placed = true; g.flowIn = xt; entries.push(xt - r.pre); } } }
  if (window.__NEW && L.__plan && L.__plan.course) { try { courseFill({ride, vput, free, R, M, own, entries, treat, RUNV, lampOK}); } catch (err) { console.warn('course fill', err); } try { VLT.mix(VL); window.__vmix = VL; } catch (_) {} return; }   /* Dec 1 (editor version): beginner course levels lay their street out beat by beat */
  const stops = gaps.map(g => g.x0).concat([END_X - 1900]).sort((a, b) => a - b);   /* Nov 26: rides and chains now run to within 1,900 px of the buyer (was 2,600) */
  const vput0 = vput;   /* Dec 2 fix: the outer vput, captured here (inside fill, `vput0 = vput` read the new inner vput before it existed: ReferenceError) */
  const fill = (from, to, ent) => { let c = from, n = 0, justV = false, rest = -1e9;
    const vput = (land, to2, e2, tight) => { if (window.__NEW && !tight && land < rest) return null; const b = vput0(land, to2, e2, tight); if (b != null && window.__NEW) { if (tight) { if (rest > b - 3400) rest = b + 3400; } else if (Math.random() < 0.45) rest = b + 3400; } return b; };   /* (a second vault right behind still fits; the stretch then starts after it) */   /* Dec 2 (editor version): after a vault, often a fight stretch: 3,400 px with rides but no vault, so an enemy has time to arrive and be beaten (enemies only come where such room is) */
    if (VON && Math.random() < 0.5) { const b = vput(c + rnd(420, 560), to, ent); if (b != null) { c = b; justV = true; } }   /* half the stretches open with a vault */
    while (n++ < 14) { let moved = false;
      if (to - c > 1500) { const land = chain(c + (justV ? rnd(90, 220) : rnd(520, 900)), to - 250, 2 + ((Math.random()*3) | 0)); if (land != null) { c = land; moved = true; justV = false; } }   /* straight out of a vault: a short run-up, then the first ride */
      if (VON && (!moved || Math.random() < 0.7)) { const b = vput(c + (moved ? 0 : rnd(250, 450)), to, ent, justV);   /* a ride sets him down, then a vault; where no ride fits, a vault keeps the line alive */
        if (b != null) { c = b; moved = true; justV = true; if (Math.random() < 0.35) { const b2 = vput(c, to, ent, true); if (b2 != null) c = b2; } } }   /* sometimes two in a row */
      if (!moved) { if (to - c <= 900) break; c += 450; justV = false; } } };
  { const first = stops[0], e0 = entries.find(x => x < first && x > first - 1300) ?? first - 600; fill(START_X + 700, e0, entries.some(x => x === e0)); }   /* the opening stretch */
  for (const g of gaps) { if (g.x1 > END_X - 2300) continue; const next = stops.find(x => x > g.x1), stop = entries.find(x => x < next && x > next - 1300) ?? next - 600;
    fill(g.x1 - 250, stop, entries.some(x => x === stop)); }   /* out of the crater: a few strides to land, then straight into the first ride */
  /* skate legs: where one rail ends and the next begins, a mattress waits right under the rail's end: roll off onto it and it throws him at the next rail */
  for (const g of gaps) { if (!g.skate) continue; const ra = g.skate.rails || [];
    for (let q = 0; q + 1 < ra.length; q++) { const room = ra[q + 1][0] - ra[q][1]; if (room < 420 || Math.random() > 0.75) continue; BNC.push({k: 'mat', x: ra[q][1] + 96, sq: 0, rail: true}); treat(ra[q][1] + 96 + room*0.5, -500); } }
  try { VLT.mix(VL); window.__vmix = VL; } catch (_) {} }
function bounceCheck(y0){ if (S.vy <= 0 || S.zip || S.combo || S.over) return;
  for (const b of BNC) { const B = BN[b.k]; if (Math.abs(S.x - b.x) > B.hw + (B.gain ? (S.t - (S.bncT ?? -9) < 2.5 ? 40 : 16) : 0)) continue; const top = -B.top;   /* (chain pads catch a little wide: he arrives at speed) */
    if (y0 <= top + 4 && S.y >= top - 2) { const vin = S.vy, v = B.gain ? Math.max(B.v, vin*B.gain + B.add) : B.v;
      S.y = top; S.ff = false; S.ffArm = false; S.vy = -Math.min(v, 2000); S.bApex = B.top + Math.min(v, 2000)**2/(2*2200); S.gnd = false; S.plat = null; S.stretch = 1; S.jumped = true; b.sq = 0.28; S.land = 0; S.shake = Math.max(S.shake || 0, 0.05 + 0.08*Math.min(1, v/1800)); S.bncT = S.t; flowLink('bounce', b); { const R = {can: 'trashride', truck: 'truckride', awn: 'awnride', mat: 'bpad', bw: 'wrapride', yoga: 'ballride', ball: 'ballride'}[b.k]; if (R) if (window.__skfx) window.__skfx.play(R); if (b.k === 'can' && window.__canclang) window.__canclang.play(); }  if (!S.skate && S.vx > 330) { S.vx = S.jvx = FLOW_VX(); S.rideT = S.t; }   /* a bounce taken at a run always throws him the same distance, however fast he came in: the lines stay true */
      fx.push({k: 'txt', x: b.x, y: GROUND_Y - B.top - 60, t: 0, s: B.word, c: B.c}); return; } } }
function drawBouncers(cam){ const g = GROUND_Y + 2;
  for (const b of BNC) { const x = b.x - cam; if (x < -300 || x > viewWNow + 300) continue; b.sq = Math.max(0, b.sq - 1/60); const B = BN[b.k], ak = B.art || b.k, im = img['bn_' + ak + (b.sq > 0.08 && !B.noSq ? '_sq' : '')]; if (!im || !im.naturalWidth) continue;
    const base = img['bn_' + ak], fit = b.sq > 0.08 && b.k !== 'ball' && base && base.naturalWidth ? base.width/im.width : 1, w = im.width*B.k*fit, h = im.height*B.k*fit*(B.noSq && b.sq > 0.08 ? 0.93 : 1); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)';   /* (the squashed mattress/wrap drawn as long as the normal one) */ ctx.beginPath(); ctx.ellipse(x, g, w*0.45, 8, 0, 0, 7); ctx.fill(); const sk = CHS.on ? STORM.k || 0 : 0;   /* Nov 23: in the storm they go cool, dim and rain-dark like the street */
    if (sk > 0) ctx.filter = `brightness(${(1 - 0.32*sk).toFixed(3)}) saturate(${(1 - 0.45*sk).toFixed(3)}) hue-rotate(${(-8*sk).toFixed(1)}deg) contrast(${(1 + 0.06*sk).toFixed(3)})`;
    if (b.glow) { ctx.shadowColor = b.glow; ctx.shadowBlur = 10 + 14*(0.5 + 0.5*Math.sin(performance.now()/105)); ctx.drawImage(im, x - w/2, g - h + 4, w, h); }   /* Nov 28 test version: the ride's edges pulse while its TAP ring is up */
    ctx.drawImage(im, x - w/2, g - h + 4, w, h); ctx.restore(); } }
let SLICKS = [];   /* Nov 23: slick syrup spills (outlive the slushie that spilled them) */
function slickUpdate(dt){ SLICKS = SLICKS.filter(k => Math.max(k.x0, k.x0 + k.dir*k.w) > (S.camX ?? S.x - 300) - 200);
  for (const k of SLICKS) { k.t += dt; k.w = Math.min(k.wMax, k.w + dt*1700);   /* the slick spreads out fast, then stays */
    const a = Math.min(k.x0, k.x0 + k.dir*k.w), b = Math.max(k.x0, k.x0 + k.dir*k.w);
    if (S.gnd && S.y - S.fy > -5 && S.x > a && S.x < b) { S.iceT = 0.12;
      if (Math.abs(S.vx) > 60 && Math.random() < dt*14) fx.push({k: 'pix', x: S.x - Math.sign(S.vx)*14 + (Math.random() - .5)*20, y: GROUND_Y - 4, vx: -Math.sign(S.vx)*(40 + Math.random()*90), vy: -60 - Math.random()*110, t: 0, r: 2 + Math.random()*3, c: Math.random() < 0.5 ? '#e0304f' : '#2f7fe8'});   /* syrup flicking up off his heels */
      if (!S.skate && Math.abs(S.vx) > 120 && !k.squeak) { k.squeak = 1; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 180, t: 0, s: 'WHOA!', c: '#ffffff'}); }
      if (S.skate) { const K = S.skate; K.v = Math.max(SKATE.base*0.28, K.v - 1400*dt); S.syrT = S.t; }   /* the board: the wheels gum up in the syrup and he crawls along, very slow */ if (!k.said) { k.said = true; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 220, t: 0, s: 'SLIPPERY!', c: '#7fd3ff'}); } } }
}
function slickDraw(cam){ const g = GROUND_Y + 2;
  for (const k of SLICKS) { if (k.w <= 4) continue; const a = k.x0 - cam, b = a + k.dir*k.w, x0 = Math.min(a, b), x1 = Math.max(a, b), cx = (x0 + x1)/2, hw = (x1 - x0)/2, red = k.c === 'r';   /* the slick: a wide glossy sheet of syrup on the sidewalk */
    ctx.save(); ctx.translate(cx, g - 4); ctx.scale(1, 0.075);
    const gr = ctx.createLinearGradient(-hw, 0, hw, 0), n = Math.max(2, Math.round(hw/130));   /* both of the slushie's syrups, swirled together: red melting into blue and back */
    for (let i = 0; i <= n; i++) gr.addColorStop(i/n, (i + (red ? 0 : 1)) % 2 ? 'rgba(46,124,236,.7)' : 'rgba(220,44,78,.7)'); ctx.fillStyle = gr;
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const t = i/40*Math.PI*2, w = 1 + 0.12*Math.sin(t*5 + k.seed) + 0.08*Math.sin(t*11 + k.seed*2); ctx.lineTo(Math.cos(t)*hw*w, Math.sin(t)*hw*w); } ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineCap = 'round';   /* wet shine streaks */
    for (let i = 0; i < 4; i++) { const u = (i + 0.5)/4 - 0.5, sw = 0.55 + 0.3*Math.sin(k.t*2 + i*1.7); ctx.lineWidth = 3/0.075*0.5; ctx.globalAlpha = 0.35 + 0.25*sw; ctx.beginPath(); ctx.moveTo(u*hw*1.4 - hw*0.12, -hw*0.35 + i*hw*0.12); ctx.lineTo(u*hw*1.4 + hw*0.12, -hw*0.35 + i*hw*0.12); ctx.stroke(); }
    ctx.restore(); }
}
