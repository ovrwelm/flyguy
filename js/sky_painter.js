/* Painted sky + crisp twinkling stars (+ optional sharp moon with its glow, and the painted clouds passing in front of it).
   The picture covers world y top..bot. skyxPrep once; skyxDraw every frame with the world transform set.
     ox = camera x * layer speed;  viewW = visible world width;  viewTop = world y of the screen top (-topPad)
     t = seconds;  ppw = device pixels per world pixel (canvas scale)
   moon: {img, x: 0..1 across one sky tile, wy: world y of its centre, d: world diameter, halo: [[radius in moon radii, [r,g,b]], ...], every: 2}
   It is drawn on every 'every'-th repeat of the sky only, so two moons never share the screen. */
function skyxPrep(o){
  const spr = {};
  for (const [k, c] of [['w', '255,255,255'], ['b', '200,220,255'], ['y', '255,226,190']]) {
    const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.12, `rgba(${c},0.95)`); gr.addColorStop(0.3, `rgba(${c},0.35)`); gr.addColorStop(0.6, `rgba(${c},0.08)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); spr[k] = s; }
  const S = o.stars.map(([x, y, amp, r, g, b], i) => { const h = n => { const v = Math.sin(i*12.9898 + n*78.233)*43758.5453; return v - Math.floor(v); };
    const k = b > r + 0.04 ? 'b' : r > b + 0.06 ? 'y' : 'w';
    return {x, y, k, rd: Math.min(2.4, 0.55 + Math.sqrt(amp)*0.13), a: Math.min(1, 0.22 + amp/140), glow: amp > 70,
      tw: h(1) < 0.75, sp: 0.9 + h(2)*2.6, ph: h(3)*6.283, sp2: 2.3 + h(4)*3.1, dep: 0.25 + h(5)*0.35}; });
  let topC = null; try { const c = document.createElement('canvas'); c.width = 32; c.height = 1; const g = c.getContext('2d'); g.drawImage(o.img, 0, 0, o.img.width, 2, 0, 0, 32, 1);
    const p = g.getImageData(0, 0, 32, 1).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < 32; i++) { r += p[i*4]; gg += p[i*4+1]; b += p[i*4+2]; } topC = `rgb(${r/32|0},${gg/32|0},${b/32|0})`; } catch (e) {}
  return Object.assign({}, o, {S, spr, topC});
}
function skyxDraw(ctx, K, ox, viewW, viewTop, t, ppw){
  const H = K.bot - K.top, ws = K.img.width*H/K.img.height;
  if (viewTop < K.top && K.topC) { ctx.fillStyle = K.topC; ctx.fillRect(0, viewTop - 2, viewW, K.top - viewTop + 4); }
  let x0 = -(ox % ws); if (x0 > 0) x0 -= ws;
  for (let x = x0; x < viewW; x += ws) ctx.drawImage(K.img, Math.floor(x), K.top, Math.ceil(ws) + 1, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const u = 1/ppw;
  for (let x = x0; x < viewW; x += ws) for (const s of K.S) {
    const sx = x + s.x*ws; if (sx < -8*u || sx > viewW + 8*u) continue;
    const sy = K.top + s.y*H; if (sy < viewTop - 8*u) continue;
    let a = s.a; if (s.tw) { const w = 0.5 + 0.5*Math.sin(t*s.sp + s.ph)*Math.sin(t*s.sp2*0.37 + s.ph*1.7); a *= 1 - s.dep*w; }
    const r = s.rd*u*(s.glow ? 1 + 0.12*Math.sin(t*s.sp2 + s.ph) : 1);
    ctx.globalAlpha = a; ctx.drawImage(K.spr[s.k], sx - r*2.2, sy - r*2.2, r*4.4, r*4.4);
    if (s.glow) { ctx.globalAlpha = a*0.35; const R = r*4.2; ctx.drawImage(K.spr[s.k], sx - R, sy - R, R*2, R*2); } }
  ctx.restore();
  const M = K.moon; if (!M) return;
  for (let x = x0; x < viewW; x += ws) { const g = Math.round((ox + x)/ws); if (((g % M.every) + M.every) % M.every) continue;
    const mx = x + M.x*ws, my = M.wy, R = M.d/2, Rh = R*M.halo[M.halo.length - 1][0];
    if (mx + Rh < 0 || mx - Rh > viewW) continue;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(mx, my, R*0.9, mx, my, Rh), last = M.halo[M.halo.length - 1][0];
    for (const [f, [r, g2, b]] of M.halo) gr.addColorStop(Math.max(0, (f*R - R*0.9)/(Rh - R*0.9)), `rgb(${r|0},${g2|0},${b|0})`);
    gr.addColorStop(1, 'rgb(0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(mx - Rh, my - Rh, Rh*2, Rh*2); ctx.restore();
    ctx.drawImage(M.img, mx - R*M.pad, my - R*M.pad, R*M.pad*2, R*M.pad*2);
    if (K.clouds) {   /* the painted clouds pass in front of the moon */
      const k = K.clouds.width/ws, sx0 = (mx - Rh - x)*k, sw = Rh*2*k, sy0 = (my - Rh - K.top)*K.clouds.height/H, sh = Rh*2*K.clouds.height/H;
      ctx.drawImage(K.clouds, sx0, sy0, sw, sh, mx - Rh, my - Rh, Rh*2, Rh*2); } }
}
window.skyxPrep = skyxPrep; window.skyxDraw = skyxDraw;
