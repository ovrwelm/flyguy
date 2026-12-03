function runNext(){   /* on to the next level of the run: new world, the next time of day, a notch harder */ window.__koMus = null; window.__koCut = 1;   /* Nov 25: V4 stops the moment you hit Next */
  const el = document.getElementById('result');
  if (el.dataset.over) { startRun(0); LV = -1; } else { GAME.fcarry = S.boost > 0 ? 50 : Math.round(S.focus);   /* focus rides into the next level (Locked In doesn't) */ GAME.steps += Math.max(0, Math.round((S.maxX - START_X)/60)); GAME.kills = (GAME.kills || 0) + (S.kills || 0); S.kills = 0; if (GAME.n === GAME.nextBoss) GAME.nextBoss = window.__NEW ? GAME.n + 3 + Math.floor(Math.random()*3) : GAME.n + ECO.bossGap[0] + Math.floor(Math.random()*(ECO.bossGap[1] - ECO.bossGap[0] + 1));   /* Dec 1 (editor version): then every 3 to 5 levels */ GAME.n++; runSync(); }
  const pk = runPick(), th = LEVELS[pk.lv].theme || 'day'; GAME.todWant = pk.c; TOD_PICK = pk.c; PICK_BUYER = SALE_JUMP = null;
  const f = document.getElementById('fade'); f.style.transition = 'opacity .35s ease'; f.style.display = 'block'; f.style.opacity = 0; requestAnimationFrame(() => { f.style.opacity = 1; });
  const load = TOD_SETS[th] ? Promise.race([todLoad(th, pk.c), new Promise(r => setTimeout(r, 15000))]) : Promise.resolve();
  Promise.all([load, new Promise(r => setTimeout(r, 380))]).then(() => { el.style.display = 'none'; fadeToLevel(pk.lv); });
}
// stand-in toothbrush + baking soda art until the real one arrives
function makeBrushPlaceholder(){
  const c = document.createElement('canvas'); c.width = 220; c.height = 220; const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#111';
  g.fillStyle = '#ff7a1a'; g.beginPath(); g.roundRect(50, 60, 110, 130, 12); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(64, 92, 82, 50, 8); g.fill(); g.lineWidth = 4; g.stroke();
  g.fillStyle = '#d63031'; g.beginPath(); g.arc(105, 117, 16, 0, 7); g.fill(); g.stroke();
  g.save(); g.translate(110, 120); g.rotate(-0.75); g.fillStyle = '#4fb6ff'; g.lineWidth = 6; g.beginPath(); g.roundRect(-14, -10, 140, 20, 10); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-10, -40, 44, 32, 6); g.fill(); g.stroke(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(40 + Math.random()*60, 20 + Math.random()*50, 4 + Math.random()*5, 0, 7); g.fill(); }
  return c;
}
window.__kvShot = (ph, walking) => { const oc = document.createElement('canvas'); oc.width = 700; oc.height = 1100; const real = ctx, keep = CUST; let u;
  try { ctx = oc.getContext('2d'); ctx.fillStyle = '#6b5a7a'; ctx.fillRect(0, 0, 700, 1100); const zk = window.__kvZ || 9; ctx.setTransform(zk, 0, 0, zk, 350 - zk*500, 1080 - zk*GROUND_Y + (window.__kvY||0));
    CUST = {x: 500, ph, walking, wk: walking ? 1 : 0}; drawCustomer(0); u = oc.toDataURL(); } finally { ctx = real; CUST = keep; } return u; };
window.__custObj = () => CUST;
window.__cust = () => CUST && {x: CUST.x - (S.camX ?? 0), s: VIEW.scale, top: VIEW.top};
window.__todT = {set: c => { TOD_PICK = c; }, load: (t, c) => todLoad(t, c), now: () => TOD_NOW};
window.__setImg = (k, i) => { img[k] = i; }; window.__imgK = k => img[k] && [img[k].src ? img[k].src.slice(0, 60) : 'canvas', img[k].width, img[k].height]; window.__kk = () => kicksKey(S.cond); window.__setTod = c => { TOD_PICK = c; }; window.__todNow = () => TOD_NOW; window.__todLoad = (n, c) => todLoad(n, c); window.__TUT = TUT; window.__PHONE = NPH; window.__showResult = e => showResult(e); window.__pop = (s, c, dy) => fx.push({k: 'txt', x: S.x, y: GROUND_Y - 230 + (dy || 0), t: 0, s, c}); window.__spawnThief = spawnThief; window.__GAME = GAME; window.__ECO = ECO; window.__panel = o => showPanel(o); window.__T = {S, forceBuyer: n => { BUYER_DECK = [BUYERS.find(b => b.buyer === n)]; LV = -1; }, setupLevel, beginLevel: i => beginLevel(i), gaps: () => gaps, keys, imgs: img, dem: () => demons, items: () => items, bolts: () => bolts, hoops: () => hoops.map(h => Math.round(h.x)), rooms: () => gaps.map(g => [Math.round(g.x0), Math.round(g.x1), g.rooms.join('+')]), dropAt: t => { S.drop = {t, freeze: true, hit: true, hit2: true}; }, vw: () => viewWNow, lv: () => [LV, L.name, L.buyer, THEME === THEMES.thrift, END_X]};
window.__lvl = () => ({x: S.x, end: END_X, t: S.timeLeft, cond: S.cond, focus: S.focus, boost: S.boost, bubble: !!S.bubble, phase: S.end && S.end.phase});
window.__dbg = {tur: () => demons.filter(d => d.turret).map(d => { const C = CONTACT.punch, B = BOX.air; return {st: d.state, hp: d.hp, dx: Math.round(d.x - S.x), cx: Math.round(C.dx), cy: Math.round(S.y + C.dy), box: [B.y0 + d.dy - 48, B.y1 + d.dy + 48], atk: S.atk, type: S.atkType}; }), bubble: () => { S.focus = 0; startBubble(); }, hurt: () => { S.inv = 0; hurtPlayer({type: 'air'}); }, endX: () => END_X};
window.__start = () => { document.getElementById('intro').style.display = 'none'; window.homeOff && homeOff(); S.started = true; };

// "NEXT UP" card at the start of each level (styled after an item-obtained window): header bar, shoe swoops in, gold flash, "Deliver to ___"
let NEXTUP = null; const BUB = {line: null, t0: 0, out: null}; const NU_SEEN = {}; window.__nu = v => { if (NEXTUP) NEXTUP.t = v; };
cv.addEventListener('pointerdown', () => { if (NEXTUP && NEXTUP.t > 0.15 && !NEXTUP.out) NEXTUP.out = NEXTUP.t; });
addEventListener('pointerdown', () => { const C = CHS; if (!C || !C.on || C.st !== 'won' || !C.ko) return;   /* Nov 25: the chase ending is tap-to-skip, wherever you tap */
  if (NEXTUP) { if (NEXTUP.t > 0.15 && !NEXTUP.out) NEXTUP.out = NEXTUP.t; return; }   /* the reward shoes card */
  const ko = C.ko; if (ko.ph !== 'stop' || !ko.items.length) return;
  for (const it of ko.items) if (!it.got) { it.got = true; ko.got++; if (it.k === 'prize') { NEXTUP = {t: 0, prize: true}; GAME.prizeNext = true; } }   /* every shoe lands in his hands at once */
  if (!NEXTUP) ko.endT = Math.max(ko.endT, 1.31); }, true);   // tap to skip
