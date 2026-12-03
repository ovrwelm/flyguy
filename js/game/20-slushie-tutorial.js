function updateSlush(d, dt){
  for (const b of d.bits) { b.t += dt; b.vy += 1400*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.r += b.vr*dt; if (b.y > 0) { b.y = 0; b.vy *= -0.25; b.vx *= 0.5; b.vr *= 0.4; } }
  d.bits = d.bits.filter(b => b.t < 1.4); d.pud = d.pud.filter(p => (p.t += dt) < 6);
  for (const c of d.cubes) { c.t0 = (c.t0 || 0) + dt; c.vy += 900*dt; c.x += c.vx*dt; c.y += c.vy*dt; c.r += c.vx*dt*0.01;
    const crouch = S.db > 0.3 ? 110 : 190;
    if (!c.done && Math.abs(c.x - S.x) < 36 && c.y < S.y + 5 && c.y > S.y - crouch) { c.done = true; hurtPlayer(d); ssBits(d, c.x, c.y, 3, 200); }
    if (!c.done && c.y >= -8) { c.done = true; ssBits(d, c.x, -10, 3, 180); } }
  d.cubes = d.cubes.filter(c => !c.done);
  for (const p of d.pud) if (Math.abs(S.x - p.x) < 48 && S.gnd && S.y - S.fy > -5) { const v = S.skate ? S.skate.v : S.vx; S.x -= v*dt*0.5; if (S.skate) { S.skate.v = Math.max(SKATE.base*0.5, S.skate.v - 260*dt); S.syrT = S.t; } if (!p.said) { p.said = true; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 220, t: 0, s: 'STICKY!', c: '#ff6b7a'}); } }   /* syrup: half speed while you're in it */
  if (d.jolt > 0) { const m = Math.min(d.jolt, Math.max(2, d.jolt*dt*16)); d.x -= d.dir*m; d.jolt -= m; }   /* Dec 2 (test): shoved back by a hit (push fight) */
  if (d.state === 'dead') return;
  if (S.end && d.state !== 'shat') { d.state = 'shat'; d.t = 0; ssBits(d, d.x, -110, 6, 300); return; }
  if (d.state !== 'shat' && d.x < (S.camX ?? S.x - 300) - 240) { d.state = 'dead'; d.t = 1; spawnT = GOLEM_TEST ? 1.6 : ECO.respawn; return; }
  const dx = S.x - d.x, ad = Math.abs(dx), mel = d.hp === 1;
  switch (d.state) {
    case 'walk': case 'melt': { if (ad > 30) d.dir = dx < 0 ? -1 : 1; d.cd -= dt;
      if (ad > 110) { d.x += d.dir*(mel ? 42 : 70)*dt; d.wt += dt; }
      if (mel) { d.pt -= dt; if (d.pt <= 0 && ad > 110) { d.pt = 0.7; d.pud.push({x: d.x + d.dir*20, t: 0, c: Math.random() < 0.5 ? 'r' : 'b', s: 0.9 + Math.random()*0.4}); } }
      if (d.slick && !d.slk && ad < 620 && ad > 200 && Math.sign(dx) === d.dir) { d.prev = d.state; d.state = 'spill'; d.t = 0; break; }   /* the slick one tips its cup out ahead of itself first */
      if (d.cd <= 0 && ad < 700) { d.prev = d.state; d.state = 'wind'; d.t = 0; }   /* (Nov 26: point-blank too, so it's never just standing there) */   /* lobs from anywhere on screen, even point-blank */
      break; }
    case 'wind': if (d.t > 0.55) { d.state = 'throw'; d.t = 0;
        const hx = d.x + d.dir*30; let T = Math.max(0.42, Math.min(1.0, ad/560)), tx = S.x;
        if (window.__NEW) { const v = S.skate ? S.skate.v*(S.face || 1) : (S.vx || 0), sd = Math.sign(S.x - d.x) || 1;   /* Dec 2 (test): aimed where he'll BE when it lands, so it always reaches him at shin height: always jump it */
          for (let i = 0; i < 2; i++) { tx = S.x + v*T; if ((tx - d.x)*sd < 110) tx = d.x + sd*110; T = Math.max(0.42, Math.min(1.0, Math.abs(tx - hx)/560)); }
          tx = S.x + v*T; if ((tx - d.x)*sd < 110) tx = d.x + sd*110; }   /* never closer than the wall in front of him */
        d.cubes.push({x: hx, y: -190, vx: (tx - hx)/T, vy: (-60 + 190 - 0.5*900*T*T)/T, r: 0, tx, T, t0: 0}); }   /* lobbed to come down at his shins: jump it */
      break;
    case 'spill': if (d.t > 0.45 && !d.slk) { d.slk = {x0: d.x + d.dir*55, dir: d.dir, w: 0, wMax: 2*Math.min(440, Math.max(260, ad - 40)), t: 0, c: Math.random() < 0.5 ? 'r' : 'b', seed: Math.random()*9}; SLICKS.push(d.slk); S.shake = Math.max(S.shake || 0, 0.06); ssBits(d, d.x + d.dir*60, -40, 3, 160); }
      if (d.t > 0.8) { d.state = d.prev || 'walk'; d.t = 0; d.cd = Math.max(d.cd, 0.6); } break;
    case 'throw': if (d.t > 0.3) { d.state = mel ? 'melt' : 'walk'; d.t = 0; d.cd = mel ? 2.2 : 1.4; } break;
    case 'hit': if (d.t > 0.32) { d.state = 'melt'; d.t = 0; d.pt = 0; } break;
    case 'shat': if (d.t > 0.6) { d.state = 'dead'; d.t = 1; } break;
  }
  if (window.__NEW) {   /* Dec 2 (test): until his first hit he blocks jumps: when Naje jumps at him he hops up just high enough to stay in front of him (like the golem, no slam). After the first hit he can be jumped again */
    if (d.hb) { const A = d.hb, hg = A.up + 0.08, end = hg + A.dn; A.t += dt;
      d.dy = A.t < A.up ? -A.h*(1 - Math.pow(1 - A.t/A.up, 2)) : A.t < hg ? -A.h : A.t < end ? -A.h*(1 - Math.pow((A.t - hg)/A.dn, 2)) : 0;
      if (A.t >= end) { d.hb = null; d.dy = 0; S.shake = Math.max(S.shake || 0, 0.05); for (let i = 0; i < 6; i++) fx.push({k: 'dust', x: d.x + (Math.random() - 0.5)*80, y: GROUND_Y - 4, vx: (Math.random() - 0.5)*180, vy: -Math.random()*100, t: 0, r: 3 + Math.random()*4}); } }
    else if (d.hp >= 2 && !['shat', 'dead'].includes(d.state) && !S.gnd && !S.combo && ad - 95 < 300 && (d.x - S.x)*(S.vx || 0) > 0 && (S.vy < -150 || S.y < -150)) {
      const g = S.skate && !S.skate.fly ? 1.18 : 1, v = Math.max(0, -S.vy), rise = v > 110 ? (v*v - 12100)/(5000*g) + 12100/(3000*g) : v*v/(3000*g), tr = v > 110 ? (v - 110)/(2500*g) + 110/(1500*g) : v/(1500*g);
      const Py = S.y - rise, fall = Math.sqrt(2*Math.max(0, (S.fy || 0) - Py)/(2300*g)), up = Math.max(0.18, Math.min(0.55, tr));
      d.hb = {t: 0, h: Math.max(30, -(Py - 210 + 215*SS.k)), up, dn: Math.max(0.22, tr + fall + 0.05 - up - 0.08)}; } }
  const slBlock = window.__NEW && d.hp >= 2;   /* not hit yet: a wall at every height */
  if (!['shat', 'dead'].includes(d.state) && !S.combo && !(S.boost > 0) && ad < 95 && (slBlock || S.y - S.fy > ((window.__FT && (SET.ctl === 'auto' || SET.ctl === 'bot')) ? -35 : -120))) {
    if (slBlock && !S.gnd && !S.skate && !(S.atk > 0) && S.t - (d.shT ?? -9) > 0.5) { d.shT = S.t; S.knockVx = (S.x < d.x ? -1 : 1)*210; S.knockT = 0.22; S.knockFrom = null; if (S.vy < 60) S.vy = 60; }   /* Dec 2 (test): a jump into him gets knocked back down in front */   /* Nov 28 test version, Auto: any jump clears the slushie, so he can never be walled in */ S.x = d.x - Math.sign(d.x - S.x || 1)*95; if (S.vx*Math.sign(d.x - S.x) > 0) S.vx = 0; if (S.skate && S.gnd && !(S.inv > 0)) hurtPlayer(d);
    if (window.__NEW && S.gnd && !S.skate && !(S.atk > 0) && S.t - (d.lhT ?? -9) > 0.5 && S.t - (d.bnT ?? -9) > 0.7) {   /* Dec 2 (test): ran into him without attacking: BONK, bounced back, then runs in again */
      d.bnT = S.t; const sd = S.x < d.x ? -1 : 1; S.knockVx = sd*320; S.knockT = 0.24; S.knockFrom = null; S.shake = Math.max(S.shake || 0, 0.06); S.hitstop = Math.max(S.hitstop || 0, 0.03); d.flash = 0.05;
      if (window.__skfx) window.__skfx.play('fbounce'); fx.push({k: 'txt', x: S.x + sd*10, y: GROUND_Y - 230, t: 0, s: 'BONK!', c: '#bfe6ff'}); } } }   /* a wall up close (riding into him: knocked off) */
function drawSlush(d, cam){
  const g = GROUND_Y + 2, K = SS.k;
  for (const p of d.pud) { const im = img['ssp' + (p.c === 'r' ? 10 : 13)]; if (!im || !im.naturalWidth) continue; const a = Math.min(1, (6 - p.t)/1.2), w = im.width*1.5*p.s, h = im.height*1.1*p.s; ctx.save(); ctx.globalAlpha = a*0.9; ctx.drawImage(im, p.x - cam - w/2, g - h*0.55, w, h); ctx.restore(); }   /* sticky syrup on the sidewalk */
  if (d.state !== 'dead') {
    const mel = d.hp === 1, key = d.state === 'shat' ? 'shat' : d.state === 'hit' ? 'hit' : d.state === 'wind' || (d.state === 'spill' && d.t < 0.4) ? 'wind' : d.state === 'throw' || d.state === 'spill' ? 'throw' : mel ? 'melt' : (Math.floor(d.wt*3.6) % 2 ? 'w2' : 'w1');
    const im = img['ss_' + key];
    if (im && im.naturalWidth) { const sc = (mel && key !== 'melt' && key !== 'shat') ? 0.86 : 1, w = im.width*K*sc, h = im.height*K*sc, ax = SS.A[key] ?? 0.5, x = d.x - cam;
      const bob = key === 'w1' || key === 'w2' ? -Math.abs(Math.sin(d.wt*Math.PI*3.6))*5 : 0, a = d.state === 'shat' ? Math.max(0, 1 - Math.max(0, d.t - 0.25)/0.35) : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, g, 60*sc, 7, 0, 0, 7); ctx.fill();
      ctx.translate(x, g + bob + (d.dy || 0)); ctx.scale(d.dir > 0 ? -1 : 1, 1); if (d.flash > 0) ctx.filter = 'brightness(1.9)';
      ctx.drawImage(im, -w*ax, -h, w, h); ctx.restore(); } }
  if (window.__NEW) for (const c of d.cubes) if (!c.done && c.tx != null) { const k = Math.max(0, Math.min(1, (c.t0 || 0)/(c.T || 1)));   /* Dec 2 (test): a shadow on the sidewalk where the cube will land, growing as it comes down */
    ctx.save(); ctx.globalAlpha = 0.18 + 0.4*k; ctx.fillStyle = '#10161e'; ctx.beginPath(); ctx.ellipse(c.tx - cam, g, 8 + 18*k, 2.5 + 3.5*k, 0, 0, 7); ctx.fill(); ctx.restore(); }
  const cim = img.ss_cube; for (const c of d.cubes) if (cim && cim.naturalWidth) { const w = cim.width*K, h = cim.height*K; ctx.save(); ctx.translate(c.x - cam, g + c.y); ctx.scale(c.vx > 0 ? -1 : 1, 1); ctx.drawImage(cim, -w*0.35, -h/2, w, h); ctx.restore(); }
  for (const b of d.bits) { const im = img['ssp' + b.p]; if (!im || !im.naturalWidth) continue; const w = im.width*b.sz, h = im.height*b.sz; ctx.save(); ctx.globalAlpha = Math.min(1, (1.4 - b.t)/0.4); ctx.translate(b.x - cam, g + b.y - h*0.4); ctx.rotate(b.r); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore(); } }
window.__spawnGolem = k => spawnGolem(k); window.__spawnDrone = () => spawnDrone(); window.__bnc = () => BNC; window.__spawnPigeons = () => spawnPigeons(); window.__noSpawn = () => { spawnT = 1e9; SKT = false; for (const g of gaps) if (g.skate) g.skate.got = true; }; window.__ss = () => demons.find(d => d.type === 'slushie'); window.__spawnSlush = () => spawnSlush(); window.__gate = () => demons.find(d => d.type === 'gate'); window.__spawnGate = () => spawnGate(); window.__spawnFloatie = k => spawnFloatie(k); window.__fg = () => demons.find(d => d.type === 'floatie'); window.__attack = () => startAttack(); window.__golem = () => demons.find(d => d.type === 'golem');
/* Dec 2 (test): his blocking jump. When Naje jumps at him, he jumps too: just high enough (for his size right now) that his body stays
   in front of Naje all the way up. He hangs a beat, then comes down a little after Naje lands, and the landing is another slam: jump it. */
