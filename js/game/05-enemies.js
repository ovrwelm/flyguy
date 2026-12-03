function enUnlocked(k){ return !GAME.on || escN(window.__NEW ? Math.max(0, (GAME.n || 0) - (GAME.hold || 0) - 1) : GAME.n || 0) + 1 >= (EN_UNLOCK[k] || 1); }   /* Dec 1 (editor version): new enemy types come one level later too: slushie on level 3, drone on level 4, the rest from level 5 */   /* Escalation Clause: variety unlocks on the escalated level */
function spawnDemon0(){
  { const te = EN_SPAWN[window.__forceType] ? window.__forceType : (GOLEM_TEST && S.x < END_X - 2600 ? GOLEM_TEST : null); if (te && EN_SPAWN[te]) { EN_SPAWN[te](); return; } }
  if (!window.__forceType && !L.tutorial) {   /* Nov 23: one weighted table. Fire demons most, then slushie, puddle, drone, pickpocket, golem, floatie, gate, pigeons.
     New types unlock over the first levels (EN_UNLOCK); a locked or blocked pick becomes a fire demon */
    const th = L.theme || 'day', out = th === 'thrift', open = (k, far) => GAME.on && enUnlocked(k) && S.x < END_X - far, ahead = S.x + viewWNow*(S.skate ? 0.75 : 0.7);
    const W = S.skate ? [['fire', 30], ['slush', 18], ['imp', 16], ['drone', 12], ['golem', 15], ['floatie', 7], ['gate', 5], ['pigeons', 3]]
                      : [['fire', 24], ['slush', 17], ['imp', 14], ['drone', 11], ['thief', 10], ['golem', 14], ['floatie', 7], ['gate', 5], ['pigeons', 4]];
    let r = Math.random()*W.reduce((a, w) => a + w[1], 0), k = 'fire'; for (const [n, w] of W) { if ((r -= w) < 0) { k = n; break; } }
    const ok = {fire: true, imp: !gaps.some(g => ahead > g.x0 - 250 && ahead < g.x1 + 250), thief: !S.skate && enUnlocked('thief'), slush: open('slushie', 1400), drone: !out && open('drone', 1400), pigeons: !(window.__NEW && (SET.ctl === 'auto' || SET.ctl === 'bot')) && !out && open('pigeons', 2000),   /* Dec 2 (editor version): no bird enemies in Auto (movement is automatic, so they feel unfair); Manual keeps them */
     
      golem: open('golem', 1500) && (S.skate || S.x > START_X + 1500), floatie: open('floatie', 1500), gate: open('gate', 1900) && !nearGap(2200)};   /* Nov 26: every enemy type keeps coming until close to the buyer (they used to stop 2,600 to 3,200 px out) */
    if (!ok[k]) k = 'fire';
    if (k === 'imp') { spawnImp(); return; } if (k === 'thief') { spawnThief(); return; } if (k === 'slush') { spawnSlush(); return; } if (k === 'drone') { spawnDrone(); return; }
    if (k === 'pigeons') { spawnPigeons(); return; } if (k === 'golem') { spawnGolem(); return; } if (k === 'floatie') { spawnFloatie(); return; } if (k === 'gate') { spawnGate(); return; }
    if (S.skate) { const ty = Math.random() < 0.55 ? 'ground' : 'air', screenRight = (S.camMin || 0) + viewWNow, sx0 = Math.max(screenRight - (ty === 'ground' ? 230 : 110), S.x + STOP[ty] + 80);
      demons.push({type: ty, x: sx0, igOff: screenRight - sx0, hp: 2, state: 'ignite', t: 0, speed: 1, flash: 0, bob: Math.random()*6, lunge: 0, stolen: 0, band: 'high', sk: true}); return; } }
  const r = Math.random();
  let type = window.__forceType || (r < 0.5 ? 'air' : 'ground');   // glitch man is benched for now
  if (type === 'scam' && S.funds < 50) type = window.__forceType ? null : (Math.random() < 0.5 ? 'air' : 'ground');   // he only comes back once Naje has money again
  if (!type) { spawnT = 1; return; }
  if (type === 'scam') { spawnScam(); return; }
  const screenRight = (S.camMin || 0) + viewWNow;
  const sx0 = Math.max(screenRight - (type === 'ground' ? 230 : 110), S.x + STOP[type] + 80);
  demons.push({type, x: sx0, igOff: screenRight - sx0, hp:2, state:'ignite', t:0, speed:1, flash:0, bob:Math.random()*6, lunge:0, stolen:0, band:'high'});
}
window.__bail = () => bail(); window.__spawnSlush = () => spawnSlush();
function bail(){   /* knocked off the skateboard: the board shoots out from under him and he stumbles on, on foot */
  const K = S.skate; if (!K) return; let hsK = null; try { hsK = window.__FT && S.gnd && !(S.plat && S.plat.rail) && !SKT ? skPoseKey() : null; } catch (_) {} const hsV = K.v;   /* Nov 29 test version: which skating picture he's in as he's hit */ S.skate = null; RAILS = []; S.plat = null; SLOMO.target = SLOMO.k = 1; ARW.end(); flowBreak();
  if (!window.__FT) fx.push({k:'txt', x: S.x, y: GROUND_Y - 270, t: 0, s: 'BAILED!', c: '#ff4d6d'});   /* Nov 29 test version: no BAILED! text */
  for (let i = 0; i < 16; i++) fx.push({k:'dust', x: S.x + 20, y: GROUND_Y - 6, vx: 120 + Math.random()*260, vy: -Math.random()*160, t: 0, r: 3 + Math.random()*5});
  BAILB = {x: S.x + 10, vx: 520, y: -10, vy: -420, r: 0, t: 0, K};   /* the board, flying off */
  if (SKT) { const k = K.g.skate; k.got = false; k.board = S.x + 520; fx.push({k:'txt', x: S.x + 520, y: GROUND_Y - 240, t: 0, s: 'NEW BOARD', c: '#19C3E3'}); }   /* skate practice: another board just ahead */
  try { if (window.__NEW && hsK && window.__bailRoll) HSP.roll('bail', hsK, hsV); } catch (_) {}   /* Dec 1 (16:35): taken out (user): knocked off the board he just stumbles on, on foot; window.__bailRoll = true brings the roll back */   /* Dec 1 (editor version): off the board into the dive roll (if the street ahead is clear; otherwise the stumble as before) */
  try { if (!window.__NEW && hsK && HSP.room('bail')) HSP.start('bail', hsK, hsV); } catch (_) {}   /* Dec 1 (editor version): no bail handspring; handsprings are an attack now */   /* Nov 29 test version: off the board, straight into a handspring */
}
let BAILB = null; const BAIL_T = 2.6;   /* Nov 23: the lost board skids to a stop and fades out over 2.6 s; reach it first and it's his again */
function bailX(B, t){ return B.x + B.vx*(1 - Math.exp(-1.7*t))/1.7; }
function bailGrab(){ const B = BAILB; if (!B || !B.K || S.skate || S.hs || S.over || S.end || CHS.on || S.lamp || S.zip) return;   /* (Nov 30: not mid-handspring; he grabs it once he's back on his feet) */ const t = (performance.now() - (B.t0 || performance.now()))/1000;
  if (t < 0.35 || t > BAIL_T || B.y + B.vy*t + 900*t*t < 0 || S.y < -60 || Math.abs(S.x - bailX(B, t)) > 60) return;
  const K = B.K, k = K.g && K.g.skate; if (!k || S.x > k.ramp - 300) return;   /* (only while the skate stretch still runs ahead) */
  BAILB = null; S.skate = K; K.v = Math.max(SKATE.base, Math.abs(S.vx || 0)); K.fly = false; K.trick = null; K.tq = null; K.combo = 0; K.jT = -9; S.plat = null;
  if (k.rails) RAILS = k.rails.map(([a0, a1]) => ({x: (a0 + a1)/2, hw: (a1 - a0)/2, y: GROUND_Y + SKATE.railTop, dx: 0, rail: true}));
  fx.push({k: 'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: 'GOT IT BACK', c: '#19C3E3'}); flowLink('board', k); }
function knockOff(fromVx){   /* a crater flyer's hit throws him off whatever he's standing on in a crater: a small pop backward, and his feet can't catch a platform until he's clear of it */
  if (S.over || S.end || S.boost > 0) return; const inCrater = gaps.some(g => S.x > g.x0 - 10 && S.x < g.x1 + 10); if (!inCrater) return;
  const dir = fromVx < 0 ? -1 : 1, p = S.plat; S.plat = null; S.gnd = false; S.combo = null; S.atk = 0;
  S.vy = -260; S.knockVx = dir*Math.max(240, p ? (pHW(p) + 50)*2.2 : 240); S.knockT = 0.55; S.knockFrom = p || null; S.jvx = 0; }
/* Nov 26: a ramp leap over a crater is safe from the ramp to the far landing, middle slabs included: no enemy can knock him off it */
function rampSafe(){ return !!(S.skate && gaps.some(g => g.skate && S.x > g.skate.ramp - 1400 && S.x < g.x1 + 400)); }   /* Nov 26: the whole skate stretch around a ramp leap (the run-up, the leap, the landing) is fireball-free */
function rampRun(){ return !!(S.skate && gaps.some(g => g.skate && S.x > g.skate.ramp - 60 && S.x < g.x1 + 260)); }
/* Nov 30 test version: clearing enemies out of the way (a crater, a new board, a vault) never looks like a kill he didn't make.
   Off screen: gone without a trace. On screen: walkers and flyers back off and leave; the big ones stay put. Returns false if it stays. */
function clearAway(d){ const cam = S.camX ?? (S.x - 300), xs = d.type === 'pigeons' ? (d.birds || []).filter(b => !b.gone).map(b => b.x) : [d.x];
  if (!xs.some(x => x > cam - 80 && x < cam + viewWNow + 80)) { d.state = 'dead'; d.t = 1; d.miss = true; return true; }
  if (d.type === 'drone' || d.type === 'pigeons') { if (d.state !== 'leave' && d.state !== 'broke') { d.state = 'leave'; d.t = 0; } return true; }
  if (d.type === 'ground' || d.type === 'air') { if (d.state !== 'exitR') { d.state = 'exitR'; d.t = 0; d.lunge = 0; } return true; }
  if (d.type === 'imp') { if (d.state !== 'sink' && d.state !== 'ash') { d.state = 'sink'; d.t = 0; } return true; }
  if (d.type === 'pel') { if (d.state !== 'pull') { d.state = 'pull'; d.t = 0; } return true; }
  return false; }
/* Dec 2 (editor version): VAULT QUIET WINDOWS. An enemy is only called in when there is a whole fight's worth of street before the next vault
   (about 4.5 s of running before the vault's 900 px clear zone), so nobody arrives just to be sent away again. Bounces, poles and zip lines are fine. */
function vltNext(){ let n = null; try { for (const o of window.__VLT.list) if (!o.done && o.x > S.x - 60 && (!n || o.x < n.x)) n = o; } catch (_) {} return n; }
function vltRoom(){ const o = vltNext(); return o ? o.x - 900 - S.x : 1e9; }
function vltQuiet(){ return vltRoom() < Math.max(1900, Math.max(420, Math.abs(S.vx || 0))*4.5); }
function hurtPlayer(d){
  if (S.inv > 0 || S.over || S.bubble || S.end) return;
  if (window.__FT && S.vault) return;   /* Nov 29 test version: nothing hurts him mid-vault or mid-stumble */
  if (L && L.tutorial && d && d.type === 'gate' && !TUT.gateHint) { TUT.gateHint = 1; setTimeout(() => { if (L && L.tutorial && !S.over) infoCard('Gator gate', 'Right after it bites, its jaws<br>stay shut for a moment:<br>hit or stomp its head then<br>and it goes flat', d); }, 450); }   /* Nov 26: tutorial only, the first time it gets him: how to beat it */
  if (rampRun()) { if (window.__NEW) return; if (d && d.state !== 'dead' && d.type !== 'imp') { d.state = 'dead'; d.t = 1; for (let i = 0; i < 10; i++) fx.push({k: 'spark', x: d.x, y: GROUND_Y + (d.y || -160), vx: (Math.random() - .5)*360, vy: -60 - Math.random()*220, t: 0}); } return; }   /* anything that reaches him mid-run just bursts */
  if (S.boost > 0) { shieldBlock(); return; }
  if (window.__skfx) { window.__skfx.play('hurt'); if (d && d.type === 'imp') window.__skfx.play('ihurt'); }   /* a puddle imp also splashes him (H6) */
  flowBreak();
  if (S.skate) bail();
  onHurt();
  S.hurt = 1; S.inv = 1.1; S.vx = -S.face*140;
  S.focus = Math.max(0, S.focus - ECO.hitFocus);
  fx.push({k:'txt', x:S.x, y:GROUND_Y-230, t:0, s:`-${ECO.hitFocus} focus`, c:'#ff4d6d'});
  fx.push({k:'burst', x:S.x + S.face*20, y:GROUND_Y + (d.type==='air'?-150:-40), t:0, c:'#ff3355'});
  if (S.focus <= 0) { let au = false; try { au = !!window.__FT && (SET.ctl === 'auto' || SET.ctl === 'bot'); } catch (_) {}
    if (au) { S.focus = 40; S.inv = Math.max(S.inv || 0, 1.5); S.cond = Math.max(0, S.cond - 10); fx.push({k:'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: 'shook it off  -10% kicks', c: '#ffffff'}); }   /* Nov 28 test version, Auto: no shoes floating away in a bubble (he can't stop to chase it) */
    else startBubble(); }
}
// ================= combos =================
const COMBO_TIME = { cannon: 9, knee: 0.62 };
/* Nov 30 test version: an attack that lands on an enemy mid pole-slingshot kills the fling: no more being carried on past the hit */
function poleStop(){ if (window.__NEW && (S.lampFly || (S.poleFl != null && !S.gnd))) { S.vx = S.jvx = 0; S.poleFl = null; S.lampFly = null; } }
function startCombo(d){ if (L.tutorial) TUT.combos = (TUT.combos || 0) + 1; poleStop();
  S.atk = 0; S.trail = [];
  S.combo = { type: d.type === 'ground' || d.type === 'golem' || d.type === 'floatie' || d.type === 'gate' || d.type === 'slushie' ? 'cannon' : 'knee', d, t: 0, x0: S.x, y0: S.y, hit: false, spin: 0 };
  if (window.__FT && S.combo.type === 'knee') { S.jkN = (S.jkN || 0) + 1; if (S.jkN % 2 === 0) { S.combo.jk = true; S.combo.kOff = jkOff(); } }   /* Nov 29 test version: every other jump attack on an enemy you can't stomp is the jumping kick */ if (window.__FT && d.type === 'slushie' && S.y - S.fy < -230) d.oneShotT = S.t;   /* Nov 28 test version: a stomp from bouncer height shatters a slushie in one go */
  if (!NEWT.includes(d.type)) { d.state = 'held'; d.t = 0; d.lunge = 0; d.dy = 0; d.rot = 0; }   /* the golem keeps doing his own thing */
  S.inv = Math.max(S.inv, 0.2);
}
/* Nov 29: JUMPING KICK finisher (the approved flying front kick): knee tucked on the way in, the leg snaps out straight heel-first into its face, pulls back, reaches down to land */
const JKK = [[0.00, {fT: -92, fK: 116, fFoot: 62, bT: 30, bK: 8, bFoot: 28, fA: -58, fE: -104, bA: -40, bE: -100, lean: 8}],
  [0.28, {fT: -104, fK: 128, fFoot: 72, bT: -40, bK: 100, bFoot: 10, fA: -60, fE: -108, bA: -58, bE: -108, lean: -6}],
  [0.46, {fT: -98, fK: 6, fFoot: 6, bT: -62, bK: 104, bFoot: 18, fA: -46, fE: -112, bA: 16, bE: -70, lean: -20}],
  [0.60, {fT: -96, fK: 12, fFoot: 4, bT: -60, bK: 102, bFoot: 18, fA: -44, fE: -110, bA: 14, bE: -72, lean: -18}],
  [0.80, {fT: -78, fK: 108, fFoot: 46, bT: -30, bK: 96, bFoot: 0, fA: -50, fE: -100, bA: -20, bE: -90, lean: -4}],
  [1.00, {fT: -34, fK: 22, fFoot: 14, bT: 24, bK: 64, bFoot: -22, fA: -26, fE: -80, bA: -12, bE: -76, lean: 10}]];
function jkPose(p){ let i = 0; while (i < JKK.length - 2 && p >= JKK[i + 1][0]) i++; const [p0, a] = JKK[i], [p1, b] = JKK[i + 1], t = ss(Math.max(0, Math.min(1, (p - p0)/(p1 - p0)))), k = {}; for (const key in a) k[key] = lerp(a[key], b[key], t); return k; }
function jkLean(p){ return jkPose(p).lean; }
function jkOff(){ try { const k = JKK[2][1], L = footLow(-10, 0, k.fT, k.fK, k.fFoot), h = rot(LEN.heel, k.fT + k.fK + k.fFoot);   /* where his heel is at the strike, from his feet line */
    const o = {x: (L.ax + h[0])*CHAR_SCALE*S.face, y: (-STAND_LOW + L.ay + h[1])*CHAR_SCALE}; return isFinite(o.x) && isFinite(o.y) ? o : {x: 90*S.face, y: -100}; } catch (_) { return {x: 90*S.face, y: -100}; } }
function updateCombo(dt){
  const c = S.combo, d = c.d; c.t += dt; S.inv = Math.max(S.inv, 0.15);
  if (c.type === 'fling') {
    const t = c.t; S.vy = 0; S.vx = 0;
    // grab (hang) -> wind up (pull him back behind) -> whip him over like a wet noodle -> SLAM
    const yg = c.y0*0.55;     // he yanks him down as he grabs, so the whole swing stays on screen
    if (t < 0.12) S.y = lerp(c.y0, yg, ss(t/0.12));
    else if (t < 0.48) { const u = (t - 0.12)/0.36; S.y = lerp(yg, 0, u*u); S.x = c.x0 + 34*ss(u); }
    else S.y = 0;
    if (!c.slammed) {           // his feet stay locked in Naje's fists while the rest of him stretches through the swing
      const h = toWorld(HAND); d.x = h.x; d.hy = h.y - GROUND_Y + 6;
      const prev = d.srot || 0;
      if (t < 0.12) { d.srot = 0; d.sy = lerp(1, 0.86, ss(t/0.12)); d.sx = lerp(1, 1.08, ss(t/0.12)); }
      else if (t < 0.26) { const u = ss((t - 0.12)/0.14); d.srot = -30*u; d.sy = lerp(0.86, 0.8, u); d.sx = lerp(1.08, 1.14, u); }   // squash up as he's yanked back
      else { const u = Math.min(1, (t - 0.26)/0.22), e = Math.pow(u, 2.2);
        d.srot = lerp(-30, 102, e);
        d.sy = 1 + 0.6*Math.sin(u*Math.PI);  d.sx = 1/Math.sqrt(d.sy);       // stretched long and thin at full speed
      }
      const av = (d.srot - prev)/Math.max(dt, 1e-3);
      d.headLag = Math.max(-45, Math.min(45, -av*0.05));                    // head and limbs trail behind the swing
      (d.hist ||= []).push({x:d.x, hy:d.hy, srot:d.srot, sx:d.sx, sy:d.sy}); if (d.hist.length > 5) d.hist.shift();
    }
    if (t >= 0.48 && !c.slammed) {
      c.slammed = true; S.land = 1; S.shake = 0.35;
      d.state = 'slam'; d.t = 0; d.slamX = d.x; d.hy = -26; d.srot = 96; d.hist = []; d.headLag = 0;
      const cx = d.x + 100;
      fx.push({k:'impact', x:cx, y:GROUND_Y-20, t:0, kick:true, big:true, word:'CRASH!'});
      for (let i=0;i<16;i++) fx.push({k:'dust', x:cx + (Math.random()-.5)*160, y:GROUND_Y-2, vx:(Math.random()-.5)*360, vy:-40-Math.random()*140, t:0, r:6+Math.random()*10});
      for (let i=0;i<18;i++) fx.push({k:'pix', x:cx + (Math.random()-.5)*180, y:GROUND_Y-20, vx:(Math.random()-.5)*300, vy:-80-Math.random()*200, t:0, r:4+Math.random()*7, c:['#14e6ff','#ff2bd6','#1fbf9a'][i%3]});
    }
    if (t >= 0.8) S.combo = null;
  } else if (c.type === 'cannon') { const gol0 = d.type === 'golem';
    // curl up, hang for a beat, then drop like a bomb onto the crawler
    const target = d.type === 'golem' ? d.x + d.dir*30 : d.type === 'gate' ? gateHeadX(d) + 40 : d.x + 6;   /* the half-size golem: come down right on top of him */
    if (c.hop && S.vy < 0) { S.vy += 2600*dt; }   /* hopped up off the ground: rise, then the spin-dive */
    else if (c.t < 0.14 && !c.hop) { S.vy = lerp(S.vy, -60, dt*14); }
    else { S.vy = Math.min(1400, S.vy + 5200*dt); }
    if (!window.__NEW || c.hop && S.vy < 0 || c.t < 0.14) S.x = lerp(S.x, target, Math.min(1, dt*(c.t < 0.14 ? 4 : 14)));
    else { const fl = gol0 ? (tgStage(d) === 2 ? -166*TGX() : -218*TG_SC[tgStage(d)]) : 0, D = Math.max(0, fl - S.y), v = Math.max(0, S.vy), tl = v >= 1400 ? D/1400 : (-v + Math.sqrt(v*v + 2*5200*D))/5200;
      S.x += (target - S.x)*Math.min(1, dt/Math.max(dt, tl)); }   /* Nov 30: he arrives right over it exactly as he hits the ground, so the stomp always lands on it */
    if (gol0 && c.hop && S.vy < 0) { S.y += S.vy*dt; c.spin += dt*900; return; }
    S.y += S.vy*dt;
    c.spin += dt*(c.t < 0.14 ? 900 : 1500);
    const gol = d.type === 'golem';
    const gTop = gol ? (tgStage(d) === 2 ? -166*TGX() : -218*TG_SC[tgStage(d)]) : -2;
    if (S.y >= gTop && (!gol || tgStage(d) === 2 || Math.abs(S.x - target) < 45)) {        // touchdown (the big golem: only once he's right over the head) (on the golem: on top of him, then bounce off)
      if (!gol) S.y = 0; S.vy = gol ? -470 : -260; if (gol && window.__NEW) d.x2 = true;   /* Dec 2 (test): a head stomp counts as 2 hits and always springs him over, at every size */ if (gol && (tgStage(d) < 2 || window.__NEW)) { S.y = gTop; d.pass = !window.__NEW; d.bonk = false; S.vy = -620; S.knockVx = window.__NEW ? (d.dir || -1)*330 : S.face*430; S.knockT = window.__NEW ? 0.5 : 0.7; S.knockFrom = null; }   /* Dec 2 (test): no getting over him until he's beaten: the head stomp springs Naje back to his own side */   /* off the big golem's head: springs up and over him, forward */ S.land = 1; S.combo = null; S.post = 0.4; skBoardBack();
      if (d.type === 'golem') { if (d.state === 'hit') d.state = 'open'; hitDemon(d, true); } else if (NEWT.includes(d.type)) hitDemon(d, true); else { d.hp = 1; d.state = 'approach'; hitDemon(d, true); }   /* the golem: one hit's worth, like a punch */
      fx.push({k:'impact', x:S.x, y:GROUND_Y + (gol ? S.y : -4), t:0, kick:true, big:true, word:'BOOM!'});
      for (let i=0;i<14;i++) fx.push({k:'dust', x:S.x, y:GROUND_Y-2, vx:(i<7?-1:1)*(80+Math.random()*220), vy:-40-Math.random()*120, t:0, r:6+Math.random()*9});
      S.shake = 0.3;
    }
  } else {
    // grab the back of its head, yank it down into a rising knee
    const p = Math.min(1, c.t/COMBO_TIME.knee);
    const reach = ss(Math.min(1, p/0.3));
    // place him so his knee (in the strike pose) lands right on its face
    if (p > 0.38 && !c.jk) { const k = toWorld(KNEE); c.kOff = {x: k.x - S.x, y: k.y - (GROUND_Y + S.y)}; }
    const k0 = c.kOff || {x: 46, y: -40}, ko = (isFinite(k0.x) && isFinite(k0.y) && Math.abs(k0.x) < 140 && k0.y > -220 && k0.y < 40) ? k0 : {x: 46, y: -40};   /* a bad knee reading used to throw him off screen */
    if (!isFinite(d.x)) { S.combo = null; return; }
    const face = {x: d.x - 14, y: GROUND_Y + DEMON.air.y - 52 + 34};
    S.x = lerp(c.x0, face.x - ko.x, reach);
    S.y = lerp(c.y0, face.y - GROUND_Y - ko.y, reach);
    S.vy = 0;
    // the head gets yanked down toward the knee, then snaps back on impact
    const yank = p < 0.3 ? 0 : p < 0.46 ? ss((p-0.3)/0.16) : Math.max(0, 1 - (p-0.46)/0.1);
    d.dy = c.jk ? 0 : yank*34; d.rot = (c.jk ? 0 : -yank*28) + (p > 0.46 ? Math.min(1,(p-0.46)/0.08)*-30 : 0);
    if (!c.hit && p >= 0.46) {
      c.hit = true; S.shake = 0.2;
      const k = toWorld(c.jk ? FOOT : KNEE);
      fx.push({k:'impact', x:k.x + 6, y:k.y - 6, t:0, kick:false, big:true, word:c.jk ? 'WHAM!' : 'CRACK!'});
      d.hp = 1; d.state = 'approach'; hitDemon(d, true);
    }
    if (p >= 1) { S.combo = null; S.vy = -120; }
  }
}
function hitDemon(d, combo){
  if ((d.type === 'slushie' && d.state === 'shat') || (d.type === 'floatie' && d.state === 'pop')) return;   /* already finished: extra hits used to restart its break-apart over and over */
  if (d.type === 'golem' && !golemOpen(d)) { if (window.__skfx) window.__skfx.play('g11'); golemClank(d); return; }
  if (d.type === 'floatie' && !fgSoft(d)) { if (window.__skfx) window.__skfx.play('fbounce'); fgBoing(d); return; }   /* Nov 23: stomps and spinning dives boing off it too while it's puffed */   /* puffed: punches bounce off; a spinning stomp still squashes it */
  if (d.type === 'gate' && (d.state === 'open' || d.state === 'flat' || d.state === 'dead')) { if (d.state === 'open') gateBite(d); return; }   /* hitting into its open mouth: chomp */   /* puffed up: hits just bounce off */   /* armored until he's slammed */
  if (d.oneShotT != null) { if (d.type === 'slushie' && S.t - d.oneShotT < 2) d.hp = Math.min(d.hp, 1); d.oneShotT = null; } d.hp--; d.flash = 0.18; if (d.type === 'golem') { if (window.__NEW && !d.cube && d.hp > 0 && (d.x2 || S.t < (d.ow || 0))) { d.hp--; d.dbl = true; } d.x2 = false; }   /* Dec 2 (test): head stomps and hits right after a slam count double */ if (d.type !== 'pigeons') { if (d.hp <= 0 || d.type === 'imp' || d.type === 'pel' || d.type === 'drone') flowLink('ko', d); else flowKeep(); }
  if (!combo) fx.push({k:'burst', x:d.x - 10, y:GROUND_Y + (d.type === 'scam' ? d.hy - 100 : MID[d.type]), t:0, c:'#fff3a0'});
  const ip = fx.find(f => f.k==='impact' && f.t < 0.05 && !f.word); if (ip) ip.word = S.atkType==='kick' ? (Math.random()<0.5?'STOMP!':'WHAM!') : WORDS[(Math.random()*WORDS.length)|0];
  if (d.type === 'scam') { scamHit(d); return; }
  if (L.tutorial && d.hp <= 0) TUT.kills++;
  if ((d.hp <= 0 || d.type === 'imp' || d.type === 'pel') && d.type !== 'thief' && !d.counted) { d.counted = 1; S.kills = (S.kills || 0) + 1; }   /* demons beaten this level, for the end-of-level and game over screens */   /* counted the moment it's beaten (a beaten demon is swept away before anything else could count it) */
  if ((d.type === 'imp' || d.type === 'pel' || d.type === 'thief' || d.hp <= 0) && !S.boost && !S.bubble) { const kf = window.__NEW ? 4 : ECO.killFocus; S.focus = Math.min(100, S.focus + kf); fx.push({k:'txt', x: S.x, y: GROUND_Y - 262, t: 0, s: `+${kf} focus`, c: '#7cc4ff'}); }   /* beating an enemy sharpens him up */
  { const F = window.__skfx, t = d.type; if (F) {   /* Nov 24: enemy sounds (Enemy Sounds page picks) */
    const KO = window.__NEW && window.__koStack;   /* Dec 1 (test): knockout stacks from the Flyer knockout stack page, see claude/control-and-knockout-sounds.md */
    if (t === 'golem') { if (KO && !d.cube && d.hp <= 0) KO.play('golem'); else F.play(d.cube ? 'g11' : d.hp <= 0 ? 'g1' : d.hp === 1 ? 'g4' : 'g11'); }   /* his last hit G1, the one before it G4, every earlier hit G11 (test: the last hit is a stack instead) */
    else if (t === 'floatie') F.play('fpop');
    else if (t === 'gate') F.play('defeat');
    else if (t === 'slushie') { if (KO && d.hp <= 0) KO.play('slushie'); else { F.play('slush'); if (d.hp <= 0) F.play('defeat'); } }
    else if (t === 'drone') F.play('dhit');
    else if (t === 'pigeons') F.play('pige');
    else if (t === 'air') { if (KO && d.hp <= 0 && KO.play('air') !== 'cur') {} else F.play(d.hp <= 0 ? 'fdie' : 'fhit'); }   /* flying demons: A43/A44 taking turns; on the last hit P61 + P57 together */
    else if (t === 'ground') { if (KO && d.hp <= 0 && KO.play('ground') !== 'cur') {} else F.play(d.hp <= 0 ? 'gko' : 'ghit'); }   /* ground demons: A25 thwack; on the last hit G17 + K25 together */   /* ground demons: a punch, and on the last one the knockout + body fall */
    else if (t === 'imp') {}   /* puddle imp: its splat (S11) plays in impSplat */
    else { F.play('ehit'); if (d.hp <= 0 || t === 'pel' || t === 'thief') F.play('defeat'); } } }
  if (d.type === 'imp') { impSplat(d); return; }
  if (d.type === 'pel') { pelBurst(d); return; }
  if (d.type === 'thief') { thiefDown(d); return; }
  if (d.type === 'golem') { golemHit(d); return; }
  if (d.type === 'floatie') { fgHit(d); return; }
  if (d.type === 'gate') { gateFlatten(d); return; }
  if (d.type === 'slushie') { slushHit(d); return; }
  if (d.type === 'drone') { droneHit(d); return; }
  if (d.type === 'pigeons') { pigeonHit(d); return; }
  if (d.hp <= 0) {
    d.state = 'ash'; d.t = 0; S.smirk = 1.1; if (d.type === 'ground') { S.hitstop = 0.05; S.shake = Math.max(S.shake || 0, 0.1); }
    const dyy = d.dy || 0;
    d.ashY = dyy;
    if (false) for (let i=0;i<(combo?22:10);i++) fx.push({k:'ember', x:d.x, y:GROUND_Y + DEMON[d.type].y + dyy - (d.type==='air'?0:40), vx:(Math.random()-.5)*260, vy:-60-Math.random()*200, t:0, r:0.5+Math.random()*0.5, rot:Math.random()*6});
    if (false) for (let i=0;i<(combo?22:14);i++) fx.push({k:'smoke', x:d.x, y:GROUND_Y + DEMON[d.type].y + dyy - (d.type==='air'?0:40), vx:(Math.random()-.5)*320, vy:-Math.random()*160, t:0, r:16+Math.random()*18});
    spawnT = ECO.respawn;
  } else {
    d.state = 'knock'; d.t = 0; d.speed = 1.75;   // comes back angrier and faster
  }
}
function updateCombat(dt){
  if (S.atk > 0) {
    const before = S.atk; S.atk = Math.max(0, S.atk - dt);
    const p = 1 - S.atk/ATK[S.atkType].time;
    if (!S.atkHit && p >= ATK[S.atkType].strike) {
      /* Dec 2 (test): the hit is checked for a short moment (about 70 ms) instead of one single frame, so a demon that's a hair away, or a frame drop, doesn't make a clean hit whiff */
      const first = !S.atkTry; S.atkTry = true; const late = !window.__NEW || p >= ATK[S.atkType].strike + 0.15 || S.atk <= 0;
      if (first) { impactFx(); if (BOSS.on) bossTryHit(); }
      if (late) S.atkHit = true;
      for (const d of demons) {
        if (d.state === 'dead' || d.state === 'knock' || d.state === 'retract' || (d.state === 'ignite' && !d.turret) || d.state === 'ash') continue;
        if (contactHits(d)) { S.atkHit = true; if (d.type === 'scam' && d.hp <= 1) { startFling(d); break; } poleStop(); hitDemon(d); if (window.__skfx) window.__skfx.play(S.atkType === 'kick' || S.atkType === 'mma' ? 'kick' : 'phit'); if (S.atkType === 'kick') { d.squash = 0.3; d.pin = 0.2; } break; }
      }
    }
  }
  S.hurt = Math.max(0, S.hurt - dt*2); S.inv = Math.max(0, S.inv - dt);
  if (S.over) return;
  if (!BOSS.on && !(SKT && (!S.skate || window.__NEW) && !GOLEM_TEST) && enRoom() && !nearGap(window.__NEW ? 1700 : 1100) && (!L.tutorial || TUT.demons) && S.started && !S.bubble && !S.end && !S.walkIn && !S.drop && !(S.skate && (S.skate.fly || !TKL.on)) && !rampRun() && !(window.__NEW && window.__FT && vltQuiet()) && S.x < END_X - 700) { spawnT -= dt*(window.__FT ? 1.7 : 1)*(1 + 0.14*(window.RUN_LEVEL || 0) + (FLOW.n >= 2 ? 0.6 : 0) + (gaps.length && !SKATE_GO && S.x > gaps[gaps.length - 1].x1 ? 0.8 : 0));   /* Nov 26: past the last crater the next enemy comes sooner, so the home stretch is never empty */   /* a live chain pulls the next enemy in sooner: there's always a next link coming */ if (spawnT <= 0) { spawnT = 99; spawnDemon(); } }   /* (spawnDemon may ask to try again soon, e.g. a rail is in the way) */
  const rightEdge = S.x + viewWNow*(1-S.lead) - 150;
  for (const d of demons) {
    d.squash = Math.max(0, (d.squash||0) - dt);
    if (d.state === 'held') { d.bob += dt; continue; }
    d.t += dt; d.flash = Math.max(0, d.flash - dt); d.bob += dt;
    const dx = d.x - S.x;
    if (S.boost > 0 && (d.type === 'drone' || d.type === 'pigeons')) {   /* Nov 23: Locked In only takes out the flyers he actually touches (they're high up: jump into them) */
      if (d.type === 'drone' && !['broke', 'leave', 'dead', 'in'].includes(d.state) && Math.abs(d.x - S.x) < 55 && S.y - 185 < d.y + 30) { hitDemon(d); continue; }   /* his head has to actually push up into the drone's body */
      if (d.type === 'pigeons' && d.state !== 'dead') { const b = d.birds.find(b => !b.gone && Math.abs(b.x - S.x) < 48 && S.y - 185 < b.y + 15); if (b) { d.hitBird = b; hitDemon(d); } }   /* ...and right up into the pigeon itself */
    }
    else if (S.boost > 0 && !d.blue && !d.turret && d.type !== 'thief' && d.type !== 'scam' && !['dead','ash','down','held','ignite','shat','pop'].includes(d.state) && !(d.type === 'gate' && d.state === 'flat')) {   /* Locked In: running through an enemy takes it out (no extra focus). The pickpocket still has to be hit by hand. */
      const ey = d.type === 'pel' ? d.dy : d.type === 'air' ? -160 + (d.dy || 0) : (d.dy || 0) - 40;
      if (Math.abs(d.x - d.lunge - S.x) < 72 && ey > S.y - 210 && ey < S.y + 30) { d.blue = true;
        if (d.type === 'imp') impSplat(d); else if (d.type === 'pel') pelBurst(d); else { d.hp = 1; hitDemon(d); } continue; } }
    if (S.boost > 0 && (d.type === 'ground' || d.type === 'air') && ['approach', 'windup'].includes(d.state)) { d.state = 'approach'; d.x -= 220*d.speed*dt; continue; }   /* Nov 26: while he's Locked In they keep walking left into him, never backing off to hold their distance */
    if (d.turret) { updateTurret(d, dt); continue; }
    if (d.type === 'scam') { updateScam(d, dt, dx); continue; }
    if (d.type === 'imp') { updateImp(d, dt); continue; }
    if (d.type === 'pel') { updatePel(d, dt); continue; }
    if (d.type === 'golem') { updateGolem(d, dt); continue; }
    if (d.type === 'floatie') { updateFloatie(d, dt); continue; }
    if (d.type === 'gate') { updateGate(d, dt); continue; }
    if (d.type === 'slushie') { updateSlush(d, dt); continue; }
    if (d.type === 'drone') { updateDrone(d, dt); continue; }
    if (d.type === 'pigeons') { updatePigeons(d, dt); continue; }
    if (d.type === 'thief') { updateThief(d, dt); continue; }
    switch (d.state) {
      case 'ash':      if (d.t > (d.type === 'ground' ? 0.12 : 0.36)) { d.state = 'dead'; d.t = 1; } break;
      case 'ignite':   d.x = Math.max((S.camMin || 0) + viewWNow - d.igOff, S.x + STOP[d.type] + 80); if (d.t > 0.6) { d.state = 'approach'; d.t = 0; } break;
      case 'approach': d.x -= 220*d.speed*dt; if (dx < STOP[d.type]) { d.x = S.x + STOP[d.type]; d.state = 'windup'; d.t = 0; } break;
      case 'windup':   if (S.atk <= 0) d.x = S.x + STOP[d.type]; d.lunge = -Math.sin(Math.min(1,d.t/0.42)*Math.PI/2)*12; if (d.t > 0.42/d.speed*1.2) { d.state = 'strike'; d.t = 0; } break;
      case 'strike':   if (S.atk <= 0) d.x = S.x + STOP[d.type]; if (window.__pauseStrike && d.t >= 0.105) { window.__slow = 1e-5; window.__pauseStrike = false; } d.lunge = lerp(-12, LUNGE, Math.min(1, d.t/0.12)); if (d.t >= 0.12) {
          const onR = !!(S.plat && S.plat.rail) || (S.skate && S.t - (S.skate.railT ?? -9) < 0.3), dodged = d.type === 'air' ? S.db > 0.6 : S.y - S.fy < -70 || onR; if (onR && d.type === 'ground') d.railPass = true;   /* on a rail: it runs under it */
          if (window.__FT && d.type === 'ground' && !onR && (dodged || d.dg0 != null)) { if (d.dg0 == null) d.dg0 = d.t; if ((S.combo && S.combo.d === d) || (d.t - d.dg0 < 0.45 && S.y - S.fy < -45)) break; }   /* Nov 28 test version: the crawler holds its lunge a moment longer, so there is time to slam it before it counts as a dodge */
          if (dodged || d.dg0 != null) { d.dg0 = null; d.state = 'pass'; d.t = 0; fx.push({k:'txt', x:S.x, y:GROUND_Y-230, t:0, s:'dodged!', c:'#fff'}); }
          else { hurtPlayer(d); d.state = 'retract'; d.t = 0; }
          d.x -= d.lunge; d.lunge = 0;
        } break;
      case 'exitR':    if (window.__NEW) { const run = Math.max(0, S.vx || 0, S.skate ? S.skate.v || 0 : 0); d.x += (700 + run)*dt;   /* Dec 2 (test): it backs off faster than he moves, so it can't hang at the edge of the screen; after a second it's gone in a puff */
          if (d.t > 1.1 && d.x < (S.camX ?? 0) + viewWNow + 200) { for (let j = 0; j < 10; j++) fx.push({k: 'dust', x: d.x + (Math.random() - .5)*70, y: GROUND_Y + (MID[d.type] ?? -60) + (Math.random() - .5)*60, vx: (Math.random() - .5)*120, vy: -40 - Math.random()*80, t: 0, r: 3 + Math.random()*5}); d.state = 'dead'; d.t = 1; d.miss = true; break; } }
        else d.x += 700*dt; if (d.x > (S.camX ?? 0) + viewWNow + 200) { d.state = 'dead'; d.t = 1; } break;
      case 'pass':     d.x -= 560*dt; if (d.x < S.x - viewWNow*S.lead - 260) { d.state = 'dead'; d.t = 1; spawnT = ECO.respawn; } break;
      case 'knock':    if ((d.pin = Math.max(0, (d.pin||0) - dt)) > 0) { d.t = 0; break; } d.x += 380*dt*(1 - d.t/0.3); if (d.t > 0.3) { d.state = 'retract'; d.t = 0; } break;
      case 'retract': { const re = Math.min(rightEdge, S.x + 520), sp = 460 + Math.max(0, S.vx || 0);   /* Nov 21 fix: before a crater the camera pulls back, the right edge runs away, and he used to back off forever (and couldn't be hit). Now he backs off a fixed distance */
        d.x += Math.sign(re - d.x)*Math.min(Math.abs(re - d.x), sp*dt); if (Math.abs(re - d.x) < 4 || d.t > 0.9) { d.state = 'prepare'; d.t = 0; } break; }
      case 'prepare':  d.x = lerp(d.x, Math.min(rightEdge, S.x + 520), dt*3); if (d.t > 0.8/d.speed) { d.state = 'approach'; d.t = 0; } break;
    }
    if (d.state !== 'windup' && d.state !== 'strike') d.lunge *= 0.8;
  }
  demons = demons.filter(d => !(d.state === 'dead' && d.t > 0.1));
  demonEmbers(dt);
  for (const f of fx) { f.t += dt; if (f.k==='dust') { f.x += f.vx*dt; f.y += f.vy*dt; f.vx *= 0.92; f.vy += 80*dt; } if (f.k==='smoke' || f.k==='ember') { f.x += f.vx*dt; f.y += f.vy*dt; f.vy += (f.k==='smoke'?60:-40)*dt; if (f.k==='ember') f.vx *= (1 - dt*1.5); } }
  for (const f of fx) if (f.k==='chunk') { f.vy += 1500*dt; f.x += f.vx*dt; f.y += f.vy*dt; f.rot += f.spin*dt;
    if (f.y > GROUND_Y - 3 && f.vy > 0) { f.y = GROUND_Y - 3; f.vy *= -0.32; f.vx *= 0.55; f.spin *= 0.4; f.bounced++; } }
  for (const f of fx) if (f.k==='ash') { f.x += f.vx*dt; f.y += f.vy*dt; f.vx += 30*dt; f.vy = f.vy*(1 - dt*0.8) + Math.sin(f.t*6 + f.rot)*25*dt; }
  for (const f of fx) if (f.k==='bill' || f.k==='pix' || f.k==='spark' || f.k==='chip') { f.x += f.vx*dt; f.y += f.vy*dt; f.vy += (f.k==='chip' ? 1100 : f.k==='bill' ? 260 : f.k==='spark' || f.float ? -20 : 120)*dt; f.vx *= (1-dt*1.2); if (f.k==='bill' && f.home) { const tx = f.home(); f.x = lerp(f.x, tx.x, Math.min(1, dt*f.t*9)); f.y = lerp(f.y, tx.y, Math.min(1, dt*f.t*9)); } }
  for (const f of fx) if (f.k === 'mspark') { f.px = f.x; f.py = f.y; f.x += f.vx*dt; f.y += f.vy*dt; f.vy += 1500*dt; f.vx *= (1 - dt*0.8); if (f.y > f.gy) { f.y = f.gy; f.vy = -Math.abs(f.vy)*0.3; f.vx *= 0.7; } }   /* metal-on-road sparks: fast hot streaks that skip along the asphalt */
  updateBills(dt);
  fx = fx.filter(f => !(f.k === 'mspark' && f.t > f.life));
  fx = fx.filter(f => !(f.k === 'sbill' && (f.done || f.scam.state !== 'scan')));
  fx = fx.filter(f => f.t < (f.k==='ffield' ? 0.5 : f.k==='ecboom' ? 0.4 : f.k==='scorch' ? 2 : f.k==='fbx' ? 0.48 : f.k==='grab' ? 0.3 : f.k==='chunk' ? 0.65 : f.k==='sbill' ? 3 : f.k==='wisp' ? 1.6 : f.k==='ash' ? 1.3 : f.k==='puff' ? 1.1 : f.k==='bill' ? 0.9 : f.k==='mspark' ? 9 : f.k==='spark' ? 0.4 : f.k==='chip' ? 0.75 : f.k==='pix' ? 0.7 : f.k==='txt' ? 1.08 : f.k==='smoke' ? 0.7 : f.k==='ember' ? 0.8 : f.k==='impact' ? (f.word ? 0.6 : 0.32) : f.k==='dust' ? 0.45 : 0.25));
}

// ---- demon art: puppets built from the generated parts sheets (images are half-size, sheet units below) ----
const WHITE = {};
function whiteOf(k, col){        // solid silhouette of a part (white for the hit flash, ink for the death)
  col = typeof col === 'string' ? col : '#fff';
  const key = k + col; if (WHITE[key]) return WHITE[key];
  const im = img[k], c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im,0,0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0,0,c.width,c.height);
  return WHITE[key] = c;
}
const noise = (t, s=0) => (Math.sin(t*1.7+s)*0.5 + Math.sin(t*3.1+s*2.3)*0.3 + Math.sin(t*5.9+s*0.7)*0.2);
// draw a part in horizontal strips that sway like flame; amp grows toward the tips (y0 = 0 top .. 1 bottom)
function partWave(k, x, y, white, t, {from=0, to=1, amp=14, freq=9, speed=11, tipAt='top', lick=0}={}){
  const im = white ? whiteOf('d_'+k, white) : img['d_'+k], src = img['d_'+k], H = src.height, W = src.width, N = 26;
  const y0 = from*H, y1 = to*H, sh = (y1-y0)/N;
  for (let i = 0; i < N; i++) {
    const sy = y0 + i*sh, f = (i+0.5)/N, w = tipAt==='top' ? Math.pow(1-f,1.4) : Math.pow(f,1.4);
    const dx = (Math.sin(t*speed - f*freq) + 0.5*noise(t*2, f*5))*amp*w;
    const st = 1 + lick*w*(0.5 + 0.5*Math.sin(t*speed*0.8 - f*6));
    ctx.drawImage(im, 0, sy, W, sh + 0.8, x + dx, y + sy*2 - (tipAt==='top' ? (st-1)*sh*2*(N-i) : 0), W*2, (sh + 0.8)*2*st);
  }
}
// head: lower part drawn still, the flames along the top dance
function flameHead(k, x, y, white, t){
  const im = white ? whiteOf('d_'+k, white) : img['d_'+k], src = img['d_'+k], cut = 0.3;
  ctx.drawImage(im, 0, src.height*cut, src.width, src.height*(1-cut), x, y + src.height*cut*2, src.width*2, src.height*(1-cut)*2);
  partWave(k, x, y, white, t*1.1, {from:0, to:cut, amp:16, freq:8, speed:15, tipAt:'top', lick:0.012});
}
function glow(x, y, r, t, a=0.3){
  const k = a*(0.8 + 0.35*noise(t*4)), g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,190,60,${k})`); g.addColorStop(0.5, `rgba(255,90,20,${k*0.45})`); g.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
}
function part(k, x, y, white){ const im = white ? whiteOf('d_'+k, white) : img['d_'+k]; ctx.drawImage(im, x, y, img['d_'+k].width*2, img['d_'+k].height*2); }
// air demon, anchored at the middle of its body
function drawAirDemon(d, x, y, sil){
  const t = d.bob, white = sil || d.flash > 0, wind = d.state==='windup' ? Math.min(1, d.t/0.4) : 0;
  ctx.save(); ctx.translate(x, y + Math.sin(t*3)*5); ctx.scale(0.1875, 0.1875);
  ctx.rotate(rad(8*wind - (d.state==='strike'?12:0) + Math.sin(t*2.1)*3));
  // tail flickers and sways from where it meets the body
  glow(0, 40, 520, t, white ? 0 : 0.32);
  ctx.save(); ctx.translate(21, 11); ctx.rotate(rad(Math.sin(t*6)*9 + noise(t*3)*5)); ctx.scale(1 + noise(t*7,1)*0.06, 1 + noise(t*8,2)*0.08);
  partWave('a_tail', -169, -60, white, t, {amp:34, freq:7, speed:13, tipAt:'bottom'}); ctx.restore();
  // body breathes
  ctx.save(); ctx.scale(1 + noise(t*6,3)*0.015, 1 + Math.sin(t*5)*0.03 + noise(t*9,4)*0.02);
  partWave('a_body', -282, -216, white, t, {amp:9, freq:10, speed:14, tipAt:'top', from:0, to:1}); ctx.restore();
  // head nods on its neck and rears back before the attack
  ctx.save(); ctx.translate(0, -168); ctx.rotate(rad(Math.sin(t*2.6)*4 + 14*wind)); flameHead('a_head', -109, -452, white, t); ctx.restore();
  ctx.restore();
}
// ground demon, anchored at the head, standing on the ground line
function drawGroundDemon(d, x, y, sil){
  const t = d.bob, white = sil || d.flash > 0;
  const moving = d.state==='approach' || d.state==='retract' || d.state==='pass';
  const open = d.state==='windup' ? Math.min(1, d.t/0.3) : d.state==='strike' ? 1 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(0.175, 0.175); ctx.translate(-200, -940);
  // smoke drifts up off the flames
  const sp = (t*0.5) % 1;
  ctx.save(); ctx.globalAlpha *= 0.85*Math.sin(sp*Math.PI); part('g_smoke', 880 + sp*60, 600 - sp*120, false); ctx.restore();
  // flame trail ripples (drawn in vertical slices)
  if (!white) glow(560, 720, 700, t, 0.3);
  const tr = img.d_g_trail, TW = tr.width*2, TH = tr.height*2, N = 30;
  for (let i = 0; i < N; i++) {
    const sx = i*tr.width/N, sw = tr.width/N + 1, k = i/N;
    const wob = (Math.sin(t*11 - i*0.8) + 0.6*noise(t*3, i))*16*(0.3+k), lift = (0.5 + 0.5*Math.sin(t*13 - i*1.3) + 0.4*noise(t*5, i*2))*40*(0.3+k);
    ctx.drawImage(white ? whiteOf('d_g_trail', white) : tr, sx, 0, sw, tr.height, 46 + sx*2, 630 + wob*0.4 - lift, sw*2, TH + lift);
  }
  // back claw, head, front claw: claws take turns reaching forward while it crawls
  const c1 = moving ? Math.sin(t*10) : 0, c2 = moving ? Math.sin(t*10 + Math.PI) : 0;
  // head and claws drawn bigger than the flame body (head matches the flyer's head size)
  const HS = 1.52;
  const bigPart = (k, x, y, px, py) => { ctx.save(); ctx.translate(px, py); ctx.scale(HS, HS); ctx.translate(-px, -py); part(k, x, y, white); ctx.restore(); };
  bigPart('g_handA', 338 + c1*30, 756 - Math.max(0,c1)*16, 338 + c1*30 + 250, 866);
  bigPart('g_handB', -66 + c2*30 - open*30, 804 - Math.max(0,c2)*16, -66 + c2*30 - open*30 + 270, 904);   // front claw tucked under the chin
  ctx.save(); ctx.translate(200, 840); ctx.rotate(rad(Math.sin(t*4)*2.5 - 6*open)); ctx.scale(HS, HS); ctx.translate(-200, -840 + Math.sin(t*8)*4);
  flameHead('g_head', 27, 486, white, t);
  // open mouth sits over the lower face, hinged under the cheek
  if (open > 0.02) {
    ctx.save(); ctx.globalAlpha *= ss(Math.min(1, open*2.5));
    ctx.translate(219, 781); ctx.rotate(rad(14));
    // top edge (upper teeth) stays locked over the lips; only the lower jaw stretches down as it opens
    ctx.translate(0, -40); ctx.scale(1, lerp(0.86, 1.06, ss(open))); part('g_jaw', -170, 0, white); ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}
function demonEmbers(dt){
  for (const d of demons) {
    if (d.state === 'dead' || d.state === 'ash' || d.type === 'scam' || d.type === 'imp' || d.type === 'pel' || d.type === 'thief' || d.type === 'golem' || d.type === 'floatie' || d.type === 'gate' || NEWT.includes(d.type)) continue;
    d.emb = (d.emb || 0) - dt;
    if (d.emb <= 0) {
      d.emb = 0.3 + Math.random()*0.25;
      const air = d.type === 'air';
      fx.push({k:'ember', x: d.x + (air ? (Math.random()-.5)*120 : Math.random()*150 - 10), y: GROUND_Y + DEMON[d.type].y + (d.dy||0) - (air ? Math.random()*150 - 30 : 25 + Math.random()*50),
               vx: 20 + Math.random()*50, vy: -60 - Math.random()*90, t:0, r: 0.09 + Math.random()*0.08, rot: Math.random()*6, soft:1});
    }
  }
}
function drawDemons(cam){
  for (const d of demons) if (!NEWT.includes(d.type) && d.state !== 'held' && d.state !== 'flung' && !(d === S.target && S.atk > 0 && S.atkType === 'kick')) {
    if (d.blue) { ctx.save(); ctx.shadowColor = 'rgba(70,190,255,.95)'; ctx.shadowBlur = 22*VIEW.scale; drawOneDemon(d, cam); ctx.restore(); }   /* knocked out by Locked-In Naje: glows his blue */
    else drawOneDemon(d, cam); }
}
function drawOneDemon(d, cam){
  if (d.type === 'imp') { drawImp(d, cam); return; }
  if (d.type === 'pel') { drawPel(d, cam); return; }
  if (d.type === 'golem') { drawGolem(d, cam); return; }
  if (d.type === 'thief') { drawThief(d, cam); return; }
  {
    if (d.state === 'dead') return;
    const x = d.x - cam - d.lunge, base = GROUND_Y + (d.type === 'scam' ? d.hy : DEMON[d.type].y + (d.dy||0));
    if (d.rot) { ctx.save(); ctx.translate(x, base - 40); ctx.rotate(rad(d.rot)); ctx.translate(-x, -base + 40); }
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.18)'; if (d.state === 'ignite') ctx.globalAlpha = ss(Math.min(1, d.t/0.4)); if (d.state === 'ash') ctx.globalAlpha = Math.max(0, 1 - d.t/0.6); if (d.type==='scam') { if (!['tear','crt'].includes(d.state)) { const k = Math.max(0.3, 1 + d.hy/400); ctx.globalAlpha *= k; ctx.beginPath(); ctx.ellipse(x + (d.state==='slam' ? 100 : 0), GROUND_Y+2, (d.state==='slam' ? 110 : 30)*k, 6*k, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } } else if (d.type==='air' && !d.turret) { ctx.beginPath(); ctx.ellipse(x, GROUND_Y+2, 50, 7, 0, 0, 7); ctx.fill(); } else { ctx.beginPath(); ctx.ellipse(x + 70, GROUND_Y+3, 100, 6, 0, 0, 7); ctx.fill(); }
    const sq = d.squash > 0 ? Math.sin(d.squash/0.3*Math.PI)*0.42 : 0;
    if (sq) { ctx.save(); ctx.translate(x, base); ctx.scale(1 + sq*0.6, 1 - sq); ctx.translate(-x, -base); }
    if (d.state === 'ash') { drawAsh(d, x, base); if (sq) ctx.restore(); if (d.rot) ctx.restore(); return; }
    const ig = d.state === 'ignite' ? d.t : 9;
    const cx = d.type === 'ground' ? x + 40 : x, cy = d.type === 'ground' ? base - 30 : base - 20;
    if (ig < 9) drawIgnite(cx, cy, ig, d.type === 'ground' ? 1.1 : 1, false);
    const show = ig < 9 ? ss(Math.max(0, Math.min(1, (ig - 0.14)/0.3))) : 1;
    if (show > 0) {
      ctx.save(); ctx.globalAlpha *= show;
      if (show < 1) { const k = lerp(0.55, 1, show); ctx.translate(cx, cy); ctx.scale(k, lerp(0.3, 1, show)); ctx.translate(-cx, -cy); }
      if (d.type === 'air') drawAirDemon(d, x, base); else if (d.type === 'scam') drawScamEnemy(d, x, base); else drawGroundDemon(d, x, base);
      ctx.restore();
    }
    if (ig < 9) drawIgnite(cx, cy, ig, d.type === 'ground' ? 1.1 : 1, true);
    if (sq) ctx.restore();
    ctx.globalAlpha = 1;
    if (d.rot) ctx.restore();
    if (d.speed > 1 && d.type !== 'scam') { ctx.fillStyle = '#ff4d6d'; ctx.font = '900 16px system-ui'; ctx.textAlign='center'; ctx.fillText('!', x, base - (d.type==='air'?150:88)); }
  }
}
// a tiny living flame: teardrop that points back along its motion, flickers, cools from yellow to red, and shrinks out
function drawEmber(f, x){
  if (f.soft) ctx.globalAlpha *= 0.55;
  const life = f.t/0.8, fl = 0.75 + 0.25*Math.sin(f.t*38 + f.rot*7) + 0.15*Math.sin(f.t*61 + f.rot);
  const size = (1 - life*0.85) * f.r * 26 * fl;
  if (size <= 0.3) return;
  const sway = Math.sin(f.t*9 + f.rot*3)*0.5;
  const vx = f.vx + Math.sin(f.t*9 + f.rot*3)*40, vy = f.vy;
  const ang = Math.max(-0.6, Math.min(0.6, -vx/220)) + sway*0.35;  // flames always lick upward, leaning away from the drift
  const stretch = 1.6 + Math.min(1.6, Math.hypot(vx, vy)/90);
  const hue = 52 - life*48, light = 62 - life*14;
  ctx.save(); ctx.translate(x + Math.sin(f.t*9 + f.rot*3)*4, f.y); ctx.rotate(ang);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.18*(1-life)*fl; ctx.fillStyle = `hsl(${hue},100%,50%)`;
  ctx.beginPath(); ctx.arc(0, -size*0.4, size*1.5, 0, 7); ctx.fill();               // faint heat halo
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, 1.3 - life);
  const flame = (w, h) => { const tip = Math.sin(f.t*30 + f.rot*5)*w*0.35; ctx.beginPath(); ctx.moveTo(tip, -h); ctx.bezierCurveTo(w*0.9, -h*0.35, w, w*0.6, 0, w); ctx.bezierCurveTo(-w, w*0.6, -w*0.9, -h*0.35, tip, -h); ctx.closePath(); };
  flame(size, size*stretch); ctx.fillStyle = `hsl(${hue-12},100%,${light-10}%)`; ctx.fill();
  ctx.lineWidth = Math.max(0.8, size*0.18); ctx.strokeStyle = 'rgba(40,8,0,.75)'; ctx.stroke();
  ctx.save(); ctx.translate(0, size*0.3); flame(size*0.5, size*stretch*0.5); ctx.restore(); ctx.fillStyle = `hsl(${hue+8},100%,${light+18}%)`; ctx.fill();   // bright core
  ctx.restore();
}
// comic swoosh following the fist / foot, plus speed lines
function drawSwoosh(T, cam, W, color){
  if (!T || T.length < 3) return;
  const pts = T.map(q => ({x:q.x - cam, y:q.y, age:(S.t - q.t)/0.1}));
  const edge = side => pts.map((q,i) => { const a = pts[Math.max(0,i-1)], b = pts[Math.min(pts.length-1,i+1)], dx = b.x-a.x, dy = b.y-a.y, L = Math.hypot(dx,dy)||1, w = (1-q.age)*W; return {x:q.x - dy/L*w*side, y:q.y + dx/L*w*side}; });
  const L1 = edge(1), L2 = edge(-1).reverse();
  ctx.save(); ctx.globalAlpha = 0.9; ctx.beginPath(); [...L1, ...L2].forEach((q,i) => i ? ctx.lineTo(q.x,q.y) : ctx.moveTo(q.x,q.y)); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.beginPath(); pts.forEach((q,i) => i ? ctx.lineTo(q.x,q.y) : ctx.moveTo(q.x,q.y)); ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
function drawAttackFx(cam){
  const T = S.trail; if (!T || T.length < 3 || S.atk <= 0 || S.atkType === 'mma') return;   /* (Nov 29: no streak on the MMA kick) */
  if (window.__NEW) return;   /* Dec 1 (editor version): no lightning streak on punches and kicks; a painted smear on his limbs instead (02-naje-body.js) */
  const A = ATK[S.atkType], p = atkProgress(); if (p < A.fast[0] - 0.04 || p > A.fast[1] + 0.12) return;
  const fade = p > A.fast[1] ? 1 - (p - A.fast[1])/0.12 : 1;
  const pts = T.map(q => ({x:q.x - cam, y:q.y, age:(S.t - q.t)/0.11}));
  const edge = (side) => pts.map((q,i) => {
    const a = pts[Math.max(0,i-1)], b = pts[Math.min(pts.length-1,i+1)], dx = b.x-a.x, dy = b.y-a.y, L = Math.hypot(dx,dy)||1;
    const w = (1 - q.age)*(S.atkType==='kick'?13:11);
    return {x: q.x - dy/L*w*side, y: q.y + dx/L*w*side};
  });
  const L1 = edge(1), L2 = edge(-1).reverse();
  ctx.save(); ctx.globalAlpha = 0.9*fade; ctx.beginPath();
  [...L1, ...L2].forEach((q,i) => i ? ctx.lineTo(q.x,q.y) : ctx.moveTo(q.x,q.y)); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.beginPath(); pts.forEach((q,i) => i ? ctx.lineTo(q.x,q.y) : ctx.moveTo(q.x,q.y));
  ctx.lineWidth = 3; ctx.strokeStyle = S.atkType==='kick' ? '#ffb020' : '#7cc8ff'; ctx.lineCap = 'round'; ctx.stroke();
  const h = pts[pts.length-1], t0 = pts[0], mdx = h.x - t0.x, mdy = h.y - t0.y, ML = Math.hypot(mdx, mdy) || 1;
  const ux = mdx/ML, uy = mdy/ML;
  ctx.lineWidth = 2.2; ctx.strokeStyle = '#111';
  for (let i = -2; i <= 2; i++) {
    const off = i*9 + Math.sin(S.t*60 + i)*2, len = 26 + (2-Math.abs(i))*10;
    const sx = h.x - ux*18 - uy*off, sy = h.y - uy*18 + ux*off;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - ux*len, sy - uy*len); ctx.stroke();
  }
  ctx.restore();
}
function impactFx(){
  const kick = S.atkType === 'kick', pt = toWorld(kick || S.atkType === 'mma' ? FOOT : HAND);
  if (kick) pt.y = GROUND_Y - 52;
  fx.push({k:'impact', x:pt.x + S.face*(kick?14:10), y:pt.y + (kick?-4:0), t:0, kick});
  if (kick) for (let i=0;i<8;i++) fx.push({k:'dust', x:pt.x + 14, y:GROUND_Y-2, vx:(i<4?-1:1)*(60+Math.random()*120), vy:-30-Math.random()*60, t:0, r:5+Math.random()*6});
}
const WORDS = ['POW!','WHAM!','BAM!','SMACK!'];
// ---------- soft smoke sprites (fractal noise, no hard edges) ----------
const SMOKE = [];
function makeSmoke(seed){
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  const h = (i, j) => { const v = Math.sin(i*127.1 + j*311.7 + seed*74.7)*43758.5453; return v - Math.floor(v); };
  const vn = (px, py) => { const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, u = fx*fx*(3-2*fx), w = fy*fy*(3-2*fy);
    return lerp(lerp(h(i,j), h(i+1,j), u), lerp(h(i,j+1), h(i+1,j+1), u), w); };
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) {
    const dx = (X - N/2)/(N/2), dy = (y - N/2)/(N/2), r = Math.sqrt(dx*dx + dy*dy);
    let n = 0, a = 0.5, f = 3; for (let o = 0; o < 5; o++) { n += vn(X/N*f, y/N*f)*a; a *= 0.5; f *= 2; }
    const edge = Math.max(0, 1 - r*(0.75 + 0.5*n)); const al = Math.min(1, Math.pow(edge, 1.3)*(0.6 + 1.0*n)*1.25);
    const shade = 0.62 + 0.62*n - 0.25*dy;   // a little lighter on top, darker underneath
    const p = (y*N + X)*4; im.data[p] = 150*shade; im.data[p+1] = 138*shade; im.data[p+2] = 142*shade; im.data[p+3] = Math.max(0, Math.min(255, al*255));
  }
  x.putImageData(im, 0, 0); return c;
}
function spawnPuff(x, y, scale){
  if (!SMOKE.length) for (let i = 0; i < 4; i++) SMOKE.push(makeSmoke(i + 1));
  const blobs = [];
  for (let i = 0; i < 11; i++) { const a = Math.random()*Math.PI*2, d = Math.random()*30*scale;
    blobs.push({dx: Math.cos(a)*d, dy: Math.sin(a)*d*0.7, vx: Math.cos(a)*(20 + Math.random()*40), vy: Math.sin(a)*20 - 30 - Math.random()*30,
      r: (46 + Math.random()*38)*scale, rot: Math.random()*6.28, spin: (Math.random() - .5)*1.2, s: (Math.random()*4)|0, a: 0.8 + Math.random()*0.2}); }
  fx.push({k:'puff', x, y, t:0, blobs, scale});
}
function drawPuff(f, x){
  const T = 1.1, u = f.t/T;
  for (const b of f.blobs) {
    const grow = 0.6 + 1.0*(1 - Math.pow(1 - Math.min(1, u*1.6), 3)) + u*0.4;     // bursts out, then keeps billowing slowly
    const ease = 1 - Math.pow(1 - u, 2);
    const px = x + b.dx + b.vx*ease, py = f.y + b.dy + b.vy*ease, r = b.r*grow;
    const al = b.a*(u < 0.08 ? u/0.08 : Math.pow(1 - (u - 0.08)/0.92, 1.7));
    if (al <= 0) continue;
    ctx.save(); ctx.globalAlpha = al; ctx.translate(px, py); ctx.rotate(b.rot + b.spin*u);
    ctx.drawImage(SMOKE[b.s], -r, -r, r*2, r*2); ctx.restore();
  }
}
// ---------- ignition: small, fast, detailed flames that birth the demon ----------
function flameTongue(x, y, w, h, lean, heat){
  const g = ctx.createLinearGradient(x, y, x, y - h);
  g.addColorStop(0, `rgba(255,${200 + 55*heat|0},${120 + 120*heat|0},0.95)`);
  g.addColorStop(0.35, 'rgba(255,170,40,0.9)');
  g.addColorStop(0.7, 'rgba(240,70,10,0.65)');
  g.addColorStop(1, 'rgba(160,20,0,0)');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.bezierCurveTo(x - w*1.1, y - h*0.45, x + lean*0.4 - w*0.35, y - h*0.7, x + lean, y - h);
  ctx.bezierCurveTo(x + lean*0.4 + w*0.35, y - h*0.7, x + w*1.1, y - h*0.45, x + w, y);
  ctx.quadraticCurveTo(x, y + w*0.6, x - w, y); ctx.fill();
}
function drawIgnite(cx, cy, t, size, front){
  const T = 0.6; if (t >= T) return;
  const u = t/T;
  // intensity: snaps on fast, holds, then dies away as the demon takes over
  const I = Math.min(1, u/0.12)*(u < 0.45 ? 1 : Math.max(0, 1 - (u - 0.45)/0.55));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (!front) {   // glow behind
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 90*size);
    g.addColorStop(0, `rgba(255,170,60,${0.55*I})`); g.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 90*size, 0, 7); ctx.fill();
  }
  const n = front ? 14 : 22;
  for (let i = 0; i < n; i++) {
    const hh = (k) => { const v = Math.sin((i + (front ? 50 : 0))*91.7 + k*13.3)*43758.5453; return v - Math.floor(v); };
    const ang = hh(1)*Math.PI*2, rr = hh(2)*30*size*(0.4 + u);
    const life = (u*2.2 + hh(3)) % 1;                   // each tongue licks up and fades several times
    const bx = cx + Math.cos(ang)*rr*1.3, by = cy + Math.sin(ang)*rr*0.6 + 20*size - life*28*size;
    const h = (18 + 34*hh(4))*size*I*(1 - life*0.6)*(front ? 0.7 : 1), w = (4 + 6*hh(5))*size*I*(1 - life*0.5);
    const lean = Math.sin(t*38 + i*1.7)*w*0.9 + (hh(6) - .5)*6;
    if (h > 1) flameTongue(bx, by, w, h, lean, 1 - life);
  }
  // tiny sparks spitting out
  ctx.fillStyle = `rgba(255,230,160,${I})`;
  for (let i = 0; i < 10; i++) { const a = i*2.4 + 0.3, d = (u*140 + i*7)*size;
    ctx.fillRect(cx + Math.cos(a)*d*0.8, cy - Math.abs(Math.sin(a))*d*0.7 - u*30, 2, 2); }
  ctx.restore();
}
// defeat, airbender-style: clean, tapered ribbons of wind wrap around the demon, strip its flames away,
// spin it into a tightening vortex, and it's carried up and gone in a few curling cloud swirls.
// The thin curl of smoke still rises from the spot afterwards.
function airRibbon(cx, cy, rx, ry, a0, len, w, curl, front, col){
  const N = 30, P = [];
  for (let i = 0; i <= N; i++) {
    const s = i/N; let a = a0 + s*len, r = 1;
    if (s > 1 - curl) { const q = (s - (1 - curl))/curl; a += q*q*2.4; r = 1 - 0.6*q; }       // the tail curls inward
    P.push({x: cx + Math.cos(a)*rx*r, y: cy + Math.sin(a)*ry*r - s*6, w: w*Math.pow(Math.sin(Math.PI*Math.min(1, s*1.08)), 0.65), f: Math.sin(a) >= 0});
  }
  ctx.fillStyle = col;
  for (let i = 0; i < N; i++) {
    const A = P[i], B = P[i + 1]; if (A.f !== front) continue;
    const nx = -(B.y - A.y), ny = B.x - A.x, L = Math.hypot(nx, ny) || 1, ux = nx/L, uy = ny/L;
    ctx.beginPath(); ctx.moveTo(A.x + ux*A.w, A.y + uy*A.w); ctx.lineTo(B.x + ux*B.w, B.y + uy*B.w);
    ctx.lineTo(B.x - ux*B.w, B.y - uy*B.w); ctx.lineTo(A.x - ux*A.w, A.y - uy*A.w); ctx.closePath(); ctx.fill();
  }
}
function drawCrunch(d, x, y, draw){
  const t = d.t, gx = x + 40;
  if (t < 0.07) {          // crushed flat like a can
    const k = ss(t/0.07);
    ctx.save(); ctx.translate(gx, GROUND_Y); ctx.scale(lerp(1, 1.4, k), lerp(1, 0.12, k)); ctx.translate(-gx, -GROUND_Y);
    draw(k > 0.5 ? '#2a1a1c' : null); ctx.restore(); return;
  }
  if (!d.crunched) {
    d.crunched = true;
    for (let i = 0; i < 16; i++) {
      const n = 5 + (Math.random()*3|0), r = 7 + Math.random()*9, pts = [];
      for (let j = 0; j < n; j++) { const a = j/n*Math.PI*2 + Math.random()*0.5; pts.push([Math.cos(a)*r*(0.6 + Math.random()*0.5), Math.sin(a)*r*(0.6 + Math.random()*0.5)]); }
      fx.push({k:'chunk', x: gx + VIEW.cam - 60 + Math.random()*150, y: GROUND_Y - 6 - Math.random()*14, vx: (Math.random() - 0.4)*340, vy: -180 - Math.random()*320,
               rot: Math.random()*6, spin: (Math.random() - .5)*22, pts, glow: 0.6 + Math.random()*0.4, bounced: 0, t: 0});
    }
    for (let i = 0; i < 6; i++) fx.push({k:'dust', x: gx + VIEW.cam - 50 + Math.random()*120, y: GROUND_Y - 6, vx: (Math.random() - .5)*160, vy: -20 - Math.random()*50, t: 0, r: 5 + Math.random()*5});
  }
}
function cloudCurl(x, y, R, a, alpha){   // the classic little spiral cloud
  ctx.save(); ctx.globalAlpha = alpha*0.8; ctx.strokeStyle = '#2a2125'; ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.5, R*0.28);
  ctx.beginPath();
  for (let s = 0; s <= 1; s += 0.04) { const ang = a + s*Math.PI*2.3, r = R*(1 - s*0.85); const X = x + Math.cos(ang)*r, Y = y + Math.sin(ang)*r*0.8; s ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
  ctx.stroke(); ctx.restore();
}
function drawAsh(d, x, y){
  const t = d.t, draw = col => { if (d.type === 'air') drawAirDemon(d, x, y, col); else drawGroundDemon(d, x, y, col); };
  d.flash = 0;
  const big = d.type === 'ground' ? 1.05 : 1; let cx = d.type === 'ground' ? x + 40 : x; const cy0 = d.type === 'ground' ? y - 30 : y - 20;
  if (d.type === 'ground') { drawCrunch(d, x, y, draw); return; }
  const u = Math.min(1, t/0.34), e = 1 - Math.pow(1 - u, 3);          // fast out, eases at the end
  const cx0 = cx; cx = cx0 + e*320;                                      // blasted away to the right
  const cy = cy0 - e*30, rx = lerp(88, 30, e)*big*(1 + 0.6*Math.sin(u*Math.PI)), ry = rx*0.3, spin = t*26;
  const fade = 1 - ss(Math.max(0, (u - 0.72)/0.28));
  const W = 7*big*fade;
  // fire being stripped off along the wind (early)
  const fire = Math.max(0, 1 - u/0.45);
  const ribbons = (front) => {
    for (let k = 0; k < 3; k++) {
      const a0 = spin + k*2.09;
      if (fire > 0) airRibbon(cx, cy, rx*1.12, ry*1.12, a0 + 0.5, 2.0, W*0.55*fire, 0.25, front, `rgba(255,${130 + k*30},40,${0.85*fire})`);
      if (W > 0.3) {
        airRibbon(cx, cy, rx, ry, a0, 2.6, W, 0.3, front, 'rgba(24,18,22,.88)');
        airRibbon(cx, cy - 1, rx, ry, a0 + 0.08, 2.4, W*0.35, 0.3, front, 'rgba(95,82,88,.55)');     // smoky sheen
      }
    }
  };
  // soft smoke clinging to the vortex
  if (!SMOKE.length) for (let i = 0; i < 4; i++) SMOKE.push(makeSmoke(i + 1));
  const smokeBits = (front) => { for (let i = 0; i < 7; i++) { const a = spin*0.8 + i*0.9, sf = Math.sin(a) >= 0; if (sf !== front) continue;
    const r = (16 + 10*Math.sin(i*2.3))*big*(1 - e*0.5); ctx.save(); ctx.globalAlpha = 0.45*fade; ctx.filter = 'brightness(0.35)';
    ctx.drawImage(SMOKE[i % 4], cx + Math.cos(a)*rx - r, cy + Math.sin(a)*ry - r, r*2, r*2); ctx.restore(); } };
  smokeBits(false);
  ribbons(false);
  // the demon spins up inside the vortex, shrinks and is lifted away
  if (u < 0.9) {
    const sc = 1 - e*0.92, flip = Math.cos(u*Math.PI*5);
    ctx.save(); ctx.translate(cx, cy0 - e*40); ctx.scale(sc*(Math.abs(flip) < 0.08 ? 0.08 : flip)*(1 + 0.8*Math.sin(u*Math.PI)), sc); ctx.translate(-cx0, -cy0);
    ctx.globalAlpha = 1 - ss(Math.max(0, (u - 0.6)/0.3));
    draw(u > 0.4 ? '#1d1418' : null);
    ctx.restore();
  }
  ribbons(true);
  smokeBits(true);
  if (u < 0.9) { ctx.save(); ctx.globalAlpha = (1 - u)*0.7; ctx.strokeStyle = '#241b1f'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const yy = cy - 24 + i*12, len = 60 + e*200; ctx.lineWidth = 3 - Math.abs(i - 2)*0.6;
      ctx.beginPath(); ctx.moveTo(cx - rx*0.6, yy); ctx.lineTo(cx - rx*0.6 - len*(0.6 + 0.4*hash(i)), yy); ctx.stroke(); }
    ctx.restore(); }
  // it breaks up into a few curling clouds that drift up and fade
  if (u > 0.68) {
    const q = Math.min(1, (u - 0.68)/0.32), lift = q*30;
    [[-24, 6, 1], [4, -12, 1.3], [26, 4, 0.9]].forEach(([ox, oy, s], i) => cloudCurl(cx + ox*(1 + q*0.6), cy + oy - lift, (7 + q*9)*s*big, i*1.7 + q*2, (1 - q)*0.95));
  }
  // the thin curl of smoke from the spot where it stood
  if (t > 0.3 && !d.snuffed) { d.snuffed = true; fx.push({k:'wisp', x: cx0 + VIEW.cam, y: GROUND_Y - 2, t: 0, seed: Math.random()*6}); }
}
function drawWisp(f, x){
  if (!SMOKE.length) for (let i = 0; i < 4; i++) SMOKE.push(makeSmoke(i + 1));
  const L = 1.6, u = f.t/L;
  // a ribbon of soft smoke puffs strung along a curling path that keeps rising
  const n = 22;
  for (let i = 0; i < n; i++) {
    const q = i/n, age = u - q*0.55; if (age < 0) continue;
    const rise = age*210, sway = Math.sin(q*7 + f.seed + u*2.2)*(6 + rise*0.12);
    const px = x + sway + rise*0.15, py = f.y - rise;
    const r = 8 + rise*0.16 + q*5, al = 0.8*Math.min(1, age*6)*Math.max(0, 1 - age/0.95);
    if (al <= 0) continue;
    ctx.save(); ctx.globalAlpha = al; ctx.translate(px, py); ctx.rotate(q*3 + f.seed); ctx.drawImage(SMOKE[i % 4], -r, -r, r*2, r*2); ctx.restore();
  }
  // a last orange glint at the base right as it's snuffed
  if (u < 0.12) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - u/0.12;
    const g = ctx.createRadialGradient(x, f.y, 0, x, f.y, 10); g.addColorStop(0, 'rgba(255,170,70,.9)'); g.addColorStop(1, 'rgba(255,90,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, f.y, 10, 0, 7); ctx.fill(); ctx.restore(); }
}
function inkOf(c){   /* the pop-up's colour, deepened so it reads on the white pearl pill (white text becomes ink navy) */
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c || ''); if (!m) return '#0E2233'; let h = m[1]; if (h.length === 3) h = h.replace(/./g, q => q + q);
  const v = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); if (v.every(q => q > 230)) return '#0E2233'; const k = 0.42, N = [14, 34, 51];
  return `rgb(${v.map((q, i) => Math.round(q*(1 - k) + N[i]*k)).join(',')})`; }
function popKind(t){   /* which little symbol a pop-up becomes: feelings, not numbers */
  if (/focus fading/.test(t)) return 'dots';
  if (/fell|splash/i.test(t)) return 'dizzy';
  if (/the kicks!!/.test(t)) return 'shock';
  if (/^\+.*focus/.test(t)) return 'kira';
  if (/^\+.*kicks/.test(t)) return 'bubbles';
  if (/^\+\$|back$/.test(t)) return 'coin';
  if (/life|saved|got the kicks/i.test(t)) return 'heart';
  if (/dodged/.test(t)) return 'wink';
  if (/checkpoint/i.test(t)) return 'kira';
  if (/kicks/.test(t)) return 'sweat';
  if (/\$|pocket|broke|got away/.test(t)) return 'flyaway';
  if (/^-/.test(t)) return 'vein';
  return 'kira'; }
function star4(r, k = 0.28){ ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r*k : r, an = j*Math.PI/4 - Math.PI/2; ctx.lineTo(Math.cos(an)*rr, Math.sin(an)*rr); } ctx.closePath(); }
function heartP(r){ ctx.beginPath(); ctx.moveTo(0, r*0.9); ctx.bezierCurveTo(-r*1.25, -r*0.05, -r*0.75, -r*1.05, 0, -r*0.38); ctx.bezierCurveTo(r*0.75, -r*1.05, r*1.25, -r*0.05, 0, r*0.9); ctx.closePath(); }
let HOLO_T = 0;
function holoFill(path, col){   /* hologram light: glowing additive colour, a cyan/magenta ghost either side, a bright core and a sheen sliding through, with a faint flicker */
  ctx.save(); ctx.globalAlpha *= 0.9 + 0.1*Math.sin(HOLO_T*47);
  for (const [dx, c] of [[-1.4, 'rgba(0,220,255,.55)'], [1.4, 'rgba(255,30,190,.55)']]) { ctx.save(); ctx.translate(dx, 0); path(); ctx.fillStyle = c; ctx.fill(); ctx.restore(); }
  path(); ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.fillStyle = col; ctx.fill(); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter';
  ctx.save(); path(); ctx.clip(); const sx = ((HOLO_T*60) % 60) - 30, g = ctx.createLinearGradient(sx - 8, -10, sx + 8, 10); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-30, -30, 60, 60); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let y = -14; y < 14; y += 3) ctx.fillRect(-30, y, 60, 0.8); ctx.restore();   /* sheen + faint scan lines */
  ctx.restore(); }
function holoLine(path, col, lw){ ctx.save(); ctx.globalAlpha *= 0.9 + 0.1*Math.sin(HOLO_T*47); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [dx, c] of [[-1.4, 'rgba(0,220,255,.55)'], [1.4, 'rgba(255,30,190,.55)']]) { ctx.save(); ctx.translate(dx, 0); path(); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); }
  path(); ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; path(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = lw*0.35; ctx.stroke(); ctx.restore(); }
let POP_N = 0;
function txtPill(f, x, a){   /* gameplay pop-ups as tiny holographic anime symbols that circle Naje's head while they last */
  const k = f.kind || (f.kind = popKind(f.s)); HOLO_T = performance.now()/1000;
  if (f.ang == null) { const pref = {vein: -0.55, sweat: -2.55, shock: -0.75, dots: -0.9, dizzy: -1.57}[k]; f.ang = pref ?? (-2.3 + ((POP_N++*0.37) % 1)*1.6); }   /* where around his head it appears */
  const fade = a > 0.8 ? Math.max(0, 1 - (a - 0.8)/0.28) : 1, inA = Math.min(1, a/0.06);
  const pop = a < 0.07 ? (a/0.07)*1.3 : 1 + 0.3*Math.exp(-(a - 0.07)*9)*Math.cos((a - 0.07)*30);
  const sq = a < 0.25 ? 1 + 0.18*Math.sin(a*40)*Math.exp(-a*8) : 1, wob = 0.3*Math.exp(-a*5)*Math.sin(a*22);
  const orbit = f.ang + a*0.9*(f.ang < -1.57 ? -1 : 1), r = 27 + a*10, hx = S.x - VIEW.cam, hy = GROUND_Y + S.y + RISE_Y - 178;   /* stays with him: no lagging behind when he runs */
  const X = Math.max(16, Math.min(viewWNow - 16, hx + Math.cos(orbit)*r*1.15)), Y = hy + Math.sin(orbit)*r*0.85 - (k === 'sweat' ? -a*10 : 0);
  ctx.save(); ctx.globalAlpha = fade*inA; ctx.translate(X, Y); ctx.rotate(wob); const S0 = 0.72; ctx.scale(S0*pop/sq, S0*pop*sq);
  const T = a;
  if (k === 'kira') { ctx.save(); ctx.rotate(T*1.5); holoFill(() => star4(11), '#00d9ff'); ctx.restore();
    ctx.save(); ctx.translate(13, -9); ctx.rotate(-T*3); const r2 = 5.5*(0.6 + 0.4*Math.sin(T*18 + 1)); holoFill(() => star4(r2), '#b54dff'); ctx.restore();
    ctx.save(); ctx.translate(-12, 7); const r3 = 4*(0.5 + 0.5*Math.sin(T*16)); holoFill(() => star4(r3), '#5fffe8'); ctx.restore(); }
  else if (k === 'heart') { const b = 1 + 0.12*Math.max(0, Math.sin(T*16))*Math.exp(-T*2); ctx.scale(b, b); holoFill(() => heartP(11), '#ff2d95');
    ctx.save(); ctx.translate(12, -10); const r2 = 4*(0.4 + 0.6*Math.abs(Math.sin(T*12))); holoFill(() => star4(r2), '#ff7ad0'); ctx.restore(); }
  else if (k === 'wink') { holoLine(() => { ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-14 - 9 - i*3, -5 + i*5); ctx.lineTo(-13, -5 + i*5); } }, '#ff3fb4', 2);
    ctx.save(); ctx.rotate(-T*4); holoFill(() => star4(9, 0.42), '#ff3fb4'); ctx.restore(); }
  else if (k === 'coin') { const w = Math.cos(T*14); ctx.save(); ctx.scale(Math.max(0.15, Math.abs(w)), 1); holoFill(() => { ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); }, w > 0 ? '#ffc400' : '#ff9d00'); ctx.restore();
    ctx.save(); ctx.translate(9, -9); const r2 = 4.5*(0.5 + 0.5*Math.sin(T*17)); holoFill(() => star4(r2), '#fff06a'); ctx.restore(); }
  else if (k === 'bubbles') { for (const [bx, by, rr, ph] of [[0, 0, 8, 0], [-11, 6, 5, 1.7], [10, 7, 4, 3.1]]) { const yy = by - Math.sin(T*6 + ph)*3; holoLine(() => { ctx.beginPath(); ctx.arc(bx, yy, rr, 0, 7); }, '#2fd8ff', 1.8); } }
  else if (k === 'vein') { const th = 1 + 0.22*Math.max(0, Math.sin(T*22)); ctx.scale(th, th);
    holoLine(() => { ctx.beginPath(); for (let i = 0; i < 4; i++) { const an = i*Math.PI/2, c = Math.cos(an), s2 = Math.sin(an), cx = 7.5*c + 7.5*s2, cy = -7.5*c + 7.5*s2; ctx.moveTo(cx + 5.2*Math.cos(Math.PI*0.5 + an), cy + 5.2*Math.sin(Math.PI*0.5 + an)); ctx.arc(cx, cy, 5.2, Math.PI*0.5 + an, Math.PI + an); } }, '#ff1f4b', 3.2); }
  else if (k === 'sweat') { holoFill(() => { ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(5, -3, 8, 2, 8, 5); ctx.arc(0, 5, 8, 0, Math.PI); ctx.bezierCurveTo(-8, 2, -5, -3, 0, -10); ctx.closePath(); }, '#1fb0ff'); }
  else if (k === 'flyaway') { const fl = Math.sin(T*30)*0.6; ctx.translate(a*14, -a*10);
    for (const s2 of [-1, 1]) { ctx.save(); ctx.scale(s2, 1); ctx.rotate(-0.4 + fl); holoFill(() => { ctx.beginPath(); ctx.ellipse(10, -4, 7, 3.5, -0.5, 0, 7); }, '#5fe8ff'); ctx.restore(); }
    holoFill(() => { ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); }, '#ffc400'); }
  else if (k === 'dizzy') { ctx.rotate(T*8); holoLine(() => { ctx.beginPath(); for (let i = 0; i < 40; i++) { const an = i*0.42, rr = 1 + i*0.28; ctx.lineTo(Math.cos(an)*rr, Math.sin(an)*rr); } }, '#9b5cff', 2.6); }
  else if (k === 'shock') { holoLine(() => { ctx.beginPath(); for (const dx of [-5, 5]) { ctx.moveTo(dx, -12); ctx.lineTo(dx + 1, 2); } }, '#ff2d95', 3.2); for (const dx of [-5, 5]) holoFill(() => { ctx.beginPath(); ctx.arc(dx + 1.2, 8, 2.2, 0, 7); }, '#ff2d95'); }
  else if (k === 'dots') { for (let i = 0; i < 3; i++) { const on = T*4 - i*0.5; if (on <= 0) continue; const yy = Math.min(1, on)*2; holoFill(() => { ctx.beginPath(); ctx.arc(-8 + i*8, yy, 2.6, 0, 7); }, '#6f8cff'); } }
  ctx.restore(); }
/* boss chase trick effects: sharp, fast and hard, instead of the playful gameplay pop-ups */
function chTrickFx(f, a){ const u = Math.min(1, a/0.22), e = 1 - Math.pow(1 - u, 3), cx = S.x - VIEW.cam, cy = GROUND_Y + S.y + RISE_Y - 85;
  ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = 'lighter';
  if (u < 0.35) { const v = u/0.35; ctx.globalAlpha = 1 - v; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3*(1 - v) + 0.5; ctx.beginPath(); ctx.ellipse(0, 0, 28 + 90*v, (28 + 90*v)*0.8, 0, 0, 6.2832); ctx.stroke(); }   /* snap ring */
  for (let i = 0; i < 13; i++) { const an = f.rot + i*0.483 + Math.sin(i*7.3)*0.18, r0 = 34 + 150*e, L = (70 + 30*Math.sin(i*3.1))*(1 - u) + 6, w = 2.6*(1 - u) + 0.4;   /* speed lines bursting outward */
    ctx.save(); ctx.rotate(an); ctx.globalAlpha = (1 - u)*0.95; ctx.fillStyle = i % 3 ? '#ffffff' : '#3FD3EE';
    ctx.beginPath(); ctx.moveTo(r0, -w); ctx.lineTo(r0 + L, 0); ctx.lineTo(r0, w); ctx.closePath(); ctx.fill(); ctx.restore(); }
  { const R = 66 + 26*e, sp = f.rot*0.5 + u*2.6, A = 3.4*(0.35 + 0.65*Math.min(1, u*3));   /* a slash arc whipping around him with the board */
    ctx.rotate(sp); ctx.globalAlpha = (1 - u)*0.9;
    for (const [lw, col] of [[9*(1 - u) + 1, 'rgba(63,211,238,.55)'], [3*(1 - u) + 0.6, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, 0, R, R*0.62, 0, 0, A); ctx.stroke(); } }
  ctx.restore(); }
function chLandFx(f, x, a){ const u = Math.min(1, a/0.24), e = 1 - Math.pow(1 - u, 3), gy = GROUND_Y + 2;   /* landing: a flat shockwave and streaks blasting back along the street */
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - u;
  for (let i = 0; i < 7; i++) { const y = gy - 3 - i*4.5, x0 = x - 30 - e*(60 + i*22), L = (50 + i*12)*(1 - u) + 8; ctx.fillStyle = i % 2 ? '#3FD3EE' : '#ffffff';
    ctx.beginPath(); ctx.moveTo(x0, y - 1.3); ctx.lineTo(x0 - L, y); ctx.lineTo(x0, y + 1.3); ctx.closePath(); ctx.fill(); }
  ctx.restore(); }
function drawFx(cam){
  for (const f of fx) {
    const x = f.x - cam, a = f.t;
    if (f.k === 'txt' && !CHS.on) { txtPill(f, x, a); }   /* no cute symbols during a boss chase */
    if (f.k === 'cfx') chTrickFx(f, a);
    if (f.k === 'cland') chLandFx(f, x, a);
    if (f.k === 'burst' && false) { ctx.globalAlpha = 1 - a/0.25; ctx.save(); ctx.translate(x, f.y); ctx.rotate(a*4); ctx.fillStyle = f.c; ctx.beginPath();
      for (let i=0;i<16;i++){ const r = (i%2? 10 : 30)*(0.6 + a*3); ctx.lineTo(Math.cos(i/16*Math.PI*2)*r, Math.sin(i/16*Math.PI*2)*r); } ctx.closePath(); ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='#111'; ctx.stroke(); ctx.restore(); }
    if (f.k === 'fbx') { const fr = f.t < 0.06 ? 0 : f.t < 0.16 ? 1 : f.t < 0.28 ? 2 : 3, im = img['fx' + fr], sz = [120, 150, 160, 160][fr];
      if (im) { ctx.save(); ctx.globalAlpha = fr === 3 ? Math.max(0, 1 - (f.t - 0.28)/0.2) : 1; ctx.translate(x, f.y - (fr === 3 ? (f.t - 0.28)*60 : 0)); if (fr === 0) ctx.rotate(f.ang);
        ctx.drawImage(im, -sz/2, -sz/2, sz, sz); ctx.restore(); } }
    if (f.k === 'ember') drawEmber(f, x);
    if (f.k === 'ecboom' || f.k === 'scorch') drawEcFx(f, cam);
    if (f.k === 'puff') drawPuff(f, x);
    if (f.k === 'ffield') { const u = f.t/0.5, a = (1 - u)*(1 - u), r = 80 + 30*u, a0 = f.sd < 0 ? Math.PI*0.6 : -Math.PI*0.4, a1 = f.sd < 0 ? Math.PI*1.4 : Math.PI*0.4; ctx.save(); ctx.lineCap = 'round';   /* minimal forcefield: a soft glassy bulge with thin ripples where he touched */
      ctx.globalAlpha = a*0.45; const gr = ctx.createRadialGradient(x, f.y, r*0.2, x, f.y, r); gr.addColorStop(0, 'rgba(25,195,227,0)'); gr.addColorStop(1, 'rgba(150,235,255,1)'); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(x, f.y, r*0.5, r, 0, a0, a1); ctx.closePath(); ctx.fill();
      for (const [k, al, lw] of [[1, 1, 4.5], [0.8, 0.7, 2.5], [0.6, 0.4, 1.6]]) { ctx.globalAlpha = a*al; ctx.strokeStyle = '#d4f8ff'; ctx.lineWidth = lw; ctx.shadowColor = '#19C3E3'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.ellipse(x, f.y, r*0.5*k, r*k, 0, a0, a1); ctx.stroke(); }
      ctx.restore(); }
    if (f.k === 'wisp') drawWisp(f, x);
    if (f.k === 'grab') { const I = ITEM[f.type], im = img[I.k], u = Math.min(1, a/0.3), sc = I.sc*(1 + 0.6*Math.sin(u*Math.PI*0.5) - u*0.9);
      if (sc > 0) { ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(x, f.y - u*40); ctx.drawImage(im, -im.width*sc/2, -im.height*sc/2, im.width*sc, im.height*sc); ctx.restore(); } }
    if (f.k === 'chunk') { const k = Math.max(0, 1 - Math.max(0, a - 0.35)/0.3), heat = Math.max(0, f.glow - a*1.6);
      ctx.save(); ctx.globalAlpha = k; ctx.translate(x, f.y); ctx.rotate(f.rot);
      ctx.beginPath(); f.pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
      ctx.fillStyle = '#1d1214'; ctx.fill();
      if (heat > 0) { ctx.strokeStyle = `rgba(255,${110 + heat*90|0},30,${heat})`; ctx.lineWidth = 2.4; ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(f.pts[0][0], f.pts[0][1]); ctx.lineTo(f.pts[1][0], f.pts[1][1]); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.restore(); }
    if (f.k === 'sbill') {
      const vx = f.x - f.px, vy = f.y - f.py, sp = Math.hypot(vx, vy), sc = 1 - 0.75*Math.pow(f.p, 3), rot = f.rot + f.t*f.spin;
      const n = Math.min(6, Math.floor(sp/3));        // motion blur: faded copies trailing back along its path
      for (let i = n; i >= 1; i--) drawBill(x - vx*i*0.7, f.y - vy*i*0.7, rot - f.spin*0.004*i, Math.cos(f.t*14 + i*0.3), sc, 0.12*(1 - i/(n + 1)));
      drawBill(x, f.y, rot, Math.cos(f.t*14), sc, 1);
    }
    if (f.k === 'ash') { const L = 1.3, k = 1 - a/L, fl = Math.sin(a*f.spin*1.3 + f.rot);
      ctx.save(); ctx.globalAlpha = Math.min(1, k*1.6)*0.9; ctx.translate(x, f.y); ctx.rotate(f.rot + a*f.spin); ctx.scale(1, 0.35 + 0.65*Math.abs(fl));
      ctx.fillStyle = f.glow && a < 0.5 ? `rgb(${255 - a*300},${120 - a*160},${40})` : '#1b1013';
      ctx.beginPath(); ctx.moveTo(-f.r, -f.r*0.4); ctx.lineTo(f.r*0.3, -f.r); ctx.lineTo(f.r, f.r*0.2); ctx.lineTo(-f.r*0.2, f.r*0.8); ctx.closePath(); ctx.fill(); ctx.restore(); }
    if (f.k === 'bill') { ctx.globalAlpha = Math.min(1, (0.9 - a)*4); ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.rot + a*f.spin); ctx.scale(1, Math.cos(a*14 + f.rot)); 
      ctx.fillStyle = '#4fd27a'; ctx.strokeStyle = '#123'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(-11, -6, 22, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1f7a42'; ctx.font = '900 9px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.5); ctx.restore(); }
    if (f.k === 'chip') { const k = Math.min(1, (0.75 - a)*5), r = f.r;   /* a splinter of plywood: pale wood with a sliver of the deck's paint */
      ctx.save(); ctx.globalAlpha = k; ctx.translate(x, f.y); ctx.rotate(f.rot + a*f.spin); ctx.fillStyle = '#d8b27a'; ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-r*1.4, -r*0.35); ctx.lineTo(r*1.2, -r*0.6); ctx.lineTo(r*1.5, r*0.3); ctx.lineTo(-r*1.1, r*0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (f.top) { ctx.fillStyle = f.top === 1 ? '#19C3E3' : '#e0388f'; ctx.fillRect(-r*1.2, -r*0.55, r*2.4, r*0.35); }
      ctx.restore(); }
    if (f.k === 'spark') { const k = 1 - a/0.4, fl = 0.6 + 0.4*Math.sin(a*70 + f.r*9), r = f.r*k*fl*2.2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.fillStyle = '#eafff1'; ctx.translate(x, f.y);
      ctx.beginPath(); ctx.moveTo(0,-r); ctx.lineTo(r*.22,-r*.22); ctx.lineTo(r,0); ctx.lineTo(r*.22,r*.22); ctx.lineTo(0,r); ctx.lineTo(-r*.22,r*.22); ctx.lineTo(-r,0); ctx.lineTo(-r*.22,-r*.22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(57,255,136,.6)'; ctx.beginPath(); ctx.arc(0,0,r*.45,0,7); ctx.fill(); ctx.restore(); }
    if (f.k === 'pix') { ctx.globalAlpha = 1 - a/0.7; ctx.fillStyle = f.c; ctx.fillRect(x - f.r/2, f.y - f.r/2, f.r, f.r); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.strokeRect(x - f.r/2, f.y - f.r/2, f.r, f.r); }
    if (f.k === 'impact' && false) {
      const life = Math.min(1, a/0.32), k = 1 - life;
      ctx.save(); ctx.translate(x, f.y);
      ctx.strokeStyle = '#111'; ctx.lineCap = 'round';
      const n = f.kick ? 9 : 12;
      for (let i = 0; i < n; i++) {
        const ang = f.kick ? Math.PI + (i/(n-1))*Math.PI : i/n*Math.PI*2 + 0.2;
        const r0 = (14 + life*18)*(f.big?1.7:1), r1 = r0 + (16 + (i%2)*10)*(f.big?1.6:1);
        ctx.lineWidth = 3*k + 0.5; ctx.globalAlpha = k;
        ctx.beginPath(); ctx.moveTo(Math.cos(ang)*r0, Math.sin(ang)*r0); ctx.lineTo(Math.cos(ang)*r1, Math.sin(ang)*r1); ctx.stroke();
      }
      ctx.globalAlpha = Math.min(1, k*1.4); ctx.beginPath();
      const R = (f.kick ? 18 : 16)*(0.7 + life*0.9)*(f.big ? 1.8 : 1);
      for (let i = 0; i < 18; i++) { const r = i%2 ? R*0.45 : R; const an = i/18*Math.PI*2; ctx.lineTo(Math.cos(an)*r*(f.kick?1.5:1), Math.sin(an)*r*(f.kick?0.7:1)); }
      ctx.closePath(); ctx.fillStyle = f.kick ? '#ffd23f' : '#fff36b'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
      if (false && f.word) {
        ctx.globalAlpha = Math.min(1, (1 - a/0.6)*2); ctx.rotate(-0.15);
        const sz = (22 + Math.min(1, a/0.08)*8)*(f.big ? 1.45 : 1);
        ctx.font = `900 ${sz}px Impact, "Arial Black", system-ui`; ctx.textAlign = 'center';
        ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.strokeText(f.word, 6, -30 - a*30);
        ctx.fillStyle = '#ff3b3b'; ctx.fillText(f.word, 6, -30 - a*30);
      }
      ctx.restore();
    }
    if (f.k === 'dust') { if (!SMOKE.length) for (let i = 0; i < 4; i++) SMOKE.push(makeSmoke(i + 1)); const r = f.r*(1.6 + a*4); ctx.globalAlpha = 0.5*(1 - a/0.45); ctx.drawImage(SMOKE[(f.r|0)%4], x - r, f.y - r, r*2, r*2); }
    if (f.k === 'smoke') { ctx.globalAlpha = 0.8*(1 - a/0.7); ctx.globalAlpha *= 0.55; ctx.fillStyle = '#5a4448'; ctx.beginPath(); ctx.arc(x, f.y, f.r*(1+a*1.5), 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}
