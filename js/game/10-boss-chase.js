let CH_PICKN = null;   /* Nov 26: a chase picked from the menu can say which chase of the run it is (1 = the first) */
const chNum = () => CH_PICKN || (typeof GAME !== 'undefined' && GAME.bosses) || 1;
const windLv = () => WIND[Math.min(3, Math.max(0, chNum() - 1))];
/* Nov 26: every chase in a run is harder than the last: tricks close the gap a little less, he pulls away faster, throws come sooner and quicker,
   the harder throws show up a round earlier, the catch pattern gets longer with less time, and after the first hit he runs off faster */
function chR(round){ const lv = Math.min(6, chNum() - 1), b = CHR[Math.min(2, round)], kb = CHR[Math.min(2, round + (lv >= 2 ? 1 : 0))], f = Math.max(0.6, 1 - 0.09*lv);
  return {gain: b.gain*Math.max(0.55, 1 - 0.09*lv), drain: b.drain*(1 + 0.25*lv), every: b.every.map(v => v*f), speed: b.speed + 35*lv, kinds: kb.kinds}; }
const CH_ZAP = false;   /* the called-down lightning is retired: when he floats he throws the wind down at Naje instead */
let WG = [], WSNAP = null, FRESH = [];
const C1_PTS = [[79,823],[68,818],[61,807],[56,795],[49,784],[39,777],[25,770],[13,761],[5,750],[5,740],[11,731],[20,724],[29,715],[34,702],[37,687],[40,671],[43,655],[48,640],[54,625],[60,611],[65,596],[70,581],[75,566],[82,552],[90,538],[96,524],[99,509],[98,494],[94,479],[89,464],[84,449],[80,434],[76,418],[73,402],[70,387],[67,376],[64,373],[61,379],[60,393],[61,408],[63,424],[65,440],[64,455],[60,469],[53,481],[44,490],[34,495],[22,492],[11,483],[2,470],[-3,456],[-3,440],[0,425],[4,409],[8,394],[12,379],[16,363],[19,347],[21,331],[24,315],[28,300],[33,285],[40,271],[46,256],[52,242],[59,227],[66,213],[74,199],[82,186],[90,172],[101,161],[113,151],[126,142],[138,134],[145,125],[146,112],[146,98],[145,83],[145,68],[147,53],[152,39],[161,26],[173,15],[186,6],[200,0],[215,-2],[230,0],[244,5],[258,13],[271,20],[283,28],[289,38],[287,50],[282,62],[276,75],[274,89],[272,105],[269,120],[266,134],[264,147],[267,160],[273,173],[279,187],[284,202],[287,218],[290,234],[293,249],[295,264],[300,278],[307,292],[315,306],[324,319],[333,332],[342,345],[353,356],[363,368],[374,380],[384,392],[392,406],[397,420],[399,436],[395,449],[388,458],[377,459],[366,453],[355,444],[345,432],[337,420],[329,406],[321,393],[312,380],[302,367],[291,356],[279,345],[267,333],[257,321],[248,311],[241,307],[236,313],[234,325],[235,340],[240,355],[247,369],[255,383],[263,396],[271,410],[278,424],[285,438],[291,453],[296,468],[301,482],[305,498],[305,513],[303,529],[301,545],[298,561],[295,577],[292,592],[289,608],[287,624],[285,640],[284,655],[285,671],[290,685],[299,696],[311,706],[324,714],[336,722],[348,728],[361,729],[375,727],[387,728],[394,734],[393,745],[385,757],[373,767],[360,774],[347,780],[338,788],[332,799],[325,811],[314,820],[301,823],[289,819],[281,809],[276,797],[269,786],[258,780],[243,778],[226,778],[209,778],[192,778],[175,778],[158,778],[141,779],[128,782],[118,790],[111,801],[103,813],[92,821]];   /* outline of the tuck pose (sk_c1, sprite px), for the speed-up zip */
const C1_TOP = 85, C1_N = C1_PTS.length;
const C1_NRM = C1_PTS.map((p, i) => { const a = C1_PTS[(i + C1_N - 2) % C1_N], b = C1_PTS[(i + 2) % C1_N]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx*(p[0] - 200) + ny*(p[1] - 450) < 0) { nx = -nx; ny = -ny; } return [nx, ny]; });
const CHR = [   /* per round: how much tricks count, how fast he pulls away, seconds between throws, how fast things come at you, what he throws */
  {gain: 0.8,  drain: 0.012, every: [2.2, 3.0], speed: 440, kinds: ['roll']},
  {gain: 0.7,  drain: 0.016, every: [1.8, 2.5], speed: 500, kinds: ['roll', 'roll', 'high']},
  {gain: 0.6,  drain: 0.021, every: [1.4, 2.0], speed: 560, kinds: ['roll', 'high', 'bounce', 'roll', 'bounce']}];   /* Nov 27: boosts x0.8, pull-away faster (was gain 1/.85/.72, drain .007/.011/.015) */
/* Nov 27: EARNED BOOSTS ONLY. A bounce, a rail or a dodged throw only fills the catch-up bar if the player tapped/pressed something just before (or is mid-trick). Riding into things on autopilot gives nothing */
let CH_IN = -99; ['pointerdown', 'touchstart', 'keydown'].forEach(e => addEventListener(e, () => { CH_IN = performance.now(); }, true));
function chEarned(w){ const K = S.skate; return (performance.now() - CH_IN)/1000 < w || !!(K && K.combo > 0); }   /* speed = how fast a throw closes on you, whatever speed you're rolling at */
function chaseReset(on){ document.body.classList.toggle('chase', !!on); if (window.__duck) window.__duck(1, 0.05); CHS.on = !!on; CHS.dEarly = 0; if (!on) return;
  Object.assign(CHS, {hOff: 0, bnX: 0, bnT: null, free: null, noReach: 0, tpS: null, zn: 0, launched: 0, knock: null, knockCam: null, offHold: 0, away: 0, rbFree: 0, runBack: null, backX: 0, noAuto: 0, pinW: 0, mode: null, mT: 0, fT: 0, dT: 0, pinX: null, st: 'wait', said: 0, fhT: 0, grp: null, trn: null, relT: 0, t: 0, gap: 0.35, shown: 0.35, hp: 3, round: 0, bar: [], next: 2.4, noBoard: 0, tele: null, corrupt: 0, hitT: 0, dist: 220, face: 1, lifeShown: 100, wN: 2.5, wq: null, wAge: 9, wLastDiag: false, atkT: null, mul: 1, mulT: 1, mulV: 0, wInv: 0, hitAge: 9, tHist: [], tRun: 0, zipT: 9,
    d: {type: 'scam', state: 'hover', t: 0, flash: 0, bob: 0, hurtAmt: 0, aimAmt: 0, armStretch: 0, asv: 0, rag: 0, swing: 0, swv: 0, sx: 1, sy: 1, srot: 0, big: 1.15}});
  S.life = 100; S.boost = 0; WG = []; FRESH = []; FRESH_I = 0; FRESH_Q = []; document.getElementById('over').classList.remove('win'); }   /* no Locked In during a chase */
window.__saleGo = (w) => { PICK_BUYER = w; SALE_BOSS = false; SALE_JUMP = 100; if (!GAME.on) startRun(0); fadeToLevel(LEVELS.findIndex(l => l.buyer && !l.tutorial && !l.boss)); }; window.__runBossOn = (th, who = 'Ian') => { PICK_BUYER = who; SALE_BOSS = true; SALE_JUMP = 100; if (!GAME.on) startRun(0); GAME.bossAt = GAME.n; GAME.bosses = Math.max(1, GAME.bosses); fadeToLevel(LEVELS.findIndex(l => (l.theme || 'day') === th && !l.tutorial && !l.boss)); }; window.__ianBoss = () => { PICK_BUYER = 'Ian'; SALE_BOSS = true; SALE_JUMP = 100; if (!GAME.on) startRun(0); GAME.bossAt = GAME.n; GAME.bosses = Math.max(1, GAME.bosses); fadeToLevel(LEVELS.findIndex(l => l.buyer && !l.tutorial && !l.boss)); }; window.__xfT = () => XF && [XF.t, XF.ian, XF.t0];
window.__bqWho = 'Ian'; window.__swing = () => S.swing && S.swing.i; window.__chGive = () => chGiveBoard(true); window.__zap = () => ZAP.map(z => [z.st, +z.t.toFixed(2)]); window.__tk = n => { TK_STYLE = n; }; window.__bqT8 = () => { let t = 0; for (const [k, d] of BQ_STEPS) { if (k === 's8') return t; t += d; } return t; }; window.__tkE = () => TK && TK.e; window.__bqGo = (c, th = 'beach') => { GAME.on = false; TOD_PICK = c || null; if (c || th !== 'beach') { todLoad(th, c || TOD_SETS[th].def).then(() => { SALE_JUMP = null; SKATE_GO = CHASE_GO = true; PICK_BUYER = window.__bqWho; fadeToLevel(LEVELS.findIndex(l => (l.theme || 'day') === th && !l.tutorial)); }); return; } SALE_JUMP = null; SKATE_GO = CHASE_GO = true; PICK_BUYER = 'Ian'; fadeToLevel(LEVELS.findIndex(l => (l.theme || 'day') === 'beach' && !l.tutorial)); }; window.__BSQ = () => BSQ; window.__bqT = t => { if (BSQ) BSQ.t = t; }; window.__bqTap = () => { if (S.end) S.end.tapped = true; }; window.__seqV = {bsq: () => !!BSQ, boss: () => !!(S.end && S.end.boss), info: () => ({started: S.started, end: !!S.end, boss: !!(S.end && S.end.boss), chs: CHS.on, st: CHS.st, bsq: !!BSQ, fx: CUST ? (CUST.x - VIEW.cam)*VIEW.scale/cv.width : 0.5}), mute(){ try { SET.sfx = 0; SET.mus = 0; } catch (e) {} }, snap: () => ({x: S.x, camX: S.camX, maxX: S.maxX}), reset(o){ try { S.x = o.x; S.camX = o.camX; S.maxX = o.maxX; CHS.knock = null; CHS.launched = 0; S.hurt = 0; S.vy = 0; S.y = 0; S.gnd = true; S.vx = 0; KICK_HIDE = 0; KICK_GLOW = 0; if (BSQ) BSQ.last = -1; S.shake = 0; } catch (e) {} }};   /* Nov 25: hooks for the sound pages' transformation preview */ addEventListener('message', ev => { const m = ev.data && ev.data.seqV; if (!m) return; const V = window.__seqV, src = ev.source || window.parent, say = x => { try { src.postMessage({seqV: x}, '*'); } catch (e) {} };   /* the sound pages drive the preview by message (the page can't reach into this frame directly) */
    if (m === 'init') { if (window.__seqBusy) return; window.__seqBusy = 1; (async () => { const w = ms => new Promise(z => setTimeout(z, ms)), kill = () => { V.mute(); const f = document.getElementById('fpg'); if (f) f.remove(); document.documentElement.classList.remove('fpg'); for (const id of ['title', 'home']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } };   const goCard = () => { const it = document.getElementById('intro'), go = document.getElementById('go'); if (it && go && getComputedStyle(it).display !== 'none') go.click(); };   /* the level card's Start button, pressed only once the boss level is loading */
      kill(); await w(400); kill(); window.__bqGo(); let again = 0; for (let i = 0; i < 400; i++) { await w(100); kill(); if (i > 15) goCard(); if (V.boss()) goCard(); const itv = document.getElementById('intro'); if (ev.data.noTap) { const ok = V.boss() && V.info().started && !(itv && getComputedStyle(itv).display !== 'none'); window.__seqOk = ok ? (window.__seqOk || 0) + 1 : 0;   /* the Scammer scene has to hold steady for 2.5 s (slow phones can still be swapping levels) */
        if (window.__seqOk >= 25) { window.__seqBusy = 0; try { src.postMessage({seqV: 'ready', fx: V.info().fx}, '*'); } catch (e) {}
          if (!window.__seqKeep) { let bad = 0; window.__seqKeep = setInterval(() => { kill(); goCard(); if (V.boss()) { bad = 0; try { src.postMessage({seqV: 'pos', fx: V.info().fx}, '*'); } catch (e) {} } else if (++bad === 6) { say('reload'); window.__bqGo(); } else if (bad > 6 && V.boss()) bad = 0; }, 250); }   /* if the scene ever slips back to another level, bring the Scammer scene back */
          return; } if (i === 150 && !V.boss()) window.__bqGo(); continue; } if (V.boss()) window.__bqTap(); if (V.bsq()) break; if (i === 120 && !again) { again = 1; window.__bqGo(); } }
      if (!V.bsq()) { window.__seqBusy = 0; say('fail'); return; } window.__bqHold = 0; await w(300); window.__seqSnap = V.snap(); say('ready'); })(); }
    else if (m === 'glitch') { window.__glitch(+ev.data.s || 1); }
    else if (m === 'at') { const t = +ev.data.t || 0; if (window.__seqSnap && (t < 0.02 || (window.__bqHold ?? 0) > t + 0.05)) V.reset(window.__seqSnap); window.__bqHold = Math.max(0, Math.min(5.05, t)); } });
  if (window.parent !== window) { const hi = () => setTimeout(() => { try { window.parent.postMessage({seqV: 'alive'}, '*'); } catch (e) {} }, 800); if (document.readyState === 'complete') hi(); else addEventListener('load', hi); }   /* test hooks */
window.__gapsAll = () => gaps; window.__skSpans = () => gaps.filter(g => g.skate).map(g => [Math.round(g.x1 + 170 - g.skate.ramp), (g.skate.mids || []).length]); window.__skGo = (th = 'beach', c = null) => { GAME.on = false; TOD_PICK = c; if (c) todLoad(th, c); PICK_BUYER = SALE_JUMP = null; SKATE_GO = true; fadeToLevel(LEVELS.findIndex(l => (l.theme || 'day') === th && !l.tutorial)); };
window.__CHS = CHS; window.__chShoe = () => { try { const im = img[(L.shoe && L.shoe.kicks || 'k') + '1']; return im && im.naturalWidth ? im : null; } catch (_) { return null; } };   /* Dec 2: the chase lessons hang this level's shoes */ window.__scmPose = () => scmPose(CHS); window.__cfx = () => { fx.push({k: 'cfx', x: S.x, y: 0, t: 0, rot: 1.1}); fx.push({k: 'cland', x: S.x, y: GROUND_Y, t: 0}); }; window.__fxT = () => fx.filter(f => f.k === 'cfx').map(f => f.t); window.__chHit = () => { CHS.st = 'catch'; chCatchDone(true); }; window.__chGod = () => { CHS.god = 1; }; window.__chWin = () => { CHS.hp = 1; CHS.st = 'catch'; chCatchDone(true); };
/* Dec 2 (test version): the distance bar and the street now tell the same story. The bar is full exactly when the catch can fire (gap CHD.top), and the
   gap you see on the street between Naje's board and the Scammer's back shrinks in step with the bar, over a wider stretch of road so the last 10-20% can be seen closing.
   When he can't be grabbed yet (on a rail, near a crater), both hold him just out of reach instead of showing a full bar with no prompt. */
const CHD = {top: 0.985, near: 290, far: 0, span: 485, hold: 0.04};   /* near: where the catch fires and the bar reads 100%: the spot where the earlier bar read 80% (Dec 2, user: he doesn't need to be touching to attack; the lunge closes the rest). near + span = the empty bar's distance, unchanged (775). All gains, drains and resets stay in bar units, so the pacing is as it was */
function chN(g){ return Math.max(0, Math.min(1, g/CHD.top)); }
function chFarT(){ const vw = typeof viewWNow === 'number' && viewWNow > 0 ? viewWNow : 1200; return Math.max(420, Math.min(CHD.span, vw*(0.88 - (S.lead || 0.2)) - CHD.near - 40)); }   /* never so far he's off the right edge */
function chFar(){ return CHD.far || (CHD.far = chFarT()); }
function chD(g){ return CHD.near + (1 - chN(g))*chFar(); }   /* bar -> distance on the street */
function chG(d){ return CHD.top*(1 - Math.max(0, Math.min(1, (d - CHD.near)/chFar()))); }   /* distance on the street -> bar */
function chGain(v){ if (CHS.on && CHS.st === 'run') { CHS.gap = Math.min(1, CHS.gap + v*chR(CHS.round).gain); if (v >= 0.03) S.shake = Math.max(S.shake || 0, 0.1); CHS.boost = Math.min(1.4, (CHS.boost || 0) + v*18); if (v >= 0.03) CHS.zipT = 0; } }   /* a real burst also fires the green zip around him */   /* every gain is also a real burst of speed he can see and feel */
function chTxt(s, c, dy = 0){ fx.push({k: 'txt', x: S.x, y: GROUND_Y + S.y - 300 + dy, t: 0, s, c}); }
function chGiveBoard(first){ const g = gaps.find(q => q.skate && q.skate.ramp - 900 > S.x); if (!g) return; const k = g.skate; k.got = true;
  S.skate = {g, stack: 0, v: SKATE.base, jT: -9, fly: false, airFrom: 0, grind: 0}; RAILS = [];   /* the chase lays its own rails ahead of him as he goes */
  chTxt(first ? 'SKATE!' : 'NEW BOARD!', '#19C3E3'); for (let i = 0; i < 10; i++) fx.push({k: 'dust', x: S.x + (Math.random() - .5)*50, y: GROUND_Y - 6, vx: (Math.random() - .5)*220, vy: -Math.random()*130, t: 0, r: 3 + Math.random()*4}); }
/* ---- called-down lightning (Nov 20 prototype). While he floats, each time his hand starts to glow red he marks a spot on the street ahead of Naje:
   a crackling target ring that tightens and flickers faster for one second. When he strikes, a bolt comes straight down on it. Jump or be off that spot.
   The spot is picked where Naje will be in about a second at his current speed, so how fast you skate decides how much room you have. Never over a crater. ---- */
let ZAP = [];
function zapUpdate(dt){ const C = CHS;
  if (CH_ZAP && C.mode === 'float' && C.st === 'run' && C.mT > 1.4) { const t = C.mT - 1.4, p = t % 2.7, cyc = Math.floor(t/2.7);
    if (p > 0.6 && p < 1.0 && C.zc !== cyc) { C.zc = cyc; const v = Math.max(320, S.skate ? S.skate.v : Math.abs(S.vx)), x = S.x + v*1.0 + 20;
      if (!gaps.some(g => x > g.x0 - 80 && x < g.x1 + 80)) ZAP.push({x, t: 0, warn: 1.6 - p, st: 'warn', seed: Math.random()*100}); } }
  for (const z of ZAP) { z.t += dt;
    if (z.st === 'warn' && z.t >= z.warn) { z.st = 'hit'; z.t = 0; if (window.__skfx) window.__skfx.play('thunder'); STORM.fl = Math.max(STORM.fl || 0, 0.85); STORM.soft = false; S.shake = Math.max(S.shake || 0, 0.24);
      for (let i = 0; i < 16; i++) fx.push({k: 'spark', x: z.x, y: GROUND_Y - 4, vx: (Math.random() - .5)*520, vy: -60 - Math.random()*380, t: 0});
      if (C.st === 'run' && !S.over && Math.abs(S.x - z.x) < 48 && S.y > -60) chHit(null); }
    if (z.st === 'hit' && z.t > 1.8) z.dead = 1; }
  ZAP = ZAP.filter(z => !z.dead); }