function drawNextUp(rdt){ if (NEXTUP && !NEXTUP.snd) { NEXTUP.snd = 1; if (NEXTUP.prize && window.__skfx) window.__skfx.play('sitem'); }   /* Nov 25: the shoe card's shimmer (Nov 26: removed from the regular NEXT UP card; the Special Edition prize card keeps it) */
  const N = NEXTUP; if (!N) return;
  N.t += rdt; const t = N.t;
  if (!N.out && t > 4.2) N.out = t;
  const fo = N.out ? Math.min(1, (t - N.out)/0.35) : 0;
  if (fo >= 1) { NEXTUP = null; return; }
  const W = cv.width, H = cv.height, cl = v => Math.max(0, Math.min(1, v)), eo = v => 1 - Math.pow(1 - cl(v), 3);
  const u = Math.min(W/580, H/640), A = 1 - fo;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = `rgba(0,0,0,${0.78*eo(t/0.3)*A})`; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = A;
  const cx = W/2, top = H*0.5 - 228*u;
  // header bar: thin silver line with slanted ends, dark band
  const hb = eo((t - 0.05)/0.35), bw = 460*u*(0.7 + 0.3*hb), bh = (N.prize ? 64 : 36)*u;   /* Nov 25: regular pairs have no name line, so the band is just tall enough for NEXT UP and its gold line */
  ctx.save(); ctx.globalAlpha = A*hb;
  const g0 = ctx.createLinearGradient(0, top, 0, top + bh); g0.addColorStop(0, 'rgba(40,40,40,.95)'); g0.addColorStop(1, 'rgba(0,0,0,.6)');
  ctx.fillStyle = g0; ctx.beginPath(); ctx.moveTo(cx - bw/2 - 22*u, top + bh); ctx.lineTo(cx - bw/2, top); ctx.lineTo(cx + bw/2, top); ctx.lineTo(cx + bw/2 + 22*u, top + bh*0.55); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 2.2*u; ctx.beginPath(); ctx.moveTo(cx - bw/2 - 26*u, top + 22*u); ctx.lineTo(cx - bw/2, top); ctx.lineTo(cx + bw/2, top); ctx.lineTo(cx + bw/2 + 26*u, top + 22*u); ctx.stroke();
  // NEXT UP (gold italic) + gold rule, then shoe name
  const ta = eo((t - 0.2)/0.3);
  ctx.globalAlpha = A*ta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const PZ = N.prize, SH = PZ ? PRIZE : L.shoe; ctx.font = `italic 900 ${17*u}px system-ui`; ctx.fillStyle = PZ ? '#cfe3ff' : '#ffc61a'; ctx.fillText(PZ ? 'SPECIAL EDITION' : 'NEXT UP', cx, top + 15*u);
  const gl = ctx.createLinearGradient(cx - 150*u, 0, cx + 150*u, 0); gl.addColorStop(0, 'rgba(255,190,30,0)'); gl.addColorStop(0.5, '#ffbe1e'); gl.addColorStop(1, 'rgba(255,190,30,0)');
  ctx.fillStyle = gl; ctx.fillRect(cx - 150*u, top + 26*u, 300*u, 2*u);
  if (PZ) { ctx.font = `600 ${19*u}px system-ui`; ctx.fillStyle = '#f2f2f2'; ctx.fillText(SH.name, cx, top + 46*u); }   /* Nov 25: only the special edition pair is named */
  ctx.restore();
  // item window: silver top edge, dark inside
  const wt = top + bh + 14*u, ww = 300*u, wh = 290*u, wa = eo((t - 0.15)/0.35);
  ctx.save(); ctx.globalAlpha = A*wa;
  ctx.fillStyle = 'rgba(8,8,8,.85)'; ctx.fillRect(cx - ww/2, wt, ww, wh);
  const sg = ctx.createLinearGradient(0, wt, 0, wt + wh); sg.addColorStop(0, '#cfcfcf'); sg.addColorStop(1, 'rgba(120,120,120,0)');
  ctx.strokeStyle = sg; ctx.lineWidth = 2.5*u; ctx.beginPath(); ctx.moveTo(cx - ww/2, wt + wh); ctx.lineTo(cx - ww/2, wt); ctx.lineTo(cx + ww/2, wt); ctx.stroke();
  ctx.restore();
  // gold flash when the shoes land, settling into a soft glow
  const ft = t - 0.72, flash = ft > 0 ? Math.exp(-ft*3.2) : 0, glow = cl((t - 0.6)/0.3)*0.55 + flash*1.1;
  if (glow > 0) { ctx.save(); ctx.globalAlpha = A; ctx.globalCompositeOperation = 'lighter';
    const r = (130 + 90*flash)*u, rg = ctx.createRadialGradient(cx, wt + wh*0.52, 0, cx, wt + wh*0.52, r);
    const C0 = N.prize ? '200,225,255' : '255,200,40', C1 = N.prize ? '120,170,255' : '255,160,0'; rg.addColorStop(0, `rgba(${C0},${0.85*Math.min(1, glow)})`); rg.addColorStop(0.5, `rgba(${C1},${0.4*Math.min(1, glow)})`); rg.addColorStop(1, `rgba(${C1},0)`);
    ctx.fillStyle = rg; ctx.fillRect(cx - r, wt + wh*0.52 - r, r*2, r*2);
    if (flash > 0.05) { const sk = ctx.createLinearGradient(cx - W/2, 0, cx + W/2, 0);   // horizontal lens streak
      sk.addColorStop(0, `rgba(${C1},0)`); sk.addColorStop(0.5, `rgba(${N.prize ? '230,240,255' : '255,220,90'},${0.75*flash})`); sk.addColorStop(1, `rgba(${C1},0)`);
      ctx.fillStyle = sk; ctx.fillRect(0, wt + wh*0.52 - 9*u*(1 + flash), W, 18*u*(1 + flash)); }
    ctx.restore(); }
  // the shoes spin in from the center of the window, starting tiny and growing as they fade in
  const im = img[(N.prize ? PRIZE : L.shoe).kicks + '1'];
  if (im) { const p = eo((t - 0.25)/0.5), sc = (210*u/im.height)*(0.04 + 0.96*p);   // grows from a speck in the middle of the window while spinning into place
    ctx.save(); ctx.globalAlpha = A*cl((t - 0.25)/0.4);
    ctx.translate(cx, wt + wh*0.5 + Math.sin(t*2)*3*u*p); ctx.rotate(-2.6*(1 - p) + 0.04*Math.sin(t*1.6)*p);
    ctx.drawImage(im, -im.width*sc/2, -im.height*sc/2, im.width*sc, im.height*sc); ctx.restore(); }
  // rule + "Deliver to ___"
  const da = eo((t - 1.0)/0.4), dy = wt + wh + 26*u;
  ctx.save(); ctx.globalAlpha = A*da;
  const rl = ctx.createLinearGradient(cx - 230*u, 0, cx + 230*u, 0); rl.addColorStop(0, 'rgba(200,200,200,0)'); rl.addColorStop(0.15, '#bdbdbd'); rl.addColorStop(1, 'rgba(200,200,200,.2)');
  ctx.fillStyle = rl; ctx.fillRect(cx - 230*u, wt + wh + 4*u, 460*u, 2*u);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${21*u}px system-ui`; ctx.fillStyle = '#e8e8e8';
  ctx.fillText(N.prize ? 'Yours to keep' : 'Deliver to ' + L.buyer, cx + 20*u*(1 - da), dy);
  ctx.restore();
  ctx.restore();
}
/* Dec 1 (15:35, editor version): CHOP DETECTOR. Invisible while you play: every frame that comes late is written down with what was going on
   (the move, the level, enemies on screen, slow motion, a freeze screen) and how the time was spent: the game's own update, its drawing, or time
   lost outside the game (the phone cleaning up memory, unpacking a picture, the browser). Pictures drawn for the very first time that frame are
   named too. Pause, then tap "Chop report" to see the list and copy it. Editor version only. */
const CHOP = (() => {
  const on = !!window.__DEV, R = {log: [], n: 0, late: 0, worst: 0, iv: [], t0: 0, tm: 0, lastTs: 0, firsts: [], prevFirsts: [], startT: performance.now(), cats: {}, fa: {}, fl: {}, all: {}, lateN: {}};
  if (on) { try { const P = CanvasRenderingContext2D.prototype, di = P.drawImage, seen = new WeakSet();
    const note = im => { let s = ''; try { s = Object.keys(img).find(k => img[k] === im) || ''; } catch (_) {} if (!s) { s = (im.currentSrc || im.src || '').split('/').pop().split('?')[0]; if (/^[0-9a-f-]{30,}$/.test(s)) s = 'picture ' + (im.naturalWidth || 0) + 'x' + (im.naturalHeight || 0); } R.firsts.push(s.length > 40 ? s.slice(0, 40) : s || 'image'); };   /* (named by the game's own picture name, not the random blob id) */
    const chk = im => { if (im && !seen.has(im) && im instanceof HTMLImageElement) { seen.add(im); try { note(im); } catch (_) {} } };
    const mk = d0 => function(im, a, b, c, d, e, f, g, h){ chk(im); const n = e !== undefined ? 9 : c !== undefined ? 5 : 3; return n <= 3 ? d0.call(this, im, a, b) : n <= 5 ? d0.call(this, im, a, b, c, d) : d0.call(this, im, a, b, c, d, e, f, g, h); };   /* (no throwaway lists) */
    P.drawImage = mk(di); if (Object.prototype.hasOwnProperty.call(ctx, 'drawImage')) ctx.drawImage = mk(ctx.drawImage);   /* the main canvas has its own storm-aware drawImage: watch that one too */ } catch (_) {} }
  const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1] || 16.7; };
  const what = () => { const t = [];
    try { if (S.zip) t.push('zipline'); else if (S.lamp) t.push('pole swing'); else if (S.lampFly || S.poleFl != null) t.push('pole throw'); else if (S.hs) t.push(S.hs.dr ? 'roll' : 'handspring'); else if (S.vault) t.push('vault'); else if (S.combo) t.push('combo'); else if (S.skate) t.push(S.gnd ? 'skating' : 'skate air'); else t.push(S.gnd ? 'running' : 'jump'); } catch (_) {}
    try { if (CHS.on) t.push('chase:' + (CHS.st || '?') + (CHS.mode ? '/' + CHS.mode : '')); if (GL.on) t.push('glitch'); if (GZ) t.push('zoom'); if (CINE.blur > 0.01) t.push('cine blur'); if (CINE.spot > 0) t.push('spotlight'); if ((CHS.camZ || 0) > 0.02) t.push('chase zoom'); } catch (_) {}
    try { if (window.__jsF) t.push('freeze screen'); if (S.hitstop > 0) t.push('hit pause'); if (SLOMO.k < 0.98) t.push('slow-mo'); if (BOSS.on) t.push('boss'); if (CHS.on) t.push('Scammer chase'); if (STORM.k > 0) t.push('storm'); if (S.end) t.push('ending'); if (S.drop) t.push('drop-in'); } catch (_) {}
    try { const n = demons.filter(d => d.state !== 'dead').length; if (n) t.push(n + ' enem' + (n > 1 ? 'ies' : 'y')); } catch (_) {}
    return t.join(', '); };
  return {
    b(ts){ if (!on) return; const now = performance.now(); R.t0 = now; R.tm = 0; R.prevFirsts = R.firsts; R.firsts = [];
      if (R.lastTs) { const gap = ts - R.lastTs; R.n++; if (gap < 200) { R.iv.push(gap); if (R.iv.length > 90) R.iv.shift(); }
        if (!R.base || R.n % 30 === 0) R.base = med(R.iv); const base = R.base;   /* (worked out twice a second, not every frame) */ if (gap > Math.max(25, base*1.6) && gap < 3000 && !PAUSED && document.visibilityState === 'visible') { R.late++; R.worst = Math.max(R.worst, gap);
          const L0 = R.lastWork || {}, X = R.ext || {ms: 0}, why = X.ms > Math.max(4, base*0.4) ? 'background code' : L0.work > base*0.85 ? (L0.upd > L0.drw ? 'game update slow' : 'game drawing slow') : 'outside the game code (graphics chip painting, memory clean-up, picture unpacking)';
          R.cats[why] = (R.cats[why] || 0) + 1; for (const k of (X.names || [])) R.lateN[k] = (R.lateN[k] || 0) + 1; { const k = (L0.what || '?').split(',')[0]; R.fl[k] = (R.fl[k] || 0) + 1; }
          R.log.push({at: ((now - R.startT)/1000).toFixed(1), gap: Math.round(gap), normal: Math.round(base), upd: Math.round(L0.upd || 0), drw: Math.round(L0.drw || 0), why, what: L0.what || '', lvl: L0.lvl || '', imgs: (L0.firsts || []).slice(0, 4).join(' '), bg: X.ms > 1.5 ? Math.round(X.ms) + 'ms (' + X.top + ' ' + Math.round(X.topMs) + 'ms)' : ''}); if (R.log.length > 150) R.log.shift(); } }
      const T = window.__TM; if (T) { R.ext = {ms: T.busy, top: T.top, topMs: T.topMs, names: [...T.fired, ...T.dom]}; T.busy = 0; T.top = ''; T.topMs = 0; T.fired.clear(); T.dom.clear(); for (const k of R.ext.names) R.all[k] = (R.all[k] || 0) + 1; }
      R.lastTs = ts; },
    m(){ if (on) R.tm = performance.now(); },
    e(){ if (!on || !R.t0) return; const now = performance.now(), work = now - R.t0, upd = (R.tm || now) - R.t0, drw = R.tm ? now - R.tm : 0; let lvl = ''; try { lvl = 'L' + ((GAME && (GAME.dday || GAME.day)) || '?') + ' ' + (L.theme || L.k || ''); } catch (_) {}
      const w = what(); R.lastWork = {work, upd, drw, what: w, lvl, firsts: R.firsts.concat(R.prevFirsts)}; { const k = w.split(',')[0]; R.fa[k] = (R.fa[k] || 0) + 1; } },
    report(){ const mins = ((performance.now() - R.startT)/60000).toFixed(1), cats = Object.entries(R.cats).map(([k, v]) => '  ' + v + ' x ' + k).join('\n');
      const per = Object.keys(R.fa).sort((a, b) => (R.fl[b] || 0)/R.fa[b] - (R.fl[a] || 0)/R.fa[a]).map(k => '  ' + k + ': ' + (R.fl[k] || 0) + ' late of ' + R.fa[k] + ' frames (' + Math.round(100*(R.fl[k] || 0)/R.fa[k]) + '%)').join('\n');
      const fr = R.n || 1, sus = Object.keys(R.lateN).map(k => [k, R.lateN[k]/Math.max(1, R.late), (R.all[k] || 0)/fr]).filter(q => q[1] >= 0.15).sort((p, q) => (q[1] - q[2]) - (p[1] - p[2])).slice(0, 12).map(q => '  ' + q[0] + ': before ' + Math.round(q[1]*100) + '% of late frames (' + Math.round(q[2]*100) + '% of all frames)').join('\n');
      const rows = R.log.slice().reverse().map(r => '[' + r.at + 's] ' + r.gap + 'ms (normal ' + r.normal + ') | ' + r.what + ' | ' + r.lvl + ' | code ' + (r.upd + r.drw) + 'ms | ' + ({'game update slow': 'UPDATE', 'game drawing slow': 'DRAWING', 'background code': 'BACKGROUND'}[r.why] || 'OUTSIDE') + (r.bg ? ' | background ' + r.bg : '') + (r.imgs ? ' | first drawn: ' + r.imgs : '')).join('\n');
      return 'CHOP REPORT\n' + mins + ' min played, ' + R.n + ' frames, ' + R.late + ' late frames, worst ' + Math.round(R.worst) + 'ms\n' + (cats || '  none') + '\n(OUTSIDE = graphics chip painting, memory clean-up or picture unpacking; UPDATE / DRAWING = the game code itself; BACKGROUND = a timer or other loop between frames)' + '\n\nBy move:\n' + (per || '  none') + '\n\nHappened just before late frames (a big gap between the two numbers = suspect):\n' + (sus || '  nothing stood out') + '\n\nNewest first:\n' + (rows || '(no late frames)'); },
    clear(){ R.log = []; R.n = 0; R.late = 0; R.worst = 0; R.cats = {}; R.fa = {}; R.fl = {}; R.all = {}; R.lateN = {}; R.startT = performance.now(); },
    get count(){ return R.late; } };
})();
window.__chop = CHOP;
/* Dec 1 (17:45, editor version): the first crater of each level stalled for a moment (67-111 ms, right before the zoom-out) while its pictures (pit, rims,
   edges, the zipline cable) were unpacked the instant they first came on screen. Now, a second after each level starts, the phone unpacks every crater
   picture in the background (img.decode() works off to the side, it never blocks a frame), so they're ready before the first crater. */
const PREDEC = {L: null, t: 0, done: new WeakSet()};
function predecTick(){ if (!window.__NEW) return; if (PREDEC.L !== L) { PREDEC.L = L; PREDEC.t = performance.now(); PREDEC.go = true; PREDEC.f = 0; }
  if (window.__NEW && PREDEC.go === false && !PREDEC.nx && typeof END_X !== 'undefined' && END_X - S.x < 2600) { PREDEC.nx = true; try { const n = LEVELS[LV + 1]; if (n && n.theme && THEMES[n.theme]) predecKeys(THEMES[n.theme]); } catch (_) {} }   /* Dec 2: near the end of a level, unpack the next world's pictures (road, ocean, city...) so the drop-in doesn't stall on them */
  if (++PREDEC.f === 3) { try { if (CAB_ID && !CAB_GC[CAB_ID]) { cabSample(); if (CAB_GC[CAB_ID]) cabApply(); } } catch (_) {} }   /* Dec 1 (18:05): tint the zipline poles from the sidewalk now, while the level is still behind the black fade (it used to stall the first crater with a cable for ~70 ms) */
  if (!PREDEC.go || performance.now() - PREDEC.t < 1000) return; PREDEC.go = false;
  const re = /(^|_)(pit|pit_g|rim|rimL|rimR|edge|edgeL|edgeR|edgeL_g|edgeR_g|edge_g|cb_anchor|cb_wire|cb_handle|lv\d+|gy\d+|bp\d|sl1|sl2|cr1|cr2|cr3|slL|sl_long|nL|n1|nc1|nc2|nc3)$/;
  for (const k in img) { const im = img[k]; if (!im || !(im instanceof HTMLImageElement) || !im.naturalWidth || PREDEC.done.has(im) || !re.test(k)) continue; PREDEC.done.add(im); try { if (im.decode) im.decode().catch(() => {}); } catch (_) {} }
  if (window.__NEW) try { predecKeys(Object.keys(img).filter(k => /^sk_/.test(k))); } catch (_) {}   /* Dec 2 (test): the skateboard poses (rail grinds, landings, tricks): unpacked before the first rail, not on it */
  PREDEC.nx = false; if (window.__NEW) try { const fk = []; if (L.faces) for (let i = 1; i <= 9; i++) fk.push(L.faces + i); predecKeys([L.standing, L.shoe, L.stand, L.hello, fk]); } catch (_) {} }   /* Dec 2: and this level's buyer art for the ending (close-ups, standing pose, the shoes): they used to stall the ending by ~30 ms each */
function predecKeys(o, d = 0){ if (o == null || d > 4) return; if (typeof o === 'string') { const im = img[o]; if (im && im instanceof HTMLImageElement && im.naturalWidth) { try { if (im.decode) im.decode().catch(() => {}); } catch (_) {} } return; }
  if (typeof o !== 'object') return; for (const k in o) predecKeys(o[k], d + 1); }
function frame(ts) {
  CHOP.b(ts);
  try { predecTick(); } catch (_) {}
  let dt = Math.min(0.05, (ts-last)/1000 || 0)*(window.__slow||1); last = ts; let rdt = dt;
  if (window.__FT) { S.hsRun = S.hitstop > 0 ? (S.hsRun || 0) + dt : 0; if (S.hsRun > 0.6) { S.hitstop = 0; S.hsRun = 0; } }   /* Nov 28 test version: a hit-pause can never last longer than 0.6s */
  if (window.__NEW) S.hitstop = 0; else if (S.hitstop > 0) { S.hitstop -= dt; dt *= 0.08; }   /* Dec 1 (15:50, editor version): no hit pauses (the game used to nearly stop for 0.04-0.13 s each time Naje landed a hit) */
  if (PAUSED) { dt = 0; rdt = 0; jumpQueued = false; attackQueued = false; }
  if (window.__NEW && window.__jsF) { const k = window.__jsF.k(); dt *= k; rdt *= k; if (k <= 0) { jumpQueued = false; attackQueued = false; } }   /* Nov 30 test version: Jump and Swipe freeze (slow motion to a dead stop in 0.14 s) */
  if (TUT.out) { jumpQueued = false; attackQueued = false; tutOutKeys(); }   /* the tutorial's closing walk: the game has the controls */
  if (TUT.out) EXP = TUT.out.exp || 0;
  if (!S.skate && SLOMO.target < 1 && koCineT() > KO_CINE.hold && !(window.__VLT && window.__VLT.slowing)) { SLOMO.target = 1; ARW.end(); }   /* (Nov 29: except the vault test's approach slow motion) */
  if (window.__FT) { if (!S.skate && !S.zip && SLOMO.target < 1 && !CHS.on && !BOSS.on) { SLOMO.wd = (SLOMO.wd || 0) + rdt; if (SLOMO.wd > 1.5) { SLOMO.target = 1; ARW.end(); } } else SLOMO.wd = 0; }   /* Nov 28 test version: slow motion can never stay on while he is on foot */
  SLOMO.k += (SLOMO.target - SLOMO.k)*Math.min(1, rdt*(SLOMO.target > SLOMO.k ? 10 : 12)); if (Math.abs(SLOMO.k - SLOMO.target) < 0.01) SLOMO.k = SLOMO.target;
  dt *= SLOMO.k; { const v = document.getElementById('slomo'); if (v) { const o = CHS.on ? 0 : Math.min(1, (1 - SLOMO.k)/0.75);   /* no vignette in the boss chase */ v.style.opacity = o.toFixed(3); v.classList.toggle('deep', SLOMO.target < 0.5 && !CHS.on);   /* widescreen bars are for the crater leap tricks only, not the boss chase */ cv.classList.toggle('slow', o > 0.3); } }
  if (NEXTUP) { dt = 0; jumpQueued = false; attackQueued = false; }   // world + clock stand still behind the 'Next up' card
  if (!S.started || GAME.lock || (S.end && S.end.phase !== 'walkin')) { dt = 0; jumpQueued = false; attackQueued = false; }   // waiting on the intro card / in the close-up
  if ((S.panic || 0) > 0) {      // missed a square: everything freezes while he flails in mid-air
    S.panic = Math.max(0, S.panic - rdt); S.panicT = (S.panicT || 0) + rdt; dt = 0; jumpQueued = false; attackQueued = false;
  }
  if ((S.broke || 0) > 0) {      // empty-pockets cinematic: the whole world freezes, only the cinematic clock runs
    S.broke = Math.max(0, S.broke - rdt); dt = 0; jumpQueued = false; attackQueued = false;
    if (S.by0 < 0) { const p = ss(Math.min(1, (BROKE_T - S.broke)/(PK_IN*0.85))); S.y = S.by0*(1 - p); S.ab = (S.ab0 || 0)*(1 - p); S.vy = 0; if (p >= 1) S.by0 = 0; }   // mid-air? float him down to the sidewalk during the zoom
    for (const f of fx) if (f.cine) { f.t += rdt; if (f.k === 'dust') { f.x += f.vx*rdt; f.y += f.vy*rdt; f.vx *= 0.92; f.vy += 80*rdt; } }
  }
  S.chew = Math.max(0, (S.chew || 0) - dt); S.smirk = Math.max(0, (S.smirk || 0) - dt);
  S.blinkT = (S.blinkT ?? 3) - dt; if (S.blinkT <= 0) { S.blink = 0.13; S.blinkT = 2.5 + Math.random()*3; } S.blink = Math.max(0, (S.blink || 0) - dt);
  S.t += dt;
  if (S.walkIn && S.started && S.x >= START_X) S.walkIn = false;
  const chBack = CHS.on && CHS.runBack != null, chHold = CHS.on && ((CHS.st === 'seq' && !!BSQ) || !!CHS.knock || !!CHS.away || chBack); if (chHold || (CHS.on && CHS.st === 'won')) { jumpQueued = false; attackQueued = false; }   /* after the final hit the player has no control: he just rides it out */   /* boss sequence: Naje is frozen until the Scammer flies off */
  try { window.__CF && window.__CF.keys(); } catch (_) {} S.ownX = 0; try { if (window.__FT) { VLT.tick(dt); vltClear(); HSP.tick(dt); } } catch (_) {}   /* Nov 28: controls test (editor-unlocked phones only) */
  if (window.__NEW && window.__fzCover && !PAUSED) { CHOP.e(); requestAnimationFrame(frame); return; }   /* Dec 1 (14:20, editor version): the Jump and Swipe screen fully covers the frozen game, so the game skips drawing until it's tapped away */
  const dir = chBack ? 1 : chHold ? 0 : S.drop ? 0 : S.walkIn ? (S.started ? 1 : 0) : (S.end && S.end.phase === 'walkin') ? (S.x < S.end.nStop - 1 ? 1 : 0) : (S.over || S.broke > 0 || S.end) ? 0 : (keys.r ? 1 : keys.l ? -1 : 0);   // he only moves when you hold a walk button
  const ducking = !chHold && keys.duck && S.gnd;
  S.db = ducking ? Math.min(1, S.db + dt*6) : S.riseDb ? S.db : Math.max(0, S.db - dt*5);
  S.rb = (keys.run && (dir > 0 || (BOSS.on && dir < 0)) && !ducking && S.atk <= 0) ? Math.min(1, S.rb + dt*3.5) : Math.max(0, S.rb - dt*3);
  // ducking: he stays put until he stands back up
  const RUN = RUN_SPEED*BOOST_SPEED;   /* tutorial experiment: his old Locked-In speed is now his normal run */
  let target = (keys.duck || S.db > 0.05 || S.broke > 0) ? 0 : dir > 0 ? lerp(WALK_SPEED*stepSpeed(S.phase), RUN, S.rb) : dir < 0 ? (BOSS.on ? -lerp(WALK_SPEED*stepSpeed(S.phase), RUN, S.rb) : -WALK_SPEED*0.75) : 0;
  if (S.boost > 0) target *= 1.3;   /* ...and Locked In goes faster still */
  if (dir > 0 && !S.skate) target *= flowSpeed();
  try { if (window.__CF && window.__CF.tgt) target = window.__CF.tgt(target, dir); } catch (_) {}   /* Nov 28: test version, Auto: one steady speed per level */   /* a live flow chain: a little faster with every link, on the open street */
  if (S.skate && !S.over) target = S.skate.fly ? S.jvx : S.skate.v;   /* riding: the board rolls on its own */
  if (!S.gnd && !S.skate) target = dir === 0 ? 0 : (Math.sign(S.jvx || 0) === dir ? dir*Math.max(Math.abs(target), Math.abs(S.jvx)) : target);   // hold ▶ to keep the jump's momentum
  let autoRun = false; try { autoRun = !!window.__FT && (SET.ctl === 'auto' || SET.ctl === 'bot') && dir > 0 && !S.skate && !(window.__CF && window.__CF.stop); } catch (_) {}   /* Nov 28 test version, Auto: he keeps running while he swings */
  if (S.atk > 0 && S.gnd && autoRun) S.rb = Math.max(S.rb, 0.8);
  if (S.atk > 0 && S.gnd && !autoRun) {           // plant and swing; a short step in so the strike connects
    S.vx = 0;
    if (S.step) { const A = ATK[S.atkType], p = atkProgress(); S.x = lerp(S.step.x0, S.step.x1, ss(Math.min(1, Math.max(0, p/A.strike)))); }
    else if (window.__NEW) { const AP = atkPose(), xk = AP && AP.k.x; if (xk != null) { if (S.axP != null) S.x += (xk - S.axP)*CHAR_SCALE*S.face; S.axP = xk; } }   /* Dec 1 (editor version): no target to step to: the new kicks carry him forward their own way (soccer's quick steps, the push kick's lunge) */
  }
  try { poleEase(); } catch (_) {}   /* Dec 1 (editor version): the pole throw's burst easing out */
  S.iceT = Math.max(0, (S.iceT || 0) - dt); slickUpdate(dt);
  if ((S.knockT || 0) > 0) { S.knockT -= dt; S.vx = S.knockVx; if (S.knockT <= 0) S.knockFrom = null; }   /* thrown off: no steering until it wears off */
  else if (S.hurt < 0.5) S.vx += (target - S.vx)*Math.min(1, dt*(S.gnd ? ((S.iceT || 0) > 0 ? 0.9 : 16) : window.__NEW && S.poleFl != null ? 0 : dir === 0 ? (S.t - (S.rideT ?? -9) < 1.4 ? 0 : 2.2) : 9));   /* (on a slushie's slick syrup: he can barely speed up, slow down or turn) */   /* Dec 1 (editor version): a pole throw is never dragged back toward running / board speed: he flies the whole slingshot (it used to fade to board speed in half a second, landing ~1000 px out instead of ~3400) */ // let go mid-air: gentle drag; ◀ mid-air: brake else S.vx *= 0.9;
  try { poleCarry(dt, target, dir); } catch (_) {}   /* Dec 1 (editor version): a pole throw's landing keeps its momentum, then eases back to normal speed */
  if (dir && S.db < 0.05 && !keys.duck && !(S.atk > 0)) S.face = dir;
  if (S.drop) { updateDrop(dt); jumpQueued = false; attackQueued = false; }
  else if (S.zip) { updateZip(dt); jumpQueued = false; attackQueued = false; }
  else if (S.lamp) { jumpQueued = false; attackQueued = false; }
  else if (S.combo) { updateCombo(dt); jumpQueued = false; }
  else {
  const xPrev = S.x;
  if (!(S.atk > 0 && S.step && S.gnd) && !(window.__NEW && S.ownX)) S.x += S.vx*dt;   /* Dec 1 (editor version): not when a move (vault, flip, roll) has already put him on its path this frame */
  if (S.plat && S.gnd) S.x += S.plat.dx;                 // ride moving squares
  edgeStop(xPrev);
  if (S.end && S.x > S.end.nStop) { S.x = S.end.nStop; S.vx = 0; }
  if (S.bubble && S.bubble.locked) { const c = S.camX ?? 0; S.x = Math.min(Math.max(S.x, c + 30), c + viewWNow - 30); }
  if (BOSS.on) { const a = BOSS.L + 30, b = BOSS.R - 30; if (S.x < a || S.x > b) { S.x = Math.max(a, Math.min(b, S.x)); S.vx = 0; } S.maxX = S.x; }   /* boss arena: a wall at each end */
  else { S.maxX = Math.max(S.maxX ?? S.x, S.x); const lo = Math.max(S.maxX - 150, (S.camX ?? -1e9) + 26); if (S.x < lo && S.vx <= 0 && !(CHS.on && (CHS.knock || CHS.away || CHS.runBack != null))) { S.x = Math.max(S.x, lo); S.vx = 0; } }   /* a few paces back at most, and never past the left edge of the screen */
  S.offT = S.gnd ? 0 : (S.offT || 0) + dt;                     // a little grace after stepping off a ledge
  const canJump = S.gnd || (S.offT < 0.12 && S.vy >= 0 && !S.jumped);
  if (S.gnd) S.jumped = false;
  try { window.__CF && window.__CF.pre(canJump); } catch (_) {}   /* Nov 28: jump buffer (editor-unlocked phones only) */
  if (jumpQueued && canJump && (S.skate || (!keys.duck && S.db < 0.3)) && !(S.pre > 0)) { S.pre = 0.085; S.bigJ = !!(S.skate && keys.duck && !CHS.on && !(S.plat && S.plat.rail)); }   /* on the board, jumping out of the crouch-ride: a big ollie */   // crouch first...
  if (S.pre > 0) { S.pre -= dt; if (S.pre <= 0) { S.pre = 0; if (S.gnd || S.offT < 0.2) { S.chAir = !!(S.skate && CHS.on && !S.skate.fly); S.vy = S.skate ? (S.chAir ? -849 : S.bigJ ? -1420 : -1132) : -950; if ((S.iceT || 0) > 0) { S.vy *= 0.78; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 220, t: 0, s: 'SLIP!', c: '#7fd3ff'}); }   /* popping off the slick: his feet slip, a weak jump */ if (S.skate && S.bigJ) { S.skate.v += 60; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 250, t: 0, s: 'BIG AIR!', c: '#19C3E3'}); } S.bigJ = false; S.gnd = false; S.plat = null; S.stretch = 1; S.jumped = true; tkTry(); if (window.__FT && !S.skate) { S.jn = (S.jn || 0) + 1; S.som = S.jn % 3 === 0 ? {t0: S.t, T: flipT(S.vy)} : null; }   /* every 3rd jump on foot, wherever it is and however long since the last one */   /* Nov 29 test version: every 3rd jump on foot is a forward somersault (looks only: the same arc, distance and speed, so he lands on the same spot) */
      if (dir !== 0) S.vx = dir*Math.max(Math.abs(S.vx), (dir > 0 || BOSS.on) ? lerp(WALK_SPEED, RUN_SPEED*BOOST_SPEED, S.rb) : WALK_SPEED*0.75)*1.2;   // spring forward
      try { if (window.__CF && window.__CF.jv && !S.skate) S.vx = window.__CF.jv(S.vx); } catch (_) {}   /* Nov 28 test version, Auto: one jump length, always */
      S.jvx = S.vx; S.jm = Math.min(1, Math.abs(S.vx)/120); } } }   // ...then spring
  jumpQueued = false;
  /* Nov 23: FAST-FALL. A fresh pull down on the stick while in the air (not a hold carried over from the crouch / big-ollie wind-up)
     snaps him straight down: legs tucked, speed lines, and a thud on landing that stomps any grounder he lands on. */
  if (S.gnd) { S.ffArm = !keys.duck; }
  else if (!keys.duck) S.ffArm = true;
  else if (S.ffArm && !S.ff && S.y < -25 && !S.zip && !S.swing && !S.combo && !TKL.zip && !TKL.lunge && !TKL.stomp && !(S.skate && S.skate.fly) && !((S.knockT || 0) > 0) && !(S.hurt > 0.5)) { S.ff = true; S.ffArm = false; S.vy = Math.max(S.vy, 700); S.vx *= 0.7; }
  if (S.ff && (S.vy < -150 || S.zip || S.swing || S.combo)) S.ff = false;   /* launched back up (a bounce, a pad) or grabbed something: the fast-fall is over */
  if (S.ff && !S.gnd) S.vy = Math.min(1900, S.vy + 3600*dt);
  if (S.gnd || !S.skate) S.chAir = false; const y0 = S.y; S.vy += (S.gnd ? 1500 : S.vy < -110 ? 2500 : S.vy < 110 ? 1500 : 2300)*(S.skate && !S.skate.fly && !S.gnd && !(window.__NEW && S.poleFl != null) ? 1.18 : 1)*(S.chAir ? 0.5625 : 1)*dt;   /* boss chase: the same height, but 1.1 s in the air so two tricks fit */   /* on the board: 1.2x the height in the same air time as a jump on foot */ S.y += S.vy*dt;
  try { window.__CF && window.__CF.post(dt); } catch (_) {}   /* Nov 28: hold jump = higher (editor-unlocked phones only) */
  S.stretch = Math.max(0, (S.stretch || 0) - dt*6);
  const ffIn = S.ff, ffV = S.vy; bounceCheck(y0); if (S.vy < 0) S.ff = false; resolveFloor(y0); tkUpdate(dt);
  if (ffIn && S.gnd && S.ff) { S.ff = false; S.shake = Math.max(S.shake || 0, 0.12); S.land = 1;   /* the slam-down landing */
    for (let i = 0; i < 9; i++) fx.push({k: 'dust', x: S.x + (Math.random() - .5)*70, y: GROUND_Y + S.y - 4, vx: (Math.random() < .5 ? -1 : 1)*(120 + Math.random()*220), vy: -40 - Math.random()*120, t: 0, r: 4 + Math.random()*6});
    for (const d of demons) if (d.type === 'ground' && !['dead', 'ash', 'held', 'stomped', 'down'].includes(d.state) && Math.abs(d.x - S.x) < 85) { if (window.__skfx) window.__skfx.play('stomp'); fx.push({k: 'impact', x: d.x, y: GROUND_Y - 60, t: 0, kick: true, big: true, word: 'STOMP!'}); d.hp = 1; hitDemon(d); S.vy = -420; S.gnd = false; S.hitstop = 0.06; break; } }
  }
  if (!isFinite(S.x) || !isFinite(S.y)) { S.x = S.safeX ?? START_X; S.y = 0; S.vy = 0; S.vx = 0; S.gnd = true; S.fy = 0; S.combo = null; S.plat = null; }   /* safety net: never lose Naje */
  else if (S.y > 30 && !S.combo && solidAt(S.x) && !gaps.some(g => S.x > g.x0 && S.x < g.x1)) { S.y = 0; S.vy = 0; S.gnd = true; S.fy = 0; S.plat = null; }   /* sunk under solid ground: pop back up */
  if (S.gnd && Math.abs(S.y) < 1 && isFinite(S.x)) S.safeX = S.x;
  S.shake = Math.max(0, (S.shake||0) - Math.max(dt, rdt || 0)); S.flip = Math.max(0, (S.flip||0) - dt);
  S.land = Math.max(0, S.land - dt*5);
  S.post = Math.max(0, (S.post||0) - dt);
  S.ab = (!S.gnd && !S.post) ? Math.min(1, S.ab + dt*9) : Math.max(0, S.ab - dt*14);
  if (S.gnd && !S.skate) S.phase += Math.abs(S.vx)*dt/lerp(CYCLE_DIST, RUN_DIST, S.rb);
  if (attackQueued) { startAttack(); attackQueued = false; }
  if (S.combo) S.ab = 1;
  KDT = dt;
  if (S.dropHold) { const H = S.dropHold, p = H.p; H.t -= dt; if (H.t <= 0 || S.skate) S.dropHold = null; else if (S.plat !== p && !S.jumped) { S.x = Math.max(p.x - 40, Math.min(p.x + 40, S.x)); S.y = p.y - GROUND_Y + sawTop(p, S.x); S.vy = 0; S.gnd = true; S.plat = p; } }
  zipGrab(); flowUpdate(dt); trailUpdate(dt); touchCheck(); lampUpdate(dt);
  updateTerrain(dt);
  skateUpdate(dt); chaseUpdate(dt); xfUpdate(dt);
  updateLevel(dt, rdt);
  updateCombat(dt);
  updateItems(dt);

  // zoomed out: show more world, extra sky above and street below
  const viewH0 = WORLD_H/(ZOOM*(THEME.zoom || 1)), gz =   /* a theme can pull the camera further back */ gapZoom(dt, cv.width/(cv.height/viewH0));
  const viewH = viewH0/gz;
  const scale = cv.height / viewH;
  const viewW = cv.width/scale;
  const viewW0c = cv.width/(cv.height/viewH0), zk = CHS.on && gz > 1 ? Math.min(1, (gz - 1)/Math.max(0.01, viewW0c/CZ.w - 1)) : 0;   /* how far into the close-up we are */
  CHS.zk = zk;
  const topPad = lerp((viewH0 - WORLD_H)*0.72 + (viewH - viewH0)*0.6, (CHS.mode === 'float' || (S.swing && S.swing.air) ? CZ.gf : CZ.g)*viewH - (GROUND_Y + RISE_Y), zk);    // extra room from the crater zoom: a bit more sky than crater depth
  window.__geo = {viewH0, gz, topPad, bot: viewH - topPad, SKY_TP0: (viewH0 - WORLD_H)*0.72, tpAt52: (viewH0 - WORLD_H)*0.72 + (viewH0/0.52 - viewH0)*0.6};
  SKY_TP0 = (viewH0 - WORLD_H)*0.72;   /* Nov 21: the sky is sized for the normal view; zooming out shows more of it above instead of stretching it */
  const shk = (S.shake||0) > 0 && SET.shake ? S.shake*30 : 0;
  { let z = 1, px = 0, py = 0; if (GZ) { const t = gzTime(), T = GZ_T(), h = T/2; if (!CHS.on || t >= T) GZ = null; else { z = 1 + GZ_K*(t < h ? ss(t/h) : 1 - ss((t - h)/h)); px = GZ.x - (S.camX ?? 0); py = GZ.y; GZ.z = z; GZ.sx = px*scale; GZ.sy = (topPad + py)*scale; } } if (ZP) { const u = (performance.now() - ZP.t0)/1000; if (u > 0.32) ZP = null; else { z = 1 + ZP.k*(u < 0.04 ? u/0.04 : 1 - ss((u - 0.04)/0.28)); px = ZP.x - (S.camX ?? 0); py = ZP.y; } }
    { let a = scale*z, e = (Math.random()-.5)*shk*scale + scale*px*(1 - z), f = (topPad + (Math.random()-.5)*shk)*scale + scale*py*(1 - z); if (TUT.out) [a, e, f] = tutOutXf(a, e, f); window.__VZbase = [a, e, f]; { const V = window.__VZ; if (V && V.s > 1.0005) { const W = cv.width, H = cv.height, sx = Math.max(0, Math.min(W, (V.x - (S.camX ?? 0))*a + e)), sy = Math.max(0, Math.min(H, V.y*a + f)); a *= V.s; e = sx + (e - sx)*V.s; f = sy + (f - sy)*V.s; } } ctx.setTransform(a,0,0,a,e,f); } }   /* Nov 30: the vault push-in is drawn inside the canvas (it used to scale the whole canvas element, which could show the blue page at an edge on iPhone) */
  ctx.fillStyle = '#552e64'; ctx.fillRect(0,-topPad-1,viewW,topPad+2);
  ctx.fillStyle = '#726965'; ctx.fillRect(0,WORLD_H-44,viewW,viewH);
  // keep him toward the back of the screen so there's room to see what's coming
  S.lead = lerp(0.15, 0.2,   /* tutorial experiment: everything sits further back so running lands where walking used to */ Math.min(1, Math.max(0, (1 - gz)/0.14)));   // over a crater: keep him just left of center
  // opening: camera holds still while he walks into frame, then follows
  try { if (window.__CF && window.__CF.lead) S.lead = window.__CF.lead(S.lead); } catch (_) {}   /* Nov 28: controls test (editor-unlocked phones only): Auto sits him further left */
  const kz = Math.min(1, Math.max(0, (1 - gz)/0.14));
  let want = S.x - viewW*S.lead;
  if (S.drop) { const tau = S.drop.t - DROP.Tf, q = ss(Math.max(0, Math.min(1, (tau - 2.2)/1.9))); want = S.x + (S.drop.pose ? S.drop.pose.hx*CHAR_SCALE : -34)*(1 - q) - viewW*lerp(0.5, S.lead, q); S.camHold = want; S.camX = want; S.camMin = Math.min(S.camMin || 0, want); }   /* falls down the middle like on the menu, then the camera slides him to his usual spot */
  if (L.tutorial && TUT.r0 && !TUT.risen) { tutTick(); want = TUT.hx - viewW*0.5; S.camHold = want; } if (TUT.out && TUT.out.cam != null) { want = TUT.out.cam; S.camHold = want; }   // centered like the menu, then it holds
  if (window.__NEW && S.lamp && S.lamp.L && !BOSS.on && !CHS.on) want = S.lamp.L.x - viewW*0.30;   /* Dec 1 (13:20, editor version): swinging around a pole, the camera glides to the pole and holds it steady (it used to chase his circle around the pole and wobble) */
  const pRoll = !!window.__NEW && !!(S.hs && S.hs.dr && S.hs.dr.kind === 'pole');
  { const on = !!window.__NEW && !BOSS.on && !CHS.on && !S.end && (!!S.lampFly || S.poleFl != null || pRoll || !!S.pCar);   /* Dec 1 (13:00, editor version): POLE CAMERA. From the pole's release, through the landing roll and the coast after it, the camera rides along with him (no lag, so no catching up and falling behind as he slows over the arc) and eases him to 40% across the screen, center-left; afterwards it glides back to his usual spot */
    S.plCamK = (S.plCamK || 0) + ((on ? 1 : 0) - (S.plCamK || 0))*Math.min(1, dt*(on ? 5 : 1.1)); if (!(S.plCamK > 0.002)) S.plCamK = 0; else want = on ? S.x - viewW*0.40 : lerp(want, S.x - viewW*0.40, ss(Math.min(1, S.plCamK)));
    S.plLock = on ? 1 : (S.plLock || 0)*Math.max(0, 1 - dt*1.1); if (on) S.hsCamK = 0; }   /* (the ride-along is full strength from the instant he lets go; only the move to 40% eases in) */
  { const on = !!S.hs && !pRoll && !BOSS.on && !CHS.on && !!window.__NEW;   /* editor version first */ S.hsCamK = (S.hsCamK || 0) + ((on ? 1 : 0) - (S.hsCamK || 0))*Math.min(1, dt*(on ? (window.__NEW ? 2.4 : 4.5) : (window.__NEW ? 1.1 : 1.6))); if (S.hsCamK > 0.002) want = lerp(want, S.x - viewW*(window.__NEW ? 0.34 : 0.5), ss(Math.min(1, S.hsCamK))); }   /* Dec 1 (16:35, editor version): gentler: the camera rides along and only eases him a little toward the middle (34% across, was 50%), slower in and out, so the flip doesn't swing the view around */   /* Nov 30: a handspring: the camera eases over and keeps him centred, then glides back to its usual spot */
  if (kz < 0.02) want = Math.max(S.camHold - (BOSS.on ? 0 : 90), want);   /* the camera follows him back a few paces, then the left edge holds still */
  if (S.end && S.end.phase === 'walkin') {
    if (S.end.n0 != null) { const q = ss(Math.min(1, Math.max(0, 1 - (S.end.nStop - S.x)/Math.max(1, S.end.n0))));   // follow Naje, easing over until the two of them sit in the middle
      want = lerp(S.x - viewW*S.lead, S.end.meet - viewW*0.5, q); }
    else want = S.end.meet - viewW*0.5;              // frame the meeting spot in the middle
  }
  else if ((S.bubble && S.bubble.locked) || S.end || (XF && !XF.swapped) || (CHS.on && CHS.st === 'seq')) want = S.camX ?? want;
  if (CHS.on && CHS.knockCam != null) { if (want > CHS.knockCam + 0.5 && !CHS.knock) CHS.knockCam = null; else want = Math.max(CHS.knockCam, want); }   /* after the blast the camera stays put until Naje skates back into the frame */                // screen locks for the bubble chase and the hand-off
  if (BOSS.on) { const a = BOSS.L - 60, b = BOSS.R + 60; want = b - a < viewW ? (a + b)/2 - viewW/2 : Math.max(a, Math.min(b - viewW, S.x - viewW*0.5)); if (S.drop) S.camX = want; S.camHold = -1e9; }
  { const C = CHS, zn = C.on && !['wait', 'done', 'seq'].includes(C.st) ? (C.zn || 0) : 0; C.camZ = (C.camZ || 0) + (zn - (C.camZ || 0))*Math.min(1, dt*(C.zOutT > 0 ? 7 : 2.5)); }
  const zc = CHS.on ? CHS.camZ : 0;
  if (zc > 0.001) want = lerp(want, S.x + ((CHS.dist || 0) + 100)*0.5 + 85 - viewW*0.5, zc);   /* weighted toward the Scammer */   /* zooming in: the frame centres on the two of them together, not on Naje */   /* close-up: frame the two of them in the middle */
  { const g = !S.end && !BOSS.on && !CHS.on && demons.find(q => q.type === 'golem' && q.state !== 'ash' && q.state !== 'dead' && q.x > S.x && q.x - S.x < viewW*0.95); if (g) { const m = (S.x + g.x)/2 - viewW*0.5; want = lerp(want, m, Math.min(1, Math.max(0, (viewW*0.95 - (g.x - S.x))/(viewW*0.35)))); } }   /* a golem fight: frame the two of them in the middle, not Naje pinned to the left edge */
  if (S.camX === undefined) S.camX = want;
  /* Dec 1 (13:15, editor version): RIDE-ALONG CAMERA everywhere he's being followed. The camera moves forward exactly as far as he does each frame (no leash: it never
     trails behind at speed and then catches up when he slows), and only the change of spot (any sudden jump of his position is never copied: it's eased like the rest; a handspring, the pole throw, the crater framing, a golem fight) is
     eased in. Not while he swings around a pole (the camera would ratchet forward with each half-turn), and not while the camera is meant to hold still: the walk-in, the drop, the ending, the bubble lock, the boss arena, the Scammer chase, the tutorial. */
  const rideOn = !!window.__NEW && !S.lamp && !S.end && !S.drop && !S.walkIn && !(S.bubble && S.bubble.locked) && !BOSS.on && !CHS.on && !L.tutorial && !TUT.out && !(XF && !XF.swapped) && !(zc > 0.02);
  { const dx = S.x - (S.rdPX ?? S.x); S.rdPX = S.x; if (rideOn) { if (dx > 0 && dx < Math.max(Math.abs(S.vx), 450)*dt*1.6 + 2) S.camX += dx; want -= 60*(1 - Math.max(ss(Math.min(1, S.plCamK || 0)), ss(Math.min(1, S.hsCamK || 0)))); } }   /* (60 px: where the old trailing camera left him at running pace, so his usual spot on screen looks the same, it just no longer slides around with his speed) */
  { const k = S.hsCamK || 0, dx = S.x - (S.hsPX ?? S.x); S.hsPX = S.x; if (!rideOn && k > 0.02 && dx > 0 && dx < 200) S.camX += dx*Math.min(1, k); }   /* Nov 30: in a handspring the camera moves with him (no lag), so he stays centred */
  { const k = S.plLock || 0, dx = S.x - (S.plPX ?? S.x); S.plPX = S.x; if (!rideOn && k > 0.02 && dx > 0 && dx < 400) S.camX += dx*Math.min(1, k); }   /* the pole camera rides with him */
  { const pk = S.plCamK || 0; let step = (want - S.camX)*Math.min(1, dt*((S.hsCamK || 0) > 0.05 ? (rideOn ? 3.5 : 9) : pk > 0.05 ? lerp(rideOn ? 4 : 7, 2.6, pk) : rideOn ? 4 : 7));   /* (a soft drift to the 40% spot, never a snap) */
    if (!S.end && !(S.bubble && S.bubble.locked) && !(zc > 0.02) && !((S.hsCamK || 0) > 0.05) && !(pk > 0.05)) step = Math.min(step, Math.max(Math.abs(S.vx)*1.25, 170)*dt);   // never outrun Naje (no fake 'stuck' slide after a crater)
    S.camX += step; }
  CHOP.m(); const cam = S.camX; S.camMin = cam; if (kz < 0.02) S.camHold = Math.max(S.camHold, cam);
  { const c = BROKE_T - (S.broke || 0); let e = 0, blur = 0, spot = 0;
    if (S.broke > 0) {
      const outAt = BROKE_T - PK_OUT, fadeAt = PK_IN + PK_PX + PK_ANIM - PK_FADE;
      if (c < PK_IN) { const p = c/PK_IN; e = p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3)/2; blur = Math.pow(Math.sin(p*Math.PI), 1.3); }
      else if (c < outAt) e = 1;
      else { const p = (c - outAt)/PK_OUT; e = 1 - (p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3)/2); blur = Math.pow(Math.sin(p*Math.PI), 1.3); }
      spot = c < fadeAt ? 1 : Math.max(0, 1 - (c - fadeAt)/PK_FADE);   // 'spot' now only drives the BR0KE sign
    }
    CINE.e = e; CINE.blur = blur; CINE.spot = spot;
    if (e > 0) { const fxp = S.x - cam, fyp = GROUND_Y - 82, z = lerp(1, PK_Z, e);
      const x0 = scale*fxp, y0 = (fyp + topPad)*scale, cx = lerp(x0, cv.width/2, e), cy = lerp(y0, cv.height*0.48, e);
      CINE.cx = cx; CINE.cy = cy; ctx.setTransform(scale*z, 0, 0, scale*z, cx - scale*z*fxp, cy - scale*z*fyp); }
  }
  viewWNow = viewW; window.__vwn = viewW;
  const visGaps = gaps.filter(g => edgeRight(g) > cam - 50 && g.x0 - EDGE.lip < cam + viewW + 50);
  ctx.save();
  const gapClip = () => {
  if (visGaps.length) { ctx.beginPath(); ctx.rect(-50, -5000, viewW + 100, 10000);
    for (const g of visGaps) { let a = g.x0 - cam - EDGE.lip + EDGE.fade, b = edgeRight(g) - cam - EDGE.fade; if (B3ON() && EDGE.kR) { const sc = EDGE.w/602; a = g.x0 - cam - EDGE.lip + 402*sc; b = g.x1 - cam - EDGE.lipR + 178*sc; } if (EDGE.holeL != null) { a = g.x0 - cam - EDGE.lip + EDGE.holeL; b = g.x1 - cam - EDGE.lipR + EDGE.holeR; } ctx.rect(a, EDGE.kR ? (THEME.rim && THEME.rim.y ? THEME.rim.y + (THEME.rim.cut || 10) : 363.5) : 368, b - a, 5000); }
    ctx.clip('evenodd'); } };
  gapClip();
  // road below the curb: a mixed-up asphalt texture, so it doesn't look like one strip copied over and over
  { const r = img[THEME.road], w = r.width; let off = -(cam % w); if (off > 0) off -= w;
    const rows = THEME.road === 'road' ? 1 : 12;                 // brick wall keeps going down when the camera pulls back
    if (THEME.road === 'b_road') { const tl = roadTall(r, false), sr = STORM.k > 0 && stormImg('b_road'), ts = sr && roadTall(sr, true);   /* St Pete: one long stretch of street, not one strip stacked up */
      for (let x = off; x < viewW; x += w) { ctx.drawImage(tl, Math.floor(x), THEME.roadY, w + 1, tl.height + 0.6); if (ts) { ctx.globalAlpha = STORM.k; ctx.drawImage(ts, Math.floor(x), THEME.roadY, w + 1, ts.height + 0.6); ctx.globalAlpha = 1; } } }
    else if (!(B3ON() && THEME.roadH)) for (let j = 0; j < rows; j++) for (let x = off; x < viewW; x += w) { ctx.drawImage(r, Math.floor(x), THEME.roadY + j*(THEME.roadH || r.height), w+1, (THEME.roadH || r.height) + 0.6); stOver(THEME.road, Math.floor(x), THEME.roadY + j*(THEME.roadH || r.height), w+1, (THEME.roadH || r.height) + 0.6); } }
  for (const L of layers) {
    if (L.k === 's_floor' && STORM.k > 0.25 && stCovered()) stRainFar(viewW, topPad, L.y);
    if (L.k === 'r_pave' && STORM.k > 0.25) stRainFar(viewW, topPad, L.y, 0.5, 0.45);   /* Riverwalk (rain turned down Nov 20): sheets of rain across the river and the far bank, behind the walkway */
    if (L.k === 'far' && STORM.k > 0 && stChN()) stLamps(cam, viewW, 0, STORM.k, 0);   /* the lamps are drawn here, behind the trees and houses, so anything in front of them blocks their light */
    if (STORM.k > 0 && L.k) stMist(L.k, viewW, topPad);
    if (STORM.k > 0 && isBusch()) { if (L.park) { BU_LIGHTS = []; buFlashSky(viewW, topPad, L.base || 190); } if (L.k) buMist(L.k, viewW, topPad); if (L.sign) { buLiftMid(cam, viewW); buFloods(cam, viewW); } }   /* Busch storm depth (Nov 22) */
    if (L.pavers) { const im = img[L.pavers]; if (im) {   // hexagon pavers laid flat, slanted at the same angle as the sidewalk joints
        if (!L.pat || L.pat.__src !== im) { L.pat = ctx.createPattern(im, 'repeat-x'); L.pat.__src = im; } const sy = (L.y1 - L.y0)/im.height, SL = -1.7;
        L.pat.setTransform(new DOMMatrix([1, 0, SL*sy, sy, -cam*(L.speed ?? 1) - SL*(L.y1 - L.y0), L.y0]));
        ctx.fillStyle = L.pat; ctx.fillRect(-20, L.y0, viewW + 40, L.y1 - L.y0); } continue; }
    if (L.overK) { const im = img[L.overK]; if (im) { const w = im.width; let ox = -(cam % w); if (ox > 0) ox -= w; for (let x = ox; x < viewW; x += w) ctx.drawImage(im, Math.floor(x), -topPad - 4, w + 1, im.height); } continue; }
    if (L.ceilK) { const im = img[L.ceilK]; if (im) { let y = L.y, sc = 1, sp = 0.12;   /* more ceiling when the camera pulls back: each row up is nearer, so bigger and a touch faster */
        for (let i = 0; i < 3 && y > -topPad - 6; i++) { const w = im.width*sc, h = im.height*sc; y -= h; let ox = -((cam*sp) % w); if (ox > 0) ox -= w;
          for (let x = ox; x < viewW; x += w) ctx.drawImage(im, Math.floor(x), y, w + 1, h + 1); sc *= 1.5; sp *= 1.4; } } continue; }
    if (L.topFill) { ctx.fillStyle = L.topFill; ctx.fillRect(-10, -topPad - 4, viewW + 20, L.y + topPad + 6); continue; }   /* ceiling keeps going when the camera pulls back */
    if (L.fill) { ctx.fillStyle = L.fill; ctx.fillRect(-10, L.y, viewW + 20, 3000); continue; }   /* floor keeps going when the camera pulls back */
    if (L.lineup) { outSplit(cam, viewW, topPad, gapClip); drawLineup(L, cam, viewW); continue; }
    if (L.mall) { const im = img[L.mall]; if (im && im.naturalWidth) { const X = window.BU_END || END_X, x = (X - cam)*L.speed + viewW*0.5*(1 - L.speed) - im.width*0.5 + 60; if (x < viewW && x + im.width > 0) ctx.drawImage(im, Math.floor(x), L.y); } continue; }   /* Busch: the strip mall and its lot, behind the meetup spot */
    if (false && L.k === 'bu_wall' && img.bu_plz && img.bu_plz.naturalWidth) {   /* Nov 21: no plaza; the customer meets him up on the wall */ const BE = window.BU_END || END_X, P0 = BE - 1000 - cam, P1 = BE + 650 - cam, im = img.bu_wall, pz = img.bu_plz;   /* Busch: the wall top flows into the plaza's raised sidewalk for the meetup, then picks up again */
      const tileAll = (I, a, b) => { ctx.save(); ctx.beginPath(); ctx.rect(a, -3000, b - a, 6000); ctx.clip(); const w = I.width; let o = -(cam % w); if (o > 0) o -= w; for (let x = o; x < viewW; x += w) { ctx.drawImage(I, Math.floor(x), L.y, w + 1, I.height); if (STORM.k > 0) stOver(I === im ? 'bu_wall' : 'bu_plz', Math.floor(x), L.y, w + 1, I.height); } ctx.restore(); };
      tileAll(im, -50, Math.max(-50, P0)); tileAll(im, Math.min(viewW + 50, P1), viewW + 50); if (P1 > -50 && P0 < viewW + 50) { tileAll(pz, Math.max(-50, P0), Math.min(viewW + 50, P1));
        for (const e of [P0, P1]) if (e > -40 && e < viewW + 40) { const g = ctx.createLinearGradient(e - 14, 0, e + 14, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(40,20,20,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(e - 14, L.y + 78, 28, 430); } }
      continue; }
    if (L.crane) { const M = img.bu_crM, J = img.bu_crJ, Hk = img.bu_crH, sw = img.bu_mid; if (M && M.naturalWidth && J && J.naturalWidth && sw && sw.naturalWidth) {   /* Busch: tower cranes that slowly slew their jib round, the load swinging on its cable */
        const k = L.h/M.height, W = sw.width, c2 = cam*L.speed, T = TT || 0;
        for (let u = Math.floor((c2 - 400)/W); u*W < c2 + viewW + 400; u++) for (const [i, at] of L.at.entries()) {
          const mx = u*W + at - c2; if (mx < -320 || mx > viewW + 320) continue;
          const top = L.base - L.h, ang = T*0.16 + i*2.1 + u*0.7, cs = Math.cos(ang), sx = Math.sign(cs || 1)*Math.max(0.28, Math.abs(cs));   /* seen side-on, slewing makes the jib shorten, turn and come back */
          const tr = 0.62 + 0.25*Math.sin(T*0.11 + i*1.3);   /* the trolley creeps in and out along the jib */
          ctx.drawImage(M, mx - M.width*k/2, top, M.width*k, L.h);
          ctx.save(); ctx.translate(mx, top + 4*k); ctx.scale(sx, 1); ctx.drawImage(J, -194*k, -145*k, J.width*k, J.height*k);
          const tx = (-194 + 389 + (tr - 0.62)*260)*k, ty = (113 - 145)*k; ctx.restore();
          const hx = mx + tx*sx, hy = top + 4*k + ty, drop = (95 + 35*Math.sin(T*0.09 + i))*k, sway = Math.sin(T*1.25 + i*2)*0.07 + (cs - Math.cos(ang - 0.05))*2.5;
          const ex = hx + Math.sin(sway)*drop, ey = hy + Math.cos(sway)*drop;
          ctx.strokeStyle = 'rgba(40,40,40,.85)'; ctx.lineWidth = Math.max(1, 1.6*k); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke();
          if (Hk && Hk.naturalWidth) { ctx.save(); ctx.translate(ex, ey); ctx.rotate(-sway); ctx.drawImage(Hk, -48*k, -1*k, Hk.width*k, Hk.height*k); ctx.restore(); }
          if (STORM.k > 0.05 && isBusch()) { buBeacon(mx, top - 139*k, 2.2, 7 + i + u*3); buBeacon(mx + 362*k*sx, top - 30*k, 1.8, 11 + i + u*3); } } } continue; }   /* storm: red lights on the crane's peak and its jib tip */
    if (L.sign) { const im = img[L.sign]; if (im && im.naturalWidth) {   /* Busch: the I-275 'Exit 50 Busch Blvd' sign at the start, planted behind the wall, standing over Naje */
        const k = L.h/im.height, w = im.width*k, x = ((S.signA == null ? (S.signA = cam) : S.signA) - cam)*L.speed + viewW - 8 - 645*k + L.at, y = L.top;   /* pinned to wherever the run starts: the board's right end just inside the screen */
        if (x < viewW + 40 + 700*k && x + w > -40) {
          const px0 = 22*k, pw = 70*k, sb = y + 430*k;
          { /* raised into place like a clock hand turning back to 12 (counter-clockwise), heavy: a slow strain off the ground, gathering speed, a hard stop at vertical, then a rattle that dies away */
            if (S.signT0 == null) S.signT0 = TT; const t = TT - S.signT0 - 0.55, UP = 1.9, A0 = Math.PI/2;
            let th = A0, dy = 0;
            if (t > 0 && t < UP) { const u = t/UP, e = u*u*(2.2 - 1.2*u); th = A0*(1 - e); }
            else if (t >= UP) { const r = t - UP;
              th = -0.05*Math.exp(-r*4.2)*Math.sin(2*Math.PI*1.7*r) + 0.013*Math.exp(-r*6.5)*Math.sin(2*Math.PI*11*r + 0.6) + 0.004*Math.exp(-r*9)*Math.sin(2*Math.PI*23*r);
              dy = 3.2*k/0.48*Math.exp(-r*8)*Math.abs(Math.sin(2*Math.PI*6.5*r)); }
            const pvx = x + px0 + pw/2, pvy = L.base; ctx.save(); ctx.translate(pvx, pvy + dy); ctx.rotate(th); ctx.translate(-pvx, -pvy); }   /* the pole runs on down behind the wall (a stretch of its own shaft) */
          ctx.drawImage(im, 22, 300, 70, 130, x + px0, sb - 2, pw, L.base - sb + 2);
          ctx.drawImage(im, 0, 0, im.width, 430, x, y, w, 430*k);
          const lit = (TOD_NOW || 'A') === 'N' ? 1 : (TOD_NOW === 'S' ? 0.45 : 0) + Math.min(1, (STORM.k || 0)*1.2)*0.7;
          if (lit > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter';   /* the three sign lights wash the face from below */
            ctx.beginPath(); ctx.rect(x + 296*k, y + 38*k, 350*k, 222*k); ctx.save(); ctx.clip();
            for (const [fx0, fy0] of [[380, 247], [497, 256], [604, 262]]) { const lx = x + fx0*k, ly = y + fy0*k;
              ctx.save(); ctx.translate(lx, ly); ctx.scale(1, 1.6); const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 105*k);
              g.addColorStop(0, `rgba(255,244,210,${(0.62*lit).toFixed(3)})`); g.addColorStop(0.55, `rgba(255,236,190,${(0.24*lit).toFixed(3)})`); g.addColorStop(1, 'rgba(255,230,180,0)');
              ctx.fillStyle = g; ctx.fillRect(-110*k, -110*k, 220*k, 110*k); ctx.restore(); }
            ctx.restore();
            for (const [fx0, fy0] of [[380, 247], [497, 256], [604, 262]]) { const lx = x + fx0*k, ly = y + fy0*k, b = ctx.createRadialGradient(lx, ly, 0, lx, ly, 13*k); b.addColorStop(0, `rgba(255,255,235,${(0.95*lit).toFixed(3)})`); b.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = b; ctx.fillRect(lx - 13*k, ly - 13*k, 26*k, 26*k); }
            ctx.restore(); } ctx.restore(); } } continue; }
    if (L.park) { const im = img[L.park]; if (im && im.naturalWidth) {   /* Busch Gardens: one park, not a loop. Sized so the whole skyline spans the screen exactly at the widest zoom-out; a whisper of drift otherwise */
        const vH0 = WORLD_H/(ZOOM*(THEME.zoom || 1)), wMax = (cv.width/(cv.height/vH0))/0.52, gz = S.gzv || 1;
        const zo = Math.max(0, Math.min(1, (1/gz - 1)/(1/0.52 - 1)));   /* L.scale at normal zoom, growing to span the screen edge to edge at the widest zoom-out */
        const sc = (L.scale || 1) + (1 - (L.scale || 1))*zo, w = wMax*sc, h = w*im.height/im.width, bse = L.base - (wMax*im.height/im.width - h)*0.285, p = Math.max(0, Math.min(1, (cam - START_X)/Math.max(1, LV_LEN())));
        const x = viewW/2 - w/2 + (0.5 - p)*0.07*w*(1 - zo);
        ctx.drawImage(im, x, bse - h, w, h); ctx.drawImage(im, 0, im.height - 3, im.width, 3, x, bse - 1, w, 420);   /* the hazy jungle carries on down behind the tree rows, so no sky shows through gaps in their canopy */ buRides(x, bse - h, w/im.width);
        const sk = STORM.k || 0; if (sk > 0.01) {   /* the chase storm: a light veil of low cloud, then sheets of distant rain hide the park */
          const n = (TOD_NOW || 'A') === 'N', c = n ? '18,22,36' : (TOD_NOW === 'S' ? '70,62,74' : '92,100,114'), top = bse - h - 140, g = ctx.createLinearGradient(0, top, 0, L.base + 10);
          g.addColorStop(0, `rgba(${c},${(0.22*sk).toFixed(3)})`); g.addColorStop(0.45, `rgba(${c},${(0.34*sk).toFixed(3)})`); g.addColorStop(1, `rgba(${c},${(0.3*sk).toFixed(3)})`);   /* Nov 22: thinner, so the coasters keep their colour */
          ctx.fillStyle = g; ctx.fillRect(-20, top, viewW + 40, L.base + 10 - top);
          if (sk > 0.25) stRainFar(viewW, topPad, L.base, 0.38, 0.42); } } continue; }
    if (L.gir) { const U = 2600, G = [[380, 2, 175, 0, 0.47], [1700, 1, 165, 1, 0.43]], c2 = cam*L.speed, T = TT || 0;   /* Busch: Serengeti giraffes wandering just behind the construction fence */
      for (let u = Math.floor((c2 - 300)/U); u*U < c2 + viewW + 300; u++) for (const [gx, k, h, walk, nb] of G) { const im = img['bu_gir' + k]; if (!im || !im.naturalWidth) continue;
        const w = im.width*h/im.height, mv = walk ? (T*7 + u*91) % 420 : 0, x = u*U + gx + mv - c2, foot = 222 + h*(1 - nb);   /* the neck base sits right at the top of the fence: everything below is behind it */
        if (x > viewW + 50 || x + w < -50) continue; const bob = walk ? Math.abs(Math.sin(T*2.6 + gx))*1.2 : 0;
        ctx.save(); ctx.filter = 'brightness(.82) saturate(.85)';
        if (k === 3) { ctx.translate(x + w*0.35, foot); ctx.rotate(Math.sin(T*0.9 + u)*0.025); ctx.drawImage(im, -w*0.35, -h, w, h); }   /* the one nibbling sways its long neck a touch */
        else ctx.drawImage(im, x, foot - h - bob, w, h);
        ctx.restore(); } continue; }
    if (L.wall) { const im = img[L.wall]; if (im && im.naturalWidth) ctx.drawImage(im, -40, L.y, viewW + 80, L.h); continue; }   /* Busch: a flat-topped wall of low haze behind the farthest trees, so nothing shows through the dips in their canopy */
    if (L.birds) { const T = TT || 0, c2 = cam*L.speed;   /* Busch: a couple of loose flocks drifting over the park */
      ctx.save(); ctx.strokeStyle = 'rgba(30,40,60,.72)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let f = 0; f < 3; f++) { const span = viewW + 400, bx = ((f*520 + T*(12 + f*5) - c2) % span + span) % span - 200, by = -150 + f*46 + Math.sin(T*0.3 + f)*10;
        for (let b = 0; b < 5; b++) { const x = bx + b*17 - (b % 2)*6, y = by + Math.abs(b - 2)*7 + Math.sin(T*1.1 + b)*2, fl = Math.sin(T*7 + b*1.7 + f), wg = 4.2, dy = 2.4*fl;
          ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x - wg, y - dy); ctx.quadraticCurveTo(x - wg*0.4, y - dy*0.4 - 1.2, x, y); ctx.quadraticCurveTo(x + wg*0.4, y - dy*0.4 - 1.2, x + wg, y - dy); ctx.stroke(); } }
      ctx.restore(); continue; }
    if (L.land) { const im = img[L.land]; if (im && im.naturalWidth) { const x = (START_X + LV_LEN()*L.at)*L.speed + viewW*0.2 - cam*L.speed; if (x < viewW && x + im.width > 0) ctx.drawImage(im, Math.floor(x), L.y); } continue; }   /* a one-off landmark at its spot along the level (the Busch palace) */
    if (L.fx) { officeFX(L.fx, cam, viewW, topPad); continue; }
    if (L.props) { if (L.tuck) { ctx.save(); ctx.beginPath(); ctx.rect(-50, -2000, viewW + 100, 2000 + L.base - L.tuck); ctx.clip(); } drawProps(cam*L.speed, viewW, L.base); if (L.tuck) ctx.restore(); continue; }   // tuck: the floor hides a sliver of their feet   // street furniture on the pavers, same depth as the shops
    if (L.pave) { const [y0, y1, c0, c1] = L.pave, g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(-20, y0, viewW + 40, y1 - y0); continue; }   // the walkway under the shop arcades: same level as the sidewalk
    if (L.roadUnder) { const r = img[THEME.road], w = r.width; let o = -(cam % w); if (o > 0) o -= w; for (let x = o; x < viewW; x += w) ctx.drawImage(r, Math.floor(x), THEME.roadY, w + 1, r.height); continue; }   // the street again, right under the curb strip, so the strip can melt into it with no line
    if (L.critters) { drawCritters(L.critters, cam, viewW); continue; }   // strays on the front lawns, moving with the houses
    if (L.wires) { drawWires(L.wires, cam, viewW); continue; }   // utility poles: drawn, so they never run out and the gaps stay even
    if (L.haze) { const [y0, y1, c0, c1] = L.haze, g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(-20, y0, viewW + 40, y1 - y0); continue; }   // night mist between the city and the shops
    const im = img[L.k], den = im.__den || 1, w = im.width/den, ih = im.height/den, h = im.height*(WORLD_H/ (L.k==='sky'?im.height:im.height));   /* Nov 23: hi-res art (2 pixels per world unit) is drawn at its normal size, so it stays sharp on a phone */
    if (L.pan && L.live === 'stadium' && CHS.on && im.width > viewW) { /* Nov 21, Raymond James boss chase: the meetup is at the FAR end of the stadium. When the storm hits, rain and murk
        swallow the field, the panorama quietly wraps around to its start, and the murk only lifts once the join has scrolled out of sight. */
        const P = S.pano || (S.pano = {x0: S.x, s: im.width - viewW, ob: 0}), W = im.width, rate = (W - viewW)/((LEVELS[LV] && LEVELS[LV].dist) || 15000);
        const seamAt = sv => W - (sv % W), near = sv => { const x = seamAt(sv); return x > -120 && x < viewW + 260; };   /* the join between the end and a fresh start, on screen (with margin)? */
        const stormy = (STORM.k || 0) > 0.55, want = P.s + Math.max(0, S.x - (P.xl == null ? S.x : P.xl))*rate; P.xl = S.x;
        if (stormy && (P.ob > 0.97 || !near(want))) P.s = want;   /* only scroll on when the join is hidden or nowhere near */
        else if (!stormy && (!near(want) || P.ob > 0.97) && P.s > W - viewW + 1) P.s = want;
        const obT = (stormy || P.ob > 0.02) && near(P.s + 40) ? 1 : 0;   /* once hidden, the join stays hidden until it has scrolled away, even if the storm is clearing */ P.ob += (obT - P.ob)*Math.min(1, (KDT || 0.016)*(obT ? 1.1 : 0.45));
        const o = -(P.s % W); ctx.drawImage(im, Math.floor(o), L.y); if (o + W < viewW) ctx.drawImage(im, Math.floor(o + W), L.y);
        stadiumLife(Math.floor(o), L.y, viewW, L.life); if (o + W < viewW) stadiumLife(Math.floor(o + W), L.y, viewW, L.life);   /* the wrapped copy gets its jumbotrons (and their storm static) too */
        if (P.ob > 0.01) { const sk = P.ob, top = L.y - 40, bot = L.y + im.height, g = ctx.createLinearGradient(0, top, 0, bot), c = (TOD_NOW || 'A') === 'N' ? '16,20,32' : '84,92,106';
          g.addColorStop(0, `rgba(${c},${(0.75*sk).toFixed(3)})`); g.addColorStop(0.5, `rgba(${c},${(0.93*sk).toFixed(3)})`); g.addColorStop(1, `rgba(${c},${(0.9*sk).toFixed(3)})`);
          ctx.fillStyle = g; ctx.fillRect(-20, top, viewW + 40, bot - top); if ((STORM.k || 0) > 0.3) stRainFar(viewW, topPad, bot, 1.4*sk, 1.3*sk); }
        continue; }
    if (L.pan) { const pr = Math.max(0, Math.min(1, (S.x - START_X)/LV_LEN())); const px = Math.floor(im.width > viewW ? -(im.width - viewW)*pr : (viewW - im.width)/2); ctx.drawImage(im, px, L.y); if (L.live === 'stadium') stadiumLife(px, L.y, viewW, L.life); continue; }   // one-of-a-kind panorama: crosses exactly once over the level
    if (L.fixed) { const pr = Math.max(0, Math.min(1, (S.x - START_X)/(END_X - START_X))), f = L.drift ? L.drift[0] + (L.drift[1] - L.drift[0])*pr : 0;   // barely moves: slides in from the right edge over the whole level
      ctx.drawImage(im, Math.floor(viewW - im.width*f), L.y); stOver(L.k, Math.floor(viewW - im.width*f), L.y, im.width, im.height); continue; }   // f = how much of the skyline has slid in from the right edge
    let off = -((cam*L.speed) % w); if (off > 0) off -= w;
    if (L.sky && ((L.k === 'b_sky' && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'beach' && (TOD_NOW === 'N' || TOD_NOW === 'S' || TOD_NOW === 'M' || TOD_NOW === 'A')) || (L.k === 'r_sky' && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'river' && (TOD_NOW === 'A' || TOD_NOW === 'N' || TOD_NOW === 'S' || TOD_NOW === 'M')) || ((TOD_NOW === 'S' || TOD_NOW === 'M' || TOD_NOW === 'A' || TOD_NOW === 'N') && ((L.k === 's_sky' && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'stadium'))) || (L.k === 'l2_sky' && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'night' && (TOD_NOW === 'M' || TOD_NOW === 'N')) || (L.k === 'bu_sky' && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'busch' && (TOD_NOW === 'M' || TOD_NOW === 'A' || TOD_NOW === 'N')))) {   /* (Busch only: Thrift's hidden bu_sky is left alone) (Ybor sunset and Busch sunset: back on their previous skies, Nov 27; Ybor morning + night painted, and the painted night replaces the layer's old code stars because this branch ends with continue) */ const stp = L.k === 'b_sky' || L.k === 'l2_sky', sk = L.k === 's_sky' ? 'stad' + TOD_NOW : L.k === 'l2_sky' ? 'ybor' + TOD_NOW : L.k === 'bu_sky' ? 'bu' + TOD_NOW : (L.k === 'b_sky' ? 'stp' : 'riv') + (TOD_NOW === 'S' ? 'S' : L.k === 'b_sky' && TOD_NOW === 'M' ? 'M' : L.k === 'b_sky' && TOD_NOW === 'A' ? 'A' : L.k === 'r_sky' && TOD_NOW === 'N' ? 'N' : L.k === 'r_sky' && TOD_NOW === 'M' ? 'M' : ''); skyxLoad(sk); const K = {stp: STP_N2, stpS: STP_S2, riv: RIV_A2, rivN: RIV_N2, rivS: RIV_S2, stadS: STAD_S2, yborS: YBOR_S2, buS: BUSCH_S2, stpM: STP_M2, stpA: STP_A2, rivM: RIV_M2, stadM: STAD_M2, stadA: STAD_A2, stadN: STAD_N2, yborM: YBOR_M2, yborN: YBOR_N2, buM: BUSCH_M2, buA: BUSCH_A2, buN: BUSCH_N2}[sk];   /* + Busch sunset (bu_sky: the old sw/skyH sizing is not used for the painted sky; storm laid out as before) */   /* Nov 27: + Stadium sunset (s_sky, storm laid out like Riverwalk's) and Ybor sunset (l2_sky, storm laid out like St Pete's; no code stars) */   /* Nov 27: St Pete night (sky N2 + twinkling stars + moon) and Riverwalk afternoon (sky A2): painted skies from sky_painter.js */
      if (K) { skyxDraw(ctx, K, cam*L.speed, viewW, -topPad, S.t, scale);
        if (stp) { const H = WORLD_H + SKY_TP0 - 40, ws = im.width*H/im.height; let o3 = -((cam*L.speed) % ws); if (o3 > 0) o3 -= ws;   /* the storm calls, unchanged, laid out as before */
          for (let x = o3; x < viewW; x += ws) { stOver(L.k, Math.floor(x), -SKY_TP0, ws + 1, H, true); stCapStorm(L.k, Math.floor(x), ws + 1, topPad); stCap(L.k, Math.floor(x), ws + 1, topPad); } }
        else { const H = L.skyH ? Math.max(L.skyH, L.skyBot + SKY_TP0 + 2) : (WORLD_H + SKY_TP0 - 40), y0 = L.skyBot - H, w = L.sw === 'fit' ? H*im.width/im.height : (L.sw || im.width); let o = -((cam*L.speed) % w); if (o > 0) o -= w;
          stTopFill(L.k, viewW, topPad, y0); for (let x = o; x < viewW; x += w) stOver(L.k, Math.floor(x), Math.floor(y0), w + 1, H, true); }
        stSkyGen(cam*L.speed, viewW, topPad, WORLD_H + topPad - 40); stClouds(viewW, topPad); stSkyDim(viewW, topPad, WORLD_H + topPad - 40); continue; } }
    if (L.sky && L.skyBot != null) { const H = L.skyH ? Math.max(L.skyH, L.skyBot + SKY_TP0 + 2) : (WORLD_H + SKY_TP0 - 40), y0 = L.skyBot - H;
      if (L.topFromArt && !im.__topC) { try { const c = document.createElement('canvas'); c.width = 1; c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0, im.width, 6, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; im.__topC = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (_) { im.__topC = L.skyTop; } }
      const topC = (L.topFromArt && im.__topC) || L.skyTop;   /* Nov 23: zoomed out, the sky carries on above in the art's own flat top colour: no band, no gap */
      if (L.sw) { const w = L.sw === 'fit' ? H*im.width/im.height : L.sw; let off = -((cam*L.speed) % w); if (off > 0) off -= w; if (y0 > -topPad) { ctx.fillStyle = topC; ctx.fillRect(0, -topPad, viewW, y0 + topPad + 2); stTopFill(L.k, viewW, topPad, y0); } for (let x = off; x < viewW; x += w) { ctx.drawImage(im, Math.floor(x), Math.floor(y0), w + 1, H); stOver(L.k, Math.floor(x), Math.floor(y0), w + 1, H, true); } stSkyGen(cam*L.speed, viewW, topPad, WORLD_H + topPad - 40); stClouds(viewW, topPad); stSkyDim(viewW, topPad, WORLD_H + topPad - 40); continue; }   /* Busch: a cel-painted sky drawn smaller so it stays crisp on a phone */ if (y0 > -topPad) { ctx.fillStyle = topC; ctx.fillRect(0, -topPad, viewW, y0 + topPad + 2); stTopFill(L.k, viewW, topPad, y0); } for (let x = off; x < viewW; x += w) { ctx.drawImage(im, Math.floor(x), Math.floor(y0), w+1, H); stOver(L.k, Math.floor(x), Math.floor(y0), w+1, H, true); } stSkyGen(cam*L.speed, viewW, topPad, WORLD_H + topPad - 40); stClouds(viewW, topPad); stSkyDim(viewW, topPad, WORLD_H + topPad - 40); continue; }   /* sky lifted: its misty bottom sits on the horizon, plain sky color fills above */
    if (L.sky && L.keep && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'day' && TOD_NOW === 'M') { skyxLoad('chM'); if (CHAPEL_M2) { const Hc = WORLD_H + SKY_TP0 - 40;   /* Nov 27: Chapel morning: painted sky M2 (covers world y -830..410), the storm still on top */
      skyxDraw(ctx, CHAPEL_M2, cam*L.speed, viewW, -topPad, S.t, scale); stSkyGen(cam*L.speed, viewW, topPad, Hc); stClouds(viewW, topPad); stSkyDim(viewW, topPad, Hc); continue; } }
    if (L.sky && L.keep && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'day' && TOD_NOW === 'S') { skyxLoad('chS'); if (CHAPEL_S2) { const Hc = WORLD_H + SKY_TP0 - 40;   /* Nov 27: Chapel sunset: painted sky S2 (covers world y -830..410), the storm still on top */
      skyxDraw(ctx, CHAPEL_S2, cam*L.speed, viewW, -topPad, S.t, scale); stSkyGen(cam*L.speed, viewW, topPad, Hc); stClouds(viewW, topPad); stSkyDim(viewW, topPad, Hc); continue; } }
    if (L.sky && L.keep && ((LEVELS[LV] && LEVELS[LV].theme) || 'day') === 'day' && TOD_NOW === 'N') { cnsLoad(); if (CHAPEL_N2) { const Hc = WORLD_H + SKY_TP0 - 40;   /* Nov 27: Chapel night: sky N2 + twinkling code-drawn stars (covers world y -830..410: no flat band zoomed out). The storm still goes on top. */
      cnsDraw(ctx, CHAPEL_N2, cam*L.speed, viewW, -topPad, S.t, scale); stSkyGen(cam*L.speed, viewW, topPad, Hc); stClouds(viewW, topPad); stSkyDim(viewW, topPad, Hc); continue; } }
    if (L.sky && L.keep && im.height > im.width*0.5) { const Hb = WORLD_H + SKY_TP0 - 40, w2 = Hb*2.85, h2 = w2*im.height/im.width, lift = Hb*0.24, y0 = Hb - SKY_TP0 - lift - h2;   /* the cloud band lifted up above the treeline */ let o2 = -((cam*L.speed) % w2); if (o2 > 0) o2 -= w2;   /* Nov 23: a tall sky (Chapel night): same scale across, tall enough that zooming out never runs off the top */
      if (y0 > -topPad) { ctx.fillStyle = im.__capCol || '#06101f'; ctx.fillRect(0, -topPad, viewW, y0 + topPad + 2); }
      if (!im.__botCol) { try { const c = document.createElement('canvas'); c.width = 1; c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, im.height - 2, im.width, 2, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; im.__botCol = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (_) { im.__botCol = '#1c2c4c'; } }
      ctx.fillStyle = im.__botCol; ctx.fillRect(0, Math.floor(y0 + h2) - 1, viewW, lift + 4);
      for (let x = o2; x < viewW; x += w2) ctx.drawImage(im, Math.floor(x), Math.floor(y0), w2 + 1, h2); stSkyGen(cam*L.speed, viewW, topPad, Hb); stClouds(viewW, topPad); stSkyDim(viewW, topPad, Hb); continue; }
    if (L.sky && L.keep) { const H = WORLD_H + SKY_TP0 - 40, w2 = im.width*H/im.height; let o2 = -((cam*L.speed) % w2); if (o2 > 0) o2 -= w2; for (let x = o2; x < viewW; x += w2) { skyCapSoft(im, Math.floor(x), w2 + 1, topPad); ctx.drawImage(im, Math.floor(x), -SKY_TP0, w2 + 1, H); if (im.__capCol && topPad > SKY_TP0 + 0.5) { const y0 = -SKY_TP0, gr = ctx.createLinearGradient(0, y0 - 2, 0, y0 + 70); gr.addColorStop(0, im.__capCol); gr.addColorStop(0.14, im.__capCol); gr.addColorStop(1, im.__capCol.replace('rgb', 'rgba').replace(')', ',0)')); ctx.fillStyle = gr; ctx.fillRect(Math.floor(x), y0 - 2, w2 + 1, 72); } }   /* melts the picture's top edge into the fill */ stSkyGen(cam*L.speed, viewW, topPad, H); stClouds(viewW, topPad); stSkyDim(viewW, topPad, H); continue; }   /* Chapel: the sky keeps its proportions, so the moon stays round */
    if (L.sky) { const H = WORLD_H + SKY_TP0 - 40, ws = im.width*H/im.height; let o3 = -((cam*L.speed) % ws); if (o3 > 0) o3 -= ws;   /* Nov 23: scaled evenly (it used to be stretched taller than wide: an oval moon), with a calm fill of its own top colour above when zoomed out */
      for (let x = o3; x < viewW; x += ws) { skyCapSoft(im, Math.floor(x), ws + 1, topPad); ctx.drawImage(im, Math.floor(x), -SKY_TP0, ws + 1, H);
        if (im.__capCol && topPad > SKY_TP0 + 0.5) { const y0 = -SKY_TP0, gr = ctx.createLinearGradient(0, y0 - 2, 0, y0 + 70); gr.addColorStop(0, im.__capCol); gr.addColorStop(0.14, im.__capCol); gr.addColorStop(1, im.__capCol.replace('rgb', 'rgba').replace(')', ',0)')); ctx.fillStyle = gr; ctx.fillRect(Math.floor(x), y0 - 2, ws + 1, 72); }
        stOver(L.k, Math.floor(x), -SKY_TP0, ws + 1, H, true); stCapStorm(L.k, Math.floor(x), ws + 1, topPad);   /* Nov 26: the storm goes on top of the soft sunny cap too, and the sky above turns stormy (no bright blue band when the chase zooms out) */
        stCap(L.k, Math.floor(x), ws + 1, topPad); } stSkyGen(cam*L.speed, viewW, topPad, WORLD_H + topPad - 40); stClouds(viewW, topPad); stSkyDim(viewW, topPad, WORLD_H + topPad - 40); if (L.stars && STORM.k < 1 && (ctx.globalAlpha = 1 - STORM.k, true)) drawStars(cam*L.speed, viewW, topPad); continue; }
    // depth of field: far layers soften only while the camera pulls back over a crater
    const bk = L.blurK && img[L.blurK] ? Math.min(1, Math.max(0, (1 - gz)/0.14)) : 0;
    const cutBricks = B3ON() && L.k === 'l2_ground';      // preview: bricks come from the angled road instead
    if (cutBricks) { ctx.save(); ctx.beginPath(); ctx.rect(-50, -2000, viewW + 100, 2000 + THEME.roadY + 0.5); ctx.clip(); }
    if (L.wave) { crowdWave(im, off, w, L.y, viewW); continue; }
    for (let x = off; x < viewW; x += w) {
      const stA = STORM.k > 0.5 && (L.k === 'b_dunes' || L.k === 'b_sand') && stormImg(L.k) ? Math.max(0, 2 - STORM.k*2) : 1;   /* the sunny beach-goers and still palms fade away under the stormy strip */
      if (bk < 1 && stA > 0) { ctx.globalAlpha = stA; if (L.alpha) ctx.globalAlpha = L.alpha; ctx.drawImage(im, Math.floor(x), L.y, w+1, ih); ctx.globalAlpha = 1; }
      if (STORM.k > 0) { if (L.k === 'b_dunes') stDunes(Math.floor(x), L.y, w + 1, ih); else stOver(L.k, Math.floor(x), L.y, w+1, ih); }
      if (bk > 0) { ctx.save(); ctx.globalAlpha = bk; ctx.drawImage(img[L.blurK], Math.floor(x), L.y, w+1, ih); ctx.restore(); }
      if (L.twinkle) drawTwinkles(Math.floor(x), L.y, 1 - bk*0.6);
      if (L.neon) drawNeon(L.neon, Math.floor(x), L.y);
    }
    if (cutBricks) ctx.restore();
  }
  if (THEME.road === 'b_road') {   /* St Pete: the street painted on the bottom of the sidewalk art melts into the long street below it, so there's no line where they meet */
    const r = img.b_road, w = r.width, tl = roadTall(r, false), sr = STORM.k > 0 && stormImg('b_road'), ts = sr && roadTall(sr, true), y0 = THEME.roadY - 136, y1 = THEME.roadY + 8, NS = 36, sh = (y1 - y0)/NS;   /* the whole painted street under the curb is covered (its darker versions are stored squeezed and came out in blocks); only the shade right under the curb is kept */
    let off = -(cam % w); if (off > 0) off -= w;
    for (let i = 0; i < NS; i++) { const u = Math.min(1, (i + 0.5)*sh/30), al = u*u*(3 - 2*u), y = y0 + i*sh, sy = y >= THEME.roadY - 0.01 ? y - THEME.roadY : Math.max(0, Math.min(tl.height - sh, THEME.roadY - y - sh));   /* above the join: mirrored; below it: the very same rows that are underneath (the sidewalk art hangs a little past the join) */   /* mirrored about the join, so the grain runs straight through */
      for (let x = off; x < viewW; x += w) { ctx.globalAlpha = al; const dh = sh + 0.5; ctx.drawImage(tl, 0, sy, w, sh, Math.floor(x), y, w + 1, dh); if (ts) { ctx.globalAlpha = al*STORM.k; ctx.drawImage(ts, 0, sy, w, sh, Math.floor(x), y, w + 1, dh); } } }
    ctx.globalAlpha = 1; }
  if (B3ON() && THEME.roadH) drawBricks3D(img[THEME.road], cam, viewW);
  ctx.restore();
  drawChaseGlitch(cam, viewW, topPad);
  for (const g of visGaps) drawCrater(g, cam);
  if (THEME.topLine) { ctx.fillStyle = '#16141e'; ctx.fillRect(-20, THEME.topLine, viewW + 40, 1.5); }   // one even outline along the sidewalk's back edge, craters included
  { const sg = img['sign' + (LV + 1)], SH = [250, 270, 215][LV] || 240;   // welcome sign, once, at the start of the level
    if (sg) { const sw = SH*sg.width/sg.height, sx = START_X - 70 - cam;
      if (sx > -sw && sx < viewW + sw) ctx.drawImage(sg, sx - sw/2, GROUND_Y - 14 - SH, sw, SH); } }
  for (const h of hoops) if (!h.hide && Math.abs(h.x - cam - viewW/2) < viewW) drawHoop(h, cam);
  drawChickens(cam, viewW, 'walk'); drawChickens(cam, viewW, 'road');
  for (const g of visGaps) drawGeysers(g, cam);
  for (const g of visGaps) drawCables(g, cam);
  for (const g of visGaps) drawPlats(g, cam);
  for (const g of visGaps) drawTide(g, cam);
  drawExtras(cam); S.__dkb = false; try { if (window.__NEW && S.skate && !S.skate.trick && S.plat && S.plat.rail && skPoseKey() === 'nt_dk') S.__dkb = drawSkPose(S.x - cam, 'nt_dk'); } catch (_) {} drawSkate(cam);   /* Dec 2 (test version): the darkslide is drawn before the rails, so the rail passes in front of the board */
  drawFurn(cam); drawBossBack(cam); tkDraw(cam, viewW); stBgGrade(cam, viewW, topPad); outGrade(cam, viewW, topPad); drawChase(cam);
  for (const g of visGaps) drawBridge(g, cam);
  // shadow
  const sx = S.x - cam;
  { const fy = S.plat ? S.plat.y : (solidAt(S.x) && S.y < 2 ? GROUND_Y : null);
    if (fy !== null && tutRiseT() == null && THEME.lowSun) lowSunShadow(sx, fy, Math.max(0.3, 1 + (S.y - (fy - GROUND_Y))/400)); else if (fy !== null && tutRiseT() == null) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(sx, fy + 2, 30*Math.max(0.3, 1 + (S.y - (fy - GROUND_Y))/400), 6, 0, 0, Math.PI*2); ctx.fill(); } }
  const TRK = S.skate && S.skate.trick && img['sk_' + trkKey(S.skate.trick)] && img['sk_' + trkKey(S.skate.trick)].naturalWidth;
  const SKS = S.skate && !TRK ? skPoseKey() : null;   /* a drawn skating pose (board included) */
  if (S.skate && !TRK && !SKS) drawBoard(sx, GROUND_Y + S.y + RISE_Y - 9, S.gnd ? 0 : Math.max(-0.35, Math.min(0.35, S.vy/2600)));
  if (BAILB) { const B = BAILB, now = performance.now(); if (!B.t0) B.t0 = now; const t = (now - B.t0)/1000;   /* the board he bailed off, cartwheeling away */
    const bx = sx + bailX(B, t) - S.x, by = GROUND_Y + RISE_Y - 9 + Math.min(0, B.y + B.vy*t + 900*t*t), down = B.y + B.vy*t + 900*t*t >= 0;
    if (t > BAIL_T) BAILB = null; else drawBoard(bx, by, down ? (B.r0 ?? (B.r0 = Math.round(t*9/Math.PI)*Math.PI)) : t*9, Math.max(0, Math.min(1, (BAIL_T - t)/0.6))); }
  slickDraw(cam); drawLamps(cam, false); drawBouncers(cam); try { if (window.__FT) VLT.draw(cam); } catch (_) {} drawFoodL(cam); drawTrails(cam);
  for (const d of demons) if (d.type === 'golem') drawGolem(d, cam); else if (d.type === 'floatie') drawFloatie(d, cam); else if (d.type === 'drone') drawDrone(d, cam); else if (d.type === 'pigeons') drawPigeons(d, cam); else if (d.type === 'gate') drawGate(d, cam); else if (d.type === 'slushie') drawSlush(d, cam);   /* the golem goes behind Naje: his punches land on the front of it */
  for (const d of demons) if (!NEWT.includes(d.type) && (d.state === 'held' || d.state === 'flung' || (d === S.target && S.atk > 0 && S.atkType === 'kick'))) drawOneDemon(d, cam);   /* (the new enemies draw themselves) */
  const spin = S.combo && S.combo.type === 'cannon' ? S.combo.spin : 0;
  const drawMe = (ang, alpha) => {
    if (S.hs) { try { if (HSP.draw(sx)) return; } catch (_) { S.hs = null; } }   /* Nov 29 test version: the handspring */
    if (S.vault) { try { VLT.naje(sx); return; } catch (_) { S.vault = null; } }   /* Nov 28 test version: mid-vault he is posed by the vault's own keyframes */ if (S.zip) { drawZipNaje(cam); return; }
    if (S.lamp || (S.lampFly && !(window.__NEW && (S.skate || S.lampFly.t >= PS_UNT))) || (window.__NEW && S.lampLand)) { drawLampNaje(cam); return; }   /* Dec 1 (editor version, 12:10): once he untucks from the pole leap (0.35 s) he's the puppet in his regular jump pose, which leads smoothly into the landing roll */   /* Nov 30 test version: on the board he's back in his skating air pose the moment he lets go */
    ctx.save(); const WM = ctx.getTransform();
    if (window.__NEW) { const iv = S.inv || 0; if (iv > (S.invPrev || 0) + 0.3 && iv >= 0.95 && iv < 5) S.blinkTo = window.__NEW ? 0 : S.t + iv;   /* Dec 2 (editor version): no hurt blink */ S.invPrev = iv; }   /* Dec 1 (editor version): the blink only means "he got hurt" (a hit, a bail, a fall): his own attacks still make him briefly untouchable, but no longer make him flash */
    if (S.inv > 0 && !S.combo && Math.floor(S.inv*14)%2 === 0 && (!window.__NEW || S.t < (S.blinkTo || 0))) ctx.globalAlpha = 0.45;   // blink while recovering
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.translate(sx, GROUND_Y + S.y + RISE_Y - (S.skate ? 15 : 0));
    ctx.scale(CHAR_SCALE, CHAR_SCALE);
    const tilt = (S.combo ? 0 : 20*S.ab*(S.jm ?? 1)*S.face*(S.atk > 0 ? 0.3 : 1)) + (S.skate ? 0 : 9*(S.iceW || 0)*Math.sin(S.t*7.5) - 5*(S.iceW || 0)*Math.max(-1, Math.min(1, (S.vx || 0)/300))*S.face);   // (on the slick: he teeters, leaning back as he slides)   // pitched into the leap (only when jumping on the move)
    const st = S.stretch || 0; if (st > 0) ctx.scale(1 - 0.1*st, 1 + 0.22*st);   // springy stretch on take-off
    if (S.land > 0 && S.gnd) { const q = Math.sin(S.land*Math.PI); ctx.scale(1 + 0.07*q, 1 - 0.09*q); }   // squash on landing
    if (ang || tilt) { const pv = STAND_LOW + 170; ctx.translate(0, -pv); ctx.rotate(rad(ang + tilt)); ctx.translate(0, pv); }
    const drain = demons.some(d => d.type === 'scam' && d.state === 'scan');
    if (S.boost > 0) { const pulse = 0.7 + 0.3*Math.sin(S.t*10); ctx.save(); ctx.shadowColor = `rgba(70,190,255,${pulse})`; ctx.shadowBlur = 22*VIEW.scale; drawPuppet(); drawPuppet(); ctx.restore(); }
    if (drain) {     // glow pass: every piece casts a red glow, then the normal drawing covers the inner part
      const pulse = 0.75 + 0.25*Math.sin(S.t*18);
      ctx.save(); ctx.shadowColor = `rgba(255,30,40,${pulse})`; ctx.shadowBlur = 16*VIEW.scale;
      drawPuppet(); drawPuppet(); ctx.restore();
    }
    if (img.nj_sc1 && img.nj_sc1.naturalWidth && ((BSQ && bqNajeI() >= 0) || najePreI() >= 0)) drawScaredB(BSQ && bqNajeI() >= 0 ? bqNajeI() : najePreI(), WM); else if (XF && img.nj_sc1 && img.nj_sc1.naturalWidth) drawScared(); else { KICK_W = (S.bubble || S.broke > 0 || alpha < 1 || L.tutorial) ? null : WM; drawPuppet(); KICK_W = null; }
    ctx.restore();
  };
  if (TUT.out && TUT.out.u > 0.01) tutOutBlur(TUT.out.u);   /* Nov 26: the world behind him melts out of focus as the camera closes in */
  const glM0 = GL.cap ? glLayer(0) : null;   /* Naje's sheet */
  if (S.combo && S.combo.type === 'cannon' && TKL.board) { const pv = (STAND_LOW + 170)*CHAR_SCALE, cy = GROUND_Y + S.y + RISE_Y - pv, a = rad(spin); drawBoard(sx - Math.sin(a)*pv*0.4, cy + Math.cos(a)*pv*0.4, a, 1); }   /* skating: the board stays stuck to his feet through the spin */
  if (S.combo && S.combo.type === 'cannon') {
    for (let g = 3; g >= 1; g--) drawMe(spin - g*28, 0.14*(4-g));
    // falling speed lines above the ball
    if (S.combo.t > 0.14) { ctx.save(); ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { const lx = sx + i*12, top = GROUND_Y + S.y - 120 - (2-Math.abs(i))*14; ctx.beginPath(); ctx.moveTo(lx, top - 40); ctx.lineTo(lx, top); ctx.stroke(); }
      ctx.restore(); }
  }
  const rt = tutRiseT(); let lip = null;
  if (rt != null && riseOff(rt) >= 98) { S.db = Math.min(0.5, Math.max(0, (rt - RISE.start)*3)); FACE_OVR = 'h_shock'; S.riseDb = true; }   /* rides up braced and wide-eyed, exactly like the menu lift */
  else if (S.riseDb) { FACE_OVR = null; S.db = Math.max(0, S.db - (1/60)*1.6); if (S.db <= 0) S.riseDb = false; }   /* on flat ground: eases back to normal */
  let tutE = null; if (rt != null) { const e = tutE = drawTutHole(cam, rt); drawTutBeam(e, rt, false); ctx.save(); ctx.beginPath(); ctx.moveTo(-50, -3000); ctx.lineTo(viewW + 50, -3000); ctx.lineTo(viewW + 50, e.Rc[1]); ctx.lineTo(...e.Rc); ctx.lineTo(...e.Bc); ctx.lineTo(...e.Lc); ctx.lineTo(-50, e.Lc[1]); ctx.closePath(); ctx.clip(); RISE_Y = rt < RISE.start ? 2000 : riseOff(rt); }   // not drawn at all until the rise begins
  if ((S.broke || 0) > 0) {     // empty-pockets cinematic: puppet -> pixel swap -> drawn frames (3 tugs) -> pixel swap -> puppet
    const c = BROKE_T - S.broke, FEET = 0.4761, a0 = PK_IN, a1 = PK_IN + PK_PX, a2 = a1 + PK_ANIM, a3 = a2 + PK_PX;
    const frameAt = t => { let tt = Math.max(0, t), i = 0; while (i < PK_KF.length - 1 && tt > PK_KF[i][1]) { tt -= PK_KF[i][1]; i++; } return i; };
    const drawPK = key => { const im = img['pk_' + key], H = im.height*198/490, W = im.width*H/im.height; ctx.drawImage(im, sx - FEET*W, GROUND_Y + S.y - H, W, H); };
    const pixSwap = (from, to, p) => { const blk = 1 + 8*Math.sin(Math.min(1, p)*Math.PI); drawPix(p < 0.5 ? from : to, sx, blk); };
    if (c < a0) drawMe(spin, 1);
    else if (c < a1) pixSwap(() => drawMe(spin, 1), () => drawPK('A'), (c - a0)/PK_PX);
    else if (c < a2) { const i = frameAt(c - a1); drawPK(PK_KF[i][0]);
      const lint = () => { for (const side of [-1, 1]) for (let j = 0; j < 4; j++) fx.push({k:'dust', cine: 1, x: S.x + side*30 + (Math.random() - .5)*10, y: GROUND_Y + S.y - 92, vx: side*(40 + Math.random()*60), vy: -30 - Math.random()*50, t: 0, r: 3 + Math.random()*3}); };
      if (!PAUSED && PK_KF[i][0] === 'B' && !S['lint' + i]) { S['lint' + i] = 1; lint(); } }
    else if (c < a3) pixSwap(() => drawPK('A'), () => drawMe(spin, 1), (c - a2)/PK_PX);
    else drawMe(spin, 1);
  } else { for (let i = 0; i < 9; i++) S['lint' + i] = 0; const shv = chShove(), byL = GROUND_Y + S.y + RISE_Y;   /* Nov 22: the ghost copies are gone; a wind hit leans him back a step instead */
    if (shv > 0) { ctx.save(); ctx.translate(sx - 26*shv, byL); ctx.rotate(-0.13*shv); ctx.translate(-sx, -byL); }
    const tkl = TKL.lean; if (tkl > 0.01) { ctx.save(); ctx.translate(sx, byL - 80); ctx.rotate(0.42*tkl); ctx.translate(-sx, -(byL - 80)); }   /* trick-kill: tipped forward, board first */
    if (CHS.on) chWindGlow(sx, SKS, false);
    stChar(sx, GROUND_Y + S.y + RISE_Y, S.swing ? 320 : 200, S.swing ? 660 : 380, 110, () => { if (S.boost > 0 && !S.swing && (TRK || SKS)) { const pulse = 0.7 + 0.3*Math.sin(S.t*10); ctx.save(); ctx.shadowColor = `rgba(70,190,255,${pulse})`; ctx.shadowBlur = 22*VIEW.scale; for (let i = 0; i < 2; i++) { if (!(TRK && drawTrick(sx))) drawSkPose(sx, SKS); } ctx.restore(); }   /* Nov 23: the same Locked In glow on the board as on foot */
      if (!(S.swing && drawSwing(sx)) && !(TRK && drawTrick(sx)) && !(SKS && !(window.__NEW && S.lamp) && (SKS === 'nt_dk' && S.__dkb ? true : drawSkPose(sx, SKS)))) drawMe(spin, 1);
      if (S.ff) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const ox = sx + (i - 1.5)*22 + Math.sin(S.t*30 + i)*3, oy = GROUND_Y + S.y - 210 - (i % 2)*18, L = 40 + 30*((i*37 + Math.floor(S.t*20)) % 3)/2; ctx.lineWidth = 3 - (i % 2); ctx.beginPath(); ctx.moveTo(ox, oy - L); ctx.lineTo(ox, oy); ctx.stroke(); } ctx.restore(); } }   /* speed lines streaming above him */, 0.34, S.skate ? 0.44 : 0.24, S.skate ? 0.58 : 0.78, S.skate ? 0.13 : 0); drawKoGlow(VIEW.cam);
    if (CHS.on) { chWindGlow(sx, SKS, true); chZip(sx, SKS); }
    if (tkl > 0.01) ctx.restore();
    if (shv > 0) ctx.restore();
    if (CHS.on) { drawWind(VIEW.cam); drawFresh(VIEW.cam); } }   /* on the board he's drained of more colour */
  if (rt != null) { ctx.restore(); RISE_Y = 0; if (tutE) drawTutBeam(tutE, rt, true);
    if (rt > RISE.start + RISE.dur + RISE.seam) { TUT.risen = true; S.camX = S.camX; tutShow(); } }
  if (glM0) glLayerEnd(glM0, 0); const glM1 = GL.cap ? glLayer(1) : null;   /* the customer's sheet */
  if (!XF) drawCustomer(cam); drawXF(cam); if (glM1) glLayerEnd(glM1, 1); const glM2 = GL.cap ? glLayer(2) : null; drawTapHint(cam); if (glM2) glLayerEnd(glM2, 2);   /* the brackets get a sheet too, so the hologram never traces them */ drawEdgeWarn(cam);
  if (S.combo && S.combo.type === 'knee') { const c = S.combo, p = c.t/COMBO_TIME.knee;
    if (p > 0.3 && p < 0.55) { const k = toWorld(KNEE); (S.ktrail ||= []).push({x:k.x, y:k.y, t:S.t}); } }
  if (S.ktrail) { S.ktrail = S.ktrail.filter(q => S.t - q.t < 0.1); drawSwoosh(S.ktrail, cam, 12, '#ffb020'); }
  VIEW.scale = scale; VIEW.top = topPad; VIEW.cam = cam;
  { const ch = !!(S.bubble && S.bubble.locked); if (ch !== VIEW.chase) { VIEW.chase = ch; document.body.classList.toggle('chase', ch); if (!ch) keys.l = false; } }
  if (S.atk > 0) { const pt = toWorld(S.atkType === 'kick' || S.atkType === 'mma' ? FOOT : HAND); (S.trail ||= []).push({x:pt.x, y:pt.y, t:S.t}); }
  if (S.trail) S.trail = S.trail.filter(q => S.t - q.t < 0.11);
  drawAttackFx(cam);
  drawItems(cam);
  drawDemons(cam); drawInfoHint(cam);
  drawBolts(cam);
  drawBubble(cam);
  drawScans(cam);
  drawFx(cam); drawBossFront(cam);
  if (THEME.over && img[THEME.over]) { const im = img[THEME.over], w = im.width; let ox = -((cam*1.25) % w); if (ox > 0) ox -= w;   /* the deck overhead: closest thing to the camera, so it slides by fastest */
    for (let x = ox; x < viewW; x += w) ctx.drawImage(im, Math.floor(x), -topPad - 4, w + 1, im.height); }
  if (THEME.office && img.o_near) {   // near row: two strips of cubicle wall, then a gap with a water cooler / copier / coffee cart, repeat
    const im = img.o_near_fg || img.o_near, SC = 2.3, w = img.o_near.width*SC, PAR = 1.3, GAP = 650, U = w*2 + GAP, base = 394 + img.o_near.height*SC;
    const dy = (im.height - img.o_near.height)/2*SC, PR = [['o_cooler', 220], ['o_copier', 200], ['o_cart', 190]], c2 = cam*PAR;
    for (let u = Math.floor(c2/U) - 1; u*U < c2 + viewW + U; u++) { const x0 = u*U - c2;
      for (let k = 0; k < 2; k++) ctx.drawImage(im, Math.floor(x0 + k*w), 394 - dy, w + 1, im.height*SC);
      const pst = img.o_near_post; if (pst) ctx.drawImage(pst, Math.floor(x0 + w*2 - 2), 394 - dy, pst.width*SC, im.height*SC);   // metal end post where the wall stops
      continue;   // open gaps, no items
      const [pk, ph] = PR[((u % 3) + 3) % 3], src = img[pk], pim = src; if (!src) continue;
      const s = ph/src.height, pw = pim.width*s, phh = pim.height*s, cx = x0 + w*2 + GAP/2;
      ctx.drawImage(pim, Math.round(cx - pw/2), Math.round(base - 60 - src.height*s), pw, phh); } }
  if (THEME.roadBirds) drawCritters(THEME.roadBirds, cam, viewW);   // cranes standing in the street, closer to us than Naje
  if (THEME.fore) { const im = img.fore, w = im.width; let off = -((cam*1.3) % w); if (off > 0) off -= w;
    for (let x = off; x < viewW; x += w) ctx.drawImage(im, Math.floor(x), -topPad - 58 + (THEME.foreY || 0), w+1, im.height); }
  { const t = tutRiseT(); if (t != null && t < RISE.fade) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${1 - t/RISE.fade})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); } }
  stormDraw(cam, viewW, topPad, (rdt || 0.016)*swRain()); outFront(cam, viewW, topPad, rdt || 0.016); drawSunBreak(viewW, topPad);
  zapBolt(cam);
  if (THEME.office) officeGrade(viewW, topPad);
  screenGlitch(cam); drawXFScreen();
  if (CINE.spot > 0) drawBrokeSign(sx, BROKE_T - S.broke);
  if (CINE.blur > 0.01) zoomBlur(CINE.blur);
  drawKoCine(cam);
  if (S.end) { const e = S.end;
    if (['close', 'look', 'shock', 'offer', 'done', 'bsmile', 'bred', 'bfade'].includes(e.phase)) drawCloseUp();
    if (e.fade > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${e.fade})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); } }
  drawNextUp(rdt);
  updateHud(rdt || 0.016); LENS.draw(); zipTick();
  try { GLASS.tick(); } catch (_) {}
  CHOP.e();
  requestAnimationFrame(frame);
}

let PIX = null;
function drawBrokeSign(sx, c){
  const k = CINE.spot, W = cv.width;
  // BR0KE sign (the drawn one), flashing like an alarm, centered at shin height, 60% of the screen wide
  const T = img.pk_txt; if (!T || c < PK_IN + PK_PX) return;
  const tc = c - PK_IN - PK_PX, flash = 0.5 + 0.5*Math.cos(tc*Math.PI*2/0.55), a = k*Math.min(1, tc/0.12)*(0.15 + 0.85*Math.pow(flash, 0.6));
  const m = ctx.getTransform(), shin = m.f + m.d*(GROUND_Y - 30), cxs = m.e + m.a*sx, tw = W*0.6, th = tw*T.height/T.width;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(255,255,255,.7)'; ctx.shadowBlur = tw*0.02; ctx.drawImage(T, cxs - tw/2, shin - th/2, tw, th); ctx.restore();
}
let CH = null;
function drawPix(drawFn, sx, blk){   // draw him into a tiny canvas, then blow it up with hard pixel edges
  if (blk < 1.3) { drawFn(); return; }
  const x0 = sx - 95, y0 = GROUND_Y - 220, w = 190, h = 236, cw = Math.max(2, Math.ceil(w/blk)), ch = Math.max(2, Math.ceil(h/blk));
  if (!PIX) PIX = document.createElement('canvas');
  PIX.width = cw; PIX.height = ch; const real = ctx; ctx = PIX.getContext('2d'); ctx.setTransform(cw/w, 0, 0, ch/h, -x0*cw/w, -y0*ch/h);
  try { drawFn(); } finally { ctx = real; }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(PIX, x0, y0, w, h); ctx.restore();
}
let KO_BLOOM = null;
function drawKoCine(cam){ const t = koCineT(); if (t > 1.5) return; const ko = CHS.ko, m = ctx.getTransform();   /* the crash beat: hit flash, radial zoom blur toward the face plant, a hot bloom, easing out */
  const env = t < 0.05 ? t/0.05 : t < KO_CINE.hold ? 1 - 0.35*(t - 0.05)/(KO_CINE.hold - 0.05) : 0.65*Math.max(0, 1 - (t - KO_CINE.hold)/(1.5 - KO_CINE.hold));
  const wx = ko.x - cam + 40, wy = GROUND_Y - 30, px = m.a*wx + m.c*wy + m.e, py = m.b*wx + m.d*wy + m.f, W = cv.width, H = cv.height;
  const ocx = CINE.cx, ocy = CINE.cy; CINE.cx = px; CINE.cy = py; zoomBlur(0.26*env); CINE.cx = ocx; CINE.cy = ocy;
  if (!KO_BLOOM) KO_BLOOM = document.createElement('canvas'); const bw = Math.max(2, W >> 2), bh = Math.max(2, H >> 2); if (KO_BLOOM.width !== bw || KO_BLOOM.height !== bh) { KO_BLOOM.width = bw; KO_BLOOM.height = bh; }
  const bx = KO_BLOOM.getContext('2d'); bx.globalCompositeOperation = 'copy'; bx.filter = 'blur(3px) brightness(1.5) saturate(1.3)'; bx.drawImage(cv, 0, 0, bw, bh); bx.filter = 'none';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.38*env; ctx.drawImage(KO_BLOOM, 0, 0, W, H);   /* bloom: highlights glow and bleed */
  ctx.globalAlpha = 1; const fl = t < 0.16 ? 1 - t/0.16 : 0, R = Math.max(W, H)*(0.25 + 0.5*Math.min(1, t*3));
  const g = ctx.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(255,236,200,${(0.85*fl + 0.18*env).toFixed(3)})`); g.addColorStop(0.35, `rgba(255,170,90,${(0.35*fl + 0.08*env).toFixed(3)})`); g.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function zoomBlur(b){        // hyperspeed: fisheye bulge + radial zoom blur + RGB split, no lines
  const W = cv.width, H = cv.height, cx = CINE.cx, cy = CINE.cy;
  const mk = () => { const c = document.createElement('canvas'); return c; };
  if (!BLUR_CV) { BLUR_CV = mk(); CH = [mk(), mk(), mk()]; }
  for (const c of [BLUR_CV, ...CH]) if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const bx = BLUR_CV.getContext('2d'), grab = () => { bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalCompositeOperation = 'copy'; bx.drawImage(cv, 0, 0); bx.globalCompositeOperation = 'source-over'; };
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  // 1) bulge: rings closer to the middle get magnified more
  grab(); const R = Math.hypot(W, H)*0.6, N = 7;
  for (let i = 0; i < N; i++) { const r = R*(1 - i/N), sc = 1 + b*0.22*(i/N);
    ctx.save(); if (i) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.clip(); }
    ctx.drawImage(BLUR_CV, cx - cx*sc, cy - cy*sc, W*sc, H*sc); ctx.restore(); }
  // 2) radial zoom blur
  grab(); const n = 10;
  for (let i = 1; i <= n; i++) { const sc = 1 + b*0.16*i/n; ctx.globalAlpha = 1/(i + 1); ctx.drawImage(BLUR_CV, cx - cx*sc, cy - cy*sc, W*sc, H*sc); }
  ctx.globalAlpha = 1;
  // 3) chromatic split: red pushed out, blue pulled in
  grab(); const cols = ['#f00', '#0f0', '#00f'], spread = [1 + b*0.025, 1, 1 - b*0.02];
  CH.forEach((c, j) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(BLUR_CV, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = cols[j]; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; });
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  CH.forEach((c, j) => { const sc = spread[j]; ctx.drawImage(c, cx - cx*sc, cy - cy*sc, W*sc, H*sc); });
  ctx.restore();
}
// opening title screen: every piece is its own layer that pops in, then floats
(function(){
  const T = document.getElementById('title'); if (!T) return;
  const set = (sel, src) => T.querySelectorAll(sel).forEach(e => e.src = src);
  set('.city', 'assets/t_city.webp'); set('.d1', 'assets/t_dem1f.webp'); set('.d2', 'assets/t_dem2f.webp');
  set('.gl', 'assets/t_glitchf.webp');
set('.lg', 'assets/t_logo.webp'); set('.cr', 'assets/t_cred.webp'); set('.nj', 'assets/t_naje.webp'); set('.shA', 'assets/k1.webp'); set('.shB', 'assets/k1.webp');
  T.querySelectorAll('.grow').forEach(L => { const im = L.querySelector('img.in'); if (!im) return;   /* build a pure-white copy of each character to flash over it */
    const mk = () => { if (!im.naturalWidth) return; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d');
      g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      const f = new Image(); f.className = 'fl'; f.alt = ''; f.src = c.toDataURL(); f.style.cssText = im.getAttribute('style') || ''; f.style.animationDelay = L.style.animationDelay || '0s'; L.insertBefore(f, im.nextSibling); };
    im.complete && im.naturalWidth ? mk() : im.addEventListener('load', mk, {once: true}); });
  T.querySelectorAll('.sw').forEach(e => { e.style.filter = 'brightness(0) drop-shadow(0 0 1.5px #cfe6ff) drop-shadow(0 0 1px #cfe6ff)'; e.parentNode.style.opacity = 1; e.parentNode.style.animation = 'tPop .5s 2.8s backwards'; });
  const lower = t => { if (!t.isConnected || t.classList.contains('down')) return; const hd = t.querySelector('.hdr');
    t.style.setProperty('--hh', (hd ? hd.getBoundingClientRect().height : 48) + 'px'); t.style.setProperty('--th', t.clientHeight + 'px'); t.classList.add('down'); t._downAt = performance.now(); };
  const drop = t => { setTimeout(() => lower(t), 3400);
    const live = () => { if (!t.isConnected) return; if (document.documentElement.classList.contains('fpg')) { setTimeout(live, 30); return; }   /* the pop-ups only start moving once the fingerprint screen is gone */
      for (const [k, ms] of [['ttw', 200], ['tts', 1000], ['ttk', 2100], ['ttx', 3000], ['ttp', 3000]]) setTimeout(() => { if (t.isConnected && !t.classList.contains('roll') && !t.classList.contains('bye') && window.__skfx) window.__skfx.play(k); }, ms + 50); };   /* (+50 ms: the CSS animations start a couple of frames after the fingerprint screen clears) */
    live(); };   /* Nov 25: the title pop-ups: C4 whoosh, S9 scratch, H9 sparkle, W12 sci-fi impact + P5 pop together */   // as soon as everything has landed, the header rolls down slowly, like a garage door   // as soon as everything has landed, the header rolls down slowly, like a garage door
  const TPL = T.cloneNode(true), spot = T.nextSibling;   // pristine copy so the pause menu can replay the opening screen
  // dev shortcut: tapping Naje's front foot jumps straight to the Home Screen
  { let n = 0, tt = 0, sc = 0; document.addEventListener('pointerdown', e => { if (!(e.target && e.target.id === 'secretFoot')) return; e.stopPropagation(); e.preventDefault(); const now = performance.now(); n = now - tt < 650 ? n + 1 : 1; tt = now; clearTimeout(sc);
  if (n >= 5) { n = 0; try { localStorage.setItem('fgj_dev', window.__DEV ? '0' : '1'); } catch (_) {} location.reload(); return; }   /* Nov 27: 5 quick taps on his shoe = editor tools on/off (this phone only) */
  if (window.__DEV) sc = setTimeout(() => { const t = document.getElementById('title'); if (t) { window.__titleMusic && window.__titleMusic.melt(1500); showHome(); t.remove(); } }, 700); }, true); }   /* editor tools on: one tap still jumps to the Home Screen */
  // tap: header not down yet → bring it down now; header down → it keeps rolling, pulling a black screen down, and exits the bottom → Home Screen
  /* opening screen music (the user's 8-bit FOCUS instrumental): tries to start the moment the game opens; phones only allow sound after a first touch,
     so any tap on the opening screen starts it too; it fades out as the screen rolls away to the Home Screen */
  const TM = (() => { let a = null, fadeI = null; const vol = () => { let m = 80; try { m = SET.mus ?? 80; } catch (_) {}   /* (settings load a moment later) */ return Math.max(0, Math.min(1, m/100))*0.9; };
    const el = () => { if (!a) { a = new Audio(new URL('snd/title.mp3', location.href).pathname + location.search); a.loop = true; a.preload = 'auto'; } return a; };
    let fxc = null;   /* the underwater chain: dry + (lowpass -> echo) */
    const chain = () => { if (fxc || !a) return fxc; try { const c = new (window.AudioContext || window.webkitAudioContext)(), src = c.createMediaElementSource(a), lp = c.createBiquadFilter(), dry = c.createGain(), wet = c.createGain(), dl = c.createDelay(1), fb = c.createGain(), wlp = c.createBiquadFilter(), out = c.createGain();
        lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = 0.7; dry.gain.value = 1; wet.gain.value = 0; dl.delayTime.value = 0.32; fb.gain.value = 0.5; wlp.type = 'lowpass'; wlp.frequency.value = 900;
        src.connect(lp); lp.connect(dry); dry.connect(out); lp.connect(wet); wet.connect(dl); dl.connect(wlp); wlp.connect(fb); fb.connect(dl); wlp.connect(out); out.connect(c.destination);
        fxc = {c, lp, dry, wet, fb, out}; } catch (_) { fxc = null; } return fxc; };
    return { play(tap, fin, dl = 0){ const x = el(); clearInterval(fadeI); x.volume = vol(); const f = tap ? chain() : fxc;   /* (the chain is only built on a touch, or the browser would hold the song silent) */ if (f) { f.c.resume && f.c.resume(); const n = f.c.currentTime; for (const p of [f.lp.frequency, f.dry.gain, f.wet.gain, f.out.gain]) p.cancelScheduledValues(n); f.lp.frequency.setValueAtTime(18000, n); f.dry.gain.setValueAtTime(1, n); f.wet.gain.setValueAtTime(0, n); f.out.gain.setValueAtTime(1, n); if (fin) { const d = dl/1000; f.out.gain.setValueAtTime(0.0001, n); if (d) f.out.gain.setValueAtTime(0.0001, n + d); f.out.gain.exponentialRampToValueAtTime(0.05, n + d + fin/1000*0.35); f.out.gain.linearRampToValueAtTime(1, n + d + fin/1000); } }   /* fin: fade the song in over that many ms (through the gain, since iPhones ignore audio volume) */
        else if (fin) { const v1 = x.volume, t0 = performance.now() + dl; x.volume = 0; fadeI = setInterval(() => { const k = Math.max(0, Math.min(1, (performance.now() - t0)/fin)); x.volume = v1*k*k; if (k >= 1) clearInterval(fadeI); }, 40); }
        if (x.paused) { const p = x.play(); if (p && p.catch) p.catch(() => {}); } },
      melt(ms){ if (!a) return; window.__menuSoon = performance.now(); const f = a.paused ? null : chain(); if (f && f.c.state !== 'running' && f.c.resume) f.c.resume(); if (!f || a.paused) { this.fade(ms); return; }   /* the song sinks underwater: muffles, echoes, and melts into the menu ambience */
        const n = f.c.currentTime, T = ms/1000; for (const p of [f.lp.frequency, f.dry.gain, f.wet.gain, f.out.gain]) { p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); }
        f.lp.frequency.exponentialRampToValueAtTime(260, n + T*0.55); f.wet.gain.linearRampToValueAtTime(0.75, n + T*0.4); f.dry.gain.linearRampToValueAtTime(0.35, n + T*0.6);
        f.out.gain.setValueAtTime(1, n + T*0.35); f.out.gain.exponentialRampToValueAtTime(0.0005, n + T);
        clearInterval(fadeI); fadeI = setTimeout(() => { a.pause(); a.currentTime = 0; }, ms + 100); },
      fade(ms){ if (!a) return; clearInterval(fadeI); const v0 = a.volume, t0 = performance.now(); fadeI = setInterval(() => { const k = Math.min(1, (performance.now() - t0)/ms); a.volume = v0*(1 - k); if (k >= 1) { clearInterval(fadeI); a.pause(); a.currentTime = 0; } }, 40); },
      setVol(){ if (a && !a.paused) a.volume = vol(); } }; })();
  window.__titleMusic = TM; if (!window.__fpWait) TM.play();   /* (with the fingerprint gate up, the song starts on that tap instead) */
  document.addEventListener('pointerdown', () => { const t = document.getElementById('title'); if (!t || t.classList.contains('roll')) return; if (t.classList.contains('down') && performance.now() - t._downAt >= 1450) return;   /* (that tap leaves the screen) */ TM.play(true); }, true);
  const wire = t => t.addEventListener('pointerdown', e => { e.stopPropagation();
    // locked until the whole intro has played AND the header has finished rolling down (1.4s)
    if (!t.classList.contains('down') || performance.now() - t._downAt < 1450 || t.classList.contains('roll')) return;
    t.style.setProperty('--th', t.clientHeight + 'px'); t.classList.add('roll'); TM.melt(3600);
    setTimeout(() => { showHome(); t.remove(); }, 1650); });
  window.showHome = () => { window.__koMus = null; window.__koCut = 1; GAME.on = false; CASHA = null; introClear(); window.__forceType = null; if (window.__skfx && window.__skfx.loopOff) window.__skfx.loopOff('tutmus'); if (window.__TUT) window.__TUT.out = null; { const hd = document.getElementById('hud'); if (hd) { hd.style.opacity = ''; hd.style.transition = ''; } } const h = document.getElementById('home'); if (!window.__homeFromTut) h.classList.remove('fromTut'); h.style.display = 'block'; h.classList.remove('in', 'busy'); document.getElementById('intro').classList.remove('master'); HOLO.start(); requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('in'))); clearTimeout(window.__arT); window.__arT = setTimeout(() => { if (h.style.display !== 'block') return; window.__skfx && window.__skfx.play('harrow1'); window.__arT = setTimeout(() => h.style.display === 'block' && window.__skfx && window.__skfx.play('harrow2'), 450); }, 1000); };   /* the arrows whoosh into place: W14 then W19 */
  window.showTitle = () => { const t = TPL.cloneNode(true); spot.parentNode.insertBefore(t, spot); wire(t); TM.play();
    requestAnimationFrame(() => requestAnimationFrame(() => { t.classList.add('go'); drop(t); })); };
  // hold every animation until all title art is decoded and the page is on screen, so the entrance is never missed
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { T.classList.add('go'); drop(T); }, 250)));
  const ready = () => Promise.all([...T.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => {}) : 0)).then(() => {
    if (document.visibilityState === 'visible') go(); else document.addEventListener('visibilitychange', function v(){ if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', v); go(); } }); });
  Promise.all([window.__titleReady, window.__fpWait]).then(ready);   /* the opening plays in only after the fingerprint tap */
  wire(T);
})();

/* Dec 1 (17:20, editor version): the phone lock-screen card at the top of each level (time, weather, buyer text) animated its pieces in by repainting them,
   glows and shadows included, every frame for about a second: the burst of hitches 2-3 s into every level. Each piece now slides and fades on its own
   ready-made layer (the phone just moves the finished picture), the same look. */
(() => { if (!window.__NEW) return; const st = document.createElement('style');
  st.textContent = '#dayCard.pp.v2.open>*,#dayCard.pp.v2.lockm,#dayCard.pp.v2.bye{will-change:transform,opacity}#dayCard.pp.v2.open::before,#dayCard.pp.v2::after{will-change:transform,opacity}#dayCard.pp{transform:translateZ(0)}#dayCard.pp .zip .z1{filter:none}#dayCard.pp .zip .zg{fill:none;stroke:rgba(25,195,227,.32);stroke-width:9;stroke-linecap:round;stroke-dasharray:4 96}';
  document.head.appendChild(st); })();
/* Dec 1 (18:50): the slow-motion vignette blurred the WHOLE screen live every frame of slow motion: now the same darkened, cool-tinted edges without the blur (a touch darker to make up for it). */
/* Dec 1 (18:45): the chase progress bar's track had a live blur too (older iPhones drew it as a hard-edged lighter box across the sky, and it cost every frame): now plain smoked glass. */
/* Dec 1 (18:05, editor version): FROSTED GLASS without the live blur. The lock-screen card's frosted glass was a CSS backdrop blur (16 px) of the moving game
   behind it, which the phone had to redo over that whole patch every frame the card was up: the burst of hitches ~2 s into every level. Now a small canvas sits
   right under the card and, each frame, copies the game behind the card shrunk to an eighth and stretched back up (that's the blur), with the colour pushed up
   a little (the saturate). Same frosted look, a tiny fraction of the work. */
const GLASS = (() => { if (!window.__NEW) return {tick(){}}; const st = document.createElement('style'); st.textContent = '#slomo{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:radial-gradient(ellipse at 50% 45%,rgba(14,34,51,0) 34%,rgba(10,26,44,.38) 72%,rgba(8,22,38,.62) 100%)!important}#chHud .gt{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:linear-gradient(rgba(14,34,51,.38),rgba(14,34,51,.26))!important}#dayCard.pp{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}#dcGlass{position:fixed;left:0;top:0;z-index:41;pointer-events:none;display:none;border-radius:34px}';
  document.head.appendChild(st); let g = null, gc = null, GSM = null, GSMc = null, GPP = null, GPPc = null;
  let gf = 0; const OLDG = {tick(){ const el = document.getElementById('dayCard'); if (!el) return; const on = el.classList.contains('pp') && (el.classList.contains('go') || el.classList.contains('lockm') || el.classList.contains('open'));
    if (!g) { g = document.createElement('canvas'); g.id = 'dcGlass'; el.parentNode.insertBefore(g, el); gc = g.getContext('2d'); }
    if (!on) { if (g.style.display !== 'none') g.style.display = 'none'; return; }
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) { g.style.display = 'none'; return; }
    const cs = getComputedStyle(el), op = +cs.opacity; if (!(op > 0.01) || cs.display === 'none') { g.style.display = 'none'; return; }
    if (g.style.display === 'block' && (++gf % 3) && Math.abs(parseFloat(g.style.height) - r.height) < 0.5) { g.style.opacity = op; g.style.top = r.top + 'px'; return; }   /* (the blur behind is refreshed 20 times a second; it's mostly sky, so it never shows) */
    const R = cv.getBoundingClientRect(), fx = cv.width/R.width, fy = cv.height/R.height, w = Math.max(2, Math.round(r.width/3)), h = Math.max(2, Math.round(r.height/3)), ws = Math.max(2, Math.round(r.width/12)), hs = Math.max(2, Math.round(r.height/12));
    if (g.width !== w || g.height !== h) { g.width = w; g.height = h; } if (!GSM) { GSM = document.createElement('canvas'); GSMc = GSM.getContext('2d'); } if (GSM.width !== ws || GSM.height !== hs) { GSM.width = ws; GSM.height = hs; }
    g.style.display = 'block'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px'; g.style.opacity = op; g.style.borderRadius = Math.min(34, r.height/2) + 'px';
    gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 1; gc.imageSmoothingEnabled = true; gc.imageSmoothingQuality = 'high';
    /* shrink in halves (each half-step blends 4 pixels into 1; one big jump lets iPhones skip pixels, which looked blocky and sparkly), down to a twelfth */
    let sx = (r.left - R.left)*fx, sy = (r.top - R.top)*fy, sw = r.width*fx, sh = r.height*fy, src = cv, k = 0;
    if (!GPP) { GPP = [document.createElement('canvas'), document.createElement('canvas')]; GPPc = GPP.map(c => c.getContext('2d')); }
    while (sw/2 > ws*1.05 && k < 6) { const t = GPP[k & 1], tc = GPPc[k & 1], nw = Math.max(ws, Math.round(sw/2)), nh = Math.max(hs, Math.round(sh/2)); if (t.width < nw || t.height < nh) { t.width = Math.max(t.width, nw); t.height = Math.max(t.height, nh); }
      tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = 'high'; tc.clearRect(0, 0, nw, nh); tc.drawImage(src, sx, sy, sw, sh, 0, 0, nw, nh); src = t; sx = 0; sy = 0; sw = nw; sh = nh; k++; }
    GSMc.imageSmoothingEnabled = true; GSMc.imageSmoothingQuality = 'high'; GSMc.clearRect(0, 0, ws, hs); GSMc.drawImage(src, sx, sy, sw, sh, 0, 0, ws, hs);
    gc.clearRect(0, 0, w, h); gc.drawImage(GSM, 0, 0, w, h); gc.globalAlpha = 0.2; for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1.4, -1.4], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4]]) gc.drawImage(GSM, ox, oy, w, h); gc.globalAlpha = 1;   /* ...stretched back up and softened with eight nudged copies: a smooth blur, no blocks */
    gc.globalCompositeOperation = 'saturation'; gc.globalAlpha = 0.45; gc.fillStyle = '#ff0000'; gc.fillRect(0, 0, w, h); gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 1; }}; 
  let W = null;
  /* Dec 2: while the card grows, the old version re-sized its canvas and redid the whole blur EVERY frame (the chop report caught it: ~15 slow frames at each level start).
     Now the canvas is made once, big enough, inside a clipping box; the box grows, the canvas doesn't. The blur is redone 20 times a second, and always covers a bit
     past the card's bottom edge, so the growing card never shows a gap. */
  return {tick(){ if (!window.__NEW) return OLDG.tick(); const el = document.getElementById('dayCard'); if (!el) return; const on = el.classList.contains('pp') && (el.classList.contains('go') || el.classList.contains('lockm') || el.classList.contains('open'));
    if (!W) { W = document.createElement('div'); W.id = 'dcGlass'; W.style.overflow = 'hidden'; g = document.createElement('canvas'); g.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0'; W.appendChild(g); el.parentNode.insertBefore(W, el); gc = g.getContext('2d'); }
    if (!on) { if (W.style.display !== 'none') W.style.display = 'none'; return; }
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) { W.style.display = 'none'; return; }
    const cs = getComputedStyle(el), op = +cs.opacity; if (!(op > 0.01) || cs.display === 'none') { W.style.display = 'none'; return; }
    const shown = W.style.display === 'block', sc = 3, w = Math.max(2, Math.ceil(r.width/sc)), need = Math.max(2, Math.ceil(r.height/sc) + 16);
    let grew = false; if (g.width !== w || g.height < need) { g.width = w; g.height = Math.max(need, g.height === 150 ? need : g.height, Math.ceil(need/32)*32); g.style.width = (g.width*sc) + 'px'; g.style.height = (g.height*sc) + 'px'; grew = true; }
    const H = Math.round(r.height*2)/2; if (W.__h !== H) { W.style.height = H + 'px'; W.__h = H; W.style.borderRadius = Math.min(34, r.height/2) + 'px'; }
    if (W.__l !== r.left) { W.style.left = r.left + 'px'; W.style.width = r.width + 'px'; W.__l = r.left; }
    W.style.top = r.top + 'px'; if (W.__o !== op) { W.style.opacity = op; W.__o = op; }
    if (shown && !grew && (++gf % 3)) return;
    W.style.display = 'block';
    const R = cv.getBoundingClientRect(), fx = cv.width/R.width, fy = cv.height/R.height, hf = Math.min(g.height, Math.ceil(r.height/sc) + 16), ws = Math.max(2, Math.round(w/4)), hs = Math.max(2, Math.round(hf/4));
    if (!GSM) { GSM = document.createElement('canvas'); GSMc = GSM.getContext('2d'); } if (GSM.width < ws || GSM.height < hs) { GSM.width = Math.max(GSM.width, ws); GSM.height = Math.max(GSM.height, hs + 8); }
    gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 1; gc.imageSmoothingEnabled = true; gc.imageSmoothingQuality = 'high';
    /* shrink in halves (each half-step blends 4 pixels into 1; one big jump lets iPhones skip pixels, which looked blocky and sparkly), down to a twelfth */
    let sx = (r.left - R.left)*fx, sy = (r.top - R.top)*fy, sw = r.width*fx, sh = hf*sc*fy, src = cv, k = 0;
    if (!GPP) { GPP = [document.createElement('canvas'), document.createElement('canvas')]; GPPc = GPP.map(c => c.getContext('2d')); }
    while (sw/2 > ws*1.05 && k < 6) { const t = GPP[k & 1], tc = GPPc[k & 1], nw = Math.max(ws, Math.round(sw/2)), nh = Math.max(hs, Math.round(sh/2)); if (t.width < nw || t.height < nh) { t.width = Math.max(t.width, nw); t.height = Math.max(t.height, nh + 64); }
      tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = 'high'; tc.clearRect(0, 0, nw, nh); tc.drawImage(src, sx, sy, sw, sh, 0, 0, nw, nh); src = t; sx = 0; sy = 0; sw = nw; sh = nh; k++; }
    GSMc.imageSmoothingEnabled = true; GSMc.imageSmoothingQuality = 'high'; GSMc.clearRect(0, 0, ws, hs); GSMc.drawImage(src, sx, sy, sw, sh, 0, 0, ws, hs);
    gc.clearRect(0, 0, w, g.height); gc.drawImage(GSM, 0, 0, ws, hs, 0, 0, w, hf); gc.globalAlpha = 0.2; for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1.4, -1.4], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4]]) gc.drawImage(GSM, 0, 0, ws, hs, ox, oy, w, hf); gc.globalAlpha = 1;   /* ...stretched back up and softened with eight nudged copies: a smooth blur, no blocks */
    gc.globalCompositeOperation = 'saturation'; gc.globalAlpha = 0.45; gc.fillStyle = '#ff0000'; gc.fillRect(0, 0, w, hf); gc.globalCompositeOperation = 'source-over'; gc.globalAlpha = 1; }}; })();
