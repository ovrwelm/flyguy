function drawImp(d, cam){
  const at = (k, x, y, a = 1, sc = 1) => { const im = img[k]; if (!im) return; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(im, Math.round(x - im.width*sc/2), Math.round(y - im.height*sc), im.width*sc, im.height*sc); ctx.restore(); };
  const g = GROUND_Y + 6, x0 = (d.fx0 ?? d.x) - cam, x = d.x - cam;
  switch (d.state) {
    case 'lurk':   at('imp_pud', x, g, 1); break;
    case 'rise':   { const p = Math.min(1, d.t/0.25); at('imp_pud', x, g); ctx.save(); ctx.beginPath(); ctx.rect(x - 120, g - 200, 240, 200); ctx.clip();
      const im = img.imp_rise; if (im) ctx.drawImage(im, Math.round(x - im.width/2), Math.round(g - im.height*p + Math.sin(d.t*14)*1.5)); ctx.restore(); break; }
    case 'launch': at('imp_leap', x, g); break;
    case 'leap':   { const p = d.t/IMP.fly; at('imp_pud', x0, g, Math.max(0, 1 - p*1.5)); if (p < 0.4) at('imp_splash', x0, g, 1 - p/0.4);
      ctx.save(); const tilt = rad(lerp(-14, 18, p)); ctx.translate(x, g + d.dy - 40); ctx.rotate(tilt); ctx.translate(-x, -(g + d.dy - 40)); at('imp_fly', x, g + d.dy + 8); ctx.restore(); break; }
    case 'sink':   { const p = d.t/IMP.sink; at('imp_splash', x, g, Math.max(0, 1 - p*2.5), 0.8); at('imp_sink', x, g, 1 - Math.max(0, p - 0.5)*2); break; }
    case 'ash':    { const p = d.t/0.45, y = g + Math.min(0, d.dy + 20*p); at('imp_splash', x, y, 1 - p, 1 + p*0.4); if (d.dy > -30) at('imp_pud', x, g, 1 - p); break; }
  }
}

/* ================= PELICAN DEMON =================
   glides in high from the right -> dives at Naje's head -> pulls up and flies off. Punch it in the dive, or duck under it. */
const PEL = {high: -265, aimY: -128, wake: 250, dive: 0.5, pull: 0.8};
function spawnPel(){
  const x = (S.camX ?? S.camMin ?? 0) + viewWNow + 140;
  demons.push({type: 'pel', x, hp: 1, state: 'glide', t: 0, speed: 1, flash: 0, bob: Math.random()*6, lunge: 0, dy: PEL.high});
}
function pelBurst(d){
  d.state = 'ash'; d.t = 0; S.smirk = 1.1;
  d.kx = d.x; d.ky = d.dy;
  spawnT = 1.8;
}
function updatePel(d, dt){
  const dx = d.x - S.x;
  switch (d.state) {
    case 'glide': d.x -= 250*dt; d.dy = PEL.high + Math.sin(d.t*3)*8; if (dx < PEL.wake) { d.state = 'dive'; d.t = 0; d.sx = d.x; d.sy = d.dy; } break;
    case 'dive': { const p = Math.min(1, d.t/PEL.dive), e = p*p; d.x = lerp(d.sx, S.x + 26, e); d.dy = lerp(d.sy, PEL.aimY, e);
      if (p >= 1) { hurtPlayer(d);   /* no ducking it: hit it first or it gets you */
        d.state = 'pull'; d.t = 0; d.miss = true; } break; }
    case 'pull': d.x -= 460*dt; d.dy -= 200*dt*Math.min(1, Math.max(0, d.t - 0.15)*3);   /* swoops on past him, then climbs away */ if (d.t > PEL.pull) { d.state = 'dead'; d.t = 1; spawnT = ECO.respawnQuick; } break;
    case 'ash': { const u = Math.min(1, d.t/0.42), e = 1 - Math.pow(1 - u, 3); d.x = d.kx + e*320; d.dy = d.ky - e*40; if (d.t > 0.45) { d.state = 'dead'; d.t = 0; } break; }   /* knocked flying off to the right, like the flier */
    case 'exitR': case 'knock': case 'retract': case 'prepare': case 'pass': d.state = 'dead'; d.miss = true; break;
  }
}
function drawPel(d, cam){
  const x = d.x - cam, y = GROUND_Y + d.dy;
  const at = (k, a = 1, sc = 1, rot = 0) => { const im = img[k]; if (!im) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -im.width*sc/2, -im.height*sc/2, im.width*sc, im.height*sc); ctx.restore(); };
  if (d.state !== 'ash') { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 34*Math.max(0.3, 1 + d.dy/400), 4, 0, 0, 7); ctx.fill(); ctx.restore(); }
  switch (d.state) {
    case 'glide': at('pel_glide', 1, 1, Math.sin(d.t*3)*0.04); break;
    case 'dive':  at(d.t < 0.12 ? 'pel_flare' : 'pel_dive', 1, 1, d.t < 0.12 ? 0 : -0.15); break;
    case 'pull':  at('pel_flare', 1, 1, 0.12); break;
    case 'ash':   { const u = Math.min(1, d.t/0.42); at('pel_flare', 1 - ss(Math.max(0, (u - 0.6)/0.4)), 1 - u*0.35, d.t*14); break; }
  }
}

/* ================= PICKPOCKET SHADE =================
   sneaks up from behind -> reaches for Naje's pocket -> if he gets it, sprints off ahead with the cash.
   Turn and hit him before the grab, or catch him as he runs past to get the money back. Built as a cut-out puppet so the legs really step left, right, left. */
const PP = {K: 0.8, standH: 168, downK: 0.55, grab: 0.42, steal: 20,
  waist: {sneak: [26, 82], run: [28, 115], grab: [26, 79]}, head: {sneak: [37.75, -30], run: [40.35, 9.26], grab: [44.75, -30]}, hand: [62.3, 0],
  thigh: {cx: 11.5, top: 11.5, L: 52}, shin: {cx: 9, top: 9, L: 44}, ankle: [10, 7], shoeDrop: 17};
function spawnThief(){
  const left = (S.camX ?? S.camMin ?? (S.x - 200)) - 70;
  demons.push({type: 'thief', x: Math.min(left, S.x - 260), hp: 1, state: 'sneak', t: 0, speed: 1, flash: 0, bob: 0, lunge: 0, dy: 0, ph: 0, loot: 0});
}
function thiefDown(d){ flowLink('ko', d);
  d.state = 'down'; d.t = 0; d.vx = (d.x < S.x ? -1 : 1)*260; S.smirk = 1.1; S.hitstop = 0.05;
  if (d.loot > 0) { S.funds += d.loot; if (GAME.on) GAME.money = S.funds; cashFlash(d.loot); fx.push({k:'txt', x:S.x, y:GROUND_Y-230, t:0, s:`+$${d.loot} back`, c:'#7dff9a'}); d.loot = 0; }
  spawnT = 1.8;
}
function thiefLeap(d, back){   /* at a crater's edge: one long running jump clears the whole thing (he waits at the edge while Naje is still crossing) */
  const g = gaps.find(q => !q.bridge && d.x > q.x0 - 60 && d.x < q.x0 + 10); if (!g) return false;
  if (back === 'sneak' && S.x < g.x1 + 20) { d.x = Math.min(d.x, g.x0 - 58); d.hurry = false; return true; }
  const x1 = g.x1 + (back === 'run' ? 300 : 70), dist = x1 - d.x; d.wx1 = g.x1; d.lp = {x0: d.x, x1, dur: Math.max(0.55, Math.min(1.5, dist/900)), h: Math.max(70, Math.min(230, dist*0.16)), back};
  d.state = 'leap'; d.t = 0; return true; }

/* ===== Nov 22: TRASH GOLEM. A big slow enemy made of bagged trash around a shopping cart, with a trash-can head.
   He stomps in, winds both fists up and SLAMS: the ground cracks in front of him and a shockwave rolls out (jump it).
   He's armored (CLANK) until he's slammed; then he's stuck bent over for a moment: punch him. Every hit knocks trash off,
   he shrinks as he loses it (full, 75%, 50%), and the last hit bursts him into trash confetti. ===== */