function zapMarks(cam){ const gy = GROUND_Y + 2;
  for (const z of ZAP) { const x = z.x - cam; if (x < -120 || x > viewWNow + 120) continue; ctx.save();
    if (z.st === 'warn') { const u = Math.min(1, z.t/z.warn), fl = 0.55 + 0.45*Math.sin(z.t*(14 + 40*u)), R = 62 - 26*u;   /* the target: tightens and flickers faster as the strike comes */
      ctx.translate(x, gy); ctx.scale(1, 0.26); ctx.globalCompositeOperation = 'lighter';
      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, R*1.6); g.addColorStop(0, `rgba(150,210,255,${(0.35*fl*(0.4 + 0.6*u)).toFixed(3)})`); g.addColorStop(1, 'rgba(150,210,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R*1.6, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = `rgba(210,236,255,${(0.9*fl).toFixed(3)})`; ctx.lineWidth = 6; ctx.setLineDash([22, 12]); ctx.lineDashOffset = -z.t*80; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.stroke();
      ctx.setLineDash([]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R*0.35, 0, 6.2832); ctx.stroke(); ctx.restore();
      if (u > 0.45) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(200,228,255,${(0.35*(u - 0.45)/0.55*(Math.sin(z.t*60) > 0 ? 1 : 0.2)).toFixed(3)})`; ctx.lineWidth = 1.5;   /* faint crackles reaching down from the sky just before */
        ctx.beginPath(); let yy = -VIEW.top, xx = x; ctx.moveTo(xx, yy); while (yy < gy - 140) { yy += 26; xx = x + (hash(z.seed + yy*0.13 + Math.floor(z.t*20))*2 - 1)*18; ctx.lineTo(xx, yy); } ctx.stroke(); ctx.restore(); }
      continue; }
    const a = Math.max(0, 1 - z.t/1.8);   /* afterwards: a scorch mark that cools off */
    ctx.translate(x, gy); ctx.scale(1, 0.26); let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 70); g.addColorStop(0, `rgba(12,10,14,${(0.75*a).toFixed(3)})`); g.addColorStop(1, 'rgba(12,10,14,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 6.2832); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; g = ctx.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, `rgba(160,215,255,${(0.6*a*a).toFixed(3)})`); g.addColorStop(1, 'rgba(160,215,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.2832); ctx.fill(); ctx.restore(); } }
function zapBolt(cam){ const gy = GROUND_Y;
  for (const z of ZAP) { if (z.st !== 'hit' || z.t > 0.28) continue; const x = z.x - cam, on = z.t < 0.07 || (z.t > 0.11 && z.t < 0.2), al = on ? 1 : 0.25;
    const pts = [[x + (hash(z.seed)*2 - 1)*60, -VIEW.top - 10]]; let yy = pts[0][1]; while (yy < gy) { yy += 22 + hash(z.seed + yy)*26; const k = Math.min(1, (yy + VIEW.top)/(gy + VIEW.top)); pts.push([x + (hash(z.seed*3.1 + yy*0.7)*2 - 1)*38*(1 - k*k), Math.min(gy, yy)]); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [w, c] of [[22, `rgba(120,190,255,${(0.22*al).toFixed(3)})`], [9, `rgba(170,215,255,${(0.6*al).toFixed(3)})`], [3.5, `rgba(255,255,255,${al})`]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); }
    const g = ctx.createRadialGradient(x, gy, 0, x, gy, 130); g.addColorStop(0, `rgba(235,245,255,${(0.85*al).toFixed(3)})`); g.addColorStop(0.3, `rgba(150,210,255,${(0.35*al).toFixed(3)})`); g.addColorStop(1, 'rgba(150,210,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 130, gy - 130, 260, 260);
    ctx.restore(); } }
function chHit(b){ const C = CHS; if (C.god || S.inv > 0 || C.st !== 'run' || S.over) return;
  S.life = Math.max(0, S.life - [14, 17, 20][Math.min(2, C.round)]); S.inv = 1.3; S.hurt = 1; C.gap = Math.max(0.03, C.gap - 0.09); C.lifeHit = 0.4;
  if (b) { b.dead = 1; for (let i = 0; i < 12; i++) fx.push({k: 'spark', x: b.x, y: GROUND_Y + b.y, vx: (Math.random() - .5)*420, vy: -80 - Math.random()*260, t: 0}); }
  if (S.skate) bail(); else S.vx = -140;
  if (S.life <= 0) chaseLose('down'); }
function runChaseStart(){   /* Nov 22: a boss level inside a run. No close-up and no fight: right after the tap to confirm, the customer turns into the Scammer and the chase runs on down this same street */
  if (S.skate) { S.skate = null; RAILS = []; S.plat = null; SLOMO.target = SLOMO.k = 1; ARW.end(); TKL.zip = null; }   /* never carry a board into the transformation */
  chaseReset(true); TRAILS = []; LAMPS = []; BNC = BNC.filter(b => b.k !== 'awn' && b.k !== 'truck'); CHS.st = 'seq'; CHS.run = true;   /* Nov 23: no sparkle trails, awnings or swing poles in a boss chase */ END_X = 1e9; gaps = gaps.filter(g => g.x1 < S.x - 200); demons.length = 0; items = []; CARTS = []; SLICKS = [];
  const sg = SKATE_GO, th = SK_THEMES.includes(L.theme || 'day'); SKATE_GO = true; if (!th) SK_THEMES.push(L.theme || 'day'); nextGapX = S.x + 600000; genGap(); nextGapX = 1e12; SKATE_GO = sg; if (!th) SK_THEMES.pop(); items = items.filter(it => it.x < S.x + 500000); }   /* one far-off skate stretch, so the chase has boards to hand him (like the Home Screen chase) */
function chaseLose(kind){ const C = CHS; if (S.over) return; if (window.__skfx) window.__skfx.leadStop(0.3); window.__duck && window.__duck(1, 0.3); S.over = true; S.overKind = 'chase'; C.st = 'lost'; C.lostV = 0; C.bar = []; C.tele = null; keys.l = keys.r = keys.run = keys.duck = false; SLOMO.target = SLOMO.k = 1; ARW.end();
  if (S.skate) bail();
  document.getElementById('over').classList.remove('win'); setOverText(kind === 'escaped' ? 'He got away' : 'You lost', kind === 'escaped' ? 'The Scammer escaped with the shoes.' : 'The Scammer wins this round.'); document.getElementById('retry').textContent = 'Try again';
  if (CHS.run) { chExitThen(() => { CHS.run = false; bossRunEnd(false); }, 500); return; }   /* in a run: lose the money and move on (no retry screen) */
  if (SCR2.use()) { chExitThen(() => { if (CHS.on && S.over) { window.__gotAway && window.__gotAway(); secured(() => SCR2.chase(GAME.money + ECO.bossLose(0)), 'He got away', 'rgba(255,80,90,.55)'); } }); return; }   /* (a chase picked from the menu gets the same screens) */
  chExitThen(() => { if (CHS.on && S.over) document.getElementById('over').style.display = 'flex'; }); }
/* Nov 27: when he gets away, the screen waits until he has left the right side of the screen (flying flat out if he was floating, still running if on foot) */
function chExitThen(fn, extra){ const t0 = performance.now(), C = CHS; const iv = setInterval(() => { const vw = VIEW.scale ? cv.width/VIEW.scale : 1400, cam = VIEW.cam ?? S.camX ?? S.x;
  if (!CHS.on || C.sx - 260 > cam + vw || performance.now() - t0 > 6000) { clearInterval(iv); setTimeout(fn, (extra || 0) + 150); } }, 100); }
/* ---- the board swing (Nov 20): land the swipe pattern and Naje jumps off his board, grabs it, winds it back behind his head and clubs the Scammer
   with it. The hit lands on the swing frame; until then the Scammer is held close. Against a floating Scammer the hit knocks him out of the sky. ---- */
const SW = {w: 684, h: 1092, ax: 313.3, ay: 943.6, dur: [0.12, 0.07, 0.07, 0.08, 0.08, 0.07, 0.07, 0.06, 0.06, 0.09, 0.12, 0.2, 0.24], hit: 11, peak: 10, P: 210, H: 84.9, A: 0.6632, KB: 48, air: 100, D: 57.0};   /* P: top of his leap; H: height at the hit; A: forward tilt at the hit; KB: knock-back; air: extra height against a floating Scammer; D: Scammer's distance at the hit */
const SW_HIT = () => SW.dur.slice(0, SW.hit).reduce((a, b) => a + b, 0), SW_ALL = () => SW.dur.reduce((a, b) => a + b, 0), SW_LIFT = 165;
function swingLift(){ const W = S.swing; if (!W) return 0; const t = W.t, d0 = SW.dur[0], tp = SW.dur.slice(0, SW.peak).reduce((x, y) => x + y, 0), th = SW_HIT(), ta = SW_ALL(), up = W.air ? SW.air : 0, P = SW.P + up, H = SW.H + up + Math.min(0, S.y || 0);   /* up on a rail he's already higher, so he comes down further to reach the head */
  if (t < d0) return 0; if (t < tp) { const u = (t - d0)/(tp - d0); return P*(1 - (1 - u)*(1 - u)); } if (t < th) { const u = (t - tp)/(th - tp); return P + (H - P)*u*u; }   /* up in an arc, then down onto him */
  return H*Math.pow(Math.max(0, 1 - (t - th)/(ta - th)), 1.6); }
function swingTilt(){ const W = S.swing; if (!W) return 0; const t = W.t, tp = SW.dur.slice(0, SW.peak).reduce((x, y) => x + y, 0), th = SW_HIT(), ta = SW_ALL();
  if (t < tp) return 0; if (t < th) return SW.A*ss((t - tp)/(th - tp)); return SW.A*(1 - ss(Math.max(0, Math.min(1, (t - th - 0.08)/(ta - th - 0.08))))); }   /* he tips forward to bring the board down on top of his head */
function swingUpdate(dt){ const C = CHS; if (!S.swing && C.mode !== 'fall') C.dive = 0; const W = S.swing; if (!W) return; W.t += dt; C.dive = ss(Math.min(1, W.t/SW_HIT())); if (W.hit && W.kbT < 0.15) { const dk = Math.min(dt, 0.15 - W.kbT); W.kbT += dk; S.x -= SW.KB*2/0.15*(1 - W.kbT/0.15)*dk; (W.trail = W.trail || []).push({x: S.x, t: W.t, a: swingTilt(), im: swingFrame(W)}); if (W.trail.length > 5) W.trail.shift(); }   /* the blow knocks him back a pace */   /* closes the gap so the board lands (in the air he also swoops down; see drawBqFloat) */   /* ...and the Scammer swoops down at him */ let acc = 0, i = 0; for (; i < SW.dur.length; i++) { acc += SW.dur[i]; if (W.t < acc) break; } W.i = i;
  if (!W.hit && i >= SW.hit) { W.hit = true; const f = W.onHit; if (f) f(); } if (i >= SW.dur.length) { S.swing = null; SLOMO.target = 1; } }
function swingFrame(W){ return img['sk_sw' + String(Math.min(12, W.i || 0) + 1).padStart(2, '0')]; }
function swingTip(){ const k = SK_K, a = swingTilt(), by = GROUND_Y + S.y + RISE_Y + 7 - swingLift(), py = by - SW.ay*k*0.5, x = (620 - SW.ax)*k, y = (414 - SW.ay*0.5)*k;
  return {x: S.x + Math.cos(a)*x - Math.sin(a)*y, y: py + Math.sin(a)*x + Math.cos(a)*y}; }   /* the front end of the board, in the world */
function drawSwing(sx){ const W = S.swing; if (!W) return false; const im = swingFrame(W); if (!im || !im.naturalWidth) return false;
  const k = SK_K, by = GROUND_Y + S.y + RISE_Y + 7 - swingLift(), py = by - SW.ay*k*0.5, a = swingTilt();
  if (W.trail) { const tr = W.trail;   /* short ghost trail behind the knock-back, fading out */
    for (let j = 0; j < tr.length; j++) { const g = tr[j], al = 0.32*(1 - (W.t - g.t)/0.14); if (al <= 0) continue;
      ctx.save(); ctx.globalAlpha = al*(j + 1)/tr.length; ctx.translate(sx + g.x - S.x, py); ctx.rotate(g.a); ctx.drawImage(g.im, -SW.ax*k, by - SW.ay*k - py, SW.w*k, SW.h*k); ctx.restore(); } }
  ctx.save(); ctx.translate(sx, py); ctx.rotate(a); ctx.drawImage(im, -SW.ax*k, by - SW.ay*k - py, SW.w*k, SW.h*k); ctx.restore(); return true; }
function swRain(){ return S.swing && S.hitstop > 0 ? 0 : 1; }   /* the rain hangs in the air during the hit freeze */
function swingChips(){ const p = swingTip();   /* wood chips knocked off the deck by the blow */
  for (let i = 0; i < 9; i++) { const ang = -Math.PI*(0.15 + Math.random()*0.75); const v = 180 + Math.random()*300;
    fx.push({k: 'chip', x: p.x - 10 + Math.random()*20, y: p.y + Math.random()*6, vx: Math.cos(ang)*v*(Math.random() < 0.7 ? 1 : -1), vy: Math.sin(ang)*v, t: 0, rot: Math.random()*6, spin: (Math.random() - .5)*26, r: 2.2 + Math.random()*2.6, top: i % 3}); } }
function chCatchDone(ok){ const C = CHS; if (!C.on || C.st !== 'catch' || S.swing) return;   /* nothing can cancel a swing already under way */ SLOMO.target = 1;
  if (!ok) { C.gap = 0.7; C.st = 'run'; if (C.mode === 'float') { C.noReach = 1; C.gap = 0.5; }   /* Nov 25: no retry off the same jump; he drifts away and has to be chased down again */ C.next = 1.2; chTxt('HE SLIPPED AWAY', '#9fc4ff'); if (window.__skfx) { window.__duck && window.__duck(1, 0.02); window.__skfx.leadStop(0.25); window.__skfx.play('chslip'); }   /* H13 */ return; }
  ZAP = [];
  if (S.skate && img.sk_sw01 && img.sk_sw01.naturalWidth && !S.swing) { if (window.__skfx && C.hp <= 1) window.__skfx.play('cswing2');   /* Nov 25: round 3's board swing = W8 + S7, timed so the whoosh peaks just before the board lands (hit about 0.96 s in) and its tail runs under the hit */
    S.swing = {t: 0, i: 0, hit: false, kbT: 0, air: C.mode === 'float', onHit: () => {   /* (each hit has its own full sound set now, played in chLand: hit 1 = L41 + L16 + E3, hit 2 = L41 + L16 + E19 + H15, hit 3 = L33 + E21 + E5 + L41 (Nov 25); K5 is retired) */ swingChips(); CHS.zOutT = 1.4; chLand(true); }}; return; }
  chLand(false); }
function chLand(sw){ const C = CHS; if (!C.on || C.st !== 'catch') return; if (window.__skfx) { window.__skfx.leadStop(0.02); window.__skfx.hitRestore('chit' + Math.min(2, Math.max(0, 3 - C.hp))); if (C.hp >= 3 && window.__drumCut) window.__drumCut(); }   /* H15, then H16, then H11, right on the hit */
  C.hp--; C.d.flash = 0.4; C.hitT = 0.6; C.tear = 0.12; if (C.grp === 'f') C.fhT = 0.11; chTxt(C.hp > 0 ? 'GOT HIM!' : 'GOT THE SHOES!', '#FFB020');
  if (!sw && S.skate && S.gnd) { S.vy = -760; S.gnd = false; S.plat = null; S.stretch = 1; S.jumped = true; airTrick(5 + Math.floor(Math.random()*4), 'ramp'); }
  S.shake = Math.max(S.shake || 0, sw ? 0.42 : 0.3); S.hitstop = sw ? 0.12 : 0.07;   /* the board hit freezes for a beat */
  for (let i = 0; i < 22; i++) fx.push({k: 'spark', x: S.x + C.dist, y: GROUND_Y - (C.mode === 'float' ? 300 : 110), vx: (Math.random() - .5)*620, vy: -120 - Math.random()*380, t: 0});
  if (C.mode === 'float' && C.hp > 0) { C.knockCam = S.camX; C.mode = 'fall'; C.fT = 0; C.hurtK = Math.random() < 0.5 ? 'h13' : 'h14'; C.st = 'run'; C.gap = 0.9; C.next = 2; C.t = 0; C.zipT = 9; C.hitAge = 9; C.boost = 0; return; }   /* knocked out of the sky: he falls, lies there, gets up and runs */
  C.stag = C.hp > 0 && !!sw; C.st = C.hp > 0 ? 'flee' : 'won'; C.t = 0;
  if (C.st === 'won') { window.__koMus = {st: S.t, at: Infinity};   /* V4 comes in as A29 finishes (about 4 s after the hit) */ const vN = S.skate ? S.skate.v : Math.max(RUN_SPEED, S.vx || 0); C.ko = {ph: 'fall', t: 0, x: C.sx, vN, v: vN, y0: C.mode === 'float' ? 160 : 0, items: [], got: 0, endT: -1}; C.mode = null; ZAP = []; for (const b of C.bar) b.dead = 1; } }
/* ===== the Scammer's knockout (Nov 21): hit from behind, topples face-first, drags about two screens with his coat flapping,
   stops dead; the money and the stolen shoes roll out ahead with his momentum and Naje skates through them ===== */
const KO_FALL = [0.09, 0.09, 0.1, 0.1, 0.09, 0.08, 0.09], KO_ITEMS = [{k: 'cash', sp: 1.15, c: '78,230,140'}, {k: 'kicks', sp: 1.35, c: '63,211,238'}, {k: 'prize', sp: 1.62, c: '205,222,255'}];
const PRIZE = {name: 'NIKE R419 SHOX [SILVER SURFER]', kicks: 'sx'};   /* the special-edition pair Naje keeps after the boss */   /* money trails closest, then his shoes (the new pair will go last, fastest) */
const KO_CINE = {hold: 0.85, slow: 0.14};   /* real seconds of slow motion after the face plant, and how slow */
function koCineT(){ const ko = CHS.on && CHS.ko; return ko && ko.cine ? (performance.now() - ko.cine)/1000 : 99; }
function koUpdate(C, dt){ const ko = C.ko; ko.t += dt; SLOMO.target = koCineT() < KO_CINE.hold ? KO_CINE.slow : 1; if (koCineT() < 0.05) SLOMO.k = KO_CINE.slow; jumpQueued = false;
  const vS = S.skate ? S.skate.v : Math.max(RUN_SPEED, S.vx || 0);   /* Naje's pace: the Scammer's fall and drag are paced against it */
  if (ko.ph === 'fall') { ko.x += vS*dt; ko.v = vS; if (!ko.wh && KO_FALL.reduce((a, b) => a + b, 0) - ko.t <= 0.62) { ko.wh = 1; if (window.__skfx) window.__skfx.play('bfall'); }   /* Nov 25: Q1, the backwards whoosh, plays all the way out and finishes as he face-plants */ if (ko.t >= KO_FALL.reduce((a, b) => a + b, 0)) { ko.ph = 'slide'; ko.t = 0; ko.d0 = ko.x - S.x; ko.T = 2*viewWNow/vS;
      ko.cine = performance.now(); S.shake = Math.max(S.shake || 0, 0.5); if (window.__skfx) { window.__skfx.play('bko'); }   /* (the drag skid was removed Nov 25) */ if (window.__koMus) window.__koMus.at = performance.now() + 2000;   /* Nov 25: face plant = L35 + L43 + the first 3 s of K8 piano (pre-mixed); V4 comes in 2 s later */   /* face plant: the action-movie crash beat, then the drag: X34 + X33 + X28 glass + D25 steel-beam grinder (2x) + D29 rockfall, all together */
      for (let i = 0; i < 20; i++) { const a = -Math.PI*(0.1 + Math.random()*0.8), v = 200 + Math.random()*420; fx.push({k: 'chip', x: ko.x + 40, y: GROUND_Y - 6, vx: Math.cos(a)*v + vS*0.4, vy: Math.sin(a)*v, t: 0, rot: Math.random()*6, spin: (Math.random() - .5)*26, r: 1.6 + Math.random()*2.2, top: 0}); }   /* the face plant knocks chips of street loose */
      for (let i = 0; i < 46; i++) { const a = -Math.PI*(0.04 + Math.random()*0.5), v = 260 + Math.random()*900; fx.push({k: 'mspark', thick: 1, x: ko.x + 40 + Math.random()*30, y: GROUND_Y - 4, gy: GROUND_Y - 1 - Math.random()*4, vx: Math.cos(a)*v + vS*0.6, vy: Math.sin(a)*v, t: 0, life: 0.35 + Math.random()*0.5}); }   /* and the big bright burst of shards it had before */
} }
  else if (ko.ph === 'slide') { const u = Math.min(1, ko.t/ko.T), nx = S.x + lerp(ko.d0, 18, ss(u)); ko.v = (nx - ko.x)/Math.max(dt, 1e-4); ko.x = nx;
    { const heat = Math.max(0, 1 - u*1.15); ko.spAcc = (ko.spAcc || 0) + dt*(110 + 380*heat);   /* metal grinding the road: a steady shower behind him that thins out as he slows */
      while (ko.spAcc >= 1) { ko.spAcc--; const a = -Math.PI*(0.03 + Math.random()*0.32), v = (320 + Math.random()*900)*(0.45 + heat*0.75);
        fx.push({k: 'mspark', fork: Math.random() < 0.2 ? (Math.random() < 0.5 ? -1 : 1)*(0.5 + Math.random()*0.5) : 0, x: ko.x - 60 + Math.random()*90, y: GROUND_Y - 3, gy: GROUND_Y - 1 - Math.random()*4, vx: vS*0.25 - Math.cos(a)*v*0.9, vy: Math.sin(a)*v*0.55, t: 0, life: 0.22 + Math.random()*0.4}); } }   /* he drags just ahead of Naje, slowly giving up ground, and stops dead right as Naje reaches him */
    if (ko.t >= ko.T) { ko.v = vS; ko.ph = 'stop'; ko.t = 0; if (window.__skfx) window.__skfx.play('bpay'); S.shake = Math.max(S.shake || 0, 0.18);   /* dead stop: everything he was carrying keeps going */
      for (const [i, it] of KO_ITEMS.entries()) ko.items.push({k: it.k, c: it.c, x: ko.x + 30 + i*8, v: ko.v*it.sp, y: 0, vy: -160 - i*40, rot: 0, got: false}); } }
  for (const it of ko.items) { if (it.got) continue; it.v = Math.max(0, it.v - 220*dt); it.x += it.v*dt; it.rot += it.v*dt/22;
    it.vy += 1400*dt; it.y += it.vy*dt; if (it.y > 0) { it.y = 0; it.vy = -Math.abs(it.vy)*0.38; if (Math.abs(it.vy) < 40) it.vy = 0; }   /* tumbling and bouncing as it rolls */
    if (S.x + 10 >= it.x) { it.got = true; ko.got++; S.koGlow = {c: it.c, t: 0}; if (it.k === 'prize') { NEXTUP = {t: 0, prize: true}; GAME.prizeNext = true; }
      if (window.__skfx) { if (it.k === 'cash') window.__skfx.play('cash'); else if (it.k === 'kicks') window.__skfx.play('tsteal'); }   /* Nov 25: the money pickup sound from the levels; his shoes zap back with the same sound that took them */
      if (it.k === 'kicks') { KICK_HIDE = 0; KICK_GLOW = 1; }   /* ...and they hang off his hip again, glowing for a moment */ S.shake = Math.max(S.shake || 0, 0.06);
      for (let i = 0; i < 14; i++) { const a = i/14*6.283; fx.push({k: 'spark', x: S.x, y: GROUND_Y + S.y - 70, vx: Math.cos(a)*260, vy: Math.sin(a)*260 - 60, t: 0}); } } }
  if (ko.items.length && ko.got === ko.items.length) { if (ko.endT < 0) ko.endT = 0; ko.endT += dt; }
  if (S.koGlow && (S.koGlow.t += dt) > 1.3) S.koGlow = null; if (KICK_GLOW > 0 && ko.got) KICK_GLOW = Math.max(0, KICK_GLOW - dt*1.2); }
function koFrame(ko){ if (ko.ph === 'fall') { let u = ko.t, i = 0; while (i < KO_FALL.length - 1 && u >= KO_FALL[i]) u -= KO_FALL[i++]; return 'ko' + String(i + 1).padStart(2, '0'); }
  if (ko.ph === 'slide') return 'ko' + (10 + Math.floor(ko.t/0.07) % 3);
  return ko.t < 0.12 ? 'ko08' : 'ko09'; }
function drawMspark(f, x, a){ const k = Math.max(0, 1 - a/f.life), fl = 0.65 + 0.35*Math.sin(a*90 + f.life*40), sp = Math.hypot(f.vx, f.vy) || 1, L = Math.min(34, 4 + sp*0.022)*(0.5 + 0.5*k), ux = f.vx/sp, uy = f.vy/sp;   /* a hot metal spark: a long, thin motion streak, white-hot at the head, cooling to orange and red down its tail */
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const tx = x - ux*L, ty = f.y - uy*L, g = ctx.createLinearGradient(x, f.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,250,${Math.min(1, 1.3*fl*k).toFixed(3)})`); g.addColorStop(0.2, `rgba(255,225,120,${Math.min(1, 1.1*fl*k).toFixed(3)})`); g.addColorStop(0.6, `rgba(255,140,40,${(0.6*fl*k).toFixed(3)})`); g.addColorStop(1, 'rgba(230,70,20,0)');
      ctx.strokeStyle = g; ctx.lineWidth = f.thick ? 2.8 : 1.1; ctx.beginPath(); ctx.moveTo(x, f.y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x, f.y); ctx.lineTo(tx, ty); ctx.stroke();
      if (f.fork && a > f.life*0.15) { const fa = f.fork, fx2 = x - ux*L*0.35, fy2 = f.y - uy*L*0.35, c = Math.cos(fa), sn = Math.sin(fa), vx2 = ux*c - uy*sn, vy2 = ux*sn + uy*c;   /* it splits: a short side branch */
        ctx.strokeStyle = `rgba(255,190,80,${(0.7*fl*k).toFixed(3)})`; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(fx2, fy2); ctx.lineTo(fx2 + vx2*L*0.45, fy2 + vy2*L*0.45); ctx.stroke(); }
      const h = ctx.createRadialGradient(x, f.y, 0, x, f.y, 4.2); h.addColorStop(0, `rgba(255,255,245,${Math.min(1, 1.2*fl*k).toFixed(3)})`); h.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = h; ctx.fillRect(x - 3.2, f.y - 3.2, 6.4, 6.4);
      ctx.restore(); }
function drawKO(C, x, cam){ const ko = C.ko, key = koFrame(ko), im = img['scm_' + key], P = SCM_KO[key];
  if (ko.ph === 'slide') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sp = 1 - Math.min(1, ko.t/ko.T)*0.6;   /* spray kicked up off the wet street */
    for (let q = 0; q < 9; q++) { const px = x - 70 - q*15 - ((ko.x*1.7) % 15), py = GROUND_Y - 1 - ((q*37) % 8); ctx.strokeStyle = `rgba(190,215,235,${(0.5*sp*(1 - q/9)).toFixed(3)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 16*sp, py - 3); ctx.stroke(); } ctx.restore(); }
  if (im && im.naturalWidth && P) { const k = SCR.k, w = P[0]*k, h = P[1]*k, lift = ko.y0*(1 - ss(Math.min(1, C.t/0.45)));
    ctx.drawImage(im, x - P[2]*k, GROUND_Y + 2 - h - lift, w, h); }
  for (const it of ko.items) { if (it.got) continue; const ix = it.x - cam, iy = GROUND_Y - 4 + it.y;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(ix, iy - 14, 2, ix, iy - 14, 34); g.addColorStop(0, `rgba(${it.c},.45)`); g.addColorStop(1, `rgba(${it.c},0)`); ctx.fillStyle = g; ctx.fillRect(ix - 40, iy - 50, 80, 80); ctx.restore();
    if (it.k === 'cash') { const ci = img[ITEM.cash.k]; if (ci && ci.naturalWidth) { const w = ci.width*ITEM.cash.sc, h = ci.height*ITEM.cash.sc; ctx.save(); ctx.translate(ix, iy - h/2 - 2); ctx.rotate(it.rot); ctx.drawImage(ci, -w/2, -h/2, w, h); ctx.restore(); } }   /* Nov 25: the same money art as the pickups in levels, tumbling */
    else if (it.k === 'prize') { const s = img.sx_t; if (s && s.naturalWidth) { const sw = 104, sh = sw*s.naturalHeight/s.naturalWidth; ctx.save(); ctx.translate(ix, iy - sh/2 + 4); ctx.rotate(Math.sin(it.rot*0.5)*0.35); ctx.drawImage(s, -sw/2, -sh/2, sw, sh); ctx.restore(); } }   /* posed like the photo: one shoe nose-down, the other flipped showing its sole */
    else { const s = img[L.shoe && L.shoe.kicks + '1']; if (s && s.naturalWidth) { const sw = 82, sh = sw*s.naturalHeight/s.naturalWidth; ctx.save(); ctx.translate(ix, iy - sh/2); ctx.rotate(it.rot); ctx.drawImage(s, -sw/2, -sh/2, sw, sh); ctx.restore(); } } }
  for (const f of fx) if (f.k === 'mspark') drawMspark(f, f.x - cam, f.t); }   /* sparks drawn over his body: they come off where he scrapes the street */
const BU_TRACKS = [{p: [[554, 270], [571, 240], [594, 200], [611, 170], [628, 140], [645, 110], [657, 90], [668, 73], [680, 63], [695, 60], [720, 62], [745, 63], [770, 64], [790, 64], [802, 67], [807, 78], [807, 100], [807, 140], [807, 180], [807, 220], [807, 260], [807, 290]], c: '#c9302a', per: 13, lift: 0.42, off: 0}, {p: [[1100, 185], [1108, 150], [1116, 115], [1124, 85], [1134, 62], [1146, 50], [1160, 47], [1174, 52], [1186, 72], [1198, 100], [1210, 135], [1222, 175], [1234, 215], [1246, 255], [1258, 295], [1266, 325]], c: '#8a3fb0', per: 11, lift: 0.4, off: 5}];   /* track tops on the Busch Gardens art (its own pixels): SheiKra's lift, holding brake and vertical drop; Iron Gwazi's lift and near-vertical drop */
function buRides(ox, oy, k){ const T = TT || 0, night = (TOD_NOW || 'A') === 'N';
  if (STORM.k > 0.05) { const bk = Math.max(1.4, 2.2*k); [[697, 55], [807, 61], [1160, 42], [300, 46]].forEach(([bx, by], i) => buBeacon(ox + bx*k, oy + by*k, bk*1.3, i)); }   /* red warning lights on the coaster peaks and the drop tower top */
  ctx.save();
  for (const R of BU_TRACKS) { const P = R.p; if (!R.L) { R.L = [0]; for (let i = 1; i < P.length; i++) R.L.push(R.L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
    const tot = R.L[R.L.length - 1], u = ((T + R.off) % R.per)/R.per; if (u > 0.82) continue;   /* a gap between trains */
    const v = u/0.82, head = (v < R.lift ? (v/R.lift)*0.47 : 0.47 + Math.pow((v - R.lift)/(1 - R.lift), 0.75)*0.53)*(tot + 40);   /* crawls up the lift hill, then races down */
    const at = d => { d = Math.max(0, Math.min(tot, d)); let i = 1; while (i < R.L.length - 1 && R.L[i] < d) i++; const f = (d - R.L[i - 1])/((R.L[i] - R.L[i - 1]) || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    for (let c = 0; c < 4; c++) { const d = head - c*9; if (d < 0 || d > tot) continue; const [x, y, ang] = at(d), fade = Math.min(1, d/20, (tot - d)/20);
      ctx.save(); ctx.globalAlpha = fade*(night ? 0.75 : 0.9); ctx.translate(ox + x*k, oy + y*k); ctx.rotate(ang); const cw = 7.5*k, ch = 4.2*k;
      ctx.fillStyle = night ? '#1a2238' : '#2a3046'; ctx.fillRect(-cw/2, -ch - 0.8*k, cw, ch); ctx.fillStyle = R.c; ctx.fillRect(-cw/2, -ch - 0.8*k, cw, ch*0.38);   /* a little car with riders' heads */
      ctx.fillStyle = night ? '#2c2c3c' : '#3a2a22'; for (const hx of [-1.8, 1.8]) { ctx.beginPath(); ctx.arc(hx*k, -ch - 1.6*k, 1.1*k, 0, 7); ctx.fill(); }
      ctx.restore(); } }
  { const u = (T % 13)/13, top = 52, bot = 250, y = u < 0.5 ? bot - (bot - top)*(u/0.5) : u < 0.62 ? top : u < 0.66 ? top + (bot - top)*Math.pow((u - 0.62)/0.04, 2) : bot;   /* the drop tower: slow climb, hang at the top, then the plunge */
    const X = ox + 300*k, Y = oy + y*k; ctx.globalAlpha = night ? 0.8 : 0.95; ctx.fillStyle = night ? '#232a40' : '#363c52'; ctx.fillRect(X - 13*k, Y - 3*k, 26*k, 6*k); ctx.fillStyle = '#d8b23a'; ctx.fillRect(X - 13*k, Y - 3*k, 26*k, 1.6*k);
    ctx.fillStyle = night ? '#2c2c3c' : '#3a2a22'; for (let q = -10; q <= 10; q += 4) { ctx.beginPath(); ctx.arc(X + q*k, Y + 4.4*k, 1.1*k, 0, 7); ctx.fill(); } }   /* riders' dangling feet */
  ctx.restore(); }
let JT_NZ = null; function jtNoise(){ if (JT_NZ) return JT_NZ; JT_NZ = [];   /* a few small frames of TV static, scaled up blocky on the screens */
  for (let n = 0; n < 6; n++) { const c = document.createElement('canvas'); c.width = 96; c.height = 60; const x = c.getContext('2d'), d = x.createImageData(96, 60);
    for (let p = 0; p < 96*60; p++) { const row = Math.floor(p/96), band = (row + n*7) % 23 < 2 ? 50 : 0, v = Math.min(255, Math.random()*200 + band + (Math.random() < 0.04 ? 55 : 0)); d.data[p*4] = v*0.92; d.data[p*4 + 1] = v*0.96; d.data[p*4 + 2] = v; d.data[p*4 + 3] = 255; }
    x.putImageData(d, 0, 0); JT_NZ.push(c); } return JT_NZ; }
let BU_BEAM = null, SKY_TP0 = 0; window.__skyP = () => { const L = THEME.layers.find(l => l.sky); const im = img[L.k]; return [L.k, im.width, im.height, im.naturalWidth || 0, SKY_TP0, JSON.stringify(L)]; };
function skyCapSoft(im, x, w, topPad){ if (topPad <= SKY_TP0 + 0.5) return; const iw = im.naturalWidth || im.width;   /* Chapel: a calm fill of the sky's own top colour (stretching the top rows streaked and warped it), blended into the picture's edge */
  if (!im.__capCol) { try { const c = document.createElement('canvas'); c.width = 64; c.height = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0, iw, 3, 0, 0, 64, 1); const p = g.getImageData(0, 0, 64, 1).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < 64; i++) { r += p[i*4]; gg += p[i*4+1]; b += p[i*4+2]; } im.__capCol = `rgb(${r/64|0},${gg/64|0},${b/64|0})`; } catch (e) { im.__capCol = null; } }
  if (!im.__capCol) { skyCap(im, x, w, topPad); return; }
  const top = -topPad - 1, bot = -SKY_TP0 + 2; ctx.fillStyle = im.__capCol; ctx.fillRect(x, top, w, bot - top);
}
function skyCap(im, x, w, topPad){ if (topPad <= SKY_TP0 + 0.5) return; const iw = im.naturalWidth || im.width; ctx.drawImage(im, 0, 2, iw, 2, x, -topPad - 1, w, topPad - SKY_TP0 + 3); }   /* above the sky picture when zoomed out: its own top colour carries on up */
function drawBuBeam(sx){   /* Busch afternoon (experiment, Nov 21): one wide, soft shaft of sunlight slanting down from the upper right and following Naje, lighting him head to toe. Feathered on every side, so there are no hard edges */
  if ((L.theme || 'day') !== 'busch' || (TOD_NOW || 'A') !== 'A') return; const k = 1 - Math.min(1, (STORM.k || 0)*1.6); if (k <= 0.01) return;
  if (!BU_BEAM) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), d = x.createImageData(64, 256), p = d.data;
    for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = (i + 0.5)/64*2 - 1, v = j/255;   /* u: across the beam, v: top (0) to his feet (1) */
      const across = Math.exp(-Math.pow(u/0.48, 2)*2.2), along = Math.min(1, v/0.55)*(v < 0.93 ? 1 : Math.max(0, 1 - (v - 0.93)/0.07)), a = across*along*(0.55 + 0.45*v);
      const o = (j*64 + i)*4; p[o] = 255; p[o + 1] = 238; p[o + 2] = 196; p[o + 3] = Math.round(255*a); }
    x.putImageData(d, 0, 0); BU_BEAM = c; }
  const T = TT || 0, fy = GROUND_Y + S.y + RISE_Y + 14, len = 760, w = 340, ang = 0.3;   /* leans in from the upper right */
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k*(0.24 + 0.02*Math.sin(T*0.7)); ctx.translate(sx, fy); ctx.rotate(ang);
  ctx.drawImage(BU_BEAM, -w/2, -len, w, len); ctx.globalAlpha = k*0.08; ctx.drawImage(BU_BEAM, -w*0.85, -len, w*1.7, len);   /* a wider, fainter halo so the edges melt away */
  ctx.restore(); }
function drawKoGlow(cam){ const g0 = S.koGlow; if (!g0 || window.__NEW) return;   /* Dec 1: the power pillar is gone in the test version */ const u = g0.t/1.3, a = u < 0.12 ? u/0.12 : Math.max(0, 1 - (u - 0.12)/0.88), x = S.x - cam, gy = GROUND_Y + S.y + RISE_Y, c = g0.c, e = Math.min(1, u*4), e2 = e*e*(3 - 2*e);   /* Nov 26: POWER PILLAR (the user's pick for all three pickups): a column of light in the item's colour shoots up from under his feet with sparks rising inside it */
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const w = 46*(0.5 + 0.5*e2)*(1 - 0.4*u), top = gy - 1400, g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},${(0.6*a).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - w, top, 2*w, gy - top);   /* the column */
  const wc = w*0.28, gc = ctx.createLinearGradient(x - wc, 0, x + wc, 0); gc.addColorStop(0, 'rgba(255,255,255,0)'); gc.addColorStop(0.5, `rgba(255,255,255,${(0.3*a).toFixed(3)})`); gc.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gc; ctx.fillRect(x - wc, top, 2*wc, gy - top);   /* a white-hot core */
  ctx.save(); ctx.translate(x, gy); ctx.scale(1, 0.25); const g2 = ctx.createRadialGradient(0, 0, 2, 0, 0, 62); g2.addColorStop(0, `rgba(255,255,255,${(0.8*a).toFixed(3)})`); g2.addColorStop(0.4, `rgba(${c},${(0.5*a).toFixed(3)})`); g2.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g2; ctx.fillRect(-64, -64, 128, 128); ctx.restore();   /* the pool of light at his feet */
  const g3 = ctx.createRadialGradient(x, gy - 95, 8, x, gy - 95, 110); g3.addColorStop(0, `rgba(${c},${(0.3*a).toFixed(3)})`); g3.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g3; ctx.fillRect(x - 110, gy - 205, 220, 220);   /* he glows in it */
  for (let i = 0; i < 22; i++) { const r = k => { const v = Math.sin((i + k)*127.1 + 3.3)*43758.5453; return v - Math.floor(v); }, p = (u*1.4 + r(0)) % 1, px = x + (r(50) - 0.5)*60, py = gy - p*560; ctx.fillStyle = `rgba(${i % 3 ? c : '255,255,255'},${(a*(1 - p)).toFixed(3)})`; ctx.fillRect(px, py, 1.6, 6 + 8*r(9)); }   /* sparks streaking up */
  ctx.restore(); }
function drawSunBreak(viewW, topPad){ const C = CHS; if (window.__NEW) return;   /* Dec 1: no light rays at the end of the chase in the test version */ if (!C.on || !C.ko || C.ko.ph !== 'stop' || (TOD_NOW || 'A') === 'N' || (L.theme || 'day') === 'thrift') return; const a = Math.min(1, C.ko.t/2.2)*(1 - Math.min(1, Math.max(0, (C.ko.endT - 0.6)/1.2)));   /* the storm parts: warm light breaks through */
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(viewW*0.85, -topPad, 20, viewW*0.85, -topPad, viewW*1.3); g.addColorStop(0, `rgba(255,214,150,${(0.5*a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(0, -topPad, viewW, cv.height);
  for (let r = 0; r < 4; r++) { ctx.globalAlpha = 0.12*a; ctx.fillStyle = '#ffe3b0'; ctx.beginPath(); const x0 = viewW*(0.7 + r*0.07); ctx.moveTo(x0, -topPad); ctx.lineTo(x0 + 18, -topPad); ctx.lineTo(x0 - viewW*0.45 + r*30, GROUND_Y + 40); ctx.lineTo(x0 - viewW*0.45 + r*30 - 50, GROUND_Y + 40); ctx.closePath(); ctx.fill(); } ctx.restore(); }
/* ===== Thrift power outage (Nov 21): the Thrift boss chase has no storm, so the store loses power instead. The lights stutter out as the
   customer transforms; the store goes dark except for red EXIT signs, wall emergency lamps, sweeping red beacons, red alarm strobes and sparks
   raining from dead ceiling fixtures. When the Scammer stops dead, the lights clunk back on in three steps. ===== */
const OUT = {k: 0, t: 0, back: 0, sp: [], spT: 0};
function outWanted(){ const C = CHS; return (L.theme || 'day') === 'thrift' && STORM.go && !!C.on && (!['done', 'lost', 'won'].includes(C.st) || !!(C.st === 'won' && C.ko && C.ko.ph !== 'stop')); }
function outUpdate(dt){ const o = OUT, want = outWanted(); o.t += dt;
  if (want) { o.back = 0; o.k = Math.min(1, o.k + dt/1.4); }
  else if (o.k > 0) { o.back += dt; o.k = o.back < 0.35 ? o.k : o.back < 0.7 ? Math.min(o.k, 0.66) : o.back < 1.05 ? Math.min(o.k, 0.33) : 0; if (o.k <= 0) { o.sp = []; OUT_FG.b0 = null; } } }   /* lights come back on in three clunks */
function outVis(){ const o = OUT; let k = o.k; if (!k) return 0;
  if (o.k < 1 && outWanted()) k *= (Math.sin(o.t*53) > 0.2 || Math.sin(o.t*17) > 0.6) ? 1 : 0.25;   /* stuttering out */
  if (!outWanted() && o.k > 0) { const ph = o.back % 0.35; if (ph < 0.08) k *= Math.sin(o.t*90) > 0 ? 0.5 : 1; }   /* each row flickers as it comes back */
  return k; }
const OUT_SP = 1300;   /* fixtures repeat every this many world px (at the back wall's parallax) */
function outFix(cam, viewW, f){ const par = 0.62, base = cam*par, out = [];   /* fixture positions on screen */
  for (let n = Math.floor((base - 300)/OUT_SP); n <= Math.floor((base + viewW + 300)/OUT_SP); n++) out.push({n, x: n*OUT_SP - base + f}); return out; }
/* Nov 23 depth pass: the store is split in two. Everything behind the racks (ceiling, back wall, far shelves, back floor) is graded first,
   lighter and hazier, with the far lights; then the racks and everything near are drawn on their own sheet, graded darker, given a cool
   edge glow along their tops, and laid back on. Then floor light pools and a low mist. */
const OUTC = {c: null, x: null, r: null, rx: null};
function outSplit(cam, viewW, topPad, gapClip){ if (OUT.main || (L.theme || 'day') !== 'thrift' || outVis() <= 0) return;
  outFar(cam, viewW, topPad);
  if (!OUTC.c) { OUTC.c = document.createElement('canvas'); OUTC.x = OUTC.c.getContext('2d'); OUTC.r = document.createElement('canvas'); OUTC.rx = OUTC.r.getContext('2d'); }
  if (OUTC.c.width !== cv.width || OUTC.c.height !== cv.height) { OUTC.c.width = cv.width; OUTC.c.height = cv.height; OUTC.r.width = Math.ceil(cv.width/2); OUTC.r.height = Math.ceil(cv.height/2); }
  const m = ctx, o = OUTC.x; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, OUTC.c.width, OUTC.c.height);
  o.setTransform(m.getTransform()); OUT.main = m; ctx = o; ctx.save(); gapClip(); }
function outFar(cam, viewW, topPad){ const k = outVis(), bot = cv.height/VIEW.scale - topPad, H = bot + topPad, t = OUT.t;
  const lerp = (c, d) => Math.round(255 - (255 - c)*d);
  ctx.save(); ctx.globalCompositeOperation = 'multiply';   /* back of the store: much less dark than the front */
  const g = ctx.createLinearGradient(0, -topPad, 0, bot); const y0 = (GROUND_Y - 160 + topPad)/H, y1 = Math.min(0.999, (GROUND_Y + 60 + topPad)/H);
  g.addColorStop(0, `rgb(${lerp(78, k)},${lerp(78, k)},${lerp(110, k)})`); g.addColorStop(Math.max(0.01, y0), `rgb(${lerp(92, k)},${lerp(90, k)},${lerp(124, k)})`); g.addColorStop(Math.max(0.02, y1), `rgb(${lerp(46, k)},${lerp(44, k)},${lerp(66, k)})`); g.addColorStop(1, `rgb(${lerp(40, k)},${lerp(38, k)},${lerp(58, k)})`);
  ctx.fillStyle = g; ctx.fillRect(0, -topPad, viewW, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'screen';   /* blue-purple haze hanging in the back of the store */
  const hz = ctx.createLinearGradient(0, -topPad, 0, GROUND_Y + 40); hz.addColorStop(0, `rgba(54,60,104,${(0.30*k).toFixed(3)})`); hz.addColorStop(0.75, `rgba(70,76,126,${(0.36*k).toFixed(3)})`); hz.addColorStop(1, 'rgba(70,76,126,0)');
  ctx.fillStyle = hz; ctx.fillRect(0, -topPad, viewW, GROUND_Y + 40 + topPad);
  const fy = 250, fb = ctx.createLinearGradient(0, fy - 46, 0, fy + 34);   /* fog line where the back shelves meet the floor */
  fb.addColorStop(0, 'rgba(130,140,200,0)'); fb.addColorStop(0.55, `rgba(130,140,200,${(0.34*k).toFixed(3)})`); fb.addColorStop(1, 'rgba(130,140,200,0)'); ctx.fillStyle = fb; ctx.fillRect(0, fy - 46, viewW, 80);
  ctx.restore();
  /* Nov 23: the back lights are mounted on the two big steel columns painted into the back wall: a twin-head emergency lamp on one,
     a spinning pink-red beacon on the other, each fed by a conduit pipe running up the column into the ceiling */
  const pil = px => { const W = 1638; let off = -((cam*0.08) % W); if (off > 0) off -= W; const out = []; for (let x = off - W; x < viewW + W; x += W) { const X = x + px; if (X > -260 && X < viewW + 260) out.push(X); } return out; };
  const LY = -24, BY = -130, FL = 236;   /* lamp height, beacon height, where the back floor is */
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k;
  for (const x of [...pil(346), ...pil(1422)]) for (const s of [-1, 1]) for (let L = 0; L < 5; L++) { const sp = 1 + L*0.28, g = ctx.createLinearGradient(x, LY, x + s*40, FL);   /* warm cones from the lamp heads down the column */
    g.addColorStop(0, 'rgba(255,236,200,.08)'); g.addColorStop(1, 'rgba(255,236,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + s*11 - 4*sp, LY + 4); ctx.lineTo(x + s*11 + 4*sp, LY + 4); ctx.lineTo(x + s*(11 + 70*sp), FL); ctx.lineTo(x + s*(11 - 26*sp), FL); ctx.closePath(); ctx.fill(); }
  for (const x of [...pil(346), ...pil(1422)]) { const a = t*3.1 + x*0.004, sw = Math.sin(a), br = 0.5 + 0.5*Math.max(0, Math.cos(a)), y = BY - 8, ex = x + sw*200;   /* (beam starts above the lamp) the pink beacon sweeping its beam across the back aisles */
    const g = ctx.createLinearGradient(x, y, ex, FL); g.addColorStop(0, `rgba(255,60,110,${(0.34*br).toFixed(3)})`); g.addColorStop(1, 'rgba(255,60,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.lineTo(ex + 56, FL); ctx.lineTo(ex - 56, FL); ctx.closePath(); ctx.fill();
    const cg = ctx.createLinearGradient(x - 16, 0, x + 16, 0); cg.addColorStop(0, 'rgba(255,60,110,0)'); cg.addColorStop(0.5, `rgba(255,60,110,${(0.22*br).toFixed(3)})`); cg.addColorStop(1, 'rgba(255,60,110,0)');   /* its glow washing over the column */
    ctx.fillStyle = cg; ctx.fillRect(x - 16, y - 60, 32, 160);
    const hg = ctx.createRadialGradient(x, y, 1, x, y, 24); hg.addColorStop(0, `rgba(255,80,130,${(0.9*(0.4 + 0.6*br)).toFixed(3)})`); hg.addColorStop(1, 'rgba(255,60,110,0)'); ctx.fillStyle = hg; ctx.fillRect(x - 26, y - 26, 52, 52); }
  /* (Nov 23: the painted EXIT sign's glow was tried and removed) */
  ctx.restore();
  ctx.save(); ctx.globalAlpha = k;
  const conduit = (x, y) => { ctx.fillStyle = '#3a3946'; ctx.fillRect(x + 9, -topPad - 4, 3, y + topPad + 4); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x + 9, -topPad - 4, 1, y + topPad + 4);   /* pipe up the column */
    for (let cy = y - 60; cy > -topPad; cy -= 90) { ctx.fillStyle = '#25242e'; ctx.fillRect(x + 7, cy, 7, 3); } };   /* pipe clamps */
  for (const x of [...pil(346), ...pil(1422)]) { conduit(x, LY - 8);
    ctx.fillStyle = '#25242e'; ctx.fillRect(x - 9, LY - 12, 18, 10);   /* wall plate bolted to the column */
    ctx.fillStyle = '#2f2e38'; ctx.fillRect(x - 20, LY - 6, 40, 9); ctx.fillStyle = '#16151c'; ctx.fillRect(x - 20, LY + 2, 40, 1.5);   /* the lamp box */
    ctx.fillStyle = '#c2202a'; ctx.fillRect(x - 3, LY - 4, 6, 3);   /* its little charging light */
    for (const s of [-1, 1]) { ctx.fillStyle = '#25242e'; ctx.beginPath(); ctx.arc(x + s*12, LY + 5, 5, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff3d8'; ctx.beginPath(); ctx.arc(x + s*12, LY + 6, 3.4, 0, 6.283); ctx.fill(); } }
  for (const x of [...pil(346), ...pil(1422)]) { const y = BY; conduit(x, y - 14);
    ctx.fillStyle = '#25242e'; ctx.fillRect(x - 12, y - 4, 24, 6); ctx.fillRect(x - 2, y - 12, 4, 9);   /* bracket sticking out of the column */
    ctx.fillStyle = '#2f2e38'; ctx.fillRect(x - 7, y - 10, 14, 4); ctx.fillStyle = '#ff3d6e'; ctx.beginPath(); ctx.arc(x, y - 10, 6, Math.PI, 0); ctx.fill();   /* base and red dome */
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x - 3, y - 14, 2, 3); }
  ctx.restore(); }
const OUT_POOL = 1150;   /* floor light pools along the aisle, every this many px */
function outGrade(cam, viewW, topPad){ if (!OUT.main) return; const o = ctx, m = OUT.main; ctx = m; OUT.main = null; m.restore();
  const k = outVis(), W = cv.width, Hh = cv.height, bot = cv.height/VIEW.scale - topPad, t = OUT.t;
  o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-atop'; o.fillStyle = `rgba(14,12,26,${(0.8*k).toFixed(3)})`; o.fillRect(0, 0, W, Hh); o.restore();   /* the racks and everything near: darkest */
  const r = OUTC.rx, rw = OUTC.r.width, rh = OUTC.r.height, dy = Math.max(2, Math.round((window.devicePixelRatio || 1)*1.1));   /* edge glow: the top edge of every near shape */
  r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha = 1; r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, rw, rh); r.drawImage(OUTC.c, 0, 0, rw, rh);
  r.globalCompositeOperation = 'destination-out'; r.drawImage(OUTC.c, 0, dy, rw, rh);
  const c0 = t % 1.5, fl = c0 < 0.09 ? 1 : (c0 > 0.2 && c0 < 0.29) ? 0.7 : 0;   /* the alarm's double blink turns the glow red */
  r.globalCompositeOperation = 'source-in'; r.fillStyle = fl ? 'rgb(255,70,80)' : 'rgb(120,200,255)'; r.fillRect(0, 0, rw, rh);
  m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.drawImage(OUTC.c, 0, 0);
  m.globalCompositeOperation = 'lighter'; m.globalAlpha = Math.min(1, (0.75 + 0.25*fl)*k); m.drawImage(OUTC.r, 0, 0, W, Hh); m.restore();
  /* (Nov 23: the hanging EXIT signs, their beams and floor pools were removed; the EXIT sign painted on the back wall glows instead) */
  ctx.save(); ctx.globalCompositeOperation = 'screen';   /* a low drifting mist along the foot of the racks */
  const my = 330; for (let i = 0; i < 2; i++) { const ox = ((t*(14 + i*9) + cam*0.15*(i + 1)) % 600); const g = ctx.createLinearGradient(0, my - 30, 0, my + 26);
    g.addColorStop(0, 'rgba(120,130,190,0)'); g.addColorStop(0.6, `rgba(120,130,190,${(0.16*k).toFixed(3)})`); g.addColorStop(1, 'rgba(120,130,190,0)'); ctx.fillStyle = g;
    for (let x = -ox - 600; x < viewW + 600; x += 600) { ctx.beginPath(); ctx.ellipse(x + 300 + i*170, my + i*8, 330, 26, 0, 0, 6.283); ctx.fill(); } }
  ctx.restore(); }
const OUT_FG = {sil: {}, list: ['t_jackets', 't_elec1', 't_shirts', 't_books1', 't_pants']};
function outSil(kk){ let c = OUT_FG.sil[kk]; if (c) return c; const im = img[kk]; if (!im || !im.naturalWidth) return null;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#08070d'; x.fillRect(0, 0, c.width, c.height); OUT_FG.sil[kk] = c; return c; }
function outFg(cam, viewW, topPad, k){ const bot = cv.height/VIEW.scale - topPad, par = 1.45, SP = 1700, base = cam*par;
  if (OUT_FG.b0 == null || k <= 0.02) OUT_FG.b0 = base;   /* none may be on screen when the lights go out: the first comes in from the right */   /* black rack silhouettes sliding past right in front of the camera */
  ctx.save(); ctx.globalAlpha = Math.min(1, k*1.1);
  for (let n = Math.floor((base - 1200)/SP); n*SP < base + viewW + 400; n++) { const kk = OUT_FG.list[((n % 5) + 5) % 5], c = outSil(kk); if (!c) continue;
    const sc = 1.9, w = c.width*sc, h = c.height*sc, x = n*SP + ((n*397) % 500 + 500) % 500 - base; if (x > viewW || x + w < 0 || n*SP + ((n*397) % 500 + 500) % 500 - OUT_FG.b0 < viewW + 60) continue;
    ctx.drawImage(c, x, bot + 40 - h, w, h); }
  ctx.restore(); }
function outFront(cam, viewW, topPad, dt){ if (OUT.main) { ctx = OUT.main; OUT.main = null; } outUpdate(dt); const k = outVis(); if (k <= 0) return; const o = OUT, bot = cv.height/VIEW.scale - topPad;
  outFg(cam, viewW, topPad, k);
  /* (Nov 23: roof leaks removed) */
  { const c = o.t % 1.5, f = c < 0.09 ? 1 : (c > 0.2 && c < 0.29) ? 0.7 : 0;   /* red alarm strobe: a double blink */
    if (f) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,30,40,${(0.13*f*k).toFixed(3)})`; ctx.fillRect(0, -topPad, viewW, bot + topPad); ctx.restore(); } }
  /* (Nov 23: the white spark bursts from dead fixtures removed) */
}

/* ===== Nov 22: wind wall, slowdown, speed-up zip, FRESH tag ===== */
function windHand(diag){ const C = CHS;
  if (diag) { const P = BQM.f12, s = bqK('f12'), hy = bqHeadFloat(); return {x: C.sx - P.hx*s + 25*s, y: hy - P.hy*s + 215*s}; }   /* his claw on the strike pose */
  const R = SCR; return {x: C.sx - R.ax*R.k + 150*R.k, y: GROUND_Y + 2 - R.fh*R.k + 205*R.k}; }   /* his back claw on the attack frames */
function windFire(diag){ if (window.__skfx) window.__skfx.play('bdrill'); const h = windHand(diag), tx = S.x + 34, ty = diag ? GROUND_Y - 50 : h.y;   /* running: straight back at chest height; floating: angled down at him */
  WG.push({t: 0, diag, rx: h.x - S.x, y0: h.y, H: diag ? 76 : 70, travel: Math.max(0.24, Math.min(0.5, Math.hypot(h.x - tx, h.y - ty)/1000)), res: null, hx: h.x, hy: h.y, ang: Math.atan2(ty - h.y, tx - h.x)});
  S.shake = Math.max(S.shake || 0, 0.05); }
function windHit(){ const C = CHS, W = windLv(), pre = C.mul*(1 + 0.55*Math.min(1, C.boost || 0)), lo = Math.max(W.floor, Math.min(C.mul, W.drop*pre));
  C.mul = lo; C.mulT = Math.max(lo, W.auto); C.mulV = (C.mulT - lo)/1.5; C.boost = 0; C.wInv = 1; C.hitAge = 0;   /* drop, then 1.5 s back up to the auto level; 1 s of grace */
  if (S.skate) S.skate.v *= lo/Math.max(0.05, pre);
  C.gap = Math.max(0.03, C.gap - 0.04); S.shake = Math.max(S.shake || 0, 0.22); }
function windTick(dt){ const C = CHS;   /* clocks and gusts in flight keep running whatever state the chase is in */
  C.wInv = Math.max(0, C.wInv - dt); C.wAge += dt; C.hitAge += dt; C.zipT += dt; if (C.atkT != null) { C.atkT += dt; if (C.atkT > 0.5) C.atkT = null; }
  windGusts(dt); }
function windUpdate(dt, K){ const C = CHS, W = windLv();
  if (C.mul < C.mulT) C.mul = Math.min(C.mulT, C.mul + dt*Math.max(0.05, C.mulV)); else C.mul = C.mulT;
  if (C.st === 'run' && C.mul < 0.999) C.gap -= (1 - C.mul)*0.06*dt;   /* while he's slowed, the Scammer pulls away */
  const m = C.mode || 'run', can = C.st === 'run' && K && !K.fly && (m === 'run' || (m === 'float' && C.mT > 1.6)) && !nearGap(1500) && !gaps.some(g => C.sx > g.x0 - 500 && C.sx < g.x1 + 200) && !C.pinW && !C.knock;
  if (!C.wq) { if (can) { C.wN -= dt; if (C.wN <= 0) C.wq = {t: 0, warn: W.warn, diag: m === 'float', fake: !C.pairNext && Math.random() < W.fake, pair: !!C.pairNext}; } }
  else { const q = C.wq; q.t += dt;
    if (!can) { C.wq = null; C.wN = 1.2; C.pairNext = false; }   /* interrupted (a crater, the catch): try again a moment later */
    else { if (!q.diag && !q.anim && q.t >= q.warn - 0.2) { q.anim = 1; C.atkT = 0; }
      if (q.t >= q.warn) { C.wq = null; C.wAge = 0; C.wLastDiag = q.diag;
        if (q.fake) { const h = windHand(q.diag); for (let i = 0; i < 8; i++) fx.push({k: 'dust', x: h.x, y: h.y, vx: (Math.random() - .5)*160, vy: (Math.random() - .5)*120, t: 0, r: 3 + Math.random()*4}); }   /* fake-out: the wind-up fizzles */
        else windFire(q.diag);
        const gap = W.every[0] + Math.random()*(W.every[1] - W.every[0]);
        if (!q.pair && !q.fake && Math.random() < W.pair) { C.pairNext = true; C.wN = Math.max(0.3, 1.15 - W.warn); }   /* two in a row, the second just after the grace second */
        else { C.pairNext = false; C.wN = gap - W.warn; } } } } }
function windGusts(dt){ const C = CHS;
  for (const g of WG) { g.t += dt; const x0 = S.x + g.rx, tx = S.x + 34, ty = g.diag ? GROUND_Y - 50 : g.y0, u = g.t/g.travel;   /* (running: dead level, straight back from his hand) */
    if (!g.res) { const e = Math.min(1, u); g.ang = Math.atan2(ty - g.y0, tx - x0); g.hx = x0 + (tx - x0)*e; g.hy = g.y0 + (ty - g.y0)*e;
      if (u >= 1) { const v = Math.hypot(tx - x0, ty - g.y0)/g.travel; g.vx = Math.cos(g.ang)*v; g.vy = Math.sin(g.ang)*v; g.rxh = g.hx - S.x;
        g.res = (S.y < -115 || C.wInv > 0 || S.swing || C.st !== 'run' || !S.skate) ? 'miss' : 'hit'; if (g.res === 'hit') windHit(); } }   /* in the air above it: it passes underneath */
    else {   /* hit or not, the drill keeps going: straight through him and out the other side */ g.rxh += g.vx*dt*0.9; g.hx = S.x + g.rxh; if (g.diag) { if (g.hy < GROUND_Y - 30) g.hy += g.vy*dt*0.9; else if (!g.spl) { g.spl = 1; for (let i = 0; i < 10; i++) fx.push({k: 'dust', x: g.hx, y: GROUND_Y - 4, vx: (Math.random() - .7)*320, vy: -Math.random()*140, t: 0, r: 3 + Math.random()*4}); } } }
    if (g.t > g.travel + 0.7) g.dead = 1; }
  WG = WG.filter(g => !g.dead); }
function chShove(){ const C = CHS; if (!C.on) return 0; const h = C.hitAge; return h < 0.08 ? ss(h/0.08) : h < 1.6 ? 1 - ss((h - 0.4)/1.2) : 0; }
/* the wind wall: the force is the distortion itself. The picture behind its front (taken from the frame as drawn so far, Scammer and all) is squeezed, pushed and rippled */
function drawWind(cam){ if (!WG.length) return; for (const g of WG) drawGustW(g, cam); }
/* Nov 22: the attack is the AIR DRILL. Three ribbons of air corkscrew out of his claw around a glowing core, all in cyan, widening as they go;
   it drills straight through Naje and out the other side, then the tail leaves his claw and the whole thing streams away and fades */
function drawGustW(g, cam){ const ax = S.x + g.rx - cam, ay = g.y0, hx = g.hx - cam, hy = g.hy, dx = hx - ax, dy = hy - ay, len = Math.hypot(dx, dy); if (len < 2) return;
  const post = Math.max(0, g.t - g.travel), fade = Math.max(0, 1 - post/0.55), tail = Math.min(0.97, Math.max(0, (g.t - g.travel*0.55)/0.6)), g0 = ss(Math.min(1, g.t/g.travel));
  if (fade <= 0.01) return; const ux = dx/len, uy = dy/len, px = -uy, py = ux, Rm = (g.diag ? 46 : 44)*(0.55 + 0.45*g0), ph = (TT || 0)*14;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const tx0 = ax + dx*tail, ty0 = ay + dy*tail, core = ctx.createLinearGradient(tx0, ty0, hx, hy); core.addColorStop(0, 'rgba(60,200,255,0)'); core.addColorStop(1, `rgba(90,225,255,${0.26*fade})`);   /* the glowing core of spinning air */
  ctx.strokeStyle = core; ctx.lineWidth = 8 + 26*g0; ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.lineWidth = 3 + 6*g0; ctx.strokeStyle = core; ctx.stroke();
  const n = 70;
  for (let j = 0; j < 3; j++) { let prev = null;
    for (let i = 0; i <= n; i++) { const s = i/n; if (s < tail) { prev = null; continue; } const R = 3 + Rm*Math.pow(s, 1.25), th = s*len*0.075 - ph + j*2.094, d = Math.cos(th), off = R*Math.sin(th);
      const x = ax + dx*s + px*off, y = ay + dy*s + py*off, a = (d > 0 ? 0.28 + 0.62*d : 0.12)*fade*Math.min(1, (s - tail)*7);
      if (prev) { ctx.strokeStyle = d > 0 ? `rgba(215,250,255,${a.toFixed(3)})` : `rgba(70,200,255,${a.toFixed(3)})`; ctx.lineWidth = d > 0 ? 1 + 2.2*d : 0.8; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(x, y); ctx.stroke(); }
      prev = [x, y]; } }
  { const r = Rm*1.05, gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, r); gr.addColorStop(0, `rgba(170,240,255,${0.3*fade})`); gr.addColorStop(1, 'rgba(60,190,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.fill(); }   /* the drill's tip */
  ctx.restore();
  if (g.res === 'hit') { const v = Math.min(1, post/0.6), cx = S.x + 6 - cam, cy = GROUND_Y + S.y - 85, r = 50 + 100*v;   /* impact bloom */
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(cx, cy, 6, cx, cy, r); gr.addColorStop(0, `rgba(110,230,255,${0.16*(1 - v)})`); gr.addColorStop(1, 'rgba(20,120,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.restore(); } }
/* the wind-up while he runs: air gathering at his claw for the whole warning */
function drawWindCharge(cam){ const C = CHS, q = C.wq; if (!q || q.diag) return; const p = Math.min(1, q.t/q.warn), h = windHand(false), x = h.x - cam, y = h.y;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 8 + 22*p, gr = ctx.createRadialGradient(x, y, 0, x, y, r*1.6); gr.addColorStop(0, `rgba(220,250,255,${0.5*p})`); gr.addColorStop(0.4, `rgba(110,225,255,${0.3*p})`); gr.addColorStop(1, 'rgba(60,190,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r*1.6, 0, 7); ctx.fill();
  ctx.strokeStyle = `rgba(210,245,255,${0.55*p})`; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i*1.047 + q.t*5, k = 1 - ((q.t*2.4 + i*0.17) % 1), r0 = r*0.5 + 34*k; ctx.beginPath(); ctx.arc(x, y, r0, a, a + 0.7); ctx.stroke(); }   /* swirls drawing in toward his hand */
  ctx.restore(); }
/* hit by the wind: a quick cyan blur-glow over him (in 0.05 s, out over 0.45 s) */
let WGC = null;
function chWindGlow(sx, SKS, over){ const h = CHS.hitAge, gl = h < 0.05 ? h/0.05 : Math.max(0, 1 - (h - 0.05)/0.45); if (gl <= 0.01 || !SKS || S.swing || (S.skate && S.skate.trick) || (S.flailT || 0) > S.t || CHS.knock || CHS.away || CHS.runBack != null) return;
  if (!WGC) WGC = document.createElement('canvas'); if (WGC.width !== cv.width || WGC.height !== cv.height) { WGC.width = cv.width; WGC.height = cv.height; }
  const g = WGC.getContext('2d'), keep = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, WGC.width, WGC.height); g.setTransform(keep.getTransform());
  ctx = g; const inv = S.inv; S.inv = 0; drawSkPose(sx, SKS); S.inv = inv; ctx = keep;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2fd9ff'; g.fillRect(0, 0, WGC.width, WGC.height); g.globalCompositeOperation = 'source-over';
  const m = ctx.getTransform(), k = Math.hypot(m.a, m.b), r = (3 + 5*gl)*k; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (over) { ctx.globalAlpha = 0.1*gl; ctx.drawImage(WGC, 0, 0); ctx.restore(); return; }   /* over him: only a faint cyan sheen, so he stays solid */
  for (let i = 0; i < 10; i++) { const a = i*0.628; ctx.globalAlpha = 0.09*gl; ctx.drawImage(WGC, Math.cos(a)*r, Math.sin(a)*r); }   /* behind him: the blur-glow halo around his edges */
  ctx.shadowColor = 'rgba(80,225,255,1)'; ctx.shadowBlur = 20*gl*k; ctx.globalAlpha = 0.35*gl; ctx.drawImage(WGC, 0, 0); ctx.restore(); }
/* speed-up: one green bolt zips from his feet up both sides of his outline and meets at his head with a pop; faint green streaks trail off his back while boosted */
function chZip(sx, SKS){ const C = CHS, b = Math.min(1, C.boost || 0); if (SKS !== 'c1' || S.swing || (S.skate && S.skate.trick) || (S.flailT || 0) > S.t || C.knock || C.away || C.runBack != null) return;   /* Nov 26: only ever traced around the pose he's actually drawn in */ const P = SKP.c1, k = SK_K, by = GROUND_Y + S.y + RISE_Y + 7, ox = sx - P.ax*k, oy = by - P.h*k;
  const pt = i => { const q = C1_PTS[((i % C1_N) + C1_N) % C1_N]; return [ox + q[0]*k, oy + q[1]*k]; }, nr = i => C1_NRM[((i % C1_N) + C1_N) % C1_N];
  const zap = (a, z, amp, seed) => { const out = []; let r = seed; const rnd = () => (r = (r*9301 + 49297) % 233280)/233280; const st = z >= a ? 1 : -1;
    for (let i = a; st > 0 ? i <= z : i >= z; i += st) { const [x, y] = pt(i), n = nr(i), j = (i === a || i === z) ? 0 : (rnd() - 0.35)*amp; out.push([x + n[0]*j, y + n[1]*j]); } return out; };
  const line = (pts, w, col, blur, al) => { if (pts.length < 2 || al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; if (blur) { ctx.shadowColor = '#2bff6e'; ctx.shadowBlur = blur; } ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore(); };
  const bolt = (pts, a) => { line(pts, 5, 'rgba(40,255,110,1)', 14, 0.55*a); line(pts, 2.2, '#7dff9f', 6, 0.9*a); line(pts, 1, '#f2fff5', 0, a); };
  if (b > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter';   /* streaks off his back */
    for (let i = 0; i < C1_N; i += 7) { if (nr(i)[0] > -0.4) continue; const [x, y] = pt(i), len = 30 + 60*b*(0.6 + 0.4*Math.sin(i*1.7 + TT*20)), gr = ctx.createLinearGradient(x, y, x - len, y);
      gr.addColorStop(0, `rgba(90,255,140,${0.5*b})`); gr.addColorStop(1, 'rgba(90,255,140,0)'); ctx.strokeStyle = gr; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y); ctx.stroke(); } ctx.restore(); }
  const u = C.zipT, ZT = 0.28; if (u > ZT + 0.6) return;
  const h = ss(Math.min(1, u/ZT)), fA = Math.round(h*C1_TOP), fB = Math.round(h*(C1_N - C1_TOP)), lit = Math.max(0, 1 - Math.max(0, u - ZT)/0.5), sd = Math.floor(TT*20);
  if (lit > 0) line(zap(-fB, fA, 0, 1), 2, '#7dff9f', 10, 0.75*lit);   /* the traced outline glows, then fades */
  if (u <= ZT*1.5) { const fade = u > ZT ? 1 - (u - ZT)/(ZT*0.5) : 1;
    bolt(zap(Math.max(0, fA - 26), fA, 4, 7 + sd), fade); bolt(zap(-Math.max(0, fB - 26), -fB, 4, 13 + sd), fade);
    if (u <= ZT) for (const i of [fA, -fB]) { const [hx, hy] = pt(i); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14); gr.addColorStop(0, 'rgba(240,255,245,1)'); gr.addColorStop(0.3, 'rgba(80,255,140,.8)'); gr.addColorStop(1, 'rgba(40,255,110,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(hx, hy, 14, 0, 7); ctx.fill(); ctx.restore(); } }
  if (u > ZT && u < ZT + 0.35) { const e = (u - ZT)/0.35, [hx, hy] = pt(C1_TOP); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(120,255,160,${1 - e})`; ctx.lineWidth = 2; ctx.shadowColor = '#2bff6e'; ctx.shadowBlur = 12;   /* the pop where they meet */
    for (let i = 0; i < 8; i++) { const a = i*0.785 + 0.3, r1 = 6 + 30*e, r2 = r1 + 10*(1 - e); ctx.beginPath(); ctx.moveTo(hx + Math.cos(a)*r1, hy + Math.sin(a)*r1); ctx.lineTo(hx + Math.cos(a)*r2, hy + Math.sin(a)*r2); ctx.stroke(); } ctx.restore(); } }
/* FRESH!: a small tag in the game font when he lands a trick he hasn't done lately */
const FRESH_W = ['SWITCH UP!', 'B-SIDE!', 'DEEP CUT!', 'FIRE!', 'HEAT!', 'FRESH PICK!', 'BUTTER!', 'WHAM!', 'BAM!', 'BOOM!', 'SENT IT!', 'MINT!', 'CLEAN!', 'SMOOTH!', 'COLD!', 'TOUGH!', 'WAVY!', 'CRISP!', 'HARD!', 'DOPE!', 'NASTY!', 'MEAN!', 'CRAZY!', 'VICIOUS!', 'BANGER!', 'SHEESH!', 'FLY!', 'SO FLY!', 'SWAG!', 'NAILED IT!', 'SICK!', 'RAD!', 'HEAVY!'];   /* Nov 27: the user's word list. Every chase opens with the first six in this order, then the rest come up shuffled */
let FRESH_I = 0, FRESH_Q = [];
function freshWord(){ if (FRESH_I < 6) return FRESH_W[FRESH_I++]; if (!FRESH_Q.length) { FRESH_Q = FRESH_W.slice(6); for (let i = FRESH_Q.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i + 1)); [FRESH_Q[i], FRESH_Q[j]] = [FRESH_Q[j], FRESH_Q[i]]; } } return FRESH_Q.pop(); }
function drawFresh(cam){ const now = performance.now(); for (const f of FRESH) f.t = (now - f.t0)/1000; FRESH = FRESH.filter(f => f.t < 0.8);
  for (const f of FRESH) { const u = f.t/0.8, pop = f.t < 0.12 ? 0.6 + 0.6*ss(f.t/0.12) : 1.2 - 0.2*ss((f.t - 0.12)/0.2), a = 1 - ss((u - 0.6)/0.4);
    ctx.save(); ctx.translate(S.x - cam, GROUND_Y + S.y - 228 - 26*u); ctx.scale(pop, pop);   /* rides along above his head */ ctx.globalAlpha = a; ctx.font = "700 6px 'Syncopate', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';   /* Nov 27: 60% of its old size (was 10px) */
    const fw = f.w || 'FRESH!'; ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(6,30,14,.85)'; ctx.strokeText(fw, 0, 0); ctx.shadowColor = '#2bff6e'; ctx.shadowBlur = 6; ctx.fillStyle = '#c9ffd9'; ctx.fillText(fw, 0, 0); ctx.restore(); } }
window.__wind = d => { CHS.wN = 0; if (d != null) CHS.mode = CHS.mode; }; window.__windNow = d => windFire(!!d); window.__chSt = () => [CHS.st, CHS.mode, Math.round((CHS.gap||0)*100)]; window.__chMul = () => CHS.mul;
function chaseUpdate(dt){ const C = CHS; if (!C.on) return; if (LAMPS.length && !S.lamp) LAMPS = []; if (BNC.some(b => b.k === 'truck' || b.k === 'awn' || b.k === 'yoga' || b.k === 'ball')) BNC = BNC.filter(b => b.k !== 'truck' && b.k !== 'awn' && b.k !== 'yoga' && b.k !== 'ball');   /* Nov 25: no yoga balls in a chase either */   /* Nov 24: no swing poles, vans or awnings in a boss chase, ever */ const R = chR(C.round), d = C.d; C.t += dt; windTick(dt);
  swingUpdate(dt);   { const raw = bqHeadRaw(), up = C.mode === 'float' && !S.gnd && S.bApex && S.y < -300 && C.dist < 270 && GROUND_Y + S.y - 185 <= raw + 120,   /* Nov 25: only a HIGH bounce (up near the distance bar) that's close enough to set off the prompt */ tg = up ? Math.max(0, GROUND_Y + S.y - 185 - raw) : 0; C.hOff = (C.hOff || 0) + (tg - (C.hOff || 0))*Math.min(1, dt*6); }   /* Nov 25: just enough to sit level with him */
  if (C.st === 'seq') { bsqUpdate(dt); return; }   /* the boss sequence (transformation, shoe steal, take-off) runs the show until he flies off */
  if (C.mode) { if (C.st !== 'wait' && !C.pinW) C.mT += dt;   /* float for 10 s, fall, lie there, get up, then run */
    if (C.mode === 'fall') { C.fT += dt; if (C.fT >= BQ_FALL[2]) { C.mode = 'down'; C.dT = 0; { let px = C.sx; if (VIEW.cam != null && VIEW.scale) { const vw = cv.width/VIEW.scale; px = Math.max(VIEW.cam + vw*0.5, Math.min(VIEW.cam + vw*0.7, px)); } C.pinX = px; C.sx = px; C.dist = C.sx - S.x; }   /* Nov 26: lock his landing spot BEFORE the impact shoves Naje back, so the shove can't drag him left */ bqKnock(); if (window.__skfx) window.__skfx.play('bland');   /* F13 + F6 */ } }
    else if (C.mode === 'down') { const left = SCM_WAKE.up - C.dT, reach = C.pinX != null ? Math.max(0.05, (C.pinX - 110 - S.x)/Math.max(60, S.vx)) : 99; C.dT += dt*Math.max(1, left/reach); if (C.dT >= SCM_WAKE.up) { C.mode = 'run'; SCR.t0 = TT; C.knock = null; C.free = C.pinX ?? C.sx; C.freeT = 0; if (window.__skfx) window.__skfx.play('cflee'); if (window.__drumBack) window.__drumBack(0.9, 3.6);   /* the drums swell back in across V12's fade */   /* Nov 25: first 3 s of V12 (plucky tension) as he gets up and runs off */ } } }   /* Nov 25: he gets up and runs off from where he lay */
  if (C.knock) { const k = C.knock; k.t += dt; if (S.x > k.edge) S.x = Math.max(k.edge, S.x + k.v*dt); k.v *= Math.pow(0.25, dt); if (k.v > -420) k.v = -420; S.maxX = Math.min(S.maxX, S.x); if (C.st === 'wait' && k.t > 0.9 && S.x <= k.edge + 1) { C.knock = null; C.runBack = C.backX; } }
  if (C.offHold) { const vs = VIEW.scale || 1, cam = VIEW.cam ?? C.knockCam ?? S.camX ?? S.x, vw = cv.width/vs;   /* Nov 25: after the first hit Naje can't come back on screen until the Scammer is all the way gone off the right side (Nov 26: measured on what's actually on screen, zoom included) */
    if (C.mode === 'down' || C.mode === 'fall' || C.sx < cam + vw + 260) { const lim = cam - 170; if (S.x > lim && !C.knock) { S.x = lim; S.vx = Math.min(S.vx, 0); if (S.skate) S.skate.v = Math.min(S.skate.v, 0); } S.maxX = Math.min(S.maxX ?? S.x, S.x); }
    else { C.offHold = 0; if (C.away) { C.away = 0; C.knock = null; C.runBack = cam + vw*0.24; C.rbFree = 1; } } }   /* Nov 26: once he's gone, Naje runs back in from the left by himself; then the player has him again */
  if (C.runBack != null) { keys.run = true; if (S.x >= C.runBack || (C.st !== 'wait' && !C.rbFree)) { C.runBack = null; C.rbFree = 0; keys.run = false; } }   /* blown fully off-screen by the launch, he runs back to where he stood; only then does the player get him back */   /* the blast throws Naje back off the left edge of the screen (after the launch blast he's free again a moment later) */   /* if Naje is rolling up on him while he's down, he scrambles up faster, always just before Naje reaches him */
  d.t += dt; d.bob += dt; C.relT = Math.max(0, (C.relT || 0) - dt); scmMotes(C, dt);
  C.tear = Math.max(0, (C.tear || 0) - dt); C.tearCd = (C.tearCd ?? 2) - dt; if (C.tearCd <= 0) { C.tear = 0.085; C.tearCd = 1.8 + Math.random()*2.6; }   /* every few seconds his image slips for a blink */
  { const p = scmPose0(C), g = p === 'base' || p === 'hover2' ? 'h' : p === 'flee' ? 'f' : 'o';   /* start the float <-> flee in-betweens when he switches between the two */
    if (C.grp === 'f' && p === 'hit') C.fhT = 0.11; C.fhT = Math.max(0, (C.fhT || 0) - dt);
    if (C.grp === 'h' && g === 'f') C.trn = {dir: 1, t: 0}; else if (C.grp === 'f' && g === 'h') C.trn = {dir: -1, t: 0}; else if (g === 'o') C.trn = null;
    C.grp = g; if (C.trn && (C.trn.t += dt) >= 0.33) C.trn = null; } d.flash = Math.max(0, d.flash - dt); C.hitT = Math.max(0, C.hitT - dt); C.lifeHit = Math.max(0, (C.lifeHit || 0) - dt);
  if (window.__NEW) CHD.far = CHD.far ? CHD.far + (chFarT() - CHD.far)*Math.min(1, dt*1.5) : chFarT();
  { let tg = C.gap; if (window.__NEW && C.st === 'run' && C.mode !== 'float' && tg > CHD.top - CHD.hold) { const K0 = S.skate; if (!K0 || K0.fly || (S.plat && S.plat.rail) || nearGap(1900)) tg = CHD.top - CHD.hold; }   /* Dec 2: can't be grabbed right now: shown just out of reach (progress kept) */
    C.shown += (tg - C.shown)*Math.min(1, dt*6); }
  /* the world only changes once: a 2.5 second flip from the street to the Gray Office at the start of round 2 (nothing is thrown while it happens); it flips back when he's beaten */
  C.corrupt = 0; C.xf = false;   /* Nov 20: no more glitching into the Gray Office; the chase stays out in the storm (drawChaseGlitch is kept, unused) */
  const want = C.st === 'catch' ? 125 - (125 - SW.D + (S.swing && S.swing.air ? 55 : 0))*(C.dive || 0) :   /* floating pose has his head further back */ C.st === 'flee' ? 160 + 900*ss(Math.min(1, Math.max(0, C.t - (C.stag ? scmStagEnd() : 0))/0.9)) :   /* he staggers on the spot first, then bolts */ C.st === 'won' ? 120 : C.st === 'lost' ? 1400 : C.st === 'wait' ? 300 : window.__NEW && C.mode !== 'float' ? chD(C.shown) : 140 + (1 - C.shown)*420;
  if (C.st === 'lost') { C.lostV = Math.max(C.lostV || 0, 320) + 1100*dt; C.dist += C.lostV*dt; } else C.dist += (want - C.dist)*Math.min(1, dt*5);   /* Nov 27: got away: he speeds up and leaves the screen */ C.sx = S.x + C.dist; if (C.st === 'won' && C.ko) { C.sx = C.ko.x; C.dist = C.sx - S.x; }
  if (C.pinW && S.skate) { const gapN = (C.pinW - S.x)/viewWNow, near = Math.max(0, Math.min(1, (1.15 - S.lead - gapN)/0.12)); C.pinW += Math.max(0, S.vx)*lerp(0.55, 0.94, near)*dt; }   /* far ahead he's reeled in quickly; once he's about to come into view he's nearly as fast as Naje, so he slides into frame slowly, feet first */   /* he keeps flying on ahead at a bit over half Naje's skating speed, so Naje reels him in instead of finding him parked */
  if (C.pinW && (C.st === 'wait' || S.x + viewWNow*(0.72 - S.lead) < C.pinW)) { C.sx = C.pinW; C.dist = C.sx - S.x; } else C.pinW = 0;   /* he stays parked up ahead until Naje has skated far enough to catch sight of him */   /* waiting for Naje to grab the board: he hovers in place up ahead */
  if (C.st !== 'wait' && C.st !== 'lost' && !C.pinW && (C.mode === 'float' || C.mode === 'fall')) { const cap = S.x + viewWNow*(0.72 - S.lead); if (C.sx > cap) { C.sx = cap; C.dist = C.sx - S.x; } }   /* while he floats he stays in the frame, near the right edge */
  if (C.mode === 'fall' && VIEW.cam != null && VIEW.scale) { const vw = cv.width/VIEW.scale, lo = VIEW.cam + vw*0.5, hi = VIEW.cam + vw*0.7; C.sx = Math.max(lo, Math.min(hi, C.sx)); C.dist = C.sx - S.x; }   /* Nov 26: he always comes down in the middle or middle-right of what's on screen, never half out the left side */
  if (C.stag && C.st === 'flee' && C.t < scmStagEnd()) { if (C.sgX == null) C.sgX = C.sx; else { const r0 = SCM_STAG.slice(0, 2).reduce((a, b) => a + b, 0), r1 = SCM_STAG.slice(0, 8).reduce((a, b) => a + b, 0); C.sgX += (Math.max(0, S.vx || 0) + (C.t > r0 && C.t < r1 ? 60 : 0))*dt; }   /* the trip and roll carry him forward a little */ C.sx = C.sgX; C.dist = C.sx - S.x; } else C.sgX = null;   /* he staggers along at Naje's pace, so the knock-back still opens the gap */
  if (C.free != null && C.mode === 'run' && C.st === 'run') { C.freeT = (C.freeT || 0) + dt; C.free += ((C.freeT < 1.1 ? 1.35 : Math.min(0.94, 0.84 + 0.02*(chNum() - 1)))*Math.max(RUN_SPEED*BOOST_SPEED, S.skate ? S.skate.v : 0))*dt; C.gap = 0.3;   /* Nov 26: he runs off faster, and the distance bar now tells the truth: it drops to show he got away, and once Naje has reeled him back in to the matching distance the normal chase picks up from there (before, the bar stayed nearly full, so Naje had to ride right on top of him while it caught up) */   /* Nov 25: bursts off faster than Naje for a moment, then holds a pace just under his, so the catch-up takes a while */   /* Nov 25: off at a steady sprint, a bit under Naje's pace, so Naje reels him in himself */
    if (C.free - S.x <= (window.__NEW ? chD(0.3) : 140 + 0.7*420)) { C.dist = C.free - S.x; C.free = null; C.gap = 0.3; } else { C.sx = C.free; C.dist = C.sx - S.x; } } else C.free = null;
  if (window.__NEW && C.st === 'run' && C.mode !== 'float' && (C.free != null || C.mode === 'fall' || C.mode === 'down')) C.gap = Math.max(0.05, Math.min(CHD.top - CHD.hold, chG(C.dist)));   /* Dec 2: while he runs off after a hit, falls or lies there, the bar reads the real distance (it used to sit still while he got closer) */   /* once Naje is back at the normal distance, the chase carries on as usual */
  if (C.mode === 'down') { if (C.pinX == null) C.pinX = C.sx; C.sx = C.pinX; C.dist = C.sx - S.x; } else C.pinX = null;   /* while he's lying there and getting up, he stays on his spot on the street */
  C.face = C.tele || C.st === 'catch' ? -1 : 1;
  for (const b of C.bar) {   /* everything he's thrown */
    b.t += dt; b.x += ((S.skate ? S.skate.v : Math.max(0, S.vx)) - b.close)*dt;   /* it closes on him at a set pace, so there is always the same time to react */
    if (b.kind === 'high') b.y = b.y0 + Math.sin(b.t*5 + b.ph)*10;
    else { b.vy += 1800*dt; b.y += b.vy*dt; if (b.y > -b.r) { b.y = -b.r; if (b.kind === 'bounce') { b.vy = -720; b.sq = 1; } else { if (b.vy > 200) for (let i = 0; i < 4; i++) fx.push({k: 'dust', x: b.x, y: GROUND_Y - 4, vx: (Math.random() - .5)*160, vy: -Math.random()*70, t: 0, r: 2 + Math.random()*3}); b.vy = 0; } } b.rot -= b.close*1.6/b.r*dt; b.sq = Math.max(0, (b.sq || 0) - dt*5); }
    if (gaps.some(g => b.x > g.x0 - 40 && b.x < g.x1 + 40)) b.dead = 1;   /* never over a crater */
    if (!b.dead && C.st === 'run' && Math.abs(b.x - S.x) < b.r + 14 && S.y - 165 < b.y + b.r - 6 && S.y - 4 > b.y - b.r + 6) chHit(b);
    if (!b.dead && !b.done && b.x < S.x - 70) { b.done = 1; if (chEarned(1.2)) chGain(0.02); }   /* Nov 27: only a real dodge counts */
    if (b.x < S.x - 900) b.dead = 1; }
  C.bar = C.bar.filter(b => !b.dead);
  zapUpdate(dt);
  if (S.over) return;
  const K = S.skate;
  if (items.length) items = []; brushQ.length = 0;   /* Nov 22: nothing floating to pick up in a chase (focus doesn't matter here) */
  { const gk = gaps.find(q => q.skate), kr = gk && gk.skate;   /* a rail to grind every so often: laid ahead of him as he goes (the level's own rails are far away with its one crater) */
    if (kr) { if (!kr.chase) { kr.chase = 1; kr.rails = []; }
      if (!kr.rails.some(r => r[1] > S.x + 500)) { const len = 900 + Math.random()*900, x0 = S.x + 1300 + Math.random()*1300; kr.rails = kr.rails.filter(r => r[1] > S.x - 900); kr.rails.push([x0, x0 + len]); C.railN = -1; }
      if (K && (C.railN !== kr.rails.length || !RAILS.length)) { C.railN = kr.rails.length; RAILS = kr.rails.map(([a0, a1]) => ({x: (a0 + a1)/2, hw: (a1 - a0)/2, y: GROUND_Y + SKATE.railTop, dx: 0, rail: true})); } } }
  if (C.st === 'run' || C.st === 'flee') {   /* Nov 25: trash cans and mattresses keep coming, the way to get up to him while he floats */
    if (!BNC.some(b => b.chase && b.x > S.x + 700)) { const gk = gaps.find(q => q.skate), rails = (gk && gk.skate && gk.skate.rails) || []; if (!(C.bnX < S.x + 4000)) C.bnX = 0; let x = Math.max(S.x + 1500, (C.bnX || 0) + 900) + Math.random()*700;   /* (never left waiting on a spot from an old chase far down the road) */
      for (let i = 0; i < 6 && (gaps.some(g => x > g.x0 - 450 && x < g.x1 + 300) || rails.some(r => x > r[0] - 260 && x < r[1] + 260)); i++) x += 500;
      C.bnX = x; BNC = BNC.filter(b => !b.chase || b.x > S.x - 900); BNC.push({k: Math.random() < 0.4 ? 'can' : 'mat', x, sq: 0, chase: 1}); }
    if (S.bncT != null && S.bncT !== C.bnT) { C.bnT = S.bncT; if (chEarned(1.0)) chGain(0.03); } }   /* Nov 27: only when he jumped onto it */
  C.boost = Math.max(0, (C.boost || 0) - dt*0.5);
  if (K && S.gnd && C.boost > 0.25 && Math.random() < dt*46*C.boost) fx.push({k: 'spark', x: S.x - 26 + Math.random()*20, y: GROUND_Y - 3, vx: -260 - Math.random()*320, vy: -40 - Math.random()*150, t: 0});   /* sparks off the wheels */
  if (C.st === 'wait') { if (K) { C.st = 'intro'; C.t = 0; } else if (!C.noAuto && S.started && S.gnd && !S.drop && C.t > 0.6) chGiveBoard(1); return; }   /* the chase starts as soon as he is on a board */
  if (C.st === 'intro') { if (C.t > 0.25 && !C.said) { C.said = 1; chTxt("HE'S GOT THE SHOES!", '#ff4d6d'); } if (C.t > 1.7 || (CH_FINAL && C.t > 0.3)) { C.st = 'run'; C.t = 0; chTxt('ROUND 1', '#fff', 44); if (CH_FINAL) { CH_FINAL = false; C.hp = 1; C.round = 2; C.gap = C.shown = 0.8; C.mode = 'run'; C.mT = 0; SCR.t0 = TT; } } return; }   /* Final hit: one life left, close behind him, catch up for the last arrows */
  if (C.st === 'flee') { C.gap += (0.3 - C.gap)*Math.min(1, dt*4); if (C.t > 1.0) { C.round++; C.st = 'run'; C.t = 0; C.gap = 0.3; C.next = 1.6; chTxt('ROUND ' + (C.round + 1), '#fff', 44); } return; }
  if (C.st === 'won' && C.ko) { koUpdate(C, dt); if (C.ko.endT >= 0 && C.ko.endT > 1.3 && C.run) { C.st = 'done'; C.run = false; S.over = true; bossRunEnd(true); return; }   /* in a run: win money, on to the next level */
    if (C.ko.endT >= 0 && C.ko.endT > 1.3 && SCR2.use()) { S.over = true; S.overKind = 'chase'; C.st = 'done'; const f0 = GAME.money - ECO.bossWin(0); secured(() => SCR2.won(f0)); return; }   /* (a chase picked from the menu gets the same screen) */
    if (C.ko.endT >= 0 && C.ko.endT > 1.3) { S.over = true; S.overKind = 'chase'; C.st = 'done'; document.getElementById('over').classList.add('win'); setOverText('Shoes recovered', 'You ran the Scammer down.'); document.getElementById('retry').textContent = 'Chase again'; document.getElementById('over').style.display = 'flex'; } return; }
  if (C.st !== 'run') return;
  if (!C.knock && C.mode !== 'down' && !(K && C.gap >= 0.985)) C.gap -= (K ? R.drain : 0.032)*dt;   /* Nov 27: keeps pulling away while you're in the air too */   /* he pulls away over time, much faster while you're on foot */
  if (C.gap <= 0) { chaseLose('escaped'); return; }
  if (!K && !C.knock && S.gnd && !nearGap(900)) { C.noBoard += dt; if (C.noBoard > 2.2) { C.noBoard = 0; chGiveBoard(); } } else if (K) C.noBoard = 0;   /* off the board: a new one drops in after a moment */
  if (C.xf) { C.tele = null; C.next = Math.max(C.next, 1.1); }
  else if (!CH_NO_THROW && !nearGap(1500) && !(K && K.fly) && !gaps.some(g => C.sx > g.x0 - 500 && C.sx < g.x1 + 200)) { C.next -= dt;   /* he winds up (red warning line), then throws */
    if (C.next <= 0.8 && !C.tele) C.tele = {kind: R.kinds[Math.floor(Math.random()*R.kinds.length)]};
    if (C.next <= 0) { const k = C.tele.kind; C.tele = null; C.relT = 0.42; C.next = R.every[0] + Math.random()*(R.every[1] - R.every[0]);
      const close = Math.min(R.speed, (C.dist - 30)/0.6);   /* quick enough to hop cleanly, but never less than about 0.6 seconds away, on top of the warning line */
      C.bar.push(k === 'high' ? {kind: k, x: C.sx - 80, y: -262, y0: -262, close, vy: 0, r: 27, rot: 0, t: 0, ph: Math.random()*6}
        : {kind: k, x: C.sx - 80, y: -150, close, vy: k === 'bounce' ? -380 : -260, r: k === 'bounce' ? 23 : 26, rot: 0, t: 0}); } }
  else C.tele = null;
  windUpdate(dt, K);
  const P0 = BQM.w1, feetY = bqHeadFloat() + (P0.bot - P0.hy)*bqK('w1');   /* the bottom of his shoes while he floats */
  if (S.gnd) C.noReach = 0;
  let reach = C.mode === 'float' ? !C.noReach && K && !nearGap(1900) && ((C.gap >= 0.985 && !K.fly && S.gnd && !(S.plat && S.plat.rail)) || (!S.gnd && S.y < -300 && C.dist < 270 && GROUND_Y + S.y - 160 <= feetY + 40))   /* Nov 25: riding up under him like before, or bounced up beside him */   /* Nov 25: close enough and high enough (off a trash can or a mattress) to touch him */
    : C.mode !== 'fall' && C.mode !== 'down' && C.free == null && !C.knock && C.gap >= 0.985 && (!window.__NEW || C.dist <= CHD.near + 15) && K && !K.fly && S.gnd && !(S.plat && S.plat.rail) && !nearGap(1900);   /* Nov 25: never while he's falling, lying there, or still running off ahead after the first hit */
  if (reach && window.__NEW && window.__CF && window.__CF.chNeed && window.__CF.chNeed()) { C.holdCatch = performance.now(); reach = false; }   /* Dec 2: the 'Almost there!' lesson comes up before the first arrow prompt, every time */
  if (reach) {   /* caught up: slow motion and a swipe pattern to land the hit */
    C.st = 'catch'; C.t = 0; C.tele = null; for (const b of C.bar) b.dead = 1; ZAP = []; WG = []; C.wq = null; SLOMO.target = 0.3;   /* no lightning pending while you go for him */
    const lvC = Math.min(6, chNum() - 1), n = 3 + C.round + (lvC >= 2 ? 1 : 0) + (lvC >= 4 ? 1 : 0), aT = Math.round((1500 + n*520)*Math.max(0.7, 1 - 0.06*lvC)), D = ['r', 'l', 'u', 'd'], seq = []; while (seq.length < n) { const q = D[Math.floor(Math.random()*4)]; if (q !== seq[seq.length - 1]) seq.push(q); }
    ARW.ask(seq, 'CATCH HIM', aT, chCatchDone); if (window.__skfx) { window.__skfx.leadStart('clead' + Math.min(2, Math.max(0, 3 - C.hp)), aT/1000); window.__duck && window.__duck(0, 3); if (C.hp <= 1 && window.__drumFade) window.__drumFade(aT/1000); } }   /* Nov 25: round 3's drums fade across the whole arrow window instead of 3 s */   /* S8, then S10, then T4 + T17: the next one unlocks only after a hit lands */
}
function chaseHud(){ const C = CHS; if (!C.on) return;
  const lf = document.getElementById('lifeF'), v = Math.max(0, S.life ?? 100); if (lf) { lf.style.width = v + '%'; const l = document.getElementById('life'); l.classList.toggle('low', v < 30); l.classList.toggle('hit', C.lifeHit > 0); }
  const h = document.getElementById('chHud'); if (!h) return; const g = window.__NEW ? chN(C.shown) : Math.max(0, Math.min(1, C.shown));   /* Dec 2: full bar = the catch fires */
  h.style.setProperty('--g', g.toFixed(3)); h.classList.toggle('close', g > 0.82 && C.st === 'run'); h.classList.toggle('far', g < 0.18 && C.st === 'run'); h.classList.toggle('hitb', C.hitT > 0);
  const mid = h.querySelector('.cl .mid'), tip = g < 0.18 && C.st === 'run' ? 'HE\'S GETTING AWAY' : g > 0.82 ? 'ALMOST THERE' : 'LAND TRICKS TO CATCH UP'; if (mid.textContent !== tip) mid.textContent = tip;
  h.querySelectorAll('.pp i').forEach((e, i) => e.classList.toggle('off', i >= C.hp)); }
/* what he throws. roll/bounce: a data drum (dark steel, neon green bands, spinning spokes so the roll reads); high: an error pop-up window. All with a red/cyan colour split that jitters */
function drawChBarrel(b, x, y){ const j = Math.floor(TT*18), jx = (hash(j + b.ph*9 || j) - .5)*3;
  ctx.save(); ctx.translate(x, y);
  if (b.kind === 'high') { const w = 66, h = 46, R2 = (ox, c, a) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-w/2 + ox, -h/2, w, h, 5); ctx.fill(); };
    ctx.rotate(Math.sin(b.t*5)*0.06); ctx.globalCompositeOperation = 'lighter'; R2(-4 + jx, '#ff2d55', 0.55); R2(4 - jx, '#22e6ff', 0.55); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1; ctx.shadowColor = 'rgba(255,45,85,.8)'; ctx.shadowBlur = 14; ctx.fillStyle = '#14161c'; ctx.beginPath(); ctx.roundRect(-w/2, -h/2, w, h, 5); ctx.fill(); ctx.shadowBlur = 0;
    const g = ctx.createLinearGradient(0, -h/2, 0, -h/2 + 12); g.addColorStop(0, '#ff5a78'); g.addColorStop(1, '#c4112f'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-w/2, -h/2, w, 12, [5, 5, 0, 0]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(w/2 - 11, -h/2 + 4, 6, 1.6); ctx.fillRect(-w/2 + 5, -h/2 + 4.5, 16, 2.4);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-17, 15); ctx.lineTo(-6, -3); ctx.lineTo(5, 15); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#14161c'; ctx.fillRect(-7.2, 3, 2.4, 6.5); ctx.fillRect(-7.2, 11, 2.4, 2.2);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(10, 1, 17, 2.2); ctx.fillRect(10, 6, 12, 2.2); ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.roundRect(10, 11, 16, 6, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(-w/2, -h/2, w, h, 5); ctx.stroke();
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#ff2d55'; for (let i = 1; i < 5; i++) ctx.fillRect(w/2 + 6 + i*9 + jx, -h/2 + hash(j + i)*h, 7 - i, 2.5);   /* torn pixels trailing behind */
    ctx.restore(); return; }
  const r = b.r, sq = b.sq || 0; ctx.scale(1 + sq*0.22, 1 - sq*0.22);
  ctx.globalCompositeOperation = 'lighter'; for (const [ox, c] of [[-3.5 + jx, '#ff2d55'], [3.5 - jx, '#22e6ff']]) { ctx.globalAlpha = 0.5; ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox, 0, r, 0, 6.3); ctx.stroke(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  const col = b.kind === 'bounce' ? '#ffd23f' : '#39ff88';
  ctx.shadowColor = col; ctx.shadowBlur = 16; const g = ctx.createRadialGradient(-r*0.3, -r*0.35, 2, 0, 0, r); g.addColorStop(0, '#3a424e'); g.addColorStop(0.6, '#171b22'); g.addColorStop(1, '#07090c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.fill(); ctx.shadowBlur = 0;
  ctx.rotate(b.rot);
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, 6.3); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(0, 0, r*0.62, 0, 6.3); ctx.stroke();
  ctx.globalAlpha = 1; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i*2.094; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r*0.2, Math.sin(a)*r*0.2); ctx.lineTo(Math.cos(a)*r*0.62, Math.sin(a)*r*0.62); ctx.stroke(); }
  ctx.fillStyle = col; for (let i = 0; i < 6; i++) { const a = i*1.047 + 0.52; ctx.beginPath(); ctx.arc(Math.cos(a)*r*0.8, Math.sin(a)*r*0.8, 1.7, 0, 6.3); ctx.fill(); }   /* rivets */
  ctx.fillStyle = '#07090c'; ctx.beginPath(); ctx.arc(0, 0, r*0.2, 0, 6.3); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r*0.09, 0, 6.3); ctx.fill();
  ctx.rotate(-b.rot); ctx.globalAlpha = 0.22; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r*0.3, -r*0.42, r*0.42, r*0.2, -0.6, 0, 6.3); ctx.fill();   /* a soft shine that doesn't spin */
  ctx.globalAlpha = 0.55; ctx.fillStyle = col; for (let i = 1; i < 5; i++) ctx.fillRect(r + 4 + i*8 + jx, -r + hash(j + i*3)*r*2, 6 - i, 2.5);
  ctx.restore(); }
/* the new Scammer art for the chase: one drawing per pose, all scaled to match, each pinned at his belt buckle so he doesn't jump around when the pose changes (w, h, buckle x, buckle y in sprite pixels; 2 sprite pixels = 1 world pixel) */
const SCP = {base: [238, 540, 121.8, 189.0], hover2: [283, 541, 144.3, 185.7], flee: [305, 423, 186.1, 164.4], windup: [324, 470, 209.3, 182.9], release: [337, 430, 206.0, 150.2], hit: [341, 413, 175.8, 138.7], defeat: [179, 420, 111.1, 126.5], turn: [315, 407, 192.5, 179.6], go1: [230, 433, 114.6, 164.5], go2: [253, 415, 124.2, 160.0], go3: [296, 416, 173.4, 160.0], fh: [358, 412, 202.7, 165.5], dh1: [365, 370, 187.2, 123.6], dh2: [359, 397, 183.0, 157.2], dh3: [235, 410, 134.4, 138.6]};
function scmPose(C){ if (img.scm_run && img.scm_run.naturalWidth) return 'flee';   /* for now: the new run is the only pose, so he never switches to the old art */
  if ((C.fhT || 0) > 0) return 'fh';   /* fleeing -> knocked back: one in-between */
  if (C.trn) { const i = Math.min(2, Math.floor(C.trn.t/0.11)); return 'go' + (C.trn.dir > 0 ? i + 1 : 3 - i); }   /* floating <-> fleeing: three in-between frames */
  return scmPose0(C); }
function scmPose0(C){ if (C.st === 'won') return C.t < 0.3 ? 'hit' : C.t < 0.69 ? 'dh' + (1 + Math.floor((C.t - 0.3)/0.13)) : 'defeat';   /* final hit -> three frames of him going limp and coming apart -> defeated */ if (C.hitT > 0 || (C.st === 'flee' && C.t < 0.45)) return 'hit';
  if (C.tele && C.st === 'run') return C.next > 0.64 ? 'turn' : 'windup';   /* fleeing -> half-turned -> wound up */
  if ((C.relT || 0) > 0.14) return 'release'; if ((C.relT || 0) > 0) return 'turn';   /* thrown -> half-turned -> back to fleeing */
  if (C.st === 'run' || C.st === 'lost' || C.st === 'flee' || C.st === 'catch') return 'flee';   /* still running when Naje catches up */ return Math.floor(TT/0.42) % 2 ? 'hover2' : 'base'; }
/* ---- the Scammer's presence: everything below is drawn from his own sprite, so it stays on him and never clutters the screen ----
   aura: a soft violet-cyan haze of his own silhouette breathing behind him (blur made by shrinking and re-growing the shape, so it looks the same on iPhone)
   feet: his boots fade away into nothing; he never quite touches the world
   ghosts: faint tinted copies of him trail a step behind when he moves
   heart: the crack in his glass head throbs with a slow double beat
   tears: every few seconds his image slips sideways in slices with a red/cyan split, for a blink
   motes: little glowing squares, like loose tiles of him, rise off his body and fade */
const SCM_K = 0.74, SCM_S = 0.5*SCM_K, SCH = {"base": [119.3, 36.8], "hover2": [141.4, 36.4], "flee": [247.7, 33.7], "windup": [198.2, 33.3], "release": [157.8, 31.2], "hit": [248.8, 29.5], "defeat": [46.3, 37.9], "turn": [206.9, 29.8], "go1": [132.8, 34.3], "go2": [186.4, 35.5], "go3": [254.3, 35.8], "fh": [280.2, 34.9], "dh1": [243.8, 28.2], "dh2": [176.1, 39.3], "dh3": [59.6, 43.4]};
const SFX = {};
function scmFx(k){ if (SFX[k]) return SFX[k]; const im = img['scm_' + k], P = SCP[k]; if (!im || !im.naturalWidth) return null;
  const W = P[0], H = P[1], mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const fade = mk(W, H), f = fade.getContext('2d'); f.drawImage(im, 0, 0, W, H); f.globalCompositeOperation = 'destination-out';
  const g = f.createLinearGradient(0, H*0.8, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); f.fillStyle = g; f.fillRect(0, H*0.8, W, H*0.2);
  const tint = fill => { const c = mk(W, H), x = c.getContext('2d'); x.drawImage(fade, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = fill(x); x.fillRect(0, 0, W, H); return c; };
  const sil = tint(x => { const q = x.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#5ff2ff'); q.addColorStop(0.55, '#8a5bff'); q.addColorStop(1, '#ff3fd2'); return q; });
  const red = tint(() => '#ff2d55'), cyan = tint(() => '#22e6ff');
  const PAD = 48, AW = W + PAD*2, AH = H + PAD*2, a1 = mk(Math.ceil(AW/5), Math.ceil(AH/5)), a2 = mk(Math.ceil(AW/12), Math.ceil(AH/12)), aura = mk(AW, AH);
  const c1 = a1.getContext('2d'); c1.drawImage(sil, PAD/5, PAD/5, W/5, H/5); const c2 = a2.getContext('2d'); c2.drawImage(a1, 0, 0, a2.width, a2.height);
  const c3 = a1.getContext('2d'); c3.clearRect(0, 0, a1.width, a1.height); c3.drawImage(a2, 0, 0, a1.width, a1.height);
  const c4 = aura.getContext('2d'); c4.imageSmoothingQuality = 'high'; c4.drawImage(a1, 0, 0, AW, AH);
  return SFX[k] = {fade, sil, red, cyan, aura, PAD}; }
function scmBeat(t){ const ph = t % 1.55; return Math.exp(-(((ph - 0.05)/0.07)**2)) + 0.65*Math.exp(-(((ph - 0.3)/0.08)**2)); }   /* lub-dub */
function drawScmSprite(k, bx, by, a = 1, o = {}){ const P = SCP[k], F = scmFx(k); if (!P || !F) return false;
  const W = P[0], H = P[1], S = SCM_S, br = Math.sin(TT*2.1), ghost = o.ghost || 0, beat = scmBeat(TT);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(o.sway || 0); ctx.scale(S*(1 - 0.006*br), S*(1 + 0.013*br)); ctx.translate(-P[2], -P[3]);
  if (o.aura !== false) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*(0.26 + 0.1*(0.5 + 0.5*Math.sin(TT*1.7)) + 0.12*beat);   /* the haze */
    const sc = 1.05 + 0.02*Math.sin(TT*1.7); ctx.translate(W/2, H/2); ctx.scale(sc, sc); ctx.translate(-W/2, -H/2); ctx.drawImage(F.aura, -F.PAD, -F.PAD); ctx.restore(); }
  if (ghost > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter';   /* echoes a step behind */
    for (let i = 3; i >= 1; i--) { ctx.globalAlpha = a*ghost*[0, 0.2, 0.11, 0.06][i]; ctx.drawImage(F.sil, -i*(26 + 6*Math.sin(TT*3 + i)), Math.sin(TT*2.4 + i*1.3)*4); } ctx.restore(); }
  if (o.tear > 0) {   /* the image slips: five slices knocked sideways, with a red/cyan split */
    const n = 5, sh = H/n, seed = Math.floor(TT*40); ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < n; i++) { const dx = (hash(seed*7 + i*3.1) - 0.5)*60, y0 = i*sh; ctx.drawImage(F.fade, 0, y0, W, sh, dx, y0, W, sh); }
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a*0.3; ctx.drawImage(F.red, -12, 0); ctx.drawImage(F.cyan, 12, 0); ctx.restore(); }
  else { ctx.globalAlpha = a; ctx.drawImage(F.fade, 0, 0); }
  if (o.flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*o.flash; ctx.drawImage(F.cyan, 0, 0); ctx.restore(); }
  const hd = SCH[k]; if (hd && o.heart !== false) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = 70, g = ctx.createRadialGradient(hd[0], hd[1], 2, hd[0], hd[1], R);   /* the crack's heartbeat */
    g.addColorStop(0, `rgba(150,250,255,${a*(0.1 + 0.55*beat)})`); g.addColorStop(0.45, `rgba(90,140,255,${a*(0.05 + 0.22*beat)})`); g.addColorStop(1, 'rgba(90,60,255,0)'); ctx.fillStyle = g; ctx.fillRect(hd[0] - R, hd[1] - R, R*2, R*2); ctx.restore(); }
  ctx.restore(); return true; }
function scmMotes(C, dt){ const m = C.motes || (C.motes = []), rate = C.st === 'won' ? (C.t > 0.6 ? 70 : 10) : C.st === 'done' ? 0 : 7;   /* loose tiles drifting up off him (kept relative to him, so they don't stream across the screen) */
  for (let n = rate*dt + Math.random(); n >= 1; n--) m.push({x: (Math.random() - .5)*60, y: -10 - Math.random()*150 + (C.st === 'won' ? 60 : 0), vx: -10 - Math.random()*22, vy: -18 - Math.random()*34, t: 0, life: 1.1 + Math.random()*1.1, sz: 1.6 + Math.random()*2.6, c: Math.random() < 0.5 ? 0 : 1, r: Math.random()*6});
  for (const p of m) { p.t += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy -= 6*dt; p.r += dt*1.5; }
  C.motes = m.filter(p => p.t < p.life); }
function drawScmMotes(C, bx, by){ if (!C.motes || !C.motes.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const p of C.motes) { const u = p.t/p.life, al = Math.sin(Math.PI*Math.min(1, u*1.3))*(1 - u); ctx.globalAlpha = 0.85*al; ctx.fillStyle = p.c ? '#9b6bff' : '#5ff2ff';
    ctx.save(); ctx.translate(bx + p.x*SCM_K, by + p.y*SCM_K); ctx.rotate(p.r); ctx.fillRect(-p.sz/2, -p.sz/2, p.sz, p.sz); ctx.restore(); }
  ctx.restore(); }
function drawScmGlitch(bx, by, a){ const j = Math.floor(TT*9); if (hash(j*0.37) > 0.22) return; ctx.save(); ctx.globalAlpha = 0.8*a;   /* now and then, two or three thin glitch bars beside him */
  for (let i = 0; i < 3; i++) { if (hash(j*1.7 + i*3.1) < 0.3) continue; const x = bx - 60 + hash(j*2.3 + i)*120, y = by - 110 + hash(j*3.9 + i*5)*180, w = 8 + hash(j + i*7)*18;
    ctx.fillStyle = '#ff2fd0'; ctx.fillRect(x, y, w, 2); ctx.fillStyle = '#22e6ff'; ctx.fillRect(x + w*0.55, y, w*0.45, 2); }
  ctx.restore(); }
/* the Scammer run: one sheet, boots on the bottom edge of every frame */
const SCR = {fw: 873, fh: 706, cols: 3, n: 11, ax: 589, k: 0.27, im: 'scm_run', loops: 1, mix: false, lift: 0, dur: Array(6).fill(100), atkEvery: 5};   /* the new Scammer's 6-frame run (Nov 20), plain, feet on the street; frame 2 is the mid-air leap. Frames 7-11 are his attack: every atkEvery-th loop (about every 3 s) they stand in for run frames 3, 4, 5, 6 and then the next loop's frame 1 */
const SCR8 = {fw: 414, fh: 558, cols: 4, n: 8, ax: 344, k: 0.49, im: 'scm_run8', loops: 2, dur: [75, 75, 75, 75, 75, 75, 75, 75]};   /* the cut-down 8-frame run, which cuts in between rounds of the natural one */
/* ===== boss sequence (Nov 20): tap to confirm -> Ian turns into the Scammer -> he steals the shoes -> squats, leaps, looks back, flies off -> 10 s float chase -> falls -> lies there, gets up -> runs ===== */
const BQM = {"s2":{"w":264,"h":553,"hx":129.3,"hy":41.2,"bot":553},"s3":{"w":384,"h":548,"hx":104.5,"hy":42.1,"bot":548,"px":326.6,"py":123.2},"s4":{"w":342,"h":538,"hx":101.8,"hy":41.6,"bot":538,"px":311.7,"py":109.3},"s5":{"w":206,"h":537,"hx":102.0,"hy":41.3,"bot":537},"s6":{"w":203,"h":540,"hx":102.9,"hy":41.8,"bot":540},"s7":{"w":350,"h":350,"hx":115.0,"hy":39.9,"bot":302},"s8":{"w":384,"h":531,"hx":274.5,"hy":41.7,"bot":531,"k":1.06},"f9":{"w":359,"h":567,"hx":214.4,"hy":39.7,"bot":567,"k":1.0},"f10":{"w":500,"h":474,"hx":346.9,"hy":40.6,"bot":474,"k":0.973},"f11":{"w":386,"h":638,"hx":183.5,"hy":40.3,"bot":638,"k":0.94},"w1":{"w":360,"h":578,"hx":175.0,"hy":42.0,"bot":578,"k":0.927},"w2":{"w":368,"h":577,"hx":180.0,"hy":41.0,"bot":577,"k":0.927},"w3":{"w":360,"h":577,"hx":174.5,"hy":42.0,"bot":577,"k":0.927},"w4":{"w":364,"h":575,"hx":175.0,"hy":41.0,"bot":575,"k":0.927},"i1":{"w":462,"h":469,"hx":316.0,"hy":43.0,"bot":469,"k":0.942},"i2":{"w":377,"h":517,"hx":211.5,"hy":42.0,"bot":517,"k":0.96},"i3":{"w":374,"h":508,"hx":186.5,"hy":42.0,"bot":508,"k":0.957},"i4":{"w":407,"h":505,"hx":231.0,"hy":42.0,"bot":505,"k":0.952},"g1":{"w":337,"h":543,"hx":101.3,"hy":47.8,"bot":543},"c1":{"w":456,"h":460,"hx":138.8,"hy":156.5,"bot":460,"k":0.957},"c4":{"w":386,"h":511,"hx":221.5,"hy":42.0,"bot":511,"k":0.927},"q23":{"w":291,"h":540,"hx":125.0,"hy":47.0,"bot":540},"q67":{"w":519,"h":505,"hx":381.0,"hy":42.0,"bot":505,"k":0.922},"r1":{"w":339,"h":578,"hx":175.5,"hy":42.0,"bot":578,"k":0.927},"r2":{"w":330,"h":578,"hx":180.5,"hy":42.0,"bot":578,"k":0.927},"r3":{"w":299,"h":577,"hx":183.5,"hy":42.0,"bot":577,"k":0.927},"r4":{"w":319,"h":576,"hx":170.5,"hy":41.0,"bot":576,"k":0.927},"f12":{"w":402,"h":529,"hx":205.6,"hy":40.2,"bot":529,"k":0.947},"h13":{"w":337,"h":425,"hx":296.1,"hy":41.1,"bot":425,"k":1.03},"h14":{"w":472,"h":397,"hx":376.0,"hy":40.7,"bot":397},"h15":{"w":253,"h":469,"hx":177.8,"hy":39.3,"bot":469,"k":1.05},"h16":{"w":550,"h":449,"hx":160.1,"hy":169.9,"bot":449,"k":1.035},"n23":{"w":305,"h":559,"fx":139.0,"gy":557,"sc":0.354},"n34":{"w":350,"h":572,"fx":159.5,"gy":570,"sc":0.375},"n45":{"w":383,"h":571,"fx":193.5,"gy":569,"sc":0.399},"n56":{"w":376,"h":572,"fx":194.0,"gy":570,"sc":0.425},"n67":{"w":353,"h":578,"fx":167.5,"gy":577,"sc":0.412},"n78":{"w":383,"h":576,"fx":159.0,"gy":575,"sc":0.414},"t1":{"w":190,"h":559,"fx":91.9,"gy":558,"sc":0.344},"t2":{"w":189,"h":562,"fx":91.7,"gy":561,"sc":0.344},"t3":{"w":271,"h":538,"fx":133.2,"gy":542,"sc":0.364},"t4":{"w":270,"h":503,"fx":140.9,"gy":513,"sc":0.387},"t5":{"w":237,"h":542,"fx":132.8,"gy":551,"sc":0.411},"t6":{"w":298,"h":569,"fx":155.1,"gy":566,"sc":0.444},"t7":{"w":280,"h":417,"fx":145,"gy":409},"t8":{"w":284,"h":573,"fx":122.6,"gy":520,"sc":0.456},"wa1":{"w":248,"h":362,"hx":70.1,"hy":20,"bot":361,"k":1.513},"wb1":{"w":227,"h":362,"hx":69.5,"hy":20,"bot":361,"k":1.485},"wa2":{"w":247,"h":359,"hx":69.6,"hy":20,"bot":357,"k":1.53},"wb2":{"w":227,"h":358,"hx":71.0,"hy":20,"bot":357,"k":1.501},"wc1":{"w":135,"h":359,"hx":67.8,"hy":20,"bot":358,"k":1.494},"wc2":{"w":136,"h":359,"hx":69.8,"hy":20,"bot":357,"k":1.499},"d1":{"w":270,"h":358,"hx":134.0,"hy":33.0,"bot":356,"k":1.19},"d2":{"w":269,"h":272,"hx":127.0,"hy":34.3,"bot":271,"k":1.19},"e1":{"w":274,"h":297,"hx":131.5,"hy":31.4,"bot":295,"k":1.19},"e2":{"w":307,"h":392,"hx":55.0,"hy":29.7,"bot":391,"k":1.19}}, BQ_UP = 3, BQ_TK = 0.344, BQ_S = 1.3, BQ_FLOAT = 24, BQ_FALL = [0.35, 0.7, 1.25], BQ_GLOW = '95,240,255';   /* BQ_UP: the pose art is stored at 3x its on-screen size; BQ_TK: scale of the transformation sheet (Ian 558px -> his 192 in-game height) */
for (const k of ['fw1', 'fw2', 'fw3']) BQM[k] = BQM.f10;   /* Nov 20: the flying pose with his coat whipping in the wind (same size and spot as f10) */
function bqF10(){ const n = 'fw' + (1 + Math.floor(TT/0.075) % 3), i = img['bq_' + n]; return i && i.naturalWidth ? n : 'f10'; }
const BQ_STEPS = [['t1', 0.3], ['t2', 0.225], ['n23', 0.09], ['t3', 0.135], ['n34', 0.09], ['t4', 0.135], ['n45', 0.09], ['t5', 0.135], ['n56', 0.09], ['t6', 0.15], ['n67', 0.12], ['n78', 0.3], ['s3', 0.93], ['g1', 0.105], ['s4', 0.675], ['s5', 0.45], ['d1', 0.105], ['d2', 0.105], ['s7', 0.24], ['e1', 0.09], ['e2', 0.075], ['s8', 0.1], ['fx', 0.34], ['go', 0]];   /* about 3.8 s in all (it used to be over 8) */
/* ---- Nov 25: the glitch before the transformation. After you tap to confirm with a Scammer, the screen glitches around him for a beat (W21 + X4), then he changes.
   Three looks to choose from (window.__glitchStyle): 1 = slice jitter, 2 = digital tear, 3 = frozen VHS roll. Drawn on its own layer over the game, so the game itself is untouched. ---- */
const GL = {lay: [], cap: false, on: false, t0: 0, dur: 0.9, style: 1, cx: 0, gy: 0, h: 190, snap: null, cv: null, seed: 1};
function glLayer(i){ const c = GL.lay[i] || (GL.lay[i] = document.createElement('canvas')); if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(ctx.getTransform()); const main = ctx; ctx = x; return main; }   /* Nov 25: draw one character onto his own see-through sheet */
function glLayerEnd(main, i){ ctx = main; if (i === 0 && window.__vfzHide) { GL.got |= 1; return; }   /* Nov 30: vault freeze: Naje stays on his own sheet (drawn sharp over the frozen glass), not on the game frame */ if (GL.on && GL.style === 4 && GL.bend && GL.live) { GL.got |= 1 << i; return; }   /* (only once the overlay is really drawing, so they never blink out) */   /* World Bend: the game frame stays background-only; the overlay puts the characters back on top, unbent */
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.drawImage(GL.lay[i], 0, 0); ctx.restore(); GL.got |= 1 << i; }   /* ...then stick the sheet back onto the game so nothing changes */
function glitchStart(style){ const cam = VIEW.cam, sc = VIEW.scale; GL.style = style || window.__glitchStyle || 4;   /* Nov 26: World Bend is the glitch now */
  if (GL.style === 4 && !bendInit()) GL.style = 2;   /* (no WebGL: the old sweep) */ GL.h = (L && L.standH) || 190;
  GL.cx = ((CUST ? CUST.x : S.x + 300) - cam)*sc; GL.gy = (GROUND_Y + VIEW.top)*sc; GL.t0 = performance.now(); GL.on = true; GL.snap = null; GL.seed = Math.random()*1000; GL.holo = null; GL.nx = (S.x - cam)*sc; GL.got = 0; GL.cap = GL.style === 2 || GL.style === 4; GL.dur = GL.style === 4 ? BEND.D : GL.style === 2 ? 1.28 : 0.9; GL.bend = GL.style === 4; GL.htex = false; GL.live = false; GL.late = false; GL.pz = null; GL.snapK = 0; GL.geo = null;   /* two sweeps */   /* the hologram is built on the next frame, once Naje and the customer are on their own sheets */   /* Nov 25: the ground turns into a hologram around him */
  if (!GL.cv) { GL.cv = document.createElement('canvas'); GL.cv.id = 'glv'; GL.cv.style.cssText = 'position:absolute;pointer-events:none;z-index:3'; cv.parentNode.insertBefore(GL.cv, cv.nextSibling); }
  if (window.__skfx) window.__skfx.play('bglitch'); if (CHS.on) { NJ_PRE = performance.now(); GZ = {t0: performance.now(), x: ((CUST ? CUST.x : S.x + 300) + S.x)*0.5, y: GROUND_Y - 120}; } if (CHS.on) { CHS.dEarly = 1; if (window.__drumGo) window.__drumGo(0, 2.6); if (window.__skfx) window.__skfx.play('thunder'); }   /* (the drums swell in across the whole glitch) */   /* Nov 26: the chase drums and a thunderclap kick in with the glitch itself */
  requestAnimationFrame(glitchTick); }
function glitchTick(){ const o = GL.cv, r = cv.getBoundingClientRect(), pr = cv.parentNode.getBoundingClientRect(); o.style.left = (r.left - pr.left) + 'px'; o.style.top = (r.top - pr.top) + 'px'; o.style.width = r.width + 'px'; o.style.height = r.height + 'px';
  if (o.width !== cv.width || o.height !== cv.height) { o.width = cv.width; o.height = cv.height; } const x = o.getContext('2d'); x.clearRect(0, 0, o.width, o.height);
  const u = (performance.now() - GL.t0)/1000/GL.dur; if (u >= 1) { if (GL.bend) { x.drawImage(cv, 0, 0); for (const i of [0, 1, 2]) if (GL.lay[i]) { if (i === 1 && GL.late) { x.save(); x.filter = `blur(${(2.5*VIEW.scale).toFixed(1)}px)`; x.drawImage(GL.lay[i], 0, 0); x.restore(); } else x.drawImage(GL.lay[i], 0, 0); } requestAnimationFrame(() => requestAnimationFrame(() => x.clearRect(0, 0, o.width, o.height))); }   /* (one last plain frame, held until the game has drawn its own) */
    GL.on = false; GL.cap = false; GL.bend = false; GL.live = false; return; }
  const sc = VIEW.scale, hh = GL.h*sc, hw = (GL.h*0.3 + 8)*sc, bx = GL.cx - hw, bw = hw*2, by = GL.gy - (GL.h + 16)*sc, bh = (GL.h + 26)*sc;   /* the same box as the tap-to-confirm brackets */   /* the box around him */
  let sd = GL.seed + Math.floor(u*24*(GL.style === 2 ? GL.dur/2 : 1));   /* style 2 keeps the same flicker speed it had at 2 s */ const R = () => ((sd = (sd*9301 + 49297) % 233280)/233280);   /* changes about 24 times a second: steppy, like a bad signal */
  const env = Math.sin(Math.PI*Math.min(1, u*1.15));   /* fades in and out so it never pops */
  const burst = R() < 0.72 ? 1 : 0.25, k = env*burst;
  if (GL.style === 3) { if (!GL.snap) { GL.snap = document.createElement('canvas'); GL.snap.width = Math.max(1, bw|0); GL.snap.height = Math.max(1, bh|0); GL.snap.getContext('2d').drawImage(cv, bx, by, bw, bh, 0, 0, bw, bh); }
    const roll = ((u*3.2) % 1)*bh*0.08*k; x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip(); x.globalAlpha = 0.92;
    x.drawImage(GL.snap, bx, by + roll); x.drawImage(GL.snap, bx, by + roll - bh); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.18*k;
    x.filter = 'sepia(1) hue-rotate(300deg) saturate(6)'; x.drawImage(GL.snap, bx - 4*sc, by + roll); x.filter = 'sepia(1) hue-rotate(150deg) saturate(6)'; x.drawImage(GL.snap, bx + 4*sc, by + roll); x.filter = 'none';
    x.globalCompositeOperation = 'source-over'; for (let i = 0; i < 40; i++) { x.globalAlpha = 0.25*k*R(); x.fillStyle = R() < 0.5 ? '#fff' : '#000'; x.fillRect(bx + R()*bw, by + R()*bh, 2*sc*(1 + R()*4), 1*sc); }
    x.globalAlpha = 0.12*k; x.fillStyle = '#000'; for (let yy = by; yy < by + bh; yy += 3*sc) x.fillRect(bx, yy, bw, 1*sc); x.restore(); requestAnimationFrame(glitchTick); return; }
  if (GL.style === 4) { bendDraw(x, u, k, R, sc, bx, by, bw, bh); requestAnimationFrame(glitchTick); return; }
  if (GL.style === 2) { glitch2(x, u, k, R, sc, bx, by, bw, bh); requestAnimationFrame(glitchTick); return; }
  if (GL.holo) { const hv = u > 0.05 && u < 0.95 && R() > 0.1 ? Math.min(1, Math.min(u - 0.05, 0.95 - u)*12) : 0; if (hv > 0) holoDraw(x, GL.holo, performance.now(), [[bx, by, bw, bh], [GL.nx - hw, by, hw*2, bh]], hv); }   /* everything but the tear box goes black, with the sidewalk, curb and street traced as a glowing grid */
  x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip();
  const n = GL.style === 2 ? 7 : 4; for (let i = 0; i < n; i++) { if (R() > 0.75*k + 0.1) continue; const yy = by + R()*bh, hb = (GL.style === 2 ? 8 + R()*34 : 3 + R()*14)*sc, dx = (R() - 0.5)*(GL.style === 2 ? 46 : 22)*sc*k;
    x.globalAlpha = 1; x.drawImage(cv, bx, yy, bw, hb, bx + dx, yy, bw, hb);   /* horizontal slices of him, shoved sideways */
    x.globalCompositeOperation = 'screen'; x.globalAlpha = (GL.style === 2 ? 0.3 : 0.2)*k; x.filter = 'sepia(1) hue-rotate(300deg) saturate(8)'; x.drawImage(cv, bx, yy, bw, hb, bx + dx - 4*sc, yy, bw, hb); x.filter = 'sepia(1) hue-rotate(150deg) saturate(8)'; x.drawImage(cv, bx, yy, bw, hb, bx + dx + 4*sc, yy, bw, hb); x.filter = 'none'; x.globalCompositeOperation = 'source-over'; }   /* a red / cyan fringe on each slice */
  if (GL.style === 2) { for (let i = 0; i < 6; i++) { if (R() > k) continue; const s0 = (10 + R()*22)*sc, sx = bx + R()*(bw - s0), sy = by + R()*(bh - s0); x.globalAlpha = 0.9; x.drawImage(cv, sx, sy, s0, s0, sx + (R() - 0.5)*40*sc, sy + (R() - 0.5)*12*sc, s0, s0); }   /* blocks of pixels knocked out of place */
    x.globalAlpha = 0.1*k; x.fillStyle = '#000'; for (let yy = by; yy < by + bh; yy += 4*sc) x.fillRect(bx, yy, bw, 1.5*sc); if (R() < 0.25*k) { x.globalAlpha = 0.12; x.fillStyle = '#fff'; x.fillRect(bx - 30*sc, by + R()*bh, bw + 60*sc, 2*sc); } }
  x.restore(); requestAnimationFrame(glitchTick); }
/* Nov 25 hologram: the whole world turns into glowing grid lines from the ground up (street and sidewalk, then the fence and beach, then the ocean and sky), leaving only Naje and the customer real, then it all comes back */
/* Nov 26: the customer glitch hologram: simple outlines of the big shapes + line grids, not every little edge */
const EDGE_BLUR = 3.2, EDGE_HI = 0.78, EDGE_MIN = 70;
function holoBuild(src, mask, yFeet, sc){
  const W = src.width, H = src.height, d = 2, w = Math.max(8, Math.floor(W/d)), h = Math.max(8, Math.floor(H/d)), fy = Math.floor(yFeet/d);
  const t = document.createElement('canvas'); t.width = w; t.height = h; const tx = t.getContext('2d', {willReadFrequently: true});
  tx.drawImage(src, 0, 0, w, h); const px = tx.getImageData(0, 0, w, h).data;
  let mk = null; if (mask) { tx.clearRect(0, 0, w, h); tx.filter = 'blur(2px)'; tx.drawImage(mask, 0, 0, w, h); tx.filter = 'none'; mk = tx.getImageData(0, 0, w, h).data; }   /* where the two bodies are, so they're never traced */
  const L = new Float32Array(w*h); for (let i = 0; i < w*h; i++) L[i] = 0.3*px[i*4] + 0.59*px[i*4 + 1] + 0.11*px[i*4 + 2];
  const M = new Float32Array(w*h), A = new Float32Array(w*h), rowE = new Float32Array(h), rowB = new Float32Array(h), rowL = new Float32Array(h);
  for (let y = 0; y < h; y++) { let b = 0, l = 0, n = 0; for (let x = 0; x < w; x += 2) { const i = y*w + x; if (mk && mk[i*4 + 3] > 8) continue; b += px[i*4 + 2] - 0.5*(px[i*4] + px[i*4 + 1]); l += L[i]; n++; } rowB[y] = n ? b/n : 0; rowL[y] = n ? l/n : 0; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y*w + x; if (mk && mk[i*4 + 3] > 8) continue;
    const gx = (L[i - w + 1] + 2*L[i + 1] + L[i + w + 1]) - (L[i - w - 1] + 2*L[i - 1] + L[i + w - 1]), gy = (L[i + w - 1] + 2*L[i + w] + L[i + w + 1]) - (L[i - w - 1] + 2*L[i - w] + L[i - w + 1]);
    M[i] = Math.hypot(gx, gy); A[i] = Math.atan2(gy, gx); rowE[y] += Math.abs(gy) - 0.5*Math.abs(gx); }
  const sorted = Array.from(M).filter(v => v > 0).sort((a, b) => a - b), thr = sorted[Math.floor(sorted.length*0.86)] || 30;
  const peak = (a, b) => { let r = a, best = -1e9; for (let y = Math.max(1, a); y < Math.min(h - 1, b); y++) { const e = rowE[y] + 0.6*(rowE[y - 1] + rowE[y + 1]); if (e > best) { best = e; r = y; } } return r; };
  const topR = peak(fy - Math.floor(110*sc/d), fy - 3);   /* the back edge of the sidewalk */
  const curb = peak(fy + 6, Math.floor(h*0.92));   /* the curb */
  /* the water line: going up from the sidewalk, the first rows that turn clearly blue are the ocean; the horizon is where the blue changes most above that */
  let maxB = -1e9; for (let y = 2; y < topR - 4; y++) maxB = Math.max(maxB, rowB[y]); const bt = Math.max(8, maxB*0.45);
  let wat = -1; for (let y = topR - 6; y > 4; y--) if (rowB[y] > bt && rowB[y - 1] > bt && rowB[y - 2] > bt) { wat = y; break; }
  if (wat < 0 || topR - wat < 6) wat = Math.round(topR - h*0.2);
  let hor = -1, hb = -1; for (let y = Math.max(3, Math.round(wat - h*0.4)); y < wat - 3; y++) { const c = Math.abs(rowB[y + 2] - rowB[y - 2]) + 0.6*Math.abs(rowL[y + 2] - rowL[y - 2]) + Math.abs(rowE[y]); if (c > hb) { hb = c; hor = y; } }
  if (hor < 0) hor = Math.round(wat - h*0.12); hor = Math.max(2, Math.min(wat - 2, hor));
  const hist = new Float32Array(36); for (let y = topR + 2; y < curb; y++) for (let x = 2; x < w - 2; x++) { const i = y*w + x; if (M[i] < thr) continue; let ln = A[i] + Math.PI/2; ln = ((ln % Math.PI) + Math.PI) % Math.PI; const deg = ln*180/Math.PI; if (deg < 20 || deg > 160 || (deg > 78 && deg < 102)) continue; hist[Math.floor(deg/5)] += M[i]; }
  let bi = 0; for (let i = 0; i < 36; i++) if (hist[i] > hist[bi]) bi = i; const slant = hist[bi] > 0 ? (bi*5 + 2.5)*Math.PI/180 : 125*Math.PI/180;
  const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
  const top = topR*d, cy = curb*d, wy = wat*d, hy = hor*d, k = Math.cos(slant)/(Math.sin(slant) || 1), S = 64*sc;
  const line = (xa, ya, xb, yb, a, lw) => { o.strokeStyle = `rgba(90,215,255,${a})`; o.lineWidth = lw; o.beginPath(); o.moveTo(xa, ya); o.lineTo(xb, yb); o.stroke(); };
  const lw = Math.max(1, sc);
  const band = (yA, yB, step, rows, a, kk) => { for (let i = 0; i <= rows; i++) { const f = i/rows, y = yA + (yB - yA)*Math.pow(f, 0.85); line(0, y, W, y, a*(0.6 + 0.4*f), lw); }
    const span = (yB - yA)*Math.abs(kk); for (let x = -span - step; x < W + span + step; x += step) line(x, yA, x + (yB - yA)*kk, yB, a, lw); };
  /* ground: sidewalk slabs, curb, street */
  line(0, top, W, top, 0.8, Math.max(1, 1.6*sc)); band(top + 2, cy - 3*sc, S*1.15, 4, 0.5, k);
  line(0, cy - 2*sc, W, cy - 2*sc, 0.95, Math.max(1.5, 2.4*sc)); line(0, cy + 5*sc, W, cy + 5*sc, 0.75, Math.max(1, 1.6*sc));
  for (let x = -S; x < W + S; x += S*0.5) line(x, cy - 2*sc, x + 7*sc*k, cy + 5*sc, 0.35, lw);
  band(cy + 6*sc, H, S*1.9, 6, 0.32, k);
  /* Nov 26: the scenery above the sidewalk: a few simple outlines of the big shapes, and each shape filled with a line grid.
     The picture is shrunk and blurred until only the big shapes are left, then sorted into 3 brightness bands (dark / middle / light).
     The borders between the bands are traced as thin smooth lines (marching squares); inside, each band gets its own grid. */
  { const cs = Math.max(6, Math.round(6*sc)), gw = Math.ceil(W/cs) + 2, gh = Math.ceil(top/cs) + 2;
    const q = document.createElement('canvas'); q.width = gw; q.height = gh; const qx = q.getContext('2d', {willReadFrequently: true});
    qx.filter = `blur(${0.8}px)`; qx.drawImage(src, 0, 0, W, gh*cs, 0, 0, gw, gh); qx.filter = 'none'; const qp = qx.getImageData(0, 0, gw, gh).data;
    let qm = null; if (mask) { qx.clearRect(0, 0, gw, gh); qx.drawImage(mask, 0, 0, W, gh*cs, 0, 0, gw, gh); qm = qx.getImageData(0, 0, gw, gh).data; }
    const Q = new Float32Array(gw*gh), body = new Uint8Array(gw*gh); for (let i = 0; i < gw*gh; i++) { Q[i] = 0.3*qp[i*4] + 0.59*qp[i*4 + 1] + 0.11*qp[i*4 + 2]; body[i] = qm && qm[i*4 + 3] > 20 ? 1 : 0; }
    const vals = []; for (let i = 0; i < gw*gh; i++) if (!body[i]) vals.push(Q[i]); vals.sort((a, b) => a - b); const lv = [vals[Math.floor(vals.length*0.36)] || 80, vals[Math.floor(vals.length*0.7)] || 160];
    const band = i => Q[i] < lv[0] ? 0 : Q[i] < lv[1] ? 1 : 2;
    /* the grids: dark = a square grid, middle = upright lines with a few rungs, light = level lines */
    const gd = [{x: cs*2.2, y: cs*2.2, a: 0.34}, {x: cs*1.8, y: cs*5.5, a: 0.26}, {x: 0, y: cs*2.6, a: 0.16}];
    for (let j = 0; j < 3; j++) { const m = document.createElement('canvas'); m.width = gw; m.height = gh; const mx = m.getContext('2d'), im = mx.createImageData(gw, gh);
      for (let i = 0; i < gw*gh; i++) if (band(i) === j && !body[i]) im.data[i*4 + 3] = 255; mx.putImageData(im, 0, 0);
      const L2 = document.createElement('canvas'); L2.width = W; L2.height = top; const lx = L2.getContext('2d'); const G = gd[j];
      lx.strokeStyle = `rgba(90,215,255,${G.a})`; lx.lineWidth = lw; lx.beginPath();
      if (G.x) for (let x = (j*cs*0.7) % G.x; x < W; x += G.x) { lx.moveTo(x, 0); lx.lineTo(x, top); }
      for (let y = top - 2; y > 0; y -= G.y) { lx.moveTo(0, y); lx.lineTo(W, y); } lx.stroke();
      lx.globalCompositeOperation = 'destination-in'; lx.imageSmoothingEnabled = true; lx.drawImage(m, 0, 0, gw, gh, 0, 0, gw*cs, gh*cs);   /* the grid only where this band is */
      o.drawImage(L2, 0, 0); }
    /* the outlines: only the long, strong edges of the big shapes. The picture is blurred, its edges thinned to one line (Canny),
       and every edge shorter than a short stretch is thrown away, so leaves, windows and little details don't make it */
    { const d4 = Math.max(2, Math.round(1.0*sc)), ew = Math.ceil(W/d4), eh = Math.ceil(top/d4); const e = document.createElement('canvas'); e.width = ew; e.height = eh; const ex = e.getContext('2d', {willReadFrequently: true});
      ex.filter = `blur(${EDGE_BLUR}px)`; ex.drawImage(src, 0, 0, W, eh*d4, 0, 0, ew, eh); ex.filter = 'none'; const ep = ex.getImageData(0, 0, ew, eh).data;
      let em = null; if (mask) { ex.clearRect(0, 0, ew, eh); ex.filter = 'blur(2px)'; ex.drawImage(mask, 0, 0, W, eh*d4, 0, 0, ew, eh); ex.filter = 'none'; em = ex.getImageData(0, 0, ew, eh).data; }
      const N = ew*eh, El = new Float32Array(N), Em = new Float32Array(N), Ea = new Float32Array(N); for (let i = 0; i < N; i++) El[i] = 0.3*ep[i*4] + 0.59*ep[i*4 + 1] + 0.11*ep[i*4 + 2];
      for (let y = 1; y < eh - 1; y++) for (let x = 1; x < ew - 1; x++) { const i = y*ew + x; if (em && em[i*4 + 3] > 8) continue;
        const gx = (El[i - ew + 1] + 2*El[i + 1] + El[i + ew + 1]) - (El[i - ew - 1] + 2*El[i - 1] + El[i + ew - 1]), gy = (El[i + ew - 1] + 2*El[i + ew] + El[i + ew + 1]) - (El[i - ew - 1] + 2*El[i - ew] + El[i - ew + 1]);
        Em[i] = Math.hypot(gx, gy); Ea[i] = Math.atan2(gy, gx); }
      const Th = new Uint8Array(N); for (let y = 1; y < eh - 1; y++) for (let x = 1; x < ew - 1; x++) { const i = y*ew + x, m = Em[i]; if (!m) continue;
        let an = ((Ea[i]*180/Math.PI) + 180) % 180, o1, o2; if (an < 22.5 || an >= 157.5) { o1 = i - 1; o2 = i + 1; } else if (an < 67.5) { o1 = i - ew - 1; o2 = i + ew + 1; } else if (an < 112.5) { o1 = i - ew; o2 = i + ew; } else { o1 = i - ew + 1; o2 = i + ew - 1; }
        if (m >= Em[o1] && m >= Em[o2]) Th[i] = 1; }
      const sv = []; for (let i = 0; i < N; i++) if (Th[i]) sv.push(Em[i]); sv.sort((a, b) => a - b); const hi = sv[Math.floor(sv.length*EDGE_HI)] || 60, lo = hi*0.45;
      const keep = new Uint8Array(N), seen = new Uint8Array(N), NB = [-ew - 1, -ew, -ew + 1, -1, 1, ew - 1, ew, ew + 1];
      for (let i = 0; i < N; i++) { if (seen[i] || !Th[i] || Em[i] < lo) continue; const comp = [], st = [i]; seen[i] = 1; let strong = false;
        while (st.length) { const j = st.pop(); comp.push(j); if (Em[j] >= hi) strong = true; for (const o2 of NB) { const k2 = j + o2; if (k2 < 0 || k2 >= N || seen[k2] || !Th[k2] || Em[k2] < lo) continue; seen[k2] = 1; st.push(k2); } }
        if (strong && comp.length >= EDGE_MIN) for (const j of comp) keep[j] = 1; }
      o.strokeStyle = 'rgba(110,225,255,0.9)'; o.lineWidth = Math.max(1, 1.2*sc); o.lineCap = 'round'; o.beginPath();
      for (let y = 0; y < eh - 1; y++) for (let x = 0; x < ew - 1; x++) { const i = y*ew + x; if (!keep[i]) continue; const cx = (x + 0.5)*d4, cy2 = (y + 0.5)*d4;
        for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const x2 = x + dx, y2 = y + dy; if (x2 < 0 || x2 >= ew || !keep[y2*ew + x2]) continue; if (dx && dy && (keep[y*ew + x2] || keep[y2*ew + x])) continue; o.moveTo(cx, cy2); o.lineTo((x2 + 0.5)*d4, (y2 + 0.5)*d4); } }
      o.stroke(); }
  }
  const glow = document.createElement('canvas'); glow.width = W; glow.height = H; const g = glow.getContext('2d'); g.filter = 'blur(6px)'; g.drawImage(out, 0, 0); g.filter = 'none';   /* the soft glow, made once */
  return {cv: out, glow, top, water: wy, horizon: hy, curbY: cy};
}
function holoDraw(x, H, now, Y, k){   /* everything below the line Y turns into the hologram */
  const W = x.canvas.width, h = x.canvas.height; if (Y >= h) return; Y = Math.max(0, Y);
  x.save(); x.beginPath(); x.rect(0, Y, W, h - Y); x.clip(); x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, Y, W, h - Y);
  const fl = 0.78 + 0.22*Math.sin(now/37) + (Math.random() < 0.08 ? -0.35 : 0);
  x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.6*fl*k; x.drawImage(H.glow, 0, 0); x.globalAlpha = 0.95*fl*k; x.drawImage(H.cv, 0, 0);
  const sy = Y + ((now/900) % 1)*(h - Y), gr = x.createLinearGradient(0, sy - 40, 0, sy + 40); gr.addColorStop(0, 'rgba(90,215,255,0)'); gr.addColorStop(0.5, `rgba(120,225,255,${0.16*k})`); gr.addColorStop(1, 'rgba(90,215,255,0)'); x.fillStyle = gr; x.fillRect(0, sy - 40, W, 80);
  x.restore();
  if (Y > 0) { x.save(); x.globalCompositeOperation = 'lighter'; const e = x.createLinearGradient(0, Y - 10, 0, Y + 14); e.addColorStop(0, 'rgba(120,230,255,0)'); e.addColorStop(0.45, `rgba(170,240,255,${0.85*k})`); e.addColorStop(1, 'rgba(120,230,255,0)'); x.fillStyle = e; x.fillRect(0, Y - 10, W, 24);   /* the bright edge as it climbs */
    for (let i = 0; i < 10; i++) { x.globalAlpha = 0.5*k*Math.random(); x.fillStyle = '#9fe8ff'; x.fillRect(Math.random()*W, Y - 6 + Math.random()*12, 8 + Math.random()*40, 2); } x.restore(); } }
function glitch2(x, u, k, R, sc, bx, by, bw, bh){
  const W = x.canvas.width, h = x.canvas.height, now = performance.now(), A = GL.lay[0], B = GL.lay[1];
  if (!GL.holo && (GL.got & 3) === 3) try { const m = document.createElement('canvas'); m.width = W; m.height = h; const mx = m.getContext('2d'); mx.drawImage(A, 0, 0); mx.drawImage(B, 0, 0); if (GL.lay[2]) mx.drawImage(GL.lay[2], 0, 0); GL.holo = holoBuild(cv, m, GL.gy, sc); } catch (e) { GL.holo = 0; }
  const H = GL.holo; if (H) {
    const T = H.top, Wt = H.water;   /* Nov 25: two sweeps (the third was cut, 1.28 s total), each with its own rhythm: ground -> fence and beach -> ocean and sky -> back down */
    const P = [[0.0312, h], [0.0938, T], [0.1406, T], [0.1875, Wt], [0.2344, Wt], [0.3125, 0], [0.3906, 0], [0.5, h],   /* 1: even steps, a beat at each level */
      [0.5469, h], [0.6094, Wt], [0.6562, T], [0.6875, Wt], [0.7656, 0], [0.8594, 0], [0.8906, T], [0.9688, h],   /* 2: shoots up, trips back a level, then lunges to the top; drops in two hops */
];
    let Y = h, mv = 0; for (let i = 0; i < P.length - 1; i++) if (u >= P[i][0] && u < P[i + 1][0]) { const f = (u - P[i][0])/(P[i + 1][0] - P[i][0]); Y = P[i][1] + (P[i + 1][1] - P[i][1])*f; mv = P[i][1] !== P[i + 1][1]; }
    if (Y < h) { const j = (R() - 0.5)*(mv ? 0.09 : 0.025)*h; Y = Math.round((Y + j)/(6*sc))*6*sc; if (mv && R() < 0.2) Y += 0.06*h; }   /* jitter: the edge shakes, steps in chunks, and sometimes slips back */
    const hv = R() > 0.08 ? 1 : 0.45; holoDraw(x, H, now, Y, hv);
    x.drawImage(A, 0, 0); }   /* Naje stays himself, on top */
  /* the customer: only his own body glitches */
  const T = GL.tcv || (GL.tcv = document.createElement('canvas')); if (T.width !== W || T.height !== h) { T.width = W; T.height = h; } const t = T.getContext('2d');
  t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.filter = 'none'; t.clearRect(0, 0, W, h); t.drawImage(B, 0, 0);
  for (let i = 0; i < 7; i++) { if (R() > 0.75*k + 0.1) continue; const yy = by + R()*bh, hb = (8 + R()*34)*sc, dx = (R() - 0.5)*46*sc*k;
    t.clearRect(bx - 40*sc, yy, bw + 80*sc, hb); t.globalAlpha = 1; t.drawImage(B, bx - 40*sc, yy, bw + 80*sc, hb, bx - 40*sc + dx, yy, bw + 80*sc, hb);   /* slices of him, shoved sideways */
    t.globalCompositeOperation = 'screen'; t.globalAlpha = 0.3*k; t.filter = 'sepia(1) hue-rotate(300deg) saturate(8)'; t.drawImage(B, bx - 40*sc, yy, bw + 80*sc, hb, bx - 40*sc + dx - 4*sc, yy, bw + 80*sc, hb); t.filter = 'sepia(1) hue-rotate(150deg) saturate(8)'; t.drawImage(B, bx - 40*sc, yy, bw + 80*sc, hb, bx - 40*sc + dx + 4*sc, yy, bw + 80*sc, hb); t.filter = 'none'; t.globalCompositeOperation = 'source-over'; }   /* red / cyan fringe */
  for (let i = 0; i < 6; i++) { if (R() > k) continue; const s0 = (10 + R()*22)*sc, sx = bx + R()*(bw - s0), sy = by + R()*(bh - s0); t.globalAlpha = 0.9; t.drawImage(B, sx, sy, s0, s0, sx + (R() - 0.5)*40*sc, sy + (R() - 0.5)*12*sc, s0, s0); }   /* blocks knocked out of place */
  t.globalCompositeOperation = 'source-atop'; t.globalAlpha = 0.14*k; t.fillStyle = '#000'; for (let yy = by; yy < by + bh; yy += 4*sc) t.fillRect(bx - 40*sc, yy, bw + 80*sc, 1.5*sc);   /* scanlines, only on him */
  if (R() < 0.3*k) { t.globalAlpha = 0.35; t.fillStyle = '#fff'; t.fillRect(bx - 40*sc, by + R()*bh, bw + 80*sc, 2*sc); }
  t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1;
  x.save(); if (!H) { x.beginPath(); x.rect(bx - 40*sc, by, bw + 80*sc, bh); x.clip(); } x.drawImage(T, 0, 0); x.restore(); }

/* ---- Nov 26: World Bend (style 4). Space bends toward the Scammer like a lens (colors split at the edges), then a shockwave ring
   bursts out of him; inside the ring the world is the hologram. It hums for a beat, then the ring collapses back into him and space snaps straight.
   Drawn with WebGL on its own sheet: the live game frame (characters left out) is bent, and Naje, the Scammer and the brackets go on top, unbent. ---- */
const BEND = {IN: 0.9, HOLD: 0.4, OUT: 0.7, D: 2.0,   /* Nov 26: shockwave 0.9 s, hold 0.4 s, snap back 0.7 s */ c: null, g: null, pr: null, tP: null, tH: null, U: {}};
function bendInit(){ if (BEND.g) return true; if (BEND.g === false) return false;   /* Nov 26 rebuild: the shards are real 3D pieces of geometry now (cut once when the glitch starts), so each frame is almost free to draw: smooth on a phone */
  try { const c = document.createElement('canvas'), g = c.getContext('webgl', {premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: true, depth: true}); if (!g) { BEND.g = false; return false; }
    const VS = `attribute vec2 aP,aC;attribute vec4 aR;attribute float aE;uniform vec2 uC;uniform float uA,uRad,uT,uSide;
varying vec2 vUV,vL;varying vec3 vN;varying float vE,vP,vId,vDep,vR;
void main(){float rs=max(length(aC),1e-4);vR=length(aP);float grow=.55+.45*clamp(uT/1.3,0.,1.),tm=uT*.55;
 float p=smoothstep(0.,.4,uRad-rs)*grow;vec2 cd=aC/rs;float rm=min(rs,.42);
 vec2 d=(cd*(.10+.24*aR.x)+vec2(-cd.y,cd.x)*(aR.y-.5)*.34)*rm*p+rm*.035*p*vec2(sin(tm+aR.z*20.),cos(tm*.8+aR.w*20.));
 float z=(aR.w-.42)*p,ps=1.+z*.5;
 float ax=((aR.x-.5)*1.7+.2*sin(tm+aR.y*30.))*p,ay=((aR.z-.5)*1.7+.2*cos(tm*.9+aR.x*30.))*p,az=(aR.y-.5)*.8*p;
 vec3 en=normalize(vec3(sin(ay),sin(ax),cos(ax)*cos(ay)));vec3 ex=vec3(cos(az),sin(az),0.);ex=normalize(ex-en*dot(ex,en));vec3 ey=cross(en,ex);
 float pp=smoothstep(0.,.2,p);vec2 lp=(aP-aC)*(1.+.008*(1.-pp));vec3 wp=lp.x*ex+lp.y*ey;
 vec2 sp=aC+d+wp.xy*ps*(1.+wp.z*.6)-en.xy*.016*pp*uSide;
 vec2 uv=uC+vec2(sp.x/uA,sp.y);
 gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,clamp(-(z+wp.z*.3)*.5+.004*uSide,-.95,.95),1.);
 vUV=uC+vec2(aP.x/uA,aP.y)+vec2(en.x/uA,en.y)*.05*pp;vL=lp;vN=en;vE=aE;vP=pp;vId=aR.y*7.+aR.w;vDep=z;}`;
    const FS = `precision highp float;uniform sampler2D uP;uniform float uT,uSide,uKick,uRad;
varying vec2 vUV,vL;varying vec3 vN;varying float vE,vP,vId,vDep,vR;
void main(){vec3 n=normalize(vN),L=normalize(vec3(-.4,-.7,.6));float lit=dot(n,L);
 if(uSide>.5){gl_FragColor=vec4(mix(vec3(.30,.62,.60),vec3(.85,1.,.97),clamp(.5+lit*.9,0.,1.))*clamp(.75+.4*vDep,.4,1.),1.);return;}
 vec2 dsp=n.xy*.007*vP+vec2(uKick*.012,0.);
 vec3 c=vec3(texture2D(uP,vUV+dsp).r,texture2D(uP,vUV).g,texture2D(uP,vUV-dsp).b);
 c*=mix(1.,clamp(1.+.9*(lit-L.z),.45,1.15)*clamp(1.+.55*vDep,.6,1.08),vP);
 float spec=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),60.)*.14;float glare=pow(max(0.,sin(dot(vL,vec2(.7,-.7))*9.+vId*20.+uT*1.3)),34.)*.3;
 c+=vec3(1.)*(spec+glare)*vP;
 float bev=1.-smoothstep(0.,.011,vE);float hl=dot(normalize(vL+1e-5),normalize(L.xy));
 c=mix(c,vec3(.62,.9,.86),bev*.3*vP);c+=vec3(1.)*bev*(.18+max(0.,hl)*.6)*vP;c*=1.-bev*max(0.,-hl)*.3*vP;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
    const sh = (t, src) => { const o = g.createShader(t); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error('link'); g.useProgram(pr);
    BEND.bf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, BEND.bf); const S9 = 36; for (const [n, sz, off] of [['aP', 2, 0], ['aC', 2, 8], ['aR', 4, 16], ['aE', 1, 32]]) { const l = g.getAttribLocation(pr, n); if (l >= 0) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, sz, g.FLOAT, false, S9, off); } }
    const t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); BEND.tP = t;
    for (const n of ['uP', 'uC', 'uA', 'uRad', 'uT', 'uSide', 'uKick']) BEND.U[n] = g.getUniformLocation(pr, n);
    BEND.L1 = [['aP', 2, 0], ['aC', 2, 8], ['aR', 4, 16], ['aE', 1, 32]].map(([n, sz, off]) => [g.getAttribLocation(pr, n), sz, off]);
    const VW = `attribute vec2 aP,aC,aC2,aQ;attribute vec4 aR,aR2,aW;uniform vec2 uC;uniform float uA,uRad,uT;varying float vS,vR,vE,vK,vSd;
vec3 xf(vec2 P,vec2 C,vec4 Rr){float rs=max(length(C),1e-4);float grow=.55+.45*clamp(uT/1.3,0.,1.),tm=uT*.55;
 float p=smoothstep(0.,.4,uRad-rs)*grow;vec2 cd=C/rs;float rm=min(rs,.42);
 vec2 d=(cd*(.03+.075*Rr.x)+vec2(-cd.y,cd.x)*(Rr.y-.5)*.11)*rm*p+rm*.014*p*vec2(sin(tm+Rr.z*20.),cos(tm*.8+Rr.w*20.));
 float z=(Rr.w-.42)*p*.5,ps=1.+z*.5;
 float ax=((Rr.x-.5)*.95+.12*sin(tm+Rr.y*30.))*p,ay=((Rr.z-.5)*.95+.12*cos(tm*.9+Rr.x*30.))*p,az=(Rr.y-.5)*.3*p;
 vec3 en=normalize(vec3(sin(ay),sin(ax),cos(ax)*cos(ay)));vec3 ex=vec3(cos(az),sin(az),0.);ex=normalize(ex-en*dot(ex,en));vec3 ey=cross(en,ex);
 vec2 lp=P-C;vec3 wp=lp.x*ex+lp.y*ey;return vec3(C+d+wp.xy*ps*(1.+wp.z*.6),smoothstep(0.,.2,p));}
vec2 jit(vec2 P,float sd){float tt=floor(uT*22.);return fract(sin(vec2(dot(P,vec2(127.1,311.7))+tt*1.31+sd*7.3,dot(P,vec2(269.5,183.3))+tt*2.17+sd*3.1))*43758.5453)-.5;}
void main(){vec3 a1=xf(aP,aC,aR),b1=xf(aP,aC2,aR2),a2=xf(aQ,aC,aR),b2=xf(aQ,aC2,aR2);float k=max(max(a1.z,b1.z),max(a2.z,b2.z));float amp=(aW.x<.5?.014:.034)*k;
 vec2 p1=mix(a1.xy,b1.xy,.5)+jit(aP,aW.x)*amp,p2=mix(a2.xy,b2.xy,.5)+jit(aQ,aW.x)*amp;vec2 dir=(p2-p1)*(aW.w<.5?1.:-1.);float l=length(dir);dir=l>1e-5?dir/l:vec2(1.,0.);
 vec2 sp=p1+vec2(-dir.y,dir.x)*aW.z*(aW.x<.5?.022:.013);vec2 uv=uC+vec2(sp.x/uA,sp.y);gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
 vS=aW.z;vR=length(aP);vE=aW.y;vK=k;vSd=aW.x;}`;
    const FW = `precision highp float;uniform float uT,uRad;varying float vS,vR,vE,vK,vSd;
void main(){float d=abs(vS);float core=exp(-d*d*110.),halo=exp(-d*d*7.)*.4;
 float f=fract(uT*1.7-vR*1.3+vE*.12),surge=pow(1.-f,4.);float front=exp(-pow((uRad-vR)/.2,2.));float on=smoothstep(.06,-.04,vR-uRad);
 float fl=fract(sin(vE*91.7+floor(uT*24.)*13.1)*43758.5453);float flick=.5+.5*fl;
 float I=(.5+1.3*surge+1.7*front)*flick*vK*on;if(vSd>.5)I*=step(.45,fl)*.7;
 gl_FragColor=vec4(vec3(1.)*core*I+vec3(.28,.55,1.)*halo*I+vec3(.5,.3,1.)*halo*.3*I,1.);}`;
    const pr2 = g.createProgram(); g.attachShader(pr2, sh(g.VERTEX_SHADER, VW)); g.attachShader(pr2, sh(g.FRAGMENT_SHADER, FW)); g.linkProgram(pr2); if (!g.getProgramParameter(pr2, g.LINK_STATUS)) throw new Error('link2');
    BEND.pr2 = pr2; BEND.bf2 = g.createBuffer(); BEND.U2 = {}; BEND.webOn = false; /* (electric current switched off Nov 26, at the user's request) */ for (const n of ['uC', 'uA', 'uRad', 'uT']) BEND.U2[n] = g.getUniformLocation(pr2, n);
    BEND.L2 = [['aP', 2, 0], ['aC', 2, 8], ['aR', 4, 16], ['aC2', 2, 32], ['aR2', 4, 40], ['aQ', 2, 56], ['aW', 4, 64]].map(([n, sz, off]) => [g.getAttribLocation(pr2, n), sz, off]);   /* Nov 26: the glowing web strung between the shards */
    g.useProgram(pr);
    g.uniform1i(BEND.U.uP, 0); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.clearColor(0, 0, 0, 1); BEND.c = c; BEND.g = g; BEND.pr = pr; return true;
  } catch (e) { BEND.g = false; return false; } }
function shardGeo(A, cu, cv2){   /* cuts the screen into glass shards radiating from the customer (small crushed pieces at the impact point, big ones farther out) and strings a web of light across every crack */
  const NA = 7, KR = 1.15, SEG = Math.PI*2/NA, sites = [], out = [], cells = [], x0 = -cu*A - 0.02, x1 = (1 - cu)*A + 0.02, y0 = -cv2 - 0.02, y1 = 1 - cv2 + 0.02;
  for (let ny = -3; ny <= 2; ny++) for (let nx = 0; nx < NA; nx++) { const a = (nx + 0.15 + 0.7*Math.random())*SEG, r = Math.exp((ny + 0.15 + 0.7*Math.random())/KR); sites.push([r*Math.cos(a), r*Math.sin(a)]); }
  let n = 0;
  sites.forEach((s, si) => { let poly = [[x0, y0, -1], [x1, y0, -1], [x1, y1, -1], [x0, y1, -1]];   /* each corner also remembers which neighbour made the edge that starts there */
    sites.forEach((o, oi) => { if (o === s || poly.length < 3) return; const dx = o[0] - s[0], dy = o[1] - s[1], mx = (o[0] + s[0])/2, my = (o[1] + s[1])/2, f = q => (q[0] - mx)*dx + (q[1] - my)*dy, np = [];
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b); if (fa <= 0) np.push(a); if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { const t = fa/(fa - fb); np.push([a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, fa < 0 ? oi : a[2]]); } } poly = np; });
    if (poly.length < 3) { cells.push(null); return; } let cx = 0, cy = 0; for (const q of poly) { cx += q[0]; cy += q[1]; } cx /= poly.length; cy /= poly.length;
    const R4 = [Math.random(), Math.random(), Math.random(), Math.random()]; cells.push({poly, cx, cy, R4});
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1], el = Math.hypot(ex, ey) || 1, dist = Math.abs((cx - a[0])*ey - (cy - a[1])*ex)/el;
      out.push(cx, cy, cx, cy, ...R4, dist, a[0], a[1], cx, cy, ...R4, 0, b[0], b[1], cx, cy, ...R4, 0); n += 3; } });
  const web = []; let wn = 0;   /* Nov 26: a jagged bolt of electricity laid along every crack (a bright one and a wilder, flickering thin one) */
  const seg = (ca, cb, P, Q, sd, er) => { for (const [e, side] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1]]) { const X = e ? Q : P, Y = e ? P : Q; web.push(X[0], X[1], ca.cx, ca.cy, ...ca.R4, cb.cx, cb.cy, ...cb.R4, Y[0], Y[1], sd, er, e ? -side : side, e); wn++; } };
  cells.forEach((ca, si) => { if (!ca) return; const pl = ca.poly; for (let i = 0; i < pl.length; i++) { const a = pl[i], b = pl[(i + 1) % pl.length], oi = a[2]; if (oi <= si || !cells[oi]) continue; const cb = cells[oi], el = Math.hypot(b[0] - a[0], b[1] - a[1]); if (el < 0.006) continue;
      const K = Math.max(1, Math.min(40, Math.round(el/0.024))), er = Math.random(), pts = []; for (let q = 0; q <= K; q++) { const t = q/K; pts.push([a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t]); }
      for (const sd of [0, 1]) for (let q = 0; q < K; q++) seg(ca, cb, pts[q], pts[q + 1], sd, er); } });
  return {data: new Float32Array(out), n, web: new Float32Array(web), wn}; }
function bendGL(src, gw, gh, t, cu, cv2){   /* one frame of the shatter: the live picture goes onto the shards */
  const g = BEND.g, c = BEND.c; if (c.width !== gw || c.height !== gh) { c.width = gw; c.height = gh; } g.viewport(0, 0, gw, gh);
  if (!GL.geo) { GL.geo = shardGeo(gw/gh, cu, cv2); g.bindBuffer(g.ARRAY_BUFFER, BEND.bf); g.bufferData(g.ARRAY_BUFFER, GL.geo.data, g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, BEND.bf2); g.bufferData(g.ARRAY_BUFFER, GL.geo.web, g.STATIC_DRAW); }
  const bindA = (bf, L, st) => { g.bindBuffer(g.ARRAY_BUFFER, bf); for (const [l, sz, off] of L) if (l >= 0) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, sz, g.FLOAT, false, st, off); } };
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, BEND.tP); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
  const pIn = Math.min(1, t/BEND.IN), pOut = Math.max(0, Math.min(1, (t - BEND.IN - BEND.HOLD)/BEND.OUT)), s3 = v => { v = Math.max(0, Math.min(1, v)); return v*v*(3 - 2*v); };
  const rad = pOut > 0 ? (1 - s3(pOut))*1.7 : s3((pIn - 0.25)/0.75)*1.7;
  g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
  g.useProgram(BEND.pr); bindA(BEND.bf, BEND.L1, 36);
  g.uniform2f(BEND.U.uC, cu, cv2); g.uniform1f(BEND.U.uA, gw/gh); g.uniform1f(BEND.U.uT, t); g.uniform1f(BEND.U.uRad, rad); g.uniform1f(BEND.U.uKick, pOut > 0 ? Math.exp(-pOut*9) : 0);
  g.uniform1f(BEND.U.uSide, 0); g.drawArrays(g.TRIANGLES, 0, GL.geo.n); g.uniform1f(BEND.U.uSide, 1); g.drawArrays(g.TRIANGLES, 0, GL.geo.n);
  if (BEND.webOn && GL.geo.wn) { g.useProgram(BEND.pr2); bindA(BEND.bf2, BEND.L2, 80); g.uniform2f(BEND.U2.uC, cu, cv2); g.uniform1f(BEND.U2.uA, gw/gh); g.uniform1f(BEND.U2.uT, t); g.uniform1f(BEND.U2.uRad, rad); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.TRIANGLES, 0, GL.geo.wn); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); }   /* the electricity is drawn last, on top, so its glow spills over the glass */ }
/* Dec 1: shrinking a picture 5-8x in one go skips most of its pixels (blocky, crawling edges on iPhone). Halve it step by step first, so the soft halo and blur stay smooth. */
const GLH = {};
function glHalf(src, n, key){ let cur = src; for (let i = 0; i < n; i++) { const id = key + i, c = GLH[id] || (GLH[id] = document.createElement('canvas')), w = Math.max(1, Math.round(cur.width/2)), h = Math.max(1, Math.round(cur.height/2)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.drawImage(cur, 0, 0, w, h); cur = c; } return cur; }
function bendDraw(x, u, k, R, sc, bx, by, bw, bh){
  const W = x.canvas.width, h = x.canvas.height, now = performance.now(), A = GL.lay[0], B = GL.lay[1], c = BEND.c;
  const gq = Math.min(1, Math.sqrt((window.__NEW ? 0.8e6 : 1.3e6)/(W*h))),   /* Dec 1 (18:30, editor version): half the pixels through the 3D bend each frame (it cost 15-36 ms a frame on the phone) */ gw = Math.max(2, Math.round(W*gq)), gh = Math.max(2, Math.round(h*gq));   /* drawn on a lighter sheet and stretched to fit */
  const t = u*BEND.D, zNow = (GZ && GZ.z) || 1, snapNow = t >= BEND.IN + BEND.HOLD;
  const pc = GL.pcv || (GL.pcv = document.createElement('canvas')); if (pc.width !== gw || pc.height !== gh) { pc.width = gw; pc.height = gh; } const px2 = pc.getContext('2d'); px2.imageSmoothingEnabled = true; px2.drawImage(cv, 0, 0, gw, gh);   /* the live frame, without the characters */
  if (snapNow && !GL.snapK) { GL.snapK = now; if (window.__skfx) window.__skfx.play('gsnap'); }   /* the snap back hits like a punch */
  const pIn = Math.min(1, t/BEND.IN), pOut = Math.max(0, Math.min(1, (t - BEND.IN - BEND.HOLD)/BEND.OUT));
  bendGL(pc, gw, gh, t, GL.cx/W, (GL.gy - GL.h*0.5*sc)/h);
  x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, W, h); GL.live = true;
  const gE = Math.min(1, pIn*1.3)*(1 - pOut);   /* how deep into the glitch we are */
  if (A && gE > 0.01) { const hq = GL.hq || (GL.hq = document.createElement('canvas')), hw2 = Math.max(1, Math.round(W/8)), hh2 = Math.max(1, Math.round(h/8)); if (hq.width !== hw2 || hq.height !== hh2) { hq.width = hw2; hq.height = hh2; } const f = hq.getContext('2d');
    f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, hw2, hh2); f.imageSmoothingEnabled = true; f.drawImage(window.__NEW ? glHalf(A, 2, 'h') : A, 0, 0, hw2, hh2); f.globalCompositeOperation = 'source-in'; f.fillStyle = '#5fe8ff'; f.fillRect(0, 0, hw2, hh2); f.globalCompositeOperation = 'source-over';
    x.save(); x.globalCompositeOperation = 'lighter'; x.imageSmoothingEnabled = true; x.globalAlpha = 0.9*gE; x.drawImage(hq, 0, 0, W, h); x.restore(); }   /* a soft cyan halo around Naje (a tiny tinted copy stretched up: cheap to draw) */
  if (A) x.drawImage(A, 0, 0); if (GL.lay[2]) x.drawImage(GL.lay[2], 0, 0);   /* Naje and the brackets stay themselves, on top */
  const late = t >= BEND.IN; GL.late = late;   /* Nov 26: from the hologram hold on, he stays glitched and blurred until he transforms */
  if (B) { const kk = late ? 0.9 : k*0.8; if (late) { const q = GL.bq || (GL.bq = document.createElement('canvas')), qw = Math.max(1, Math.round(W/5)), qh = Math.max(1, Math.round(h/5)); if (q.width !== qw || q.height !== qh) { q.width = qw; q.height = qh; } const qx = q.getContext('2d'); qx.clearRect(0, 0, qw, qh); qx.imageSmoothingEnabled = true; qx.drawImage(window.__NEW ? glHalf(B, 1, 'b') : B, 0, 0, qw, qh); x.save(); x.imageSmoothingEnabled = true; x.globalAlpha = 0.55; x.drawImage(B, 0, 0); x.globalAlpha = 0.85; x.drawImage(q, 0, 0, W, h); x.restore(); } else x.drawImage(B, 0, 0);   /* Nov 26: blur that also works on iPhone (Safari ignores canvas filters): shrink him and stretch him back */
    const T = GL.tcv || (GL.tcv = document.createElement('canvas')); if (T.width !== W || T.height !== h) { T.width = W; T.height = h; } const tt = T.getContext('2d');
    tt.globalCompositeOperation = 'source-over'; tt.globalAlpha = 1; tt.filter = 'none'; tt.clearRect(0, 0, W, h);
    for (let i = 0; i < (late ? 7 : 5); i++) { if (R() > 0.6*kk + 0.05) continue; const yy = by + R()*bh, hb = (8 + R()*30)*sc, dx = (R() - 0.5)*40*sc*kk;   /* a few slices of him shoved sideways, with a red / cyan fringe */
      tt.globalAlpha = 1; tt.drawImage(B, bx - 40*sc, yy, bw + 80*sc, hb, bx - 40*sc + dx, yy, bw + 80*sc, hb);
      tt.globalCompositeOperation = 'screen'; tt.globalAlpha = 0.3*kk; tt.filter = 'sepia(1) hue-rotate(300deg) saturate(8)'; tt.drawImage(B, bx - 40*sc, yy, bw + 80*sc, hb, bx - 40*sc + dx - 4*sc, yy, bw + 80*sc, hb); tt.filter = 'sepia(1) hue-rotate(150deg) saturate(8)'; tt.drawImage(B, bx - 40*sc, yy, bw + 80*sc, hb, bx - 40*sc + dx + 4*sc, yy, bw + 80*sc, hb); tt.filter = 'none'; tt.globalCompositeOperation = 'source-over'; }
    x.drawImage(T, 0, 0); }
  if (GL.snapK) { const fq = (now - GL.snapK)/140; if (fq < 1) { x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 0.85*(1 - fq)*(1 - fq); x.fillStyle = '#fff'; x.fillRect(0, 0, W, h); x.restore(); } } }   /* a one-beat white flash as the world snaps back */
window.__glitch = s => glitchStart(s);
let BSQ = null, BQ_RED = 0;
let BQ_GY = {t: -1, y: GROUND_Y - 420};
function bqGaugeY(){ if (BQ_GY.t === TT) return BQ_GY.y; BQ_GY.t = TT; const h = document.getElementById('chHud'), c = cv.getBoundingClientRect(); if (h && c.height) { const r = h.getBoundingClientRect(); if (r.height) BQ_GY.y = (r.bottom - c.top)*(cv.height/c.height)/VIEW.scale - VIEW.top; } return BQ_GY.y; }   /* the bottom of the distance gauge, in world units */
const bqHeadRaw = () => Math.min(GROUND_Y - 220, bqGaugeY() + 62), bqHeadFloat = () => bqHeadRaw() + (CHS.on && CHS.mode === 'float' ? (CHS.hOff || 0) : 0) + Math.sin(TT*2.2)*5;   /* where his head rides while he floats: just under the distance gauge (Nov 25: unless Naje has bounced up close beside him, then he comes down to meet him) */   /* Nov 25: in the close-up he stays at the height he was floating at */   /* where his head rides while he floats: just under the distance gauge */
const bqK = k => BQ_S*(BQM[k].k || 1)/BQ_UP;   /* on-screen scale of a pose: BQ_S makes him tower over Naje, and each frame's own k evens out the head size so he never changes size between frames */
const bqHeadStand = () => GROUND_Y + 2 - (BQM.s2.bot - BQM.s2.hy)*bqK('s2');
function bqStep(t){ let a = 0; for (let i = 0; i < BQ_STEPS.length; i++) { const d = BQ_STEPS[i][1]; if (t < a + d || i === BQ_STEPS.length - 1) return {i, k: BQ_STEPS[i][0], u: d ? Math.min(1, (t - a)/d) : 0, lt: t - a}; a += d; } }
function bqKnock(){ const C = CHS; S.shake = Math.max(S.shake || 0, 0.35); if (S.skate) bail(); C.knock = {t: 0, v: -1500, edge: (VIEW.cam ?? S.camX ?? S.x) - 230}; C.knockCam = S.camX; C.offHold = 1; C.away = 1; S.flailT = S.t + 0.95; S.face = 1;   /* Nov 26: thrown clean off the left side, arms and legs flung out in front (the Golem-slam flail), and he stays out of control until he runs back in */   /* the Scammer slams into the street */
  S.vy = -520; S.gnd = false; S.plat = null; S.hurt = 1; S.vx = 0; keys.l = keys.r = keys.run = keys.duck = false;
  for (let i = 0; i < 26; i++) fx.push({k: 'dust', x: C.sx + (Math.random() - .5)*120, y: GROUND_Y - 6, vx: (Math.random() - .5)*700, vy: -Math.random()*320, t: 0, r: 4 + Math.random()*7}); }
/* ---- take-off impact styles (Nov 20, for comparing): 0 = the original rings; 1 = crater launch: the sidewalk caves in under him, chunks of
   concrete fly up and rain down, a dust cloud rolls out; 2 = sonic boom: a beat after lift-off a vapor cone and ring pop around him with a delayed boom shake ---- */
let TK_STYLE = 0, TK = null;
function tkDraw(cam, viewW){ const T = TK; if (!T || T.st === 0) return; const now = performance.now();
  if (BSQ && BSQ.tk === T) T.e = Math.max(0, BSQ.t - T.b0); else T.e += Math.min(0.05, (now - T.last)/1000); T.last = now; const e = T.e;
  if (e > 6) { TK = null; return; }
  const gy = GROUND_Y + 2;
  if (T.st === 1) { const cx = T.wx - cam; if (cx < -400 || cx > viewW + 400) return;
    const op = e < 4.5 ? 1 : 1 - (e - 4.5)/1.5, R = 150*Math.min(1, e/0.08);
    ctx.save(); ctx.globalAlpha = op;   /* the dent in the sidewalk */
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(14,12,16,.97)'); g.addColorStop(0.5, 'rgba(30,26,30,.92)'); g.addColorStop(0.78, 'rgba(70,64,62,.55)'); g.addColorStop(1, 'rgba(90,84,80,0)');
    ctx.save(); ctx.translate(cx, gy + 4); ctx.scale(1, 0.26); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = 'rgba(232,226,214,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R*0.62, 3.4, 6.0); ctx.stroke(); ctx.restore();   /* a pale broken lip along the back of the dent */
    ctx.strokeStyle = 'rgba(14,12,16,.9)'; ctx.lineCap = 'round';   /* cracks running out from it */
    for (let i = 0; i < 9; i++) { const a = (i/9)*6.2832 + hash(i*3.3)*0.5, L1 = (R*0.55 + hash(i*1.9)*R*0.9)*Math.min(1, e/0.12); ctx.lineWidth = 3.6 - i%3*0.8;
      ctx.beginPath(); let px = cx + Math.cos(a)*R*0.3, py = gy + Math.sin(a)*R*0.3*0.22; ctx.moveTo(px, py);
      for (let j = 1; j <= 3; j++) { const aa = a + (hash(i*7.1 + j)*2 - 1)*0.35, rr = R*0.3 + L1*j/3; px = cx + Math.cos(aa)*rr; py = gy + Math.sin(aa)*rr*0.22; ctx.lineTo(px, py); } ctx.stroke(); }
    ctx.restore();
    for (let i = 0; i < 16; i++) { const v = 480 + hash(i*2.7)*620, a = -1.57 + (hash(i*5.3)*2 - 1)*1.05, vx = Math.cos(a)*v*0.9, vy = Math.sin(a)*v, G = 1500;   /* chunks of concrete thrown up, landing and settling */
      const tLand = (-vy*2)/G, t = Math.min(e, tLand), X = cx + vx*t, Y = gy + vy*t + 0.5*G*t*t, sz = 7 + hash(i*9.9)*14, rot = e*(6 + hash(i)*8)*(i % 2 ? 1 : -1);
      const fade = e < tLand ? 1 : Math.max(0, 1 - (e - tLand)/2.5); if (fade <= 0) continue;
      ctx.save(); ctx.globalAlpha = fade*op; ctx.translate(X, Math.min(gy + 3, Y)); ctx.rotate(e < tLand ? rot : rot*0 + i); ctx.fillStyle = i % 3 ? '#8d8780' : '#6d6862'; ctx.strokeStyle = '#2a2628'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-sz*0.6, -sz*0.4); ctx.lineTo(sz*0.5, -sz*0.55); ctx.lineTo(sz*0.6, sz*0.3); ctx.lineTo(-sz*0.2, sz*0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    for (let i = 0; i < 12; i++) { const dir = i % 2 ? 1 : -1, u = Math.min(1, e/1.4), sp = (110 + hash(i*4.4)*260), X = cx + dir*sp*(1 - Math.pow(1 - u, 2.2))*1.6, Y = gy - 8 - hash(i*6.1)*30 - u*26, r = 26 + u*70 + hash(i)*18, a = 0.6*(1 - u)*op;   /* a dust cloud rolling out both ways */
      if (a <= 0.01) continue; g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(150,138,124,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(150,138,124,0)'); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r*2, r*2); }
    if (e < 0.06 && !T.sh) { T.sh = 1; S.shake = Math.max(S.shake || 0, 0.42); }
    return; }
  if (T.st === 2) { const tb = 0.095, u = e - tb; if (u < 0) return; if (!T.boomed) { T.boomed = true; S.shake = Math.max(S.shake || 0, 0.38); }
    const bx = T.bx - cam, by = T.by; if (u > 1.2) return; const k = Math.min(1, u/0.35);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(T.ang);
    const cone = ctx.createLinearGradient(-260, 0, 30, 0), ca = 0.55*(1 - Math.min(1, u/0.7)); cone.addColorStop(0, 'rgba(230,240,255,0)'); cone.addColorStop(1, `rgba(230,240,255,${ca.toFixed(3)})`);   /* the vapor cone, flaring back behind the point where he broke through */
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(20, 0); ctx.quadraticCurveTo(-60, -95 - 60*k, -260, -150 - 90*k); ctx.lineTo(-260, 150 + 90*k); ctx.quadraticCurveTo(-60, 95 + 60*k, 20, 0); ctx.fill();
    for (const [d, w, a0] of [[0, 9, 0.85], [0.06, 5, 0.5], [0.13, 3, 0.35]]) { const v = u - d; if (v < 0 || v > 0.6) continue; const q = v/0.6, ry = 30 + q*260, rx = ry*0.24, al = a0*(1 - q);   /* the ring of the boom */
      ctx.strokeStyle = `rgba(250,252,255,${al.toFixed(3)})`; ctx.lineWidth = (w*(1 - q) + 1)*1.6; ctx.shadowColor = `rgba(90,110,140,${(al*0.8).toFixed(3)})`; ctx.shadowBlur = 6; ctx.beginPath(); ctx.ellipse(-q*40, 0, rx, ry, 0, 0, 6.2832); ctx.stroke();
      const gg = ctx.createRadialGradient(-q*40, 0, 0, -q*40, 0, ry); gg.addColorStop(0.7, 'rgba(220,234,255,0)'); gg.addColorStop(0.95, `rgba(220,234,255,${(al*0.25).toFixed(3)})`); gg.addColorStop(1, 'rgba(220,234,255,0)'); ctx.fillStyle = gg; ctx.save(); ctx.scale(0.24, 1); ctx.beginPath(); ctx.arc(-q*40/0.24, 0, ry, 0, 6.2832); ctx.fill(); ctx.restore(); }
    if (u < 0.08) { const fl = 1 - u/0.08, g = ctx.createRadialGradient(0, 0, 0, 0, 0, 120); g.addColorStop(0, `rgba(255,255,255,${(0.8*fl).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(-120, -120, 240, 240); }
    ctx.restore(); } }
function bsqStart(){ TK = null; ZAP = []; STORM.go = true; if (ST_WORLDS.includes(L.theme || 'day')) { stScmSwap(true); for (const ck of (THEME.crowd || [])) if (img[ck]) img[ck].__stHide = true; if (img.fore) img.fore.__stHide = true;   /* Chapel's overhanging branches clear away for the chase */ } BSQ = {t: 0, x: CUST ? CUST.x : S.x + 260, last: -1}; CUST = null; S.vx = 0; S.end = null; keys.l = keys.r = keys.run = keys.duck = false; CHS.sx = BSQ.x; CHS.dist = BSQ.x - S.x; }
function bsqUpdate(dt){ if (!BSQ) return; const C = CHS; BSQ.t += dt; if (window.__bqHold != null) BSQ.t = window.__bqHold; const s = bqStep(BSQ.t); C.sx = BSQ.x; C.dist = BSQ.x - S.x;
  keys.l = keys.r = keys.run = keys.duck = false; S.vx = 0; FACE_OVR = (BQ_NAJE[s.k] ?? -1) >= 0 ? (BQ_NAJE[s.k] === 3 ? 'h_fierce' : 'h_shock') : null;   /* shocked, then angry once he's braced in the crouch */
  if (C.knock) { const k = C.knock; k.t += dt; if (S.x > k.edge) S.x = Math.max(k.edge, S.x + k.v*dt); k.v *= Math.pow(0.25, dt); if (k.v > -420) k.v = -420; S.maxX = Math.min(S.maxX, S.x); }   /* the launch blast throws Naje back off the left edge */
  if (s.i !== BSQ.last) { BSQ.last = s.i; if (s.k === 't1' && CHS.on) { CHS.dEarly = 1; if (window.__drumGo) window.__drumGo(1.5); } { const X = {t1: 'bxform', s3: 'tsteal', s5: 'bstuff', s8: 'btake'}[s.k];   /* Nov 25 (later): t1 = the new transformation mix (B11, M1, B12, B13, R10, M7, X2, I6 sub kick; X3, X7 and B1 taken out; E9, I14 and C1 at 0%), plus the chase drums starting here 1.5 s into the recording */   /* s5: S6, the jacket move as he stuffs the shoes inside */   /* s3: T2, timed to the two glows */ if (X) if (window.__skfx) window.__skfx.play(X);  }   /* + L10 swelling under the whole change */   /* X4+X5, then X3, X2, X1 snap in one at a time; T3+T6 on take-off */ if (s.k[0] === 't' && s.i > 0) S.shake = Math.max(S.shake || 0, 0.05); if (s.k === 's4') S.shake = Math.max(S.shake || 0, 0.04); if (s.k === 's8') { C.launched = 1; S.shake = Math.max(S.shake || 0, 0.32); C.backX = S.x; C.knock = {t: 0, v: -1500, edge: (S.camX ?? S.x) - 140}; C.knockCam = S.camX; S.vy = -420; S.gnd = false; S.plat = null; S.hurt = 1; for (let i = 0; i < 22; i++) fx.push({k: 'dust', x: BSQ.x + (Math.random() - .5)*90, y: GROUND_Y - 4, vx: (Math.random() - .5)*900, vy: -Math.random()*260, t: 0, r: 4 + Math.random()*8}); } }   /* each snap of the transformation lands with a jolt */
  if (s.k === 's3') { KICK_GLOW = ss(Math.min(1, s.u/0.35)); KICK_HIDE = ss(Math.max(0, Math.min(1, (s.u - 0.35)/0.35))); }   /* the pair on Naje's hip lights up and fades away... */
  else if (BQ_STEPS.findIndex(q => q[0] === s.k) > BQ_STEPS.findIndex(q => q[0] === 's3')) { KICK_HIDE = 1; KICK_GLOW = 0; }
  if (s.k === 'go') {   /* he's gone: Naje is free, a board floats in the next screen over, and the Scammer hovers up past it */
    BSQ = null; FACE_OVR = null; C.st = 'wait'; C.t = 0; C.mode = 'float'; C.mT = 0; C.said = 0; C.noAuto = 1;
    const gb = gaps.find(q => q.skate && q.skate.ramp - 900 > S.x); if (gb) { gb.skate.got = false; gb.skate.board = (C.backX || S.x) + viewWNow*1.05; }
    C.pinW = (C.backX || S.x) + viewWNow*(2.12 + 1 - (S.lead || 0.3)); C.sx = C.pinW;   /* Naje has to cover 2.5 screens from where he stood before the Scammer comes into view */ C.dist = C.sx - S.x; } }   /* move him off-screen right away, so he can't flash back into view where he took off */
const BQ_WHO = {Russ: 'ru_', Kevin: 'kv_'};   /* each customer has his own frames for the change (same poses and sizes as Ian's, so one set of measurements serves them all); the last frames are shared */
function drawBqT(k, x, a = 1){ const wp = BQ_WHO[L.buyer], im = (wp && img['bq_' + wp + k] && img['bq_' + wp + k].naturalWidth ? img['bq_' + wp + k] : null) || img['bq_' + k], P = BQM[k]; if (!im || !im.naturalWidth || a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  const q = P.sc || BQ_TK; ctx.drawImage(im, x - P.fx*q, GROUND_Y + 3 + (L.standDY || 0) - P.gy*q, P.w*q, P.h*q); ctx.restore(); }   /* sc: he grows frame by frame from Ian's height up to the Scammer's */
function drawBqP(k, x, headY, a = 1){ const im = img['bq_' + k], P = BQM[k]; if (!im || !im.naturalWidth || a <= 0) return; const s = bqK(k);   /* headY null = standing on the street */
  const y0 = headY == null ? GROUND_Y + 2 - P.bot*s : headY - P.hy*s; ctx.save(); ctx.globalAlpha *= a;
  if (BQ_RED > 0.01) { const r = BQ_RED, cx = x - P.hx*s + P.w*s*0.5, cy = y0 + P.h*s*0.5, R = Math.max(P.w, P.h)*s*(0.55 + 0.25*r), fl = 0.85 + 0.15*Math.sin(TT*(14 + 20*r));   /* the load-up: a red aura that swells and burns hotter until he strikes */
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, `rgba(255,40,40,${0.55*r*fl})`); gr.addColorStop(0.5, `rgba(255,20,30,${0.3*r*fl})`); gr.addColorStop(1, 'rgba(255,0,20,0)'); ctx.fillStyle = gr; ctx.fillRect(cx - R, cy - R, R*2, R*2); ctx.restore();
    ctx.shadowColor = `rgba(255,35,45,${Math.min(1, 0.4 + 0.6*r)*fl})`; ctx.shadowBlur = (6 + 26*r)*VIEW.scale; ctx.drawImage(im, x - P.hx*s, y0, P.w*s, P.h*s); if (r > 0.5) ctx.drawImage(im, x - P.hx*s, y0, P.w*s, P.h*s); ctx.shadowBlur = 0; }
  ctx.drawImage(im, x - P.hx*s, y0, P.w*s, P.h*s); ctx.restore(); return {x0: x - P.hx*s, y0}; }
function bqGlow(px, py, r, a){ if (a <= 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(px, py, 0, px, py, r);
  g.addColorStop(0, `rgba(255,255,255,${0.95*a})`); g.addColorStop(0.25, `rgba(${BQ_GLOW},${0.85*a})`); g.addColorStop(1, `rgba(${BQ_GLOW},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); ctx.restore(); }
function bqFlare(px, py, r, a){ if (a <= 0.01) return; bqGlow(px, py, r*1.5, a*0.6); bqGlow(px, py, r, a); bqGlow(px, py, r*0.45, Math.min(1, a*1.3));   /* stacked glows: a wide halo, a bright body, a white-hot core */
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*0.8; ctx.strokeStyle = `rgba(${BQ_GLOW},1)`; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const an = i*Math.PI/4 + TT*1.7, l = r*(0.55 + 0.35*Math.sin(TT*9 + i*1.7)); ctx.beginPath(); ctx.moveTo(px + Math.cos(an)*r*0.18, py + Math.sin(an)*r*0.18); ctx.lineTo(px + Math.cos(an)*l, py + Math.sin(an)*l); ctx.stroke(); } ctx.restore(); }   /* flickering rays */
function bqHeldKicks(fx, fy, a){ const im = img[kicksKey(S.cond)]; if (!im || a <= 0) return; const sw = Math.sin(TT*3.1)*0.14;   /* the pair dangling by its laces from his fist */
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(fx, fy); ctx.rotate(sw); ctx.lineCap = 'round';
  for (const [c, wd] of [['#111', 3.2], ['#efe2cc', 1.6]]) { ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-0.8, 16); ctx.moveTo(2, 0); ctx.lineTo(0.8, 16); ctx.stroke(); }
  drawKicksAt(0, 16, 1); ctx.restore(); }
function drawBsq(cam){ if (!BSQ) return; const s = bqStep(BSQ.t), x = BSQ.x - cam, k = s.k;
  if (k[0] === 't' || k[0] === 'n') return drawBqT(k, x);   /* n..: the transformation in-betweens, drawn just like the T frames */
  if (k === 'x82') { drawBqT('n78', x, 1 - ss(s.u)); drawBqP('s3', x, null, ss(s.u)); return; }   /* the in-between (arm rising, leftovers dissolving) melts into the open hand */   /* Ian's leftovers fade away as he reaches out */
  const wv = (a, b, c) => [a, b, c, b][Math.floor(s.lt/0.11) % 4];   /* standing still, his clothes keep moving: base pose and two wind-blown copies, cycled */
  if (k === 's3') { const P = BQM.s3, o0 = drawBqP(wv('s3', 'wa1', 'wa2'), x, null), sc3 = bqK('s3'), o = {x0: x - P.hx*sc3, y0: GROUND_Y + 2 - P.bot*sc3}, hx = o.x0 + P.px*bqK('s3'), hy = o.y0 + P.py*bqK('s3');
    if (KICK_POS) { const kx = KICK_POS.x - cam, ky = KICK_POS.y, a = KICK_GLOW*(1 - KICK_HIDE*0.9); bqFlare(kx, ky, 70, a); }   /* a burst of light swallows the pair on Naje's hip... */
    const h = ss(Math.max(0, Math.min(1, (s.u - 0.42)/0.3))); bqFlare(hx, hy, 62 + 6*Math.sin(TT*14), h*(1 - 0.3*Math.max(0, (s.u - 0.8)/0.2))); return; }   /* ...and blazes up in his open hand */
  if (k === 'g1') { const P = BQM.s4, sc = bqK('s4'), fx = x - P.hx*sc + P.px*sc, fy = GROUND_Y + 2 - P.bot*sc + P.py*sc; drawBqP('g1', x, null); bqFlare(fx, fy, 56 + 6*Math.sin(TT*14), 0.85); return; }   /* in-between: the hand closing around the light */
  if (k === 's4') { const P = BQM.s4, sc = bqK('s4'), x0 = x - P.hx*sc, y0 = GROUND_Y + 2 - P.bot*sc, fx = x0 + P.px*sc, fy = y0 + P.py*sc + 6;
    bqHeldKicks(fx + 2, fy, ss(Math.min(1, s.lt/0.15))); drawBqP(wv('s4', 'wb1', 'wb2'), x, null); bqFlare(fx, fy - 4, 50, 1 - ss(Math.min(1, s.lt/0.35))); return; }   /* the shoes appear, hanging by their laces behind his fist */
  if (k === 's5') { drawBqP(wv('s5', 'wc1', 'wc2'), x, null); return; }
  if (k === 's7') { const u = s.u, gx = x, gy = GROUND_Y + 2;   /* coiled: power gathers under him for a beat */
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 70); g.addColorStop(0, `rgba(${BQ_GLOW},${0.55*u})`); g.addColorStop(1, `rgba(${BQ_GLOW},0)`); ctx.fillStyle = g; ctx.translate(gx, gy); ctx.scale(1, 0.3); ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.restore();
    drawBqP('s7', x + Math.sin(TT*90)*1.5*u, null); return; }
  if (k === 's8' || k === 'fx') { const T = 0.44, tl = k === 's8' ? s.lt : 0.1 + s.lt, q = Math.min(1, tl/T), h0 = bqHeadStand() + 40, gy = GROUND_Y + 2;   /* the take-off: he rockets up and to the right, flat out from the first frame */
    const pos = u => { const e = u*(0.55 + 0.45*u); return [x + 40 + e*viewWNow*1.25, h0 - e*(h0 + VIEW.top + 320)]; }, pk = q < 0.22 ? 's8' : q < 0.4 ? 'q67' : bqF10(), [px, py] = pos(q);
    if (!BSQ.tk) { const [bx, by] = pos(0.21), [ax, ay] = pos(0.16); BSQ.tk = TK = {st: TK_STYLE, wx: x + cam, b0: BSQ.t - tl, bx: bx + cam, by, ang: Math.atan2(by - ay, bx - ax), e: 0, boomed: false, last: performance.now()}; }   /* Nov 20: trying other take-off impacts (see tkDraw) */
    ctx.save(); ctx.globalCompositeOperation = 'lighter';   /* shockwave rings ripping along the street */
    if (TK_STYLE === 0) for (const d of [0, 0.07]) { const rt = tl - d; if (rt > 0 && rt < 0.4) { const rr = 30 + rt*1300, al = (1 - rt/0.4); ctx.strokeStyle = `rgba(${BQ_GLOW},${0.8*al})`; ctx.lineWidth = 7*al + 1; ctx.beginPath(); ctx.ellipse(x, gy, rr, rr*0.2, 0, 0, 7); ctx.stroke(); } }
    if (tl < 0.16) { const fl = 1 - tl/0.16, g = ctx.createRadialGradient(x, gy, 0, x, gy, 150); g.addColorStop(0, `rgba(255,255,255,${0.9*fl})`); g.addColorStop(0.3, `rgba(${BQ_GLOW},${0.6*fl})`); g.addColorStop(1, `rgba(${BQ_GLOW},0)`); ctx.fillStyle = g; ctx.fillRect(x - 150, gy - 150, 300, 300); }   /* a flash where he kicked off */
    const [tx, ty] = pos(Math.max(0, q - 0.5)), sg = ctx.createLinearGradient(tx, ty + 60, px, py + 60); sg.addColorStop(0, `rgba(${BQ_GLOW},0)`); sg.addColorStop(1, `rgba(${BQ_GLOW},0.75)`);   /* a streak of light dragged behind him */
    ctx.strokeStyle = sg; ctx.lineCap = 'round'; for (const [w, o] of [[30, 0], [10, -34], [8, 30]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tx + o*0.6, ty + 60 + o); ctx.lineTo(px + o*0.6, py + 60 + o); ctx.stroke(); }
    ctx.restore();
    for (let i = 3; i >= 1; i--) { const u = q - i*0.07; if (u > 0) { const [ax, ay] = pos(u); drawBqP(pk, ax, ay, 0.13*(4 - i)); } }   /* after-images */
    drawBqP(pk, px, py); return; }
  if (k === 'go') return;
  drawBqP(k, x, null); }
function drawBqFloat(C, x, a){ const tc = TT % 4.2; let k = tc < 3 ? 'w' + (1 + Math.floor(TT/0.17) % 4) : ['r2', 'r3', 'r3', 'r4', 'r1'][Math.min(4, Math.floor((tc - 3)/0.24))], hy = lerp(bqHeadFloat(), GROUND_Y - (SW.H + 67.9 + SW.air) + 15, CHS.dive || 0), red = 0;   /* swoops down so the top of his head meets the board */
  if (C.mode === 'float') { const t = C.mT - 1.4;
    if (C.st === 'wait' || C.st === 'lost') k = bqF10();   /* (Nov 27: also when he gets away: flat out, off the right side) */   /* still in his flying pose when the screen reaches him (otherwise: the windblown hover loop, w1-w4) */
    else if (C.mT < 0.6) k = bqF10();   /* still flying flat out when you catch up */
    else if (C.mT < 0.75) k = 'i1';   /* in-between: easing out of the dive */
    else if (C.mT < 1.25) k = 'f9';   /* a look back at Naje */
    else if (C.mT < 1.4) k = 'i2';   /* in-between: settling into the hover */
    else if (C.wq && C.wq.diag && C.wq.t > C.wq.warn - 0.15) k = 'i3';   /* Nov 22: wind-up, strike and follow-through now come with each gust */
    else if (C.wLastDiag && C.wAge < 0.45) k = 'f12';
    else if (C.wLastDiag && C.wAge < 0.6) k = 'i4';
    else if (t % 3.5 > 2.6 && t % 3.5 < 2.95) k = Math.floor(t/3.5) % 2 ? 'h14' : 'h13';   /* now and then he flinches */
    else if (t % 3.5 > 2.95 && t % 3.5 < 3.1) k = 'c4';   /* recovering from the flinch back into the hover */
    if (t > 0 && k !== 'h13' && k !== 'h14') red = C.wq && C.wq.diag ? Math.pow(Math.min(1, C.wq.t/C.wq.warn), 1.6) : C.wLastDiag ? (C.wAge < 0.45 ? 1 : Math.max(0, 1 - (C.wAge - 0.45)/0.3)) : 0; }   /* the red glow loads up through the warning and peaks the moment he throws */
  else { const f = C.fT; if (f < BQ_FALL[0]) k = C.hurtK || 'h13'; else if (f < BQ_FALL[1] - 0.1) k = 'h15'; else if (f < BQ_FALL[1] + 0.06) k = 'c1';   /* in-between: uncurling as he tips over */
    else { k = 'h16'; const u = (f - BQ_FALL[1])/(BQ_FALL[2] - BQ_FALL[1]); hy = lerp(hy, GROUND_Y + 2 - (BQM.h16.bot - BQM.h16.hy)*bqK('h16'), u*u); } }   /* hit once too many: he curls up, then drops out of the sky */
  if (k[0] === 'w' || k[0] === 'r') hy += Math.sin(TT*2.3)*2.6;   /* r1-r4: every few seconds he idly turns a little toward the right, then back */   /* the hover bob moves his whole body as one piece (the wind frames are matched head-to-toe, so he never looks stretched) */
  BQ_RED = red; drawBqP(k, x, hy, a); BQ_RED = 0; }
/* the Scammer at the start of the chase: lying flat for 2 s, then up on one knee for 0.7 s, then into the run (which starts from its frame 1) */
const SCM_WAKE = {lay: 1.08, up: 1.49,   /* Nov 25: lying flat cut in half (1.84 s → 0.92 s), then the one-knee pose cut in half (0.58 s → 0.29 s); the in-between frames keep their timing */ lay_: {w: 1043, h: 289, ax: 712.5}, kneel_: {w: 615, h: 592, ax: 498.0}, c2_: {w: 752, h: 353, ax: 513.7}, c3_: {w: 592, h: 515, ax: 485.6}, hr01_: {w: 602, h: 701, ax: 464.6}, hr02_: {w: 628, h: 603, ax: 484.6}, hr03_: {w: 499, h: 692, ax: 408.6}, hr04_: {w: 816, h: 657, ax: 561.9}, hr05_: {w: 831, h: 472, ax: 596.2}, hr06_: {w: 800, h: 461, ax: 608.8}, hr07_: {w: 589, h: 600, ax: 491.5}, hr08_: {w: 740, h: 329, ax: 495.2}, hr09_: {w: 625, h: 476, ax: 509.9}, hr10_: {w: 685, h: 513, ax: 557.0}, hr11_: {w: 762, h: 616, ax: 579.8}};
const SCM_KO = {ko01: [570, 650, 447.2], ko02: [571, 646, 476.4], ko03: [673, 649, 515.5], ko04: [633, 671, 513.5], ko05: [783, 645, 513.5], ko06: [902, 497, 513.5], ko07: [713, 530, 310.5], ko08: [775, 422, 372.5], ko09: [860, 207, 457.5], ko10: [642, 501, 242.5], ko11: [645, 501, 244.5], ko12: [643, 501, 242.5]};   /* the knockout frames (Nov 21): w, h, anchor x in sprite px */
const SCM_STAG = [0.10, 0.09, 0.09, 0.08, 0.07, 0.07, 0.08, 0.09, 0.08, 0.07], SCM_STAG_K = ['hr01', 'hr02', 'hr04', 'hr05', 'hr06', 'hr07', 'hr08', 'hr09', 'hr10', 'hr11'];   /* hr03 (clutching his head) left out, Nov 21 */   /* the hit on the street (Nov 21): head snaps, he buckles, clutches his head, stumbles, trips, rolls over his shoulder and springs back into the run */
const scmStagEnd = () => SCM_STAG.reduce((a, b) => a + b, 0);
function drawScmWake(x, k, a = 1){ const im = img['scm_' + k], P = SCM_WAKE[k + '_']; if (!im || !im.naturalWidth) return false; const w = P.w*SCR.k, h = P.h*SCR.k;
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, x - P.ax*SCR.k, GROUND_Y + 2 - h, w, h); ctx.restore(); return true; }
function drawScmRun(x, a = 1, o = {}){ if (!img.scm_run || !img.scm_run.naturalWidth) return false;
  const tot = R0 => R0.dur.reduce((p, c) => p + c, 0)*R0.loops, has8 = SCR.mix && img.scm_run8 && img.scm_run8.naturalWidth, A = tot(SCR), T0 = Math.max(0, TT - (SCR.t0 || 0)), ms = (T0*1000) % (A + (has8 ? tot(SCR8) : 0));   /* three rounds of the natural run, then two of the cut-down run, over and over */
  const R = ms < A ? SCR : SCR8, im = img[R.im]; let u = (ms < A ? ms : ms - A) % (tot(R)/R.loops), i = 0; while (u >= R.dur[i]) u -= R.dur[i++];
  if (R === SCR && CHS.on) { const at = CHS.atkT; if (at != null && at < 0.45) i = 6 + Math.min(4, Math.floor(at/0.09)); }   /* Nov 22: his attack plays when he throws a gust (frame 9 lets it go) */
  else if (R === SCR && R.atkEvery) { const L = Math.floor(T0*1000/A), ph = L % R.atkEvery; if (ph === R.atkEvery - 1 && i >= 2) i += 4; else if (ph === 0 && L > 0 && i === 0) i = 10; }   /* attack: frames 3-6 of this loop become attack frames 7-10, and frame 1 of the next loop becomes attack frame 11 */
  const sx = (i % R.cols)*R.fw, sy = Math.floor(i/R.cols)*R.fh, w = R.fw*R.k, h = R.fh*R.k, x0 = x - R.ax*R.k, y0 = GROUND_Y + 2 - h - (R === SCR ? 0 : (SCR.lift || 0));
  ctx.save(); ctx.globalAlpha = a;
  if (o.tear > 0) { const n = 5, sh = R.fh/n, seed = Math.floor(TT*40); for (let q = 0; q < n; q++) { const dx = (hash(seed*7 + q*3.1) - 0.5)*30; ctx.drawImage(im, sx, sy + q*sh, R.fw, sh, x0 + dx, y0 + q*sh*R.k, w, sh*R.k); } }
  else ctx.drawImage(im, sx, sy, R.fw, R.fh, x0, y0, w, h);
  if (o.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*o.flash*0.5; ctx.drawImage(im, sx, sy, R.fw, R.fh, x0, y0, w, h); }
  ctx.restore(); return true; }
/* ===== the Scammer's liquid-static road, and the static + small glitches on the Scammer himself ===== */
const SL_PERIOD = SCR.dur[0]*8/1000;   /* seconds between boot landings: one every 8 frames */
let SL_LAST = {n: -1, wx: 0};
const slGlow = (x, a, col = '40,225,255') => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 170); g.addColorStop(0, `rgba(${col},${0.28*a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.translate(x - 80, GROUND_Y + 8); ctx.scale(1.7, 0.12); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); ctx.fill(); ctx.restore(); };
const slStep = () => { const age = (TT % SL_PERIOD); return {age, k: 1 - age/SL_PERIOD}; };   /* time since his last boot landed */
const slSm = (e0, e1, v) => { const t = Math.max(0, Math.min(1, (v - e0)/(e1 - e0))); return t*t*(3 - 2*t); };
/* fine TV static, made once: 8 small sheets of 1px grain with scanlines, colour speckle and the odd bright tear line */
let SN_TILES = null;
function snTiles(){ if (SN_TILES) return SN_TILES; SN_TILES = []; for (let f = 0; f < 8; f++) { const c = document.createElement('canvas'); c.width = 96; c.height = 48; const g = c.getContext('2d'), im = g.createImageData(96, 48), D = im.data;
    for (let y = 0; y < 48; y++) { const tear = hash(f*13.7 + y*3.1) < 0.045, dim = (y & 1) ? 0.72 : 1; for (let xx = 0; xx < 96; xx++) { const i = (y*96 + xx)*4, n = hash(xx*12.9898 + y*78.233 + f*37.719); let v = n < 0.5 ? n*2*70 : 70 + (n - 0.5)*2*185; v = (tear ? 150 + v*0.4 : v)*dim;   /* mostly dark grain with bright white pops */
        const cs = hash(xx*4.1 + y*9.7 + f*5.3); D[i] = cs < 0.05 ? v*0.35 : v; D[i + 1] = cs > 0.95 ? v*0.4 : v; D[i + 2] = Math.min(255, v*1.08 + 6); D[i + 3] = 255; if (cs < 0.05) D[i + 2] = Math.min(255, v + 60); if (cs > 0.95) { D[i] = Math.min(255, v + 70); D[i + 2] = Math.min(255, v + 50); } } }   /* a few cyan and magenta specks */
    for (let i = 0; i < D.length; i += 4) for (let c = 0; c < 3; c++) { const v = D[i + c]; D[i + c] = v < 125 ? v*0.1 : (v - 125)*1.15; }   /* black static: nearly all of it is black or almost-black grain, with a thin scatter of grey and white pops */
    g.putImageData(im, 0, 0); SN_TILES.push(c); } return SN_TILES; }
function snPat(light, stretch = 1){ const fr = Math.floor(TT*30 + 1e-6), p = ctx.createPattern((light ? snGrey() : snTiles())[fr % 8], 'repeat'); try { p.setTransform(new DOMMatrix().scale(stretch, 1).translate(Math.floor(hash(fr*1.7 + (light ? 9 : 0))*96), Math.floor(hash(fr*2.3)*48))); } catch (e) {} return p; }   /* static as a paint: any shape can be filled with it, and the grain reshuffles 30 times a second */
const slSwell = d => 0.5 + 0.5*Math.sin(d*0.012 + TT*2.6);   /* 0 = its normal height (the lowest it ever gets), 1 = swollen to three times as tall. One full swell takes about 2.4 seconds, and it rolls through the stream from front to back */
const slLiftNow = () => (SCR.lift + 5)*(1 + 2*slSwell(0)) - 5;   /* how high his boots are held right now: he rides the swell up and back down */
/* sand: one sheet of fine grains, made once. Warm tan base, every grain its own shade, a few dark and a few glinting ones. It is pinned to the street so the grains don't flicker */
let SAND_TILE = null;
function sandPat(x, wx){ if (!SAND_TILE) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const gg = c.getContext('2d'), im = gg.createImageData(128, 64), D = im.data;
    for (let y = 0; y < 64; y++) for (let xx = 0; xx < 128; xx++) { const i = (y*128 + xx)*4, n = hash(xx*12.9898 + y*78.233 + 3.1), m = hash(xx*3.71 + y*9.13 + 7.7), cl = 0.5 + 0.5*Math.sin(xx*0.21 + y*0.47) * Math.sin(xx*0.09 - y*0.31);   /* n = grain shade, m = rare dark or glinting grain, cl = soft clumps */
      let r = 206 + (n - 0.5)*46 + (cl - 0.5)*18, gr = 168 + (n - 0.5)*40 + (cl - 0.5)*16, b = 112 + (n - 0.5)*34 + (cl - 0.5)*12;
      if (m < 0.06) { r *= 0.55; gr *= 0.52; b *= 0.5; } else if (m > 0.975) { r = 255; gr = 246; b = 214; } else if (m > 0.93) { r += 18; gr += 16; b += 10; }
      D[i] = r; D[i + 1] = gr; D[i + 2] = b; D[i + 3] = 255; }
    gg.putImageData(im, 0, 0); SAND_TILE = c; }
  const p = ctx.createPattern(SAND_TILE, 'repeat'); try { p.setTransform(new DOMMatrix().translate(Math.round(x - wx), 0)); } catch (e) {} return p; }
/* LIQUID SAND, the road the Scammer runs on (it used to be static): one living puddle of black static. A wave crest rolls ahead of him and swallows droplets off the street, each stomp sends a ripple through it, and the whole thing swells up to three times its height and settles back, carrying him with it. */
function drawSlideLiquid(x, wx, a = 1){ const TOP = GROUND_Y + 2 - SCR.lift, BOT = GROUND_Y + 7, H = BOT - TOP, BK = 320, st = slStep(), sn = Math.floor(TT/SL_PERIOD + 1e-6), bx = (SL_LAST.n === sn ? 0 : (SL_LAST = {n: sn, wx: wx + 6}), x + SL_LAST.wx - wx),   /* bx = where on the street his last boot landed, whatever speed the chase is going */
  pat = sandPat(x, wx), F = 88 + 7*Math.sin(TT*Math.PI*2/SL_PERIOD); slGlow(x, a, '235,190,120');
  const surf = d => H*(1 - 0.35*(1 - slSm(-BK*0.8, -60, d))), pts = [];
  for (let d = -BK; d <= F + 0.01; d += 3) { const w = wx + d; let h;
    if (d > 0) h = H*Math.sqrt(Math.max(0, 1 - (d/F)**3)); else { const u = Math.max(0, Math.min(1, (-d - BK*0.72)/(BK*0.28))); h = surf(d)*(1 - u*u); }   /* round nose in front; slumping, then pinching into beads, behind */
    const flat = slSm(-120, -60, d)*(1 - slSm(36, 66, d)); h *= 1 + 2*slSwell(d);   /* the stream swells up to triple height and settles back, over and over */
    const body = Math.min(1, h/6), crest = 6*Math.exp(-(((d - (F - 28))/17)**2)), wv = (1 - flat)*(2.6*Math.sin(w*0.045 + TT*4) + 1.6*Math.sin(w*0.11 - TT*7))*body, rip = -6*st.k*Math.min(1, st.age*8)*Math.exp(-(((Math.abs(x + d - bx) - st.age*170)/13)**2))*body;
    pts.push([x + d, Math.min(BOT, BOT - h - crest*body + wv + rip), h]); }
  const shape = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], BOT); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.lineTo(pts[pts.length - 1][0], BOT); ctx.closePath(); };
  ctx.save();
  ctx.globalAlpha = a; shape(); ctx.fillStyle = '#b48b55'; ctx.fill(); ctx.fillStyle = pat; ctx.fill();
  { ctx.save(); ctx.clip(); const top = BOT - 3*H - 4, sg = ctx.createLinearGradient(0, top, 0, BOT); sg.addColorStop(0, 'rgba(255,236,190,.28)'); sg.addColorStop(0.45, 'rgba(255,236,190,0)'); sg.addColorStop(0.8, 'rgba(90,55,20,.18)'); sg.addColorStop(1, 'rgba(70,40,15,.42)'); ctx.fillStyle = sg; ctx.fillRect(x - BK - 10, top, BK + 220, BOT - top + 2);   /* sunlit on top, shadowed underneath */
    ctx.globalAlpha = a*0.22; ctx.strokeStyle = '#7a5428'; ctx.lineWidth = 1; for (let r = 0; r < 4; r++) { ctx.beginPath(); for (let d = -BK; d <= F; d += 4) { const w = wx + d, yy = BOT - 4 - r*5 + 1.6*Math.sin(w*0.09 + r*1.7); if (d === -BK) ctx.moveTo(x + d, yy); else ctx.lineTo(x + d, yy); } ctx.stroke(); }   /* faint wind ripples in the sand, fixed to the street */
    ctx.restore(); }
  ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const r0 = st.age*200, ry = BOT - H*(1 + 2*slSwell(0))*0.7, rg = ctx.createRadialGradient(bx, ry, Math.max(0, r0 - 30), bx, ry, r0 + 30); rg.addColorStop(0, 'rgba(255,240,205,0)'); rg.addColorStop(0.5, `rgba(255,240,205,${0.8*st.k})`); rg.addColorStop(1, 'rgba(255,240,205,0)'); ctx.fillStyle = rg; ctx.fillRect(x - BK - 20, BOT - 3*H - 30, BK + 200, 3*H + 40); ctx.restore();   /* the stomp's ring of light, inside the liquid only */
  for (const [off, al, lw] of [[0, 0.8, 1.1], [3, 0.22, 1]]) { ctx.beginPath(); let pen = false; for (const p of pts) { if (p[2] < 1.2 + off) { pen = false; continue; } if (pen) ctx.lineTo(p[0], p[1] + off); else ctx.moveTo(p[0], p[1] + off); pen = true; } ctx.globalAlpha = a*al; ctx.lineWidth = lw; ctx.strokeStyle = '#fff3d6'; ctx.lineJoin = 'round'; ctx.stroke(); }   /* wet shine along the skin */
  ctx.globalAlpha = a; for (let j = Math.floor((wx + F - 10)/38); j*38 < wx + F + 72; j++) { const d = j*38 - wx; if (d < F - 6) continue; const u = 1 - (d - F)/70, r = (2 + 4*hash(j*3.3))*u; if (r < 0.6) continue; ctx.beginPath(); ctx.ellipse(x + d, BOT - r*0.7, r*1.6, r, 0, 0, 7); ctx.fillStyle = '#b48b55'; ctx.fill(); ctx.fillStyle = pat; ctx.fill(); ctx.globalAlpha = a*0.6*u; ctx.lineWidth = 0.8; ctx.strokeStyle = '#fff3d6'; ctx.stroke(); ctx.globalAlpha = a; }   /* droplets bead up on the street ahead and get swallowed */
  ctx.restore(); }
/* the Scammer with a faint layer of plain grey static crawling over him: only on his own pixels, never the background */
let SN_BUF = null, SN_GREY = null;
function snGrey(){ if (SN_GREY) return SN_GREY; SN_GREY = []; for (let f = 0; f < 8; f++) { const c = document.createElement('canvas'); c.width = 96; c.height = 48; const g = c.getContext('2d'), im = g.createImageData(96, 48), D = im.data;   /* plain grey grain: no tint, no colour specks */
    for (let y = 0; y < 48; y++) { const dim = (y & 1) ? 0.72 : 1; for (let xx = 0; xx < 96; xx++) { const i = (y*96 + xx)*4, n = hash(xx*12.9898 + y*78.233 + f*37.719 + 11.3), v = (n < 0.5 ? n*2*70 : 70 + (n - 0.5)*2*185)*dim; D[i] = D[i + 1] = D[i + 2] = v; D[i + 3] = 255; } }
    g.putImageData(im, 0, 0); SN_GREY.push(c); } return SN_GREY; }
let SN_TINT = null;
function drawScmStatic(im, sx, sy, sw, sh, dx, dy, dw, dh, amt = 0.15){ const T = snGrey(), fr = Math.floor(TT*30 + 1e-6); if (!SN_BUF) { SN_BUF = document.createElement('canvas'); SN_TINT = document.createElement('canvas'); } const W = Math.ceil(dw), Hh = Math.ceil(dh); for (const c of [SN_BUF, SN_TINT]) if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; }
  const g = SN_BUF.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, Hh); g.drawImage(im, sx, sy, sw, sh, 0, 0, W, Hh); g.globalCompositeOperation = 'source-atop'; g.imageSmoothingEnabled = false;
  /* small glitches: every so often, for a blink (0.08s) */
  const gs = Math.floor(TT/0.08 + 1e-6), roll = (ch, p) => hash(gs*5.1 + ch*31.7 + 0.7) < p && !(hash((gs - 1)*5.1 + ch*31.7 + 0.7) < p), rnd = n => hash(gs*7.3 + n*3.1), bands = [];
  const hit = roll(0, 0.15), split = false;
  if (hit) { const nb = rnd(1) < 0.35 ? 2 : 1; for (let b = 0; b < nb; b++) { const y0 = Math.floor(rnd(2 + b)*(Hh - 14)), bh = 3 + Math.floor(rnd(4 + b)*8), sh2 = (rnd(6 + b) < 0.5 ? -1 : 1)*(2 + Math.floor(rnd(8 + b)*4)); bands.push([y0, bh, sh2]); }   /* 5. a thin slice of him jumps sideways with a coloured ghost edge, and tiny blocks of snow pop on him */
    g.globalAlpha = 0.85; for (let b = 0; b < 2; b++) { const t = T[(gs + b) % 8], bw = 4 + Math.floor(rnd(61 + b)*7), bh = 2 + Math.floor(rnd(63 + b)*3); g.drawImage(t, 10*b, 5, bw, bh, Math.floor(rnd(65 + b)*(W - 12)), Math.floor(rnd(67 + b)*(Hh - 6)), bw, bh); } }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (hit || split) { const tg = SN_TINT.getContext('2d'), tint = col => { tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, W, Hh); tg.drawImage(SN_BUF, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, W, Hh); };
    if (hit) tint(rnd(9) < 0.5 ? '#28e1ff' : '#ff2fd0'); }
  if (!bands.length) { ctx.drawImage(SN_BUF, dx, dy); return; }
  bands.sort((p, q) => p[0] - q[0]); if (bands[1] && bands[1][0] < bands[0][0] + bands[0][1]) bands.pop(); let y = 0;
  for (const [y0, bh, sh2] of bands) { if (y0 > y) ctx.drawImage(SN_BUF, 0, y, W, y0 - y, dx, dy + y, W, y0 - y); ctx.save(); ctx.globalAlpha *= 0.7; ctx.drawImage(SN_TINT, 0, y0, W, bh, dx + sh2 + Math.sign(sh2)*2, dy + y0, W, bh); ctx.restore(); ctx.drawImage(SN_BUF, 0, y0, W, bh, dx + sh2, dy + y0, W, bh); y = y0 + bh; }
  if (y < Hh) ctx.drawImage(SN_BUF, 0, y, W, Hh - y, dx, dy + y, W, Hh - y); }