function golemJump(d, sc){ const head = 226*sc, g = S.skate && !S.skate.fly ? 1.18 : 1, v = Math.max(0, -S.vy);
  const rise = v > 110 ? (v*v - 12100)/(5000*g) + 12100/(3000*g) : v*v/(3000*g), tr = v > 110 ? (v - 110)/(2500*g) + 110/(1500*g) : v/(1500*g);
  const Py = S.y - rise, above = Math.max(0, (S.fy || 0) - Py), fall = Math.sqrt(2*above/(2300*g));   /* where Naje's feet will top out, and how long until he's back down */
  const h = Math.max(40, -(Py - 210 + head)), up = Math.max(0.2, Math.min(0.6, tr)), dn = Math.max(0.28, tr + fall + 0.35 - up - 0.12);
  d.air = {h, up, dn}; d.state = 'air'; d.t = 0; d.bk = 0; S.shake = Math.max(S.shake || 0, 0.1*sc);
  for (let i = 0; i < 10; i++) fx.push({k: 'dust', x: d.x + (Math.random() - 0.5)*120*sc, y: GROUND_Y - 4, vx: (Math.random() - 0.5)*240, vy: -Math.random()*140, t: 0, r: 4 + Math.random()*6}); }
function updateGolem(d, dt){ if (d.cube) { cubeGolemUpdate(d, dt); return; }
  if (d.jolt > 0) { const m = Math.min(d.jolt, Math.max(2, d.jolt*dt*16)); d.x -= d.dir*m; d.jolt -= m; }
  for (const b of d.bits) { b.t += dt; b.vy += 1500*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.r += b.vr*dt; if (b.y > 0) { b.y = 0; b.vy *= -0.32; b.vx *= 0.6; b.vr *= 0.5; } }
  d.bits = d.bits.filter(b => b.t < 1.6);
  if (d.wave) { const w = d.wave; w.t += dt; w.x += w.v*dt;
    if (Math.random() < 0.7) fx.push({k: 'dust', x: w.x, y: GROUND_Y - 6, vx: w.v*0.15 + (Math.random() - 0.5)*80, vy: -Math.random()*180, t: 0, r: 4 + Math.random()*6});
    if (!w.hit && Math.abs(S.x - w.x) < 38 && S.y - S.fy > -26) { w.hit = true; tgLaunch(d); }   /* on the ground when it rolls through: hit */
    if (w.t > 1.2) d.wave = null; }
  if (d.state === 'dead') return;
  if (S.end && d.state !== 'ash') { d.dy = 0; d.air = null; d.state = 'ash'; d.t = 0; d.wave = null; tgBits(d, 8, true); return; }   /* the customer's here: he crumbles away so nothing blocks the ending */
  const st = tgStage(d), sc = TG_SC[st], dx = S.x - d.x;
  switch (d.state) {
    case 'ash': if (d.t > 1.6) d.state = 'dead'; break;
    case 'block': if (Math.abs(dx) > TG.reach*sc + 120) { d.state = 'walk'; d.t = 0; } break;   /* Nov 23: no attacks: he just plants himself in the way */
    case 'walk': { d.cd -= dt; if (Math.abs(dx) > 30) d.dir = dx < 0 ? -1 : 1;
      if (Math.abs(dx) > TG.reach*sc + 30) { d.x += d.dir*TG.walk*(1 + 0.18*st)*dt; d.wt += dt; }
      else { d.state = 'block'; d.t = 0; }
      const f = Math.floor(d.wt*4.2) % 4; if (f !== d.lf) { d.lf = f; if (f % 2 === 0 && Math.abs(d.x - S.x) < viewWNow) { S.shake = Math.max(S.shake || 0, 0.05*sc);
        for (let i = 0; i < 5; i++) fx.push({k: 'dust', x: d.x + (Math.random() - 0.5)*60*sc, y: GROUND_Y - 4, vx: (Math.random() - 0.5)*160, vy: -Math.random()*90, t: 0, r: 3 + Math.random()*4}); } }
      break; }
    case 'air': { const A = d.air, hg = A.up + 0.12, end = hg + A.dn;   /* Dec 2 (test): the blocking jump */
      if (d.t < A.up) { const u = d.t/A.up; d.dy = -A.h*(1 - (1 - u)*(1 - u)); }
      else if (d.t < hg) d.dy = -A.h;
      else if (d.t < end) { const u = (d.t - hg)/A.dn; d.dy = -A.h*(1 - u*u); }
      else { d.dy = 0; d.air = null; d.lnT = S.t; d.state = 'wind'; d.t = 9; }   /* touchdown: straight into the slam below */
      if (d.state !== 'wind') break; }
    case 'wind': if (d.t > [0.85, 0.72, 0.62][st]) { d.state = 'slam'; d.t = 0;
        const fx0 = d.x + d.dir*95*sc; S.shake = Math.max(S.shake || 0, 0.26*sc + 0.06); S.hitstop = Math.max(S.hitstop || 0, 0.05);
        for (let i = 0; i < 14; i++) fx.push({k: 'dust', x: fx0 + (Math.random() - 0.5)*90, y: GROUND_Y - 6, vx: (Math.random() - 0.5)*300, vy: -Math.random()*260, t: 0, r: 4 + Math.random()*7});
        d.crack = {x: fx0, t: 0}; d.wave = {x: fx0, v: d.dir*560, t: 0, hit: false};
        if (Math.abs(S.x - fx0) < 85*sc + 20 && S.y - S.fy > -26) { d.wave.hit = true; tgLaunch(d); } }   /* right under the fists */
      break;
    case 'slam': if (d.t > 0.28) { d.state = 'open'; d.t = 0; d.nHit = 0;
        if (window.__NEW) { d.ow = S.t + TG.open; fx.push({k: 'txt', x: d.x, y: GROUND_Y - 300*sc, t: 0, s: 'NOW!', c: '#ffe066'}); } } break;   /* Dec 2 (test): after a slam he's stuck bent over: every hit counts double until d.ow */
    case 'open': if (d.t > TG.open) { d.state = 'block'; d.t = 0; } break;
    case 'hit':  if (d.t > 0.3) { d.state = 'block'; d.t = 0; } break;
  }
  if (window.__NEW && !L.tutorial && TUT.gol !== d) {   /* Dec 2 (test): the slam is back. Up close (pinned against him in Auto, or punching in Manual) he winds up and slams right where Naje stands: JUMP it */
    if ((d.state === 'block' || d.state === 'hit') && Math.abs(dx) < TG.reach*sc + 120) { d.bk = (d.bk || 0) + dt; if (d.bk > (d.ns ? 1.4 : 0.9)) { d.bk = 0; d.ns = 1; d.state = 'wind'; d.t = 0; } }
    else if (d.state === 'walk') d.bk = 0; }
  if (d.crack) { d.crack.t += dt; if (d.crack.t > 2.2) d.crack = null; }
  if (d.state !== 'ash' && d.x < (S.camX ?? S.x - 300) - 240) { d.state = 'dead'; d.t = 1; d.bits = []; d.wave = null; spawnT = GOLEM_TEST ? 2 : ECO.respawn; return; }   /* left behind off screen: he's gone, and the next enemy can come */
  { const half = 100*sc, head = 226*sc, dxs = S.x - d.x, inside = Math.abs(dxs) < half;   /* the same leeway whether his fists are up or down */   /* jumping him: his arch is never touched. The way up must be clean; past the top of the arch, a scrape is forgiven */
    if (window.__NEW) { if (S.gnd) d.hop = false; else if (d.state === 'wind' || d.state === 'slam') d.hop = true; }   /* Dec 2 (test): a jump to dodge the slam is a hop in place, not a failed jump over him */
    const dodge = window.__NEW && (d.hop || d.state === 'wind' || d.state === 'slam');
    if (S.gnd) { if (!inside) d.pass = false; d.bonk = false; d.rise = false; }
    else if (S.vy < 0) { d.rise = true; if (inside && S.y > -head && !d.pass) d.bonk = true; }   /* the way up: any contact and it's over */
    else if (d.rise && window.__NEW) { d.rise = false; d.pass = false; }   /* Dec 2 (test): no getting over him until he's beaten */
    else if (d.rise) { d.rise = false; if (!d.bonk && S.y < -255*sc && Math.abs(dxs) < half + 260) d.pass = true; }   /* top of the arch: high enough, close enough, nothing touched = he's through */
    if (S.boost > 0) d.pass = false;
    if (window.__NEW && !L.tutorial && TUT.gol !== d && ['walk', 'block', 'hit', 'open'].includes(d.state) && !S.gnd && !d.hop && !S.combo && S.t - (d.lnT ?? -9) > 0.6) {   /* Dec 2 (test): Naje jumps at him: he jumps to block */
      const gap = Math.abs(dxs) - half, toward = (d.x - S.x)*(S.vx || 0) > 0;
      if (gap < 360 && toward && (S.vy < -150 || S.y < d.dy - head + 120)) golemJump(d, sc); }
    if (d.state !== 'ash' && d.state !== 'dead' && !S.combo && !TKL.zip && !d.pass && !(S.boost > 0) && inside && (window.__NEW || S.y > -head)) {   /* a wall of trash where his body is */
      if (!dodge && !S.gnd && S.vy < 60 && !S.skate) S.vy = 60;   /* clipped him: drops back down in front (Nov 23: not on the board: a skater pressed up against him can always jump to trick-attack) */
      if (!dodge && !S.gnd && !S.skate && !(S.atk > 0) && !(S.t - (d.shT ?? -9) < 0.5)) { d.shT = S.t; const sd = dxs < 0 ? -1 : 1; S.knockVx = sd*210; S.knockT = 0.22; S.knockFrom = null;   /* every failed jump gets shoved back off him (not a jump attack) */
        if (!d.ffDone || window.__NEW) { d.ffDone = true;   /* Dec 2 (test): the forcefield ripple shows on every shove */ fx.push({k: 'ffield', x: d.x + sd*84*sc, y: GROUND_Y + S.y - 95, t: 0, sd}); } }   /* the forcefield ripple only shows the first time */
      if (window.__NEW && S.gnd && !S.skate && !(S.atk > 0) && !['wind', 'slam', 'open'].includes(d.state) && S.t - (d.lhT ?? -9) > 0.5 && S.t - (d.bnT ?? -9) > 0.7) {   /* Dec 2 (test): running into him without attacking: BONK, bounced back a short way, then he runs in again */
        d.bnT = S.t; const sd = dxs < 0 ? -1 : 1; S.knockVx = sd*320; S.knockT = 0.24; S.knockFrom = null; S.shake = Math.max(S.shake || 0, 0.08); S.hitstop = Math.max(S.hitstop || 0, 0.03); d.flash = 0.05;
        if (window.__skfx) window.__skfx.play('g11'); fx.push({k: 'txt', x: S.x + sd*10, y: GROUND_Y - 230, t: 0, s: 'BONK!', c: '#cfd8e0'}); }
      if (dxs < 0) { S.x = d.x - half; if (S.vx > 0) S.vx = 0; } else { S.x = d.x + half; if (S.vx < 0) S.vx = 0; } } } }
