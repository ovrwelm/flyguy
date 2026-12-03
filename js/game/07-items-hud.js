function spawnItem(){ if (CHS.on) return;
  if (!S.started || S.end || S.x > END_X - 600) return;
  const r = Math.random(), type = r < 0.4 ? 'taco' : 'snack';
  const high = Math.random() < 0.4; let ix = (S.camMin || 0) + viewWNow + 60;
  for (let k = 0; k < 6 && demons.some(d => d.state !== 'dead' && Math.abs(enSpanX(d, ix)) < 170); k++) ix += 170;   /* Nov 22: never on top of an enemy */
  if (gaps.some(g => ix > g.x0 - 80 && ix < g.x1 + 80)) return;
  items.push({type, x: ix, h: high ? -205 : -95, bob: Math.random()*6});
}
function itemFix(){   /* Nov 23: every pickup must be reachable and stand on its own: nothing at street height floating over a crater, nothing stacked on another pickup */
  for (const it of items) { if (it.ck || it.got) continue; it.ck = 1;
    for (let k = 0; k < 6; k++) { let moved = false;
      if (!it.crater && !it.plat && !it.roof && it.h > -300) { const g = gaps.find(q => it.x > q.x0 - 40 && it.x < q.x1 + 40); if (g) { it.x = g.x1 + 170; moved = true; } }
      if (!it.plat) { const o = items.find(q => q !== it && !q.got && Math.abs(q.x - it.x) < 90 && Math.abs(q.h - it.h) < 110); if (o) { if (it.crater && !o.crater && !o.plat) { o.x = it.x + (o.x >= it.x ? 1 : -1)*115 + (o.x === it.x ? 115 : 0); o.ck = 0; } else it.x = o.x + (it.x >= o.x ? 1 : -1)*115 + (it.x === o.x ? 115 : 0); moved = true; } }   /* (a crater pickup keeps its spot: the other one moves) */
      if (!moved) break; } } }