/* the Scammer's glitch slide: a slab of TV static that keeps forming under his boots and trails away behind him, breaking up as it goes.
   The static is pinned to the street (wx = his place in the world), so the slab is left behind as he runs instead of sliding along with him. */
function drawGlitchSlide(x, wx, a = 1){ const W = 4, U = 3, AHEAD = 78, BACK = 430, LIFT = SCR.lift, TOP = GROUND_Y + 2 - LIFT, tk = Math.floor(TT*24), c0 = Math.floor((wx - BACK)/W), c1 = Math.ceil((wx + AHEAD)/W);
  const prof = d => d > 0 ? Math.sqrt(Math.max(0, 1 - (d/AHEAD)**2)) : Math.max(0, 1 - (-d/BACK)**1.7);   /* 1 under his boots, rounding off at the front lip and thinning away down the tail */
  ctx.save();
  { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 170); g.addColorStop(0, `rgba(60,225,255,${0.3*a})`); g.addColorStop(0.5, `rgba(150,70,255,${0.13*a})`); g.addColorStop(1, 'rgba(150,70,255,0)');   /* its light spilling on the pavement */
    ctx.translate(x - 80, GROUND_Y + 8); ctx.scale(1.7, 0.13); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); ctx.fill(); ctx.restore(); }
  for (let c = c0; c <= c1; c++) { const d = c*W - wx, p = prof(d); if (p <= 0.02) continue; const sx = x + d, tail = d < 0 ? -d/BACK : 0;
    if (tail > 0.55 && hash(c*3.71 + Math.floor(tk/3)*0.13) < (tail - 0.55)*1.7) continue;   /* far down the tail, columns start dropping out */
    const form = d > AHEAD*0.45 ? (hash(c*9.3 + tk)*2 - 1)*5 : 0, sag = tail > 0.6 ? (tail - 0.6)*30*hash(c*5.9) : 0;   /* the front lip crackles as it forms; dying pieces sag */
    const y0 = TOP + (1 - p)*(LIFT - 3) + form + sag, spike = hash(c*1.37) < 0.3 ? 5 + hash(c*7.7)*13 : hash(c*2.9)*5, y1 = TOP + 3 + (LIFT + 4)*p + spike*Math.min(1, p*1.5) + form + sag, fadeA = a*(tail > 0.7 ? 1 - (tail - 0.7)/0.3*0.8 : 1);
    ctx.globalAlpha = fadeA; ctx.fillStyle = '#06080d'; ctx.fillRect(sx, y0, W + 0.5, y1 - y0);   /* the solid body of the slab, with a ragged underside like broken icicles */
    for (let yy = y0, r = 0; yy < y1; yy += U, r++) { const face = yy - y0 < 6, n = hash(c*12.9898 + r*78.233 + tk*0.618), n2 = hash(c*4.1 + r*7.7 + tk*1.31);   /* TV static: bright and busy on the top face, dimmer down the side */
      let col; if (n2 < 0.07) col = '#22e6ff'; else if (n2 < 0.12) col = '#ff2fd0'; else { const v = face ? 95 + n*160 : n < 0.55 ? 14 + n*40 : 40 + n*150; col = `rgb(${v|0},${(v*1.02)|0},${Math.min(255, v*1.1)|0})`; }
      ctx.fillStyle = col; ctx.fillRect(sx, yy, W + 0.5, Math.min(U, y1 - yy) + 0.4); }
    ctx.globalAlpha = fadeA*(0.7 + 0.3*hash(c + tk)); ctx.fillStyle = '#eaffff'; ctx.fillRect(sx, y0 - 1.5, W + 0.5, 2);   /* the hot white rim along the top edge */
    ctx.globalAlpha = fadeA*0.8; ctx.fillStyle = '#ff2fd0'; ctx.fillRect(sx, y1, W + 0.5, 1.2);   /* a magenta fringe under it, a cyan one riding above: the picture splitting */
    ctx.fillStyle = '#22e6ff'; ctx.fillRect(sx - 2, y0 - 3, W + 0.5, 1);
    if (hash(c*2.17 + tk*0.37) < 0.02*(1 + 4*tail)) { const up = 6 + hash(c*8.1 + tk)*50*(0.4 + tail); ctx.globalAlpha = fadeA*0.85; ctx.fillStyle = hash(c + tk*1.7) < 0.5 ? '#22e6ff' : '#f2f6ff'; ctx.fillRect(sx, y0 - up, 3, 3); } }   /* loose pixels popping off */
  for (let i = 0; i < 3; i++) { const j = Math.floor(TT*13) + i*17; if (hash(j*0.91) > 0.45) continue; const w = 30 + hash(j*2.3)*90, bx = x - BACK*0.7 + hash(j*4.7)*(BACK*0.7 + AHEAD - w), by = TOP + 2 + hash(j*6.1)*(LIFT + 2), sh = (hash(j*8.3) - 0.5)*22;   /* tear bars: slices of the slab knocked sideways */
    ctx.globalAlpha = a*0.8*prof(bx + w/2 - x); ctx.fillStyle = '#06080d'; ctx.fillRect(bx + sh, by, w, 3); ctx.fillStyle = i % 2 ? '#ff2fd0' : '#22e6ff'; ctx.fillRect(bx + sh, by, w, 1); ctx.fillStyle = '#f4fbff'; ctx.fillRect(bx + sh + w*0.2, by + 2, w*0.5, 1); }
  ctx.restore(); }