const TG = {k: 1.24, hp: 6, walk: 62, reach: 140, open: 0.95, A: {idle: .516, wind: .418, slam: .494, hit: .414, dmg: .596, brk: .489, w1: .5, w2: .52, w3: .5, w4: .52}};
const TGX = () => window.__NEW ? 1.4 : 1;   /* Dec 2 (test): golems 40% bigger (art, body, hit box) */
Object.defineProperty(TG, 'k', {get: () => 1.24*TGX(), enumerable: true, configurable: true});
Object.defineProperty(BOX, 'golem', {get: () => { const s = TGX(); return {x0: -107*s, x1: 107*s, y0: -325*s, y1: 0}; }, enumerable: true, configurable: true});
Object.defineProperty(DEMON, 'golem', {get: () => ({h: 260*TGX(), y: 0}), enumerable: true, configurable: true}); Object.defineProperty(MID, 'golem', {get: () => -130*TGX(), enumerable: true, configurable: true});
const TGP = [1, 4, 6, 1, 4, 6, 7, 8, 9, 10, 8, 10, 2, 3, 5, 11, 12];   /* which loose piece: cans most often, then cardboard, bag scraps, the bottle, chips */
const tgStage = d => d.hp > 4 ? 0 : d.hp > 2 ? 1 : 2, TG_SC = new Proxy([1.3, 1.09, 0.88], {get: (a, i) => typeof a[i] === 'number' ? a[i]*TGX() : a[i]});   /* Nov 23: 30% bigger */
const golemOpen = d => true;   /* Nov 22: every hit counts, any time */
function spawnGolem(kind){ const x = (S.camMin || 0) + viewWNow + 170;
  demons.push({type: 'golem', x: Math.max(x, S.x + 520), hp: TG.hp, state: 'walk', t: 0, speed: 1, flash: 0, bob: 0, lunge: 0, dy: 0, dir: -1, wt: 0, lf: -1, cd: 0.4, bits: [], wave: null, cube: kind === 'cube',   /* Nov 23: no exploding cube golems in normal play (golems don't attack any more) */ cst: 'walk', ct: 0}); }
/* ===== Nov 23: the CUBE golem (4 in 10 golems). He walks in, then crushes himself into a solid block of compacted trash: you can't hurt him,
   but you CAN stand on him. A baking soda floats high over the cube, only reachable by jumping off its top. A glowing ring on the ground shows
   how far the blast will reach; the cube cracks, glows, and explodes into hot compacted chunks. Be outside the ring when it goes. That's the end of him. ===== */
const TGC = {top: 138, hw: 80, R: 235, walkTo: 520, squeeze: 0.4, cube: 2.1, crack: 1.25, boom: 0.62};
function cubeGolemUpdate(d, dt){ d.ct += dt; d.flash = Math.max(0, d.flash - dt);
  const dx = S.x - d.x, ad = Math.abs(dx), solid = ['cube', 'crack'].includes(d.cst);
  if (d.cst === 'walk') { d.state = 'walk'; d.wt += dt; if (ad > TGC.walkTo) d.x -= TG.walk*dt; else { d.cst = 'squeeze'; d.ct = 0; S.shake = Math.max(S.shake || 0, 0.08); }
    if (d.x < (S.camX ?? S.x - 300) - 300) { d.state = 'dead'; d.t = 1; spawnT = GOLEM_TEST ? 1.6 : ECO.respawn; return; } }
  else if (d.cst === 'squeeze' && d.ct > TGC.squeeze) { d.cst = 'cube'; d.ct = 0; S.shake = Math.max(S.shake || 0, 0.16); fx.push({k: 'txt', x: d.x, y: GROUND_Y - 230, t: 0, s: 'CRUNCH!', c: '#f3c35a'});
    d.plat = {x: d.x, y: GROUND_Y - TGC.top, hw: TGC.hw, st: 'idle', fade: 1, dy: 0, dx: 0, cubeTop: true}; FURN.push(d.plat);   /* a block you can stand on */
    d.soda = {type: 'brush', x: d.x, h: -450, bob: 0}; items.push(d.soda); }   /* only reachable by jumping from the top of the cube */
  else if (d.cst === 'cube' && d.ct > TGC.cube) { d.cst = 'crack'; d.ct = 0; fx.push({k: 'txt', x: d.x, y: GROUND_Y - 250, t: 0, s: 'GET CLEAR!', c: '#ff8a3a'}); }
  else if (d.cst === 'crack' && d.ct > TGC.crack) { d.cst = 'boom'; d.ct = 0; d.state = 'ash';
    FURN = FURN.filter(q => q !== d.plat); if (S.plat === d.plat) { S.plat = null; S.gnd = false; } if (d.soda && !d.soda.got) d.soda.got = true;
    S.shake = Math.max(S.shake || 0, 0.45); S.hitstop = Math.max(S.hitstop || 0, 0.06); fx.push({k: 'txt', x: d.x, y: GROUND_Y - 300, t: 0, s: 'KABOOM!', c: '#ffb020'});
    if (ad < TGC.R && S.y > -300 && !(S.boost > 0)) { const was = S.hurt; hurtPlayer(d); if (S.hurt === 1 && was !== 1) { const away = dx < 0 ? -1 : 1; S.knockVx = away*300; S.knockT = 0.7; S.knockFrom = null; S.vx = S.knockVx; S.vy = -700; S.gnd = false; S.plat = null; S.flailT = S.t + 0.75; } } }   /* caught in the blast: thrown clear */
  else if (d.cst === 'boom' && d.ct > TGC.boom) { d.state = 'dead'; d.t = 1; spawnT = GOLEM_TEST ? 1.6 : ECO.respawn; return; }
  if (d.cst === 'crack') S.shake = Math.max(S.shake || 0, 0.02 + 0.05*d.ct);
  if (d.plat) d.plat.x = d.x;
  /* his body is solid: walking up you're stopped at his side; as a cube only the block itself is solid, and its top is a floor */
  if (solid && d.plat && !S.gnd && S.vy >= -250 && ad < TGC.hw + 16 && S.y > -TGC.top - 2 && S.y < -TGC.top + 60) { S.y = -TGC.top; S.vy = 0; S.gnd = true; S.plat = d.plat; S.fy = S.y; S.land = 0.3; }   /* a jump that gets his feet near the top edge steps him up onto it */
  const half = d.cst === 'walk' || d.cst === 'squeeze' ? 118 + 12 : TGC.hw + 16, hgt = d.cst === 'walk' ? 256 : TGC.top - 60;
  if (d.cst !== 'boom' && !(S.boost > 0) && !S.combo && ad < half && S.y > -hgt && S.plat !== d.plat) { if (dx < 0) { S.x = d.x - half; if (S.vx > 0) S.vx = 0; } else { S.x = d.x + half; if (S.vx < 0) S.vx = 0; } } }
function cubeGolemDraw(d, cam){ const g = GROUND_Y + 2, K = TG.k, x = d.x - cam;
  if (['cube', 'crack'].includes(d.cst)) {   /* the blast ring: a glowing circle on the ground showing exactly how far it reaches */
    const k = d.cst === 'crack' ? 0.6 + 0.4*Math.min(1, d.ct/TGC.crack) : 0.25 + 0.15*Math.min(1, d.ct/0.4), pul = 0.5 + 0.5*Math.sin(S.t*(d.cst === 'crack' ? 16 : 6));
    ctx.save(); ctx.translate(x, g - 2); ctx.scale(1, 0.16);
    const gr = ctx.createRadialGradient(0, 0, TGC.R*0.55, 0, 0, TGC.R); gr.addColorStop(0, 'rgba(255,90,30,0)'); gr.addColorStop(1, `rgba(255,90,30,${(0.28*k).toFixed(3)})`); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, TGC.R, 0, 7); ctx.fill();
    ctx.lineWidth = 5/0.16*0.35; ctx.strokeStyle = `rgba(255,${120 + 80*pul|0},40,${(0.45 + 0.5*k*pul).toFixed(3)})`; ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(0, 0, TGC.R, 0, 7); ctx.stroke(); ctx.restore(); }
  const fr = d.cst === 'squeeze' ? 'half' : d.cst === 'cube' ? 'cube' : d.cst === 'crack' ? 'crack' : d.cst === 'boom' ? 'x' + Math.min(4, 1 + Math.floor(d.ct/(TGC.boom/4))) : null;
  if (!fr) return false; const im = img['tg_' + fr]; if (!im || !im.naturalWidth) return true;
  const big = fr[0] === 'x' && fr !== 'x1' ? 1.35 : 1, w = im.width*K*big, h = im.height*K*big, ax = fr === 'half' ? 0.5 : fr === 'cube' ? 0.47 : fr === 'crack' ? 0.48 : 0.5, ay = fr[0] === 'x' ? 240/368 : 1;
  const jit = d.cst === 'crack' ? (Math.random() - 0.5)*6*Math.min(1, d.ct/TGC.crack + 0.3) : 0, sq = d.cst === 'squeeze' ? 1 + 0.06*Math.sin(Math.min(1, d.ct/TGC.squeeze)*Math.PI) : 1;
  ctx.save(); if (fr !== 'x1' && fr[0] !== 'x') { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x, g, w*0.4, 8, 0, 0, 7); ctx.fill(); }
  ctx.translate(x + jit, g); ctx.scale(sq, 1/sq); if (d.flash > 0) ctx.filter = 'brightness(1.8)'; ctx.drawImage(im, -w*ax, -h*ay, w, h); ctx.restore(); return true; }
