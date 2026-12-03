// ================= scammers (the glitch man) =================
const SCAM_SCALE = 0.212, HOVER = -168, SCAM_HITS = 4;
const BAND = { high: [-206, -112], low: [-64, -2] };   // duck under the high scan, jump over the low one
const SP = {
  head:  {s:.72, pv:[.47,.95]}, torso: {s:.85, pv:[.5,.86]},
  uarmA: {s:.74, pv:[.5,.1], end:[.48,.9]}, uarmB: {s:.74, pv:[.5,.1], end:[.52,.9]},
  farmA: {s:.74, pv:[.5,.06], end:[.5,.9]}, farmB: {s:.74, pv:[.5,.06], end:[.5,.9]},
  hand:  {s:.66, pv:[.5,.04]}, phone: {s:.66, pv:[.8,.86]},
  thighA:{s:.7, pv:[.5,.06], end:[.5,.86]}, thighB:{s:.7, pv:[.5,.06], end:[.5,.86]},
  shinA: {s:.7, pv:[.5,.05], end:[.5,.93]}, shinB: {s:.7, pv:[.5,.05], end:[.5,.93]},
  shoeA: {s:.74, pv:[.66,.2]}, shoeB: {s:.74, pv:[.66,.2]},
};
const S_HIP = -284, S_SHOULDER = S_HIP + 20 - 226;
function sPiece(k, white){ const d = SP[k], im = img['s_'+k], w = im.width*d.s, h = im.height*d.s; ctx.drawImage(white ? whiteOf('s_'+k) : im, -d.pv[0]*w, -d.pv[1]*h, w, h); }
const sEnd = k => { const d = SP[k], im = img['s_'+k]; return [(d.end[0]-d.pv[0])*im.width*d.s, (d.end[1]-d.pv[1])*im.height*d.s]; };
function sLeg(x, th, kn, ft, white){
  ctx.save(); ctx.rotate(rad(th)); const k = sEnd('thigh'+x);
  ctx.save(); ctx.translate(k[0], k[1]); ctx.rotate(rad(kn)); const a = sEnd('shin'+x); sPiece('shin'+x, white);
  ctx.translate(a[0], a[1]); ctx.rotate(rad(ft)); sPiece('shoe'+x, white); ctx.restore();
  sPiece('thigh'+x, white); ctx.restore();
}
let PHONE = {x:0, y:0}, SCAM_REC = true, SCREEN = null;
// arm with optional rubbery stretch; the hand is drawn on top so it always shows
function sArm(x, sh, el, handRot, handKey, white, st = 1, mirrorHand = false){
  ctx.save(); ctx.rotate(rad(sh));
  const e = sEnd('uarm'+x), w = sEnd('farm'+x);
  ctx.save(); ctx.translate(e[0], e[1]*st); ctx.rotate(rad(el));
  ctx.save(); ctx.scale(1, st); sPiece('farm'+x, white); ctx.restore();
  ctx.restore();
  ctx.save(); ctx.scale(1, st); sPiece('uarm'+x, white); ctx.restore();
  ctx.save(); ctx.translate(e[0], e[1]*st); ctx.rotate(rad(el)); ctx.translate(w[0], w[1]*st); ctx.rotate(rad(handRot));
  if (mirrorHand) ctx.scale(-1, 1);
  sPiece(handKey, white);
  if (handKey === 'phone' && SCAM_REC) { const im = img.s_phone, dd = SP.phone, m0 = ctx.getTransform();
    const W = im.width*dd.s, H = im.height*dd.s, loc = (u, v) => { const lx = (u - dd.pv[0])*W, ly = (v - dd.pv[1])*H; return toWorld({x: m0.a*lx + m0.c*ly + m0.e, y: m0.b*lx + m0.d*ly + m0.f}); };
    SCREEN = [loc(0.416,0.152), loc(0.76,0.158), loc(0.752,0.697), loc(0.2,0.703)]; }
  if (handKey === 'phone' && SCAM_REC) { const im = img.s_phone, d = SP.phone; ctx.translate((0.3-d.pv[0])*im.width*d.s, (0.1-d.pv[1])*im.height*d.s); const m = ctx.getTransform(); PHONE = toWorld({x:m.e, y:m.f}); }
  ctx.restore();
  ctx.restore();
}
// floating pose, matched to the reference sheet:
// phone arm comes from BEHIND the torso, bent, holding the phone upright in front of the chest;
// the other arm hangs IN FRONT along the jacket; neck shows between collar and head; legs hang side by side, toes down.
function drawScamPuppet(d, white){
  const t = d.bob, sc = d.aimAmt || 0, hu = d.hurtAmt || 0, rg = d.rag || 0;
  const dang = Math.sin(t*1.7)*3;
  const fl = (a, b) => Math.sin(t*a + b)*rg;
  ctx.save();
  // legs: back one first, then the front one
  ctx.save(); ctx.translate(22, S_HIP); sLeg('B', -3 + dang + 14*fl(9,2), 6 + 30*Math.abs(fl(7,1)), -62, white); ctx.restore();
  ctx.save(); ctx.translate(-20, S_HIP); sLeg('A', 3 + dang + 14*fl(8,0), 4 + 30*Math.abs(fl(10,3)), -66, white); ctx.restore();
  // upper body frame
  const lean = -4*sc + 12*hu;
  ctx.save(); ctx.translate(0, S_HIP + 20); ctx.rotate(rad(lean));
  // phone arm (behind the torso). Idle: elbow bent, phone held up. Aiming: thrown forward, rubber-stretched.
  const pst = 1 + 0.32*(d.armStretch || 0);
  const psh = lerp(16, 74, sc) + 90*fl(12,4) - 30*rg - 20*hu, pel = lerp(104, 14, sc) - 60*Math.abs(fl(10,0));
  const tilt = lerp(-8, -28, sc);
  ctx.save(); ctx.translate(-34, -218); sArm('B', psh, pel, -(psh + pel + lean) + tilt, 'phone', white, pst); ctx.restore();
  // neck
  ctx.save(); ctx.translate(2, -250);
  ctx.beginPath(); ctx.moveTo(-36, 30); ctx.lineTo(-32, -34); ctx.quadraticCurveTo(2, -44, 36, -32); ctx.lineTo(38, 30); ctx.closePath();
  ctx.fillStyle = white ? '#fff' : '#7fb3b6'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f12'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-32, -28); ctx.quadraticCurveTo(0, -8, 34, -26); ctx.lineTo(34, -36); ctx.quadraticCurveTo(0, -46, -32, -34); ctx.closePath();
  ctx.fillStyle = 'rgba(30,60,70,.45)'; ctx.fill();
  ctx.restore();
  sPiece('torso', white);
  // head sits up on the neck
  ctx.save(); ctx.translate(-4, -270); ctx.rotate(rad(-2*sc + Math.sin(t*2.3)*2 + 10*hu - (d.swing||0)*0.7 + 35*fl(6,2) + (d.headLag||0))); sPiece('head', white); ctx.restore();
  // empty-hand arm hangs in front, along the back edge of the jacket
  ctx.save(); ctx.translate(58, -224); sArm('A', -5 + 4*Math.sin(t*1.3) + 34*hu + 100*fl(13,0) - 50*rg, 6 + 50*Math.abs(fl(11,1)), 0, 'hand', white, 1 + 0.2*rg, true); ctx.restore();
  ctx.restore(); ctx.restore();
}
// world -> puppet transform: feet at (x, y), body can rotate around the feet (thrown) and squash/stretch,
// and the legs+torso swing from the shoulders
function scamXform(d, x, y){
  ctx.translate(x, y); ctx.rotate(rad(d.srot || 0)); ctx.scale(SCAM_SCALE*(d.big || 1)*(d.sx || 1), SCAM_SCALE*(d.big || 1)*(d.sy || 1));
  const sw = d.swing || 0; ctx.translate(0, S_SHOULDER); ctx.rotate(rad(sw)); ctx.translate(0, -S_SHOULDER);
  if (d.twirl) { const c = Math.cos(d.twirl*Math.PI*4); ctx.scale(Math.sign(c || 1)*Math.max(0.06, Math.abs(c)), 1); }
}
const hash = n => { const v = Math.sin(n*127.1 + 311.7)*43758.5453; return v - Math.floor(v); };
// draw him cut into horizontal strips, each shoved sideways: a datamosh / bad-signal look
function scamSliced(d, x, y, amt, strips, seed, white){
  const top = -1050, bot = 60, h = (bot - top)/strips;
  for (let i = 0; i < strips; i++) {
    const r = hash(seed*31 + i), off = (r - 0.5)*2*amt*(hash(seed + i*7) > 0.35 ? 1 : 0.15);
    ctx.save(); scamXform(d, x, y);
    ctx.beginPath(); ctx.rect(-600, top + i*h, 1200, h + 1); ctx.clip();
    ctx.translate(off, 0); drawScamPuppet(d, white); ctx.restore();
  }
}
function drawRip(d, x, y, k){
  // a small seam in the picture that opens just wide enough for him, then seals
  const open = ss(Math.min(1, k/0.35)) * (1 - ss(Math.max(0, (k - 0.7)/0.3)));
  if (open <= 0.01) return;
  const yt = y - 225, yb = y + 8, n = 10, W = 30*open, seed = Math.floor(d.t*10);
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const yy = lerp(yt, yb, i/n), bulge = Math.sin(i/n*Math.PI);
    L.push([x - W*bulge - (hash(i*3 + seed)*6 - 3)*open, yy]); R.push([x + W*bulge + (hash(i*5 + seed + 1)*6 - 3)*open, yy]);
  }
  const path = () => { ctx.beginPath(); ctx.moveTo(...L[0]); L.forEach(p => ctx.lineTo(...p)); [...R].reverse().forEach(p => ctx.lineTo(...p)); ctx.closePath(); };
  ctx.save();
  ctx.save(); ctx.translate(-2, 0); path(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,255,255,.45)'; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(2, 0); path(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,0,200,.45)'; ctx.stroke(); ctx.restore();
  path(); ctx.fillStyle = 'rgba(5,10,12,.92)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
  ctx.save(); path(); ctx.clip();
  ctx.font = '700 9px monospace'; ctx.textAlign = 'center';
  for (let c = -1; c <= 1; c++) for (let r = 0; r < 12; r++) {
    ctx.fillStyle = `rgba(57,255,136,${0.15 + hash(r*9 + c + seed)*0.4})`;
    ctx.fillText('01'[Math.floor(hash(r + c*13 + seed)*2)], x + c*10, yt + ((r*20 + d.t*120 + c*29) % 240));
  }
  ctx.restore(); ctx.restore();
}
function drawThrust(d, x, y){
  const p = Math.min(1, d.t/0.4), boost = d.t > 0.4 ? 1.6 : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rad(d.srot || 0)); ctx.globalCompositeOperation = 'lighter';
  for (const fx0 of [-5, 5]) {
    const L = (14 + 46*p)*boost*(0.85 + 0.15*Math.sin(d.t*70 + fx0));
    const g = ctx.createLinearGradient(0, 0, 0, L);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.25, 'rgba(150,240,255,.85)'); g.addColorStop(1, 'rgba(60,160,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx0 - 5, 0); ctx.quadraticCurveTo(fx0 - 2, L*0.6, fx0, L); ctx.quadraticCurveTo(fx0 + 2, L*0.6, fx0 + 5, 0); ctx.closePath(); ctx.fill();
    const rg = ctx.createRadialGradient(fx0, 2, 0, fx0, 2, 12); rg.addColorStop(0, 'rgba(220,250,255,.9)'); rg.addColorStop(1, 'rgba(80,180,255,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(fx0, 2, 12, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawScamEnemy(d, x, y){
  const white = d.flash > 0;
  if (d.state === 'flyoff') drawThrust(d, x, y);
  if (d.state === 'tear') {
    const k = d.t/0.95;
    drawRip(d, x, y, k);
    const show = ss(Math.max(0, Math.min(1, (k - 0.3)/0.4)));
    if (show > 0) { ctx.save(); ctx.globalAlpha *= show; scamSliced(d, x, y, 50*(1 - show) + 6, 7, Math.floor(d.t*14), false); ctx.restore(); }
    return;
  }
  if (d.state === 'crt') { drawCrtOff(d, x, y); return; }
  const glitch = (Math.sin(d.bob*23) > 0.82) || d.state === 'scan' || d.hurtAmt > 0.3 || d.state === 'flung' || d.state === 'slam';
  if (glitch && !white) {
    for (const ox of [-26, 26]) { ctx.save(); ctx.globalAlpha *= 0.32; SCAM_REC = false; scamXform(d, x, y); ctx.translate(ox + (Math.random()-.5)*14, 0); drawScamPuppet(d, false); SCAM_REC = true; ctx.restore(); }
  }
  if (d.state === 'flung' && d.hist && d.hist.length > 2) {
    const cur = {srot:d.srot, sx:d.sx, sy:d.sy};
    d.hist.slice(0, -1).forEach((h, i, arr) => { Object.assign(d, {srot:h.srot, sx:h.sx, sy:h.sy}); ctx.save(); ctx.globalAlpha *= 0.12 + 0.1*i; SCAM_REC = false;
      scamXform(d, h.x - VIEW.cam, GROUND_Y + h.hy); drawScamPuppet(d, false); SCAM_REC = true; ctx.restore(); });
    Object.assign(d, cur);
  }
  if (glitch && Math.random() < 0.25) scamSliced(d, x, y, 50, 6, Math.floor(d.bob*30), white);
  else { ctx.save(); scamXform(d, x, y); drawScamPuppet(d, white); ctx.restore(); }
  if (!white && d.state !== 'flung' && d.state !== 'slam') for (let i = 0; i < 3; i++) {
    const k = ['s_gl1','s_gl2','s_gl3'][i], ph = Math.floor(d.bob*12 + i*7), rx = hash(ph*3 + i), ry = hash(ph*5 + i*2);
    if (rx < 0.45) continue;
    const im = img[k]; ctx.save(); ctx.globalAlpha = 0.85; ctx.drawImage(im, x - 40 + rx*70, y - 210 + ry*180, im.width*0.22, im.height*0.22); ctx.restore();
  }
}
// death: he breaks apart into pixels and sparks, all from inside his own outline
function drawCrtOff(d, x, y){
  const k = Math.min(1, d.t/0.95);
  // his body lies along the sidewalk; find that region
  const len = 230, ang = rad(d.srot || 96), bx = x, by = y;
  const pt = u => ({x: bx + Math.sin(ang)*len*u, y: by - Math.cos(ang)*len*u});
  // dissolve: draw him through a mask of little squares that blink out from the edges inward
  const cell = 9;
  ctx.save(); ctx.beginPath();
  for (let gx = -40; gx < len + 30; gx += cell) for (let gy = -48; gy < 40; gy += cell) {
    const c = hash(gx*0.37 + gy*1.91), edge = Math.min(1, Math.abs(gy)/48*0.6 + Math.abs(gx - len/2)/(len/2)*0.4);
    if (c*0.6 + (1 - edge)*0.4 > k*1.15) ctx.rect(x - 40 + gx + 40, y + gy - 6, cell, cell);
  }
  ctx.clip();
  ctx.save(); scamXform(d, x, y); drawScamPuppet(d, Math.random() < 0.03); ctx.restore();
  ctx.restore();
  // pixels and sparks peel off his body
  if (!PAUSED) d.emit = (d.emit || 0) - 1;
  if (k < 0.92 && d.emit <= 0) {
    d.emit = 1;
    for (let i = 0; i < 3; i++) {
      const p = pt(Math.random()), ox = (Math.random() - .5)*30, oy = (Math.random() - .5)*34;
      fx.push({k:'pix', x:p.x + ox + VIEW.cam, y:p.y + oy, vx:(Math.random() - .5)*50, vy:-30 - Math.random()*60, t:0, r:3 + Math.random()*5, c:['#14e6ff','#ff2bd6','#39ff88','#1fbf9a'][(Math.random()*4)|0], float:1});
      if (Math.random() < 0.6) fx.push({k:'spark', x:p.x + ox*0.6 + VIEW.cam, y:p.y + oy*0.6, vx:(Math.random() - .5)*40, vy:-20 - Math.random()*40, t:0, r:3 + Math.random()*4});
    }
  }
}
// screen-space glitch: copies slices of the finished frame onto itself, shoved sideways, around the scammer
function screenGlitch(cam){
  for (const d of demons) {
    if (d.type !== 'scam') continue;
    let amt = 0;
    if (d.state === 'tear') { const k = d.t/0.95; amt = 0.22*Math.sin(Math.min(1, k)*Math.PI); }
    else if (d.state === 'crt') amt = 0;
    if (amt <= 0) continue;
    const sc = VIEW.scale, dev = cv.width/innerWidth, cxs = (d.x - cam + (d.state === 'crt' || d.state === 'slam' ? 100 : 0))*sc;
    const y0 = (GROUND_Y + d.hy - 280 + VIEW.top)*sc, y1 = (GROUND_Y + 40 + VIEW.top)*sc;
    ctx.save(); ctx.setTransform(1,0,0,1,0,0);
    const n = Math.round(2 + 8*amt);
    for (let i = 0; i < n; i++) {
      const wide = false;                                  // a few tears run the full width of the screen
      const sy = lerp(y0, y1, Math.random()), sh = (3 + Math.random()*22)*dev;
      const x0 = wide ? 0 : Math.max(0, cxs - 180*sc*0.8), w = wide ? cv.width : 360*sc*0.8;
      const off = (Math.random() - 0.5)*80*amt*dev;
      try { ctx.drawImage(cv, x0, sy, w, sh, x0 + off, sy, w, sh); } catch (e) {}
    }
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 8*amt; i++) {
      ctx.fillStyle = ['rgba(0,255,255,.55)','rgba(255,0,200,.55)','rgba(57,255,136,.5)'][i%3];
      ctx.fillRect(cxs + (Math.random() - 0.5)*300*sc, lerp(y0, y1, Math.random()), (6 + Math.random()*50)*dev, (2 + Math.random()*8)*dev);
    }
    ctx.restore();
  }
}
function spawnScam(){
  const right = Math.max((S.camMin || 0) + viewWNow - 90, S.x + 260);
  demons.push({type:'scam', x: right, hy: HOVER, hp: SCAM_HITS, state:'tear', t:0, speed:1, flash:0, bob:Math.random()*6, lunge:0, vx:0, swing:0, swv:0, band:'high'});
  }