function drawChase(cam){ const C = CHS; if (!C.on) return; zapMarks(cam); drawWindCharge(cam); const d = C.d, x = C.sx - cam, y = GROUND_Y - 26 + Math.sin(d.bob*3.1)*9;
  if (C.tele && C.st === 'run') { const k = C.tele.kind, ly = GROUND_Y + (k === 'high' ? -262 : -26), p = 0.5 + 0.5*Math.sin(TT*26), x0 = S.x - cam - 60;   /* the red warning line along the lane it's coming down */
    ctx.save(); const g = ctx.createLinearGradient(x0, 0, x, 0); g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(0.25, `rgba(255,40,60,${0.25 + 0.35*p})`); g.addColorStop(1, `rgba(255,40,60,${0.5 + 0.4*p})`);
    ctx.fillStyle = g; ctx.fillRect(x0, ly - 2, x - x0, 4); ctx.globalAlpha = 0.18 + 0.12*p; ctx.fillRect(x0, ly - 12, x - x0, 24); ctx.restore(); }
  if (C.st !== 'done') { const k = scmPose(C), fade = C.st === 'won' ? 1 - ss(Math.min(1, Math.max(0, (C.t - 1.05)/0.95))) : 1, hov = Math.sin(TT*2.2)*6, by = GROUND_Y - 24 - 130 + hov + (C.st === 'won' ? 30*ss(Math.min(1, Math.max(0, C.t - 0.6)/1.4)) : 0),
      shake = k === 'hit' || k === 'fh' ? (Math.random() - .5)*8 : 0, still = k === 'base' || k === 'hover2', hg = GROUND_Y - by - 120;
    const plain = k === 'flee' && img.scm_run && img.scm_run.naturalWidth;   /* the new run: drawn plain, no glow or effects */
    if (!plain) { const g = ctx.createRadialGradient(x, GROUND_Y + 2, 2, x, GROUND_Y + 2, 54); g.addColorStop(0, `rgba(60,20,110,${0.42*fade})`); g.addColorStop(1, 'rgba(60,20,110,0)');   /* a cold violet pool under him that tightens as he rises */
      ctx.save(); ctx.fillStyle = g; ctx.translate(x, GROUND_Y + 2); ctx.scale(1 - hov*0.012, 0.16); ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fill(); ctx.restore(); }
    const opt = {sway: still ? Math.sin(TT*1.25)*0.035 : Math.sin(TT*2.1)*0.018, ghost: k === 'defeat' || k.startsWith('dh') ? 0 : still ? 0.3 : k === 'windup' || k === 'release' ? 0.55 : 1, tear: C.tear > 0 ? 1 : 0, flash: d.flash > 0 ? 0.7*d.flash/0.4 : 0, aura: true};
    if (C.st === 'seq') drawBsq(cam);   /* Ian turning into the Scammer, the steal, the take-off */
    else if (plain) { const m = C.mode || 'run';
      if (m === 'float' || m === 'fall') drawBqFloat(C, x, fade);
      else if (m === 'down') drawScmWake(x, C.dT < SCM_WAKE.lay - 0.16 ? 'lay' : C.dT < SCM_WAKE.lay ? 'c2' : C.dT < SCM_WAKE.up - 0.12 ? 'kneel' : 'c3', fade);   /* in-betweens: pushing up off the ground, then rising into the first stride */
      else if (C.stag && C.st === 'flee' && C.t < scmStagEnd()) { let u = C.t, i = 0; while (i < SCM_STAG.length - 1 && u >= SCM_STAG[i]) u -= SCM_STAG[i++]; drawScmWake(x, SCM_STAG_K[i], fade); SCR.t0 = TT; }   /* staggering from the hit; the run picks up from its first frame */
      else if (C.st === 'won' && C.ko) drawKO(C, x, cam);
      else drawScmRun(x, fade); }   /* just him: no stream under him, no effects on him */   /* the new run: feet on the ground, 28-frame loop, no effects */
    else if (!drawScmSprite(k, x + shake, by, fade, opt)) { ctx.save(); ctx.translate(x, 0); ctx.scale(C.face, 1); ctx.translate(-x, 0); drawScamEnemy(d, x, y); ctx.restore(); }   /* old puppet only if the art hasn't loaded */
    else { drawScmMotes(C, x, by); drawScmGlitch(x, by, fade); } }
  for (const b of C.bar) { const bx = b.x - cam; if (b.kind !== 'high') { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.globalAlpha = Math.max(0.2, 1 + b.y/260); ctx.beginPath(); ctx.ellipse(bx, GROUND_Y + 2, b.r*0.9, 5, 0, 0, 7); ctx.fill(); ctx.restore(); } drawChBarrel(b, bx, GROUND_Y + b.y); } }