function tgBits(d, n, big){ const sc = TG_SC[tgStage(d)], C = ['#d8282e', '#c9ced4', '#d8282e', '#7a4a22', '#c8a46a', '#2a2a2e', '#e9e2cf'];
  for (let i = 0; i < n; i++) { const c = C[(Math.random()*C.length)|0];
    d.bits.push({x: d.x + (Math.random() - 0.5)*120*sc, y: -(60 + Math.random()*190)*sc, vx: (Math.random() - 0.5)*(big ? 760 : 420) - d.dir*(big ? 0 : 160), vy: -(220 + Math.random()*(big ? 620 : 360)), r: 0, vr: (Math.random() - 0.5)*14, c, k: c === '#2a2a2e' ? 'bag' : c === '#c8a46a' || c === '#e9e2cf' ? 'scrap' : c === '#7a4a22' ? 'btl' : 'can', t: 0, sz: 0.85 + Math.random()*0.45, p: TGP[(Math.random()*TGP.length)|0]}); } }
function tgSpray(d, n){ const C = ['#d8282e', '#c9ced4', '#d8282e', '#7a4a22', '#c8a46a', '#2a2a2e', '#e9e2cf'];   /* trash bursting off the spot the fist landed, flying away from Naje */
  for (let i = 0; i < n; i++) { const c = C[i % C.length]; d.bits.push({x: d.hx + (Math.random() - 0.5)*20, y: d.hy - GROUND_Y + (Math.random() - 0.5)*40, vx: d.dir*0 - (-d.dir)*(90 + Math.random()*420)*-1, vy: -(140 + Math.random()*420), r: 0, vr: (Math.random() - 0.5)*16, c, k: c === '#2a2a2e' ? 'bag' : c === '#c8a46a' || c === '#e9e2cf' ? 'scrap' : c === '#7a4a22' ? 'btl' : 'can', t: 0, sz: 0.85 + Math.random()*0.45, p: TGP[(Math.random()*TGP.length)|0]}); } }
function tgLaunch(d){ const was = S.hurt; hurtPlayer(d); if (S.hurt === 1 && was !== 1) { const away = S.x < d.x ? -1 : 1; S.knockVx = away*230; S.knockT = 0.95; S.knockFrom = null; S.vx = S.knockVx; S.vy = -1150; S.gnd = false; S.plat = null; S.flailT = S.t + 0.95; } }   /* the smash pops him up and a little back, limbs flailing */
function golemClank(d){ S.hitstop = Math.max(S.hitstop || 0, 0.04); S.vx = -S.face*170; d.flash = 0.06;
  fx.push({k: 'txt', x: d.x - d.dir*0, y: GROUND_Y - 300*TG_SC[tgStage(d)], t: 0, s: 'CLANK!', c: '#cfd8e0'});
  fx.push({k: 'burst', x: S.x + S.face*60, y: GROUND_Y - 150, t: 0, c: '#e8eef5'}); }
function golemHit(d){ if (d.cube) { d.hp = TG.hp; if (d.cst === 'walk') { d.cst = 'squeeze'; d.ct = 0; } golemClank(d); return; }   /* the cube golem can't be hurt: a hit just makes him crush down early */
 if (d.dbl) { d.dbl = false; fx.push({k: 'txt', x: d.x + 40, y: GROUND_Y - 340*TG_SC[tgStage(d)], t: 0, s: 'x2!', c: '#ffe066'}); }   /* Dec 2 (test): a double hit */
 const st0 = d.st0 ?? 0, st = tgStage(d); d.st0 = st;
  if (d.hp <= 0) { d.state = 'ash'; d.t = 0; S.hitstop = 0.09; S.shake = Math.max(S.shake || 0, 0.3); S.smirk = 1.1; d.wave = null; tgBits(d, 8, true);
    fx.push({k: 'impact', x: d.x, y: GROUND_Y - 150*TG_SC[st], t: 0, kick: false, big: true, word: 'TRASHED!'}); spawnT = ECO.respawn; return; }
  { const now = performance.now(), near = Math.abs(d.x - S.x) < 300, hx = near ? S.x + (d.x > S.x ? 1 : -1)*(S.skate ? 70 : S.y < -40 ? 10 : 66) : d.x + d.dir*62*TG_SC[st], hy = near ? GROUND_Y + S.y - (S.skate ? 40 : S.y < -40 ? 10 : 150) : GROUND_Y - 150*TG_SC[st];   /* right at the fist / board / feet */ d.fxT = now; d.hx = hx; d.hy = hy; ZP = {t0: now, x: hx, y: hy, k: st !== st0 ? 0.11 : 0.08}; d.flash = 0.12; S.hitstop = Math.max(S.hitstop || 0, st !== st0 ? 0.13 : 0.1); }   /* A+C: freeze, camera punch, flash, split */
  d.openLeft = d.state === 'open' ? Math.max(0, TG.open - d.t) : (d.openLeft || 0);   /* every hit in the opening counts */ if (d.state === 'walk' || d.state === 'open' || d.state === 'hit' || d.state === 'block') { d.state = 'hit'; d.t = 0; } d.jolt = window.__NEW ? 130 : 46; d.lhT = S.t;   /* Dec 2 (test): push fight: every hit shoves him back a big step and Naje chases him down the street */   /* jolts back half a pace (a windup still comes down) */
  tgSpray(d, st !== st0 ? 7 : 4);   /* Nov 23: little bits of trash chip off with every hit */ S.shake = Math.max(S.shake || 0, st !== st0 ? 0.26 : 0.18);
  if (st !== st0) fx.push({k: 'txt', x: d.x, y: GROUND_Y - 280*TG_SC[st], t: 0, s: st === 1 ? 'CRUMBLING!' : 'FALLING APART!', c: '#f3c35a'}); }
window.__golemGo = (en) => { GAME.on = false; TOD_PICK = null; PICK_BUYER = SALE_JUMP = null; GOLEM_TEST = en || 'golem'; SKATE_GO = true; fadeToLevel(LEVELS.findIndex(l => (l.theme || "day") === "beach" && !l.tutorial)); spawnT = 2; }; /* ===== Nov 22: FLOATIE GATOR. A blow-up pool-float gator that bounces down the street at Naje: two hops, then it sags (soft and floppy),
   then puffs back up tight. Puffed up, any hit just goes BOING and bounces Naje back. Sagging, a hit punctures it: it zips off hissing like
   a loose balloon and flops down flat; one more hit pops it. Small enough to just jump over. A quick puzzle: wait for the sag. ===== */
const FG = {lay: 1.15, leapT: 1.0, g: 1150, top: 95, v: 1330, k: 0.78, A: {puff: .5, sag: .5, hop: .5, land: .5, punct: .5, pop: .5}};
BOX.floatie = {x0: -110, x1: 110, y0: -140, y1: 10}; DEMON.floatie = {h: 120, y: 0}; MID.floatie = -55; EN_SPAWN.floatie = () => spawnFloatie();
const fgSoft = d => true;   /* Nov 23 (v2): any hit pops it (lying or leaping) */
function spawnFloatie(kind){ const x = (S.camMin || 0) + viewWNow + 50, r = Math.random();
  kind = kind || (r < 0.4 ? 'hop' : r < 0.7 ? 'lurk' : 'rest');   /* hop: floats straight in. lurk: lies on the street panting fast, then springs up when he gets close. rest: just lies there breathing, never hops */
  const f = {type: 'floatie', kind, x: Math.max(x, S.x + 380), y: 0, vy: 0, vx: 0, hp: 2, state: 'hop', t: 0.3, hops: 1, entry: true, wait: 0.8, dir: -1, flash: 0, bob: 0, lunge: 0, dy: 0, landT: 0, rot: 0};
  if (kind === 'hop') Object.assign(f, {state: 'drop', x: S.x + 400, dx: 400, y: -GROUND_Y - SKY_TP0 - 260, vy: 0, t: 0, wait: 0, entry: false, sway: Math.random()*6});   /* Nov 23: floats down from the top of the screen, drifting along ahead of him */
  if (kind !== 'hop') Object.assign(f, {x: Math.max((S.camX ?? S.camMin ?? 0) + viewWNow + 180, S.x + 520), state: 'lay', t: Math.random()*0.2, entry: false, wait: 0, hops: 1});
  demons.push(f); }
function fgBoing(d){ window.__boing = (window.__boing || 0) + 1; d.bT = S.t; S.vx = -S.face*300; if (!S.skate) fgBounce(Math.sign(S.x - d.x) || -S.face); S.hitstop = Math.max(S.hitstop || 0, 0.04); d.squash = 0.25; d.flash = 0.06;
  if (S.skate) { const sd = Math.sign(S.x - d.x) || -1; S.vy = Math.min(S.vy, -560); S.gnd = false; S.plat = null; S.x += sd*24; S.skate.v = Math.max(SKATE.base*0.55, S.skate.v*0.6); if (TKL.zip && TKL.zip.d === d) TKL.zip = null; }   /* Nov 23: on the board it boings him up off it and knocks his speed down */
  fx.push({k: 'txt', x: d.x, y: GROUND_Y + d.y - 150, t: 0, s: 'BOING!', c: '#bff36a'}); }
