const AIR_MAX = 370, LONG_HW = 232, PLAT_HW = 76, GAP_TOL = 10, HOOP_H = 330, HOOP_W = HOOP_H*272/700;
const EDGE_STOP = 70;
let RIMC = null;          // how far back from a crater's lip he stops on his own
let gaps = [], hoops = [], bolts = [], nextGapX = 2460, CP = null, TT = 0;

/* ================= CRATERS: chains of rooms =================
   Each crater is built from pre-designed rooms hooked together like train cars. A difficulty number picks how many rooms,
   which kinds are allowed, and how tight the jumps are. (The same number will later come from the endless-mode level count.) */
let GAP_LIMIT = 1e12;
function craterDiff(n){ return n + (window.RUN_LEVEL || 0); }
const ROOMS = {
  hop:   {tier: 1, make: (B, d) => { const k = (L.tutorial && TUT.sk) ? 2 : 2 + (Math.random() < 0.5 ? 1 : 0), li = d >= 1 ? 1 + ((Math.random()*(k - 1)) | 0) : -1;
    for (let i = 0; i < k; i++) { const e = B.x, top0 = B.lastTop ?? 0; B.plat('static', B.air(), B.low());
      if (i === li) B.itemAt('cash', e + 235, Math.min(top0, B.lastTop) - 345); } }},   /* cash over open lava, right where a full-speed leap off the very edge peaks */
  up:    {tier: 1, make: (B, d) => { [62, 22, -18].forEach(t => B.plat('static', B.air(0.85), t)); B.item('cash', -70); }},
  down:  {tier: 1, make: (B, d) => { [-18, 22, 62].forEach(t => B.plat('static', B.air(0.85), t)); }},
  rest:  {tier: 1, rest: true, make: (B, d) => { B.plat('static', B.air(0.9), 46, {long: true}); }},   /* a wide, steady ledge to breathe on */
  lift:  {tier: 2, make: (B, d) => { const k = 2 + (d >= 4 ? 1 : 0); const pk = (Math.random()*k) | 0; for (let i = 0; i < k; i++) { const amp = 46 + Math.min(20, d*4), cx = B.plat('v', B.air(), 48, {amp, spd: 1.3 + Math.min(1.2, d*0.14) + Math.random()*0.4}); if (i === pk) B.itemAt(Math.random() < 0.5 ? 'taco' : 'brush', cx, 48 - amp - 215); } }},   /* a treat only reachable at the very top of the ride: wait for the peak */
  slide: {tier: 2, make: (B, d) => { for (let i = 0; i < 2; i++) B.plat('h', B.air(0.72), B.low(), {amp: 52 + Math.min(26, d*4), spd: 1.3 + Math.min(1.1, d*0.13) + Math.random()*0.4}); B.plat('static', B.air(), B.low()); }},
  crumble: {tier: 2, make: (B, d) => { const k = 3 + (d >= 3 ? 1 : 0); const ci = 1 + ((Math.random()*(k - 1)) | 0); for (let i = 0; i < k; i++) { B.plat('crumble', B.air(0.8), 40 + (i % 2)*18); if (i === ci) B.itemOn('cash', -150); } B.plat('static', B.air(0.85), 50); B.item('snack', -70); }},   /* cash rides a crumbling slab: stop for it and the floor drops */   /* keep moving, then solid footing */
  split: {tier: 2, make: (B, d) => {   /* two routes: an easy low road, or ride the tall lift to a harder road way up high where the goods are */
    B.plat('static', B.air(), 58);
    B.plat('v', B.air(0.8), -92, {amp: 150, spd: 0.85});
    const xs = B.x; for (let i = 0; i < 3; i++) B.plat('static', B.air(0.9), 62);
    const xe = B.x, n = 3;
    for (let i = 0; i < n; i++) { const cx = xs + (xe - xs)*(i + 0.5)/n + 50; B.raw(i === 1 ? 'h' : 'static', cx, -245, {amp: 38, spd: 1.5}); B.itemAt(i === 1 ? 'taco' : 'cash', cx, -245 - 72); }
    B.plat('static', B.air(), 50); }},
  tall:  {tier: 2, make: (B, d) => { const k = 2 + (Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < k; i++) { const cx = B.plat('v', B.air(), -75, {amp: 130 + Math.random()*30, spd: 0.8 + Math.min(0.7, d*0.08) + Math.random()*0.3}); if (i === 1) B.itemAt('cash', cx, -75 - 150 - 72); } B.plat('static', B.air(), 40); }},   /* big elevators that ride way up */
  zig:   {tier: 2, make: (B, d) => { for (let i = 0; i < 3; i++) B.plat('h', B.air(0.72), i % 2 ? -75 : 52, {amp: 58 + Math.min(24, d*4), spd: 1.2 + Math.min(1, d*0.12) + Math.random()*0.4}); B.plat('static', B.air(), 45); }},   /* sliders at two heights */
  seesaw: {tier: 2, make: (B, d) => { B.plat('static', B.air(), 50); const k = 1 + (d >= 3 ? 1 : 0); for (let i = 0; i < k; i++) { const sens = 1.8 + Math.min(1.2, d*0.15), cx = B.plat('static', B.air(0.9), 40, {long: true, saw: true, sens}); B.itemAt(i ? 'cash' : 'snack', cx + LONG_HW - 34, 40 - 402 + 14*(sens - 1), true); } B.plat('static', B.air(0.9), 30); }},   /* a long slab balanced in the middle: the treat over the far end is only in reach while that end is tipped UP. Stand on the near end to raise it, leap across, and jump again the moment you land */
  tide:  {tier: 2, only: ['river', 'beach'], make: (B, d) => { B.tide = true; for (let i = 0; i < 3; i++) B.plat('static', B.air(0.85), 118 + (i % 2)*12); B.item('snack', -70); B.plat('static', B.air(0.9), 40); }},   /* low pavers the river washes over: cross while the tide is out */
  runway: {tier: 2, make: (B, d) => { B.plat('h', B.air(0.8), 44, {long: true, amp: 60 + Math.min(40, d*6), spd: 0.9 + Math.random()*0.3}); B.plat('v', B.air(), 20, {long: true, amp: 60, spd: 1 + Math.min(0.6, d*0.08)}); }},   /* long slabs that drift: room to build up speed for the big jump */
  crumbleL: {tier: 2, make: (B, d) => { B.plat('static', B.air(0.85), 50); const k = 1 + (d >= 3 ? 1 : 0); for (let i = 0; i < k; i++) { B.plat('crumble', B.air(0.8), 46 + i*14, {long: true}); B.itemOn('cash', -150); } B.plat('static', B.air(0.85), 44); }},   /* a long slab that cracks under him and falls apart: keep running */
  cable: {tier: 2, every: true, make: (B, d) => {   /* zip-line: jump up and grab the hanging handle, ride the cable across, let go over the landing slab (jump to drop early) */
    const c0 = B.plat('static', B.air(0.85), 40), span = 640 + Math.min(240, d*45), drop = span*0.12, xA = c0 - 10, xB = xA + span;
    const top = 40 - 310 - 55;   /* wire height (relative to the street) at the start: the bar hangs 310 over the start slab */
    B.cable({xA, xB, yA: GROUND_Y + top, yB: GROUND_Y + top + drop});
    const lc = xB + 10 + LONG_HW - 120; B.raw('static', lc, 40 + drop - 55 + 20, {long: true}); B.x = lc + LONG_HW; B.lastCx = lc; B.lastTop = 40 + drop - 35;
    B.item('cash', -150); }},
  geyser: {tier: 2, make: (B, d) => { const k = 3 + (d >= 3 ? 1 : 0); for (let i = 0; i < k; i++) { const x0 = B.x; B.plat('static', B.air(0.95), 52 + (i % 2)*16); if (i > 0) B.geyser((x0 + B.lastCx - PLAT_HW)/2, i); } B.item('taco', -72); }},   /* lava spouts between the slabs: time the jumps between eruptions */
  bounce: {tier: 2, make: (B, d) => { B.plat('static', B.air(0.9), 52); B.plat('bounce', B.air(0.7), 160); const cx = B.plat('static', B.air(0.55), -235); B.itemAt('cash', cx, -235 - 72); B.plat('static', B.air(0.8), 30); }},   /* a magma dome down low springs him up to a high ledge */
  vanish: {tier: 3, make: (B, d) => { const k = 3 + (d >= 7 ? 1 : 0), per = Math.max(2.6, 3.4 - d*0.06);   /* slabs blink out and back on a beat; neighbors take turns, so one is always there to land on */
    for (let i = 0; i < k; i++) { B.plat('static', B.air(0.85), 44 + (i % 2)*18); const p = B.plats[B.plats.length - 1]; p.blink = {per, ph: (i % 2)*per*0.5}; if (i === 1) B.item('cash', -150); } B.plat('static', B.air(0.85), 48); }},
  sink:   {tier: 3, make: (B, d) => { const k = 3 + (d >= 7 ? 1 : 0);   /* heavy chunks that sink into the lava under his weight: don't stand around */
    for (let i = 0; i < k; i++) { B.plat('static', B.air(0.8), 46 + (i % 2)*14); const p = B.plats[B.plats.length - 1]; p.sink = {y: 0, rate: 55 + Math.min(45, d*5)}; if (i === k - 1) B.item('taco', -150); } B.plat('static', B.air(0.85), 50); }},
  mixed:  {tier: 3, make: (B, d) => { const per = 3;   /* a bit of everything: sinking, blinking, crumbling and drifting, back to back */
    B.plat('static', B.air(0.8), 50); B.plats[B.plats.length - 1].sink = {y: 0, rate: 70};
    B.plat('static', B.air(0.8), 30); B.plats[B.plats.length - 1].blink = {per, ph: 0};
    B.plat('crumble', B.air(0.8), 52); B.item('cash', -150);
    B.plat('h', B.air(0.72), 20, {amp: 60, spd: 1.4});
    B.plat('static', B.air(0.8), 40); B.plats[B.plats.length - 1].blink = {per, ph: per*0.5};
    B.plat('static', B.air(0.85), 48); }},
  climb: {tier: 2, make: (B, d) => { [50, -12, -74, -136, -198, -258].forEach((t, i) => B.plat(i % 3 === 2 ? 'h' : 'static', B.air(0.6), t, {amp: 30, spd: 1.4})); B.item('taco', -72); B.plat('v', B.air(0.9), -110, {amp: 120, spd: 1}); B.plat('static', B.air(), 40); }},   /* a staircase into the sky, then ride a lift back down */
};
/* a crater too long for one clean ramp jump gets long slabs across it, each with its own ramp: one launch lands on the slab, the next ramp sends him on */
const SK_LEG = 1050;   /* the longest launch (ramp to landing) that still looks like a normal jump */
const SK_EXTRA = 2050;   /* Nov 20: only an extra-long skate crater gets a slab and a second ramp; anything shorter is one big launch (skate craters run about 1250 to 2250) */
function skMids(g){ const k = g.skate, span = (g.x1 + 170) - k.ramp, n = (L.tutorial && TUT.sk) || (g.flowAuto && !g.flowMulti) ? 0 : span > SK_EXTRA ? Math.max(1, Math.ceil(span/1700) - 1) : 0; k.mids = []; if (n >= 1) {   /* Nov 22: the on-foot stepping stones below now run for EVERY skate crater, so running across is always possible */
  const step = span/(n + 1), hw = LONG_HW, top = 30;
  for (let i = 1; i <= n; i++) { const land = k.ramp + step*i, cx = land + hw*0.45;   /* he lands a little in from the slab's left end, with room to roll up to the ramp */
    for (let j = g.plats.length - 1; j >= 0; j--) { const q = g.plats[j]; if (Math.abs(q.bx - cx) < hw + (q.hw || PLAT_HW) + (q.type === 'h' ? q.amp || 0 : 0) + 150) g.plats.splice(j, 1); }   /* clear whatever else was there (long slabs and sliders need more room) */
    if (g.cabs) for (let j = g.cabs.length - 1; j >= 0; j--) { const c = g.cabs[j]; if (c.xA < cx + hw + 200 && c.xB > cx - hw - 200) g.cabs.splice(j, 1); }   /* and any zip line running through it */
    if (g.geys) for (let j = g.geys.length - 1; j >= 0; j--) if (Math.abs(g.geys[j].x - cx) < hw + 120) g.geys.splice(j, 1);
    const p = {type: 'static', bx: cx, by: GROUND_Y + top, x: cx, y: GROUND_Y + top, amp: 0, spd: 1, ph: 0, hw, saw: false, sens: 1, ang: 0, key: 'sl_long', st: 'idle', t: 0, dx: 0, dy: 0, fade: 1, fallY: 0, fallV: 0, vib: false, skMid: true};
    g.plats.push(p); k.mids.push({p, land, ramp: cx + hw - 120}); }
  g.plats.sort((a, b) => a.bx - b.bx);
  for (let j = items.length - 1; j >= 0; j--) { const it = items[j]; if (it.crater && k.mids.some(m => Math.abs(it.x - m.p.bx) < hw + 160)) items.splice(j, 1); } }
  { /* Nov 21: clearing room for the long slab could leave a stretch no running jump can cross. On foot (no board) every hop must stay within a comfy jump, so stepping stones go back in.
       The board flies over them (only the long slab catches a flying board) */
    const out = [], sp = q => q.hw || PLAT_HW; let edge = g.x0, safe = 0;
    for (const q of (g.flowAuto ? [] : g.plats.concat([{bx: g.x1 + PLAT_HW, hw: PLAT_HW, end: true}]))) { let room = (q.bx - sp(q)) - edge;
      if (room > AIR_MAX + 80) { const n = Math.max(1, Math.ceil((room - (AIR_MAX - 20))/(AIR_MAX - 20 + 2*PLAT_HW))), gap = (room - n*2*PLAT_HW)/(n + 1);   /* Nov 22: spread evenly across the opening (they used to bunch up against the near edge) */
       for (let m = 1; m <= n && safe++ < 20; m++) { const cx = edge + gap*m + PLAT_HW*(2*m - 1), top = 40 + Math.random()*30;
        out.push({type: 'static', bx: cx, by: GROUND_Y + top, x: cx, y: GROUND_Y + top, amp: 0, spd: 1, ph: 0, hw: 0, saw: false, sens: 1, ang: 0, key: Math.random() < 0.5 ? 'sl1' : 'sl2', st: 'idle', t: 0, dx: 0, dy: 0, fade: 1, fallY: 0, fallV: 0, vib: false, foot: true});
        } }
      if (!q.end) edge = Math.max(edge, q.bx + sp(q)); }
    if (out.length) { g.plats.push(...out); g.plats.sort((a, b) => a.bx - b.bx); } } }
