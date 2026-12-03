function stPre(){ return TOD_NOW === 'N' ? 'stn' : 'sts'; }   /* sunset and night levels share the darker storm; morning and afternoon share the day one */
const ST_WORLDS = ['beach', 'night', 'day', 'river', 'stadium', 'busch'];
function stCovered(){ return (L.theme || 'day') === 'stadium'; }   /* Raymond James: Naje runs under the deck, so the rain falls out in the open bowl, not on him or his floor */   /* worlds that have a storm (thrift is indoors: no Scammer there) */
function stGen(){ return (L.theme || 'day') !== 'beach'; }   /* St Pete has its own painted storm strips; every other world is darkened live (see stBgGrade) */
function stormImg(k){ if (stGen()) return null; let n = ST_MAP[k]; if (n && stDark()) n = stPre() + n.slice(2);   /* night levels get the night storm, sunset levels the sunset storm; morning and afternoon share the day one */
  const i = n && img[n]; return i && i.naturalWidth ? i : null; }
function stormReset(){ stScmSwap(false); STORM.go = false; STORM.k = 0; STORM.slide = 0; STORM.fl = 0; STORM.bolt = null; STORM.rain.length = STORM.spl.length = STORM.rip.length = 0; if (STORM.far) STORM.far.length = 0; STORM.next = 4; }
function stormWanted(){ if (window.__stormForce != null) return !!window.__stormForce; return ST_WORLDS.includes(L.theme || 'day') && STORM.go && !!CHS.on && (!['done', 'won'].includes(CHS.st) || !!(CHS.st === 'won' && CHS.ko && CHS.ko.ph !== 'stop') || (CHS.st === 'done' && !CHS.ko)); }   /* the storm holds until he stops dead, then clears (Nov 23: losing keeps it stormy) */   /* from the moment Ian starts to change until the chase is over */
const ST_CAP = {};
function stCap(k, x, w, topPad){ if (STORM.k <= 0 || topPad <= SKY_TP0 + 0.5) return; const s = stormImg(k); if (!s) return;
  let c = ST_CAP[k]; if (!c) { c = ST_CAP[k] = document.createElement('canvas'); c.width = 12; c.height = 1; const iw = s.naturalWidth || s.width; c.getContext('2d').drawImage(s, 0, 2, iw, 6, 0, 0, 12, 1); }   /* the storm sky's top colour, smoothed out so it doesn't streak */
  if (window.__NEW) { let f = ST_CAP[k + '|f']; if (!f) { f = ST_CAP[k + '|f'] = document.createElement('canvas'); f.width = 12; f.height = 32; const g = f.getContext('2d');   /* Dec 1: the cap no longer stops in a hard line: it melts into the storm painting over ~170 px */
      for (let r = 0; r < 32; r++) { const q = r/31; g.globalAlpha = 1 - q*q*(3 - 2*q); g.drawImage(c, 0, 0, 12, 1, 0, r, 12, 1); } }
    ctx.globalAlpha = STORM.k; ctx.drawImage(c, 0, 0, 12, 1, x, -topPad - 1, w, topPad - SKY_TP0 - 1); ctx.drawImage(f, 0, 0, 12, 32, x, -SKY_TP0 - 2, w, 172); ctx.globalAlpha = 1; return; }
  ctx.globalAlpha = STORM.k; ctx.drawImage(c, 0, 0, 12, 1, x, -topPad - 1, w, topPad - SKY_TP0 + 3); ctx.globalAlpha = 1; }   /* zoomed out in a storm: the storm sky's own top colour carries on up (no sunny blue band) */