function drawGolem(d, cam){ if (d.cube && cubeGolemDraw(d, cam)) return;
  const st = tgStage(d), sc = TG_SC[st], x = d.x - cam, g = GROUND_Y + 2, K = TG.k;
  if ((d.state === 'wind' || (d.state === 'air' && d.air && d.t > d.air.up)) && !d.cube) {   /* Nov 23: a clear warning while his fists go up: a red danger patch where they'll land, a streak showing where the shockwave will roll, and a flashing "!" over his head */
    const T = d.state === 'air' ? d.air.up + 0.12 + d.air.dn : [0.85, 0.72, 0.62][st], k = Math.min(1, d.t/T), pul = 0.5 + 0.5*Math.sin(d.t*(10 + 14*k)), fx0 = d.x + d.dir*95*sc - cam, r = 85*sc + 20;
    ctx.save(); ctx.translate(fx0, g - 2); ctx.scale(1, 0.2);
    const gr = ctx.createRadialGradient(0, 0, r*0.2, 0, 0, r); gr.addColorStop(0, `rgba(255,40,40,${(0.18 + 0.32*k*pul).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.lineWidth = 4/0.2*0.4; ctx.strokeStyle = `rgba(255,70,50,${(0.4 + 0.55*k*pul).toFixed(3)})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.restore();
    ctx.save(); const L = 420*k, gl = ctx.createLinearGradient(fx0, 0, fx0 + d.dir*L, 0); gl.addColorStop(0, `rgba(255,60,40,${(0.45*k).toFixed(3)})`); gl.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = gl; ctx.fillRect(Math.min(fx0, fx0 + d.dir*L), g - 6, L, 6); ctx.restore();
    const hy = g - 290*sc - 16*k; ctx.save(); ctx.globalAlpha = 0.55 + 0.45*pul; ctx.font = `900 ${Math.round(46 + 10*k)}px Syncopate, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#2a0a0a'; ctx.strokeText('!', x, hy); ctx.fillStyle = '#ff3b30'; ctx.fillText('!', x, hy); ctx.restore(); }
  if (d.crack) { const c = d.crack, a = Math.max(0, 1 - c.t/2.2); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(30,20,14,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const cx = c.x - cam; ctx.beginPath(); for (let i = 0; i < 6; i++) { const ang = Math.PI*(i/5), L = 38 + (i*37 % 23); ctx.moveTo(cx, g - 2); ctx.lineTo(cx + Math.cos(ang)*L*0.6, g - 2 + Math.sin(ang)*4); ctx.lineTo(cx + Math.cos(ang)*L, g - 1 + Math.sin(ang)*7); } ctx.stroke(); ctx.restore(); }
  if (d.wave) { const w = d.wave, wx = w.x - cam, a = Math.max(0, 1 - w.t/1.2); ctx.save(); ctx.globalAlpha = a;   /* the shockwave: a rolling hump of dirt with a hot edge */
    const gr = ctx.createLinearGradient(0, g - 46, 0, g); gr.addColorStop(0, 'rgba(150,110,70,0)'); gr.addColorStop(0.45, 'rgba(150,110,70,.75)'); gr.addColorStop(1, 'rgba(90,62,38,.95)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(wx, g, 46, 40, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,90,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(wx, g, 46, 40, 0, w.v < 0 ? Math.PI : Math.PI*1.5, w.v < 0 ? Math.PI*1.5 : Math.PI*2); ctx.stroke(); ctx.restore(); }
  if (d.state !== 'dead') {
    let key, bob = 0, tilt = 0, sy = 1, alpha = 1, drop = 0;
    if (st === 0) { key = d.state === 'walk' ? 'w' + (1 + Math.floor(d.wt*4.2) % 4) : d.state === 'wind' ? 'wind' : d.state === 'slam' ? 'slam' : d.state === 'hit' ? 'hit' : d.state === 'open' ? (d.t < 0.55 ? 'slam' : 'idle') : 'idle'; if (d.state === 'ash') key = 'hit'; }
    else { key = st === 1 ? 'dmg' : 'brk'; const u = Math.min(1, d.t/0.25);   /* the broken-down golem has one drawing: he moves it by hand */
      if (d.state === 'walk') { bob = -Math.abs(Math.sin(d.wt*Math.PI*2.1))*7*sc; tilt = Math.sin(d.wt*Math.PI*2.1)*0.035; }
      else if (d.state === 'wind') { tilt = 0.16*Math.min(1, d.t/0.4); bob = -10*Math.min(1, d.t/0.4); sy = 1.05; }
      else if (d.state === 'slam') { tilt = -0.2*u; sy = 0.92; }
      else if (d.state === 'open') { tilt = -0.2*Math.max(0, 1 - Math.max(0, d.t - 0.6)/0.6); sy = 0.95 + 0.05*Math.min(1, d.t/0.9); }
      else if (d.state === 'hit') { tilt = 0.12*Math.sin(Math.min(1, d.t/0.3)*Math.PI); } }
    if (d.state === 'ash') { alpha = Math.max(0, 1 - d.t/0.3); sy = 1 - 0.3*Math.min(1, d.t/0.3); }
    const ft = d.fxT ? (performance.now() - d.fxT)/1000 : 9; if (d.state === 'hit' && st === 0) { tilt += 0.08*Math.sin(Math.min(1, d.t/0.3)*Math.PI); sy *= 1 - 0.04*Math.sin(Math.min(1, d.t/0.3)*Math.PI); }   /* rocks back from the punch */
    const im = img['tg_' + key];
    if (im && im.naturalWidth && alpha > 0 && ft < 0.2) { const w = im.width*K, h = im.height*K, ax = TG.A[key] ?? 0.5, o = 6*(1 - ft/0.2);   /* red/cyan split for a beat */
      for (const [hue, dx] of [[-40, -o], [160, o]]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; ctx.filter = `hue-rotate(${hue}deg) saturate(3)`; ctx.translate(x + dx, g + bob + drop + (d.dy || 0)); ctx.scale(d.dir > 0 ? -1 : 1, sy); ctx.rotate(tilt); ctx.drawImage(im, -w*ax, -h, w, h); ctx.restore(); } }
    if (im && im.naturalWidth && alpha > 0) { const w = im.width*K, h = im.height*K, ax = TG.A[key] ?? 0.5;
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, g, 82*sc, 9*sc, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = alpha; ctx.translate(x, g + bob + drop + (d.dy || 0)); ctx.scale(d.dir > 0 ? -1 : 1, sy); ctx.rotate(tilt);
      if (d.flash > 0) ctx.filter = 'brightness(2.4)';
      ctx.drawImage(im, -w*ax, -h, w, h); ctx.restore(); }
    if (d.state === 'wind') { const a = Math.min(1, d.t/0.5), fx0 = x + d.dir*95*sc; ctx.save(); ctx.globalAlpha = 0.25 + 0.45*a*(0.6 + 0.4*Math.sin(d.t*30));   /* where the fists will land */
      const gr = ctx.createRadialGradient(fx0, g, 4, fx0, g, 90*sc); gr.addColorStop(0, 'rgba(255,120,40,.9)'); gr.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(fx0, g, 90*sc, 14, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  { const ft = d.fxT ? (performance.now() - d.fxT)/1000 : 9; if (ft < 0.2) { ctx.save(); ctx.globalAlpha = 1 - ft/0.2; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(d.hx - cam, d.hy, 24 + ft*190, 0, 7); ctx.fill(); ctx.restore(); } }   /* white pop at the fist */
  for (const b of d.bits) { const a = Math.min(1, (1.6 - b.t)/0.4), bx = b.x - cam, by = g + b.y, pim = img['tgs' + (b.p || 1)]; if (pim && pim.naturalWidth) { const kb = K/(typeof TGX === 'function' ? TGX() : 1)*(window.__NEW ? 0.6 : 1), w = pim.width*kb*b.sz, h = pim.height*kb*b.sz;   /* Dec 2 (test): scraps at 60% of their old size, even with the golem 40% bigger */ ctx.save(); ctx.globalAlpha = a; ctx.translate(bx, by - h*0.4); ctx.rotate(b.r); ctx.drawImage(pim, -w/2, -h/2, w, h); ctx.restore(); continue; }   /* loose trash from his own drawing */
    ctx.save(); ctx.globalAlpha = a; ctx.translate(bx, by - 4); ctx.rotate(b.r); ctx.scale(b.sz, b.sz); ctx.fillStyle = b.c; ctx.strokeStyle = '#121212'; ctx.lineWidth = 1.6;
    if (b.k === 'can') { ctx.beginPath(); ctx.roundRect(-5, -8, 10, 16, 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8ecef'; ctx.fillRect(-5, -8, 10, 3); }
    else if (b.k === 'btl') { ctx.beginPath(); ctx.roundRect(-4, -9, 8, 15, 2); ctx.rect(-2, -14, 4, 6); ctx.fill(); ctx.stroke(); }
    else if (b.k === 'bag') { ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(0, -13); ctx.lineTo(3, -8); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-8, -5); ctx.lineTo(9, -3); ctx.lineTo(2, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore(); } }
function updateThief(d, dt){
  const gap = S.x - d.x, camR = (S.camX ?? S.camMin ?? 0) + viewWNow;
  switch (d.state) {
    case 'leap': { const q = d.lp, p = Math.min(1, d.t/q.dur); d.x = lerp(q.x0, q.x1, p); d.dy = -q.h*4*p*(1 - p); d.ph += dt*4;
      if (p >= 1) { d.dy = 0; d.state = q.back === 'run' && d.loot > 0 ? 'wind' : q.back; d.t = 0; d.wt = 0; d.land = 0.22; } break; }
    case 'wind': d.ph += dt*5; if (S.x > d.wx1 && S.gnd) d.wt += dt; if (d.wt > 10 || d.t > 60) { d.state = 'run'; d.t = 0; fx.push({k:'txt', x: d.x, y: GROUND_Y - 230, t: 0, s: 'he got away!', c: '#ff4d6d'}); } break;   /* out of breath on the far side, counting your cash: cross over and hit him within 10 seconds */
    case 'leave': d.x -= 300*dt; d.ph += dt*11; d.hurry = true; if (d.x < (S.camX ?? S.camMin ?? 0) - 160) { d.state = 'dead'; d.t = 1; d.miss = true; spawnT = ECO.respawnQuick; } break;   /* gave up: turns around and slinks off to the left */
    case 'sneak': { if (GAME.on && !L.tutorial && !GAME.seenThief && !INFO && (d.x > (S.camX ?? S.camMin ?? 0) + 14 || gap < 84)) { GAME.seenThief = true; infoCard('Pickpocket', 'He sneaks up behind you<br>and takes your cash.<br>Tap when he’s close enough<br>to stop him.', d); }   /* first meeting of the run: the game stops to point him out */
      if (!d.loot && gaps.some(q => S.x > q.x0 - 10 && S.x < q.x1)) { d.state = 'leave'; d.t = 0; break; }   /* you made it into a crater before he got you */
      if (thiefLeap(d, 'sneak')) break; const hurry = gap > 230, v = Math.max(60, Math.min(560, Math.max(0, S.vx) + (hurry ? 190 : 75)));
      d.x += v*dt; d.hurry = hurry; d.ph += dt*(hurry ? 11 : 6.5); if (gap < 66) { d.state = 'grab'; d.t = 0; } break; }
    case 'grab': if (gaps.some(q => S.x > q.x0 - 10 && S.x < q.x1)) { d.state = 'leave'; d.t = 0; break; }
      d.x = Math.min(d.x + Math.max(0, S.vx)*dt, S.x - 60);
      if (d.t > PP.grab) { if (S.inv > 0 || S.boost > 0) { d.state = 'run'; d.t = 0; break; }
        const amt = Math.min(L.tutorial ? 15 : ECO.pick(GAME.day), Math.max(0, Math.floor(S.funds) - 1)); S.funds -= amt; d.loot = amt; if (GAME.on) { GAME.money = S.funds; GAME.picked = (GAME.picked || 0) + amt; } onHurt(); S.inv = 0.6; if (amt) cashFlash(-amt);   /* never your last dollar: only a lost sale can break you */
        fx.push({k:'txt', x:S.x, y:GROUND_Y-230, t:0, s: amt ? `-$${amt} pickpocketed!` : 'pockets empty!', c:'#ff4d6d'}); d.state = 'run'; d.t = 0; if (amt && GAME.on && !L.tutorial && !GAME.seenSteal) { GAME.seenSteal = true; d.card2 = 0.4; } } break;   /* the first time he actually gets you: a second card, once he's off and running */
    case 'run':  if (d.card2 > 0 && (d.card2 -= dt) <= 0 && !INFO) infoCard('He’s getting away!', 'Stop him to get<br>your lick back 🏃‍♂️💨', d); if (thiefLeap(d, 'run')) break; d.x += 470*dt; d.ph += dt*13; if (d.x > camR + 160) { d.state = 'dead'; d.t = 1; d.miss = true; spawnT = ECO.respawnQuick; } break;
    case 'down': d.x += d.vx*dt; d.vx *= (1 - dt*3.5); if (d.t > 0.9) { d.state = 'dead'; d.t = 0; } break;
    case 'exitR': case 'knock': case 'retract': case 'prepare': case 'pass': d.state = 'dead'; d.miss = true; break;
  }
}
function ppLeg(near, a1, a2, a3){   /* hip at origin: thigh -> knee -> shin -> ankle -> shoe */
  const th = img[near ? 'pp_thN' : 'pp_thF'], sh = img[near ? 'pp_shN' : 'pp_shF'], so = img[near ? 'pp_shoeN' : 'pp_shoeF']; if (!th || !sh || !so) return;
  ctx.save(); ctx.rotate(a1); ctx.drawImage(th, -PP.thigh.cx, -PP.thigh.top);
  ctx.translate(0, PP.thigh.L); ctx.rotate(a2); ctx.drawImage(sh, -PP.shin.cx, -PP.shin.top);
  ctx.translate(0, PP.shin.L); ctx.rotate(a3); ctx.drawImage(so, -PP.ankle[0], -PP.ankle[1]); ctx.restore();
}
function ppFoot(a1, a2){ return Math.cos(a1)*PP.thigh.L + Math.cos(a1 + a2)*PP.shin.L; }   /* how far below the hip the ankle sits */
function drawThief(d, cam){
  const x = d.x - cam, g = GROUND_Y + 2;
  if (d.state === 'dead') return;
  d.land = Math.max(0, (d.land || 0) - 1/60);
  if (d.state !== 'leap') { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, g, 30, 5, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (d.state === 'down') { const im = img.pp_down; if (im) { const a = 1 - ss(Math.max(0, (d.t - 0.55)/0.35)); ctx.save(); ctx.globalAlpha = a; const up = 130*Math.pow(Math.min(1, d.t/0.9), 0.75);   /* knocked up and away: he sails up and to the side, not down */
      ctx.translate(x, g - up);
      ctx.rotate(-Math.min(0.22, d.t*0.5)*(d.vx < 0 ? -1 : 1)); const k = PP.downK, w = im.width*k, h = im.height*k; ctx.drawImage(im, -w/2, -h + 6*k, w, h); ctx.restore(); } return; }
  if (d.state === 'wind' && img.pp_c1) {   /* stopped on the far side: stands up straight counting your cash (4-frame loop), glancing back over his shoulder now and then; once Naje gets close he keeps watching him */
    const near = Math.abs(S.x - d.x) < 380 && S.x > (d.wx1 ?? -1e9), cyc = d.t % 2.9, look = near || cyc > 2.05;
    const k = look ? 'pp_c5' : 'pp_c' + (1 + Math.floor(d.t*6.5) % 4), im = img[k], h = PP.standH, w = h*im.width/im.height;
    ctx.save(); ctx.translate(x, g + 3); ctx.drawImage(im, -w/2, -h, w, h); ctx.restore(); return; }
  const leap = d.state === 'leap', lpP = leap ? Math.min(1, d.t/d.lp.dur) : 0;
  const wind = d.state === 'wind';
  const run = d.state === 'run' || leap, grab = d.state === 'grab' || wind, hurry = (d.state === 'sneak' && d.hurry) || d.state === 'leave', ph = d.ph;
  const A = run ? 0.8 : hurry ? 0.55 : 0.4, Kb = run ? 1.55 : hurry ? 1.0 : 0.75;
  const leg = p => { const a1 = grab ? (p ? -0.35 : 0.3) : -A*Math.sin(p ? ph : ph + Math.PI), c = Math.cos(p ? ph : ph + Math.PI);
    const a2 = grab ? (p ? 0.25 : 0.15) : Kb*Math.pow(Math.max(0, c), 1.3) + 0.06; return [a1, a2, -(a1 + a2)*0.85]; };
  let N = leg(1), F = leg(0);
  if (leap) { const tk = Math.sin(lpP*Math.PI), a = k => lerp(k[0], k[1], tk);   /* push off with the back leg, tuck both knees at the top, reach for the landing */
    N = lpP < 0.5 ? [a([-0.9, -1.25]), a([0.5, 1.7]), 0.2] : [lerp(-1.25, -0.75, (lpP - 0.5)*2), lerp(1.7, 0.35, (lpP - 0.5)*2), -0.1];
    F = lpP < 0.5 ? [a([0.75, -0.6]), a([0.25, 1.5]), 0.5] : [lerp(-0.6, -0.2, (lpP - 0.5)*2), lerp(1.5, 0.6, (lpP - 0.5)*2), 0.1]; }
  const sq = d.land > 0 ? Math.sin(d.land/0.22*Math.PI) : 0; if (sq) { N = [N[0] - 0.35*sq, N[1] + 0.8*sq, N[2]]; F = [F[0] - 0.3*sq, F[1] + 0.75*sq, F[2]]; }   /* knees soak up the landing */
  const drop = leap ? PP.thigh.L + PP.shin.L + PP.shoeDrop - 6 : Math.max(ppFoot(N[0], N[1]), ppFoot(F[0], F[1])) + PP.shoeDrop;
  const air = run ? Math.abs(Math.sin(ph))*6 : 0, bob = run || hurry ? Math.abs(Math.cos(ph))*2 : Math.abs(Math.cos(ph))*1.5;
  const tk = wind ? 'sneak' : run ? 'run' : grab ? 'grab' : 'sneak', ti = img[tk === 'run' ? 'pp_trun' : tk === 'grab' ? 'pp_tgrab' : 'pp_tsneak'];
  const W = PP.waist[tk], H = PP.head[tk];
  ctx.save(); ctx.translate(x, g - air - bob + (d.dy || 0)); ctx.rotate(leap ? lerp(-0.22, 0.2, lpP) : wind ? 0.2 + Math.sin(d.ph)*0.05 : 0); ctx.translate(0, wind ? Math.sin(d.ph)*3 : 0); ctx.scale(d.state === 'leave' ? -PP.K : PP.K, PP.K);
  ctx.translate(0, -drop - 8);              /* origin = waist */
  ctx.save(); ctx.translate(-2, 6); ppLeg(false, ...F); ctx.restore();
  ctx.save(); ctx.translate(4, 8); ppLeg(true, ...N); ctx.restore();
  const sk = img[run || hurry ? 'pp_flap' : 'pp_skirt'];
  if (sk) { ctx.save(); ctx.rotate(run ? 0.15 : hurry ? 0.08 : 0.03*Math.sin(ph*2)); if (run || hurry) ctx.drawImage(sk, -73, -4); else ctx.drawImage(sk, -38, -4); ctx.restore(); }
  if (ti) { const ox = -W[0], oy = -W[1]; ctx.drawImage(ti, ox, oy); const hd = img.pp_head; if (hd) ctx.drawImage(hd, ox + H[0], oy + H[1]);
    if (run && img.pp_hand) ctx.drawImage(img.pp_hand, ox + PP.hand[0], oy + PP.hand[1]); }
  ctx.restore();
}
// ================= TUTORIAL =================
const TUT = {step: 0, demons: false, x0: 0, kills: 0, ev: {}, flow: false, sk: false}; window.__TUT = TUT; window.__flow = () => FLOW.n;
let TUT_STEPS = [   /* info: true = the game waits for a tap. Otherwise the card stays up until you do the thing. hl = the part of the top bar that pulses */
  /* Nov 23: rebuilt for the joystick, ducking, the slam, bouncing, flow, skating, board tricks and the newer enemies */
  {info: true, h: 'The job', t: 'Deliver the kicks.<br>Make the sale.'},
  {h: 'Move', t: 'Push the stick <i>▶</i> to walk<br>Push it all the way to run', done: () => S.x > TUT.x0 + 350},
  {h: 'Jump', t: 'Tap <i>⤒</i> to jump<br>Puddles bite. Jump over two of them', go: () => { TUT.pud = null; TUT.hitP = false; TUT.dodgeN = 0; TUT.dodged = false; }, done: () => TUT.dodged},
  {h: 'Duck', t: 'Pull the stick <i>▼</i> down to duck<br>Duck under snaps<br>and anything thrown at you', go: () => { TUT.duckT = 0; }, done: () => TUT.duckT > 0.6},
  {h: 'Rush down', t: 'Jump, then pull the stick <i>▼</i> down<br>to rush back to the ground.<br>Do it twice', go: () => { TUT.ffs = 0; TUT.ffAir = false; }, done: () => TUT.ffs >= 2},   /* Nov 25: the fast-fall gets its own card right after ducking */
  {info: true, hl: 'hlS', demo: true, h: 'Quality control', t: 'The white bar is your sneaker quality.<br>Every hit scuffs them.<br>Clean kicks sell for more.'},
  {hl: 'hlS', h: 'Clean up', t: 'Grab the baking soda<br>to clean your kicks', go: () => { S.cond = 70; SHOE.disp = Math.min(SHOE.disp, 70); items.push({type: 'brush', x: S.x + viewWNow*0.55, h: -110, bob: 0}); }, done: () => S.cond > 70, end: () => { S.cond = 100; }},   /* the bar settles at 70%, and the baking soda brings it all the way back */
  {h: 'Fight your demons', t: 'Tap the screen to strike enemies', go: () => { TUT.demons = true; TUT.kills = 0; spawnT = 0.6; }, done: () => TUT.kills >= 2},
  {info: true, h: 'Jump attack', t: 'Jump when a demon is close,<br>then tap anywhere on the screen.<br>You don\'t have to tap on the demon'},
  {h: 'Jump attack', t: 'Jump near a demon,<br>then tap anywhere on the screen', go: () => { TUT.combos = 0; TUT.demons = true; spawnT = 0.6; window.__forceType = 'air'; }, done: () => TUT.combos >= 1 && !S.combo, end: () => { window.__forceType = null; tutClear(); }},
  {h: 'Slam', t: 'Jump over a crawler,<br>then tap the screen<br>to slam down onto it', go: () => { TUT.slams = 0; TUT.slamD = null; TUT.demons = true; spawnT = 0.6; window.__forceType = 'ground'; }, done: () => TUT.slams >= 1 && !S.combo, end: () => { window.__forceType = null; tutClear(); }},   /* Nov 25: taught with a jump + tap onto a grounder, not the stick */
  {h: 'Bounce', t: 'Run into the mattress.<br>It throws you up high.<br>Land on the bubble wrap next', go: () => { TUT.flow = true; flowReset(); TUT.ev.bounce = 0; tutBounce(); }, done: () => (TUT.ev.bounce || 0) >= 2 && S.gnd},
  {info: true, h: 'Flow', t: 'Bounces, hops, rails, tricks and kills<br>link into a <i>flow</i> chain.<br>Keep it going to speed up.<br>Getting hit breaks it.', go: () => { TUT.flow = false; flowReset(); }},
  {info: true, hl: 'hlE', h: 'Keep your focus', t: 'The eye widens with your focus.<br>Hits close it.<br>Treats, kills and long<br>flow chains open it', go: tutClear},
  {hl: 'hlE', h: 'Lock in', t: 'Eat until the eye<br>is wide open', go: () => { S.focus = 70; TUT.feed = true; }, done: () => S.boost > 0, end: () => { TUT.feed = false; }},
  {hl: 'hlE', h: 'Locked in', t: 'Faster, and nothing can hurt you.<br>Run through them', go: () => { TUT.demons = true; spawnT = 0.4; }, done: () => !(S.boost > 0), end: tutClear},   /* you get to enjoy the whole Locked In run before the next card */
  {sk: true, h: 'Skate', t: 'Run over the board to grab it.<br>Tap <i>⤒</i> to ollie', go: () => { TUT.ollies = 0; tutSkate(); }, done: () => S.skate && TUT.ollies >= 1},
  {sk: true, h: 'Rush down', t: 'Ollie, then pull <i>▼</i> down<br>to rush back to the ground.<br>Do it twice', go: () => { TUT.ffs = 0; TUT.ffAir = false; }, done: () => TUT.ffs >= 2 && S.skate},
  {sk: true, h: 'Tricks', t: 'In the air, swipe the screen<br><i>← → ↑ ↓</i> to do tricks.<br>Hold <i>▼</i> then jump for a big ollie', go: () => { TUT.ev.trick = 0; }, done: () => (TUT.ev.trick || 0) >= 1},
  {sk: true, h: 'Trick attack', t: 'Tricks hit too.<br>Ollie at the trash golem<br>and swipe a trick into him.<br>Keep going till he\'s trash', go: () => { TUT.gol = null; TUT.golPend = true; }, done: () => TUT.gol && ['dead', 'ash'].includes(TUT.gol.state)},   /* Nov 25: the board attack, played out on a trash golem */
  {sk: true, h: 'The ramp', t: 'Hit the ramp at the end<br>and follow the arrows<br>to fly over the crater', go: () => { TUT.ev.ramp = TUT.ev.cleared = 0; tutRamp(); }, done: () => (TUT.ev.ramp || 0) + (TUT.ev.cleared || 0) >= 1 || (TUT.g && S.x > TUT.g.x1 + 40 && S.gnd), end: () => { SKT = false; TUT.sk = false; }},
  {info: true, h: 'Cash', t: 'Make sales to earn cash.<br>Lose a sale, lose cash.'},
  {free: true, h: '', t: '', go: () => { tutClear(); TUT.freeT = 0; TUT.demons = false; TUT.freeQ = ['fire', 'floatie', 'slush', 'gate']; TUT.freeNext = 6.8; tutSkyCash(); TUT.freeEnd = null; }, done: () => TUT.freeEnd != null && TUT.freeT > TUT.freeEnd, end: tutClear},   /* Nov 25: one of each to practice on before the last card */   /* no card: a few seconds to just run around and try everything */
  {info: true, h: 'Ready', t: 'You’re still here? 🤨<br>Go get your money up<br><span class="late">And don’t get <em class="red">scammed</em>!</span>', last: true},
];
/* Nov 29 (test version): the AUTO tutorial. Same level and the same lessons where they still apply, retold for Auto: Naje runs by himself,
   so there is no walking, ducking or rush-down lesson; strikes are the HIT button; a crater lesson is added (tap jump at the edge, he keeps his speed). */
const TUT_MAN = TUT_STEPS;
function tutCrater(){ const sg = SKATE_GO; SKATE_GO = false; nextGapX = S.x + 1700; try { genGap(); } finally { SKATE_GO = sg; nextGapX = 1e12; }
  TUT.cg = gaps[gaps.length - 1]; if (TUT.cg) END_X = Math.max(END_X, TUT.cg.x1 + 3000); }
const TUT_AUTO = [
  {info: true, h: 'The job', t: 'Deliver the kicks.<br>Make the sale.'},
  {info: true, h: 'Auto run', t: 'Naje runs on his own.<br>You never steer.<br>You time the moves.'},
  Object.assign({}, TUT_MAN[2], {t: 'Tap <i>⤒</i> to jump<br>Puddles bite. Jump over two of them'}),
  Object.assign({}, TUT_MAN[3], {t: 'Swipe down on the right side<br>and hold to duck.<br>Duck under snaps<br>and anything thrown at you'}),   /* Nov 29: Auto's duck and rush down, with the swipe */
  Object.assign({}, TUT_MAN[4], {t: 'Jump, then swipe down<br>on the right side<br>to rush back to the ground.<br>Do it twice'}),
  TUT_MAN[5], TUT_MAN[6],
  Object.assign({}, TUT_MAN[7], {t: 'Tap <b>HIT</b> to strike enemies'}),
  {info: true, h: 'Jump attack', t: 'Jump when a demon is close,<br>then tap <b>HIT</b>.<br>You don\'t have to aim'},
  Object.assign({}, TUT_MAN[9], {t: 'Jump near a demon,<br>then tap <b>HIT</b>'}),
  Object.assign({}, TUT_MAN[10], {t: 'Jump over a crawler,<br>then tap <b>HIT</b><br>to slam down onto it'}),
  Object.assign({}, TUT_MAN[11], {t: 'He runs into the mattress by himself.<br>It throws him up high.<br>Land on the bubble wrap next'}),
  TUT_MAN[12], TUT_MAN[13], TUT_MAN[14], TUT_MAN[15],
  {h: 'Craters', t: 'He never slows down for a crater.<br>Tap <i>⤒</i> right at the edge<br>to leap to the next platform', go: () => { tutClear(); TUT.cg = null; tutCrater(); }, done: () => !!TUT.cg && S.x > TUT.cg.x1 + 60 && S.gnd},
  {h: 'Vaulting', t: 'Vault over things in the street.<br>Above each one, a crosswalk man<br>walks, then jumps.<br>Tap <i>⤒</i> the moment he jumps.<br>Vault three of them', go: () => { tutClear(); TUT.v0 = VLT.okN; TUT.vL = []; tutVault(3); },   /* Nov 29: three good vaults to pass; another object keeps coming until he has them */
    done: () => { const n = VLT.okN - (TUT.v0 || 0); if (n < 3 && !S.vault && !VLT.list.some(o => !o.done && o.x > S.x - 100)) tutVault(1); return n >= 3 && !S.vault && S.gnd; }},
  Object.assign({}, TUT_MAN[16], {t: 'He grabs the board as he runs over it.<br>Tap <i>⤒</i> to ollie'}),
  Object.assign({}, TUT_MAN[18], {t: 'In the air, swipe the screen<br><i>← → ↑ ↓</i> to do tricks'}),
  TUT_MAN[19], TUT_MAN[20], TUT_MAN[21], TUT_MAN[22], TUT_MAN[23]];
/* Dec 1 (editor version): the Auto tutorial, tightened. Same lessons in the same order, 19 cards instead of 24, every card shorter.
   Folded together: the shoe bar and the baking soda (one card), focus and Lock in (one card), the jump-attack notice and its practice (one card).
   Rush down lost its own card (the Duck card mentions it). The vault card now describes the arrow over Naje (the crosswalk man is gone in this version).
   Card titles that the lessons listen for are unchanged (Jump, Duck, Quality control, Fight your demons, Jump attack, Slam, Bounce, Flow, Keep your focus, Locked in, Trick attack, Cash). */
const TUT_AUTO2 = [
  {info: true, h: 'The job', t: 'Deliver the kicks.<br>Make the sale.'},
  {info: true, h: 'Auto run', t: 'Naje runs on his own.<br>You time the moves.'},
  Object.assign({}, TUT_MAN[2], {t: 'Tap <i>⤒</i> to jump.<br>Hop two puddles'}),
  Object.assign({}, TUT_MAN[3], {t: 'Swipe down on the right side<br>and hold to duck.<br>In the air, it drops you fast'}),
  Object.assign({}, TUT_MAN[6], {h: 'Quality control', t: 'The white bar is your kicks.<br>Hits scuff them. Clean kicks sell for more.<br>Grab the baking soda'}),
  Object.assign({}, TUT_MAN[7], {t: 'Tap <b>HIT</b> to strike.<br>Take out two demons'}),
  Object.assign({}, TUT_MAN[9], {t: 'Flyers hang high.<br>Jump, then tap <b>HIT</b>'}),
  Object.assign({}, TUT_MAN[10], {t: 'Crawlers stay low.<br>Jump over one, then tap <b>HIT</b><br>to slam down on it'}),
  Object.assign({}, TUT_MAN[11], {t: 'The mattress throws him high.<br>Land on the bubble wrap next'}),
  Object.assign({}, TUT_MAN[12], {t: 'Bounces, vaults, tricks and kills<br>link into a <i>flow</i> chain.<br>Getting hit breaks it'}),
  Object.assign({}, TUT_MAN[14], {h: 'Keep your focus', t: 'The eye is your focus.<br>Treats, kills and flow open it. Hits close it.<br>Eat until it is wide open', go: () => { tutClear(); S.focus = 70; TUT.feed = true; }}),
  TUT_MAN[15],
  Object.assign({}, TUT_AUTO[16], {t: 'He never slows for a crater.<br>Tap <i>⤒</i> at the edge<br>to leap to the next platform'}),
  Object.assign({}, TUT_AUTO[17], {t: 'Vault over things in the street.<br>Tap <i>⤒</i> when the arrow<br>over Naje turns green.<br>Vault three'}),
  Object.assign({}, TUT_MAN[16], {t: 'He grabs the board himself.<br>Tap <i>⤒</i> to ollie'}),
  Object.assign({}, TUT_MAN[18], {t: 'In the air, swipe<br><i>← → ↑ ↓</i> for tricks'}),
  TUT_MAN[19], TUT_MAN[20], TUT_MAN[21], TUT_MAN[22], TUT_MAN[23]];
function tutVault(n){ const keys = ['crate', 'cooler', 'cone', 'boxes', 'bins', 'barricade', 'hydrant'].filter(k => { try { const f = VLT.foot(k); return f && f.h <= 170; } catch (_) { return false; } }); if (!keys.length) return;
  let x = Math.max(S.x + 1150, ...(TUT.vL || []).map(v => v[1] + 1250));
  for (let i = 0; i < n; i++) { for (let tr = 0; tr < 8 && gaps.some(g => x > g.x0 - 900 && x < g.x1 + 500); tr++) x += 600;   /* never at a crater */
    const k = keys[((TUT.vL || []).length + i) % keys.length]; (TUT.vL = TUT.vL || []).push([k, x]); x += 1250; }
  BNC = BNC.filter(b => b.x < S.x - 200 || b.x > x + 400); LAMPS = LAMPS.filter(l => l.x < S.x - 200 || l.x > x + 400); END_X = Math.max(END_X, x + 2000);   /* open street: nothing to bounce on or grab in the way */
  try { VLT.mix(TUT.vL.filter(v => v[1] > S.x + 500)); } catch (_) {} }
function tutClear(){ TUT.demons = false; for (const d of demons) if (d.state !== 'dead') { d.state = 'dead'; d.miss = true; } }
function tutBounce(){ const x = S.x + 650, M = BN.mat, xw = x - M.hw - 10 + flowArc(M.v, 0, FLOW_VX(), -BN.bw.top).dx; BNC.push({k: 'mat', x, sq: 0}, {k: 'bw', x: xw, sq: 0}); TUT.bx = xw;
  { const C = BN.bw, vx = FLOW_VX(), xt = x - M.hw - 10, a = flowArc(M.v, 0, vx, -C.top), v2 = Math.min(2000, Math.max(C.v, a.vy*C.gain + C.add)); trailAdd(xt, flowPath(M.v, 0, vx, -C.top).slice(1, -1)); trailAdd(xw, flowPath(v2, C.top, vx, 0).slice(1, -1)); } }   /* Nov 25: spark trails trace both bounces */   /* a mattress, then bubble wrap: the shortest bounce chain */
function tutRamp(){   /* Nov 26: The ramp lesson: the faraway crater is swapped for one just ahead, with a long stretch of open, empty street first so there's time to get ready.
     The rails stop well before it (never on top of the ramp), and the new crater takes over his board so the ramp launches him */
  const old = TUT.g, cut = S.x + 1100, rails = old && old.skate ? (old.skate.rails || []).filter(([a]) => a < cut).map(([a, b]) => [a, Math.min(b, cut)]).filter(([a, b]) => b - a > 150 || (S.plat && S.plat.rail && S.x >= a && S.x <= b)) : [];
  for (let i = gaps.length - 1; i >= 0; i--) if (gaps[i].skate && gaps[i].x0 > S.x + 1500) gaps.splice(i, 1);   /* every faraway tutorial crater goes */
  SKT = true; TUT.sk = true; const sg = SKATE_GO, pk = PLAN_SK; SKATE_GO = true; PLAN_SK = 1400; nextGapX = S.x + 3400;
  try { genGap(); } finally { SKATE_GO = sg; PLAN_SK = pk; nextGapX = 1e12; }
  const g = TUT.g = gaps[gaps.length - 1]; if (!g || !g.skate) return; END_X = Math.max(END_X, g.x1 + 3000);
  g.skate.board = old && old.skate ? old.skate.board : g.skate.board; g.skate.got = true; g.skate.rails = rails.length ? rails : [[S.x - 4000, S.x - 3800]]; g.skate.r0 = g.skate.rails[0][0]; g.skate.r1 = g.skate.rails[0][1];
  if (S.skate) S.skate.g = g; LAMPS = LAMPS.filter(l => l.x < S.x - 200 || l.x > g.x1 + 200); BNC = BNC.filter(b => b.x < S.x - 200 || b.x > g.x1 + 200);   /* nothing to grab or bounce on in the run-up: just open street */
  RAILS = RAILS.filter(R => { const a = R.x - R.hw; if (a >= cut && R !== S.plat) return false; const b = R === S.plat ? R.x + R.hw : Math.min(R.x + R.hw, cut); R.x = (a + b)/2; R.hw = (b - a)/2; return R.hw > 75 || R === S.plat; }); }
function tutGolem(){ spawnGolem(); const G = TUT.gol = demons[demons.length - 1]; G.hp = 3;   /* a worn-down golem: one board jab, then trick stomps finish him */
  const g = gaps.filter(q => q.skate && q.skate.ramp > S.x).sort((a, b) => a.skate.ramp - b.skate.ramp)[0];   /* Nov 26: always on solid street, between Naje and the next ramp (he used to land in the crater and the lesson ended at once) */
  if (g) G.x = Math.max(S.x + 260, Math.min(G.x, g.skate.ramp - 140)); }   /* a worn-down golem: one board jab, then trick stomps finish him */
function tutSkate(){   /* Nov 26: a long open skate street right ahead: the board, then rail after rail. Its crater is far, far away (it's swapped for a near one in The ramp lesson), so skating, rush down, tricks and the trick attack all happen on open street. Falls just hand him a fresh board (skate practice rules) */
  if (TUT.g && gaps.includes(TUT.g) && TUT.g.x0 > S.x + 2000 && TUT.g.skate && TUT.g.skate.board > S.x - 3000) { SKT = true; TUT.sk = true; return; }   /* (already laid out ahead: never a second copy on top of it) */
  SKT = true; TUT.sk = true; const sg = SKATE_GO, pk = PLAN_SK, ng = nextGapX; SKATE_GO = true; PLAN_SK = 30000; nextGapX = S.x + 600 + 30000;
  try { genGap(); } finally { SKATE_GO = sg; PLAN_SK = pk; nextGapX = 1e12; }
  TUT.g = gaps[gaps.length - 1]; if (TUT.g) END_X = Math.max(END_X, TUT.g.x1 + 3000); }
function glassShatter(el, impactEl, done){   /* the whole glass card cracks from the impact point, then bursts into 3D shards that tumble and fall off the bottom of the screen */
  const R0 = el.getBoundingClientRect(), W = R0.width, H = R0.height, dpr = Math.min(2, window.devicePixelRatio || 1), rad0 = 14;
  const ib = impactEl.getBoundingClientRect(), ix = ib.left + ib.width/2 - R0.left, iy = ib.top + ib.height/2 - R0.top;
  // ---- 1. a picture of the card as it looks right now: frosted world behind it, the pearl tint, the red letters ----
  const tex = document.createElement('canvas'); tex.width = Math.round(W*dpr); tex.height = Math.round(H*dpr); const g = tex.getContext('2d'); g.scale(dpr, dpr);
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  g.save(); rr(g, 0, 0, W, H, rad0); g.clip();
  { const C = cv.getBoundingClientRect(), fx = cv.width/C.width, fy = cv.height/C.height, sm = document.createElement('canvas'); sm.width = Math.max(4, Math.round(W/9)); sm.height = Math.max(4, Math.round(H/9));
    const s2 = sm.getContext('2d'); s2.drawImage(cv, (R0.left - C.left - 12)*fx, (R0.top - C.top - 12)*fy, (W + 24)*fx, (H + 24)*fy, 0, 0, sm.width, sm.height);   /* shrink then stretch back = the frosted blur */
    g.imageSmoothingQuality = 'high'; g.drawImage(sm, -W*0.04, -H*0.04, W*1.08, H*1.08); }
  { const gr = g.createLinearGradient(0, 0, W*0.35, H); gr.addColorStop(0, 'rgba(255,255,255,.62)'); gr.addColorStop(0.45, 'rgba(244,249,253,.46)'); gr.addColorStop(1, 'rgba(232,242,250,.42)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  { const n = document.createElement('canvas'); n.width = 96; n.height = 96; const ng = n.getContext('2d'), id = ng.createImageData(96, 96);   /* faint grain + hairline scratches: real glass is never perfectly clean */
    for (let i = 0; i < id.data.length; i += 4) { const v = 200 + Math.random()*55; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.random() < 0.5 ? 10 : 0; } ng.putImageData(id, 0, 0);
    g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.5; for (let i = 0; i < 7; i++) { const x = Math.random()*W, y = Math.random()*H, a = Math.random()*3, l = 20 + Math.random()*60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a)*l, y + Math.sin(a)*l); g.stroke(); } }
  el.querySelectorAll('.cx .rw .l').forEach(n => { if (getComputedStyle(n).visibility === 'hidden' || +getComputedStyle(n).opacity < 0.3) return; const t = n.childNodes[0] && n.childNodes[0].nodeValue; if (!t || !t.trim()) return;
    const b = n.getBoundingClientRect(), c = n.querySelector('.c'), on = c && +getComputedStyle(c).opacity > 0.5, cs = getComputedStyle(on ? c : n);
    g.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cs.color; g.shadowColor = on ? 'rgba(229,72,77,.45)' : 'transparent'; g.shadowBlur = 10;
    g.fillText(t, b.left + b.width/2 - R0.left, b.top + b.height/2 - R0.top + 1); g.shadowBlur = 0; });
  g.restore();
  g.save(); rr(g, 0.5, 0.5, W - 1, H - 1, rad0); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1; g.stroke(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(rad0, 1, W - rad0*2, 1);
  // ---- 2. the crack web: jagged spokes from the impact, linked by rings ----
  const N = 13, RING = [0, 0.1, 0.24, 0.42, 0.66, 1.0], maxR = Math.hypot(Math.max(ix, W - ix), Math.max(iy, H - iy)) + 30, a0 = Math.random()*6.28;
  const ang = Array.from({length: N}, (_, i) => a0 + (i + (Math.random() - 0.5)*0.55)*Math.PI*2/N);
  const P = ang.map(a => RING.map((r, k) => { if (!k) return [ix, iy]; const j = (Math.random() - 0.5)*0.22, rr2 = r*maxR*(0.85 + Math.random()*0.3); return [ix + Math.cos(a + j*(1 - r))*rr2, iy + Math.sin(a + j*(1 - r))*rr2]; }));
  const EDG = [[p => p[1] >= 0, (A, B) => (0 - A[1])/(B[1] - A[1])], [p => p[0] <= W, (A, B) => (W - A[0])/(B[0] - A[0])], [p => p[1] <= H, (A, B) => (H - A[1])/(B[1] - A[1])], [p => p[0] >= 0, (A, B) => (0 - A[0])/(B[0] - A[0])]];
  const clip = poly => { let out = poly; for (const [inn, cut] of EDG) { const src = out; out = [];   /* keep each piece inside the card */
      for (let i = 0; i < src.length; i++) { const A = src[i], B = src[(i + 1) % src.length], ia = inn(A), ib2 = inn(B); if (ia) out.push(A); if (ia !== ib2) { const t = cut(A, B); out.push([A[0] + (B[0] - A[0])*t, A[1] + (B[1] - A[1])*t]); } }
      if (!out.length) break; } return out; };
  const shards = [];
  for (let i = 0; i < N; i++) { const L = P[i], Rr = P[(i + 1) % N];
    for (let k = 0; k < RING.length - 1; k++) { let polys = [k === 0 ? [L[0], L[1], Rr[1]] : [L[k], L[k + 1], Rr[k + 1], Rr[k]]];
      if (k >= 2 && Math.random() < 0.6) { const q = polys[0], m = Math.random() < 0.5; polys = m ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]; }   /* the big outer pieces split again */
      for (const pg of polys) { const c = clip(pg); if (c.length < 3) continue; let area = 0, cx2 = 0, cy2 = 0; for (let j = 0; j < c.length; j++) { const A = c[j], B = c[(j + 1) % c.length], cr = A[0]*B[1] - B[0]*A[1]; area += cr; cx2 += (A[0] + B[0])*cr; cy2 += (A[1] + B[1])*cr; }
        if (Math.abs(area) < 8) continue; cx2 /= 3*area; cy2 /= 3*area;
        const dx = cx2 - ix, dy = cy2 - iy, d = Math.hypot(dx, dy) || 1, near = 1 - Math.min(1, d/maxR), ax = Math.random() - 0.5, ay = Math.random() - 0.5, az = (Math.random() - 0.5)*0.6, al = Math.hypot(ax, ay, az) || 1;
        shards.push({v: c.map(p => [p[0] - cx2, p[1] - cy2]), c: [cx2, cy2], x: R0.left + cx2, y: R0.top + cy2, z: 0, vx: dx/d*(60 + 380*near)*(0.6 + Math.random()*0.7), vy: dy/d*(60 + 300*near)*(0.5 + Math.random()*0.6) - 120 - Math.random()*140, vz: (Math.random() - 0.62)*520*(0.4 + near),
          axis: [ax/al, ay/al, az/al], w: (2.5 + Math.random()*7)*(0.6 + near), ang: 0, delay: d/maxR*0.07 + Math.random()*0.025, rot: [1, 0, 0, 0, 1, 0, 0, 0, 1]}); } } }
  // tiny glass grit
  const grit = Array.from({length: 46}, () => { const a = Math.random()*6.28, s = 80 + Math.random()*420; return {x: R0.left + ix, y: R0.top + iy, vx: Math.cos(a)*s, vy: Math.sin(a)*s*0.7 - 160, r: 0.6 + Math.random()*1.6, tw: Math.random()*6, d: Math.random()*0.05}; });
  // ---- 3. the overlay that draws all of it ----
  const ov = document.createElement('canvas'); ov.id = 'shatter'; ov.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:12;pointer-events:none'; document.body.appendChild(ov);
  ov.width = Math.round(innerWidth*dpr); ov.height = Math.round(innerHeight*dpr); const o = ov.getContext('2d');
  const VX = innerWidth/2, VY = innerHeight*0.42, F = 900, LT = (() => { const l = [-0.45, -0.75, -0.5], m = Math.hypot(...l); return l.map(v => v/m); })(), HV = (() => { const h = [LT[0], LT[1], LT[2] - 1], m = Math.hypot(...h); return h.map(v => v/m); })();
  const rotM = (ax, a) => { const [x, y, z] = ax, c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [t*x*x + c, t*x*y - s*z, t*x*z + s*y, t*x*y + s*z, t*y*y + c, t*y*z - s*x, t*x*z - s*y, t*y*z + s*x, t*z*z + c]; };
  const mul = (A, B) => [0, 1, 2].flatMap(i => [0, 1, 2].map(j => A[i*3]*B[j] + A[i*3 + 1]*B[3 + j] + A[i*3 + 2]*B[6 + j]));
  const CRACK = 0.3;   // seconds the web takes to run across the glass before it lets go
  let t0 = null, hidden = false;
  const crackPath = (prog) => {   // spokes grow outward, rings appear as the spokes reach them
    o.setTransform(dpr, 0, 0, dpr, R0.left, 0); o.translate(0, R0.top); o.save(); rr(o, 0, 0, W, H, rad0); o.clip();
    const glow = o.createRadialGradient(ix, iy, 0, ix, iy, 46*prog + 4); glow.addColorStop(0, `rgba(255,255,255,${0.85*prog})`); glow.addColorStop(1, 'rgba(255,255,255,0)'); o.fillStyle = glow; o.fillRect(0, 0, W, H);   /* crushed white glass at the hit */
    const reach = prog*1.05;
    for (const pass of [0, 1]) { o.lineWidth = pass ? 0.8 : 1.6; o.strokeStyle = pass ? 'rgba(255,255,255,.95)' : 'rgba(30,48,62,.55)'; const off = pass ? -0.6 : 0.5;
      for (let i = 0; i < N; i++) { o.beginPath(); o.moveTo(ix + off, iy + off); for (let k = 1; k < RING.length; k++) { if (RING[k] > reach) { const k0 = k - 1, f = (reach - RING[k0])/(RING[k] - RING[k0]); o.lineTo(P[i][k0][0] + (P[i][k][0] - P[i][k0][0])*f + off, P[i][k0][1] + (P[i][k][1] - P[i][k0][1])*f + off); break; } o.lineTo(P[i][k][0] + off, P[i][k][1] + off); } o.stroke(); }
      for (let k = 1; k < RING.length - 1; k++) { if (RING[k] > reach - 0.04) break; o.beginPath(); for (let i = 0; i <= N; i++) { const p = P[i % N][k]; if (!i) o.moveTo(p[0] + off, p[1] + off); else o.lineTo(p[0] + off, p[1] + off); } o.stroke(); } }
    o.restore(); };
  const frame = now => {
    if (t0 == null) t0 = now; const t = (now - t0)/1000; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, ov.width, ov.height);
    if (t < CRACK) { const p = Math.min(1, t/(CRACK*0.75)); crackPath(1 - Math.pow(1 - p, 3)); const sh = 2.2*p; el.style.transform = `translate3d(${(Math.sin(t*90)*sh).toFixed(2)}px,${(Math.cos(t*70)*sh*0.6).toFixed(2)}px,0)`; requestAnimationFrame(frame); return; }
    if (!hidden) { hidden = true; el.style.transform = ''; el.style.visibility = 'hidden'; }
    const ts = t - CRACK; let alive = false;
    // flash at the moment it bursts
    if (ts < 0.12) { o.setTransform(dpr, 0, 0, dpr, 0, 0); const k = 1 - ts/0.12, gf = o.createRadialGradient(R0.left + ix, R0.top + iy, 0, R0.left + ix, R0.top + iy, 160); gf.addColorStop(0, `rgba(255,255,255,${0.7*k})`); gf.addColorStop(1, 'rgba(255,255,255,0)'); o.fillStyle = gf; o.fillRect(0, 0, innerWidth, innerHeight); }
    const list = shards.map(s => { const tt = Math.max(0, ts - s.delay); return [s, tt]; });
    for (const [s, tt] of list) { s.Z = s.z + s.vz*tt; }
    list.sort((a, b) => b[0].Z - a[0].Z);   /* far pieces first, near ones on top */
    for (const [s, tt] of list) {
      const x = s.x + s.vx*tt, y = s.y + s.vy*tt + 0.5*1750*tt*tt, z = s.z + s.vz*tt, M = tt > 0 ? rotM(s.axis, s.w*tt) : [1, 0, 0, 0, 1, 0, 0, 0, 1];
      const sc = F/(F + z); if (sc <= 0) continue; const X = VX + (x - VX)*sc, Y = VY + (y - VY)*sc; if (Y - 80*sc < innerHeight + 40) alive = true; else continue;
      const a = M[0]*sc, b = M[3]*sc, c = M[1]*sc, d = M[4]*sc, nz = M[8], nx = M[2], ny = M[5], facing = Math.abs(nz);
      o.setTransform(dpr*a, dpr*b, dpr*c, dpr*d, dpr*X, dpr*Y);
      o.beginPath(); s.v.forEach((p, i) => i ? o.lineTo(p[0], p[1]) : o.moveTo(p[0], p[1])); o.closePath();
      o.save(); o.clip(); o.globalAlpha = 0.25 + 0.75*facing; o.drawImage(tex, -s.c[0], -s.c[1], W, H); o.globalAlpha = 1;
      const spec = Math.pow(Math.max(0, Math.abs(nx*HV[0] + ny*HV[1] + nz*HV[2])), 26);                                           /* glint when a face swings into the light */
      if (spec > 0.02) { o.fillStyle = `rgba(255,255,255,${Math.min(0.95, spec*1.1)})`; o.fill(); }
      o.fillStyle = `rgba(20,45,60,${(1 - facing)*0.35})`; o.fill();                                                                /* edge-on pieces go dim and glassy-green */
      o.restore();
      const det = Math.max(0.04, Math.abs(a*d - b*c)), lw = 1/Math.sqrt(det);
      o.lineJoin = 'round'; o.strokeStyle = `rgba(205,245,235,${0.35 + 0.6*(1 - facing)})`; o.lineWidth = lw*(1.2 + 3.2*(1 - facing)); o.stroke();       /* the cut edge: thicker and brighter as it turns side-on, like real glass thickness */
      o.strokeStyle = `rgba(255,255,255,${0.5 + 0.5*spec})`; o.lineWidth = lw*0.6; o.stroke(); }
    o.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const q of grit) { const tt = Math.max(0, ts - q.d); if (!tt) continue; const x = q.x + q.vx*tt, y = q.y + q.vy*tt + 0.5*1900*tt*tt; if (y > innerHeight + 10) continue; alive = true;
      const tw = 0.4 + 0.6*Math.abs(Math.sin(tt*18 + q.tw)); o.fillStyle = `rgba(255,255,255,${tw})`; o.beginPath(); o.arc(x, y, q.r, 0, 7); o.fill(); if (tw > 0.9) { o.fillRect(x - q.r*3, y - 0.3, q.r*6, 0.6); o.fillRect(x - 0.3, y - q.r*3, 0.6, q.r*6); } }
    if (alive && ts < 3) requestAnimationFrame(frame); else { ov.remove(); done(); } };
  requestAnimationFrame(frame);
}
function cashAnim(el, done, sky){   /* one word at a time, alone on the card, all driven frame by frame (only movement and fading, so phones keep it smooth).
     SALE: the S becomes a green $ and floats up.  NO SALE: the S becomes a red -$ and sinks.  HIT $0: the 0 stays, BR0KE slides out from behind it, flushes red, trembles, and breaks into rubble */
  el.style.minHeight = el.offsetHeight + 'px'; el.classList.add('show');
  const cx = document.createElement('div'); cx.className = 'cx'; el.appendChild(cx);
  const io = u => u < 0.5 ? 4*u*u*u : 1 - Math.pow(-2*u + 2, 3)/2, out = u => 1 - Math.pow(1 - u, 3), inn = u => u*u, lin = u => u;
  const st = n => n._s || (n._s = {o: 1, x: 0, y: 0, s: 1, r: 0}), put = n => { const q = n._s; n.style.opacity = q.o; n.style.transform = q.sy != null ? `scaleY(${q.sy})` : `translate3d(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px,0) rotate(${q.r.toFixed(2)}deg) scale(${q.s.toFixed(3)})`; };
  const set = (n, v) => { Object.assign(st(n), v); put(n); return n; };
  const tl = [], A = (n, v, t0, d, e = out) => tl.push({n, v, t0, d, e}), call = (t0, fn) => tl.push({t0, fn});   /* A = glide these values of this node to here, starting at t0 for d seconds */
  const row = () => { const r = document.createElement('div'); r.className = 'rw'; cx.appendChild(r); return r; };
  const L1 = (r, ch, col, par) => { const n = document.createElement('span'); n.className = 'l'; n.textContent = ch === ' ' ? ' ' : ch; if (col) { const c = document.createElement('span'); c.className = 'c ' + col; c.textContent = ch; n.appendChild(c); n.c = set(c, {o: 0}); } (par || r).appendChild(n); return n; };
  const mid = (r, parts) => { const rb = r.getBoundingClientRect(), bs = parts.map(n => n.getBoundingClientRect()); return rb.left + rb.width/2 - (Math.min(...bs.map(q => q.left)) + Math.max(...bs.map(q => q.right)))/2; };
  const money = (T, word, si, col, minus, dir) => {   /* dir: -1 = the finished sign floats up and away (money in), +1 = it sinks (money out) */
    const r = row(), ls = [...word].map((ch, i) => L1(r, ch, i === si ? col : null)), S1 = ls[si];
    const bar = document.createElement('span'); bar.className = 'bar ' + col; S1.appendChild(bar); set(bar, {sy: 0});
    let mn = null; if (minus) { mn = document.createElement('span'); mn.className = 'mn ' + col; mn.textContent = '−'; S1.appendChild(mn); set(mn, {o: 0, x: 8}); }
    const dx = mid(r, mn ? [S1, mn] : [S1]);
    ls.forEach((n, i) => { set(n, {o: 0, y: 12}); A(n, {o: 1, y: 0}, T + i*0.035, 0.32); });                                /* the word rises in, letter by letter */
    ls.forEach((n, i) => { if (i !== si) A(n, {o: 0, y: 7}, T + 0.62 + Math.abs(i - si)*0.03, 0.34, io); });                /* the others fade where they stand... */
    A(S1.c, {o: 1}, T + 0.62, 0.36, io); A(bar, {sy: 1}, T + 0.66, 0.34, io); if (mn) A(mn, {o: 1, x: 0}, T + 0.7, 0.32);  /* ...while the S takes its colour and the line draws down through it */
    A(S1, {s: 1.22}, T + 1.0, 0.14, out); A(S1, {s: 1}, T + 1.14, 0.2, io);                                                 /* a little pop when it's done */
    A(S1, {x: dx}, T + 1.22, 0.46, io);                                                                                     /* glide to the middle */
    A(S1, {y: dir*26, o: 0}, T + 1.78, 0.34, inn); call(T + 2.14, () => r.remove()); };
  money(0.22, 'SALE', 0, 'g', false, -1);
  money(2.3, 'NO SALE', 3, 'r', true, 1);
  { const T = 4.4, r = row(), ls = [...'HIT $'].map(ch => L1(r, ch)), Z = L1(r, '0', 'r'), pre = document.createElement('span'), post = document.createElement('span'); pre.className = 'pre'; post.className = 'post'; Z.appendChild(pre); Z.appendChild(post);
    const B = L1(r, 'B', 'r', pre), R = L1(r, 'R', 'r', pre), K = L1(r, 'K', 'r', post), E = L1(r, 'E', 'r', post), word = [B, R, Z, K, E], em = parseFloat(getComputedStyle(r).fontSize);
    const dx = mid(r, [pre, post]); ls.push(Z);
    ls.forEach((n, i) => { set(n, {o: 0, y: 12}); A(n, {o: 1, y: 0}, T + i*0.035, 0.32); });
    ls.forEach((n, i) => { if (n !== Z) A(n, {o: 0, y: 7}, T + 0.62 + (4 - i)*0.03, 0.34, io); });
    [[B, 1.7, 0.08], [R, 0.8, 0], [K, -0.8, 0], [E, -1.7, 0.08]].forEach(([n, off, w]) => { set(n, {o: 0, x: off*em}); A(n, {o: 1, x: 0}, T + 1.02 + w, 0.44, out); });   /* the new letters slide out from behind the 0 */
    word.forEach((n, i) => A(n.c, {o: 1}, T + 1.6 + i*0.05, 0.28, io));                                                     /* a red flush runs across the word */
    A(Z, {x: dx}, T + 2.0, 0.46, io);
    let t0b = T + 2.95;
    call(T + 2.5, () => { r._shake = true; });
    if (sky) call(t0b, () => { r._shake = false; r.style.transform = '';   /* on the sky there's no card to shatter: BR0KE crumbles and falls away */
      word.forEach((n, i) => A(n, {y: 90 + Math.random()*70, x: (Math.random() - 0.5)*40, r: (Math.random() - 0.5)*70, o: 0}, t0b + 0.04*i, 0.85, inn));
      call(t0b + 1.1, () => { stop = true; cx.remove(); done(); }); });
    else call(t0b, () => {   /* break: the whole glass card cracks and shatters (glassShatter), then the show moves on */
      r._shake = false; r.style.transform = ''; stop = true;
      glassShatter(el, Z, () => { cx.remove(); el.classList.remove('show'); done(); }); });
    tl.push({t0: T + 2.5, live: t => {
      if (r._shake) { const k = Math.min(1, (t - (T + 2.5))/0.42), a = 0.4 + 2.4*k*k; r.style.transform = `translate3d(${(Math.sin(t*61)*a).toFixed(2)}px,${(Math.cos(t*47)*a*0.5).toFixed(2)}px,0)`; }   /* the tremble builds... */
      }}); }
  let stop = false, T0 = null;
  const tick = now => { if (stop || !cx.isConnected) return; if (T0 == null) T0 = now; const t = (now - T0)/1000*1.18;   /* one dial for the speed of the whole show */
    for (const k of tl) { if (k.done || t < k.t0) continue;
      if (k.fn) { k.done = true; k.fn(); if (stop) return; continue; }
      if (k.live) { k.live(t); continue; }
      const q = st(k.n); if (!k.from) { k.from = {}; for (const key in k.v) k.from[key] = q[key] ?? 0; }
      const u = Math.min(1, (t - k.t0)/k.d), e = k.e(u); for (const key in k.v) q[key] = k.from[key] + (k.v[key] - k.from[key])*e; put(k.n); if (u >= 1) k.done = true; }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function tutSkyCash(){ const old = document.getElementById('tutSky'); if (old) old.remove();   /* Nov 26: the SALE / NO SALE / BR0KE show plays across the sky while he runs on */
  const el = document.createElement('div'); el.id = 'tutSky'; (document.getElementById('tut').parentNode || document.body).appendChild(el);
  cashAnim(el, () => { el.remove(); }, true); }
let INFO = null;
function infoCard(h, t, who){   /* a one-off explainer in the tutorial's look: the game freezes, white brackets mark who it's about, a tap anywhere skips it */
  const el = document.getElementById('tut'), tap = document.getElementById('tutTap'); INFO = {who, t: 0};
  el.classList.remove('on', 'out', 'done', 'show', 'holo', 'hout', 'pearl', 'glass', 'dk', 'alt'); el.style.minHeight = ''; el.style.visibility = ''; el.classList.add('holo', 'pearl'); void el.offsetWidth;   /* level pop-ups use the tutorial's pearl glass */
  el.innerHTML = `<i class="scan"></i><b>${h}</b><p>${t}</p><span class="ok">Tap to continue</span>`; el.prepend(LENS.cv); el.insertAdjacentHTML('beforeend', '<svg class="zip"><rect class="z2" x="0" y="0" width="100%" height="100%" rx="14" pathLength="100"/><rect class="z1" x="0" y="0" width="100%" height="100%" rx="14" pathLength="100"/></svg>'); el.classList.add('on'); holoDecode(el.querySelector('b'), 0.42); tap.classList.add('on');
  S.started = false; keys.l = keys.r = keys.run = keys.duck = false; const t0 = performance.now();
  tap.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); if (performance.now() - t0 < 450) return; tap.onpointerdown = null; INFO = null; el.classList.add('out'); tap.classList.remove('on'); S.started = true; };
}
function drawInfoHint(cam){ if (!INFO || !INFO.who) return; INFO.t += 1/60; const d = INFO.who, t = INFO.t, a = Math.min(1, t/0.4), br = 0.5 + 0.5*Math.sin(t*3.2), g = 5 + 7*br, c = 16, hw = 46, cx = Math.max(hw + 20, d.x - cam), y0 = GROUND_Y - PP.standH*PP.K - 28, y1 = GROUND_Y + 10;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(255,255,255,${(0.6 + 0.4*(1 - br))*a})`; ctx.lineWidth = 1.8; ctx.shadowColor = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 6;
  for (const [x, y, sx, sy] of [[cx - hw - g, y0 - g, 1, 1], [cx + hw + g, y0 - g, -1, 1], [cx - hw - g, y1 + g, 1, -1], [cx + hw + g, y1 + g, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + sx*c, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy*c); ctx.stroke(); }
  ctx.restore(); }
function tutShow(){
  const el = document.getElementById('tut'), tap = document.getElementById('tutTap'), st = TUT_STEPS[TUT.step];
  if (st.free) { TUT.freeT = 0; TUT.goStep = TUT.step; TUT.goAt = performance.now(); if (st.go) st.go(); el.classList.remove('on', 'hout'); tap.classList.remove('on'); tap.onpointerdown = tap.onpointerup = null; S.started = true; document.getElementById('hud').classList.remove('hlS', 'hlE'); return; }
  if (!tutShow.now && el.classList.contains('on') && el.classList.contains('holo') && !el.classList.contains('out')) {   /* the glass folds shut, then opens again with the next card */
    el.classList.add('hout'); tap.classList.remove('on'); clearTimeout(tutShow.tm); tutShow.tm = setTimeout(() => { tutShow.now = true; tutShow(); tutShow.now = false; }, 300); return; }
  el.classList.remove('on', 'out', 'done', 'hout', 'show', 'dk', 'alt'); if (TUT.step % 2) el.classList.add('alt');   /* every other card comes and goes the other way */ el.style.minHeight = ''; el.style.visibility = ''; el.style.transform = ''; el.classList.add('holo', TUT_LOOK); /* (dark Pearl kept in the CSS as 'dk'; light Pearl on every card) */ void el.offsetWidth;
  el.innerHTML = `<i class="scan"></i><b>${st.h}</b><p>${st.t}</p>` + (st.ex ? `<div class="ex">${st.ex.map(r => `<div class="${r[0]}"><span>${r[1]}</span><b>${r[2]}</b></div>`).join('')}</div>` : '')
    + `<div class="tk">${TUT_STEPS.map((q, i) => q.free ? '' : `<s class="${i < TUT.step ? 'd' : i === TUT.step ? 'c' : ''}"></s>`).join('')}</div>` + (st.info ? `<span class="ok">${st.last ? 'Tap to finish' : 'Tap to continue'}</span>` : '');
  el.prepend(LENS.cv); el.insertAdjacentHTML('beforeend', '<svg class="zip"><rect class="z2" x="0" y="0" width="100%" height="100%" pathLength="100"/><rect class="z1" x="0" y="0" width="100%" height="100%" pathLength="100"/></svg>'); el.classList.add('on'); if (!el.classList.contains('alt')) holoDecode(el.querySelector('b'), 0.42); const hud = document.getElementById('hud'); hud.classList.remove('hlS', 'hlE'); if (st.hl) hud.classList.add(st.hl);
  tap.classList.toggle('on', !!st.info); TUT.barDemo = st.demo ? performance.now() : 0; if (window.__skfx && window.__skfx.loopOn && !TUT.out) window.__skfx.loopOn('tutmus'); if (window.__skfx && (st.h || st.t)) window.__skfx.play(st.info ? 'tfrz' : 'tpop');   /* Nov 25: P9 for lesson cards; F1 + F10 together for the cards that freeze the game */   /* Nov 25: tutorial music from the first card on */
  if (st.info) { S.started = false; keys.l = keys.r = keys.run = keys.duck = false; let t0 = performance.now(), played = !st.anim, busy = false;
    const onCtl = e => { for (const q of document.querySelectorAll('#joy, .ctl, .btn')) { const r = q.getBoundingClientRect(); if (r.width && e.clientX >= r.left - 20 && e.clientX <= r.right + 20 && e.clientY >= r.top - 20 && e.clientY <= r.bottom + 20) return true; } return false; };   /* Nov 25: the joystick and buttons never count as a tap */
    let dn = null; tap.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); dn = (busy || performance.now() - t0 < 700 || onCtl(e)) ? null : {id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now()}; };
    tap.onpointerup = e => { e.stopPropagation(); e.preventDefault(); const d = dn; dn = null; if (!d || d.id !== e.pointerId || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 24 || performance.now() - d.t > 600 || busy) return;   /* a quick tap that lifts where it landed: a hold or a slide doesn't count */
      if (!played) { played = busy = true; const ok = el.querySelector('.ok'); ok.style.visibility = 'hidden';   /* first tap plays the card's little show; the next tap moves on */
        st.anim(el, () => { tap.onpointerdown = tap.onpointerup = null; tutNext(); }); return; }   /* the card's show plays once, then it goes straight on */
      tap.onpointerdown = tap.onpointerup = null; tutNext(); }; }
  if (!TUT_FIGHT.includes(st.h)) tutClear();   /* Nov 25: enemies only in the fighting lessons */
  TUT.goStep = TUT.step; TUT.goAt = performance.now(); TUT.flowDemo = st.h === 'Flow' ? performance.now() : 0;
  if (st.go) st.go();
}
const TUT_FIGHT = ['Jump', 'Fight your demons', 'Jump attack', 'Slam', 'Locked in'];

// ---- the glass card's lens: the game behind the card, redrawn bulged toward the middle like a drop of water ----
const LENS = (() => {
  const cv2 = document.createElement('canvas'); cv2.className = 'lens';
  const stage = document.createElement('canvas'), sg = stage.getContext('2d');
  let gl = null, prog = null, tex = null, uK = null, ok = false;
  try { gl = cv2.getContext('webgl', {premultipliedAlpha: false, alpha: true}); } catch (e) {}
  if (gl) {
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p*0.5 + 0.5; uv.y = 1.0 - uv.y; gl_Position = vec4(p, 0.0, 1.0); }'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision mediump float; varying vec2 uv; uniform sampler2D t; uniform float k;
      vec2 bend(vec2 u, float s){ vec2 q = (u - 0.5)*2.0; float w = (1.0 - q.x*q.x)*(1.0 - q.y*q.y); return 0.5 + (u - 0.5)*(1.0 - s*w); }
      void main(){
        float r = texture2D(t, bend(uv, k*1.07)).r, g = texture2D(t, bend(uv, k)).g, b = texture2D(t, bend(uv, k*0.93)).b;
        vec3 c = vec3(r, g, b);
        c = mix(c, vec3(0.86, 0.95, 1.0), 0.07);                                     /* the faintest blue tint */
        vec2 q = (uv - 0.5)*2.0;
        float hi = smoothstep(0.55, 0.0, length(vec2(q.x*0.55 + 0.2, q.y + 0.75)))*0.10;   /* a soft highlight on the curve of the glass, upper left */
        float rim = smoothstep(0.82, 1.0, max(abs(q.x), abs(q.y)))*0.08;            /* the edges catch a little light */
        gl_FragColor = vec4(c + hi + rim, 1.0); }`));
    gl.linkProgram(prog); ok = gl.getProgramParameter(prog, gl.LINK_STATUS);
    if (ok) { gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); uK = gl.getUniformLocation(prog, 'k'); }
  }
  const c2 = ok ? null : cv2.getContext('2d');
  return { cv: cv2, draw(){
    const el = cv2.parentNode; if (!el || !el.classList.contains('holo') || !el.classList.contains('on')) return;
    const w = el.offsetWidth, h = el.offsetHeight; if (w < 4 || h < 4) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w*dpr), H = Math.round(h*dpr);
    if (cv2.width !== W || cv2.height !== H) { cv2.width = W; cv2.height = H; stage.width = W; stage.height = H; }
    const R = cv.getBoundingClientRect(), fx = cv.width/R.width, fy = cv.height/R.height, sx = (el.offsetLeft - R.left)*fx, sy = (el.offsetTop - R.top)*fy;   /* where the card sits, in game-canvas pixels (ignores the card's own open/close squash) */
    if (ok) { sg.drawImage(cv, sx, sy, w*fx, h*fy, 0, 0, W, H); gl.viewport(0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stage); gl.uniform1f(uK, 0.16); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    else { c2.drawImage(cv, sx, sy, w*fx, h*fy, 0, 0, W, H); const m = 0.08; c2.save(); c2.globalAlpha = 0.85; c2.drawImage(cv, sx + w*fx*m/2, sy + h*fy*m/2, w*fx*(1 - m), h*fy*(1 - m), 0, 0, W, H); c2.restore(); }
  } };
})();
function zipTick(){   /* the edge spark: each burst darts off fast, eases almost to a stop, then darts fast again into the next burst */
  const rs = [...(document.getElementById('tut').classList.contains('on') ? document.querySelectorAll('#tut .zip rect') : []), ...(PAUSED ? document.querySelectorAll('#paused .zip rect') : []), ...document.querySelectorAll(window.__NEW ? '#dayCard.go .zip rect' : '#dayCard.go .zip rect, #result .zip rect'), ...(window.__NEW && (document.getElementById('result') || {}).offsetParent ? document.querySelectorAll('#result .zip rect') : [])]; if (!rs.length) return;   /* Dec 1 (editor version): the results screen's edge spark only runs while that screen is showing (it was being restyled every frame, hidden, all game long) */
  const t = performance.now()/1000, B = 1.15, step = 25;
  if (window.__NEW) for (const r of rs) if (r.classList.contains('z1') && r.closest('#dayCard') && !(r.previousElementSibling && r.previousElementSibling.classList.contains('zg'))) { const g = r.cloneNode(); g.setAttribute('class', 'zg'); r.parentNode.insertBefore(g, r); }   /* Dec 1 (editor version): the card's edge spark glows with a soft wide stroke behind it instead of a live blur filter (which made the phone repaint the blur every frame) */
  let ri = -1; rs.forEach(r => { if (r.classList.contains('zg')) return; const i = ++ri, tt = t - i*0.09, n = Math.floor(tt/B), u = tt/B - n, e = 0.5 + 4*Math.pow(u - 0.5, 3); r.style.strokeDashoffset = (-(n + e)*step % 100).toFixed(2); const g = r.previousElementSibling; if (g && g.classList.contains('zg')) g.style.strokeDashoffset = r.style.strokeDashoffset; }); }
function holoDecode(b, delay){   /* the header resolves out of random glyphs, left to right, like a hologram locking on */
  if (!b) return; const fin = b.textContent, A = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789#/=+', t0 = performance.now() + delay*1000, dur = 330 + fin.length*22, id = (b._id = (holoDecode.n = (holoDecode.n || 0) + 1));
  const f = now => { if (b._id !== id || !b.isConnected) return; const u = (now - t0)/dur; if (u >= 1) { b.textContent = fin; return; }
    if (u > 0) { let o = ''; for (let i = 0; i < fin.length; i++) o += fin[i] === ' ' || u > 0.15 + 0.85*i/fin.length ? fin[i] : A[(Math.random()*A.length)|0]; b.textContent = o; }
    requestAnimationFrame(f); };
  requestAnimationFrame(f); }
function tutHide(done){ TUT.barDemo = 0; TUT.flowDemo = 0; FLOW.shown = -1; const el = document.getElementById('tut'); if (done) el.classList.add('done'); el.classList.add('out'); document.getElementById('tutTap').classList.remove('on'); document.getElementById('hud').classList.remove('hlS', 'hlE'); }
const TUT_LOOK = 'pearl';   /* tutorial card look: 'pearl' (frosted white) or 'glass' (clear bubble glass) */
window.__tutBegin = () => { LEVELS[3].theme = 'river'; beginLevel(3); };   /* dev: straight into the tutorial */
window.__tutGo = n => { TUT.step = n; S.started = true; tutShow(); };   /* dev: jump to a tutorial card */
function tutNext(){
  const st = TUT_STEPS[TUT.step];
  if (st.last) { tutHide(true); tutOutro(); return; }
  TUT.step++; S.started = true; TUT.x0 = S.x; tutShow();
}
function tutStart(){ TUT_STEPS = window.__tutMode === 'auto' ? (window.__NEW ? TUT_AUTO2 : TUT_AUTO) : TUT_MAN; window.RUN_LEVEL = 0; window.__forceType = null; TUT.out = null; SKT = false; Object.assign(TUT, {ev: {}, flow: false, sk: false, g: null, bx: 0, duckT: 0, ffs: 0, ollies: 0, step: 0, demons: false, feed: false, wait: false, pud: null, hitP: false, dodged: false, combos: 0, barDemo: 0, x0: S.x, kills: 0, r0: performance.now(), risen: false, rt: 0, last: null, rsnd: false});
  S.timeLeft = 999; document.body.classList.add('tutorial');
  S.walkIn = false; S.started = false; S.x = START_X + 160; S.maxX = S.x; S.vx = 0; S.face = 1; S.camX = undefined; TUT.hx = S.x; }   // he rises out of the floor first (see drawTutRise)
// ---- tutorial entrance: fade up from black, Naje rides a square of floor up out of a hole, and it locks flush with the carpet ----
const RISE = {fade: 1.0, start: 0.8, dur: 2.4, seam: 0.7, depth: 300, hw: 58, hd: 15};
function tutRiseT(){ return L.tutorial && TUT.r0 && !TUT.risen ? (TUT.rt || 0) : null; }
function tutTick(){ const n = performance.now(); if (TUT.last == null) { TUT.last = n; TUT.rt = 0; return; } TUT.rt += Math.min(0.05, (n - TUT.last)/1000); TUT.last = n; if (!TUT.rsnd && TUT.rt >= RISE.start - 0.15) { TUT.rsnd = true; if (window.__skfx) window.__skfx.play('trise'); } }   /* L6 as he rises in the beams of light */
function riseOff(t){ if (t == null) return 0; const p = Math.min(1, Math.max(0, (t - RISE.start)/RISE.dur)); return RISE.depth*Math.pow(1 - p, 3); }
function drawTutHole(cam, t){
  const x = TUT.hx - cam, y = GROUND_Y + 2, off = riseOff(t), side = 115, R2 = side/2, yaw = rad(-28), k = 0.42;   /* exact top face of the menu hologram tile: same 115 size, angle and squash */
  const P = (u, v, dy = 0) => { const px = u*Math.cos(yaw) - v*Math.sin(yaw), pz = u*Math.sin(yaw) + v*Math.cos(yaw); return [x + px, y + pz*k + dy]; };
  const C = dy => [P(-R2, -R2, dy), P(R2, -R2, dy), P(R2, R2, dy), P(-R2, R2, dy)];
  const path = q => { ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); };
  const top = C(0), glow = tutGlow(t);
  ctx.save(); path(top); ctx.clip();
  if (off > 0.5) {   /* the shaft is pure light: white-hot at the opening, never dark */
    const g = ctx.createLinearGradient(0, y - 40, 0, y + 60); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#fff6dc');
    ctx.fillStyle = g; ctx.fillRect(x - side, y - side, side*2, side*2); }
  /* the slab he stands on is cut from the exact ground pixels around it, so at the top it locks in with no seam */
  ctx.save(); ctx.translate(0, off);
  const G = layers.find(l => l.k && l.speed === 1 && !l.sky), gi = G && img[G.k];
  if (gi) { const w = gi.width; let ox = -((cam*G.speed) % w); if (ox > 0) ox -= w; for (let xx = ox; xx < viewWNow + w; xx += w) ctx.drawImage(gi, Math.floor(xx), G.y, w + 1, gi.height); }
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y, 24, 5, 0, 0, Math.PI*2); ctx.fill();   /* his normal shadow rides up with him */
  if (glow > 0.01) { ctx.fillStyle = `rgba(255,252,240,${0.55*glow})`; ctx.fillRect(x - side, y - side, side*2, side*2); }   /* slab lit from below */
  ctx.restore(); ctx.restore();
  const byX = [...top].sort((a, b) => a[0] - b[0]), Lc = byX[0], Rc = byX[3], Bc = [...top].sort((a, b) => b[1] - a[1])[0];
  return {Lc, Rc, Bc, top, x, y};   /* the hole's two front edges: anything below them (his rising body) is hidden by the floor */
}
function tutGlow(t){ if (t == null) return 0; const end = RISE.start + RISE.dur; return t < end - 0.5 ? 1 : Math.max(0, 1 - (t - (end - 0.5))/(0.5 + RISE.seam)); }   /* light dims as the slab locks into place */
function drawTutBeam(e, t, front){   /* a soft column of white light pouring up out of the hole; a fainter pass over Naje so he is bathed in it */
  const a = tutGlow(t); if (a <= 0.01) return;
  const byX = [...e.top].sort((p, q) => p[0] - q[0]), Lc = byX[0], Rc = byX[3], Bk = [...e.top].sort((p, q) => p[1] - q[1])[3], H = 320;   /* base follows the FRONT corner, so the light fills the whole opening down to its nearest edge */
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [inset, al] of [[0, 0.16], [0.18, 0.16], [0.34, 0.18]]) {   /* three nested sheets = soft edges, bright core */
    const l = Lc[0] + (Rc[0] - Lc[0])*inset, r = Rc[0] - (Rc[0] - Lc[0])*inset, A = al*(front ? 0.45 : 1)*a;
    const g = ctx.createLinearGradient(0, Lc[1], 0, Lc[1] - H); g.addColorStop(0, `rgba(255,250,232,${A})`); g.addColorStop(0.5, `rgba(255,250,232,${A*0.45})`); g.addColorStop(1, 'rgba(255,250,232,0)');
    const fy = x => x < Bk[0] ? Lc[1] + (Bk[1] - Lc[1])*(x - Lc[0])/(Bk[0] - Lc[0]) : Bk[1] + (Rc[1] - Bk[1])*(x - Bk[0])/(Rc[0] - Bk[0]);   /* the hole's near edges */
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(l, fy(l)); if (l < Bk[0] && r > Bk[0]) ctx.lineTo(Bk[0], Bk[1]); ctx.lineTo(r, fy(r)); ctx.lineTo(r, Rc[1] - H); ctx.lineTo(l, Lc[1] - H); ctx.closePath(); ctx.fill(); }
  if (!front) { const w = Rc[0] - Lc[0]; ctx.save(); ctx.translate(e.x, e.y); ctx.scale(1, 0.42);   /* warm spill on the pavers around the opening */
    const h = ctx.createRadialGradient(0, 0, w*0.3, 0, 0, w*0.95); h.addColorStop(0, `rgba(255,248,225,${0.35*a})`); h.addColorStop(1, 'rgba(255,248,225,0)');
    ctx.fillStyle = h; ctx.fillRect(-w, -w, w*2, w*2); ctx.restore(); }
  ctx.restore();
}