function geysFit(g){   /* Nov 23: lava shoots up in the open space BETWEEN platforms, never straight up under one */
  const ext = q => (q.hw || PLAT_HW) + (q.type === 'h' ? (q.amp || 0) : 0) + 20, sp = g.plats.map(q => [q.bx - ext(q), q.bx + ext(q)]).sort((a, b) => a[0] - b[0]), open = []; let c = g.x0 + 40;
  for (const [a, b] of sp) { if (a - c >= 130) open.push([c, a]); c = Math.max(c, b); } if (g.x1 - 40 - c >= 130) open.push([c, g.x1 - 40]);
  const used = new Set(), keep = [];
  for (const y of g.geys) { let best = -1, bd = 1e9; open.forEach(([a, b], i) => { if (used.has(i)) return; const d = Math.abs((a + b)/2 - y.x); if (d < bd) { bd = d; best = i; } });
    if (best < 0 || bd > 700) continue; used.add(best); y.x = (open[best][0] + open[best][1])/2; keep.push(y); }
  g.geys.length = 0; g.geys.push(...keep); }
function sepPlats(g){   /* Nov 23: no two slabs ever overlap: where two sit on top of each other (sliders counted at their full swing), the lesser one goes */
  const P = g.plats, ext = q => (q.hw || PLAT_HW) + (q.type === 'h' ? (q.amp || 0) : 0), rank = q => (q.skMid ? 5 : 0) + (q.hw ? 3 : 0) + (q.type === 'bounce' ? 2 : 0) + (q.foot ? -2 : 0);
  for (let pass = 0; pass < 3; pass++) { let hit = false;
    for (let i = 0; i < P.length && !hit; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j];
      if (Math.abs(a.bx - b.bx) < ext(a) + ext(b) + 24 && Math.abs(a.by - b.by) < 150 + (a.type === 'v' || b.type === 'v' ? 60 : 0)) { P.splice(rank(a) >= rank(b) ? j : i, 1); hit = true; break; } }
    if (!hit) break; } }