/* the street coming apart into the Gray Office: square tiles of the world flip over to office wall and floor, thickest in the stretch he has already run through, with thin tear lines flickering across */
function drawChaseGlitch(cam, viewW, topPad){ const C = CHS; if (!C.on || C.corrupt < 0.01) return; const hall = img.o_hall, floor = img.o_floor; if (!hall || !floor || !hall.naturalWidth) return;
  const slow = Math.floor(TT*2.2), full = C.corrupt >= 0.999, A = Math.pow(C.corrupt, 1.2)*1.14;
  const office = (x, y, w, h) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = '#2b2d32'; ctx.fillRect(x, y, w, h);
    if (y < -413 + hall.height && y + h > -413) { const iw = hall.width; let o = -((cam*0.12) % iw); if (o > 0) o -= iw; for (let q = o; q < x + w; q += iw) if (q + iw > x) ctx.drawImage(hall, Math.floor(q), -413); }
    if (y + h > 244) { const iw = floor.width; let o = -(cam % iw); if (o > 0) o -= iw; for (let q = o; q < x + w; q += iw) if (q + iw > x) ctx.drawImage(floor, Math.floor(q), 244); }
    ctx.restore(); };
  if (full) { office(-10, -topPad - 4, viewW + 20, WORLD_H + topPad + 90); return; }   /* fully flipped: just the office, calm, no flicker */
  /* big blocks of mixed shapes: the screen is cut into 312px squares, and each square is split one of eight ways (whole, halves, thirds, an L of three, a wide slab over two...), so no two neighbours flip in the same pieces */
  const M = 312, U = M/3, LAY = [[[0, 0, 3, 3]], [[0, 0, 3, 2], [0, 2, 3, 1]], [[0, 0, 2, 3], [2, 0, 1, 3]], [[0, 0, 3, 1], [0, 1, 1, 2], [1, 1, 2, 2]], [[0, 0, 2, 2], [2, 0, 1, 2], [0, 2, 3, 1]], [[0, 0, 1, 3], [1, 0, 2, 1], [1, 1, 2, 2]], [[0, 0, 3, 1], [0, 1, 3, 2]], [[0, 0, 2, 1], [2, 0, 1, 1], [0, 1, 1, 2], [1, 1, 2, 2]]];
  for (let mi = Math.floor(cam/M); mi*M < cam + viewW; mi++) for (let mj = Math.floor(-topPad/M); mj*M < WORLD_H + 80; mj++) { const lay = LAY[Math.floor(hash(mi*91.3 + mj*37.7)*LAY.length)];
    for (let q = 0; q < lay.length; q++) { const [ux, uy, uw, uh] = lay[q], h = hash(mi*131.7 + mj*17.3 + q*5.9), flick = hash(mi*7.1 + mj*3.3 + q + slow) < 0.06 ? 0.12 : 0; if (h >= A + flick) continue;
      const x = mi*M + ux*U - cam, y = mj*M + uy*U, w = uw*U, hh = uh*U; office(x, y, w + 0.5, hh + 0.5);
      const fresh = (A + flick - h)/0.07; ctx.save();
      if (fresh < 1) { ctx.globalAlpha = 0.75*(1 - fresh); ctx.fillStyle = '#eafff2'; ctx.fillRect(x, y, w, hh); }   /* a block that has only just flipped is still white-hot */
      ctx.globalAlpha = 0.5; ctx.fillStyle = '#22e6ff'; ctx.fillRect(x, y, w, 1.6); ctx.fillStyle = '#ff2d55'; ctx.fillRect(x, y + hh - 1.6, w, 1.6);
      ctx.globalAlpha = 0.28; ctx.fillStyle = '#39ff88'; ctx.fillRect(x, y, 1.6, hh); ctx.restore(); } }
  const j = Math.floor(TT*11); for (let i = 0; i < 4; i++) { if (hash(j*3.1 + i) > 0.25 + 0.5*Math.sin(Math.PI*C.corrupt)) continue; const y = -topPad + hash(j + i*5.7)*(WORLD_H + topPad), h = 3 + hash(j*1.7 + i)*9, w = viewW*(0.25 + 0.6*hash(j*2.3 + i)), x = hash(j*4.1 + i)*(viewW - w);
    office(x, y, w, h); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = i % 2 ? '#22e6ff' : '#ff2d55'; ctx.fillRect(x, y, w, 1); ctx.restore(); } }