function updateItems(dt){
  if (S.over) return;
  itemFix();
  if (S.maxX >= S.treatX) { spawnItem(); S.treatX = S.maxX + ECO.treatGap(L.tutorial ? 1 : (GAME.dday || GAME.day)); }   /* treats come from walking forward, never from standing around */
  const top = GROUND_Y + S.y - (S.db > 0.5 ? 115 : 205), bot = GROUND_Y + S.y;
  for (const it of items) {
    it.bob += dt;
    if (it.plat) { const p = it.plat; if (p.st === 'fall' || p.st === 'gone') { it.got = true; continue; } it.x = p.x; it.h = p.y - GROUND_Y + it.dh; }
    const iy = GROUND_Y + it.h + Math.sin(it.bob*2.4)*6;
    if (!it.got && Math.abs(it.x - S.x) < (it.high ? 30 : 46) && iy > top - 20 && iy < bot) {   /* high treats need you right underneath them */
      it.got = true; if (!S.gnd && (it.roof || it.high || S.y - S.fy < -120)) flowLink('snag', it); if (window.__dbgItem) console.log('PICK', it.type, it.h, S.y, Math.round(it.x - S.x)); const I = ITEM[it.type]; if (window.__skfx) window.__skfx.play(it.type === 'cash' ? 'cash' : it.type === 'brush' ? 'soda' : 'treat');
      let dbl = false; try { dbl = I.stat === 'funds' && !!window.__FT && (SET.ctl === 'auto' || SET.ctl === 'bot') && S.boost > 0; } catch (_) {} if (dbl) fx.push({k:'txt', x:S.x, y:GROUND_Y-270, t:0, s:'DOUBLE!', c:'#19C3E3'});   /* Nov 28 test version, Auto: Locked In doubles cash pickups */
      S[I.stat] = I.stat === 'funds' ? S.funds + I.amt*(dbl ? 2 : 1) : Math.min(100, S[I.stat] + I.amt); if (I.stat === 'focus') S.chew = 0.9; if (I.stat === 'funds' && GAME.on) GAME.money = S.funds;
      fx.push({k:'txt', x:S.x, y:GROUND_Y-235, t:0, s:I.label, c:I.col});
      fx.push({k:'grab', x:it.x, y:iy, t:0, type:it.type});
      for (let i = 0; i < 8; i++) { const a = i/8*Math.PI*2; fx.push({k:'spark', x:it.x, y:iy, vx:Math.cos(a)*140, vy:Math.sin(a)*140, t:0, r:3 + Math.random()*3}); }
    }
  }
  items = items.filter(it => !it.got && it.x > (S.camMin || 0) - 120);
}
function drawItems(cam){
  for (const it of items) {
    const I = ITEM[it.type], im = img[I.k], x = it.x - cam, y = GROUND_Y + it.h + Math.sin(it.bob*2.4)*6;
    const w = im.width*I.sc, h = im.height*I.sc, tilt = Math.sin(it.bob*1.7)*0.08;
    ctx.save();
    // soft glow + little shadow on the sidewalk so you can judge the height
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, w*0.8); g.addColorStop(0, `rgba(255,225,160,${0.38 + 0.12*Math.sin(it.bob*5)})`); g.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, w*0.8, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(0,0,0,${it.h < -150 ? 0.08 : 0.14})`; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, w*0.35, 4, 0, 0, 7); ctx.fill();
    ctx.translate(x, y); ctx.rotate(tilt); ctx.drawImage(im, -w/2, -h/2, w, h);
    ctx.restore();
  }
}
let CASHA = null, EYE = {o: 0.6, blink: 3, bt: 0, c: 0, lastC: 100};
function cashFlash(v){ const el = document.getElementById('cashFx'); el.textContent = (v < 0 ? '−$' : '+$') + Math.abs(v); el.style.color = v < 0 ? '#ff6272' : '#6dff9c'; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
/* ===== Nov 26: LOCKED IN, "Charge Up": hollow outlined letters fill from the bottom with flowing liquid light while little electric arcs crackle over them,
   then flash white and lock in when full (FOCUS · MAX underneath). The 3, 2, 1 countdown: each number starts full of light and drains down over its second,
   like the focus meter emptying. Nothing at the very end. Sits a little lower on the screen than the old badge. ===== */
const LIA = (() => {
  let root = null; const stage = () => root || (root = Object.assign(document.createElement('div'), {className: 'liA'}), document.body.appendChild(root), root);
  const anim = (e, kf, o) => e.animate(kf, Object.assign({fill: 'forwards'}, o));
  const clear = cls => stage().querySelectorAll(cls).forEach(n => n.remove());
  const flash = (x, y) => { const f = document.createElement('div'); f.className = 'qF'; f.style.left = x; f.style.top = y; stage().appendChild(f); anim(f, [{transform: 'scale(.2)', opacity: 1}, {transform: 'scale(1.4)', opacity: 0}], {duration: 500, easing: 'cubic-bezier(.1,.8,.3,1)'}); setTimeout(() => f.remove(), 560); };
  const arcs = (t, ms) => { const svg = t.querySelector('svg'), end = performance.now() + ms; svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
    const zap = () => { if (!svg.isConnected || performance.now() > end) { if (svg.isConnected) svg.innerHTML = ''; return; } let d = ''; const n = 1 + (Math.random()*2 | 0);
      for (let k = 0; k < n; k++) { let x = Math.random()*100, y = 20 + Math.random()*60; d += `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i < 6; i++) { x += (Math.random() - .5)*16; y += (Math.random() - .5)*18; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; } }
      svg.innerHTML = `<path d="${d}" vector-effect="non-scaling-stroke"/>`; setTimeout(zap, 50 + Math.random()*70); };
    zap(); };
  function word(){ clear('.qW'); const w = document.createElement('div'); w.className = 'qW'; w.innerHTML = '<span class="qT"><span class="o">LOCKED IN</span><span class="fl">LOCKED IN</span><svg></svg></span><span class="s">FOCUS · MAX</span>'; stage().appendChild(w);
    const t = w.querySelector('.qT'), f = w.querySelector('.fl');
    anim(t, [{opacity: 0, transform: 'scale(.94)'}, {opacity: 1, transform: 'none'}], {duration: 220});
    anim(f, [{clipPath: 'inset(100% 0 0 0)'}, {clipPath: 'inset(55% 0 0 0)', offset: .4}, {clipPath: 'inset(0% 0 0 0)'}], {duration: 850, delay: 150, easing: 'cubic-bezier(.5,0,.4,1)'}); arcs(t, 1000);
    setTimeout(() => { if (!w.isConnected) return; const r = t.getBoundingClientRect(); flash((r.left + r.width/2) + 'px', (r.top + r.height/2) + 'px'); anim(t, [{transform: 'scale(1)', filter: 'brightness(1)'}, {transform: 'scale(1.08)', filter: 'brightness(2.2)', offset: .25}, {transform: 'scale(1)', filter: 'brightness(1)'}], {duration: 420}); }, 1000);
    anim(w.querySelector('.s'), [{opacity: 0}, {opacity: 0, offset: .5}, {opacity: 1}], {duration: 1300});
    setTimeout(() => anim(w, [{opacity: 1}, {opacity: 0, transform: 'translateX(-50%) scale(1.06)', filter: 'blur(5px)'}], {duration: 360, easing: 'ease-in'}), 1750);
    setTimeout(() => w.remove(), 2150); }
  function num(n){ clear('.qN'); const w = document.createElement('div'); w.className = 'qN'; w.innerHTML = `<span class="qT"><span class="o">${n}</span><span class="fl">${n}</span><svg></svg></span>`; stage().appendChild(w); const t = w.querySelector('.qT'), f = w.querySelector('.fl');
    f.style.clipPath = 'inset(0% 0 0 0)'; anim(t, [{opacity: 0, transform: 'scale(1.3)', filter: 'brightness(2.4)'}, {opacity: 1, transform: 'none', filter: 'brightness(1)'}], {duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)'});
    anim(f, [{clipPath: 'inset(0% 0 0 0)'}, {clipPath: 'inset(100% 0 0 0)'}], {duration: 950, delay: 60, easing: 'linear'}); arcs(t, 300);
    anim(w, [{opacity: 1}, {opacity: 1, offset: .85}, {opacity: 0}], {duration: 1000}); setTimeout(() => w.remove(), 1000); }
  /* Dec 1 (editor version): the header, subheader and countdown in the Jump and Swipe screen's text style: the game font in white with a breathing cyan glow and a slow hover,
     arriving with the same blur-glow (blurred and over-bright, sharpening in over 0.35 s) and leaving the same way in reverse. No freeze or underwater glass. */
  const J2 = () => { if (document.getElementById('liJ2')) return; const st = document.createElement('style'); st.id = 'liJ2';
    st.textContent = ".liA .jW,.liA .jN{position:absolute;left:0;right:0;text-align:center;padding:0 4%;opacity:0}.liA .jW{top:max(220px,31vh)}.liA .jN{top:max(220px,31vh)}"
      + ".liA .jW b,.liA .jN b{display:block;font-family:Syncopate,sans-serif;font-weight:700;font-size:clamp(28px,7.6vw,62px);line-height:1.04;text-transform:uppercase;color:#fff;text-shadow:0 0 14px rgba(25,195,227,.75),0 0 4px rgba(25,195,227,.6),0 3px 6px rgba(0,0,0,.65);-webkit-animation:jsGlo 2.6s ease-in-out infinite,jsHov 3.4s ease-in-out infinite;animation:jsGlo 2.6s ease-in-out infinite,jsHov 3.4s ease-in-out infinite}"
      
      + ".liA .jW i{display:block;margin-top:.9em;font-family:Syncopate,sans-serif;font-weight:400;font-style:normal;font-size:clamp(10px,2.3vw,17px);letter-spacing:.2em;text-transform:uppercase;color:#d4f3ff;text-shadow:0 2px 5px rgba(0,0,0,.7);-webkit-animation:jsHov 2.9s ease-in-out -1.3s infinite;animation:jsHov 2.9s ease-in-out -1.3s infinite}"
      + "@-webkit-keyframes jsGlo{0%,100%{text-shadow:0 0 14px rgba(25,195,227,.75),0 0 4px rgba(25,195,227,.6),0 3px 6px rgba(0,0,0,.65)}50%{text-shadow:0 0 26px rgba(25,195,227,.95),0 0 8px rgba(120,225,245,.7),0 3px 6px rgba(0,0,0,.65)}}@keyframes jsGlo{0%,100%{text-shadow:0 0 14px rgba(25,195,227,.75),0 0 4px rgba(25,195,227,.6),0 3px 6px rgba(0,0,0,.65)}50%{text-shadow:0 0 26px rgba(25,195,227,.95),0 0 8px rgba(120,225,245,.7),0 3px 6px rgba(0,0,0,.65)}}"
      + "@-webkit-keyframes jsHov{0%,100%{-webkit-transform:scale(1)}50%{-webkit-transform:scale(1.03)}}@keyframes jsHov{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}";
    document.head.appendChild(st); };
  const IN = [{opacity: 0, filter: 'blur(10px) brightness(2.3)'}, {opacity: 1, filter: 'blur(0px) brightness(1)'}], OUT = [{opacity: 1, filter: 'blur(0px) brightness(1)'}, {opacity: 0, filter: 'blur(10px) brightness(2.3)'}];
  const EZ = 'cubic-bezier(.45,0,.55,1)';   /* the same smooth in-and-out ease as the Jump and Swipe text */
  function word2(){ J2(); clear('.jW'); clear('.qW'); const w = document.createElement('div'); w.className = 'jW'; w.innerHTML = '<b>Locked in</b><i>Focus · max</i>'; stage().appendChild(w);
    anim(w, IN, {duration: 350, easing: EZ}); setTimeout(() => { if (w.isConnected) anim(w, OUT, {duration: 350, easing: EZ}); }, 1750); setTimeout(() => w.remove(), 2150); }
  function num2(n){ J2(); clear('.jN'); clear('.jW'); const w = document.createElement('div'); w.className = 'jN'; w.innerHTML = '<b>' + n + '</b>'; stage().appendChild(w);
    anim(w, IN, {duration: 300, easing: EZ}); setTimeout(() => { if (w.isConnected) anim(w, OUT, {duration: 250, easing: EZ}); }, 730); setTimeout(() => w.remove(), 1000); }
  /* Dec 1 (editor version): option C "The eye opens" (picked from the Locked In looks page https://claude.ai/artifact/D5RCtPKdKfujm5n9imAsVr).
     Alert: the focus eye drops from the HUD eye, opens across the sky (60% of screen width), the pupil snaps tight with a shockwave ring; once it is fully open
     LOCKED IN pops in solid (game font, bold, soft glow) with a 3D jump forward and hovers; both leave together as the eye flies back up into the HUD eye.
     Countdown: a ghost of the eye blinks heavier on each number (3, 2, 1 inside the iris); LIA.end() (or 1.25 s after the 1) closes it. */
  const E3 = (() => {
    let st = {}, tm = [];
    const A3 = (e, k, o) => { try { return e.animate(k, Object.assign({fill: 'forwards', easing: 'cubic-bezier(.23,1,.32,1)'}, o || {})); } catch (_) { return null; } };
    const T3 = (ms, f) => tm.push(setTimeout(f, ms));
    const geo = () => { const u = Math.min(innerWidth, innerHeight*0.62)/100, top = innerHeight*0.15, w = 60*u, h = 33*u; return {u, top, w, h, cy: top + h/2}; };
    const mk = (cls, html, css) => { const d = document.createElement('div'); d.className = 'e3' + (cls ? ' ' + cls : ''); if (html) d.innerHTML = html; if (css) d.setAttribute('style', css); stage().appendChild(d); return d; };
    function clearAll(){ tm.forEach(clearTimeout); tm = []; stage().querySelectorAll('.e3').forEach(n => n.remove()); st = {}; }
    function home(){ const G = geo(), c = document.getElementById('eye'); let x = innerWidth/2, y = 20, s = 50/G.w;
      if (c) { const r = c.getBoundingClientRect(); if (r.width > 2) { x = r.left + r.width/2; y = r.top + r.height*20/46; s = (50*r.width/64)/G.w; } }
      return 'translate(' + (x - innerWidth/2).toFixed(1) + 'px,' + (y - G.cy).toFixed(1) + 'px) scale(' + s.toFixed(3) + ')'; }
    function mkEye(ghost){ const G = geo(); let rays = ''; for (let i = 0; i < 24; i++) { const a = i/24*Math.PI*2; rays += '<path d="M' + (100 + 14*Math.cos(a)).toFixed(1) + ' ' + (55 + 14*Math.sin(a)).toFixed(1) + 'L' + (100 + 29*Math.cos(a)).toFixed(1) + ' ' + (55 + 29*Math.sin(a)).toFixed(1) + '"/>'; }
      const g = mk('', '<div class="gb" style="position:absolute;top:0;left:0;right:0;bottom:0;-webkit-filter:drop-shadow(0 0 ' + (0.8*G.u).toFixed(1) + 'px rgba(70,190,255,.6));filter:drop-shadow(0 0 ' + (0.8*G.u).toFixed(1) + 'px rgba(70,190,255,.6))"><svg viewBox="0 0 200 110" style="display:block;width:100%"><defs><radialGradient id="e3irg"><stop offset="0" stop-color="#bff0ff"/><stop offset=".55" stop-color="#46beff"/><stop offset="1" stop-color="#0a4f8a"/></radialGradient></defs><g stroke="#9fe0ff" stroke-width=".7" opacity=".55">' + rays + '</g><circle cx="100" cy="55" r="31" fill="url(#e3irg)" opacity=".9"/><circle cx="100" cy="55" r="31" fill="none" stroke="#e9fbff" stroke-width="1.2"/></svg>'
        + '<div class="pp" style="position:absolute;left:44.5%;top:40%;width:11%;height:20%;border-radius:50%;background:#020c18;box-shadow:0 0 0 ' + (0.3*G.u).toFixed(1) + 'px rgba(2,12,24,.4)"></div>'
        + '<div class="gn" style="position:absolute;left:0;right:0;top:50%;margin-top:-' + (4.05*G.u).toFixed(1) + 'px;text-align:center;font:700 ' + (8.1*G.u).toFixed(1) + 'px/1 Syncopate,sans-serif;color:#fff;text-shadow:0 0 ' + (1.6*G.u).toFixed(1) + 'px #46beff,0 0 1px #000"></div></div>'
        + '<div class="gl" style="position:absolute;top:0;left:0;right:0;bottom:0"><svg viewBox="0 0 200 110" style="display:block;width:100%;overflow:visible"><path d="M6 55Q100 -22 194 55Q100 132 6 55Z" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>',
        'position:absolute;left:50%;top:' + G.top.toFixed(1) + 'px;width:' + G.w.toFixed(1) + 'px;height:' + G.h.toFixed(1) + 'px;margin-left:-' + (G.w/2).toFixed(1) + 'px' + (ghost ? ';opacity:.6' : ''));
      st.eye = g; st.o = 0.04; open(0.04, 0); return g; }
    function open(o, ms, delay){ const g = st.eye; if (!g) return; const o0 = st.o, ce = x => 'ellipse(47% ' + (35*x).toFixed(1) + '% at 50% 50%)', opt = {duration: ms || 1, delay: delay || 0, easing: 'cubic-bezier(.4,0,.2,1)'};
      A3(g.querySelector('.gb'), [{clipPath: ce(o0), webkitClipPath: ce(o0)}, {clipPath: ce(o), webkitClipPath: ce(o)}], opt);
      A3(g.querySelector('.gl'), [{transform: 'scaleY(' + o0 + ')'}, {transform: 'scaleY(' + o + ')'}], opt); st.o = o; }
    function dim(v, ms){ if (!st.dm) st.dm = mk('', '', 'position:absolute;top:0;left:0;right:0;bottom:0;background:radial-gradient(ellipse at 50% 25%,rgba(2,10,24,.35),rgba(1,4,12,.72));opacity:0'); A3(st.dm, [{opacity: st.dv || 0}, {opacity: v}], {duration: ms}); st.dv = v; }
    function word(){ clearAll(); clear('.jW'); clear('.jN'); clear('.qW'); clear('.qN'); const G = geo(), u = G.u; dim(1, 260); const g = mkEye(false), H = home();
      A3(g, [{transform: H, opacity: 0}, {opacity: 1, offset: .25}, {transform: 'translate(0,0) scale(1)', opacity: 1}], {duration: 430, easing: 'cubic-bezier(.2,.9,.2,1)'});
      open(1, 320, 380);
      A3(g.querySelector('.gb svg'), [{filter: 'brightness(2.2)'}, {filter: 'brightness(1)'}], {duration: 500, delay: 500});
      const t = mk('', 'LOCKED IN<span style="display:block;margin-top:1em;font-weight:700;font-size:.3em;letter-spacing:.38em;margin-right:-.38em;color:#bfeaff;-webkit-text-stroke:.06em #bfeaff">FOCUS · MAX</span>',
        'position:absolute;left:0;right:0;top:' + (G.top + G.h + innerHeight*0.035).toFixed(1) + 'px;text-align:center;white-space:nowrap;font:700 ' + (6.6*u).toFixed(1) + 'px/1 Syncopate,sans-serif;letter-spacing:.01em;color:#fff;-webkit-text-stroke:.03em #fff;text-shadow:none;opacity:0');
      A3(t, [{opacity: 0}, {opacity: 1}], {duration: 140, delay: 700, fill: 'both', easing: 'linear'});
      A3(t, [{textShadow: '0 0 0 rgba(70,190,255,0),0 0 0 rgba(0,0,0,0)'}, {textShadow: '0 0 .22em rgba(70,190,255,.4),0 .16em .28em rgba(0,0,0,.6)'}], {duration: 260, delay: 700, easing: 'cubic-bezier(.4,0,.2,1)'});
      T3(700, () => { const P = 'perspective(420px) ';
        A3(t, [{transform: P + 'translateZ(0) rotateX(0deg)'}, {transform: P + 'translateZ(70px) rotateX(-13deg)', offset: .3}, {transform: P + 'translateZ(28px) rotateX(5deg)', offset: .62}, {transform: P + 'translateZ(40px) rotateX(-1deg)', offset: .82}, {transform: P + 'translateZ(36px) rotateX(0deg)'}], {duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)'});
        const e = t.cloneNode(true); e.style.color = 'transparent'; e.style.textShadow = 'none'; e.style.webkitTextStroke = '.025em rgba(160,225,255,.8)'; e.style.opacity = 1; e.querySelector('span').style.opacity = 0; stage().appendChild(e);
        A3(e, [{transform: 'scale(1)', opacity: .7}, {transform: 'scale(1.28)', opacity: 0}], {duration: 460, easing: 'cubic-bezier(.1,.7,.3,1)'}); T3(480, () => e.remove()); });
      T3(830, () => { A3(g.querySelector('.pp'), [{transform: 'scale(1)'}, {transform: 'scale(.4)'}], {duration: 170, easing: 'cubic-bezier(.3,1.5,.5,1)'});
        const d = 0.282*G.w, r = mk('', '', 'position:absolute;left:50%;top:' + G.cy.toFixed(1) + 'px;width:' + d.toFixed(1) + 'px;height:' + d.toFixed(1) + 'px;margin:-' + (d/2).toFixed(1) + 'px 0 0 -' + (d/2).toFixed(1) + 'px;border-radius:50%;border:' + (0.3*u).toFixed(1) + 'px solid #9fe3ff;box-shadow:0 0 ' + u.toFixed(1) + 'px #46beff,inset 0 0 ' + u.toFixed(1) + 'px #46beff;-webkit-box-sizing:border-box;box-sizing:border-box');
        A3(r, [{transform: 'scale(.3)', opacity: 1}, {transform: 'scale(5)', opacity: 0}], {duration: 650, easing: 'cubic-bezier(.1,.7,.3,1)'}); T3(700, () => r.remove()); });
      T3(1800, () => { A3(g, [{transform: 'translate(0,0) scale(1)', opacity: 1}, {transform: home(), opacity: 0}], {duration: 400, easing: 'cubic-bezier(.6,0,.4,1)'}); A3(t, [{opacity: 1}, {opacity: 0, filter: 'blur(8px)'}], {duration: 380, easing: 'ease-in'}); dim(0, 400); });
      T3(2190, () => { const c = document.getElementById('eye'); if (c) A3(c, [{transform: 'scale(1.6)'}, {transform: 'scale(1)'}], {duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'none'}); clearAll(); });
    }
    function num(n){ const k = Math.max(1, Math.min(3, 4 - n)), o = [0, .78, .45, .17][k];
      if (!st.eye || st.home) { clearAll(); dim(.55, 300); const g = mkEye(true); g.querySelector('.pp').style.opacity = 0; A3(g, [{opacity: 0}, {opacity: .6}], {duration: 250}); open(1, 1); }
      const gn = st.eye.querySelector('.gn'); open(.03, 110); T3(120, () => { gn.textContent = n; open(o, 260); });
      if (n <= 1) T3(1250, end); }
    function end(){ if (!st.eye) return; const g = st.eye; open(0, 220); A3(g, [{opacity: .6}, {opacity: 0}], {duration: 300, delay: 200}); dim(0, 450); st.eye = null; T3(560, clearAll); }
    return {word, num, end};
  })();
  function end(){}   /* (nothing at the end) */
  return {word: () => window.__NEW ? E3.word() : word(), num: n => window.__NEW ? E3.num(n) : num(n), end: () => { if (window.__NEW) E3.end(); else end(); }}; })(); window.__LIA = LIA;
