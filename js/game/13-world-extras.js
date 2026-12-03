function drawExtras(cam){
  for (const c of CARTS) { const im = img[c.st === 'crash' ? 'tc3' : (Math.floor(c.t*10) % 2 ? 'tc2' : 'tc1')]; if (!im) continue; const h = 118, w = h*im.width/im.height, x = c.x - cam;
    ctx.save(); ctx.globalAlpha = c.st === 'crash' ? Math.max(0, 1 - Math.max(0, c.t - 0.6)/0.6) : 1; ctx.translate(x, GROUND_Y - 16); ctx.scale(-0.86, 0.86);   /* Nov 22: rolls by in the aisle behind him, harmless */
    if (c.st === 'crash') ctx.rotate(-Math.min(0.35, c.t*1.2)); ctx.drawImage(im, -w/2, -h, w, h); ctx.restore(); }
  for (const g of gaps) { const e = g.ec; if (!e) continue; const k = e.st === 'wind' ? 'ec3' : e.st === 'throw' ? 'ec4' : (Math.floor(e.flap*6) % 2 ? 'ec2' : 'ec1'), im = img[k]; if (!im) continue;
    const w = 150, h = w*im.height/im.width, x = e.x - cam;
    ctx.save(); ctx.translate(x, e.y); ctx.scale(e.dir, 1); ctx.drawImage(im, -w/2, -h*0.55, w, h); ctx.restore();
    if (e.st === 'wind' && img.ef_big) { const hd = ecHand(e), s = 0.35 + 0.65*Math.min(1, e.t/0.5); ctx.save(); ctx.globalAlpha = 0.95; ctx.drawImage(img.ef_big, hd.x - cam - 28*s, hd.y - 34*s - 20, 56*s*1.45, 56*s*1.45*0.69); ctx.restore(); } }
  for (const b of EC_BALLS) { const im = img.ef_ball; if (!im) continue; const w = 78, h = w*im.height/im.width, a = Math.atan2(b.vy, b.vx) - Math.PI;
    ctx.save(); ctx.translate(b.x - cam, b.y); ctx.rotate(a); ctx.drawImage(im, -w*0.22, -h*0.55, w, h); ctx.restore(); }
}
function drawEcFx(f, cam){
  if (f.k === 'ecboom' && img.ef_boom) { const u = f.t/0.4, w = 120*(0.6 + 0.6*u), h = w*img.ef_boom.height/img.ef_boom.width; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - u*u); ctx.drawImage(img.ef_boom, f.x - cam - w/2, f.y - h*0.7, w, h); ctx.restore(); }
  if (f.k === 'scorch' && img.ef_scorch) { const x = (f.pl ? f.pl.x + f.dx : f.x) - cam, y = f.pl ? f.pl.y + 2 : f.y, w = 96, h = w*img.ef_scorch.height/img.ef_scorch.width;
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (2 - f.t)/0.6)); ctx.drawImage(img.ef_scorch, x - w/2, y - h*0.7, w, h); ctx.restore(); }
}
function updateBolts(dt){
  for (const b of bolts) {
    b.t += dt; b.x += b.vx*dt; b.y += b.vy*dt;
    b.tr.push({x: b.x, y: b.y}); if (b.tr.length > 12) b.tr.shift();
    // a punch knocks it out of the air
    if (S.atk > 0 && (S.atkType === 'punch' || S.atkType === 'mma')) { const h = toWorld(S.atkType === 'mma' ? FOOT : HAND); if (Math.hypot(h.x - b.x, h.y - b.y) < 46) { b.dead = true;
      fx.push({k:'impact', x: b.x, y: b.y, t: 0, kick: false, big: false, word: 'BLOCK!'}); fireBurst(b.x, b.y, Math.atan2(b.vy, b.vx) - Math.PI);
      for (let i = 0; i < 8; i++) fx.push({k:'ember', x: b.x, y: b.y, vx: (Math.random() - .3)*260, vy: -60 - Math.random()*160, t: 0, r: 0.5 + Math.random()*0.4, rot: Math.random()*6}); continue; } }
    const top = GROUND_Y + S.y - (S.db > 0.5 ? 112 : 200), bot = GROUND_Y + S.y;
    if (!S.over && Math.abs(b.x - S.x) < 26 && b.y > top && b.y < bot) {
      b.dead = true;
      fireBurst(b.x, b.y, Math.atan2(b.vy, b.vx) - Math.PI); if (window.__crfx) window.__crfx.hit();   /* Nov 27: F11 / F7 taking turns */
      if (S.inv <= 0 && !rampRun() && !rampSafe()) { hurtPlayer({type: 'air'}); S.hurt = 0.5; knockOff(b.vx); }   // knocks him off his square
      for (let i = 0; i < 10; i++) fx.push({k:'ember', x: b.x, y: b.y, vx: (Math.random() - .5)*260, vy: -40 - Math.random()*180, t: 0, r: 0.5 + Math.random()*0.5, rot: Math.random()*6});
    }
    if (b.t > 4 || b.y > GROUND_Y + 420 || b.x < (S.camMin || 0) - 200) b.dead = true;
  }
  bolts = bolts.filter(b => !b.dead);
}
function fireball(x, y, r, a){
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r*2.6); g.addColorStop(0, 'rgba(255,190,60,.85)'); g.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r*2.6, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ff6a1a'; ctx.strokeStyle = '#5a1200'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd25a'; ctx.beginPath(); ctx.arc(x - r*0.15, y - r*0.15, r*0.55, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(x - r*0.3, y - r*0.3, r*0.22, 0, 7); ctx.fill();
  ctx.restore();
}
const FBK = 0.62*0.7;   // world units per fireball-sprite pixel (core ~14 wide)
function drawFireSprite(x, y, ang, k, frame, alpha){
  const im = img['fb' + frame]; if (!im) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(ang);
  ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 40*k);
  g.addColorStop(0, 'rgba(255,170,40,.55)'); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 40*k, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(im, -65*FBK*k, -85*FBK*k, 260*FBK*k, 170*FBK*k); ctx.restore();
}
function fireBurst(x, y, ang){ fx.push({k:'fbx', x, y, ang, t: 0}); }
function drawBolts(cam){
  for (const d of demons) if (d.turret && d.aim && d.state === 'turret') {   /* a wide flashing red beam down the shot's path, like a lighthouse lamp */
    const m = turretMouth(d), a = Math.atan2(d.aim.y - m.y, d.aim.x - m.x), k = 1 - Math.max(0, d.fire)/0.85, Lh = 1500, fl = 0.65 + 0.35*Math.sin(S.t*(14 + 22*k));
    ctx.save(); ctx.translate(m.x - cam, m.y); ctx.rotate(a);
    for (const [w0, w1, al] of [[12, 30, 0.2], [8, 21, 0.24], [3, 10, 0.3]]) { const g = ctx.createLinearGradient(0, 0, Lh, 0), A = al*(0.5 + k)*fl;
      g.addColorStop(0, `rgba(255,40,30,${A*1.6})`); g.addColorStop(0.5, `rgba(255,40,30,${A})`); g.addColorStop(1, 'rgba(255,40,30,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(14, -w0); ctx.lineTo(Lh, -w1); ctx.lineTo(Lh, w1); ctx.lineTo(14, w0); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  for (const d of demons) if (d.turret && d.wind > 0 && d.state === 'turret') {      // charging up in its mouth
    const m = turretChest(d), a = 0;
    const w = d.wind; ctx.save(); ctx.globalCompositeOperation = 'lighter';   /* the fire kindles INSIDE the chest first: a glowing core, then the ball grows out of it */
    const r = 10 + 34*w, gl = ctx.createRadialGradient(m.x - cam, m.y, 0, m.x - cam, m.y, r); gl.addColorStop(0, `rgba(255,240,170,${0.9*Math.min(1, w*2.5)})`); gl.addColorStop(0.5, `rgba(255,140,30,${0.6*Math.min(1, w*2.5)})`); gl.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(m.x - cam, m.y, r, 0, 7); ctx.fill(); ctx.restore();
    if (w > 0.35) drawFireSprite(m.x - cam, m.y, a, 0.1 + 0.3*Math.pow((w - 0.35)/0.65, 1.4), Math.floor(S.t*14) % 4, Math.min(1, (w - 0.35)*3)); }
  for (const b of bolts) {
    drawFireSprite(b.x - cam, b.y, Math.atan2(b.vy, b.vx) - Math.PI, b.src && b.src.turret ? 0.4 + 0.6*ss(Math.min(1, b.t/0.45)) : 1,   /* keeps growing after it leaves him: full size only once it's clear of his body */ Math.floor(S.t*14 + (b.seed || 0)) % 4, 1); continue;
    const n = b.tr.length;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const q = b.tr[i], k = (i + 1)/n, fl = 0.8 + 0.2*Math.sin(S.t*50 + i);
      ctx.fillStyle = `hsla(${20 + 30*k},100%,${45 + 15*k}%,${0.35*k})`; ctx.beginPath(); ctx.arc(q.x - cam, q.y, 11*k*fl, 0, 7); ctx.fill(); }
    ctx.restore();
    fireball(b.x - cam, b.y, 15 + Math.sin(S.t*45)*1.5, 1);
  }
}
// ---- drawing ----
function lavaGlow(k, x, y, w, h, ph){   /* the magma in the cracks breathes: a soft orange glow that swells and fades */
  const im = img[k + '_g']; if (!im) return; const t = S.t || 0, a = 0.6 + 0.4*Math.sin(t*2.3 + ph) + 0.15*Math.sin(t*5.1 + ph*2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(im, x, y, w, h); if (a > 0.7) { ctx.globalAlpha = Math.min(1, (a - 0.7)*1.6); ctx.drawImage(im, x - w*0.02, y - h*0.02, w*1.04, h*1.04); } ctx.restore(); }   /* second, slightly bigger pass at the peak = the glow blooms */
function drawCrater(g, cam){
  let a = g.x0 - cam - EDGE.lip + EDGE.fade, b = edgeRight(g) - cam - EDGE.fade;
  if (B3ON() && EDGE.kR) { const sc = EDGE.w/602; a = g.x0 - cam - EDGE.lip + 402*sc; b = g.x1 - cam - EDGE.lipR + 178*sc; }
  if (EDGE.holeL != null) { a = g.x0 - cam - EDGE.lip + EDGE.holeL; b = g.x1 - cam - EDGE.lipR + EDGE.holeR; }
  ctx.save(); ctx.filter = THEME.pit ? 'none' : THEME.tint; ctx.beginPath(); ctx.rect(a, Math.max(368, (THEME.rim && THEME.rim.y || 0) + 2), b - a, 5000); ctx.clip();
  const P = img[THEME.pit || 'pit'], pw = THEME.pit ? 770 : 840, ph = 420;
  for (let x = Math.floor((a + cam)/pw)*pw - cam; x < b; x += pw) { ctx.drawImage(P, Math.floor(x), 362, pw + 1, ph); lavaGlow(THEME.pit || 'pit', Math.floor(x), 362, pw + 1, ph, x*0.01); }
  ctx.fillStyle = '#140806'; ctx.fillRect(a, 362 + ph - 2, b - a, 5000);
  ctx.restore();
  // torn lawn edge: grass on top, roots and soil, then rock fading into the pit
  { const RT = THEME.rim || {}, R = img[RT.k || 'rim'], rw = RT.w || 977, rh = RT.h || 221, pad = RT.pad || 40, lx = g.x0 - cam - pad, W = (g.x1 - cam + pad) - lx, k = ctx.getTransform().a;
    if (!RIMC) RIMC = document.createElement('canvas');
    const cw = Math.max(2, Math.ceil(W*k)), ch = Math.ceil(rh*k); if (RIMC.width !== cw || RIMC.height !== ch) { RIMC.width = cw; RIMC.height = ch; }
    const r = RIMC.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, cw, ch);
    r.setTransform(k, 0, 0, k, -(lx + cam)*k, 0);
    for (let x = Math.floor((lx + cam)/rw)*rw; x < lx + cam + W; x += rw) r.drawImage(R, Math.floor(x), 0, rw + 1, rh);
    r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'destination-in';       // soft ends so it melts into the lawn
    const gr = r.createLinearGradient(0, 0, cw, 0), f = Math.min(0.45, 80/W);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(f, '#000'); gr.addColorStop(1 - f, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    r.fillStyle = gr; r.fillRect(0, 0, cw, ch);
    const LF = RT.lift || 0, ry = (RT.y || 317) - LF;   /* lift: a soft fade strip above the lip that melts into the floor, with soft ends too */
    if (LF) { ctx.save(); ctx.beginPath(); ctx.rect(lx, ry, W, LF); ctx.clip(); ctx.drawImage(RIMC, lx, ry, W, rh); ctx.restore(); }
    if (RT.band) {   // the broken sidewalk strip has hard ends that tuck under the crater's side edges; only the dirt below fades out
      ctx.save(); ctx.beginPath(); ctx.rect(lx, ry + LF - (LF ? 0 : 40), W, RT.band + (LF ? 0 : 40) + 1); ctx.clip();
      for (let x = Math.floor((lx + cam)/rw)*rw; x < lx + cam + W; x += rw) ctx.drawImage(R, Math.floor(x) - cam, ry, rw + 1, rh);
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(lx, ry + LF + RT.band, W, rh); ctx.clip(); ctx.drawImage(RIMC, lx, ry, W, rh); ctx.restore();
    } else { ctx.save(); ctx.filter = RT.k ? 'none' : THEME.tint; ctx.drawImage(RIMC, lx, ry, W, rh); ctx.restore(); } }
  const B3 = B3ON() && img[EDGE.k+'3']; const E = B3 ? img[EDGE.k+'3'] : img[EDGE.k];
  const ek = EDGE.k + (B3 ? '3' : ''), ekR = EDGE.kR && EDGE.kR + (B3 ? '3' : '');
  ctx.drawImage(E, g.x0 - cam - EDGE.lip, EDGE.top, EDGE.w, EDGE.h); lavaGlow(ek, g.x0 - cam - EDGE.lip, EDGE.top, EDGE.w, EDGE.h, 1);
  if (EDGE.kR) { ctx.drawImage(img[ekR], g.x1 - cam - EDGE.lipR, EDGE.top, EDGE.w, EDGE.h); lavaGlow(ekR, g.x1 - cam - EDGE.lipR, EDGE.top, EDGE.w, EDGE.h, 2.6); }
  else { ctx.save(); ctx.translate(g.x1 - cam + EDGE.lip, EDGE.top); ctx.scale(-1, 1); ctx.drawImage(E, 0, 0, EDGE.w, EDGE.h); lavaGlow(ek, 0, 0, EDGE.w, EDGE.h, 2.6); ctx.restore(); }
}
function drawPlats(g, cam){
  for (const p of g.plats) {
    if (p.st === 'gone') continue;
    let nk = THEME.slab && THEME.slab[p.key];
    if (p.key[0] === 'l' && p.key[1] === 'c') { const pre = THEME.lcr || 'slc', n = Math.min(+p.key[2], LCR_H[pre].length); nk = pre + n; }
    const D = p.type === 'bounce' ? BPAD : SLAB[nk || p.key], im = img[nk || p.key];
    let x = p.x - cam, y = p.y, a = p.fade;
    if (p.st === 'shake') x += Math.sin(p.t*75)*(1.5 + 3*p.t);
    if (p.st === 'fall') { y += p.fallY; a *= Math.max(0, 1 - p.t/0.75); }
    if (p.warn) a *= 0.45 + 0.55*(Math.sin(TT*40) > 0 ? 1 : 0);   /* about to blink out */
    if (p.sink && p.sink.y > 4) { x += Math.sin(TT*50)*Math.min(3, p.sink.y/30); }
    ctx.save(); ctx.filter = nk || p.type === 'bounce' ? 'none' : THEME.tint; ctx.globalAlpha = a;
    if (p.saw) { ctx.translate(x, y); ctx.rotate(p.ang); ctx.drawImage(im, -D.sx, -D.sy, D.w, D.h); ctx.restore();
      ctx.save(); ctx.fillStyle = '#2a2420'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y + 30, 13, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c9c2b6'; ctx.beginPath(); ctx.arc(x, y + 30, 4.5, 0, 6.3); ctx.fill(); }   /* the pivot bolt it rocks on */
    else ctx.drawImage(im, x - D.sx, y - D.sy, D.w, D.h);
    ctx.restore();
  }
}
function drawHoop(h, cam){
  const HC = THEME.hoopCfg || {}, HOOP_H = HC.h || 330, x = h.x - cam, im = img[THEME.hoop || 'hoop'], HW = HOOP_H*im.width/im.height; let top = GROUND_Y - 14 - HOOP_H + (HC.dy || 0);
  if (HC.pillar && img[THEME.pillar]) top = drawPillar(img[THEME.pillar], x, 336) + img[THEME.pillar].height*0.40;   /* bolted on just under the red sign, and it stays there when the column stretches */
  ctx.save(); ctx.filter = THEME.hoop ? 'none' : THEME.tint; ctx.drawImage(im, x - HW/2, top, HW, HOOP_H); ctx.restore();
  if (!h.on || h.t > 2.4) return;
  // swish: a ball drops through the net, bounces and rolls off
  const rimY = top + (HC.rim || 70/330)*HOOP_H, netB = top + (HC.net || 116/330)*HOOP_H, NW = HC.nw || 0.24, t = h.t;
  let bx = x, by, alpha = 1;
  if (t < 0.32) by = lerp(rimY - 120, rimY - 6, (t/0.32)*(t/0.32));
  else if (t < 0.55) by = lerp(rimY - 6, netB + 4, (t - 0.32)/0.23);
  else { const u = t - 0.55, floorY = GROUND_Y - 4 - 13; bx = x + u*70;
    const hops = [[0, 0.32, netB + 4, floorY], [0.32, 0.36, null, 60], [0.68, 0.24, null, 22], [0.92, 9, null, 0]];
    if (u < 0.32) { const k = u/0.32; by = lerp(netB + 4, floorY, k*k); }
    else { let hb = hops.find((q, i) => u < (hops[i + 1] ? hops[i + 1][0] : 99)), k = (u - hb[0])/hb[1]; by = floorY - hb[3]*4*k*(1 - k); }
    alpha = Math.max(0, Math.min(1, (2.4 - t)/0.4)); }
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(bx, by); ctx.rotate(t*5);
  ctx.fillStyle = '#e86a1c'; ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.moveTo(0, -13); ctx.lineTo(0, 13); ctx.stroke();
  ctx.beginPath(); ctx.arc(-15, 0, 9, -1.1, 1.1); ctx.stroke(); ctx.beginPath(); ctx.arc(15, 0, 9, Math.PI - 1.1, Math.PI + 1.1); ctx.stroke();
  ctx.restore();
  if (t > 0.25 && t < 0.62) {                 // net goes back over the ball while it's passing through
    ctx.save(); ctx.beginPath(); ctx.rect(x - HW*NW, rimY + 2, HW*NW*2, netB - rimY + 4); ctx.clip();
    const wob = 1 + 0.07*Math.sin((t - 0.25)*40); ctx.translate(x, rimY); ctx.scale(wob, 1); ctx.translate(-x, -rimY);
    ctx.drawImage(im, x - HW/2, top, HW, HOOP_H); ctx.restore(); }
}
window.__gaps = () => gaps; window.__hoops = () => hoops; window.__bolts = () => bolts; window.__CP = () => CP;
window.__tp = x => { S.x = x; S.maxX = x; S.camMin = S.camHold = S.camX = Math.max(0, x - 300); };
window.__jump = () => { jumpQueued = true; };
window.__mkGap = () => { genGap(); return gaps.length - 1; };