/* a board waiting to be picked up: floating at chest height, stood up on end at a slant, rolling over and over around its own length like a rotisserie, with a glowing yellow outline.
   Still flat cartoon art, but built in layers so it has thickness as it turns: grip tape on top, a teal and pink edge you see when it's side-on, a teal underside, and trucks and wheels that stick out from the bottom and swing round with it */
let FB_C = null, FB_S = null;
function fbRender(th){ const R = 3, VW = 150, VH = 110, L = 100, W = 27, T = 5, H = 12, KICK = 7, cs = Math.cos(th), sn = Math.sin(th), INK = '#121018';
  if (!FB_C) { FB_C = document.createElement('canvas'); FB_C.width = VW*R; FB_C.height = VH*R; FB_S = document.createElement('canvas'); FB_S.width = VW*R; FB_S.height = VH*R; }
  const c = FB_C.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, FB_C.width, FB_C.height); c.setTransform(R, 0, 0, R, VW/2*R, VH/2*R); c.lineJoin = c.lineCap = 'round';
  const hw = x => { const e = L/2 - W/2, d = Math.abs(x) - e; return d <= 0 ? W/2 : W/2*Math.sqrt(Math.max(0, 1 - (d/(W/2))**2)); };   /* popsicle outline seen from above */
  const kk = x => { const d = Math.abs(x) - (L/2 - 22); return d > 0 ? KICK*(d/22)**1.6 : 0; };   /* nose and tail kick up */
  const N = 40, xs = Array.from({length: N + 1}, (_, i) => -L/2 + L*i/N);
  const face = off => { c.beginPath(); xs.forEach((x, i) => { const y = -hw(x)*cs - kk(x)*sn + off*sn; i ? c.lineTo(x, y) : c.moveTo(x, y); }); for (let i = N; i >= 0; i--) { const x = xs[i]; c.lineTo(x, hw(x)*cs - kk(x)*sn + off*sn); } c.closePath(); };
  const edge = () => {   /* the deck's thickness: the strip between the top and bottom faces, along whichever long side faces us */
    const sd = Math.sign(cs || 1)*Math.sign(sn || 1), g = c.createLinearGradient(-L/2, 0, L/2, 0);
    g.addColorStop(0, '#00a8bb'); g.addColorStop(0.42, '#00b2c6'); g.addColorStop(0.42, '#f8568f'); g.addColorStop(0.58, '#f8568f'); g.addColorStop(0.58, '#00b2c6'); g.addColorStop(1, '#00a8bb');
    c.beginPath(); xs.forEach((x, i) => { const y = sd*hw(x)*Math.abs(cs)*Math.sign(cs || 1)*Math.sign(cs || 1) - kk(x)*sn; i ? c.lineTo(x, y) : c.moveTo(x, y); });
    for (let i = N; i >= 0; i--) { const x = xs[i]; c.lineTo(x, sd*hw(x)*Math.abs(cs) - kk(x)*sn + T*sn); } c.closePath(); c.fillStyle = g; c.fill();
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); xs.forEach((x, i) => { const y = sd*hw(x)*Math.abs(cs) - kk(x)*sn + T*sn*0.55; i ? c.lineTo(x, y) : c.moveTo(x, y); }); for (let i = N; i >= 0; i--) { const x = xs[i]; c.lineTo(x, sd*hw(x)*Math.abs(cs) - kk(x)*sn + T*sn); } c.closePath(); c.fill(); };
  const deckTop = () => { face(0); c.fillStyle = '#4b4b4b'; c.fill(); c.save(); c.clip();   /* grip tape, with a sheen that slides across as it turns */
      c.globalAlpha = 0.5; c.fillStyle = '#3a3a3a'; for (let i = 0; i < 26; i++) { const x = -L/2 + hash(i*3.7)*L, y = (hash(i*9.1) - .5)*W*cs; c.fillRect(x, y, 1, 0.8); }
      c.globalAlpha = 0.22*Math.abs(cs); const sx = -sn*W*0.9; c.fillStyle = '#fff'; c.fillRect(-L/2, sx - 3, L, 4); c.restore(); face(0); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); };
  const deckBottom = () => { face(T); const g = c.createLinearGradient(0, -W/2, 0, W/2); g.addColorStop(0, '#00b2c6'); g.addColorStop(1, '#007889'); c.fillStyle = g; c.fill(); c.save(); c.clip();   /* the underside graphic: teal with a pink band and two chevrons */
      c.fillStyle = '#f8568f'; c.fillRect(-L*0.08, -W, L*0.16, W*2); c.fillStyle = '#bb2a5b'; c.fillRect(-L*0.08, -W, 1.2, W*2); c.fillRect(L*0.08 - 1.2, -W, 1.2, W*2);
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d*L*0.27, -W*0.32*cs + T*sn); c.lineTo(d*L*0.35, T*sn); c.lineTo(d*L*0.27, W*0.32*cs + T*sn); c.stroke(); }
      c.globalAlpha = 0.25*Math.abs(cs); c.fillStyle = '#fff'; c.fillRect(-L/2, T*sn + sn*W*0.9 - 3, L, 4); c.restore(); face(T); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); };
  const gear = () => {   /* both trucks and their wheels, nearest drawn last */
    const parts = [];
    for (const ax of [-0.3*L, 0.3*L]) { parts.push({d: -6*cs, f: () => {   /* baseplate + kingpin, then the hanger bar across */
        const y0 = T*sn, y1 = H*sn; c.fillStyle = '#8f8e92'; c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.rect(ax - 5, Math.min(y0, y1) - 0.5, 10, Math.abs(y1 - y0) + 1); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(ax - 7, y0 - 2*cs); c.lineTo(ax + 7, y0 - 2*cs); c.lineTo(ax + 7, y0 + 2*cs); c.lineTo(ax - 7, y0 + 2*cs); c.closePath(); c.fillStyle = '#6b6b6b'; c.fill(); c.stroke();
        const ha = H*sn - (W/2 - 1)*cs, hb = H*sn + (W/2 - 1)*cs; c.fillStyle = '#a2a1a4'; c.beginPath(); c.rect(ax - 3, Math.min(ha, hb) - 0.5, 6, Math.abs(hb - ha) + 1); c.fill(); c.stroke(); }});
      for (const sd of [-1, 1]) { const wy = (H + 1)*sn + sd*(W/2 + 1.5)*cs, depth = -(H + 1)*cs + sd*(W/2)*sn;
        parts.push({d: depth, f: () => { const r = 6.2, ry = r*Math.abs(sn) + 3.6*Math.abs(cs) + 0.4;   /* a wheel: a short cream cylinder */
          c.fillStyle = '#e2d4c3'; c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.ellipse(ax, wy, r, ry, 0, 0, 7); c.fill(); c.stroke();
          const out = sd*sn >= 0, fy = wy + (out ? 1 : -1)*sd*3.6*cs, fr = r*Math.abs(sn); if (fr > 1.2) { c.fillStyle = out ? '#eee2d4' : '#cbbcaa'; c.beginPath(); c.ellipse(ax, fy, r*0.98, fr, 0, 0, 7); c.fill(); c.stroke(); if (out) { c.fillStyle = '#625752'; c.beginPath(); c.ellipse(ax, fy, r*0.35, fr*0.35, 0, 0, 7); c.fill(); } } }}); } }
    parts.sort((p, q) => p.d - q.d).forEach(p => p.f()); };
  if (cs >= 0) { gear(); edge(); deckTop(); } else { edge(); deckBottom(); gear(); }   /* grip side toward us: the wheels hide behind the deck; underside toward us: the wheels are in front */
  const sc = FB_S.getContext('2d'); sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, FB_S.width, FB_S.height); sc.globalCompositeOperation = 'source-over'; sc.drawImage(FB_C, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#ffe34d'; sc.fillRect(0, 0, FB_S.width, FB_S.height);
  return [VW, VH]; }