function genGap(){
  const n = gaps.length, d = craterDiff(n), lvl = Math.min(1, d/6);
  const G = EDGE.grid, x0 = G ? Math.round((nextGapX - EDGE.lip)/G)*G + EDGE.lip : nextGapX, plats = [], loot = [], geys = [], cabs = [];   // line craters up with the road's repeating pattern
  const B = { x: x0, last: 0,
    air: (k = 1) => Math.min(AIR_MAX, (300 + Math.random()*45 + lvl*25)*k),   /* Nov 23: matched to his real running jump (about 500 from take-off to touchdown): a jump from the edge lands near the middle of the next slab */                 /* open air before the next platform: sized for a running jump (about 420 of reach), wider as it gets harder */
    low: () => { B.last = Math.max(30, Math.min(75, (B.last || 52) + (Math.random() - 0.5)*40)); return B.last; },
    raw: (type, cx, top, o = {}) => { const hA = type === 'h' ? (o.amp || 50) : 0, prev = plats[plats.length - 1];
      if (type === 'h' && prev && prev.type === 'h') o = Object.assign({}, o, {spd: prev.spd*(1.45 + Math.random()*0.25)});   /* two sliders in a row never drift together: the second one swings noticeably faster, so they line up often */
      plats.push({type, bx: cx, by: GROUND_Y + top, x: cx, y: GROUND_Y + top, amp: type === 'v' ? (o.amp || 50) : hA, spd: o.spd || 1.3 + Math.random()*0.6, ph: Math.random()*6.28,
        hw: o.long ? LONG_HW : type === 'bounce' ? 104 : 0, saw: !!o.saw, sens: o.sens || 1, ang: 0, key: o.long ? (type === 'crumble' ? 'lc1' : 'sl_long') : type === 'crumble' ? 'cr1' : type === 'bounce' ? 'bp1' : (Math.random() < 0.5 ? 'sl1' : 'sl2'), st: 'idle', t: 0, dx: 0, dy: 0, fade: 1, fallY: 0, fallV: 0, vib: Math.random() < 0.25}); return cx; },
    plat: (type, air, top, o = {}) => { const hA = type === 'h' ? (o.amp || 50)*0.5 : 0, HW = o.long ? LONG_HW : PLAT_HW, sw = 1.5*(2*hA + (B.lastSwing || 0));
      air = Math.max(200, Math.min(air, AIR_MAX, AIR_MAX + 60 - sw));   /* (Nov 22: never closer than a short hop, so platforms don't crowd together) */ B.lastSwing = 2*hA;   /* never a gap wider than a comfy running jump, even when sliders swing apart */
      const cx = B.x + air + HW + hA; B.raw(type, cx, top, o); B.x = cx + HW + hA; B.lastCx = cx; B.lastTop = top; return cx; },
    plats, item: (type, dh) => loot.push({type, x: B.lastCx, h: B.lastTop + dh}),
    itemAt: (type, x, h, high) => loot.push({type, x, h, high}),
    geyser: (x, i) => geys.push({x, ph: i*1.15 + Math.random()*0.4, t: 0}),
    cable: o => cabs.push(Object.assign(o, {p: 0, used: false})),
    itemOn: (type, dh) => { const p = plats[plats.length - 1]; loot.push({type, x: p.bx, h: p.by - GROUND_Y + dh, plat: p, dh}); } };
  const count = (L.tutorial && TUT.sk) ? 1 : PLAN_SLOT ? 10 : Math.max(1, Math.min(6, 1 + Math.floor(d/2) + (Math.random() < 0.5 ? 1 : 0)));          /* a room or two at first, about one more every two notches */
  const pool = Object.keys(ROOMS).filter(k => !ROOMS[k].rest && !ROOMS[k].only && (ROOMS[k].tier < 3 || d >= 4)).concat(['lift', 'slide', 'tall', 'zig', 'climb', 'seesaw', 'seesaw', 'runway', 'cable']).concat(Object.keys(ROOMS).filter(k => ROOMS[k].only && [].concat(ROOMS[k].only).includes(L.theme || 'day')).flatMap(k => [k, k]));   /* movers come up more often */
  const names = [], plan = []; let hard = 0;
  for (let i = 0; i < count; i++) {
    let k; if (hard >= 2 && d < 6) { k = 'rest'; hard = 0; }            /* a breather after two rooms in a row (fewer of these later) */
    else { do { k = pool[(Math.random()*pool.length) | 0]; } while (plan.length && k === plan[plan.length - 1] && pool.length > 1); hard++; }
    if ((d === 0 && i === 0) || (L.tutorial && TUT.sk)) k = 'hop'; plan.push(k); }                                  /* the very first crater opens gently */
  { /* Nov 23, flow: a crater reads as one line. It opens on a steady slab whenever it can (so the launch mattress in front of it has
       somewhere to land), and a zip line is saved for the far end, so the ride carries him out toward the exit and the next bounce. */
    const steady = ['hop', 'up', 'down', 'geyser', 'bounce', 'seesaw', 'crumbleL', 'tide', 'climb', 'cable', 'rest'];
    if (!steady.includes(plan[0])) { const j = plan.findIndex((k, i) => i > 0 && steady.includes(k) && k !== 'rest' && k !== 'cable'); if (j > 0) { const t = plan[0]; plan[0] = plan[j]; plan[j] = t; } }
    const ci = plan.lastIndexOf('cable'); if (ci >= 0 && ci < plan.length - 1) { plan.splice(ci, 1); plan.push('cable'); }
    for (let i = 1; i < plan.length; i++) if (plan[i] === plan[i - 1] && plan[i] !== 'hop') { const j = plan.findIndex((k, q) => q > i && k !== plan[i]); if (j > 0) { const t = plan[i]; plan[i] = plan[j]; plan[j] = t; } } }
  if (CRS && CRS.rooms) { const rm = CRS.rooms.filter(k => ROOMS[k]); if (rm.length) { plan.length = 0; for (const k of rm) plan.push(k); } }   /* Dec 1 (editor version): a beginner course crater: its rooms are set by the course */
  let AFLOW = null; try { AFLOW = window.__CF && window.__CF.flow ? window.__CF.flow() : null; } catch (_) {}
  try { if (!AFLOW && (SET.ctl === 'auto' || SET.ctl === 'bot') && window.__CF && window.__CF.flow3) AFLOW = window.__CF.flow3; } catch (_) {}   /* Nov 29: in Auto every crater is built for momentum, even if the controls module hasn't caught up yet */   /* Nov 28: test version, Auto only: a momentum-built crater replaces the rooms */
  if (AFLOW) { let ok = false; for (let tr = 0; tr < 6 && !ok; tr++) { try { plats.length = 0; loot.length = 0; geys.length = 0; cabs.length = 0; B.x = x0; AFLOW.build(B, d, x0, {PLAN_SLOT, GAP_LIMIT, G, lipR: EDGE.lipR, hw: pHW, sk: !!PLAN_SK || SKATE_GO, zipF: !!(CRS && CRS.zip)}); ok = true; } catch (err) { console.warn('flow crater', err); } }   /* Nov 29: a failed build tries again rather than falling back to the hand-made rooms */
    if (ok) { plan.length = 0; names.push('flow'); } else AFLOW = null; }
  for (let i = 0; i < plan.length; i++) { let k = plan[i]; if (window.__room) k = window.__room;
    if (PLAN_SLOT && names.length && B.x - x0 >= PLAN_SLOT*0.78) break;   /* a planned crater: rooms keep coming until its length is filled */
    const keep = {n: plats.length, l: loot.length, gy: geys.length, cb: cabs.length, x: B.x, last: B.last, sw: B.lastSwing};
    ROOMS[k].make(B, d);
    if (B.x + 260 > GAP_LIMIT) { plats.length = keep.n; loot.length = keep.l; geys.length = keep.gy; cabs.length = keep.cb; B.x = keep.x; B.last = keep.last; B.lastSwing = keep.sw;
      if (!names.length) { ROOMS.hop.make(B, d); names.push('hop'); } break; }
    names.push(k);
  }
  let x1 = B.x + Math.max(60, Math.min(B.air(), AIR_MAX + 20 - 1.5*(B.lastSwing || 0)));   /* the last jump back onto solid ground is a running jump too */
  if (G) x1 = Math.ceil((B.x + 100 - EDGE.lipR)/G)*G + EDGE.lipR;   /* brick pattern snap: lands the gap between 100 and 300 */   /* snapping to the brick pattern only ever makes the last gap wider, never narrower */
  if (AFLOW && AFLOW.x1 != null) x1 = AFLOW.x1;
  for (let i = geys.length - 1; i >= 0; i--) if (geys[i].x < x0 + 90 || geys[i].x > x1 - 90) geys.splice(i, 1);   /* geysers only ever live inside the crater */
  const g = {x0, x1, plats, rooms: names, loot, geys, cabs, tide: !!B.tide, turret: !CRS && d >= 1 && names.length >= 2 && !cabs.length && Math.random() < 0.6, turretOn: false};   /* Nov 20: no fireball flyer over a crater that has a zip line */
  if (AFLOW) { g.flowAuto = true; g.turret = false; g.aw0 = AFLOW.aw0; g.flowMulti = !!AFLOW.multi; }
  if (false && !g.turret && d >= 1 && names.length >= 2 && Math.random() < 0.55) g.caster = true;   /* benched (Nov 17): the bat-winged Ember Caster is out for now */   /* the Ember Caster: a winged demon that hovers over the crater and lobs fireballs */
  { let n = AFLOW ? 9 : 0; const pool = ['taco', 'snack', 'brush', 'cash', 'snack', 'brush'];   /* stop-and-hop treats: hung high over a still platform, only reachable by standing still and jumping straight up */
    for (const p of plats) { if (n >= 2 || p.type !== 'static' || p.saw || p.by - GROUND_Y < -150 || Math.random() > 0.4) continue;
      if (loot.some(l => Math.abs(l.x - p.bx) < 160)) continue;
      loot.push({type: pool[(Math.random()*pool.length) | 0], x: p.bx, h: p.by - GROUND_Y - 362, high: true}); n++; } }
  if (g.turret) { const st = plats.filter(p => p.type === 'static' && !p.saw && !p.hw);   /* a taco floating right in the shooter's firing line: grab it between shots */
    if (st.length) { const p = st[st.length - 1]; if (!loot.some(l => Math.abs(l.x - p.bx) < 90)) loot.push({type: 'taco', x: p.bx, h: DEMON.air.y + 238 - 138, lane: true}); } }
  for (const it of loot) items.push({type: it.type, x: it.x, h: it.h, bob: Math.random()*6, crater: true, high: it.high, plat: it.plat, dh: it.dh, lane: it.lane});
  { const prev = gaps.length ? gaps[gaps.length - 1].x1 : -1e9, board = PLAN_SK != null ? x0 - PLAN_SK : SKATE_GO ? (gaps.length ? prev + 320 : L.__skNoCr ? (window.__NEW && GOLEM_TEST === 'poles' ? START_X + 900 + 3*5200 + 4700 : START_X + 600) : Math.max(START_X + 400, x0 - 6800)) : Math.max(x0 - 6800, prev + 260), SL = x0 - board;
    if ((PLAN_SK != null ? PLAN_SK > 0 : (SKATE_GO || (gaps.length >= 1 && !gaps.some(q => q.skate)))) && SL >= 1300 && (!L.tutorial || TUT.sk) && !BOSS.on && SK_THEMES.includes(L.theme || 'day')) { const ra = [], LENS = [2100, 2300, 2600, 3000, 3500, 4200]; let rx = board + (L.__skNoCr ? 1800 : Math.max(420, SL*0.08));   /* Dec 1 (editor version): the pole test street keeps its board until after the 4th pole, so the first 4 poles are thrown on foot (landing rolls) */   /* long rails: at least 3x the old 340, some much longer, with room to land and hop on the next */
      while (true) { let len = LENS[Math.floor(Math.random()*LENS.length)]; const room = x0 - 150 - 650 - rx; if (room < 2100) break; len = Math.min(len, room); ra.push([rx, rx + len]); rx += len + (L.__skNoCr ? 2600 + Math.random()*2200 : 480 + Math.random()*320); }
      if (!ra.length) ra.push([board + SL*0.12, board + SL*0.12 + Math.max(340, Math.min(2100, SL*0.6))]); g.skate = {board, rails: ra, r0: ra[0][0], r1: ra[0][1], ramp: x0 - 150, got: false}; skMids(g); } }   /* one skate stretch every St Pete and Chapel level (the first crater with room): grab the board, grind the rail, launch off the ramp over the whole crater */
  sepPlats(g); geysFit(g);
  gaps.push(g);
  hoops.push({x: x0 - 520, on: false, t: 0, hide: !['day', 'thrift', 'beach'].includes(L.theme || 'day')});   /* Nov 21: hoops only in Chapel, Thrift and St Pete; elsewhere it's a silent restart point */
  nextGapX = x1 + 2600 + Math.random()*900;
}
// city windows: most glow and fade gently, some flicker like old bulbs, a few switch off for a while
const CITY_WIN = [[869, 241, 4, 4], [546, 243, 4, 2], [592, 169, 2, 2], [605, 256, 12, 2], [837, 265, 13, 5], [125, 198, 3, 2], [481, 169, 5, 3], [314, 163, 2, 2], [313, 109, 5, 6], [790, 256, 2, 4], [529, 243, 4, 2], [304, 163, 2, 2], [960, 240, 2, 2], [42, 254, 6, 2], [552, 192, 2, 3], [560, 256, 3, 4], [845, 275, 5, 4], [1014, 256, 4, 4], [556, 144, 8, 2], [481, 187, 5, 3], [54, 277, 4, 3], [302, 109, 7, 7], [772, 257, 4, 3], [606, 243, 2, 2], [663, 273, 10, 4], [1005, 257, 4, 3], [98, 268, 4, 3], [545, 169, 2, 2], [588, 168, 3, 4], [122, 276, 17, 4], [588, 192, 6, 3], [595, 243, 7, 3], [577, 220, 6, 2], [318, 117, 2, 3], [526, 277, 8, 6], [512, 212, 3, 3], [955, 226, 2, 2], [486, 243, 5, 3], [522, 182, 4, 3], [829, 265, 3, 3], [609, 243, 6, 3], [352, 279, 2, 2], [1013, 276, 11, 3], [538, 244, 5, 2], [54, 254, 2, 2], [291, 109, 6, 11], [863, 241, 4, 4], [530, 168, 4, 3], [781, 270, 3, 4], [754, 219, 3, 2], [512, 243, 2, 2], [130, 250, 2, 2], [375, 265, 5, 2], [1022, 257, 2, 2], [999, 257, 2, 2], [955, 240, 2, 2], [558, 243, 2, 2], [130, 236, 2, 2], [782, 257, 2, 2], [842, 178, 2, 2], [496, 243, 2, 2], [794, 270, 5, 4], [314, 117, 2, 2], [501, 243, 5, 3], [842, 276, 2, 2], [882, 242, 2, 2], [794, 257, 3, 3], [656, 273, 2, 2], [520, 243, 5, 2], [786, 270, 6, 4]].map((w, i) => ({x: w[0], y: w[1], w: w[2], h: w[3], kind: i % 10 < 6 ? 'soft' : i % 10 < 9 ? 'flick' : 'off', ph: (i*2.399) % 6.28, sp: 0.6 + ((i*7) % 10)/10}));
function drawTwinkles(ox, oy, k){
  const t = S.t || 0;
  ctx.save();
  for (const W of CITY_WIN) {
    const cx = ox + W.x + W.w/2, cy = oy + W.y + W.h/2;
    let a = 0, dark = 0;
    if (W.kind === 'soft') a = Math.max(0, Math.sin(t*W.sp*0.45 + W.ph))*0.3;
    else if (W.kind === 'flick') { const n = Math.sin(t*6*W.sp + W.ph)*Math.sin(t*2.3 + W.ph*3); a = n > 0.5 ? 0.35 : 0; dark = n < -0.75 ? 0.3 : 0; }
    else { dark = Math.sin(t*0.18*W.sp + W.ph) > 0.55 ? 0.6 : 0; }
    if (dark) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = dark*k; ctx.fillStyle = '#15182c'; ctx.fillRect(ox + W.x - 0.5, oy + W.y - 0.5, W.w + 1, W.h + 1); }
    if (a) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*k; const r = Math.max(W.w, W.h)*1.4 + 2;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,225,150,.9)'); g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r*2, r*2); }
  }
  ctx.restore();
}
// night sky: twinkling stars + the occasional shooting star
const STARS = Array.from({length: 120}, (_, i) => { const h = n => (Math.sin(n*12.9898 + i*78.233)*43758.5453) % 1; const a = Math.abs(h(1)), b = Math.abs(h(2)), c = Math.abs(h(3));
  return {x: a*2200, y: Math.pow(b, 1.4)*300, r: 0.5 + c*1.3, tw: i % 3 === 0, ph: c*6.28, sp: 1.2 + a*2.5}; });