function stTopFill(k, viewW, topPad, y0, only){ if (!(STORM.k > 0) || (!only && !(y0 > -topPad))) return; const s = stormImg(k); if (!s) return;   /* Nov 26: zoomed out in a storm, the plain sky above the art turns to the storm sky's own top colour too (it stayed bright blue: a band over the clouds) */
  if (!s.__topC) { try { const c = document.createElement('canvas'); c.width = 1; c.height = 1; const g = c.getContext('2d'); g.drawImage(s, 0, 0, s.width, 6, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; s.__topC = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (_) { s.__topC = 'rgb(38,52,72)'; } } if (only) return;
  ctx.globalAlpha = STORM.k; ctx.fillStyle = s.__topC; ctx.fillRect(0, -topPad, viewW, y0 + topPad + 2); ctx.globalAlpha = 1; }
function stCapStorm(k, x, w, topPad){ if (!(STORM.k > 0) || !(topPad > SKY_TP0 + 0.5)) return; const s = stormImg(k); if (!s) return; stTopFill(k, 0, 0, 0, true); const c = s.__topC || 'rgb(38,52,72)', y0 = -SKY_TP0;
  ctx.globalAlpha = STORM.k; ctx.fillStyle = c; ctx.fillRect(x, -topPad, w, y0 + topPad + 1);
  const gr = ctx.createLinearGradient(0, y0 - 2, 0, y0 + 70); gr.addColorStop(0, c); gr.addColorStop(0.14, c); gr.addColorStop(1, c.replace('rgb', 'rgba').replace(')', ',0)')); ctx.fillStyle = gr; ctx.fillRect(x, y0 - 2, w, 72); ctx.globalAlpha = 1; }
function stOver(k, x, y, w, h, back){ if (STORM.k <= 0) return; const s = stormImg(k); if (!s) return; ctx.globalAlpha = STORM.k; if (back) { stTopFill(k, 0, 0, 0, true); ctx.globalAlpha = STORM.k; ctx.fillStyle = s.__topC || 'rgb(38,52,72)'; ctx.fillRect(x, y, w, h); } ctx.drawImage(s, x, y, w, h); ctx.globalAlpha = 1; }   /* (back: the sky's storm twin sits on its own storm colour, so no sunny blue shows through its soft top) */
function stWind(x){ const t = STORM.t; return 0.62 + 0.24*Math.sin(t*2.1 + x*0.004) + 0.14*Math.sin(t*5.3 + x*0.011); }   /* gusty, never still; wind comes from the right */
function stDunes(x, y, w, h){ const s = stormImg('b_dunes'); if (!s) return; const k = STORM.k;
  ctx.save(); ctx.globalAlpha = k; ctx.beginPath(); ctx.rect(x - 2, y - 2, w + 4, h + 4);
  for (const [a, b] of ST_PALMS) ctx.rect(x + a, y, b - a, ST_BASE); ctx.clip('evenodd'); ctx.drawImage(s, x, y, w, h); ctx.restore();   /* everything but the palms: stays put */
  ctx.save(); ctx.globalAlpha = k; const R = 4;
  for (const [a, b] of ST_PALMS) { const g = stWind(x + a + cam0())*k;
    for (let r = ST_TOP - 8; r < ST_BASE; r += R) { const u = Math.max(0, (ST_BASE - r)/(ST_BASE - ST_TOP)), dx = -Math.pow(u, 1.7)*30*g;
      ctx.drawImage(s, a, r, b - a, R, x + a + dx, y + r, b - a, R + 0.6); } }
  ctx.restore(); }
function cam0(){ return VIEW.cam || 0; }
const ST_SOFT = {};
function stCloudSoft(n, im){ const o = ST_SOFT[n]; if (o && o.__src === im) return o; const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.2, 'rgba(0,0,0,1)'); gr.addColorStop(0.72, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.06, 'rgba(0,0,0,1)'); gx.addColorStop(0.94, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(0, 0, w, h);
  c.__src = im; ST_SOFT[n] = c; return c; }
function stClouds(viewW, topPad){ const k = STORM.k; if (k <= 0) return; const e = 1 - Math.pow(1 - Math.min(1, STORM.slide), 3);
  const cw = Math.max(520, viewW*1.15), sky = topPad + 150;
  const C = [['st_cl2', 0.52, 0.02, 9, 0.85], ['st_cl1', 0.05, 0.26, 14, 1.0], ['st_cl3', 0.6, 0.5, 20, 0.8]];
  ctx.save(); ctx.globalAlpha = Math.min(1, k*1.6);
  for (const [n0, fx, fy, sp, sc] of C) { const n = stGen() ? 'stg' + n0.slice(2) : stDark() ? stPre() + n0.slice(2) : n0, im = img[n]; if (!im || !im.naturalWidth) continue; const w = cw*sc, h = w*im.height/im.width, span = viewW + w*1.6;
    const D = window.__NEW ? stCloudSoft(n, im) : im;   /* Dec 1: the cloud paintings are cut flat at the top and bottom: a softened copy, so no straight edge shows in the sky */
    let x = ((fx*span - STORM.t*sp) % span + span) % span - w*1.3; x += (1 - e)*(viewW + w)*1.05;   /* they roll in from the right, then keep drifting with the wind */
    ctx.drawImage(D, x, -topPad + fy*sky - h*0.25, w, h); }
  ctx.restore(); }
function stRainFar(viewW, topPad, floorY, hz = 1, rs = 1){ const s = STORM, rk = (s.k - 0.25)/0.75, SL = 0.34, now = performance.now(), dt = Math.min(0.05, (now - (s.farT || now))/1000)*swRain(); s.farT = now;
  const far = s.far || (s.far = []), CAP = Math.max(0, Math.round(Math.min(340, Math.max(190, cv.width*cv.height/4200))*rk*rs) || 0), top = -topPad - 10, H = floorY + 30 - top;
  while (far.length < CAP) far.push({x: Math.random()*(viewW + 260) - 20, y: top + Math.random()*H, v: 520 + Math.random()*420, l: 9 + Math.random()*13, a: Math.random() < 0.35 ? 1 : 0});
  if (far.length > CAP) far.length = CAP;
  /* a lot of rain over a long distance: a pale mist hanging in the bowl, and two sheets of fine streaks sliding across it at different depths */
  { const g = ctx.createLinearGradient(0, top, 0, floorY + 20); g.addColorStop(0, `rgba(196,212,236,${(0.10*rk*hz).toFixed(3)})`); g.addColorStop(0.55, `rgba(196,212,236,${(0.30*rk*hz).toFixed(3)})`); g.addColorStop(1, `rgba(196,212,236,${(0.40*rk*hz).toFixed(3)})`);
    ctx.fillStyle = g; ctx.fillRect(-10, top, viewW + 20, H); }
  if (!s.sheet) { const c = s.sheet = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.lineCap = 'round';
    for (let i = 0; i < 230; i++) { const px = hash(i*1.37 + 0.2)*256, py = hash(i*2.71 + 0.9)*256, l = 7 + hash(i*5.13)*14; x.strokeStyle = `rgba(255,255,255,${(0.25 + hash(i*3.3)*0.6).toFixed(2)})`; x.lineWidth = 0.6 + hash(i*7.7)*0.7;
      for (const ox of [0, 256, -256]) for (const oy of [0, 256, -256]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + ox + l*SL, py + oy - l); x.stroke(); } } }
  ctx.save(); ctx.beginPath(); ctx.rect(-10, top, viewW + 20, H); ctx.clip();
  for (const [sc, v, al] of [[0.55, 300, 0.75], [0.9, 520, 0.9]]) { const T2 = 256*sc, t = now/1000, oy = (t*v) % T2, ox = -((t*v*SL) % T2); ctx.globalAlpha = al*rk*rs;
    for (let y = top - T2 + oy; y < top + H; y += T2) for (let x = ox - T2; x < viewW + T2; x += T2) ctx.drawImage(s.sheet, x, y, T2 + 0.5, T2 + 0.5); }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round';   /* drawn bright: it gets dimmed with the rest of the background a moment later */
  for (const a of [0, 1]) { ctx.beginPath(); ctx.lineWidth = a ? 1.0 : 0.7; ctx.strokeStyle = a ? `rgba(255,255,255,${Math.min(1, rk*(0.4 + 0.6*rs))})` : `rgba(235,242,255,${Math.min(1, 0.8*rk*(0.4 + 0.6*rs))})`;
    for (const d of far) { if (d.a !== a) continue; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l*SL, d.y - d.l); } ctx.stroke(); }
  ctx.restore();
  for (const d of far) { d.y += d.v*dt; d.x -= d.v*SL*dt; if (d.y > top + H || d.x < -30) { d.x = Math.random()*(viewW + 260) - 20 + H*SL*0.5; d.y = top - Math.random()*60; if (Math.random() < 0.5) { d.y = top + Math.random()*H; d.x = viewW + Math.random()*120; } } } }
function stRainLines(rainK, boost){ const s = STORM, SL = 0.34; ctx.save(); ctx.lineCap = 'round';
  for (const a of [0, 1]) { ctx.beginPath(); ctx.lineWidth = a ? 0.85 : 0.55; ctx.strokeStyle = a ? `rgba(240,246,255,${Math.min(1, 0.62*rainK*boost)})` : `rgba(214,228,250,${Math.min(1, 0.42*rainK*boost)})`;
    for (const d of s.rain) { if (d.a !== a) continue; ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l*SL, d.y - d.l); } ctx.stroke(); }
  ctx.restore(); }