function updateScam(d, dt, dx){
  d.hurtAmt = Math.max(0, (d.hurtAmt || 0) - dt*3);
  const aiming = d.state === 'aim' || d.state === 'scan';
  d.aimAmt = lerp(d.aimAmt || 0, aiming ? 1 : 0, Math.min(1, dt*10));
  d.rag = d.state === 'flung' || d.state === 'slam' ? 1 : lerp(d.rag || 0, 0, Math.min(1, dt*6));
  if (d.state === 'flyoff') {      // Iron Man exit: thrusters spool up under his feet, then he rockets off to the upper left
    d.aimAmt = lerp(d.aimAmt || 0, 1, Math.min(1, dt*8)); d.swing = lerp(d.swing || 0, 0, Math.min(1, dt*8));
    if (d.t < 0.4) { d.hy -= 30*dt; d.srot = lerp(d.srot || 0, 10, Math.min(1, dt*6)); }
    else { d.srot = lerp(d.srot, -58, Math.min(1, dt*8)); d.vx -= 1500*dt; d.vy -= 950*dt; d.x += d.vx*dt; d.hy += d.vy*dt; }
    if (d.hy < -1000 || d.x < S.x - viewWNow*S.lead - 400) { d.state = 'dead'; d.t = 1; spawnT = ECO.respawn; }
    return;
  }
  // rubbery arm: snaps out when he aims, overshoots, settles
  d.asv = (d.asv || 0) + (((aiming ? 1 : 0) - (d.armStretch || 0))*140 - (d.asv || 0)*10)*dt; d.armStretch = (d.armStretch || 0) + d.asv*dt;
  // he lives on the right side of the screen. Every few seconds he dips in close enough to reach, never past that, never over Naje.
  const home = S.x + viewWNow*(1 - S.lead) - 120, REACHX = S.x + 108;
  if (['hover','aim','scan','stagger','tear'].includes(d.state)) {
    d.dipClock = (d.dipClock ?? 3.5) - dt;
    if (d.dipClock <= 0 && !d.dipping) { d.dipping = 2.8; }
    if (d.dipping) { d.dipping -= dt; if (d.dipping <= 0) { d.dipping = 0; d.dipClock = 4 + Math.random()*2.5; } }
    let tx = d.dipping ? REACHX : home + Math.sin(d.bob*0.8)*30;
    const ax = (tx - d.x)*9 - (d.vx - S.vx)*5.5;
    d.vx = Math.max(-560, Math.min(560, d.vx + ax*dt));
    if (d.state !== 'stagger') d.x += d.vx*dt;
    d.x = Math.max(d.x, S.x + 104);
    d.hy = lerp(d.hy, HOVER + Math.sin(d.bob*2.2)*10, Math.min(1, dt*4));
    // pendulum: legs and torso swing from the shoulders as he drifts left and right
    const target = Math.max(-16, Math.min(16, d.vx*0.06)) + Math.sin(d.bob*1.6)*2;
    d.swv += ((target - d.swing)*32 - d.swv*4.5)*dt; d.swing += d.swv*dt;
  }
  switch (d.state) {
    case 'tear':    if (d.t > 0.95) { d.state = 'hover'; d.t = 0; d.wait = 0.5; d.sx = 1; d.sy = 1; } break;
    case 'hover':   if (d.t > (d.wait ?? 0.7)/d.speed) { d.state = 'aim'; d.t = 0; d.band = Math.random() < 0.5 ? 'high' : 'low'; } break;
    case 'aim':     if (d.t > 0.6/d.speed) { d.state = 'scan'; d.t = 0; d.scanHit = false; d.scanU = 0; } break;
    case 'scan': {
      const SWEEP = 0.75;
      d.scanU = Math.min(1, d.t/SWEEP);                      // 0 = top of his head, 1 = his feet
      if (!d.scanHit && d.scanU >= 1) { d.scanHit = true; scammed(d); }
      if (d.t > SWEEP + 0.15) { d.state = 'hover'; d.t = 0; d.wait = 0.45 + Math.random()*0.45; }
      break; }
    case 'stagger': d.x += d.vx*dt; d.vx *= (1 - dt*3); d.hy = lerp(d.hy, HOVER - 30, Math.min(1, dt*6)); d.swing = lerp(d.swing, 14, Math.min(1, dt*10));
                    d.twirl = ss(Math.min(1, d.t/0.55));                                     // two full spins
                    d.headLag = 32*Math.exp(-d.t*4)*Math.sin(d.t*26);                      // head bobbles on its neck
                    if (d.t > 0.75) { d.twirl = 0; d.headLag = 0; }
                    if (d.t > 0.75) { d.state = 'hover'; d.t = 0; d.wait = 0.4; d.dipping = 0; d.dipClock = 2.5; } break;
    case 'flung':   break;   // Naje is driving him
    case 'slam': {  // bounce off the sidewalk
      // splat flat, then jiggle like jelly
      const wob = Math.exp(-d.t*7.5)*Math.cos(d.t*34), bo = Math.exp(-d.t*6);
      d.sx = 1 - 0.58*wob; d.sy = 1 + 0.32*wob;
      d.srot = 96 + 16*bo*Math.sin(d.t*28); d.hy = -26*d.sx - 22*bo*Math.abs(Math.sin(d.t*17)); d.x = d.slamX;
      d.headLag = 30*bo*Math.sin(d.t*22);
      if (d.t > 0.62) { d.state = 'crt'; d.t = 0; d.sx = 1; d.sy = 1; }
      break; }
    case 'crt':     if (d.t > 0.95) { d.state = 'dead'; d.t = 1; spawnT = ECO.respawn; } break;
  }
}
function startFling(d){
  S.smirk = 2.0;
  S.atk = 0; S.trail = [];
  S.combo = { type:'fling', d, t:0, x0:S.x, y0:S.y, slammed:false };
  d.state = 'flung'; d.t = 0; d.vx = 0; d.swing = 0; d.flash = 0.1;
  fx.push({k:'impact', x:d.x, y:GROUND_Y + d.hy - 10, t:0, kick:false, big:false, word:'GOTCHA!'});
  S.inv = Math.max(S.inv, 0.3);
}
function scammed(d){
  if (S.inv > 0 || S.over) return;
  const amt = Math.min(S.funds, 15);
  S.funds -= amt;
  if (S.funds <= 0) { S.broke = BROKE_T; S.by0 = Math.min(0, S.y); S.ab0 = S.ab; S.vy = 0; d.state = 'flyoff'; d.t = 0; d.vx = 0; d.vy = 0; }
  S.hurt = 0.8; S.inv = 0.7;
  fx.push({k:'txt', x:S.x, y:GROUND_Y-230, t:0, s: amt ? `-$${amt} funds` : 'broke!', c:'#5be28a'});
}
function scamHit(d){   // hits 1-3 (the 4th is the grab and fling)
  d.state = 'stagger'; d.t = 0; d.hurtAmt = 1; d.vx = 320; d.speed *= 1.15; d.twirl = 0;
}
// scan: the phone throws a soft cone of light onto Naje, then vacuums a stream of dollar bills
// out of him and into the phone. Wind streaks rush toward the phone to sell the suction.
function drawScans(cam){
  for (const d of demons) {
    if (d.type !== 'scam' || (d.state !== 'aim' && d.state !== 'scan')) continue;
    const px = PHONE.x - cam, py = PHONE.y;
    const nx = S.x - cam, top = GROUND_Y + S.y - (S.db > 0.5 ? 120 : 210), bot = GROUND_Y + S.y + 4, mid = (top + bot)/2;
    const k = d.state === 'aim' ? ss(Math.min(1, d.t/(0.6/d.speed))) : 1;
    const out = d.state === 'scan' && d.t > 0.75 ? Math.max(0, 1 - (d.t - 0.75)/0.15) : 1;
    ctx.save(); ctx.globalAlpha = out; ctx.globalCompositeOperation = 'lighter';
    // soft cone of light: brightest at the phone, feathered at the far end, no hard edges
    const dx = nx - px, dy = mid - py, L = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    const spread = (bot - top)*0.62*k + 6;
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
    for (let i = 0; i < 4; i++) {      // layered cones give a soft, volumetric falloff
      const w = spread*(0.55 + i*0.22), g = ctx.createLinearGradient(0, 0, L + 40, 0);
      g.addColorStop(0, `rgba(190,255,215,${0.16 - i*0.03})`); g.addColorStop(0.75, `rgba(120,255,180,${0.08 - i*0.015})`); g.addColorStop(1, 'rgba(120,255,180,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(L*0.6, -w*0.55, L + 40, -w); ctx.lineTo(L + 40, w); ctx.quadraticCurveTo(L*0.6, w*0.55, 0, 3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // a soft pool of light on Naje
    const pool = ctx.createRadialGradient(nx, mid, 0, nx, mid, (bot - top)*0.65);
    pool.addColorStop(0, `rgba(120,255,180,${0.16*k})`); pool.addColorStop(1, 'rgba(120,255,180,0)');
    ctx.fillStyle = pool; ctx.save(); ctx.translate(nx, mid); ctx.scale(0.6, 1); ctx.translate(-nx, -mid); ctx.beginPath(); ctx.arc(nx, mid, (bot - top)*0.65, 0, 7); ctx.fill(); ctx.restore();
    // phone glow
    const pg = ctx.createRadialGradient(px, py, 0, px, py, 26); pg.addColorStop(0, `rgba(235,255,240,${0.5 + 0.4*k})`); pg.addColorStop(1, 'rgba(57,255,136,0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 26, 0, 7); ctx.fill();
    ctx.restore();
    if (d.state !== 'scan') continue;
    // wind: thin streaks racing from Naje into the phone, accelerating as they go
    ctx.save(); ctx.globalAlpha = out; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const q = ((i*0.618 + d.t*2.6) % 1), e = q*q;                 // eases in: slow near Naje, fast at the phone
      const sy = lerp(top + 10, bot - 10, hash(i*7.3)), sxx = nx + (hash(i*3.1) - .5)*40;
      const cx1 = lerp(sxx, px, 0.5), cy1 = lerp(sy, py, 0.5) + (hash(i*5.7) - .5)*50;
      const pt = u => ({x: (1-u)*(1-u)*sxx + 2*(1-u)*u*cx1 + u*u*px, y: (1-u)*(1-u)*sy + 2*(1-u)*u*cy1 + u*u*py});
      const a0 = pt(Math.max(0, e - 0.12 - 0.1*e)), a1 = pt(e);
      ctx.strokeStyle = `rgba(235,255,245,${0.5*Math.sin(q*Math.PI)})`; ctx.lineWidth = 1.2 + 1.2*(1 - q);
      ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.quadraticCurveTo(lerp(a0.x, a1.x, 0.5), lerp(a0.y, a1.y, 0.5) - 2, a1.x, a1.y); ctx.stroke();
    }
    ctx.restore();
    // keep the bill stream going while the scan runs
    if (!PAUSED) d.billClock = (d.billClock || 0) - 1;
    if (d.t < 0.72 && d.billClock <= 0) {
      d.billClock = 2;
      const sy = lerp(top + 25, bot - 30, Math.random());
      fx.push({k:'sbill', x0: S.x + (Math.random() - .5)*30, y0: sy, cy: (Math.random() - .5)*70, t: 0, p: 0, rot: Math.random()*6, spin: (Math.random() - .5)*16, scam: d});
    }
  }
}
function updateBills(dt){
  for (const f of fx) if (f.k === 'sbill') {
    f.p = Math.min(1, f.p + dt*(0.9 + f.p*6.5));       // starts slow, then whips into the phone
    const u = f.p, px = PHONE.x, py = PHONE.y, cx = lerp(f.x0, px, 0.45), cy = lerp(f.y0, py, 0.5) + f.cy;
    f.px = f.x; f.py = f.y;
    f.x = (1-u)*(1-u)*f.x0 + 2*(1-u)*u*cx + u*u*px; f.y = (1-u)*(1-u)*f.y0 + 2*(1-u)*u*cy + u*u*py;
    if (f.px === undefined) { f.px = f.x; f.py = f.y; }
    if (u >= 1) f.done = true;
  }
}
function drawBill(x, y, rot, flip, sc, alpha){
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc*Math.max(0.15, Math.abs(flip)));
  ctx.fillStyle = '#7fd08a'; ctx.strokeStyle = '#1d4a2a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(-12, -6, 24, 12); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(29,74,42,.6)'; ctx.lineWidth = 1; ctx.strokeRect(-9.5, -3.8, 19, 7.6);
  ctx.fillStyle = '#2d6b3c'; ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 3.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#cdeccf'; ctx.font = '900 6px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.4);
  ctx.restore();
}
// ================= collectibles =================
// food refills Focus, money refills Funds. Some float at chest height (walk into them), some up high (jump for them).
const ITEM = {
  taco:  {k:'i_taco',  sc:0.42, stat:'focus', amt:10, label:'+10 focus', col:'#7cc4ff'},
  snack: {k:'i_snack', sc:0.37, stat:'focus', amt:4, label:'+4 focus', col:'#7cc4ff'},
  cash:  {k:'i_cash',  sc:0.44, stat:'funds', amt:10, label:'+$10', col:'#5be28a'},
  brush: {k:'i_brush', sc:0.26, stat:'cond', amt:25, label:'+25% kicks', col:'#ffb84d'},
};
let items = [], itemT = 3;