function drawEye(dt){   /* focus as an eye: squinting when focus is low, opening as it fills, wide open and glowing Naje's Locked In blue at 100 */
  const cvE = document.getElementById('eye'), dpr = Math.min(3, window.devicePixelRatio || 1), W = 64, H = 46;
  if (cvE.width !== W*dpr) { cvE.width = W*dpr; cvE.height = H*dpr; }
  const g = cvE.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const lock = S.boost > 0, f = Math.max(0, Math.min(100, S.focus || 0))/100, t = performance.now()/1000;
  const want = lock ? 1 : 0.2 + 0.62*f; EYE.o += (want - EYE.o)*Math.min(1, dt*(lock ? 14 : 6));
  EYE.c += ((lock ? 1 : 0) - EYE.c)*Math.min(1, dt*8);
  EYE.blink -= dt; if (EYE.blink <= 0) { EYE.bt = 0.16; EYE.blink = 2.6 + Math.random()*3; } EYE.bt = Math.max(0, EYE.bt - dt);
  const bl = lock ? 1 : 1 - Math.sin(Math.min(1, EYE.bt/0.16)*Math.PI)*0.9, o = Math.max(0.06, EYE.o*bl), hw = 25, hh = 15*o + (lock ? Math.sin(t*9)*0.5 : 0), cx = W/2, cy = 20;
  const lid = () => { g.beginPath(); g.moveTo(cx - hw, cy); g.quadraticCurveTo(cx, cy - hh*2, cx + hw, cy); g.quadraticCurveTo(cx, cy + hh*2, cx - hw, cy); g.closePath(); };
  const col = `rgb(${Math.round(255 - 185*EYE.c)},${Math.round(255 - 65*EYE.c)},255)`, pulse = 0.7 + 0.3*Math.sin(t*10);
  g.save(); lid(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(); g.clip();
  const ir = 8.5, ix = cx + (lock ? 0 : Math.sin(t*0.7)*2.2);
  if (lock) { g.shadowColor = `rgba(70,190,255,${pulse})`; g.shadowBlur = 10; }
  g.beginPath(); g.arc(ix, cy, ir, 0, Math.PI*2); g.fillStyle = lock ? 'rgb(70,190,255)' : `rgba(255,255,255,${0.55 + 0.45*f})`; g.fill(); g.shadowBlur = 0;
  g.beginPath(); g.arc(ix, cy, lock ? 3 : 3.8, 0, Math.PI*2); g.fillStyle = '#04121c'; g.fill();
  g.beginPath(); g.arc(ix - 2.6, cy - 2.6, 1.3, 0, Math.PI*2); g.fillStyle = '#fff'; g.fill();
  g.restore();
  g.save(); if (lock) { g.shadowColor = `rgba(70,190,255,${pulse})`; g.shadowBlur = 9; } else if (f > 0.8) { g.shadowColor = 'rgba(255,255,255,.7)'; g.shadowBlur = 6*(f - 0.8)/0.2; }
  lid(); g.lineWidth = 2; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(); if (lock) g.stroke(); g.restore();
  /* thin line under the eye: how full focus is, or how much Locked In time is left */
  const bw = 44, bx = cx - bw/2, by = 41, k = lock ? S.boost/BOOST_T : f;
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(bx, by, bw, 2); g.fillStyle = lock ? 'rgb(70,190,255)' : '#fff'; g.fillRect(bx, by, bw*k, 2);
}
/* ---- the shoe bar is painted like the sneaker's own leather: clean white, then scuffed, then stained, then caked in dirt ----
   Everything is worked out from how worn the bar is (0 = fresh, 1 = ruined), so the same wear always looks the same:
   - scuffs are individual marks (hairline scratches, scrapes, black rubber streaks, gouges, cracks); each one shows up at its own point and stays
   - stains and mud grow outward from fixed spots (a noise map with a falling threshold), with a darker dried ring at their edges, heaviest along the bottom */
const SHOE = {disp: 100, drawn: -1, W: 0, H: 0, N: null, marks: null, tex: null, img: null};
function shoeBuild(W, H){
  let a = 20261116; const R = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
  const G = 64, grid = new Float32Array(G*G); for (let i = 0; i < G*G; i++) grid[i] = R();
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy), g = (i, j) => grid[((j % G + G) % G)*G + ((i % G + G) % G)];
    return (g(xi, yi)*(1 - sx) + g(xi + 1, yi)*sx)*(1 - sy) + (g(xi, yi + 1)*(1 - sx) + g(xi + 1, yi + 1)*sx)*sy; };
  const fbm = (x, y, o) => { let v = 0, am = 0.5, n = 0; for (let i = 0; i < o; i++) { v += vn(x, y)*am; n += am; x = x*2.03 + 11.7; y = y*2.03 + 5.3; am *= 0.5; } return v/n; };
  const N1 = new Float32Array(W*H), N2 = new Float32Array(W*H), N3 = new Float32Array(W*H), N4 = new Float32Array(W*H), N5 = new Float32Array(W*H), ar = W/H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x/H, v = y/H, i = y*W + x, ends = Math.pow(Math.abs(u/ar - 0.5)*2, 3)*0.08;
    N1[i] = fbm(u*0.75 + 3.1, v*1.1 + 7.7, 4) + 0.10*(v - 0.5);                 /* broad yellow-tan staining */
    N2[i] = fbm(u*1.7 + 19.3, v*2.2 + 2.2, 4) + 0.26*(v - 0.5) + ends;          /* mud: clings to the bottom edge and the ends */
    N3[i] = fbm(u*7 + 5.5, v*7 + 1.5, 3);                                        /* fine grain */
    N4[i] = R();                                                                 /* single-pixel grit */
    N5[i] = fbm(u*1.1 + 41.2, v*1.6 + 13.9, 3) + 0.08*(v - 0.5); }               /* where grubby smudges gather */
  const marks = [], mk = (n, type, t0, t1) => { for (let i = 0; i < n; i++) marks.push({type, th: t0 + (t1 - t0)*R(), x: R(), y: 0.12 + 0.76*R(), len: R(), ang: (R() - 0.5), bend: (R() - 0.5), k: R(), k2: R()}); };
  mk(36, 'hair', 0.03, 0.6); mk(9, 'scrape', 0.14, 0.7); mk(9, 'rubber', 0.26, 0.85); mk(8, 'gouge', 0.42, 0.9); mk(7, 'crack', 0.66, 0.96);
  marks.sort((p, q) => p.th - q.th);
  const tex = document.createElement('canvas'); tex.width = W; tex.height = H;
  Object.assign(SHOE, {W, H, N: [N1, N2, N3, N4, N5], marks, tex, img: tex.getContext('2d').createImageData(W, H), drawn: -1});
}
function shoePaint(wear){
  const {W, H, N: [N1, N2, N3, N4, N5], marks, tex, img} = SHOE, g = tex.getContext('2d'), D = img.data, ss = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0)/(e1 - e0))); return t*t*(3 - 2*t); };
  const tint = ss(0.06, 0.9, wear), e1 = 1.06 - 0.72*ss(0.26, 0.85, wear), e2 = 1.1 - 0.72*ss(0.46, 0.98, wear), spk = ss(0.1, 0.6, wear), sT = 0.984 - 0.06*wear, e5 = 1.0 - 0.52*ss(0.1, 0.6, wear), flat = 1 - 0.55*wear;
  for (let y = 0, i = 0; y < H; y++) { const v = y/(H - 1), shade = 1 - (0.11*ss(0.42, 1, v) + 0.05*ss(0.14, 0, v))*flat;   /* soft roundness: a touch darker at the very top and toward the bottom, flattening out as the shine wears off */
    for (let x = 0; x < W; x++, i++) { const n1 = N1[i], n2 = N2[i], n3 = N3[i], un = 1 - 0.09*tint*(n3 - 0.5)*2;
      let r = (255 - 34*tint)*shade*un, gg = (255 - 42*tint)*shade*un, b = (255 - 62*tint)*shade*un;                         /* white leather going dingy */
      const a5 = ss(e5 - 0.14, e5 + 0.14, N5[i])*0.3*(0.6 + 0.8*n3); r += (150 - r)*a5; gg += (142 - gg)*a5; b += (130 - b)*a5;   /* grubby grey-brown smudges, soft-edged */
      const a1 = ss(e1 - 0.11, e1 + 0.11, n1)*0.85; r *= 1 - 0.17*a1; gg *= 1 - 0.27*a1; b *= 1 - 0.48*a1;                   /* stain soaks in */
      const sp = (N4[i] > sT ? 1 : 0)*spk*ss(0.4, 0.6, n3)*0.4; r += (84 - r)*sp; gg += (74 - gg)*sp; b += (62 - b)*sp;      /* grit: single specks, clustered */
      const a2 = ss(e2 - 0.045, e2 + 0.045, n2), ring = a2*(1 - ss(e2 + 0.01, e2 + 0.1, n2)), m = 0.72 + 0.56*n3, k = a2*0.94;   /* mud, thicker toward the middle of each patch, with a darker dried rim */
      r += (118*m - r)*k; gg += (79*m - gg)*k; b += (52*m - b)*k; const rd = 1 - 0.22*ring; r *= rd; gg *= rd; b *= rd;
      const j = i*4; D[j] = r; D[j + 1] = gg; D[j + 2] = b; D[j + 3] = 255; } }
  g.putImageData(img, 0, 0);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const q of marks) { if (q.th > wear) break; const al = Math.min(1, (wear - q.th)/0.05), x = q.x*W, y = q.y*H;
    const line = (x0, y0, len, ang, bend, w, col, a) => { const x1 = x0 + Math.cos(ang)*len, y1 = y0 + Math.sin(ang)*len, mx = (x0 + x1)/2 - Math.sin(ang)*bend, my = (y0 + y1)/2 + Math.cos(ang)*bend;
      const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.18, `rgba(${col},${a})`); gr.addColorStop(0.75, `rgba(${col},${a*0.8})`); gr.addColorStop(1, `rgba(${col},0)`);   /* every mark fades in and out along its length, like a real drag mark */
      g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke(); };
    if (q.type === 'hair') line(x, y, H*(0.5 + q.len*1.9), q.ang*0.5, q.bend*H*0.25, Math.max(0.6, H*0.026), '104,102,108', 0.42*al);
    else if (q.type === 'scrape') { const n = 3 + Math.floor(q.k*3); for (let i = 0; i < n; i++) line(x + i*H*0.05*(q.k2 - 0.5), y + (i - n/2)*H*0.055, H*(0.5 + q.len*1.4)*(0.6 + 0.4*((i*0.37 + q.k) % 1)), q.ang*0.35, q.bend*H*0.12, Math.max(0.6, H*0.024), '96,92,96', 0.36*al); }
    else if (q.type === 'rubber') { g.shadowColor = `rgba(30,28,30,${0.35*al})`; g.shadowBlur = H*0.08; line(x, y, H*(0.4 + q.len*1.1), q.ang*0.6, q.bend*H*0.3, H*(0.05 + q.k*0.07), '44,42,44', 0.4*al); g.shadowBlur = 0; }
    else if (q.type === 'gouge') { const L2 = H*(0.35 + q.len*0.9), an = q.ang*0.7; line(x, y + H*0.035, L2, an, q.bend*H*0.1, Math.max(0.7, H*0.03), '255,255,255', 0.55*al); line(x, y, L2, an, q.bend*H*0.1, Math.max(0.8, H*0.04), '52,44,40', 0.75*al); }   /* a cut: dark groove with a pale lip under it */
    else { let cx2 = x, cy = q.k < 0.5 ? 0 : H, dir = q.k < 0.5 ? 1 : -1; g.strokeStyle = `rgba(48,36,26,${0.75*al})`; g.lineWidth = Math.max(0.7, H*0.03); g.beginPath(); g.moveTo(cx2, cy);   /* a crack creeping in from an edge, with a little branch */
      const segs = 3 + Math.floor(q.k2*3); for (let i = 0; i < segs; i++) { cx2 += H*(0.12 + 0.2*((q.len*7.3 + i*0.61) % 1))*(i % 2 ? -1 : 1.6)*(q.ang > 0 ? 1 : -1); cy += dir*H*(0.1 + 0.12*((q.bend*3.1 + 0.5 + i*0.37) % 1 + 1) % 1 + 0.06); g.lineTo(cx2, cy); if (i === 1) { g.lineTo(cx2 + H*0.22*(q.ang > 0 ? -1 : 1), cy + dir*H*0.07); g.moveTo(cx2, cy); } }
      g.stroke(); } }
}
function drawShoeBar(c, dt){
  const cv2 = document.getElementById('gKicks'), dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.round(cv2.clientWidth*dpr), H = Math.round(cv2.clientHeight*dpr); if (W < 4 || H < 2) return;
  if (cv2.width !== W || cv2.height !== H) { cv2.width = W; cv2.height = H; shoeBuild(W, H); }
  const d = c - SHOE.disp; SHOE.disp = Math.abs(d) < 0.15 ? c : SHOE.disp + d*Math.min(1, dt*9);   /* the bar eases to its new length instead of snapping */
  const v = Math.round(SHOE.disp*4)/4; if (v === SHOE.drawn) return; SHOE.drawn = v;
  shoePaint(1 - v/100); const g = cv2.getContext('2d'), fw = Math.round(W*v/100); g.clearRect(0, 0, W, H); if (fw > 0) { g.drawImage(SHOE.tex, 0, 0, fw, H, 0, 0, fw, H); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(fw - Math.max(1, dpr*0.5), 0, Math.max(1, dpr*0.5), H); }
}
function updateHud(dt = 0.016){
  NPH.k = NPH.want > NPH.k ? Math.min(NPH.want, NPH.k + dt/0.66) : Math.max(NPH.want, NPH.k - dt/0.52);   /* half speed (skippable) */
  const demo = L.tutorial && TUT.barDemo ? 4 + 96*(0.5 + 0.5*Math.cos((performance.now() - TUT.barDemo)/1000*Math.PI*2/6.5)) : null;   /* tutorial: the bar runs down through every stage of wear and back up, on a loop */
  const c = demo != null ? demo : Math.max(0, Math.min(100, Math.round(S.cond ?? 100))), sh = document.getElementById('shoe'); if (demo != null) { SHOE.disp = demo; EYE.lastC = demo; const qk = Math.floor((performance.now() - TUT.barDemo)/3250); if (qk !== TUT.bdK) { TUT.bdK = qk; if (window.__skfx) window.__skfx.play(qk % 2 ? 'tqup' : 'tqdn'); } } else TUT.bdK = null;   /* Nov 25: D7 as the quality drains, U7 as it comes back */
  drawShoeBar(c, dt);
  sh.classList.toggle('low', c < 25);
  if (demo == null && c < EYE.lastC - 0.5) { sh.classList.remove('hit'); void sh.offsetWidth; sh.classList.add('hit'); } EYE.lastC = c;
  drawEye(dt); bossHud(); chaseHud();
  document.body.classList.toggle('cine', !!(S.end && S.end.phase !== 'walkin'));
  const pr = Math.max(0, Math.min(1, (S.x - START_X)/(END_X - START_X))); document.getElementById('trk').style.width = pr*100 + '%';
  /* cash: only on screen in the close-up; it counts up or down when the buyer reacts */
  const n = document.getElementById('cashN'); let v = Math.round(S.funds || 0), cls = '';
  if (CASHA) { const u = Math.min(1, (performance.now() - CASHA.t0)/900), e = 1 - Math.pow(1 - u, 3); v = Math.round(CASHA.from + (CASHA.to - CASHA.from)*e); cls = u < 1 ? (CASHA.d < 0 ? 'dn' : 'up') : ''; }
  const txt = '$' + v; if (n.textContent !== txt) n.textContent = txt; if (n.className !== cls) n.className = cls;
}