function stormDraw(cam, viewW, topPad, dt){ const s = STORM, want = stormWanted();
  if (!want && s.k <= 0) return;
  s.t += dt; s.k = want ? Math.min(1, s.k + dt/3.0) : Math.max(0, s.k - dt/2.4); s.slide = want ? Math.min(1, s.slide + dt/3.6) : s.slide;
  if (s.k <= 0) { const g = s.go; stormReset(); s.go = g; return; }
  const k = s.k, bot = cv.height/VIEW.scale - topPad, gy = GROUND_Y;
  /* one cool, dim tint over everything that isn't stormy art already */
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = k; ctx.fillStyle = `rgb(${ST_TINT})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
  const rainK = Math.max(0, (k - 0.25)/0.75);
  /* ripple rings where drops land on the wet sidewalk and street */
  const cov = stCovered(), wantR = cov ? 0 : Math.round(30*rainK);
  for (let i = 0; i < 3 && s.rip.length < wantR; i++) { const wx = cam + Math.random()*viewW, road = Math.random() < 0.6;
    if (typeof solidAt === 'function' && !solidAt(wx)) continue;
    s.rip.push({x: wx, y: road ? gy + 16 + Math.random()*Math.max(20, bot - gy - 20) : gy - 6 + Math.random()*12, t: 0, d: 0.42 + Math.random()*0.25, r: road ? 9 + Math.random()*7 : 6 + Math.random()*4}); }
  ctx.save(); ctx.lineWidth = 1;
  for (let i = s.rip.length - 1; i >= 0; i--) { const r = s.rip[i]; r.t += dt; const u = r.t/r.d; if (u >= 1) { s.rip.splice(i, 1); continue; }
    const rr = 1.5 + r.r*u; ctx.strokeStyle = `rgba(226,238,255,${(0.5*(1 - u)*rainK).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(r.x - cam, r.y, rr, rr*0.32, 0, 0, 6.2832); ctx.stroke();
    if (u > 0.35) { ctx.beginPath(); ctx.ellipse(r.x - cam, r.y, rr*0.5, rr*0.16, 0, 0, 6.2832); ctx.stroke(); } }
  ctx.restore();
  /* rain: thin pale lines, blown in from the right. Fewer on small screens */
  const CAP = Math.round(Math.min(150, Math.max(70, cv.width*cv.height/9000))*rainK), SL = 0.34;
  while (s.rain.length < CAP) s.rain.push({x: Math.random()*(viewW + 320) - 20, y: -topPad - Math.random()*(bot + topPad), v: 1250 + Math.random()*650, l: 20 + Math.random()*22, a: Math.random() < 0.3 ? 1 : 0, land: Math.random() < 0.55 ? gy - 8 + Math.random()*16 : gy + 14 + Math.random()*Math.max(10, bot - gy)});
  if (s.rain.length > CAP) s.rain.length = CAP;
  if (!cov) stRainLines(rainK, 1);
  for (const d of s.rain) { d.y += d.v*dt; d.x -= d.v*SL*dt;
    if (d.y >= d.land || d.x < -40) { if (!cov && d.y >= d.land && d.x > 0 && d.x < viewW && s.spl.length < 46 && d.land < gy + 60) s.spl.push({x: d.x + cam, y: d.land, t: 0});
      d.x = Math.random()*(viewW + 320) - 20 + (bot + topPad)*SL*0.5; d.y = -topPad - 30 - Math.random()*120; } }
  ctx.save(); ctx.strokeStyle = 'rgba(232,242,255,.7)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = s.spl.length - 1; i >= 0; i--) { const p = s.spl[i]; p.t += dt; const u = p.t/0.16; if (u >= 1) { s.spl.splice(i, 1); continue; }
    const X = p.x - cam, h = 5*Math.sin(u*3.1416), w2 = 2 + 5*u; ctx.moveTo(X - w2, p.y - h); ctx.lineTo(X - w2*0.5, p.y); ctx.moveTo(X + w2, p.y - h); ctx.lineTo(X + w2*0.5, p.y); ctx.moveTo(X, p.y - h*1.5); ctx.lineTo(X, p.y - h*0.6); }
  ctx.stroke(); ctx.restore();
  /* lightning: a bolt in the clouds, a double flash, a small shake */
  if (k > 0.8 && want) { s.next -= dt; if (s.next <= 0 || s.strike) { const hit = s.strike; s.strike = false; s.soft = hit; s.next = 3.5 + Math.random()*5; s.fl = 1; if (window.__skfx) window.__skfx.play('thunder'); S.shake = Math.max(S.shake || 0, 0.14);   /* strike: the bolt timed to the board hit, with a softer flash */
      const bx = hit ? viewW*(0.55 + Math.random()*0.25) : viewW*(0.15 + Math.random()*0.7), pts = [[bx, -topPad + 10]]; let y = -topPad + 10; const end = -topPad + (topPad + 150)*(0.55 + Math.random()*0.3);
      while (y < end) { y += 16 + Math.random()*22; pts.push([pts[pts.length - 1][0] + (Math.random() - 0.55)*38, y]); } s.bolt = {pts, t: 0}; } }
  if (window.__stormFlash) { s.fl = window.__stormFlash; }
  if (s.bolt) { const b = s.bolt; b.t += dt; if (b.t > 0.2) s.bolt = null; else { ctx.save(); ctx.lineJoin = 'round'; ctx.shadowColor = '#bfe0ff'; ctx.shadowBlur = 16; ctx.globalAlpha = b.t < 0.07 || b.t > 0.11 ? 1 - b.t/0.2 : 0.25;
      for (const [lw, col] of [[5, 'rgba(170,205,255,.55)'], [2, '#fff']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); b.pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); } ctx.restore(); } }
  if (s.fl > 0) { const f = s.fl, a = (f > 0.82 ? 0.5 : f > 0.7 ? 0.12 : f > 0.55 ? 0.38 : 0.38*f/0.55)*(s.soft ? 0.3 : 1); s.fl = Math.max(0, f - dt/0.42);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(214,230,255,${a.toFixed(3)})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); }
}

/* ---- storm look for the two stars. Both get deeper darks and more contrast, a wet shine along the edges that face the rain, and most of the
   storm's dim tint taken back off them so they stay the clearest things on screen.
   Naje (a puppet of many parts) is drawn to a small side canvas each frame and treated there; the Scammer's frames are treated once and kept. ---- */

/* ---- storms in every other world (Ybor first). Instead of a stored stormy copy of each strip, the whole background is darkened, cooled and
   drained in one go right before the characters are drawn, so every layer, prop, crater edge, ramp and rail lines up exactly and matches whatever
   time of day is showing. Three strengths: day (morning/afternoon), sunset, night. The storm sky and clouds are the same paintings as St Pete's
   (stored brighter, because they get darkened with everything else), dimmed further for sunset and night. Neon stays lit and shines on the wet ground. ---- */
const ST_GEN = {d: {des: 0.5, gain: 0.52, sky: 1}, s: {des: 0.42, gain: 0.6, sky: 0.57}, n: {des: 0.36, gain: 0.5, sky: 0.3}};
function stSet(){ return TOD_NOW === 'N' ? 'n' : TOD_NOW === 'S' ? 's' : 'd'; }
function stSkyGen(off0, viewW, topPad, H){ const k = STORM.k; if (k <= 0 || !stGen()) return; const im = img.stg_sky; if (!im || !im.naturalWidth) return;
  const w = im.width*1.25; let off = -(off0 % w); if (off > 0) off -= w; ctx.globalAlpha = k; for (let x = off; x < viewW; x += w) ctx.drawImage(im, Math.floor(x), -topPad, w + 1, H); ctx.globalAlpha = 1; }
function stSkyDim(viewW, topPad, H){ const k = STORM.k; ctx.globalAlpha = 1; if (k <= 0 || !stGen()) return; const P = ST_GEN[stSet()], a = 1 - P.sky/(P.gain/ST_GEN.d.gain); if (a <= 0) return;
  ctx.fillStyle = `rgba(4,7,14,${(a*k).toFixed(3)})`; ctx.fillRect(-10, -topPad - 4, viewW + 20, H + 8); }
const NEON_C = {};
function neonCol(k){ if (NEON_C[k]) return NEON_C[k]; const im = img[k]; if (!im || !im.naturalWidth) return null; const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 8, 8);
  let d; try { d = x.getImageData(0, 0, 8, 8).data; } catch (_) { return null; } let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const w = d[i + 3]*Math.max(d[i], d[i + 1], d[i + 2]); r += d[i]*w; g += d[i + 1]*w; b += d[i + 2]*w; n += w; }
  if (!n) return null; const m = Math.max(r, g, b)/n || 1; return NEON_C[k] = [r/n/m*255 | 0, g/n/m*255 | 0, b/n/m*255 | 0]; }
/* Chapel night storm: a lamp on every front-row utility pole. What you see is mostly its light: a glowing head, a cone of lit rain falling through it
   (fading out before the rooftops), and a long pale smear of it on the wet street. */