function fgBounce(sd){ S.knockVx = sd*420; S.knockT = 0.32; S.knockFrom = null; if (S.y - S.fy > -30) { S.vy = Math.min(S.vy, -430); S.gnd = false; S.plat = null; } }   /* Nov 23: the puffed float actually springs him away: thrown back and up a little, no steering for a beat */
function fgHit(d){ d.flash = 0.12; S.hitstop = Math.max(S.hitstop || 0, 0.07); S.shake = Math.max(S.shake || 0, 0.12); d.hp = 0;
  if (d.hp <= 0) { d.state = 'pop'; d.t = 0; d.y = 0; S.hitstop = 0.08; S.shake = Math.max(S.shake || 0, 0.22); spawnT = GOLEM_TEST ? 1.5 : ECO.respawn;
    fx.push({k: 'impact', x: d.x, y: GROUND_Y - 50, t: 0, kick: true, big: true, word: 'POP!'}); return; }
  d.state = 'zip'; d.t = 0; d.zx = -Math.sign(S.x - d.x || 1)*1; d.vx = 0;   /* punctured: off it goes, hissing */
  fx.push({k: 'txt', x: d.x, y: GROUND_Y - 160, t: 0, s: 'PSSSHHH!', c: '#e8f6ff'}); }
function updateFloatie(d, dt){
  if (d.state === 'dead') return;
  if (S.end && d.state !== 'pop') { d.state = 'pop'; d.t = 0; d.y = 0; return; }
  if (d.state !== 'pop' && d.x < (S.camX ?? S.x - 300) - 240) { d.state = 'dead'; d.t = 1; spawnT = GOLEM_TEST ? 1.5 : ECO.respawn; return; }   /* left behind */
  if (d.wait > 0) { d.wait -= dt; d.x = Math.max((S.camX ?? S.camMin ?? 0) + viewWNow + 180, S.x + 380); return; }   /* (well past the right edge, so not a sliver of it shows while the view widens) */   /* waits just off screen while the camera pulls back, then floats in */
  if (d.state === 'drop') { d.t += 0; d.vy = 380; d.y += d.vy*dt; d.sway += dt; d.dx = Math.max(250, d.dx - 70*dt); d.x = Math.max(d.x, S.x + d.dx) + Math.sin(d.sway*2.2)*30*dt; d.rot = Math.sin(d.sway*2.2)*0.12;   /* drifting down like a dropped beach float, keeping ahead of him */
    if (d.y >= 0) { d.y = 0; d.rot = 0; d.state = 'lay'; d.t = 0; d.landT = 0.2; S.shake = Math.max(S.shake || 0, 0.05); } return; }
  d.landT = Math.max(0, d.landT - dt); d.dy = d.y; const dx = S.x - d.x;
  /* Nov 23 (v2): no more deflating. It lies on the street puffed up (a living mattress: touch it and it springs you high), then leaps
     up and over Naje, high enough to duck under, lands and lies down again. It only hurts while it's in the air. */
  switch (d.state) {
    case 'sag': case 'puff': case 'hop': case 'zip': case 'flat': d.state = 'lay'; d.t = 0; d.y = 0; break;
    case 'lay': d.rot = 0; if (d.t > FG.lay && dx < 40 && dx > -900 && !(d.bT && S.t - d.bT < 0.9)) {   /* Nov 23: only ever leaps left, toward a Naje still in front of it; never right after it just bounced him */ const T = FG.leapT, aim = S.x + Math.max(0, S.skate ? S.skate.v : S.vx || 0)*T*0.5;   /* aimed so the top of the arc is right over him */
        d.vx = Math.max(-900, Math.min(-90, 2*(aim - d.x)/T)); d.vy = -FG.g*T/2; d.y = -0.01; d.state = 'leap'; d.t = 0; d.dir = d.vx < 0 ? -1 : 1; d.squash = 0.2; }
      break;
    case 'leap': d.vy += FG.g*dt; d.y += d.vy*dt; d.x += d.vx*dt; d.rot = Math.sin(d.t*5.5)*0.08;
      if (d.y >= 0) { d.y = 0; d.vy = 0; d.vx = 0; d.state = 'lay'; d.t = 0; d.landT = 0.2; d.squash = 0.25; d.rot = 0; S.shake = Math.max(S.shake || 0, 0.04);
        for (let i = 0; i < 4; i++) fx.push({k: 'dust', x: d.x + (Math.random() - 0.5)*80, y: GROUND_Y - 4, vx: (Math.random() - 0.5)*140, vy: -Math.random()*70, t: 0, r: 3 + Math.random()*3}); }
      break;
    case 'pop': if (d.t > 0.7) { d.state = 'dead'; d.t = 1; } break;
  }
  if (d.state === 'leap' && !(S.boost > 0) && Math.abs(dx) < 62 && d.y > S.y - (S.db > 0.5 ? 100 : 200) && d.y - 95 < S.y) hurtPlayer(d);   /* in the air it's a hazard: duck and it sails right over */
  if (d.state === 'lay' && !S.combo && !S.over && !S.lamp && Math.abs(dx) < 100 && S.y > -FG.top && S.vy > -200 && (!d.bT || S.t - d.bT > 0.5)) {   /* lying down: a mattress. Run into it or land on it and it springs him up */
    d.bT = S.t; d.squash = 0.3; d.flash = 0.05; S.vy = -FG.v; S.gnd = false; S.plat = null; S.ff = false; S.ffArm = false; S.stretch = 1; S.jumped = true; S.land = 0; S.y = Math.min(S.y, -FG.top*0.5);
    if (!S.skate && S.vx > -50) S.vx = S.jvx = FLOW_VX(); S.bncT = S.rideT = S.t; S.bApex = FG.top + FG.v*FG.v/(2*2200); S.shake = Math.max(S.shake || 0, 0.08); flowLink('bounce', d);
    fx.push({k: 'txt', x: d.x, y: GROUND_Y - 170, t: 0, s: 'BOING!', c: '#bff36a'}); } }
/* ===== Nov 23: DELIVERY DRONE. A grumpy cardboard-box drone flies in and keeps pace with Naje overhead. It aims (red laser dot on the
   sidewalk, tracking him, then locking), and drops a package straight down on the dot. Three drops, then it buzzes off. Jump and punch it
   out of the air to take it down. Because it rides along with him, there's always time to see the dot and step out of the way. ===== */
const NEWT = ['golem', 'floatie', 'gate', 'slushie', 'drone', 'pigeons'];
const DR = {k: 0.4, y: -310, hover: 0.9, aim: 1.05, lock: 0.42};
BOX.drone = {x0: -60, x1: 60, y0: -360, y1: -250}; DEMON.drone = {h: 100, y: -300}; MID.drone = -300; EN_SPAWN.drone = () => spawnDrone();
function spawnDrone(){ const scrR = (S.camX ?? S.camMin ?? 0) + viewWNow; demons.push({type: 'drone', x: Math.max(scrR + 140, S.x + 560), y: DR.y - 40, hp: 1, state: 'in', t: 0, drops: 3, flash: 0, bob: Math.random()*6, lunge: 0, dy: 0, dir: -1, pk: [], dot: null, rot: 0}); }
function droneHit(d){ flowLink('ko', d); d.state = 'broke'; d.t = 0; d.vy = -200; d.vx = S.face*160; d.dot = null; S.hitstop = Math.max(S.hitstop || 0, 0.08); S.shake = Math.max(S.shake || 0, 0.16); spawnT = GOLEM_TEST ? 1.5 : ECO.respawn;
  fx.push({k: 'impact', x: d.x, y: GROUND_Y + d.y + 30, t: 0, kick: false, big: true, word: 'DOWNED!'}); }