// ================= meteor craters, floating sidewalk squares, fireball demon, hoop checkpoints =================
const EDGE = {w: 470, h: 470, top: 333.1, lip: 380.6, fade: 26, k: 'edge', lipR: null, kR: null, grid: 0, holeL: null, holeR: null};          // broken street edge (world units): road goes all the way down, only the break shows rock
const SQ = 1.85, SLAB = { sl1: {w: 102.6*SQ, h: 79.4*SQ, sx: 51.1*SQ, sy: 16.4*SQ}, sl2: {w: 100*SQ, h: 64.3*SQ, sx: 50.2*SQ, sy: 14.0*SQ} };
SLAB.cr1 = SLAB.cr2 = SLAB.cr3 = SLAB.sl1; for (const p of ['t_', 's_']) { for (const k of ['sl1', 'cr1', 'cr2', 'cr3']) SLAB[p + k] = SLAB.sl1; SLAB[p + 'sl2'] = SLAB.sl2; }
SLAB.sl_long = {w: 560, h: 560*252/1100, sx: 280, sy: 24, hw: 236}; SLAB.t_slL = SLAB.s_slL = {w: 100*SQ*864/312, h: 64.3*SQ, sx: 100*SQ*864/312/2, sy: 14.0*SQ, hw: 236}; { const w = 102.6*SQ*1005/360; SLAB.nL = {w, h: w*272/1005, sx: w/2, sy: 0.155*102.6*SQ, hw: 236}; }
{ const w = 102.6*SQ; SLAB.n1 = SLAB.nc1 = SLAB.nc2 = SLAB.nc3 = {w, h: 0.756*w, sx: 0.496*w, sy: 0.155*w}; }
{ const w = 186; SLAB.r_sl1 = SLAB.r_sl2 = SLAB.r_cr2 = {w, h: w*146/300, sx: w/2, sy: 0.19*w*146/300}; SLAB.r_cr3 = {w, h: w*152/300, sx: w/2, sy: 0.19*w*146/300 + 4}; }   /* Riverwalk pavers */
SLAB.r_slL = {w: 500, h: 500*119/900, sx: 250, sy: 0.2*500*119/900, hw: 236};
for (const k of ['sl1', 'sl2', 'cr2', 'cr3', 'slL']) SLAB['bu_' + k] = SLAB['r_' + k];   /* Busch: the same shapes as the Riverwalk pieces, in pink sandstone */
/* long crumbling slabs, one sheet per setting: phases 1-5 (Riverwalk has 4). All phases share the first one's surface line */
const LCR_H = {bulc: [79, 88, 109, 135], rlc: [79, 88, 109, 135], slc: [78, 78, 92, 105, 104], tlc: [74, 74, 91, 102, 118], dlc: [118, 119, 144, 151, 227]};
for (const pre in LCR_H) LCR_H[pre].forEach((h, i) => { const w = 500, k = w/820; SLAB[pre + (i + 1)] = {w, h: h*k, sx: w/2, sy: LCR_H[pre][0]*k*(pre === 'dlc' ? 0.3 : 0.26), hw: 236}; });