function stLamps(cam, viewW, bot, k, part){ const W = {sp: 780, speed: 0.5, ph: 300}, c = cam*W.speed + W.ph, t = S.t;   /* part 0: the lamp and its beam (drawn behind the trees, before the scene is dimmed, so it is painted brighter than it ends up); part 1: its smear on the road */
  ctx.save();
  for (let i = Math.floor(c/W.sp) - 1; i <= Math.floor((c + viewW)/W.sp) + 1; i++) { const px = Math.round(i*W.sp - c), lx = px - 30, ly = 62, fk = k*(0.93 + 0.07*Math.sin(t*9 + i*2.1));
    if (part === 0) {
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = k; ctx.strokeStyle = '#1c2230'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, ly + 10); ctx.quadraticCurveTo(px - 12, ly - 8, lx, ly - 2); ctx.stroke();
      ctx.fillStyle = '#1c2230'; ctx.beginPath(); ctx.ellipse(lx, ly - 1, 8, 3.2, 0, 0, 6.2832); ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; const CH = 150, N = 9;
      for (let j = 0; j < N; j++) { const u = (j + 0.5)/N, y = ly + 8 + u*CH, r = 16 + u*78, al = 0.52*(1 - u)*(1 - u)*fk + 0.03*fk;   /* the beam: soft round puffs of light, wider and fainter as they fall, so it has no hard edge */
        const q = ctx.createRadialGradient(lx, y, 0, lx, y, r); q.addColorStop(0, `rgba(205,224,255,${al.toFixed(3)})`); q.addColorStop(0.5, `rgba(205,224,255,${(al*0.45).toFixed(3)})`); q.addColorStop(1, 'rgba(205,224,255,0)'); ctx.fillStyle = q; ctx.fillRect(lx - r, y - r, r*2, r*2); }
      const h = ctx.createRadialGradient(lx, ly + 2, 0, lx, ly + 2, 40); h.addColorStop(0, `rgba(232,240,255,${(0.9*fk).toFixed(3)})`); h.addColorStop(0.14, `rgba(205,224,255,${(0.5*fk).toFixed(3)})`); h.addColorStop(1, 'rgba(180,208,255,0)'); ctx.fillStyle = h; ctx.fillRect(lx - 40, ly - 38, 80, 80);
      ctx.lineWidth = 0.8;   /* rain caught in the light, fading toward the edges and the bottom of the beam */
      for (let j = 0; j < 16; j++) { const u = (hash(i*7.3 + j*3.1) + t*(1.5 + hash(j*1.7)*0.8)) % 1, y = ly + 6 + u*(CH - 30), hw = 8 + 52*u, e = hash(i*2.9 + j*5.7)*2 - 1, x = lx + e*hw - u*14;
        ctx.strokeStyle = `rgba(236,244,255,${(0.75*fk*(1 - u)*(1 - e*e)).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3.2, y - 9.5); ctx.stroke(); }
      continue; }
    ctx.globalCompositeOperation = 'lighter'; const sx = lx, y0 = GROUND_Y + 14;
    for (const [dx, ww, a] of [[0, 70, 1], [-24 + 5*Math.sin(t*1.1 + i), 26, 0.6], [28, 20, 0.45]]) { const hh = (bot - y0)*0.95, q = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(186,212,250,${(0.13*a*fk).toFixed(3)})`); q.addColorStop(1, 'rgba(186,212,250,0)');   /* soft-edged, brightest near the curb */
      ctx.save(); ctx.translate(sx + dx, y0); ctx.scale(ww/2, hh); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 3.1416); ctx.fill(); ctx.restore(); } }
  ctx.restore(); }
/* Storm mist: a pale haze laid in just before a world's nearer layers are drawn, so what is far away goes soft and what is near stands out in front of it.
   [layer it goes behind, top, bottom, strength at the middle, strength at the bottom]. In the worlds that are darkened live it is painted bright and gets
   dimmed with everything else; St Pete's strips are already stormy, so its mist is painted in that storm's own colour. */
const ST_MIST = {day: ['c_oldmid', null, 250, 0.24, 0.54, 'N'], river: ['r_pave', 40, 300, 0.42, 0.7], night: ['l2_palms', 0, 215, 0.22, 0.46], beach: ['b_sand', 30, 236, 0.3, 0.2]};
function stMist(key, viewW, topPad){ const M = ST_MIST[L.theme || 'day']; if (!M || M[0] !== key || (M[5] && TOD_NOW !== M[5])) return; const kk = STORM.k, y0 = M[1] == null ? -topPad : M[1], y1 = M[2];
  const col = (L.theme || 'day') === 'beach' ? (TOD_NOW === 'N' ? '74,88,112' : TOD_NOW === 'S' ? '124,138,160' : '196,208,222') : '196,212,240';
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.55, `rgba(${col},${(M[3]*kk).toFixed(3)})`); g.addColorStop(1, `rgba(${col},${(M[4]*kk).toFixed(3)})`);
  ctx.fillStyle = g; ctx.fillRect(-10, y0, viewW + 20, y1 - y0); }