let SHOOT = null, SHOOT_T = 4;
// neon blade signs hung off the buildings: each glows on its own and now and then flickers
const NEON_GLOW = {};
function neonGlow(k){
  if (NEON_GLOW[k] || !img[k]) return NEON_GLOW[k];
  const im = img[k], p = 40, c = document.createElement('canvas'); c.width = im.width + p*2; c.height = im.height + p*2;
  const g = c.getContext('2d'); g.filter = 'blur(14px) saturate(1.6)'; g.drawImage(im, p, p); g.filter = 'blur(5px)'; g.drawImage(im, p, p);
  return NEON_GLOW[k] = c;
}
function drawNeon(list, tx, ty){
  const H = 118, top = 172 + ty + 50 - 20 - 28;                       // bracket sits just under the second-floor windows
  list.forEach(([k, bx], i) => { const im = img[k]; if (!im) return;
    const w = H*im.width/im.height, x = tx + bx, y = top;
    ctx.drawImage(im, x, y, w, H);
    let a = 0.55 + 0.12*Math.sin(S.t*2.2 + i*1.7);
    const f = (S.t*0.23 + i*0.37) % 1; if (f < 0.035) a *= (Math.floor(S.t*24) % 2) ? 0.15 : 0.9;   // a quick buzz-flicker every few seconds
    const gl = neonGlow(k); if (!gl) return; const sc = H/im.height;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    ctx.drawImage(gl, x - 40*sc, y - 40*sc, gl.width*sc, gl.height*sc); ctx.restore(); });
}
// street furniture standing ON the sidewalk (moves with it), skipping craters, hoops, the sign and the meeting spot
function lineupShadow(sh, x, B, W, H){   /* overhead store lights: soft shadows straight down. Tall open racks (clothes hang high off the floor) cast faint, wide, blurry shadows;
     solid shelves sitting near the floor cast darker, tighter ones; every foot gets a small sharp contact shadow where it touches */
  const rack = sh.rack, cx = x + W/2;
  ctx.save();
  { const rx = W/2 + (rack ? 26 : 12), ry = rack ? 10 : 7, a = rack ? 0.22 : 0.36;   /* soft pool on the floor around the base */
    ctx.save(); ctx.translate(cx, B + 1); ctx.scale(1, ry/rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(40,30,30,${a})`); g.addColorStop(0.65, `rgba(40,30,30,${a*0.6})`); g.addColorStop(1, 'rgba(40,30,30,0)');
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx*2, rx*2); ctx.restore(); }
  { const h = sh.gap + 3, g = ctx.createLinearGradient(0, B - h, 0, B + 1);   /* the floor right under the object, seen through the gap below the clothes or bottom shelf */
    g.addColorStop(0, 'rgba(35,25,25,0)'); g.addColorStop(1, `rgba(35,25,25,${rack ? 0.32 : 0.5})`);
    ctx.fillStyle = g; ctx.fillRect(x + 4, B - h, W - 8, h + 1); }
  for (const [a, b] of sh.feet) { const fx = x + (a + b)/2, fw = (b - a)/2 + 3;   /* contact shadows */
    ctx.fillStyle = 'rgba(25,18,18,.28)'; ctx.beginPath(); ctx.ellipse(fx, B + 1, fw + 5, 3.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(20,14,14,.45)'; ctx.beginPath(); ctx.ellipse(fx, B + 0.5, fw, 1.6, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

/* ================= STADIUM LIFE ================= */
const STAD = {period: 11, speed: 0.16};   /* a wave goes around every 11s */
function stadWave(u){   /* u = 0..1 position around the bowl -> 0..1 how far those fans are out of their seats right now */
  const t = (S.t % STAD.period)/STAD.period, d = ((u - t*1.6 + 0.3) % 1.6 + 1.6) % 1.6 - 0.3;   /* the crest sweeps left to right, then a quiet gap */
  return d > -0.09 && d < 0.09 ? Math.pow(Math.cos(d/0.09*Math.PI/2), 2) : 0;
}
function crowdWave(im, off, w, y, viewW){   /* near crowd: drawn in narrow strips so each column of fans can bob and stand for the wave */
  const SW = 14;
  for (let x = off; x < viewW; x += w) for (let sx = 0; sx < w; sx += SW) { const X = x + sx; if (X > viewW || X + SW < 0) continue;
    const u = X/viewW, seed = Math.floor((sx + 7)/28), bob = Math.sin(S.t*5.2 + seed*1.9)*0.9 + Math.sin(S.t*8.1 + seed*0.7)*0.5, up = 0;
    ctx.drawImage(im, sx, 0, Math.min(SW, w - sx), im.height, Math.floor(X), y - up + bob, Math.min(SW, w - sx) + 0.6, im.height + up + 2); }
}
const JT_GC = {}; function jtGrade(k, c){   /* Nov 27: a jumbotron clip recoloured with the stadium's own time-of-day grade (the same one the crater pieces use), made once */
  const src = img[k]; if (!src || !src.width) return null; const id = k + c; if (JT_GC[id]) return JT_GC[id]; const G = TOD_GRADE.stadium, P = G && G.t[c]; if (!P) return src;
  const [m0, g, m1] = P, cv = document.createElement('canvas'); cv.width = src.naturalWidth || src.width; cv.height = src.naturalHeight || src.height; const x = cv.getContext('2d'); x.drawImage(src, 0, 0);
  try { const d = x.getImageData(0, 0, cv.width, cv.height), p = d.data; for (let i = 0; i < p.length; i += 4) { p[i] = p[i]*g[0] + m1[0] - m0[0]*g[0]; p[i + 1] = p[i + 1]*g[1] + m1[1] - m0[1]*g[1]; p[i + 2] = p[i + 2]*g[2] + m1[2] - m0[2]*g[2]; } x.putImageData(d, 0, 0); } catch (_) { return src; }
  return JT_GC[id] = cv; }
function stadiumLife(px, py, viewW, life){
  const LF = life || {k: 0.62, flash: [[480, 1590, 262, 336], [390, 1700, 404, 512]], screens: [[[48, 170], [252, 185], [252, 282], [48, 272]], [[1663, 243], [1790, 231], [1790, 331], [1662, 336]]], cannon: [1925, 398], span: 2172};   /* where the screens / cannon / crowd sit on this panorama */
  const k = LF.k, P = (x, y) => [px + x*k, py + y*k], t = S.t;
  /* crowd shimmer: tiny camera flashes around the bowl */
  for (let i = 0; i < 5; i++) { const s = Math.floor(t*3 + i*7.3), r = n => { const v = Math.sin(s*127.1 + n*311.7 + i*74.7)*43758.5453; return v - Math.floor(v); };
    const f = (t*3 + i*7.3) % 1; if (f > 0.35 || !LF.flash.length) continue; const rows = LF.flash[i % LF.flash.length], [X, Y] = P(rows[0] + r(1)*(rows[1] - rows[0]), rows[2] + r(2)*(rows[3] - rows[2]));
    ctx.fillStyle = `rgba(255,255,255,${0.9*(1 - f/0.35)})`; ctx.beginPath(); ctx.arc(X, Y, 1.6, 0, 7); ctx.fill(); }
  /* jumbotrons: replay clips fitted to each screen's exact (slightly tilted) corners, switching with a burst of static */
  const screen = (q, off) => { const [A, B, , D] = q.map(p => P(p[0], p[1])), clips = [0, 1, 2, 3].map(i => LF.grade ? jtGrade('s_clip' + i, LF.grade) : img['s_clip' + i]).filter(Boolean); if (!clips.length) return;
    const n = Math.floor(t/4.5 + off), ci = clips[n % clips.length], since = t - (n - off)*4.5, W = ci.width, H = ci.height;
    const ux = B[0] - A[0], uy = B[1] - A[1], vx = D[0] - A[0], vy = D[1] - A[1], sw = Math.min(W, H*Math.hypot(ux, uy)/Math.hypot(vx, vy));
    ctx.save(); ctx.beginPath(); q.map(p => P(p[0], p[1])).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.clip();
    ctx.transform(ux/sw, uy/sw, vx/H, vy/H, A[0], A[1]); ctx.drawImage(ci, (W - sw)/2, 0, sw, H, 0, 0, sw, H);
    if (CHS.on && STORM.k > 0.02) { const nz = jtNoise(), f = nz[Math.floor(t*24 + off*3) % nz.length]; ctx.save(); ctx.globalAlpha = Math.min(1, STORM.k*1.4); ctx.imageSmoothingEnabled = false; ctx.drawImage(f, 0, 0, sw, H); ctx.restore(); }   /* boss chase: the screens lose signal, nothing but static */
    if (since < 0.18) for (let yy = 0; yy < H; yy += 4) { ctx.fillStyle = `rgba(${Math.random() < 0.5 ? 255 : 30},${Math.random() < 0.5 ? 255 : 30},${Math.random() < 0.5 ? 255 : 30},${0.7*(1 - since/0.18)})`; ctx.fillRect(Math.random()*sw*0.3, yy, sw, 3); }
    /* make it read as a lit LED wall: brighter than the daylight around it, a grid of diodes, a slow refresh band, darker corners and a glare streak on the glass */
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = LF.grade ? 0.14 : 0.28; ctx.drawImage(ci, (W - sw)/2, 0, sw, H, 0, 0, sw, H); ctx.globalAlpha = 1;   /* (morning: a softer glow, it's daylight) */
    ctx.fillStyle = LF.grade ? 'rgba(70,110,255,.05)' : 'rgba(70,110,255,.10)'; ctx.fillRect(0, 0, sw, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0,0,0,.22)'; for (let yy = 0; yy < H; yy += 6) ctx.fillRect(0, yy, sw, 1.6); for (let xx = 0; xx < sw; xx += 6) ctx.fillRect(xx, 0, 1.6, H);
    { const by = ((t*0.35 + off*0.3) % 1.4 - 0.2)*H, g = ctx.createLinearGradient(0, by - 26, 0, by + 26); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, by - 26, sw, 52); }
    { const g = ctx.createRadialGradient(sw/2, H/2, H*0.35, sw/2, H/2, sw*0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, sw, H); }
    { const g = ctx.createLinearGradient(0, 0, sw*0.6, H); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(0.28, 'rgba(255,255,255,.04)'); g.addColorStop(0.3, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, sw, H); }
    if (Math.sin(t*37 + off*5) > 0.985) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, sw, H); }   /* the odd flicker */
    ctx.restore();
    { const [a0, b0, c0, d0] = q.map(p => P(p[0], p[1])), cx = (a0[0] + c0[0])/2, cy = (a0[1] + c0[1])/2, r = Math.hypot(b0[0] - a0[0], d0[1] - a0[1])*0.75;   /* light spilling off the screen */
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, r*0.4, cx, cy, r); g.addColorStop(0, 'rgba(150,190,255,.16)'); g.addColorStop(1, 'rgba(150,190,255,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r*2, r*2); ctx.restore(); } };
  LF.screens.forEach((q, i) => screen(q, i*2));
  /* pirate ship cannon: flash, then a smoke ball that rolls out and drifts up */
  if (LF.cannon) { const T = 9, c = t % T, [X, Y] = P(LF.cannon[0], LF.cannon[1]);
    if (c < 0.12) { ctx.fillStyle = `rgba(255,220,120,${1 - c/0.12})`; ctx.beginPath(); ctx.arc(X - 6, Y, 9 - c*30, 0, 7); ctx.fill(); }
    if (c < 3.2) for (let i = 0; i < 7; i++) { const a = Math.max(0, 1 - c/3.2), e = 1 - Math.exp(-c*2.2), ang = i*0.9, r = 4 + e*(9 + i*1.3) + c*2;
      ctx.fillStyle = `rgba(235,235,240,${0.55*a})`; ctx.beginPath(); ctx.arc(X - 8 - e*(26 + i*3) + Math.cos(ang)*5*e, Y - c*7 - Math.sin(ang)*6*e - i*c*1.2, r, 0, 7); ctx.fill(); }
    if (c < 0.3 && X > -40 && X < viewW + 40) S.shake = Math.max(S.shake || 0, 0.06); }
  /* pelicans gliding over the field */
  if (img.pel_glide) for (let i = 0; i < 3; i++) { const sp = 26 + i*9, span = LF.span*k + 300, x = px + span - ((t*sp + i*span/3) % span) - 150, y = py + (120 + i*46 + Math.sin(t*0.7 + i*2)*10)*1, sc = 0.2 + i*0.05, im = img.pel_glide;
    ctx.save(); ctx.globalAlpha = 0.85; ctx.translate(x, y); ctx.rotate(Math.sin(t*1.3 + i)*0.05); ctx.drawImage(im, -im.width*sc/2, -im.height*sc/2 + Math.sin(t*4 + i)*1.5, im.width*sc, im.height*sc); ctx.restore(); }
}
function drawLineup(Ly, cam, viewW){   /* a fixed run of freestanding racks and shelves that repeats as one group */
  const ims = Ly.lineup.map(k => img[k]).filter(Boolean); if (!ims.length) return;
  const total = ims.reduce((t, im) => t + im.width + Ly.gap, 0), off = cam*Ly.speed;
  for (let k = Math.floor(off/total) - 1; k <= Math.floor((off + viewW)/total) + 1; k++) {
    let x = k*total - off;
    Ly.lineup.forEach((k, i) => { const im = img[k]; if (!im) return; if (x < viewW + 60 && x + im.width > -60) { if (Ly.shade && Ly.shade[k]) lineupShadow(Ly.shade[k], Math.round(x), Ly.base, im.width, im.height); ctx.drawImage(im, Math.round(x), Ly.base - im.height); } x += im.width + Ly.gap; });
  }
}
function drawPillar(im, cx, py){   /* support column: capital pressed up against the slab overhead, base on the floor, plain shaft stretched between */
  const w = im.width, lip = -VIEW.top - 4 + img[THEME.overL].height - 44, H = im.height, c1 = Math.round(H*0.47), b0 = Math.round(H*0.89), X = Math.round(cx - w/2);
  const sh = Math.max(4, (py - (H - b0)) - (lip + c1));
  { const g = ctx.createLinearGradient(0, lip - 26, 0, lip + 6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = g; ctx.fillRect(X - 14, lip - 26, w + 28, 32); }
  ctx.drawImage(im, 0, 0, w, c1, X, lip, w, c1); ctx.drawImage(im, 0, c1, w, b0 - c1, X, lip + c1, w, sh + 1); ctx.drawImage(im, 0, b0, w, H - b0, X, py - (H - b0), w, H - b0);
  return lip;
}
function drawCritters(C, cam, viewW){ if (STORM.k >= 1) return; if (STORM.k > 0) { ctx.save(); ctx.globalAlpha = 1 - STORM.k; drawCritters0(C, cam, viewW); ctx.restore(); return; } drawCritters0(C, cam, viewW); }   /* cats, cranes and gators get out of the rain */
function drawCritters0(C, cam, viewW){   // animals that just stand there: scattered, never on a grid
  const c = cam*C.speed, sp = C.sp, sc = C.sc || 1;
  for (let i = Math.floor((c - 300)/sp); i*sp < c + viewW + 300; i++) {
    const r = (((i + 7)*2654435761) >>> 0) % 1000/1000, im = img[C.keys[((i % C.keys.length) + C.keys.length) % C.keys.length]]; if (!im || (!C.fixed && r < 0.22)) continue;
    const wx = i*sp + (C.ph || 0) + (C.fixed ? 0 : (r - 0.5)*sp*0.6);
    if (C.clear && (wx < START_X + 500 || wx > END_X - 500 || gaps.some(g => wx > g.x0 - C.clear && wx < g.x1 + C.clear))) continue;   // only where the street is whole
    const w = im.width*sc, h = im.height*sc, x = Math.round(wx - c - w/2);
    if (r > 0.6 && !C.fixed) { ctx.save(); ctx.translate(x + w, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, C.base - h, w, h); ctx.restore(); }
    else ctx.drawImage(im, x, C.base - h, w, h);
  }
}
function drawWires(W, cam, viewW){   // one row of power poles with sagging lines between them
  const c = cam*W.speed + (W.ph || 0), sp = W.sp, i0 = Math.floor(c/sp) - 1, i1 = Math.floor((c + viewW)/sp) + 1;
  ctx.save(); ctx.strokeStyle = W.col; ctx.fillStyle = W.col; ctx.lineCap = 'round';
  const rows = !window.__NEW ? [-W.arm, 0, 0, -W.arm*0.35, W.arm, 0, -W.arm*0.7, W.arm*0.9, W.arm*0.7, W.arm*0.9] : W.__rows || (W.__rows = [-W.arm, 0, 0, -W.arm*0.35, W.arm, 0, -W.arm*0.7, W.arm*0.9, W.arm*0.7, W.arm*0.9]);   /* Dec 1 (15:50): made once, not every frame */
  ctx.lineWidth = Math.max(1, W.w*0.28);
  for (let i = i0; i <= i1; i++) { const x = i*sp - c;
    for (let r = 0; r < 10; r += 2) { const dx = rows[r], dy = rows[r + 1]; ctx.beginPath(); ctx.moveTo(x + dx, W.top + dy); ctx.quadraticCurveTo(x + sp/2, W.top + dy + W.sag*2, x + sp + dx, W.top + dy); ctx.stroke(); } }
  for (let i = i0; i <= i1; i++) { const x = Math.round(i*sp - c);
    ctx.fillRect(x - W.w/2, W.top - W.arm*0.45, W.w, W.base - W.top + W.arm*0.45);
    ctx.fillRect(x - W.arm - 2, W.top - 1, W.arm*2 + 4, Math.max(2, W.w*0.6)); ctx.fillRect(x - W.arm*0.7 - 2, W.top + W.arm*0.9 - 1, W.arm*1.4 + 4, Math.max(2, W.w*0.5));
    ctx.fillRect(x + W.w*0.3, W.top + W.arm*1.5, W.w*1.1, W.arm*0.8); }   // little transformer can
  ctx.restore();
}
function drawProps(cam, viewW, base0){
  const P = THEME.props; if (!P) return;
  const SP = THEME.propSP || 190, base = base0;   // standing on the pavers
  const ST = []; if (THEME.statues && img.r_pano) { const P = img.r_pano.width/0.3, n = THEME.statues.length;   /* one set of statues per lap of the skyline, evenly spaced */
    for (let k = Math.floor((cam - START_X - P)/P); k <= Math.floor((cam + viewW - START_X)/P) + 1; k++) THEME.statues.forEach((s, i) => ST.push({k: s, x: START_X + P*(k + (i + 0.5)/n)})); }   /* evenly spread so you meet each one once over the whole walk */
  for (let i = Math.max(0, Math.floor((cam - 300)/SP)); i*SP < cam + viewW + 300; i++) {
    const k = P[i % P.length], im = img[k]; if (!im) continue;
    const j = THEME.propJit ? (((i*2654435761) >>> 0) % 1000)/1000 : 0.5;   // scattered, not on a grid
    if (THEME.propJit && j < 0.18) continue;
    const x = i*SP + 40 + (j - 0.5)*SP*0.7, w = im.width, hw = w/2 + 30;
    if (ST.some(s => Math.abs(s.x - x) < 170)) continue;
    if (k === 's_fan5' && Math.abs(x - (END_X + 88)) < 700) continue;   /* no selfie group crowding the spot where the buyer waits */   /* give each statue its own clear stretch of railing */
    const py = base + ((THEME.propDY && THEME.propDY[k]) || 0);
    if (THEME.propShadow) { const rx = w*0.55 + 8, sx = x - cam;   /* soft overhead-light pool, plus a darker contact line where it touches */
      ctx.save(); ctx.translate(sx, py); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, 'rgba(35,25,25,.42)'); g.addColorStop(0.6, 'rgba(35,25,25,.22)'); g.addColorStop(1, 'rgba(35,25,25,0)'); ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx*2, rx*2); ctx.restore();
      ctx.fillStyle = 'rgba(20,14,14,.35)'; ctx.beginPath(); ctx.ellipse(sx, py, w*0.42, 2.2, 0, 0, 7); ctx.fill(); }
    if (k === THEME.pillar && THEME.overL && img[THEME.overL]) drawPillar(im, x - cam, py);
    else ctx.drawImage(im, Math.round(x - cam - w/2), py - im.height);
  }
  for (const s of ST) { const im = img[s.k]; if (im && s.x - cam > -200 && s.x - cam < viewW + 200) ctx.drawImage(im, Math.round(s.x - cam - im.width/2), base + 4 - im.height); }
  drawChickens(cam, viewW, 'pave');
  const C = THEME.crowd; if (!C) return;   // groups of club-goers hanging out on the pavers, shuffled so the same group doesn't repeat back to back
  const CS = SP*0.95;
  for (let j = Math.max(0, Math.floor((cam - 400)/CS)); j*CS < cam + viewW + 400; j++) {
    const h = (j*2654435761 >>> 0) % 1000, k = C[(j*3) % C.length], im = img[k]; if (!im) continue;
    const dens = 0.62 + 0.38*Math.sin(j*0.71) + 0.25*Math.sin(j*0.29 + 1.3);   // clumps of groups, then sparse stretches
    if (h/1000 > dens) continue;
    const x = j*CS + 40 + SP*0.5 + ((h >> 2) % 90) - 45;
    ctx.drawImage(im, Math.round(x - cam - im.width/2), base + 2 - im.height);
    if (dens > 0.8 && h % 3 === 0) { const im2 = img[C[(j*3 + 5) % C.length]];   // busy stretch: another group right next to them
      if (im2) ctx.drawImage(im2, Math.round(x + im.width/2 + 6 + (h % 25) - cam), base + 2 - im2.height); }
  }
}
// Ybor's famous free-roaming chickens: scattered on the sidewalk; peckers dip for crumbs, strutters pace back and forth
const CHK = [{m: 'strut', face: 1}, {m: 'peck', face: 1}, {m: 'strut', face: 1}, {m: 'idle', face: -1}, {m: 'peck', face: 1}, {m: 'sit', face: 1}];
function drawChickens(cam, viewW, lane = 'walk'){ if (STORM.k >= 1) return; if (STORM.k > 0) { ctx.save(); ctx.globalAlpha = 1 - STORM.k; drawChickens0(cam, viewW, lane); ctx.restore(); return; } drawChickens0(cam, viewW, lane); }   /* the chickens run for cover */
function drawChickens0(cam, viewW, lane = 'walk'){
  if (!THEME.chickens) return;
  const LN = {pave: {SP: 300, skip: 200, y: 330, sc: 0.8, seed: 7}, walk: {SP: 1100, skip: 450, y: GROUND_Y - 6, sc: 1, seed: 1}, road: {SP: 340, skip: 220, y: 478, sc: 1.15, seed: 13}}[lane];
  const SP = LN.SP;
  for (let j = Math.max(0, Math.floor((cam - 300)/SP)); j*SP < cam + viewW + 300; j++) {
    const h = ((j + LN.seed*977)*2246822519 >>> 0) % 1000; if (h < LN.skip) continue;
    const i = (j*5 + LN.seed) % CHK.length, c = CHK[i], im = img['chk' + i]; if (!im) continue;
    let x = j*SP + 80 + (h % 220), flip = (h >> 4) % 2 ? -1 : 1, bob = 0, rot = 0;
    if (lane !== 'pave' && (x < START_X + 200 || x > END_X - 300)) continue;
    if (lane !== 'pave' && gaps.some(g => x > g.x0 - EDGE.lip - 120 && x < edgeRight(g) + 120)) continue;
    if (lane === 'walk' && hoops.some(hp => Math.abs(hp.x - x) < 90)) continue;
    const t = S.t + h*0.013;
    if (c.m === 'strut') {                      // walks a few steps, turns around, walks back
      const per = 7, u = (t % per)/per, dir = u < 0.5 ? 1 : -1, k = u < 0.5 ? u*2 : (1 - u)*2;
      x += (ss(k) - 0.5)*90; flip = dir; bob = -Math.abs(Math.sin(t*9))*2.2; rot = Math.sin(t*9)*0.04;
    } else if (c.m === 'peck') {                 // quick dips toward the ground every so often
      const u = (t*1.3) % 1.6; rot = u < 0.35 ? Math.sin(u/0.35*Math.PI)*0.28 : 0; bob = u < 0.35 ? Math.sin(u/0.35*Math.PI)*2 : 0;
    } else if (c.m === 'idle') { rot = Math.sin(t*0.8) > 0.92 ? 0.06 : 0; }
    const sx = x - cam, y = LN.y, w = im.width, s2 = flip*c.face;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(sx, y + 1, w*0.32*LN.sc, 3*LN.sc, 0, 0, 7); ctx.fill();
    ctx.translate(sx, y + bob); ctx.scale(s2*LN.sc, LN.sc); ctx.rotate(rot); ctx.drawImage(im, -w/2, -im.height); ctx.restore();
  }
}
function drawStars(off, viewW, topPad){
  const t = S.t || 0, top = -topPad;
  ctx.save();
  for (const s of STARS) { let x = (s.x - off) % 2200; if (x < 0) x += 2200; if (x > viewW + 10) continue;
    const a = s.tw ? 0.35 + 0.65*Math.pow(0.5 + 0.5*Math.sin(t*s.sp + s.ph), 2) : 0.75;
    ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, top + s.y*(1 + topPad/300), s.r, 0, 7); ctx.fill();
    if (s.tw && s.r > 1.2 && a > 0.8) { ctx.globalAlpha = (a - 0.8)*3; ctx.fillRect(x - s.r*3, top + s.y*(1 + topPad/300) - 0.4, s.r*6, 0.8); ctx.fillRect(x - 0.4, top + s.y*(1 + topPad/300) - s.r*3, 0.8, s.r*6); } }
  // shooting star
  if (!PAUSED) SHOOT_T -= 1/60;
  if (!SHOOT && SHOOT_T <= 0) { SHOOT = {x: 100 + Math.random()*viewW*0.7, y: top + 20 + Math.random()*120, t: 0, vx: 520 + Math.random()*200, vy: 160 + Math.random()*80}; SHOOT_T = 6 + Math.random()*8; }
  if (SHOOT) { const sh = SHOOT; if (!PAUSED) sh.t += 1/60; const life = 0.9, k = sh.t/life;
    if (k >= 1) SHOOT = null; else { const x = sh.x + sh.vx*sh.t, y = sh.y + sh.vy*sh.t, L = 70, n = Math.hypot(sh.vx, sh.vy), a = Math.sin(k*Math.PI);
      const g = ctx.createLinearGradient(x, y, x - sh.vx/n*L, y - sh.vy/n*L); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - sh.vx/n*L, y - sh.vy/n*L); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); } }
  ctx.restore();
}
// PREVIEW: brick road seen at the sidewalk's angle (oblique), easing back to flat around each crater
let BRICK_PAT = null;
function B3ON(){ return window.__bricks3d ?? !!THEME.bricks3d; }
function drawBricks3D(r, cam, viewW){
  if (!BRICK_PAT || BRICK_PAT.__src !== r) { BRICK_PAT = ctx.createPattern(r, 'repeat'); BRICK_PAT.__src = r; }   /* rebuilt when the road picture changes (time of day) */
  const K = window.__bk ?? 1.0, SY = window.__bsy ?? 0.85, RAMP = window.__br ?? 90, SW = 4, top = THEME.roadY, H = 900;
  const wAt = x => { let w = 1; for (const g of gaps) { const sc = EDGE.w/602, a = EDGE.kR ? g.x0 - EDGE.lip + 395*sc : g.x0 - EDGE.lip + EDGE.fade, b = EDGE.kR ? g.x1 - EDGE.lipR + 185*sc : edgeRight(g) - EDGE.fade;
      const d = x < a ? a - x : x > b ? x - b : 0; w = Math.min(w, d >= RAMP ? 1 : ss(d/RAMP)); } return w; };
  const ih = r.height, rh = THEME.roadH;
  let x = 0; while (x < viewW) {
    const w = wAt(cam + x + SW/2), s = K*w, sy = 1 - (1 - SY)*w;
    // span of constant-ish w: draw wide where nothing changes
    let x2 = x + SW; if (w === 1 || w === 0) { while (x2 < viewW && wAt(cam + x2 + SW/2) === w) x2 += SW*8; }
    BRICK_PAT.setTransform(new DOMMatrix([1, 0, -s*rh/ih*0 - s*sy*rh/ih, sy*rh/ih, -cam, top]));
    ctx.fillStyle = BRICK_PAT; ctx.fillRect(x - 0.3, top, x2 - x + 0.6, H);
    x = x2;
  }
}
function edgeRight(g){ return EDGE.kR ? g.x1 - EDGE.lipR + EDGE.w : g.x1 + EDGE.lip; }
function solidAt(x){ for (const g of gaps) if (!g.bridge && x > g.x0 + GAP_TOL && x < g.x1 - GAP_TOL) return false; return true; }
function nearGap(pad){ return gaps.some(g => S.x > g.x0 - pad && S.x < g.x1 + 200); }
function slabKey(p){ let nk = THEME.slab && THEME.slab[p.key];
  if (p.key[0] === 'l' && p.key[1] === 'c') { const pre = THEME.lcr || 'slc', n = Math.min(+p.key[2], LCR_H[pre].length); nk = pre + n; } return nk || p.key; }
function pHW(p){   /* landing width = the slab's front top edge (the wide near edge of the drawn slab), a touch wider for Naje's feet */
  if (p.type === 'bounce' || p.saw || !p.key) return p.hw || PLAT_HW; const D = SLAB[slabKey(p)]; return D ? D.w*0.5 + 4 : (p.hw || PLAT_HW); }
function sawTop(q, x){ return q.saw ? Math.tan(q.ang)*Math.max(-q.hw, Math.min(q.hw, x - q.x)) : 0; }
function platPos(p){
  if (p.type === 'bounce') { p.x = p.bx; p.y = p.by; }
  if (p.type === 'static' || (p.type === 'crumble' && p.st === 'idle')) { p.y = p.by + Math.sin(TT*1.5 + p.ph)*3.5; p.x = p.bx + (p.vib ? Math.sin(TT*36 + p.ph)*0.9 : Math.sin(TT*0.9 + p.ph*2)*1.5); }   /* nothing floats perfectly still */
  if (p.type === 'v') p.y = p.by + Math.sin(TT*p.spd + p.ph)*p.amp;
  if (p.type === 'h') p.x = p.bx + Math.sin(TT*p.spd*0.8 + p.ph)*p.amp;
}
function updateTerrain(dt){
  TT += dt;
  while (nextGapX < S.x + 4000) genGap();
  const keepFrom = Math.min((S.camMin || 0) - 600, CP ? CP.x - 200 : -1e9);
  gaps = gaps.filter(g => g.x1 + 400 > keepFrom); hoops = hoops.filter(h => h.x + 400 > keepFrom);
  for (const g of gaps) for (const p of g.plats) {
    const ox = p.x, oy = p.y; if (p.wgt && p.wgt.ap) { p.y -= p.wgt.ap; p.wgt.ap = 0; } p.t += dt; platPos(p);   /* (take last frame's weight dip off first, so it never adds up) */
    if (p.sink) { const on = S.plat === p && S.gnd && !S.over;   /* sinks while he stands on it, bobs back up when he leaves */
      if (p.st === 'idle') { p.sink.y = on ? p.sink.y + p.sink.rate*dt : Math.max(0, p.sink.y - 45*dt); if (on && Math.random() < dt*20) fx.push({k:'dust', x: p.x + (Math.random() - .5)*120, y: p.y + 24, vx: (Math.random() - .5)*40, vy: 30 + Math.random()*30, t: 0, r: 2 + Math.random()*3});
        if (p.sink.y > 150) { p.st = 'fall'; p.t = 0; p.fallY = 0; p.fallV = 80; if (S.plat === p) { S.plat = null; S.gnd = false; } } }
      else if (p.st === 'fall') { p.fallV += 900*dt; p.fallY += p.fallV*dt; if (p.t > 0.7) { p.st = 'gone'; p.t = 0; } }
      else if (p.st === 'gone' && p.t > 1.8) { p.st = 'idle'; p.t = 0; p.sink.y = 0; p.fade = 0; }
      p.y += p.sink.y; }
    if (window.__FT) { const W = p.wgt || (p.wgt = {y: 0, v: 0, on: false}), on = S.plat === p && S.gnd && !S.over && p.st !== 'fall' && p.st !== 'gone';   /* Nov 29 test version: hovering platforms carry his weight: a dip when he lands, a slight sink while he stands, a soft bob back up when he leaves */
      if (on && !W.on) W.v += 95; W.on = on; W.v += ((on ? 7 : 0) - W.y)*260*dt - W.v*16*dt; W.y += W.v*dt; if (Math.abs(W.y) > 0.01) { p.y += W.y; W.ap = W.y; } }
    if (p.blink) { const c = (TT + p.blink.ph) % p.blink.per, on = p.blink.per*0.62;   /* solid for 62% of the beat (flickering the last half second), then gone */
      p.warn = c > on - 0.55 && c < on;
      if (c >= on && p.st !== 'gone') { p.st = 'gone'; p.t = 0; if (S.plat === p) { S.plat = null; S.gnd = false; } for (let i = 0; i < 12; i++) fx.push({k:'dust', x: p.x + (Math.random() - .5)*140, y: p.y + 10 + Math.random()*30, vx: (Math.random() - .5)*120, vy: -20 + Math.random()*60, t: 0, r: 3 + Math.random()*4}); }
      if (c < on && p.st === 'gone') { p.st = 'idle'; p.fade = 0.2; } }
    p.dx = p.x - ox; p.dy = p.y - oy; p.fade = Math.min(1, p.fade + dt*3);
    if (p.saw) { const on = S.plat === p && S.gnd, want = on ? Math.max(-1, Math.min(1, (S.x - p.x)/p.hw*p.sens))*(0.24 + 0.06*p.sens) : 0;   /* harder levels: tips sooner, farther and faster under his weight */   /* tips toward whichever end he stands on, and he slowly slides downhill */
      p.ang += (want - p.ang)*Math.min(1, dt*(on ? 1.2*(1 + (p.sens - 1)*0.5) : 1.2)); if (on && !S.over) S.x = Math.max(p.x - p.hw + 26, Math.min(p.x + p.hw - 26, S.x + Math.sin(p.ang)*70*p.sens*dt)); }   /* slides downhill a little, but the lip at each end stops him */
    if (p.type === 'crumble') {
      if (p.st === 'idle' && S.plat === p && S.gnd) { p.st = 'shake'; p.t = 0; if (window.__skfx) window.__skfx.play('crumble'); }
      if (p.st === 'shake' && p.hw) {   /* long slab: cracks spread in three steps, then it splits apart and he drops through */
        p.key = p.t < 0.3 ? 'lc1' : p.t < 0.65 ? 'lc2' : 'lc3';
        if (Math.random() < dt*18) fx.push({k:'dust', x: p.x + (Math.random() - .5)*420, y: p.y + 20 + Math.random()*20, vx: (Math.random() - .5)*30, vy: 20 + Math.random()*40, t: 0, r: 2 + Math.random()*3});
        if (p.t > 1.05) { p.st = 'fall'; p.t = 0; p.key = 'lc4'; p.fallY = 0; p.fallV = 40; if (S.plat === p) { S.plat = null; S.gnd = false; }
          for (let i = 0; i < 18; i++) fx.push({k:'dust', x: p.x + (Math.random() - .5)*440, y: p.y + 10 + Math.random()*40, vx: (Math.random() - .5)*160, vy: -20 + Math.random()*80, t: 0, r: 4 + Math.random()*6}); }
      } else if (p.st === 'shake') {
        p.key = p.t < 0.35 ? 'cr1' : 'cr2';
        if (Math.random() < dt*14) fx.push({k:'dust', x: p.x + (Math.random() - .5)*70, y: p.y + 30 + Math.random()*20, vx: (Math.random() - .5)*30, vy: 20 + Math.random()*40, t: 0, r: 2 + Math.random()*3});
        if (p.t > 0.8) { p.st = 'fall'; p.t = 0; p.key = 'cr3'; p.fallY = 0; p.fallV = 60; if (S.plat === p) { S.plat = null; S.gnd = false; }
          for (let i = 0; i < 10; i++) fx.push({k:'dust', x: p.x + (Math.random() - .5)*90, y: p.y + 10 + Math.random()*40, vx: (Math.random() - .5)*160, vy: -20 + Math.random()*80, t: 0, r: 4 + Math.random()*6}); }
      }
      if (p.st === 'fall') { p.fallV += 1300*dt; p.fallY += p.fallV*dt; if (p.hw && p.t > 0.22) p.key = 'lc5'; if (p.t > 0.75) { p.st = 'gone'; p.t = 0; } }
      if (p.st === 'gone' && p.t > 2.2) { p.st = 'idle'; p.t = 0; p.key = p.hw ? 'lc1' : 'cr1'; p.fade = 0; }
    }
  }
  // hoops: run past one to save your spot
  for (const h of hoops) { if (h.on) h.t += dt;
    if (!h.on && !S.over && S.x >= h.x - 10 && h.hide) { h.on = true; CP = {x: h.x + 30, cond: S.cond, focus: Math.max(40, Math.min(S.focus, 79)), funds: S.funds}; continue; }
    if (!h.on && !S.over && S.x >= h.x - 10) { h.on = true; h.t = 0; if (!S.boost) S.focus = Math.min(90, S.focus + 6); CP = {x: h.x + 30, cond: S.cond, focus: Math.max(40, Math.min(S.focus, 79)), funds: S.funds};   /* bonus stop: a focus top-up, and your cash so far is banked */
      fx.push({k:'txt', x: S.x, y: GROUND_Y - 235, t: 0, s: 'CHECKPOINT!', c: '#ffb84d'}); fx.push({k:'txt', x: S.x, y: GROUND_Y - 200, t: 0, s: '+12 focus', c: '#7dff9a'}); fx.push({k:'burst', x: h.x, y: GROUND_Y - 180, t: 0, c: '#ffb84d'}); } }
  // clear the regular enemies out of the way of a crater, and wake the fireball demon
  if (nearGap(380)) for (const d of demons) if (!d.turret && d.type !== 'thief' && !['dead','ash','flyoff'].includes(d.state)) {
    if (window.__NEW && d.type !== 'scam') { clearAway(d); continue; }   /* Nov 30 test version: no kills he didn't make */
    if (d.type === 'scam') { d.state = 'flyoff'; d.t = 0; d.vx = 0; d.vy = 0; } else if (d.type === 'drone' || d.type === 'pigeons') { if (d.state !== 'leave' && d.state !== 'broke') { d.state = 'leave'; d.t = 0; } } else { d.state = 'ash'; d.t = 0; } }   /* Nov 23: the flyers fly off instead: an 'ash' drone kept hovering but could never be hit */
  const autoNoFire = SET.ctl === 'auto' || SET.ctl === 'bot' || (SKT && window.__NEW); if (autoNoFire) for (let i = demons.length - 1; i >= 0; i--) if (demons[i].turret) demons.splice(i, 1);   /* Nov 29: no fireball flyers in Auto */
  for (const g of gaps) if (!autoNoFire && g.turret && !g.turretOn && S.x > g.x0 - 420 && S.x < g.x1 && !S.over) {
    g.turretOn = true;
    demons.push({type: 'air', turret: g, x: Math.min(g.x1 + 70, (S.camX ?? 0) + viewWNow + 80), dy: 238 - TURRET_LIFT, hp: 1, state: 'ignite', t: 0, speed: 1, flash: 0, bob: Math.random()*6, lunge: 0, stolen: 0, band: 'high', fire: 1.8, wind: 0});
  }
  updateBolts(dt); updateExtras(dt);
  // missed: below street level over a crater, nothing left to land on -> uh-oh moment
  if (!S.over && !S.gnd && !S.panicked && S.vy > 0 && S.y > 150 && !solidAt(S.x)) {
    const saved = gaps.some(g => g.plats.some(p => p.st !== 'fall' && p.st !== 'gone' && Math.abs(S.x - p.x) < pHW(p) + 25 && p.y - GROUND_Y + sawTop(p, S.x) > S.y - 4));
    if (!saved) { if (window.__NEW) { S.panicked = true; S.pitFall = {x: S.x}; S.panicT = 0; S.jm = 0; S.vx = 0; S.vy = Math.max(S.vy, 420); }   /* Dec 2 (editor version): no freeze in mid-air: he drops straight down out of the frame in one motion */
      else { S.panicked = true; S.panic = 0.8; S.panicT = 0; S.jm = 0; S.vy = 0; S.vx *= 0.3; } }
  }
  if (S.pitFall) { if (S.gnd || S.over) S.pitFall = null; else { S.x = S.pitFall.x; S.vx = 0; S.jvx = 0; S.panicT = (S.panicT || 0) + dt; } }
  if (S.gnd) S.panicked = false;
  // fell into a crater
  if (!S.over && S.y > (S.pitFall ? Math.max(330, ((window.__geo && window.__geo.bot) || 700) - GROUND_Y + 230) : 330) && gaps.some(g => S.x > g.x0 + GAP_TOL && S.x < g.x1 - GAP_TOL)) fellOff();   /* fell into a crater (checked against the crater itself, so a Locked-In bridge can't hide the fall) */
  if (S.y > 2000) { S.y = 2000; S.vy = 0; }
}
// walking stops at the lip of a ledge; holding run (or jumping) takes you over it
function edgeStop(xPrev){
  let autoEdge = false; try { autoEdge = !!(window.__CF && window.__CF.edge && window.__CF.edge()); } catch (_) {}   /* Nov 28: controls test (editor-unlocked phones only): in Auto he stops at every ledge and waits for the jump */
  if (!S.gnd || (keys.run && !autoEdge) || S.vx <= 0 || S.combo || S.skate) return;
  let lim = Infinity;
  if (S.plat && S.plat.hw && !S.plat.key) return;   // furniture: just walk off the edge
  if (S.plat) lim = S.plat.x + pHW(S.plat) - 24;
  else for (const g of gaps) if (!g.bridge && xPrev <= g.x0 - EDGE_STOP + 1 && S.x > g.x0 - 400) lim = Math.min(lim, g.x0 - EDGE_STOP);
  if (S.x > lim) { S.x = lim; S.vx = 0; }
}
// ---- tutorial office furniture: desks, filing cabinets and paper boxes standing on the floor, tops are walkable ----
let FURN = [], RISE_Y = 0;
const FURN_T = {desk: {k: 'o_f_desk', top: 72, hw: 92}, cab: {k: 'o_f_cab', top: 123, hw: 30}, paper: {k: 'o_f_paper', top: 77, hw: 42}};
function makeFurn(){ FURN = []; const seq = ['paper', 'cab', 'paper', 'cab'];
  for (let i = 0; i < 40; i++) { const T = FURN_T[seq[i % seq.length]]; FURN.push(Object.assign({x: START_X + 1300 + i*1700 + (i % 3)*150, y: GROUND_Y - T.top, st: 'idle', fade: 1, dy: 0, dx: 0}, T)); } }
function drawFurn(cam){
  for (const q of FURN) { const im = img[q.k]; if (!im) continue; const x = q.x - cam; if (x < -300 || x > viewWNow + 300) continue;
    ctx.drawImage(im, Math.round(x - im.width/2), GROUND_Y + 6 - im.height); } }