function drawFloatBoard(x, y){ const th = S.t*2.6 + Math.sin(S.t*1.3)*0.25, [VW, VH] = fbRender(th), pulse = 0.75 + 0.25*Math.sin(S.t*5);
  ctx.save();
  const g = ctx.createRadialGradient(x, GROUND_Y - 2, 2, x, GROUND_Y - 2, 46); g.addColorStop(0, `rgba(255,214,40,${0.2*pulse})`); g.addColorStop(1, 'rgba(255,214,40,0)');   /* a soft pool of light on the ground under it */
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, GROUND_Y - 2, 40, 8, 0, 0, 7); ctx.fill();
  ctx.translate(x, y); ctx.rotate(-1.15);   /* about 66 degrees up from flat: nose high, tail low */
  ctx.shadowColor = `rgba(255,200,30,${0.5*pulse})`; ctx.shadowBlur = 4*VIEW.scale;   /* a thin, soft yellow glow that hugs the board */
  ctx.globalAlpha = 0.75; const o = 1.6; for (let i = 0; i < 12; i++) { const a = i*Math.PI/6; ctx.drawImage(FB_S, -VW/2 + Math.cos(a)*o, -VH/2 + Math.sin(a)*o, VW, VH); }   /* the outline: the board's shape in bright cyan, nudged out all the way round */
  ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.drawImage(FB_C, -VW/2, -VH/2, VW, VH);
  ctx.restore(); }