/* Riverwalk in a storm: the globe lamps along the railing come on. A warm lit globe, a soft halo in the wet air, rain caught in it, and a pool of light on the walkway under each one. */
function stRiverLamps(cam, viewW, k){ const P = THEME.props, SP = THEME.propSP || 190, im = img.r_lamp, Ly = layers.find(q => q.props); if (!P || !im || !Ly || k <= 0) return; const base = Ly.base, t = S.t;
  const ST = []; if (THEME.statues && img.r_pano) { const PW = img.r_pano.width/0.3, n = THEME.statues.length; for (let q = Math.floor((cam - START_X - PW)/PW); q <= Math.floor((cam + viewW - START_X)/PW) + 1; q++) THEME.statues.forEach((s, i) => ST.push(START_X + PW*(q + (i + 0.5)/n))); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = Math.max(0, Math.floor((cam - 300)/SP)); i*SP < cam + viewW + 300; i++) { if (P[i % P.length] !== 'r_lamp') continue;
    const j = THEME.propJit ? (((i*2654435761) >>> 0) % 1000)/1000 : 0.5; if (THEME.propJit && j < 0.18) continue; const wx = i*SP + 40 + (j - 0.5)*SP*0.7; if (ST.some(sx => Math.abs(sx - wx) < 170)) continue;
    const x = Math.round(wx - cam) + 0.5, y = base - im.height + 18, fk = k*(0.94 + 0.06*Math.sin(t*7 + i*1.9));
    let g = ctx.createRadialGradient(x, y, 0, x, y, 15); g.addColorStop(0, `rgba(255,244,214,${(0.95*fk).toFixed(3)})`); g.addColorStop(0.7, `rgba(255,226,170,${(0.7*fk).toFixed(3)})`); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - 15, y - 15, 30, 30);
    g = ctx.createRadialGradient(x, y, 6, x, y, 92); g.addColorStop(0, `rgba(255,222,160,${(0.30*fk).toFixed(3)})`); g.addColorStop(0.4, `rgba(255,216,150,${(0.10*fk).toFixed(3)})`); g.addColorStop(1, 'rgba(255,210,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 92, y - 92, 184, 184);
    ctx.lineWidth = 0.8; for (let q = 0; q < 12; q++) { const u = (hash(i*7.3 + q*3.1) + t*(1.4 + hash(q*1.7)*0.8)) % 1, a = hash(i*2.9 + q*5.7)*6.2832, rr = 18 + hash(q*9.1 + i)*52, px = x + Math.cos(a)*rr - u*12, py = y - 40 + u*110, d = Math.hypot(px - x, py - y)/80; if (d >= 1) continue;
      ctx.strokeStyle = `rgba(255,240,210,${(0.7*fk*(1 - d)).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 3.2, py - 9.5); ctx.stroke(); }
    ctx.save(); ctx.translate(x, base + 6); ctx.scale(1, 0.26); g = ctx.createRadialGradient(0, 0, 0, 0, 0, 86); g.addColorStop(0, `rgba(255,220,160,${(0.26*fk).toFixed(3)})`); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(-86, -86, 172, 172); ctx.restore(); }
  ctx.restore(); }
function stChN(){ return (L.theme || 'day') === 'day' && TOD_NOW === 'N'; }

/* ===== Nov 22: Busch in a storm gets depth from light, like Chapel did =====
   red warning beacons on the rides and cranes, the sky flaring behind the coasters when lightning hits, work floodlights in the construction site,
   mist that thickens the farther back you look, and a wet glint along the top of the pink wall */
let BU_LIGHTS = [];
function isBusch(){ return (L.theme || 'day') === 'busch'; }
const BU_MIST = {bu_haze: 0.08, bu_trees3: 0.12, bu_trees2: 0.09, bu_trees: 0.06};
function buMist(key, viewW, topPad){ const a = BU_MIST[key]; if (!a) return; const k = STORM.k*(TOD_NOW === 'N' ? 0.8 : 1), y0 = 30, y1 = 300;
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(196,212,240,0)'); g.addColorStop(0.45, `rgba(196,212,240,${(a*0.6*k).toFixed(3)})`); g.addColorStop(1, `rgba(196,212,240,${(a*k).toFixed(3)})`);
  ctx.fillStyle = g; ctx.fillRect(-10, y0, viewW + 20, y1 - y0); }
function buFlashSky(viewW, topPad, base){ const fl = Math.min(1, (STORM.fl || 0)*1.15)*(STORM.soft ? 0.55 : 1); if (fl <= 0.01) return;   /* lightning: the sky behind the park flares, so the coasters stand out as dark shapes against it */
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, -topPad, 0, base + 20); g.addColorStop(0, `rgba(170,185,230,${0.35*fl})`); g.addColorStop(0.65, `rgba(225,232,255,${0.85*fl})`); g.addColorStop(1, `rgba(225,232,255,${0.5*fl})`);
  ctx.fillStyle = g; ctx.fillRect(-10, -topPad - 4, viewW + 20, base + topPad + 24); ctx.restore(); }
function buBeacon(x, y, r, i){ const b = 0.25 + 0.75*Math.pow(Math.max(0, Math.sin((TT || 0)*2.4 + i*1.9)), 2);   /* slow red blink, each one out of step */
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r*5); g.addColorStop(0, `rgba(255,90,70,${0.9*b})`); g.addColorStop(0.25, `rgba(255,40,30,${0.45*b})`); g.addColorStop(1, 'rgba(255,30,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r*5, 0, 7); ctx.fill();
  ctx.fillStyle = `rgba(255,${150 + 80*b | 0},${120 + 80*b | 0},${0.6 + 0.4*b})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); BU_LIGHTS.push({x, y, r, b, red: 1}); }
const BU_FL = [[150, 1, 10], [520, -1, 0], [790, 1, 16], [2280, -1, 14], [2620, 1, 4], [2960, -1, 6], [3300, 1, 18], [3640, -1, 20], [3980, 1, 8], [4300, -1, 2], [4620, 1, 12], [4940, -1, 12], [5280, 1, 4], [5640, -1, 8], [5960, 1, 16]];   /* Nov 22: about twice as many, still clear of the palace   /* spots in the construction strip (its own pixels), clear of the palace */
function buLiftMid(cam, viewW){ const im = img.bu_mid; if (!im || !im.naturalWidth) return; const w = im.width; let off = -((cam*0.35) % w); if (off > 0) off -= w;   /* the construction strip gets less of the storm's darkening: brighten it a touch first */
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5*STORM.k; for (let x = off; x < viewW; x += w) ctx.drawImage(im, Math.floor(x), 35, w + 1, im.height); ctx.restore(); }
let BU_FLT0 = null;
function buFloods(cam, viewW){ if (STORM.k < 0.3) { BU_FLT0 = null; return; } if (BU_FLT0 == null) BU_FLT0 = TT || 0; const ft = (TT || 0) - BU_FLT0;   /* the work lights come on one after another once the storm has rolled in, each with a little stutter as it warms up */
  const speed = 0.35, c = cam*speed, t = TT || 0, k = STORM.k, sw = img.bu_mid, W = sw && sw.naturalWidth ? sw.width : 6206;   /* work lights on tall masts in the construction site, aimed down into it */
  for (let u = Math.floor((c - 400)/W); u*W < c + viewW + 400; u++) for (const [at, dir, dt] of BU_FL) { const mx = u*W + at - c; if (mx < -160 || mx > viewW + 160) continue;
    const q0 = (ft - 1.2 - (((at*7 + u*3) % 11)/11)*2.6)/1.4, on = q0 <= 0 ? 0 : q0 >= 1 ? 1 : (q0 < 0.35 ? (Math.sin(q0*90) > 0.2 ? 0.55 : 0.08) : q0);
    const top = 168 + dt, base = 352, hx = mx + dir*3, hy = top + 3;
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#1b1f28'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(mx, base); ctx.lineTo(mx, top + 6); ctx.stroke();   /* the mast */
    ctx.lineWidth = 0.8; for (let y = top + 14; y < base; y += 12) { ctx.beginPath(); ctx.moveTo(mx - 2.5, y); ctx.lineTo(mx + 2.5, y + 6); ctx.stroke(); }
    ctx.fillStyle = '#1b1f28'; ctx.fillRect(mx - 11, top - 3, 22, 8);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k*on;
    const fx0 = hx + dir*80, w0 = 6, w1 = 80; const cg = ctx.createLinearGradient(hx, hy, fx0, base); cg.addColorStop(0, 'rgba(255,28,22,0.66)'); cg.addColorStop(1, 'rgba(255,20,15,0)');   /* the beam, falling through the rain */
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(hx - w0, hy); ctx.lineTo(hx + w0, hy); ctx.lineTo(fx0 + w1, base); ctx.lineTo(fx0 - w1, base); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,120,105,0.55)'; ctx.lineWidth = 1; for (let j = 0; j < 16; j++) { const q = (j*0.618 + t*1.7*(1 + (j % 3)*0.2)) % 1, xx = hx + (fx0 - hx)*q + ((j*0.37) % 1 - 0.5)*(w0 + (w1 - w0)*q)*1.8, yy = hy + (base - hy)*q; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 2, yy - 9); ctx.stroke(); } ctx.restore();   /* rain caught in it */
    for (let j = 0; j < 4; j++) { const lx = mx - 7.5 + j*5; ctx.fillStyle = 'rgba(255,170,150,0.97)'; ctx.fillRect(lx - 1.6, top - 1.5, 3.2, 4); }
    const hg = ctx.createRadialGradient(mx, top + 1, 0, mx, top + 1, 46); hg.addColorStop(0, 'rgba(255,40,30,0.8)'); hg.addColorStop(1, 'rgba(255,25,15,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(mx, top + 1, 46, 0, 7); ctx.fill();
    ctx.restore(); if (on > 0.01) BU_LIGHTS.push({x: mx, y: top + 1, r: 3, b: on, fx: fx0}); } }
function buStormPost(cam, viewW, k, topPad){ const t = TT || 0;
  if (TOD_NOW === 'N') { ctx.save(); ctx.globalCompositeOperation = 'color'; const g = ctx.createLinearGradient(0, -(topPad || 0), 0, 250); g.addColorStop(0, `rgba(34,58,128,${0.6*k})`); g.addColorStop(0.7, `rgba(34,58,128,${0.4*k})`); g.addColorStop(1, 'rgba(34,58,128,0)');   /* night storm: the sky keeps some of its night blue instead of going flat gray */
    ctx.fillStyle = g; ctx.fillRect(-10, -(topPad || 0) - 4, viewW + 20, 254 + (topPad || 0)); ctx.restore(); }   /* after the storm darkening: the lights cut back through it, and the wet wall top catches them */
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of BU_LIGHTS) { const r = q.red ? q.r*3.2 : 40, g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, q.red ? `rgba(255,70,50,${0.55*q.b*k})` : `rgba(255,35,25,${0.5*k*q.b})`); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 7); ctx.fill(); }
  const lip = 273 + 154, top = 273 + 84;
  /* (Nov 22: the work lights no longer spill onto the top of the wall) */
  ctx.globalCompositeOperation = 'screen'; ctx.lineCap = 'round';   /* a broken wet glint running along the wall's rounded top edge */
  for (let x = -((cam) % 37) - 37; x < viewW + 40; x += 37) { const wx = Math.round((cam + x)/37), n = ((wx*2654435761) >>> 0) % 1000/1000; if (n < 0.25) continue; const len = 10 + 22*n, a = (0.18 + 0.22*n)*k*(0.85 + 0.15*Math.sin(t*1.3 + wx));
    ctx.strokeStyle = `rgba(255,232,228,${a.toFixed(3)})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x, lip - 1.5); ctx.lineTo(x + len, lip - 1.5); ctx.stroke(); }
  { const g = ctx.createLinearGradient(0, lip - 10, 0, lip + 2); g.addColorStop(0, 'rgba(200,215,240,0)'); g.addColorStop(1, `rgba(200,215,240,${0.1*k})`); ctx.fillStyle = g; ctx.fillRect(-10, lip - 10, viewW + 20, 12); }   /* the whole edge a touch brighter where it rounds over */
  ctx.restore(); }
function stBgGrade(cam, viewW, topPad){ const k = STORM.k; if (k <= 0 || !stGen()) return; const P0 = ST_GEN[stSet()], T = ST_TINT, cn = stChN(), fl = Math.min(1, STORM.fl*1.15)*(STORM.soft ? 0.5 : 1);
  const P = fl > 0 ? {des: P0.des*(1 - 0.6*fl), gain: P0.gain + (1.25 - P0.gain)*fl, sky: P0.sky} : P0;   /* a lightning flash lights the whole place up sharp for a moment (every world that is darkened live) */
  const bot = cv.height/VIEW.scale - topPad, gt = THEME.topLine || GROUND_Y - 16;
  /* wet ground: long pale streaks standing on the pavement, fixed to the street as it scrolls */
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  if (!stCovered()) for (let i = Math.floor((cam - 200)/150); i*150 < cam + viewW + 200; i++) { const h1 = hash(i*3.31 + 0.7), h2 = hash(i*9.17 + 2.2), x0 = i*150 + h1*110 - cam, ww = 26 + h2*90, al = (0.05 + h1*0.07)*k;
    const g = ctx.createLinearGradient(x0, 0, x0 + ww, 0); g.addColorStop(0, 'rgba(190,210,235,0)'); g.addColorStop(0.5, `rgba(190,210,235,${al.toFixed(3)})`); g.addColorStop(1, 'rgba(190,210,235,0)'); ctx.fillStyle = g; ctx.fillRect(x0, gt, ww, bot - gt + 4); }
  ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = P.des*k; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, cv.width, cv.height);
  const c = [0.9, 0.97, 1.05].map((t, j) => Math.min(255, Math.round(255*P.gain*t/(T[j]/255))));
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = k; ctx.fillStyle = `rgb(${c})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
  if (cn) stLamps(cam, viewW, bot, k, 1);
  if (isBusch()) buStormPost(cam, viewW, k, topPad);
  if ((L.theme || 'day') === 'river') stRiverLamps(cam, viewW, k*(TOD_NOW === 'N' ? 1 : TOD_NOW === 'S' ? 0.85 : 0.6));
  /* neon: lit again on top of the dark, with its colour smeared down the wet pavers below it */
  for (const Ly of layers) { if (!Ly.neon || !Ly.neon.length) continue; const im = img[Ly.k]; if (!im) continue; const w = im.width; let off = -((cam*Ly.speed) % w); if (off > 0) off -= w;
    for (let x = off; x < viewW; x += w) { ctx.save(); ctx.globalAlpha = k; drawNeon(Ly.neon, Math.floor(x), Ly.y); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      Ly.neon.forEach(([nk, bx], i) => { const col = neonCol(nk), ni = img[nk]; if (!col || !ni) return; const nw = 118*ni.width/ni.height, cx = Math.floor(x) + bx + nw/2, y0 = 290, y1 = Math.min(bot, GROUND_Y + 18);
        const fl = 0.75 + 0.25*Math.sin(S.t*2.2 + i*1.7), g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${col},${(0.34*k*fl).toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`);
        for (const [dx, ww, a] of [[0, nw*0.7, 1], [-nw*0.18 + 6*Math.sin(S.t*1.3 + i), nw*0.28, 0.7], [nw*0.22, nw*0.2, 0.55]]) { ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx + dx, (y0 + y1)/2, ww/2, (y1 - y0)/2, 0, 0, 6.2832); ctx.fill(); } });
      ctx.restore(); } }
}
const STC = {c: null};
function stChar(cx, cy, hw, up, dn, fn, wet, des = 0.24, con = 0.78, dark = 0){ const k = STORM.k; if (k < 0.02) { fn(); return; }
  const M0 = ctx.getTransform(), sc = Math.hypot(M0.a, M0.b), px = M0.a*cx + M0.c*cy + M0.e, py = M0.b*cx + M0.d*cy + M0.f;
  const W = Math.ceil(hw*2*sc), H = Math.ceil((up + dn)*sc), ox = Math.round(px - hw*sc), oy = Math.round(py - up*sc);
  if (!STC.c) STC.c = [0, 1, 2].map(() => document.createElement('canvas'));
  for (const c of STC.c) if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
  const [A, Mk, R] = STC.c, a = A.getContext('2d'), m = Mk.getContext('2d'), r = R.getContext('2d'), main = ctx;
  for (const g of [a, m, r]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); }
  a.save(); a.setTransform(M0.a, M0.b, M0.c, M0.d, M0.e - ox, M0.f - oy); a.globalAlpha = main.globalAlpha;
  ctx = a; try { fn(); } finally { ctx = main; } a.restore(); a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
  m.drawImage(A, 0, 0, W, H, 0, 0, W, H);                                   /* a clean copy: the shape to stay inside */
  a.globalCompositeOperation = 'overlay'; a.globalAlpha = con*k; a.drawImage(Mk, 0, 0, W, H, 0, 0, W, H);      /* over itself: darks sink, lights lift */
  /* Nov 20: Naje keeps the storm's full cool, dim tint (it used to be partly taken back off him here) */
  if (dark > 0) { a.globalCompositeOperation = 'multiply'; a.globalAlpha = dark*k; a.fillStyle = '#000'; a.fillRect(0, 0, W, H); }
  a.globalCompositeOperation = 'saturation'; a.globalAlpha = des*k; a.fillStyle = '#808080'; a.fillRect(0, 0, W, H);   /* a little of his colour drained by the weather */
  const b = Math.max(1.5, 2.6*sc/2.3);
  r.drawImage(Mk, 0, 0, W, H, 0, 0, W, H); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#e4f0ff'; r.fillRect(0, 0, W, H);
  r.globalCompositeOperation = 'destination-out'; r.drawImage(Mk, 0, 0, W, H, -b*0.45, b, W, H);                 /* only the rim that faces up into the rain is left */
  a.globalCompositeOperation = 'source-over'; a.globalAlpha = wet*k; a.drawImage(R, 0, 0, W, H, 0, 0, W, H);
  a.globalCompositeOperation = 'destination-in'; a.globalAlpha = 1; a.drawImage(Mk, 0, 0, W, H, 0, 0, W, H); a.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); /* Nov 20: Naje has no halo in any storm (the Scammer keeps his at night) */
  ctx.drawImage(A, 0, 0, W, H, ox, oy, W, H); ctx.restore(); }
const ST_SCM = {done: {}, keep: {}, on: false, q: null};
function stScmKeys(){ return Object.keys(img).filter(k => k.startsWith('bq_') || k.startsWith('scm_') || k === 'sk_rail_beach' || k === 'fore'); }   /* Ian's change frames too, so the look builds smoothly from the first frame */
/* St Pete's grind rail in the rain: one wet version for every storm (day, sunset and night). Dull, dark, cool steel with a bright slick line
   along the top of the pipe; the sandy feet and grass go dark and wet with it. Blended in by the storm's strength like the Scammer's frames. */
function stPropMake(k){ const src = img[k]; if (!src || !src.naturalWidth) return null;
  const c = document.createElement('canvas'), W = c.width = src.naturalWidth, H = c.height = src.naturalHeight, x = c.getContext('2d'); x.drawImage(src, 0, 0);
  let d; try { d = x.getImageData(0, 0, W, H); } catch (_) { return null; } const p = d.data, al = new Uint8Array(W*H); for (let i = 0; i < W*H; i++) al[i] = p[i*4 + 3];
  const B = Math.max(4, Math.round(H/11));
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const i = (y*W + X)*4; if (p[i + 3] < 8) continue;
    let r = p[i], g = p[i + 1], b = p[i + 2]; const mx0 = Math.max(r, g, b), st0 = mx0 ? (mx0 - Math.min(r, g, b))/mx0 : 0, steel = 1 - Math.min(1, Math.max(0, (st0 - 0.1)/0.12));
    const l = r*0.3 + g*0.59 + b*0.11, t = l/255, cv2 = 255*(t < 0.5 ? 0.5*Math.pow(t*2, 1.35) : 1 - 0.5*Math.pow(2 - t*2, 1.15));   /* a little more bite */
    r = (cv2 + (r - l)*0.5)*0.60*0.92; g = (cv2 + (g - l)*0.5)*0.60*0.98; b = (cv2 + (b - l)*0.5)*0.60*1.08;
    let sh = 0; for (let q = 1; q <= B; q++) { const yy = y - q, xx = X + Math.round(q*0.3); if (yy < 0 || xx >= W || al[yy*W + xx] < 40) { sh = 1 - (q - 1)/B; break; } }
    if (sh > 0) { const w = Math.pow(sh, 1.5)*0.8*steel; r += (196 - r)*w; g += (218 - g)*w; b += (244 - b)*w; }   /* the slick line is for the steel only, not the sand or grass */
    p[i] = Math.max(0, Math.min(255, r)); p[i + 1] = Math.max(0, Math.min(255, g)); p[i + 2] = Math.max(0, Math.min(255, b)); }
  x.putImageData(d, 0, 0); c.naturalWidth = W; c.naturalHeight = H; c.complete = true; src.__st = c; return ST_SCM.done[k] = c; }
function stDimMake(k){ const src = img[k]; if (!src || !src.naturalWidth) return null;   /* things drawn in front of the characters (Chapel's overhanging branches) miss the background darkening, so they get their own dark, drained copy */
  const c = document.createElement('canvas'), W = c.width = src.naturalWidth, H = c.height = src.naturalHeight, x = c.getContext('2d'); x.drawImage(src, 0, 0);
  let d; try { d = x.getImageData(0, 0, W, H); } catch (_) { return null; } const p = d.data;
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const l = p[i]*0.3 + p[i + 1]*0.59 + p[i + 2]*0.11;
    p[i] = Math.min(255, (l + (p[i] - l)*0.5)*0.5*0.9/0.76); p[i + 1] = Math.min(255, (l + (p[i + 1] - l)*0.5)*0.5*0.97/0.84); p[i + 2] = Math.min(255, (l + (p[i + 2] - l)*0.5)*0.5*1.05/0.96); }
  x.putImageData(d, 0, 0); c.naturalWidth = W; c.naturalHeight = H; c.complete = true; src.__st = c; return ST_SCM.done[k] = c; }
function stScmMake(k){ if (k.startsWith('sk_')) return (img[k] && img[k].__st) || stPropMake(k); if (ST_SCM.done[k] && (k !== 'fore' || img[k].__st)) return ST_SCM.done[k]; if (k === 'fore') return stDimMake(k); const src = ST_SCM.keep[k] || img[k]; if (!src || !src.naturalWidth) return null;
  const c = document.createElement('canvas'), W = c.width = src.naturalWidth, H = c.height = src.naturalHeight, x = c.getContext('2d'); x.drawImage(src, 0, 0);
  let d; try { d = x.getImageData(0, 0, W, H); } catch (_) { return null; } const p = d.data, al = new Uint8Array(W*H); for (let i = 0; i < W*H; i++) al[i] = p[i*4 + 3];
  const PRE = /^bq_(ru_|kv_)?(t\d|n\d|s[3-7]$|g1|d[12]$|e[12]$|w[abc]\d)/.test(k);   /* every pose from Ian's change up to the crouch before the launch */
  const B = k === 'scm_run' ? Math.max(3, Math.round(H/110)) : Math.max(6, Math.round(H/(k.startsWith('scm_') ? 27 : 35)));   /* the run sheet keeps its shine exactly as it was; every other pose gets a wider one, about as wide on screen as the run's */                               /* how deep the wet shine reaches in from an edge */
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const i = (y*W + X)*4; if (p[i + 3] < 8) continue;
    let r = p[i], g = p[i + 1], b = p[i + 2]; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn)/mx : 0;
    const lit = PRE && sat > 0.3 && mx > 90 && ((b > r*1.25 && g > r*1.15) || (r > g*1.35 && b > g*1.15)) ? Math.min(1, (sat - 0.3)/0.2) : 0;   /* his cyan and pink light */
    const glow = Math.min(1, Math.max(0, (sat - 0.35)/0.3))*Math.min(1, Math.max(0, (mx - 110)/80));   /* his cyan and magenta light: left bright */
    const f = v => { const t = v/255; return 255*(t < 0.5 ? 0.5*Math.pow(t*2, 1.75) : 1 - 0.5*Math.pow(2 - t*2, 1.25)); };   /* deeper blacks, firmer lights */
    r += (f(r)*0.86 - r)*(1 - glow)*0.5; g += (f(g)*0.88 - g)*(1 - glow)*0.5; b += (f(b)*0.92 - b)*(1 - glow)*0.5;   /* Nov 20: half the contrast push */
    { const l = r*0.3 + g*0.59 + b*0.11, S2 = 0.6; r = l + (r - l)*S2; g = l + (g - l)*S2; b = l + (b - l)*S2; }   /* and 40% of his colour drained, glow included */
    { const dk = 1 - 0.5*(1 - glow), l = (r*0.3 + g*0.59 + b*0.11)/255, cr = 0.55 + 0.45*Math.min(1, l*2.2); r *= dk*cr; g *= dk*cr; b *= dk*cr*1.06; }   /* Nov 20: a deep black body, with the darkest parts sunk furthest (his light is left alone) */
    let sh = 0; for (let q = 1; q <= B; q++) { const yy = y - q, xx = X + Math.round(q*0.45); if (yy < 0 || xx >= W || al[yy*W + xx] < 40) { sh = 1 - (q - 1)/B; break; } }
    if (sh > 0) { const w = Math.pow(sh, 1.6)*0.9*(1 - glow*0.6); r += (190 - r)*w; g += (216 - g)*w; b += (245 - b)*w; }   /* rain-slick shine on every edge that faces up */
    if (lit > 0) { const l = r*0.3 + g*0.59 + b*0.11, S3 = 1 - 0.25*lit, D3 = 1 - 0.42*lit; r = (l + (r - l)*S3)*D3; g = (l + (g - l)*S3)*D3; b = (l + (b - l)*S3)*D3; }   /* Nov 20: before he launches, that light is duller and dimmer; it comes up to full the moment he takes off */
    p[i] = Math.min(255, r); p[i + 1] = Math.min(255, g); p[i + 2] = Math.min(255, b); }   /* Nov 20: he takes the storm's full dim tint like everything else */
  x.putImageData(d, 0, 0); c.naturalWidth = W; c.naturalHeight = H; c.complete = true; src.__st = c; return ST_SCM.done[k] = c; }
function stScmPrep(){ if (ST_SCM.q) return; ST_SCM.q = stScmKeys().filter(k => !ST_SCM.done[k]);   /* done a few at a time while the level plays, so the storm starts without a hitch */
  const next = () => { const k = ST_SCM.q && ST_SCM.q.shift(); if (!k) { ST_SCM.q = null; return; } if (!ST_SCM.on) stScmMake(k); setTimeout(next, 40); }; setTimeout(next, 600); }
function stScmSwap(on){ if (on) for (const k of stScmKeys()) stScmMake(k); }   /* make sure every frame has its storm twin before the change starts */
/* The Scammer's storm twins are blended in by how far the storm has come (STORM.k), the same way Naje's look builds: any picture that has a twin
   is drawn as itself, then its twin on top at that strength. Once the storm is full, only the twin is drawn. */
{ const DI = CanvasRenderingContext2D.prototype.drawImage, main = ctx;
  const D9 = (c, n, im, a, b, d, e, f, g, h, i) => n <= 3 ? DI.call(c, im, a, b) : n <= 5 ? DI.call(c, im, a, b, d, e) : DI.call(c, im, a, b, d, e, f, g, h, i);   /* Dec 1 (15:50): passes the numbers straight on (it used to copy them into a new list on every single picture drawn) */
  const OLD_DI = function(im){ const t = im && im.__st, k = STORM.k;
    if (k > 0 && im && im.__stHide) { if (k >= 1) return; const g0 = this.globalAlpha; this.globalAlpha = g0*(1 - k); DI.apply(this, arguments); this.globalAlpha = g0; return; }   /* people and animals clear out as the storm comes in */
    if (!t || k <= 0) return DI.apply(this, arguments);
    if (k < 1) DI.apply(this, arguments);
    const ga = this.globalAlpha, a = Array.prototype.slice.call(arguments); a[0] = t; this.globalAlpha = ga*k;
    if (TOD_NOW === 'N') { this.shadowColor = `rgba(150,205,255,${(0.6*k).toFixed(2)})`; this.shadowBlur = cv.width/390*7; }   /* night storm: a soft cool halo lifts him off the dark */
    DI.apply(this, a); this.shadowBlur = 0; this.shadowColor = 'rgba(0,0,0,0)'; this.globalAlpha = ga; };
  if (!window.__NEW) main.drawImage = OLD_DI; else main.drawImage = function(im, a, b, d, e, f, g, h, i){ const n = f !== undefined ? 9 : d !== undefined ? 5 : 3, t = im && im.__st, k = STORM.k;
    if (k > 0 && im && im.__stHide) { if (k >= 1) return; const g0 = this.globalAlpha; this.globalAlpha = g0*(1 - k); D9(this, n, im, a, b, d, e, f, g, h, i); this.globalAlpha = g0; return; }   /* people and animals clear out as the storm comes in */
    if (!t || k <= 0) return D9(this, n, im, a, b, d, e, f, g, h, i);
    if (k < 1) D9(this, n, im, a, b, d, e, f, g, h, i);
    const ga = this.globalAlpha; this.globalAlpha = ga*k;
    if (TOD_NOW === 'N') { this.shadowColor = `rgba(150,205,255,${(0.6*k).toFixed(2)})`; this.shadowBlur = cv.width/390*7; }   /* night storm: a soft cool halo lifts him off the dark */
    D9(this, n, t, a, b, d, e, f, g, h, i); this.shadowBlur = 0; this.shadowColor = 'rgba(0,0,0,0)'; this.globalAlpha = ga; }; }

/* ---- St Pete's street when the camera pulls back. The art is one thin strip; stacked 12 deep it showed as rows of the same patches.
   Here each strip picture is turned, once, into one tall piece: its big light-and-dark patches are taken out so only the fine grain is left,
   the rows are slid sideways and mirrored so no two line up, and soft new shading is laid over the whole thing as one surface.
   The very top keeps the original strip so it still meets the curb the same way. In a storm, long pale wet streaks run down it. ---- */
const ROAD_T = new WeakMap();
function roadTall(r, wet){ let c = ROAD_T.get(r); if (c) return c; const w = r.naturalWidth || r.width, h = r.naturalHeight || r.height, N = 12;
  const mk = (W, H) => { const k = document.createElement('canvas'); k.width = W; k.height = H; return k; };
  const src = mk(w, h), sx = src.getContext('2d'); sx.drawImage(r, 0, 0);
  /* The grain always comes from the original afternoon street (the cleanest picture of it); this time of day or storm only gives its colour.
     The darker versions of the strip are stored squeezed, and the squeezing leaves smooth square patches in them that showed up as blocks. */
  const base = IMG0.b_road || img.b_road, bsrc = mk(w, h), bx = bsrc.getContext('2d'); bx.drawImage(base && base.naturalWidth ? base : r, 0, 0, w, h);
  let A, C; try { A = bx.getImageData(0, 0, w, h); C = sx.getImageData(0, 0, w, h); } catch (_) { ROAD_T.set(r, r); return r; }
  const tm = [0, 0, 0]; for (let i = 0; i < C.data.length; i += 4) { tm[0] += C.data[i]; tm[1] += C.data[i + 1]; tm[2] += C.data[i + 2]; } for (let j = 0; j < 3; j++) tm[j] /= w*h;
  /* worked out number by number (not by shrinking the picture, which phones do roughly and which left blocks behind).
     The strip itself is made of chunks with slightly different tones, so each pixel has the average of its own small neighbourhood taken away:
     every tone change bigger than a few pixels goes, chunk edges included, and only the fine asphalt grain is left. */
  const a = A.data, m = [0, 0, 0], n = w*h, RAD = 7, K = 2*RAD + 1, tmp = new Float32Array(n), out = new Float32Array(n);
  for (let j = 0; j < 3; j++) { let tot = 0;
    for (let y = 0; y < h; y++) { let acc = 0; const o = y*w; for (let q = -RAD; q <= RAD; q++) acc += a[(o + (q + w) % w)*4 + j];
      for (let X = 0; X < w; X++) { tmp[o + X] = acc/K; acc += a[(o + (X + RAD + 1) % w)*4 + j] - a[(o + (X - RAD + w) % w)*4 + j]; tot += a[(o + X)*4 + j]; } }
    m[j] = tot/n;
    const cy = y => y < 0 ? -y - 1 : y >= h ? 2*h - y - 1 : y;   /* mirrored at the top and bottom edges */
    for (let X = 0; X < w; X++) { let acc = 0; for (let q = -RAD; q <= RAD; q++) acc += tmp[cy(q)*w + X];
      for (let y = 0; y < h; y++) { out[y*w + X] = acc/K; acc += tmp[cy(y + RAD + 1)*w + X] - tmp[cy(y - RAD)*w + X]; } }
    const gk = Math.min(1.15, Math.max(0.3, tm[j]/Math.max(1, m[j])))*1.05;   /* grain as strong as this version of the street is bright */
    for (let i = 0; i < n; i++) { const v = (a[i*4 + j] - out[i])*gk + tm[j]; a[i*4 + j] = v < 0 ? 0 : v > 255 ? 255 : v; } }
  const flat = mk(w, h); flat.getContext('2d').putImageData(A, 0, 0);
  c = mk(w, h*N); const x = c.getContext('2d'), H = h*N;
  for (let j = 0; j < N; j++) { const off = j ? Math.floor(hash(j*7.13 + 0.4)*w) : 0; x.save(); x.translate(0, j*h); if (j % 2) { x.translate(0, h); x.scale(1, -1); }
    x.drawImage(flat, -off, 0); x.drawImage(flat, w - off, 0); x.restore(); }
  { const GW = 18, GH = 7, nz = mk(GW + 1, GH), nx = nz.getContext('2d');   /* soft shading across the whole street, wrapping left to right */
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx <= GW; gx++) { const v = hash((gx % GW)*3.7 + gy*11.3 + 2.1); nx.fillStyle = v < 0.5 ? `rgba(0,0,0,${(0.11*(0.5 - v)*2).toFixed(3)})` : `rgba(255,255,255,${(0.07*(v - 0.5)*2).toFixed(3)})`; nx.fillRect(gx, gy, 1, 1); }
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(nz, 0.5, 0, GW, GH, 0, 0, w, H); }
  { const GW = 70, GH = 26, nz = mk(GW + 1, GH), nx = nz.getContext('2d');   /* and a finer, fainter mottling so it doesn't look airbrushed */
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx <= GW; gx++) { const v = hash((gx % GW)*1.93 + gy*7.77 + 9.4); nx.fillStyle = v < 0.5 ? `rgba(0,0,0,${(0.07*(0.5 - v)*2).toFixed(3)})` : `rgba(255,255,255,${(0.045*(v - 0.5)*2).toFixed(3)})`; nx.fillRect(gx, gy, 1, 1); }
    x.drawImage(nz, 0.5, 0, GW, GH, 0, 0, w, H); }
  if (wet) { x.globalCompositeOperation = 'screen';
    for (let i = 0; i < 11; i++) { const x0 = hash(i*5.3 + 1.7)*w, ww = 36 + hash(i*2.9 + 0.3)*150, al = 0.05 + hash(i*8.1 + 4)*0.08;
      for (const xx of [x0, x0 - w]) { const g = x.createLinearGradient(xx, 0, xx + ww, 0); g.addColorStop(0, 'rgba(170,196,226,0)'); g.addColorStop(0.5, `rgba(170,196,226,${al.toFixed(3)})`); g.addColorStop(1, 'rgba(170,196,226,0)'); x.fillStyle = g; x.fillRect(xx, 0, ww, H); } }
    x.globalCompositeOperation = 'source-over'; }
  ROAD_T.set(r, c); return c; }