/* Dec 1 (15:35, editor version): the "Chop report" button on the pause screen, and the report panel (the text is copied for you; long-press also works) */
(() => { if (!window.__DEV) return; const pz = document.getElementById('paused'); if (!pz) return;
  const st = document.createElement('style'); st.textContent = '#chopB{position:absolute;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:50;font:600 13px/1 -apple-system,system-ui,sans-serif;color:#dff8ff;background:rgba(8,30,44,.82);border:1px solid rgba(25,195,227,.7);border-radius:999px;padding:9px 14px;letter-spacing:.02em;box-shadow:0 0 12px rgba(25,195,227,.35)}#chopP{position:fixed;inset:0;z-index:99999;background:rgba(2,10,18,.94);display:none;flex-direction:column;padding:max(16px,env(safe-area-inset-top)) 14px 16px}#chopP textarea{flex:1;width:100%;box-sizing:border-box;background:#06141f;color:#cfefff;border:1px solid rgba(25,195,227,.5);border-radius:10px;padding:10px;font:11px/1.45 ui-monospace,Menlo,monospace;-webkit-user-select:text;user-select:text}#chopP .r{display:flex;gap:10px;margin-top:12px}#chopP button{flex:1;font:600 15px -apple-system,system-ui,sans-serif;padding:12px;border-radius:10px;border:1px solid rgba(25,195,227,.7);background:#0b2a3b;color:#e6fbff}#chopP .msg{color:#7fe3b6;font:600 13px -apple-system,system-ui,sans-serif;margin:0 0 8px;min-height:16px}';
  document.head.appendChild(st);
  const B = document.createElement('div'); B.id = 'chopB'; pz.appendChild(B);
  const P = document.createElement('div'); P.id = 'chopP'; P.innerHTML = '<div class="msg"></div><textarea readonly></textarea><div class="r"><button data-a="copy">Copy</button><button data-a="clear">Clear</button><button data-a="close">Close</button></div>'; pz.appendChild(P);   /* inside the pause screen, so nothing on it can sit on top */
  const ta = P.querySelector('textarea'), msg = P.querySelector('.msg');
  const label = () => { B.textContent = '📋 Chop report (' + CHOP.count + ')'; }; label(); new MutationObserver(label).observe(pz, {attributes: true});
  const copy = () => { const t = ta.value; const fb = () => { try { ta.removeAttribute('readonly'); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length); const ok = document.execCommand('copy'); ta.setAttribute('readonly', ''); ta.blur(); msg.textContent = ok ? 'Copied! Paste it into the chat.' : 'Long-press the text, Select All, then Copy.'; } catch (_) { msg.textContent = 'Long-press the text, Select All, then Copy.'; } };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => { msg.textContent = 'Copied! Paste it into the chat.'; }, fb); else fb(); } catch (_) { fb(); } };
  const stop = e => { e.stopPropagation(); };
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click']) { B.addEventListener(ev, stop); P.addEventListener(ev, stop); }
  B.addEventListener('click', () => { ta.value = CHOP.report(); msg.textContent = ''; P.style.display = 'flex'; copy(); });
  P.addEventListener('click', e => { const a = e.target && e.target.dataset && e.target.dataset.a; if (a === 'copy') copy(); else if (a === 'clear') { CHOP.clear(); ta.value = CHOP.report(); label(); msg.textContent = 'Cleared.'; } else if (a === 'close') P.style.display = 'none'; });
})();