function drawBoard(x, y, ang, a = 1){   /* a cartoon skateboard: teal deck, kicked tails, chunky wheels */
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
  const bi = img.sk_board; if (bi && bi.naturalWidth) { const w = 86, h = w*bi.naturalHeight/bi.naturalWidth; ctx.drawImage(bi, -w/2, -5 - h*0.228, w, h); ctx.restore(); return; }   /* the drawn board: deck top sits where the feet stand */
  ctx.fillStyle = '#16141e';
  for (const wx of [-34, 34]) { ctx.beginPath(); ctx.arc(wx, 9, 7, 0, 6.3); ctx.fill(); ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.arc(wx, 9, 3.6, 0, 6.3); ctx.fill(); ctx.fillStyle = '#16141e'; }
  ctx.fillRect(-40, 1, 14, 4); ctx.fillRect(26, 1, 14, 4);
  ctx.beginPath(); ctx.moveTo(-62, -9); ctx.quadraticCurveTo(-56, 0, -44, 0); ctx.lineTo(44, 0); ctx.quadraticCurveTo(56, 0, 62, -9); ctx.lineTo(60, -12); ctx.quadraticCurveTo(54, -5, 44, -5); ctx.lineTo(-44, -5); ctx.quadraticCurveTo(-54, -5, -60, -12); ctx.closePath();
  ctx.fillStyle = '#19C3E3'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#16141e'; ctx.stroke();
  ctx.fillStyle = '#FF5E8A'; ctx.fillRect(-14, -4, 28, 3);
  ctx.restore();
}
function drawSkate(cam){
  for (const g of gaps) { const k = g.skate; if (!k) continue;
    if (!k.got && k.board - cam > -200 && k.board - cam < 3200) { const bx = k.board - cam, by = GROUND_Y - 92 + Math.sin(S.t*2.4)*7; drawFloatBoard(bx, by);   /* Dec 2: only when it's on screen (a costly 3D draw; the skate practice level now has 40 of them) */
    }
    for (const [ra0, ra1] of (k.rails || [[k.r0, k.r1]])) { const r0 = ra0 - cam, r1 = ra1 - cam, ry = GROUND_Y + SKATE.railTop;   /* grind rails */
    const RI = ((L.theme || 'day') === 'busch' && Math.floor(ra0/97) % 2 ? img.sk_rail_busch2 : null) || img['sk_rail_' + (L.theme || 'day')] || img.sk_rail;   /* Busch: iron fence and steel I-beam rails, mixed */ if (r1 > -50 && r0 < 3000 && RI && RI.naturalWidth) { const top = RAIL_TOP[RI === img.sk_rail ? 'x' : (L.theme || 'day')] || 0; const Hd = (GROUND_Y + 2 - ry)/(1 - top), Yd = ry - 4 - top*Hd, sc = Hd/RI.naturalHeight, sw = RI.naturalWidth, a0 = r0 - (r1 - r0)*0.02, a1 = r1 + (r1 - r0)*0.02;
      if (a1 - a0 < sw*sc*0.9) ctx.drawImage(RI, a0, Yd, a1 - a0, Hd);   /* short rail: one picture */
      else { const c1 = Math.round(sw*0.333), c2 = Math.round(sw*0.70), L = c1*sc, R = (sw - c2)*sc, M = (c2 - c1)*sc;
        ctx.drawImage(RI, 0, 0, c1, RI.naturalHeight, a0, Yd, L + 0.5, Hd); ctx.drawImage(RI, c2, 0, sw - c2, RI.naturalHeight, a1 - R, Yd, R, Hd);
        for (let x = a0 + L; x < a1 - R - 0.5; x += M) { const w = Math.min(M, a1 - R - x); if (x + w < -60 || x > 3000) continue; ctx.drawImage(RI, c1, 0, (c2 - c1)*w/M, RI.naturalHeight, x - 0.5, Yd, w + 1, Hd); } } }   /* drawn rail: pipe top = the grind line */
    else if (r1 > -50 && r0 < 3000) { ctx.save(); ctx.strokeStyle = '#2a2633'; ctx.lineWidth = 5;
      for (const px of [r0 + 18, (r0 + r1)/2, r1 - 18]) { ctx.beginPath(); ctx.moveTo(px, ry); ctx.lineTo(px, GROUND_Y - 2); ctx.stroke(); }
      const gr = ctx.createLinearGradient(0, ry - 5, 0, ry + 5); gr.addColorStop(0, '#f4f7fb'); gr.addColorStop(0.5, '#9aa6b5'); gr.addColorStop(1, '#4a5260');
      ctx.fillStyle = gr; ctx.strokeStyle = '#16141e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(r0, ry - 5, r1 - r0, 10, 5); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    for (const m of k.mids || []) { const p = m.p, RPm = img['sk_ramp_' + (L.theme || 'day')] || img.sk_ramp, xe = p.x + p.hw - cam - 4; if (xe < -300 || xe > 3300) continue;   /* the slab's own ramp, at its far end */
      if (RPm && RPm.naturalWidth) { const h = 100, w = h*RPm.naturalWidth/RPm.naturalHeight; ctx.drawImage(RPm, xe - w, p.y - h + 6, w, h); }
      else { const h = 92, x0 = xe - 150; ctx.save(); ctx.beginPath(); ctx.moveTo(x0, p.y); ctx.quadraticCurveTo(xe - 30, p.y - 6, xe, p.y - h); ctx.lineTo(xe, p.y); ctx.closePath(); ctx.fillStyle = '#c9c1b0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#16141e'; ctx.stroke(); ctx.restore(); } }
    const rx = k.ramp - cam;   /* launch ramp at the crater's lip */
    const RP = img['sk_ramp_' + (L.theme || 'day')] || img.sk_ramp; if (rx > -300 && rx < 3000 && RP && RP.naturalWidth) { const x1 = g.x0 - cam + 10, h = 100, w = h*RP.naturalWidth/RP.naturalHeight; ctx.drawImage(RP, x1 - w, GROUND_Y - h + 6, w, h); }
    else if (rx > -300 && rx < 3000) { const x0 = rx - 40, x1 = g.x0 - cam + 10, h = 92; ctx.save();
      ctx.beginPath(); ctx.moveTo(x0, GROUND_Y); ctx.quadraticCurveTo(x1 - 30, GROUND_Y - 6, x1, GROUND_Y - h); ctx.lineTo(x1, GROUND_Y); ctx.closePath();
      const gr = ctx.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#d9d2c3'); gr.addColorStop(1, '#a89f8e'); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#16141e'; ctx.stroke();
      ctx.fillStyle = '#FFB020'; ctx.fillRect(x1 - 6, GROUND_Y - h, 6, h); ctx.restore(); } }
}