function updateDrone(d, dt){ d.t += dt; d.bob += dt; d.flash = Math.max(0, d.flash - dt);
  for (const p of d.pk) { if (p.land) { p.land += dt; continue; } p.vy += 2600*dt; p.y += p.vy*dt; p.r += dt*2;
    if (!p.hit && Math.abs(p.x - S.x) < 44 && p.y > S.y - 195 && p.y < S.y + 5) { p.hit = true; hurtPlayer(d); fx.push({k: 'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: 'SPECIAL DELIVERY!', c: '#ffb84d'}); }
    if (p.y >= -6) { p.y = 0; p.land = 0.001; S.shake = Math.max(S.shake || 0, 0.06); for (let i = 0; i < 6; i++) fx.push({k: 'dust', x: p.x + (Math.random() - .5)*50, y: GROUND_Y - 4, vx: (Math.random() - .5)*200, vy: -Math.random()*120, t: 0, r: 3 + Math.random()*4}); } }
  d.pk = d.pk.filter(p => !p.land || p.land < 0.9);
  if (d.state === 'dead') return;
  if (d.state === 'broke') { d.vy += 1500*dt; d.y += d.vy*dt; d.x += d.vx*dt; d.rot += dt*6; if (Math.random() < dt*30) fx.push({k: 'dust', x: d.x, y: GROUND_Y + d.y - 20, vx: (Math.random() - .5)*40, vy: -40 - Math.random()*60, t: 0, r: 4 + Math.random()*5});
    if (d.y >= -20) { d.state = 'dead'; d.t = 1; if (window.__skfx) window.__skfx.play('dbreak'); S.shake = Math.max(S.shake || 0, 0.1); for (let i = 0; i < 10; i++) fx.push({k: 'dust', x: d.x + (Math.random() - .5)*60, y: GROUND_Y - 6, vx: (Math.random() - .5)*260, vy: -Math.random()*200, t: 0, r: 4 + Math.random()*6}); } return; }
  if (S.end || d.state === 'leave') { d.state = 'leave'; d.x += 520*dt; d.y -= 260*dt; if (d.y < -GROUND_Y - SKY_TP0 - 300 && !d.pk.length) { d.state = 'dead'; d.t = 1; spawnT = GOLEM_TEST ? 1.5 : ECO.respawn; } return; }
  const sp = S.skate ? S.skate.v : Math.abs(S.vx || 0);
  let tx = S.x + 110 + Math.min(120, sp*0.15);   /* hovers a little ahead of him, keeping pace */
  if (d.state === 'aim' && d.t > DR.aim - DR.lock && d.dot) tx = d.dot.x;   /* locked: it lines itself up over the dot */
  const ax = (tx - d.x)*Math.min(1, dt*(d.state === 'in' ? 2.4 : 3.2)); d.x += Math.max(-1100*dt, Math.min(1100*dt, ax)); d.y += ((DR.y + Math.sin(d.bob*3)*8) - d.y)*Math.min(1, dt*3);
  if (d.state === 'in' && d.t > 0.9) { d.state = 'hover'; d.t = 0; }
  else if (d.state === 'hover' && d.t > DR.hover) { if (d.drops <= 0) { d.state = 'leave'; d.t = 0; } else { d.state = 'aim'; d.t = 0; d.dot = {x: S.x}; } }
  else if (d.state === 'aim') { const lead = S.x + (S.skate ? S.skate.v : (S.vx || 0))*0.35; if (d.t < DR.aim - DR.lock) d.dot.x += (lead - d.dot.x)*Math.min(1, dt*6);   /* the red dot tracks where he's heading, then locks */
    if (d.t > DR.aim) { d.state = 'drop'; d.t = 0; d.drops--; d.pk.push({x: d.dot.x, y: d.y + 30, vy: 120, r: 0}); d.dot = null; } }
  else if (d.state === 'drop' && d.t > 0.4) { d.state = 'hover'; d.t = 0; } }
function drawDrone(d, cam){ const g = GROUND_Y + 2;
  for (const p of d.pk) { const im = img.dr_pkg; if (!im || !im.naturalWidth) continue; const w = im.width*DR.k*1.05, h = im.height*DR.k*1.05, x = p.x - cam;
    if (!p.land) { const k = Math.max(0, Math.min(1, 1 + p.y/500)); ctx.save(); ctx.globalAlpha = 0.25 + 0.35*k; ctx.fillStyle = '#10161e'; ctx.beginPath(); ctx.ellipse(x, g, 14 + 26*k, 4 + 3*k, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.save(); if (p.land) ctx.globalAlpha = Math.min(1, (0.9 - p.land)/0.3); ctx.translate(x, g + p.y); if (p.land) ctx.scale(1.12, 0.86); else ctx.rotate(Math.sin(p.r)*0.15); ctx.drawImage(im, -w/2, -h, w, h); ctx.restore(); }
  if (d.dot && d.state === 'aim') { const x = d.dot.x - cam, lk = d.t > DR.aim - DR.lock, pul = 0.6 + 0.4*Math.sin(d.t*(lk ? 40 : 14));   /* the laser: a thin beam down to a red dot on the sidewalk */
    ctx.save(); ctx.strokeStyle = `rgba(255,40,40,${(0.35*pul).toFixed(3)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.x - cam - 2, g + d.y + 5); ctx.lineTo(x, g - 2); ctx.stroke();   /* (from the red lens itself) */
    ctx.translate(x, g - 2); ctx.scale(1, 0.3); ctx.fillStyle = `rgba(255,30,30,${(0.5 + 0.4*pul).toFixed(3)})`; ctx.shadowColor = '#ff2020'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(0, 0, lk ? 30 : 22, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, lk ? 40 + 6*pul : 30, 0, 7); ctx.stroke(); ctx.restore(); }
  if (d.state === 'dead') return;
  const key = d.state === 'broke' ? 'brk' : d.state === 'aim' ? 'aim' : d.state === 'drop' ? 'drop' : 'h1', im = img['dr_' + key]; if (!im || !im.naturalWidth) return;   /* Nov 23: one steady hover picture (flipping two mismatched ones made it shake) */
  const w = im.width*DR.k, h = im.height*DR.k, sway = key === 'h1' ? Math.sin(d.bob*2.1)*0.035 : 0; ctx.save(); ctx.translate(d.x - cam, g + d.y); ctx.rotate((d.rot || 0) + sway); if (d.flash > 0) ctx.filter = 'brightness(1.8)'; ctx.drawImage(im, -w/2, -h/2, w, h); ctx.filter = 'none';
  if (key === 'h1') { const sx = w/im.width, sy = h/im.height;   /* spinning blades: two thin streaks whipping round inside each blurred prop disc */
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(235,240,245,.55)'; ctx.lineWidth = 2;
    for (const [cx, cy, rx, ry, sp] of [[72, 35, 62, 11, 41], [226, 22, 66, 11, -37], [70, 80, 44, 9, 39], [275, 68, 47, 9, -43]]) {
      const a0 = d.bob*sp, px = (cx - im.width/2)*sx, py = (cy - im.height/2)*sy;
      for (const k of [0, Math.PI]) { const c = Math.cos(a0 + k), sn = Math.sin(a0 + k); ctx.beginPath(); ctx.moveTo(px + c*rx*sx*0.15, py + sn*ry*sy*0.15); ctx.lineTo(px + c*rx*sx*0.95, py + sn*ry*sy*0.95); ctx.stroke(); } } }
  ctx.restore(); }

/* ===== Nov 23: PIGEON GANG. Three scruffy pigeons fly up from behind and follow Naje overhead, taking turns dropping on him. Every drop
   throws a shadow on the sidewalk that grows as it falls: speed up, slow down or duck to dodge. A hit scuffs the shoes. Too high to punch from
   the ground; a big jump on the board can knock one out of the flock. After a few drops they flap off. ===== */
const PG = {k: 0.36, y: -440, fk: 0.3, foods: ['pizza', 'icecream', 'fries', 'orange', 'donut', 'egg']};   /* Nov 23: each pigeon carries one stolen snack and drops it on him once; when all three have dropped, they leave together */
BOX.pigeons = {x0: -40, x1: 40, y0: -480, y1: -400}; DEMON.pigeons = {h: 60, y: -440}; MID.pigeons = -440; EN_SPAWN.pigeons = () => spawnPigeons(); EN_SPAWN.bfly = () => { EN_SPAWN.bfly.n = (EN_SPAWN.bfly.n || 0) + 1; EN_SPAWN.bfly.n % 2 ? spawnDrone() : spawnPigeons(); };   /* the Bounce/fly test: drone, pigeons, drone, pigeons... */
function spawnPigeons(){ const camL = S.camX ?? S.camMin ?? S.x - 300, birds = [-70, 10, 85].map((o, i) => ({o, x: camL - 120 - i*70, y: PG.y - 120 - i*30, ph: Math.random()*6, cd: 1.6 + i*0.9, gone: false, vx: 0, vy: 0, r: 0, food: PG.foods[(Math.random()*PG.foods.length) | 0], dropped: false}));
  demons.push({type: 'pigeons', x: camL - 140, hp: 3, state: 'in', t: 0, drops: 3, birds, poo: [], chase: true, flash: 0, bob: 0, lunge: 0, dy: 0, dir: 1}); }
function pigeonHit(d){ const b = d.hitBird && !d.hitBird.gone ? d.hitBird : null; d.hitBird = null; if (!b) return; flowLink('ko', b);   /* only the bird actually hit */ b.gone = true; b.vx = S.face*220; b.vy = -260; b.r = 0; d.hitBird = null;
  fx.push({k: 'txt', x: b.x, y: GROUND_Y + b.y - 30, t: 0, s: 'COO!', c: '#d6e0ff'}); S.hitstop = Math.max(S.hitstop || 0, 0.05);
  if (d.birds.every(b => b.gone)) { d.state = 'leave'; d.t = 0; spawnT = GOLEM_TEST ? 1.5 : ECO.respawn; } }
function updatePigeons(d, dt){ d.t += dt; d.life = (d.life || 0) + dt; if (d.life > 13 && d.state !== 'leave' && d.state !== 'dead') { d.state = 'leave'; d.t = 0; }   /* Nov 23: a flock never hangs around longer than this, whatever happens */ const sp = S.skate ? S.skate.v : (S.vx || 0), live = d.birds.filter(b => !b.gone);
  for (const p of d.poo) { if (p.splat) { p.splat += dt; continue; } p.vy += 1400*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.r += (p.vr || 0)*dt;
    if (!p.hit && Math.abs(p.x - S.x) < 30 && p.y > S.y - (S.db > 0.5 ? 115 : 190) && p.y < S.y) { p.hit = true; p.splat = 0.001; p.y = S.y - 150; p.onNaje = true; hurtPlayer(d); fx.push({k: 'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: {pizza: 'SLICED!', icecream: 'BRAIN FREEZE!', fries: 'FRIED!', orange: 'BONK!', donut: 'GLAZED!', egg: 'EGGED!'}[p.food] || 'SPLAT!', c: '#ffffff'}); }
    if (p.y >= -2 && !p.splat) { p.y = 0; p.splat = 0.001; FOODL.push({x: p.x, food: p.food, t: 0}); p.done = true; } }   /* landed snacks live on their own, so they stay put after the birds leave */
  d.poo = d.poo.filter(p => !p.splat || (!p.done && p.splat < 0.3));
  for (const b of d.birds) { b.ph += dt*(b.gone ? 22 : 13);
    if (b.gone) { b.vy += 900*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.r += dt*9; continue; }
    const leaving = d.state === 'leave' || S.end, tx = leaving ? b.x + 600 : S.x + 30 + b.o + Math.sin(d.t*1.3 + b.o)*25 + sp/2.6,   /* (leads by his speed, so they keep up with him running or skating) */ ty = leaving ? b.y - 400 : PG.y + Math.sin(d.t*2 + b.o)*14;
    b.x += Math.max(-1200*dt, Math.min(1200*dt, (tx - b.x)*Math.min(1, dt*(leaving ? 1.5 : 2.6)))); b.y += (ty - b.y)*Math.min(1, dt*2.4);
    if (!leaving && d.state === 'follow') { b.cd -= dt; if (b.cd <= 0 && !b.dropped && (Math.abs(b.x - S.x) < 340 + Math.abs(sp)*0.6 || b.cd < -2.5)) {   /* Nov 23: the lead grows with his speed, so the range does too; and after a couple of seconds a bird lets go wherever it is */   /* aimed where he'll be when it lands */
        const T = Math.sqrt(2*Math.max(60, -(b.y) - 150)/1400) + 0.12, px = S.x + sp*T*0.9 + (Math.random() - .5)*30;
        d.poo.push({x: b.x, y: b.y + 30, vx: (px - b.x)/T, vy: 0, tx: px, food: b.food, r: (Math.random() - .5)*0.6, vr: (Math.random() - .5)*6}); b.dropped = true; d.drops = d.birds.filter(q => !q.gone && !q.dropped).length; b.dropT = 0.3; } }
    b.dropT = Math.max(0, (b.dropT || 0) - dt); }
  if (d.state === 'in' && (live.every(b => Math.abs(b.x - (S.x + 30 + b.o)) < 260) || d.t > 2.5)) { d.state = 'follow'; d.t = 0; }
  if (d.state === 'follow' && d.birds.every(b => b.gone || b.dropped) && !d.poo.some(p => !p.splat)) { d.state = 'leave'; d.t = 0; }   /* every snack is down: off they go together */
  if (S.end && d.state !== 'leave') d.state = 'leave';
  d.x = live.length ? live.reduce((a, b) => a + b.x, 0)/live.length : S.x;
  if (d.state === 'leave' && d.birds.every(b => b.gone ? b.y > 50 : b.y < -GROUND_Y - SKY_TP0 - 200) && !d.poo.length) { d.state = 'dead'; d.t = 1; spawnT = GOLEM_TEST ? 1.5 : ECO.respawn; } }
function drawPigeons(d, cam){ const g = GROUND_Y + 2, K = PG.k;
  for (const p of d.poo) { const x = p.x - cam;
    if (!p.splat) { const k = Math.max(0, Math.min(1, 1 + p.y/440)); ctx.save(); ctx.globalAlpha = 0.18 + 0.4*k; ctx.fillStyle = '#10161e'; ctx.beginPath(); ctx.ellipse(p.tx - cam, g, 6 + 16*k, 2 + 3*k, 0, 0, 7); ctx.fill(); ctx.restore();   /* the shadow where it'll land, growing as it falls */
      const im = img['fd_' + p.food]; if (im && im.naturalWidth) { const w = im.width*PG.fk, h = im.height*PG.fk; ctx.save(); ctx.translate(x, g + p.y); ctx.rotate(p.r || 0); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore(); } }
    else if (false) { const im = img['fd_' + p.food + '_l']; if (im && im.naturalWidth) { const w = im.width*PG.fk, h = im.height*PG.fk; ctx.save(); ctx.globalAlpha = Math.min(1, (4 - p.splat)/0.8); ctx.drawImage(im, x - w/2, g - h + 3, w, h); ctx.restore(); } } }
  if (d.state === 'dead') return;
  for (const b of d.birds) { const key = b.gone ? 'hit' : b.dropT > 0 ? 'drop' : (Math.floor(b.ph/Math.PI) % 2 ? 'f1' : 'f2'), im = img['pg_' + key]; if (!im || !im.naturalWidth) continue;
    const w = im.width*K, h = im.height*K, faceL = !b.gone && (d.state === 'leave' ? false : (S.x + 30 + b.o) < b.x);
    if (!b.gone && !b.dropped) { const fi = img['fd_' + b.food]; if (fi && fi.naturalWidth) { const fw = fi.width*PG.fk*0.85, fh = fi.height*PG.fk*0.85; ctx.drawImage(fi, b.x - cam - fw/2, g + b.y + h*0.22, fw, fh); } }   /* the stolen snack, clutched in its feet */
    ctx.save(); ctx.translate(b.x - cam, g + b.y); ctx.rotate(b.r || 0); ctx.scale(faceL ? 1 : -1, 1); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore(); } }
function drawEdgeWarn(cam){   /* Nov 23: a little blinking warning at the right edge of the screen about a second before an enemy comes on (or the left edge for anything coming up from behind) */
  if (S.over || S.end || CHS.on) return; const sp = Math.max(260, S.skate ? S.skate.v : Math.abs(S.vx || 0)), L = cam, Rx = cam + viewWNow;
  for (const d of demons) { if (['dead', 'ash', 'pop', 'shat'].includes(d.state) || d.turret || d.type === 'thief' || d.type === 'scam' || (d.type === 'floatie' && d.wait > 0 && false)) continue;
    const left = d.x < L - 20 && d.chase, right = d.x > Rx + 20; if (!left && !right) continue;
    const dist = left ? L - d.x : d.x - (d.type === 'gate' ? GG.len*GG.k/2 : 0) - Rx; if (dist > sp*1.15 || dist < 0) continue;
    const ey = d.type === 'air' || d.type === 'pel' || d.type === 'drone' || d.type === 'pigeons' ? GROUND_Y - 230 : d.type === 'floatie' && d.y < -40 ? Math.max(GROUND_Y - 330, GROUND_Y + d.y - 60) : GROUND_Y - 90;
    const x = left ? 34 : viewWNow - 34, bl = 0.55 + 0.45*Math.sin(TT*14), k = 1 - dist/(sp*1.15);
    ctx.save(); ctx.globalAlpha = (0.55 + 0.45*k)*(0.6 + 0.4*bl); ctx.translate(x, ey); const r = 17 + 5*k;
    ctx.fillStyle = 'rgba(255,59,48,.92)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); const dir = left ? 1 : -1; ctx.moveTo(dir*(r + 12), 0); ctx.lineTo(dir*(r + 2), -8); ctx.lineTo(dir*(r + 2), 8); ctx.closePath(); ctx.fill();   /* a little arrow pointing in from the edge */
    ctx.font = `900 ${Math.round(r*1.3)}px Syncopate, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 2); ctx.restore(); } }
function drawFloatie(d, cam){ if (d.state === 'dead' || d.wait > 0) return;
  const x = d.x - cam, g = GROUND_Y + 2, K = FG.k;
  let key = d.state === 'drop' ? 'hop' : d.state === 'leap' ? (d.y < -30 ? 'hop' : 'land') : d.state === 'lay' ? (d.landT > 0 ? 'land' : 'puff') : 'pop';
  const im = img['fg_' + key]; if (!im || !im.naturalWidth) return;
  let sx = 1, sy = 1, a = 1;
  if (d.state === 'lay') { const br = Math.sin(d.t*5)*0.025, pre = Math.max(0, (d.t - FG.lay + 0.3)/0.3); sy = 1 + br - 0.12*Math.min(1, pre); sx = 1 - br + 0.06*Math.min(1, pre); }   /* breathing; crouches a beat before the leap */
  if (d.state === 'sag') { const w = d.kind === 'lurk' ? -0.06*Math.max(0, 1 - d.t/0.12) : d.kind === 'rest' ? -0.05*Math.max(0, 1 - d.t/0.3) : Math.sin(d.t*6)*0.03; sy = 1 + w; sx = 1 - w; }
  if (d.squash > 0) { const q = Math.sin(Math.min(1, d.squash/0.25)*Math.PI)*0.18; sx *= 1 + q; sy *= 1 - q; }
  if (d.state === 'pop') a = Math.max(0, 1 - Math.max(0, d.t - 0.35)/0.35);
  const w = im.width*K, h = im.height*K;
  ctx.save(); if (d.y < 0) { ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(x, g, 70*Math.max(0.4, 1 + d.y/300), 7, 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = a; ctx.translate(x, g + d.y); ctx.scale((d.dir > 0 && d.state !== 'zip') || (d.state === 'zip' && d.zx > 0) ? -sx : sx, sy); ctx.rotate(d.rot || 0);
  if (d.flash > 0) ctx.filter = 'brightness(2)';
  ctx.drawImage(im, -w/2, -h, w, h); ctx.restore(); }
/* ===== Nov 22: GATOR GATE. A long, low concrete gator lying across the sidewalk, head toward Naje, traffic cones down its back. It's a wall:
   no getting past while it's awake. Get close and its jaws open (a beat of warning) and SNAP at head height: duck under it, or back off.
   Right after a snap the jaws stay shut for a moment: hit or stomp its head then and it goes flat as a pancake. Flat, it's a ramp:
   walk over it, or ride it on the board for a free launch. Hitting into the open mouth gets you bitten. ===== */
const GG = {k: 0.676, len: 601};   /* Nov 26: 30% bigger (was 0.52) */
EN_SPAWN.gate = () => spawnGate(); MID.gate = -78; DEMON.gate = {h: 130, y: 0};
const gateHeadX = d => d.x - GG.len*GG.k/2 + 60*GG.k/0.9;
Object.defineProperty(BOX, 'gate', {get(){ const h = GG.len*GG.k/2; return {x0: -h, x1: -h + 190*GG.k/0.9, y0: -143, y1: 6}; }});
function spawnGate(){ const x = Math.max((S.camMin || 0) + viewWNow + 300, S.x + 760) + GG.len*GG.k/2;
  demons.push({type: 'gate', x, hp: 1, state: 'idle', t: 0, nt: 1.2, flash: 0, bob: 0, lunge: 0, dy: 0, dir: -1, launched: false}); }
function gateBite(d){ if (S.inv > 0 || S.boost > 0) return; if (window.__skfx) window.__skfx.play('gbite'); hurtPlayer(d); S.vx = -320; S.x -= 20; fx.push({k: 'txt', x: gateHeadX(d), y: GROUND_Y - 170, t: 0, s: 'CHOMP!', c: '#ff8a3a'}); }
function gateFlatten(d){ d.state = 'flat'; d.t = 0; d.flash = 0.1; S.hitstop = Math.max(S.hitstop || 0, 0.09); S.shake = Math.max(S.shake || 0, 0.25); spawnT = GOLEM_TEST ? 2 : ECO.respawn;
  fx.push({k: 'impact', x: gateHeadX(d), y: GROUND_Y - 40, t: 0, kick: true, big: true, word: 'FLATTENED!'});
  for (let i = 0; i < 18; i++) fx.push({k: 'dust', x: d.x + (Math.random() - 0.5)*GG.len*GG.k, y: GROUND_Y - 4, vx: (Math.random() - 0.5)*260, vy: -Math.random()*150, t: 0, r: 4 + Math.random()*6}); }
function updateGate(d, dt){
  if (d.state === 'dead') return;
  if (S.end && d.state !== 'flat') { d.state = 'flat'; d.t = 0; }
  const hx = gateHeadX(d), near = hx - S.x, tailX = d.x + GG.len*GG.k/2;
  if (d.x + GG.len*GG.k/2 < (S.camX ?? S.x - 300) - 120) { d.state = 'dead'; d.t = 1; if (d.state !== 'flat') spawnT = GOLEM_TEST ? 2 : ECO.respawn; return; }   /* left behind */
  switch (d.state) {
    case 'idle': d.nt -= dt; if (!d.seen && near < 430 && near > 120) { d.seen = true; d.state = 'tail'; d.t = 0; break; }   /* it notices Naje: tail whip */
      if (near < 330 && near > -60) { d.state = 'open'; d.t = 0; fx.push({k: 'txt', x: hx, y: GROUND_Y - 150, t: 0, s: '!', c: '#ffb020'}); } else if (d.nt <= 0 && near < 460) { d.state = 'tail'; d.t = 0; } break;
    case 'tail': { const f = Math.floor(d.t*7); if (f !== d.tf) { d.tf = f; if (f % 2) { S.shake = Math.max(S.shake || 0, 0.05); for (let i = 0; i < 4; i++) fx.push({k: 'dust', x: tailX - 20, y: GROUND_Y - 6, vx: (Math.random() - 0.3)*220, vy: -Math.random()*140, t: 0, r: 3 + Math.random()*4}); } } }
      if (d.t > 0.85) { d.state = near < 330 ? 'open' : 'idle'; d.t = 0; d.nt = 1.2 + Math.random(); d.whip = false; } else if (near < 150 && !d.whip && !d.kb) { d.state = 'open'; d.t = 0; fx.push({k: 'txt', x: hx, y: GROUND_Y - 150, t: 0, s: '!', c: '#ffb020'}); } break;   /* restless tail flick: it's awake */
    case 'open': if (d.t > 0.7) { d.state = 'snap'; d.t = 0; S.shake = Math.max(S.shake || 0, 0.12);
        if (near < 130 && near > -60 && S.y - S.fy > -60 && !S.combo) gateBite(d);   /* its jaws snap right at ground level in front of it: only distance (or being up in the air) saves you */ else if (near < 120) fx.push({k: 'txt', x: S.x, y: GROUND_Y - 200, t: 0, s: 'dodged!', c: '#fff'}); }   /* it bites at head height: ducking (or air above it) gets under / over it */
      break;
    case 'snap': if (d.t > 0.95) { d.state = near < 300 ? (d.tw = !d.tw) ? 'tail' : 'open' : 'idle'; d.t = 0; d.nt = 1; } break;   /* every other time after a snap: a tail whip before the next bite (jaws still shut: another chance to hit it) */   /* the opening: jaws shut, head down */
    case 'flat':
      if (S.skate && !d.launched && S.gnd && S.x > hx - 10 && S.x < tailX) { d.launched = true; S.vy = -820; S.gnd = false; S.plat = null; S.skate.v += 90; S.jumped = true; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 230, t: 0, s: 'RAMP!', c: '#FFB020'}); }   /* ride it: free launch */
      break;
  }
  if (d.kb) { const K0 = d.kb; K0.t += dt; const u = Math.min(1, K0.t/0.55), e = 1 - Math.pow(1 - u, 2);   /* tail-whipped: flung back down to standing in front of it */
    S.x = K0.x0 + (hx - 115 - K0.x0)*e; S.y = Math.min(0, K0.y0*(1 - u) - Math.sin(u*Math.PI)*110); S.vy = 0; S.vx = 0; S.gnd = false; S.plat = null;
    if (u >= 1) { d.kb = null; S.y = 0; S.vy = 0; S.gnd = true; S.x = hx - 115; } d.air = false; return; }
  if (S.boost > 0 && d.state !== 'flat' && !S.combo && S.x > hx - 75 && S.x < tailX + 10 && S.y > -170) { gateFlatten(d); return; }   /* Locked In: he just runs into it and squashes it flat */
  if (S.gnd) d.gx = S.x;   /* where he last left the ground */
  if (d.state !== 'flat' && !S.combo) {
    const over = S.x > hx - 10 && S.x < tailX + 10, swat = over && (S.gnd || S.x > d.x - 40 || S.y > -45);   /* on foot he gets out over its back before the tail comes up and swats him (no wall at the snout in the air) */
    if (S.gnd && S.x > hx - 70 && S.x < hx + 30 && !d.air) { S.x = hx - 70; if (S.vx > 0) S.vx = 0; if (S.skate && !(S.inv > 0)) gateBite(d); }   /* walking or rolling into its face: a wall (on the board: bitten) */
    else if (over && (S.y < -20 || S.gnd)) {
      if (!swat && !S.skate) { /* still sailing over its head: let him */ } else {
      const K = S.skate, clear = K && !S.gnd && d.gx != null && d.gx > hx - 240 && d.gx < hx - 40;   /* a skate jump timed off the board just before its snout sails right over it */
      if (clear) { if (!d.cleared) { d.cleared = true; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 260, t: 0, s: 'CLEARED!', c: '#5BE3A0'}); }
        const G = 2300*1.18, tl = Math.max(0.15, (-S.vy + Math.sqrt(Math.max(0, S.vy*S.vy + 2*G*(-S.y))))/G); K.v = Math.min(1000, Math.max(K.v, (tailX + 45 - S.x)/tl)); S.vx = K.v; }   /* (carried the rest of the way: a clean jump never comes down on its back) */
      else { d.state = 'tail'; d.t = 0; d.tf = -1; S.shake = Math.max(S.shake || 0, 0.18); S.hitstop = Math.max(S.hitstop || 0, 0.06);   /* on foot, or a mistimed skate jump: WHAP, the tail swats him back */
        fx.push({k: 'impact', x: S.x, y: GROUND_Y + S.y - 60, t: 0, kick: true, big: true, word: 'WHAP!'});
        if (!(S.inv > 0)) hurtPlayer(d); S.inv = Math.max(S.inv, 0.9); d.whip = true; d.kb = {t: 0, x0: S.x, y0: Math.min(0, S.y)}; } } } }
  d.air = !S.gnd; }   /* (shoes scuffed, focus lost, and he's back on his feet in front of it) */
function drawGate(d, cam){ if (d.state === 'dead') return;
  const key = {idle: 'rest', tail: (d.whip && d.t < 0.45) || Math.floor(d.t*7) % 2 ? 'tail' : 'rest', open: 'open', snap: d.t < 0.25 ? 'snap' : 'rest', flat: 'flat'}[d.state] || 'rest', im = img['gg_' + key]; if (!im || !im.naturalWidth) return;
  const K = GG.k, w = im.width*K, h = im.height*K, x = d.x - cam, g = GROUND_Y + 4; let sy = 1;
  if (d.state === 'flat' && d.t < 0.15) sy = 1.25 - d.t/0.15*0.25;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, g - 2, GG.len*K*0.48, 8, 0, 0, 7); ctx.fill();
  ctx.translate(x - GG.len*K/2, g); ctx.scale(1, sy); if (d.flash > 0) ctx.filter = 'brightness(1.8)';
  ctx.drawImage(im, 0, -h, w, h); ctx.restore(); }
/* ===== Nov 22: SLUSHIE BRUTE. A walking gas-station slushie with ice-cube fists and a brain-freeze face. From a distance he winds up and
   lobs an ice cube at Naje (jump or duck it). Up close he's a wall. First hit cracks him: syrup sprays and he slumps into a half-melted,
   slower version that leaves sticky syrup puddles behind (they slow Naje down). Second hit shatters him into ice and syrup. ===== */
const SS = {k: 0.95, A: {w1: .459, w2: .536, wind: .372, throw: .594, hit: .419, melt: .365, shat: .462}};
BOX.slushie = {x0: -70, x1: 70, y0: -215, y1: 5}; MID.slushie = -110; DEMON.slushie = {h: 220, y: 0}; EN_SPAWN.slushie = () => spawnSlush();
const SSP_ICE = [1, 2, 3, 4, 5, 6], SSP_RED = [7, 8, 10], SSP_BLUE = [12, 13, 14];
function spawnSlush(){ const x = Math.max((S.camMin || 0) + viewWNow + 140, S.x + 520);
  demons.push({type: 'slushie', x, hp: 2, state: 'walk', t: 0, wt: 0, cd: 0.25, dir: -1, flash: 0, bob: 0, lunge: 0, dy: 0, bits: [], cubes: [], pud: [], pt: 0, slick: Math.random() < 0.5, slk: null});
  const d = demons[demons.length - 1]; if (d.slick) { const scrR = (S.camX ?? S.camMin ?? 0) + viewWNow; d.x = Math.max(scrR + 560, S.x + 1000);   /* Nov 23: the slick one has already spilled, well off screen: its syrup reaches into view first and he's sliding before it ever shows up */
    const x0 = d.x - 55, w = Math.max(700, x0 - (scrR - 380)); d.slk = {x0, dir: -1, w, wMax: w, t: 1, c: Math.random() < 0.5 ? 'r' : 'b', seed: Math.random()*9}; SLICKS.push(d.slk); } }   /* Nov 23: half of them are slick ones: they spill a wide slippery syrup slick out in front of themselves */
function ssBits(d, x, y, n, sp){ for (let i = 0; i < n; i++) { const r = Math.random(), p = r < 0.5 ? SSP_ICE[(Math.random()*6)|0] : r < 0.75 ? SSP_RED[(Math.random()*3)|0] : SSP_BLUE[(Math.random()*3)|0];
  d.bits.push({x, y, vx: (Math.random() - 0.5)*sp*2 - d.dir*sp*0.5, vy: -(180 + Math.random()*sp), r: 0, vr: (Math.random() - 0.5)*12, p, t: 0, sz: 0.8 + Math.random()*0.5}); } }
function slushHit(d){ d.flash = 0.12; S.hitstop = Math.max(S.hitstop || 0, 0.08); S.shake = Math.max(S.shake || 0, 0.16); const hx = d.x + d.dir*30, hy = -120;
  if (d.hp <= 0) { d.state = 'shat'; d.t = 0; d.cubes = []; ssBits(d, d.x, -110, 9, 380); S.shake = Math.max(S.shake || 0, 0.26); spawnT = GOLEM_TEST ? 1.6 : ECO.respawn;
    fx.push({k: 'impact', x: d.x, y: GROUND_Y - 110, t: 0, kick: false, big: true, word: 'SHATTERED!'}); return; }
  d.state = 'hit'; d.t = 0; ssBits(d, hx, hy, 4, 260); if (window.__NEW) { d.jolt = 130; d.lhT = S.t; } else d.x -= d.dir*30;   /* Dec 2 (test): push fight: a hit shoves him back a big step */
  fx.push({k: 'txt', x: d.x, y: GROUND_Y - 250, t: 0, s: 'CRACK!', c: '#bfe6ff'}); }
/* ===== Nov 23: BOUNCERS + ROOFTOP PICKUPS. Junk on the sidewalk you can bounce on: a gross old curbside mattress (the common one), a fat roll
   of bubble wrap, a yoga ball. Land on top of one and it fires you up. A treat floats high over each bounce spot: a mattress alone reaches the
   lower ones; the highest ones need a BOUNCE CHAIN, mattress first, then the wrap or the ball, which bounces you higher the harder you land on it. ===== */
const BN = {mat: {k: 0.52, top: 46, hw: 88, v: 1380, word: 'SQUEAK!', c: '#f1e6c8', touch: 'side'},   /* Nov 23: run into it and it throws you, like the trash can */ bw: {k: 0.42, top: 62, hw: 50, v: 1150, gain: 0.95, add: 520, word: 'POP POP POP!', c: '#bfe9ff'}, yoga: {k: 0.5, top: 92, hw: 47, v: 1380, word: 'BOING!', c: '#f39bf0', touch: 'side', art: 'ball'},   /* Nov 23: a big yoga ball out on its own: run into it like a mattress */
  ball: {k: 0.44, top: 78, hw: 40, v: 1200, gain: 0.95, add: 620, word: 'BOING!', c: '#f39bf0'},
  /* Nov 23: springy stand-ins for each world. Any touch sets them off: run into the can or the truck, jump up under the awning (or land on any of them) */
  can: {k: 0.4, top: 118, hw: 46, v: 1300, word: 'CLANG!', c: '#dfe4ea', touch: 'side'}, truck: {k: 0.5, top: 200, hw: 270, v: 1340, word: 'HONK!', c: '#ffe7a6', touch: 'side', noSq: true},
  awn: {k: 0.64, top: 260, hw: 126, v: 1720, word: 'FWOMP!', c: '#ffd2c4', touch: 'under', under: 171}   /* Nov 26: 20% smaller again; the canopy now sits at head height, so running into it under there springs him too */   /* Nov 23: smaller (a hop up into the canopy is enough, no need to land on top); the canopy still clears his head */};
const BN_SET = {beach: ['truck', 'awn'], night: ['awn'], river: ['can'], day: ['can'], stadium: ['can'], busch: ['can'], thrift: []};   /* which stand-ins each world gets */
