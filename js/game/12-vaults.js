const VLT = (() => {
  const IM = {}; let M = {}, state = 0, list = [], MIX = false;
  /* Nov 29: vault objects mixed into the regular levels (test version). vOn: the vault rules are live (the vault test, or a regular level that has objects laid out) */
  const vOn = () => GOLEM_TEST === 'vault' || MIX || list.some(o => (o.hip || o.hipF) && !o.done);   /* Dec 2: hippie jump objects keep the vault rules live on skate stretches */
  /* each object's on-screen width, the offset from its anchor to its centre, and its height (px), so a level can be laid out before the art pack has loaded */
  const VW = {bench: [218, 0, 116], barrier: [229, 0, 101], news: [74, 0, 150], bikerack: [171, 2, 120], hydrant: [54, 0, 82], barricade: [132, 0, 116], cart: [167, 1, 109], cone: [153, 76, 82], boxes: [126, 0, 124], scooters: [131, 2, 112], rac: [174, 1, 158], cafe: [163, 1, 112], planter: [155, 0, 112], sbench: [173, 2, 116], crate: [107, -4, 101], cooler: [111, 0, 90], rboard: [203, 4, 75], chairs: [204, 1, 105], surf: [193, -2, 86], kayak: [183, 6, 90], sand: [154, 0, 105], icecart: [127, 5, 195], hotdog: [193, 0, 240], amp: [165, -1, 79], mailbox: [164, 4, 124], bins: [156, 0, 120], ac: [136, 0, 109], lemonade: [139, 1, 184], mow: [126, -5, 94], couch: [244, -1, 101]};
  /* an object's footprint on the street: pre = how far before its centre he must already be down and running (the tap window opens about a third of a second after that at top speed),
     post = how far past its centre a clean vault sets him down */
  function foot(k){ const w = VW[k]; if (!w) return null; let pre = w[0]/2 + 610, post = w[0]/2 + (w[2] > 170 ? 260 : 190);
    try { const Pn = PLANS[k] || (PLANS[k] = solve2(w[0]/CHAR_SCALE, w[2]/CHAR_SCALE)); pre = (100 - Pn.xT)*CHAR_SCALE + 500; post = Pn.xEnd*CHAR_SCALE; } catch (_) {}
    return {w: w[0], h: w[2], pre, post}; }
  function mix(L2){ if (!L2 || !L2.length) { MIX = false; if (GOLEM_TEST !== 'vault') list = []; return; } try { VP.lv = 0; } catch (_) {} list = L2.map(([k, cx]) => ({k, x: cx - VW[k][1], st: 0, t0: 0})); MIX = true; }
  /* a stumble never carries him through a bounce spot or a lamp post: if he reaches one while he is still finding his feet, the stumble ends there and the ride takes him */
  function sCut(M_, p){ try { if (!MIX || !M_.stgAt || p < M_.stgAt + 0.2 || (M_.kind === 3 && p < C_T.S2)) return false; const x = S.x;
      return BNC.some(b => { const B = BN[b.k]; return B && B.touch === 'side' && b.x - B.hw - x > -10 && b.x - B.hw - x < 46; }) || LAMPS.some(l => l.x - x > 0 && l.x - x < 70); } catch (_) { return false; } }
  /* prop: [height on screen (px), where his hands land as a share of that height, reaction, seconds a frame] */
  const D = { bench: [62, .95], barrier: [54, 1], news: [80, .8, 'f', .08], bikerack: [64, .95], hydrant: [44, 1], barricade: [62, 1], cart: [58, .9], cone: [44, .95, 'f', .08], boxes: [66, 1], scooters: [60, .8], rac: [84, .86, 'f', .17],   /* Nov 29: car hood and picket fence taken out of the lineup */
    cafe: [60, .72], planter: [60, .62], sbench: [62, .95], crate: [54, 1, 'roo'], cooler: [48, 1], rboard: [40, 1], chairs: [56, .9], surf: [46, .85], kayak: [48, .8], sand: [56, .7, 'f', .09], icecart: [104, .5], hotdog: [128, .47], amp: [42, .9], mailbox: [66, .95], bins: [64, 1, 'cat'], ac: [58, 1], lemonade: [98, .47], mow: [50, .7, 'f', .09], couch: [54, 1] };
  const DG = 180/Math.PI, cl = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v)), s3 = x => { x = cl(x, 0, 1); return x*x*(3 - 2*x); }, nrm = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };
  const cr = (p0, p1, p2, p3, t) => { const t2 = t*t, t3 = t2*t; return .5*((2*p1) + (-p0 + p2)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t2 + (-p0 + 3*p1 - 3*p2 + p3)*t3); };
  const CH = ['lean', 'hy', 'fT', 'fK', 'fF', 'bT', 'bK', 'bF', 'fA', 'fE', 'bA', 'bE', 'head'];
  function load(){ state = 1; fetch('packs/p11.json').then(r => r.json()).then(P11 => { let n = 0, got = 0; for (const [p, mime, b64] of P11) { if (mime === 'application/json') { M = JSON.parse(atob(b64)); continue; } n++; const im = new Image(); im.onload = () => { if (++got >= n) state = 2; }; im.src = 'data:' + mime + ';base64,' + b64; IM[p.replace('assets/vt_', '')] = im; } }).catch(() => { state = 0.5; }); }
  const key0 = o => D[o.k][2] === 'f' ? o.k + '0' : o.k;
  function size(o){ const d = D[o.k], m = M[key0(o)]; if (!m) return false; o.sc = d[0]*1.875/m.h; o.cx = o.x + (m.w/2 - m.ax)*o.sc; o.hw = Math.min(255, m.w*o.sc/2); o.top = d[0]*1.875*d[1];   /* Nov 28: 1.5x the size they were before the doubling */ return true; }   /* (all props drawn a quarter bigger than first sized) */
  function street(){ try { VP.lv = 0; } catch (_) {} list = []; try { } catch (_) {}   /* the test street is the open skate-practice street, minus the board: he stays on foot */ const names = Object.keys(D); let i = 0; for (let x = START_X + 1100; x < START_X + 90000; x += 1150, i++) list.push({k: names[i % names.length], x, st: 0, t0: 0}); }
  function run(ph){ const keep = [S.ab, S.land, S.pre, S.db]; S.ab = 0; S.land = 0; S.pre = 0; S.db = 0; let Lm; try { Lm = limbs(ph, 1, false); } finally { [S.ab, S.land, S.pre, S.db] = keep; }
    return {lean: 20, hy: Lm.lift, fT: Lm.fT, fK: Lm.fK, fF: Lm.fFoot + Lm.fT + Lm.fK, bT: Lm.bT, bK: Lm.bK, bF: Lm.bFoot + Lm.bT + Lm.bK, fA: Lm.fA, fE: Lm.fE, bA: Lm.bA, bE: Lm.bE, head: -4, hfx: Lm.hipF.x, hbx: Lm.hipB.x}; }
  function ik(C, side, back, tx, ty){ const x = back ? 'B' : 'A', e = jv('uarm' + x), w = jv('farm' + x), l1 = Math.hypot(e[0], e[1]), l2 = Math.hypot(w[0], w[1]), ae = Math.atan2(e[1], e[0])*DG, aw = Math.atan2(w[1], w[0])*DG;
    const sh = rot([side, SHOULDER_Y + 13], C.lean), dx = tx - sh[0], dy = ty - sh[1], d = Math.min(l1 + l2 - 2, Math.max(Math.abs(l1 - l2) + 2, Math.hypot(dx, dy))), base = Math.atan2(dy, dx)*DG;
    const a1 = Math.acos(cl((l1*l1 + d*d - l2*l2)/(2*l1*d)))*DG, a2 = Math.acos(cl((l1*l1 + l2*l2 - d*d)/(2*l1*l2)))*DG, th1 = base + a1, th2 = th1 - (180 - a2), shA = th1 - ae - C.lean; return [shA, th2 - aw - C.lean - shA]; }
  /* ===== Nov 29: vault 2, the DIVE vault (approved on the motion-test pages). He leaps up and forward off one foot, flies flat with his arms out
     in front, his palms are the first thing to touch (on the prop's highest point), he drives over them with heels up and knees tucked, shoots his legs
     through past the far edge and lands on his feet. Each leap is sized to the prop's box (left edge, right edge, highest point) and a checker raises and
     lengthens it until no joint enters the box. Tall props (over 170 px): a mirrored arc down, both feet landing together, the way down a touch faster.
     The tap: the TAP ring from the controls test (bottom centre); tap while it is green. No tap by take-off = he still goes over, slower.
     (startOld / poseOld / tickOld below are the first vault, no longer used.) ===== */
  const TALL = 850, VB = 1.12, RJ = {hip: 58, knee: 40, ankle: 28, foot: 12, sh: 42, mid: 62, head: 82, elbow: 24, wrist: 20}, PLANS = {}; let cur = null;
  function keys2(Pn){ const {xL, xR, xP, H} = Pn, xT = xL - Pn.dT, x0 = xT - 330, xD = Math.max(xT + 150, xL - 70), xPk = Math.max(xD + 170, xP - 40), xH = xD + 0.55*(xPk - xD), xHold = xR - 330, hold = xHold > xPk + 140, xPush = Math.max(xPk + 260, xR + 30) + Pn.dLand; let xLand = xPush + 330, xEnd = xLand + 210;
    Pn.x0 = x0; Pn.xT = xT; Pn.xD = xD; Pn.xPk = xPk; Pn.xPush = xPush; Pn.xLand = xLand; Pn.xEnd = xEnd; Pn.xRel = xPk + 150;
    const A = Pn.A, B = Pn.B, RL = Pn.RL, K = [Object.assign({x: x0}, A),
      {x: xT, lean: 50, hy: RL + 14, fT: -78, fK: 96, fF: 6, bT: 54, bK: 8, bF: 74, fA: -150, fE: -10, bA: -140, bE: -12, head: -32},
      {x: xD, lean: 92, hy: Pn.hMid, fT: 78, fK: 10, fF: 96, bT: 95, bK: 8, bF: 110, fA: -168, fE: -6, bA: -160, bE: -8, head: -60},
      {x: xH, lean: 102, hy: lerp(Pn.hMid, Pn.hPk, 0.6), fT: 40, fK: 140, fF: 190, bT: 55, bK: 150, bF: 210, fA: -150, fE: -8, bA: -140, bE: -10, head: -54},
      {x: xPk, lean: 80, hy: Pn.hPk, fT: -112, fK: 150, fF: 44, bT: -100, bK: 152, bF: 56, fA: -100, fE: -8, bA: -92, bE: -10, head: -40}];
    if (hold) K.push({x: xHold, lean: 48, hy: Pn.hPk - 8, fT: -110, fK: 148, fF: 42, bT: -98, bK: 150, bF: 54, fA: 20, fE: -30, bA: 34, bE: -26, head: -26});
    if (H > TALL) { const xL2 = xR + (xL - xT), xPu = Math.max(xPk + 220, xR + 60), xPu2 = hold ? Math.max(xPu, xHold + 120) : xPu, xF = (xPu2 + xL2)/2, arc = x => { const t = cl((x - xPk)/(xL2 - xPk), 0, 1); return lerp(Pn.hPk, RL - 20, t*t); };
      Pn.xPush = xPu2; Pn.xLand = xL2; Pn.xEnd = xEnd = xL2 + 260;
      K.push({x: xPu2, lean: 30, hy: arc(xPu2), fT: -96, fK: 34, fF: -28, bT: -80, bK: 52, bF: -16, fA: 40, fE: -24, bA: 58, bE: -18, head: -12},
        {x: xF, lean: 18, hy: arc(xF), fT: -40, fK: 30, fF: -6, bT: -36, bK: 32, bF: -2, fA: -10, fE: -50, bA: 30, bE: -44, head: -6},
        {x: xL2, lean: 18, hy: Math.max(footLow(-12, 0, -22, 52, 22 - 52).low, footLow(12, 0, -18, 50, 18 - 50, true).low), fT: -22, fK: 52, fF: 0, bT: -18, bK: 50, bF: 0, fA: -40, fE: -70, bA: 30, bE: -76, head: -4},
        Object.assign({x: xEnd}, B)); return K; }
    K.push({x: xPush, lean: 24, hy: Math.max(Pn.hPk - 70, H + 130), fT: -95, fK: 30, fF: -30, bT: -78, bK: 50, bF: -18, fA: 50, fE: -22, bA: 66, bE: -16, head: -12},
      {x: xLand, lean: 8, hy: RL - 28, fT: -34, fK: 34, fF: -6, bT: 4, bK: 86, bF: 40, fA: -34, fE: -74, bA: 36, bE: -84, head: -2},
      Object.assign({x: xEnd}, B)); return K; }
  function pose2(Pn, x){ const K = Pn.K; x = cl(x, Pn.x0, Pn.xEnd - 0.01); let i = 0; while (i < K.length - 2 && x >= K[i + 1].x) i++; const k0 = K[Math.max(0, i - 1)], k1 = K[i], k2 = K[i + 1], k3 = K[Math.min(K.length - 1, i + 2)], q = (x - k1.x)/(k2.x - k1.x);
    const uu = (x - Pn.x0)/(Pn.xEnd - Pn.x0), A = K[0], C = {u: uu, hfx: lerp(A.hfx, -12, s3(uu*5)), hbx: lerp(A.hbx, 12, s3(uu*5)), wr: 0}; for (const c of CH) C[c] = cr(k0[c], k1[c], k2[c], k3[c], q);
    const hk = s3((x - (Pn.x0 + 0.45*(Pn.xT - Pn.x0)))/(0.55*(Pn.xT - Pn.x0)))*(1 - s3((x - Pn.xRel)/170));
    if (hk > 0) { const far = Math.max(0, Pn.xP - (x + 200) - 150), ty = C.hy - Pn.H - 24 - far*0.55, f = ik(C, -61, false, Pn.xP - x - 18, ty), b = ik(C, 50, true, Pn.xP - x + 28, ty);
      C.fA = lerp(C.fA, C.fA + nrm(f[0] - C.fA), hk); C.fE = lerp(C.fE, C.fE + nrm(f[1] - C.fE), hk); C.bA = lerp(C.bA, C.bA + nrm(b[0] - C.bA), hk); C.bE = lerp(C.bE, C.bE + nrm(b[1] - C.bE), hk); }
    return C; }
  function worst2(Pn){ let worst = -1e9, at = 0; const tst = (px, py, r, hand, x, hy) => { const wx = x + px, wy = hy - py; if (hand && wy > Pn.H - 4 && Math.abs(wx - Pn.xP) < 90) return; const d = Math.min(wx - (Pn.xL - r), (Pn.xR + r) - wx, (Pn.H + r) - wy); if (d > worst) { worst = d; at = x; } };
    for (let x = Pn.x0; x <= Pn.xEnd; x += 12) { const C = pose2(Pn, x), hy = C.hy; tst(0, 0, RJ.hip, 0, x, hy); const sc = rot([0, SHOULDER_Y + 13], C.lean); tst(sc[0]*0.5, sc[1]*0.5, RJ.mid, 0, x, hy); tst(sc[0], sc[1], RJ.sh, 0, x, hy); const hd = rot([HEAD_FWD, NECK_Y - 95], C.lean); tst(hd[0], hd[1], RJ.head, 0, x, hy);
      for (const [bk, hx, th, kn, ft] of [[0, C.hfx, C.fT, C.fK, C.fF], [1, C.hbx, C.bT, C.bK, C.bF]]) { const k = rot(bk ? LEN.thighB : LEN.thighA, th), a = rot(bk ? LEN.shinB : LEN.shinA, th + kn), kx = hx + k[0], ky = k[1], ax = kx + a[0], ay = ky + a[1], h = rot(LEN.heel, ft), o = rot(LEN.toe, ft);
        tst(kx, ky, RJ.knee, 0, x, hy); tst((kx + ax)/2, (ky + ay)/2, RJ.ankle + 4, 0, x, hy); tst(ax, ay, RJ.ankle, 0, x, hy); tst(ax + h[0], ay + h[1], RJ.foot, 0, x, hy); tst(ax + o[0], ay + o[1], RJ.foot, 0, x, hy); }
      for (const [bk, side, sa, ea] of [[0, -61, C.fA, C.fE], [1, 50, C.bA, C.bE]]) { const s = rot([side, SHOULDER_Y + 13], C.lean), e = rot(jv(bk ? 'uarmB' : 'uarmA'), C.lean + sa), w = rot(jv(bk ? 'farmB' : 'farmA'), C.lean + sa + ea), ex = s[0] + e[0], ey = s[1] + e[1]; tst(ex, ey, RJ.elbow, 0, x, hy); tst(ex + w[0], ey + w[1], RJ.wrist, 1, x, hy); } }
    return {worst, at}; }
  function solve2(W, H){ const A = run(0.083), B = run(0.02), xL = -W/2, Pn = {W, H, xL, xR: W/2, xP: xL + cl(W*0.5, 120, 480), dT: 300 + 0.25*H, hMid: H + 110, hPk: H + 175, dLand: 0, A, B, RL: RUN_LIFT ?? A.hy};
    for (let n = 0; n < 260; n++) { Pn.K = keys2(Pn); const r = worst2(Pn); if (r.worst <= -14) break;
      if (r.at < Pn.xD + 60) { Pn.hMid += 12; Pn.dT += 14; if (Pn.hPk < Pn.hMid + 40) Pn.hPk = Pn.hMid + 40; } else if (r.at < Pn.xPush - 120) { Pn.hPk += 12; if (r.at < Pn.xPk) Pn.hMid += 6; } else if (H > TALL) Pn.hPk += 12; else { Pn.dLand += 16; Pn.hPk += 4; } }
    Pn.K = keys2(Pn); return Pn; }
  function pose(V){ return V.C || (V.C = pose2(V.Pn, V.x)); }
  function fake(){ return cur; }
  function begin(o, q, xu){ const P0 = o.Pn, Pn = Object.assign({}, P0, {K: P0.K.slice(), x0: xu}); Pn.K[0] = Object.assign({x: xu}, run(S.phase)); const v0 = Math.max(300, Math.abs(S.vx));
    S.vault = {o, q, Pn, x: xu, v: v0*(window.__NEW ? 1 : q === 2 ? 1.38 : q === 1 ? 1.28 : 1),   /* Dec 1 (editor version): no speed burst */ vb: v0/(1 + VP_STEP*VP.lv), C: null};   /* Nov 29: a good tap gives a burst of speed during the vault (a clean one a bit more) */ S.face = 1; jumpQueued = false; attackQueued = false; cur = null; pose(S.vault); }

  /* Dec 2 (test version): HIPPIE JUMP. On a skate stretch a low object with room underneath (sawhorse barricade, wooden bench, iron bench) comes up, timed by the same turn-signal arrow.
     Green tap: he hops straight up off the board, the board rolls on under the object (drawn behind it), and he lands back on it.
     Too early, too late or no tap: the board bonks the object and stops dead, he's flung forward over it and lands in the dive roll (when the street has room).
     Manual: a plain ollie that clears the object is fine (no bonus); one too low clips it. */
  const HIP_K = ['barricade', 'bench', 'sbench'], HIP_H = {barricade: 165, bench: 195, sbench: 190}, HIP_G = 2000, HIP_CR = 0.24, HIP_SOAK = 0.24;
  const HS = {g: null, next: 0, fl: null};
  const hipOn = () => !!window.__NEW && !!window.__NEW && !!window.__FT;   /* test version only (5 shoe taps) until approved */
  const hipFy = () => S.fy || 0;
  function hipSpan(o){ const hw = (o.Wpx || VW[o.k][0])/2; return {L: o.cx - hw, R: o.cx + hw, H: o.Hpx || VW[o.k][2]}; }
  function hipT(o, v){ return Math.sqrt(8*(HIP_H[o.k] || 170)/HIP_G); }
  function hipX(o, v){ return o.cx - v*hipT(o, v)/2; }   /* take-off spot for a clean hop: the arc's top sits right over the object */
  function hipTc(o, v){ return (hipX(o, v) - S.x)/v - HIP_CR; }   /* seconds until the tap moment (the crouch starts on the tap) */
  function hipNext(){ for (const p of list) { if (p.done) continue; const cx = p.cx != null ? p.cx : p.x; if (cx < S.x - 700) continue; return !!p.hip && cx - S.x < 2600; } return false; }
  function hipSpawn(){ const K = S.skate; if (!hipOn() || (window.__NEW && SKT) || !K || K.fly || K.post || CHS.on || (L && L.tutorial) || S.over || S.end || !S.started || GOLEM_TEST || S.hip) return;
    const k = K.g && K.g.skate; if (!k || !k.ramp) return;
    if (HS.g !== K.g) { HS.g = K.g; HS.next = S.x + 1500 + Math.random()*600; }
    if (S.x + 1500 < HS.next) return;
    const x = Math.max(HS.next, S.x + 1500), kk = HIP_K[Math.floor(Math.random()*HIP_K.length)], hw = VW[kk][0]/2, no = () => { HS.next = S.x + 1700; };
    if (x > k.ramp - 1300) { HS.next = 1e12; return; }
    if (RAILS.some(r => Math.abs(r.x - x) < r.hw + hw + 520)) return no();
    if (LAMPS.some(l => Math.abs(l.x - x) < 650) || BNC.some(b => Math.abs(b.x - x) < 650)) return no();
    if (gaps.some(g => g.x0 < x + hw + 900 && edgeRight(g) > x - hw - 600)) return no();
    if (list.some(o => !o.done && Math.abs((o.cx != null ? o.cx : o.x) - x) < 1700)) return no();
    try { if (FURN.some(q => q.x + q.hw > x - hw - 300 && q.x - q.hw < x + hw + 300)) return no(); } catch (_) {}
    if (demons.some(d => !['dead', 'ash'].includes(d.state) && Math.abs(d.x - x) < 500)) return no();
    for (let xx = x - hw - 400; xx <= x + hw + 400; xx += 60) if (!solidAt(xx)) return no();
    list.push({k: kk, x: x - VW[kk][1], st: 0, t0: 0, hip: 1}); list.sort((a, b) => a.x - b.x);
    HS.next = x + 2400 + Math.random()*1400; }
  function hipBegin(o, q, v){ const K = S.skate; if (!K) return; const sp = hipSpan(o), xT = S.x + v*HIP_CR;
    const D = Math.max(v*hipT(o, v), sp.R + 90 - xT, 2*(sp.L - 30 - xT) + 1);   /* lands well past the object, even off a late tap */
    let H = HIP_H[o.k] || 170; for (const xe of [sp.L - 30, sp.R + 30]) { const u = Math.min(0.98, Math.max(0.02, (xe - xT)/D)); H = Math.max(H, (sp.H + 14 - 20)/(4*u*(1 - u))); } H = Math.min(H, 1.7*(HIP_H[o.k] || 170));
    S.hip = {o, q, v, x0: S.x, t: 0, cr: HIP_CR, T: D/v, H, key: 'c1', u: 0, hp: !!o.hp}; o.st = 0; jumpQueued = false; attackQueued = false; cur = null; S.face = 1; }
  function hipEnd(){ const J = S.hip; S.hip = null; if (!J) return; J.o.done = true; S.y = hipFy(); S.vy = 0; S.gnd = true; S.ab = 0; const K = S.skate; if (K) { K.wasGnd = true; K.landT = null; } }
  function hipTick(dt){ const J = S.hip, K = S.skate; if (!K || S.over || S.end || list.indexOf(J.o) < 0) { hipEnd(); return; }
    try { SLOMO.target = SLOMO.k = 1; } catch (_) {} J.t += dt; const fy = hipFy(), t = J.t;
    S.x = J.x0 + J.v*t; S.ownX = 1; S.vx = J.v; S.vy = 0; jumpQueued = false; attackQueued = false; cur = null; K.trick = null; K.tq = null;
    if (t < J.cr) { J.key = t < J.cr*0.35 ? 'c1' : 'c2'; S.gnd = true; S.y = fy; return; }
    if (t < J.cr + J.T) { const u = (t - J.cr)/J.T; J.u = u; J.key = 'hipA'; S.gnd = false; K.wasGnd = false; S.y = fy - J.H*4*u*(1 - u); S.inv = Math.max(S.inv || 0, 0.06);
      if (!J.up) { J.up = 1; for (let i = 0; i < 6; i++) fx.push({k: 'dust', x: S.x - 20, y: GROUND_Y + fy - 6, vx: -Math.random()*180, vy: -Math.random()*80, t: 0, r: 2 + Math.random()*3}); }
      return; }
    const lt = t - J.cr - J.T; S.gnd = true; K.wasGnd = true; S.y = fy; J.key = lt < 0.12 ? 'c2' : 'c1';
    if (!J.landed) { J.landed = 1; const o = J.o, top = o.Hpx || 116; S.shake = Math.max(S.shake || 0, 0.05);
      fx.push({k: 'txt', x: o.cx, y: GROUND_Y - top - 60, t: 0, s: J.hp ? (J.q === 2 ? 'CLEAN HANDPLANT!' : 'HANDPLANT!') : J.q === 2 ? 'CLEAN HIPPIE JUMP!' : 'HIPPIE JUMP!', c: J.q === 2 ? '#5BE3A0' : '#7fdcff'});
      if (!S.boost) { const fg = J.q === 2 ? 10 : 6; S.focus = Math.min(100, (S.focus || 0) + fg); fx.push({k: 'txt', x: o.cx, y: GROUND_Y - top - 100, t: 0, s: '+' + fg + ' focus', c: '#7cc4ff'}); }
      VP.okN = (VP.okN || 0) + 1; try { flowLink('vault', o); } catch (_) {}
      for (let i = 0; i < 8; i++) fx.push({k: 'dust', x: S.x + (Math.random() - .5)*60, y: GROUND_Y + fy - 4, vx: (Math.random() < .5 ? -1 : 1)*(80 + Math.random()*160), vy: -30 - Math.random()*80, t: 0, r: 3 + Math.random()*4}); }
    if (lt >= HIP_SOAK) hipEnd(); }
  /* the miss: the board bonks the object and stops, he's flung up and over it */
  function hipCrash(o){ const K = S.skate; if (!K) { o.done = true; return; } const v = Math.max(560, K.v*0.95), fy = hipFy(), air = !S.gnd;
    try { vs(VS_METAL[o.k] ? 'vaultPlantMetal' : 'vaultPlant'); vsReact(o, true); } catch (_) {}
    o.done = true; if (!o.pr) o.pr = {kind: 'miss', t0: S.t};
    try { bail(); } catch (_) { S.skate = null; }
    if (BAILB) { BAILB.x = S.x; BAILB.vx = 160; BAILB.vy = -170; BAILB.y = Math.min(0, S.y - fy); BAILB.t0 = 0; }
    S.gnd = false; S.plat = null; S.jumped = true; S.vy = air ? Math.min(S.vy, -820) : -1050; S.vx = S.jvx = v; S.knockT = 0;
    S.rideT = S.t; S.shake = Math.max(S.shake || 0, 0.14); try { onHurt(); } catch (_) {}   /* a crash scuffs the shoes like a stumble does */
    for (let i = 0; i < 10; i++) fx.push({k: 'dust', x: S.x + 40, y: GROUND_Y + fy - 6, vx: 60 + Math.random()*200, vy: -Math.random()*150, t: 0, r: 3 + Math.random()*5});
    HS.fl = {t: 0}; }
  /* Dec 2 (test version): coming down onto the top of it (e.g. off a rail) is not a crash: a light bounce off the top, board and all */
  function hipBounce(o, sp, fy){ S.y = fy - sp.H; S.vy = -480; S.gnd = false; S.plat = null; S.shake = Math.max(S.shake || 0, 0.05); try { vsReact(o, false); } catch (_) {}
    for (let i = 0; i < 6; i++) fx.push({k: 'dust', x: S.x + (Math.random() - .5)*50, y: GROUND_Y + fy - sp.H, vx: (Math.random() - .5)*160, vy: -40 - Math.random()*60, t: 0, r: 2 + Math.random()*3}); }
  function hipFling(dt){ const F = HS.fl; if (!F) return; F.t += dt; if (S.gnd || F.t > 2 || S.skate) { HS.fl = null; return; }
    const h = -(S.y - hipFy()); if (S.vy <= 0 || h <= 0) return; const g = 2300, tL = (-S.vy + Math.sqrt(S.vy*S.vy + 2*g*h))/g;
    if (tL < 0.36) { HS.fl = null; try { if (window.__HSP) window.__HSP.roll('land', null, Math.abs(S.vx)); } catch (_) {} } }
  /* each frame on the board, with a hippie object the next thing ahead (called from tick in place of the on-foot vault steps) */
  function hipStep(o, v){ const sp = hipSpan(o), K = S.skate, fy = hipFy(), rail = S.plat && S.plat.rail, man = SET.ctl !== 'auto' && SET.ctl !== 'bot';
    if (!K) { if (!o.pr && !(o.armed > 0) && S.x < sp.L - 900) { o.hip = 0; o.hipF = 1; o.armed = 0; } else if (S.x > sp.L - 60) o.done = true; return; }   /* lost the board well before it: it becomes an ordinary vault object */
    const tc = hipTc(o, v);
    if (o.armed > 0 && S.gnd && !rail && tc <= 0 && S.x < sp.L - 40) { hipBegin(o, o.armed, v); return; }
    const front = S.x + 43, back = S.x - 43, lift = -(S.y - fy), pl = o.pl; o.pl = lift;
    if (S.gnd && !(o.armed > 0) && front >= sp.L - 70 && back < sp.R) { hipCrash(o); return; }   /* rolling straight at it */
    if (!S.gnd && front > sp.L && back < sp.R && lift < sp.H) { if (window.__NEW && S.vy > 0 && pl != null && pl >= sp.H - 8) { hipBounce(o, sp, fy); return; } hipCrash(o); return; }            /* an ollie too low to clear it */
    if (back > sp.R + 10) { o.done = true; if (!o.pr) o.pr = {kind: man ? 'hop' : 'miss', t0: S.t}; } }
  function hipKey(){ return S.hip ? S.hip.key : null; }
  /* Dec 2 (13:30, test version): a swipe at the hippie-jump cue (instead of a tap) arms the HANDPLANT over the object, same timing window */
  function hipPlant(){ try { if (!hipOn() || !S.skate || S.hip || !S.gnd || (S.plat && S.plat.rail)) return false; const o = list.find(p => !p.done && p.hip && p.Pn); if (!o || o.armed || o.pr) return false;
    const v = Math.max(300, Math.abs(S.vx)), tc = hipTc(o, v); if (tc > WHI() || S.x >= hipX(o, v) - 40) return false; o.armed = tc > -CLN() && tc < CLN() ? 2 : 1; o.hp = 1; return true; } catch (_) { return false; } }
  function hipDraw(sx){ const J = S.hip, im = img.sk_jp; if (!J || !im || !im.naturalWidth) return false;
    if (J.hp && S.x > hipSpan(J.o).L + 12 && S.x < hipSpan(J.o).R - 12) { const hp = img.sk_nt_hp; if (hp && hp.naturalWidth) {   /* Dec 2 (13:30, test version): HANDPLANT on the object: his hand on its top, the board held overhead, his body swinging over the hand */
      const sp = hipSpan(J.o), F = 0.84*SK_K, w = 590*F, h = 982*F, k = (S.x - sp.L - 12)/Math.max(1, sp.R - sp.L - 24), ang = -0.5 + k, hx = sx, hy = GROUND_Y + hipFy() + RISE_Y - sp.H + 6;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang*0.9); ctx.drawImage(hp, -252*F, -982*F, w, h); ctx.restore(); return true; } }
    if (J.hp) { try { if (drawSkPose(sx, 'jp')) return true; } catch (_) {} }   /* before and after the plant: the jump pose with the board under his feet */
    const w = 588*SK_K, h = 577*SK_K, yb = GROUND_Y + S.y + RISE_Y + 7 - (692 - 577)*SK_K, u = J.u, e = u*u*(3 - 2*u), e2 = Math.min(1, Math.max(0, (u - 0.82)/0.18));
    const lean = (-0.07 + 0.16*e)*(1 - e2*e2*(3 - 2*e2)), sq = u < 0.08 ? 0.05*(1 - u/0.08) : 0;
    ctx.save(); if (!window.__NEW && S.inv > 0.06 && Math.floor(S.inv*14)%2 === 0) ctx.globalAlpha = 0.45; ctx.translate(sx, yb - h*0.45); ctx.rotate(lean); ctx.scale(1 - sq*0.4, 1 + sq);
    ctx.drawImage(im, 0, 0, 588, 577, -w/2, -h*0.55, w, h); ctx.restore(); return true; }
  /* the board on its own, rolling under the object: drawn with the street props, before them, so the object covers it */
  function hipBoard(cam){ const J = S.hip; if (!J || J.key !== 'hipA' || J.hp) return;   /* (a handplant: the board is in his hand) */ const im = img.sk_board; const bx = S.x - cam, gy = GROUND_Y + hipFy() + RISE_Y + 7, r = J.t - J.cr, rat = Math.exp(-r*3.5);
    const hop = Math.abs(Math.sin(r*38))*3.2*rat + Math.abs(Math.sin(r*11))*0.8, tilt = Math.sin(r*29)*0.035*rat + Math.sin(r*7)*0.01;
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = 'rgba(10,14,22,.6)'; ctx.beginPath(); ctx.ellipse(bx, gy - 1, 46, 6, 0, 0, 7); ctx.fill(); ctx.restore();
    if (!im || !im.naturalWidth) { try { drawBoard(bx, gy - 16 - hop, tilt, 1); } catch (_) {} return; }
    const w = 397*SK_K, h = 184*397/787*SK_K; ctx.save(); ctx.translate(bx, gy - h/2 - hop); ctx.rotate(tilt); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore();
    if (Math.random() < 0.35) fx.push({k: 'dust', x: S.x - 30, y: GROUND_Y + hipFy() - 3, vx: -60 - Math.random()*90, vy: -40 - Math.random()*80, t: 0, r: 1.2 + Math.random()*1.4}); }
  function tick(dt){ try { hipFling(dt); hipSpawn(); } catch (_) {} if (window.__NEW && SKT && list.length && !S.vault && !S.hip) list = [];   /* Dec 2 (test version): no vault objects on the skate practice level */ if (window.__NEW && CHS.on && list.length && !S.vault) { for (const o of list) o.done = true; list = []; MIX = false; }   /* Dec 1 (18:45, editor version): no vault objects in Scammer chases */
    { const r2 = document.getElementById('rt2'), want = vOn() ? 'hidden' : ''; if (r2 && r2.style.visibility !== want) r2.style.visibility = want; }   /* Nov 29: the round TAP ring hides in the vault test; the new prompt replaces it there */
    if (window.__VC && list.length && gaps.length) { const sv = S.vault && S.vault.o; list = list.filter(o => o === sv || !gaps.some(g => o.x > g.x0 - 900 && o.x < edgeRight(g) + 600)); }   /* Nov 29: Vault + craters test: no prop ever sits in or right next to a crater */
    if (!vOn()) { if (VP.slow) { SLOMO.target = 1; VP.slow = 0; } if (VP.zz || VP.z) { cv.style.transform = ''; window.__VZ = null; VP.z = VP.zz = VP.zv = 0; VP.zo = null; } VP.lv = 0; if (VP.on) { try { vpAp(null); } catch (_) {} } if (VP.hl) VP.hl.style.opacity = '0'; if (VP.cd) VP.cd.style.opacity = '0'; if (list.length) list = []; if (S.vault) S.vault = null; cur = null; return; } if (state === 0) load(); if (S.vault && list.indexOf(S.vault.o) < 0) S.vault = null;
    if (S.hip) { try { hipTick(dt); } catch (_) { hipEnd(); } return; }   /* Dec 2: mid hippie jump */
    if (state < 2 || !list.length || !S.started || S.over || S.end || (S.skate && !hipNext())) { if (VP.zz && (S.over || S.end || !list.length)) { cv.style.transform = ''; window.__VZ = null; VP.zz = VP.zv = 0; VP.zo = null; } else if (VP.zz) { try { vzTick(); } catch (_) {} } if (S.vault && (S.over || S.end)) S.vault = null; cur = null; return; }
    if (!VP.tw && window.__CF) { const C = window.__CF, t0 = C.tgt, j0 = C.jv, mul = () => 1 + VP_STEP*VP.lv*(1 - VP.cz);   /* Nov 29: the speed levels earned from good vaults */
      C.tgt = (tg, dir) => { let r = t0 ? t0(tg, dir) : tg; try { if (vOn() && VP.lv > 0 && dir > 0 && S.gnd && !S.skate) r *= mul(); } catch (_) {} return r; };   /* on the ground only: in the air he keeps his jump's speed */
      C.jv = vj => { try { if (vOn() && VP.lv > 0 && !S.skate) vj /= mul(); } catch (_) {} return j0 ? j0(vj) : vj; };   /* craters, option 1: a jump is always as long as it would be at his normal speed */
      VP.tw = 1; }
    { const ah = Math.max(520, Math.abs(S.vx || 0)*0.75), near = !!gaps && gaps.some(g => g.x0 - S.x < ah && (S.x < edgeRight(g) + 20 || (!S.gnd && S.x < edgeRight(g) + 400))); VP.cz += ((near ? 1 : 0) - VP.cz)*Math.min(1, dt*(near ? 8 : 14)); }   /* Nov 29: the boost drains only in the last ~0.75 s before a crater and comes back within about a fifth of a second of landing on the far side */   /* craters, option 2: as soon as a crater is on screen his extra speed drains away (done well before the first hop), stays off across every platform, and comes back after his last landing on the street */
    { const h = S.hurt || 0; if (h > VP.ph + 0.3 && !S.vault) vpLv(-1); VP.ph = h; }   /* getting hit costs one speed level */
    try { vzTick(); } catch (_) {}   /* Nov 30: the cinematic push-in for the vault prompt */
    const V = S.vault;   /* Dec 1 (13:15, editor version): each vault move below puts him exactly on its path and tells the main loop not to step him again this frame (S.ownX); he stays on the path whatever the frame time (it used to wobble a few px whenever the phone's frame time changed) */
    if (V && V.stm) { try { sTick(V, dt); } catch (_) { S.vault = null; S.gnd = true; S.y = S.fy || 0; V.o.done = true; } return; }
    if (V) { try { SLOMO.target = SLOMO.k = 1; } catch (_) {}   /* Nov 29: a vault is never in slow motion */ const Pn = V.Pn, o = V.o, tall = Pn.H > TALL, vv = V.v*(V.x < Pn.xT ? 1 : V.x < Pn.xLand ? (tall && V.x > Pn.xPk ? VB*1.12 : VB) : 1); const xPrev = V.x; V.x += vv*dt/CHAR_SCALE; V.C = null; const C = pose(V);
      S.vx = vv; S.x = o.cx + V.x*CHAR_SCALE; S.ownX = 1; S.vy = 0; S.y = (S.fy || 0) - Math.max(0, C.hy - Pn.RL)*CHAR_SCALE; S.gnd = false; S.inv = Math.max(S.inv || 0, 0.06); if (jumpQueued && V.x > Pn.xLand - 160) V.jq = 1; jumpQueued = false; attackQueued = false; cur = null;   /* Nov 29: a jump tapped as he comes down is kept and fires the moment he lands (moves chain) */
      if (xPrev < Pn.xT && V.x >= Pn.xT) vs('vaultTake'); if (xPrev < Pn.xPk && V.x >= Pn.xPk) vs('vaultOver');   /* Nov 29: the vault's own sounds */
      if (!o.st && V.x > Pn.xD + 40) { vs(VS_METAL[o.k] ? 'vaultPlantMetal' : 'vaultPlant'); vsReact(o, false); o.st = 1; o.t0 = S.t; S.shake = Math.max(S.shake || 0, V.q === 0 ? 0.1 : 0.04); }
      if (V.x >= Pn.xEnd) { S.y = S.fy || 0; S.vy = 0; S.gnd = true; S.ab = 0; S.vault = null; S.phase = 0.02; o.done = true; if (V.jq) jumpQueued = true; const top = o.Hpx;
        if (V.q === 0) { fx.push({k: 'txt', x: o.cx, y: GROUND_Y - top - 60, t: 0, s: 'LATE!', c: '#ff9d6b'}); S.vx = V.v*0.9; }
        else { fx.push({k: 'txt', x: o.cx, y: GROUND_Y - top - 60, t: 0, s: V.q === 2 ? 'CLEAN VAULT!' : 'VAULT!', c: V.q === 2 ? '#5BE3A0' : '#7fdcff'}); try { flowLink('vault', o); } catch (_) {} if (window.__NEW) { if (!S.boost) { const fg = V.q === 2 ? 10 : 6; S.focus = Math.min(100, (S.focus || 0) + fg); fx.push({k: 'txt', x: o.cx, y: GROUND_Y - top - 100, t: 0, s: '+' + fg + ' focus', c: '#7cc4ff'}); } VP.okN = (VP.okN || 0) + 1; S.vx = V.vb; }   /* Dec 1 (editor version): no speed levels from vaults; a clean vault gives +10 focus, a good one +6 (before the focus gain rate) */
          else { if (V.q === 2) S.focus = Math.min(100, (S.focus || 0) + 3); vpLv(1); VP.okN = (VP.okN || 0) + 1; S.vx = V.vb*(1 + VP_STEP*VP.lv); } }   /* ...and he lands one speed level faster than he took off */
        vs('vaultLand'); }
      return; }
    let o = null; for (const p of list) { if (p.done) continue; if (p.sc === undefined && !size(p)) continue; if (p.cx < S.x - 700) { p.done = true; continue; } o = p; break; }
    for (const p of list) p.cue = 0; cur = null; if (!o) return;
    if (window.__NEW && gaps.some(g => g.x0 < o.cx && g.x1 + 30 > S.x)) { vHold(o); return; }   /* Dec 2 (test version): an object past a crater stays asleep until he is across it. Its prompt used to run while he crossed, so the crater's jump taps were read as vault taps (the jump never happened) and its arrow stayed up, even after a fall */
    if (!o.Pn) { if (o.cx - S.x > 2600) return; const m = M[key0(o)]; o.Wpx = m.w*o.sc; o.Hpx = m.h*o.sc; o.Pn = PLANS[o.k] || (PLANS[o.k] = solve2(o.Wpx/CHAR_SCALE, o.Hpx/CHAR_SCALE)); o.fb = {k: 'mat', x: 1e9, hip: o.hip ? 1 : 0}; }
    const Pn = o.Pn, xu = (S.x - o.cx)/CHAR_SCALE, v = Math.max(300, Math.abs(S.vx)), tc = o.hip ? hipTc(o, v) : (Pn.xT - 100 - xu)*CHAR_SCALE/v - 0.12,   /* Nov 29: the tap window now runs right up to the last moment he can still take off, not half a second before it */ on = S.gnd && (S.y - (S.fy || 0)) > -2 && !S.zip && !S.lamp && !S.lampFly && !S.bubble && !(S.hurt > 0.3);
    o.cue = tc < 1.2 && (o.hip ? S.x < hipX(o, v) - 40 : xu < Pn.xT - 100) ? (tc < 0.42 ? 2 : 1) : 0;
    if ((o.hip ? S.x < hipX(o, v) - 40 : xu < Pn.xT - 100) && !o.armed) { if (o.fb.tapOK === 1) o.armed = tc > -CLN() && tc < CLN() ? 2 : 1; else if (o.fb.tapNo) o.armed = -1; else { o.fb.x = S.x + 102 + tc*(window.__CF && window.__CF.spdNow ? Math.max(200, window.__CF.spdNow()) : v);   /* Nov 29: the tap reader measures time with its own fixed speed, so place the target with that speed too: its window then matches the prompt exactly, whatever Naje's real speed */ if (tc < 1.25) cur = o.fb;
        if (SET.ctl === 'bot' && tc < 0.1) o.armed = 2; else if (SET.ctl !== 'auto' && SET.ctl !== 'bot' && on && jumpQueued && tc < WHI()) { jumpQueued = false; o.armed = tc > -CLN() && tc < CLN() ? 2 : 1; } } }
    if (!o.pr) { if (o.armed) o.pr = {kind: o.armed === 2 ? 'clean' : o.armed === 1 ? 'nice' : 'early', t0: S.t}; else if (tc < W_LO) o.pr = {kind: SET.ctl !== 'auto' && SET.ctl !== 'bot' && !S.gnd ? 'hop' : 'miss', t0: S.t}; else { o.ptc = tc; o.ptT = S.t; } }   if (!o.pr && tc < SHOWP && !o.sC) { o.sC = 1; if (!window.__NEW) vs('cardIn'); }   /* Nov 30 (editor version): no sound when the prompt first comes up */ if (!o.pr && tc <= WHI() && !o.sZ) { o.sZ = 1; o.hotT = S.t; vs('zone'); } if (o.pr && !o.sP) { o.sP = 1; const gd = o.pr.kind === 'clean' || o.pr.kind === 'nice'; if (o.pr.kind !== 'hop') { VP.st = gd ? Math.min(3, (VP.st || 0) + 1) : 0; vs(gd ? 'promptGood' : o.pr.kind === 'early' ? 'early' : 'late'); if (!window.__NEW) vs('cardOut', gd ? 0.5 : 0.75); } }   /* Nov 29: the prompt's sounds */   /* what the prompt shows */
    try { const now = performance.now(); if (false) {   /* Nov 29: the debug readout is off */ VP.dbT = now; let d = document.getElementById('vltDbg'); if (!d) { d = document.createElement('div'); d.id = 'vltDbg'; d.style.cssText = 'position:fixed;left:6px;top:64px;z-index:80;pointer-events:none;font:600 10px/1.35 monospace;color:#fff;background:rgba(0,0,0,.62);padding:4px 6px;border-radius:6px;white-space:pre'; document.body.appendChild(d); }
      const rp = window.__CF && window.__CF.rp; d.textContent = 'slowmo k ' + SLOMO.k.toFixed(2) + ' target ' + (+SLOMO.target).toFixed(2) + ' want ' + VP.slow + '\n' + o.k + ' tc ' + tc.toFixed(2) + ' armed ' + (o.armed || 0) + ' result ' + (o.pr ? o.pr.kind : '-') + ' onFoot ' + (on ? 1 : 0) + '\nreader ' + (rp ? rp.tc.toFixed(2) + (rp.hot ? ' HOT' : '') : 'none') + ' ok ' + (o.fb.tapOK || 0) + ' no ' + (o.fb.tapNo ? 1 : 0) + '\nspeed ' + Math.round(S.vx) + ' steps ' + VP.lv + ' onscreen ' + ((o.cx - o.Wpx/2) < (VIEW.cam || 0) + (viewWNow || 900) ? 1 : 0); } } catch (_) {}   /* TEMPORARY readout */
    { const inF = !S.skate && tc <= VP_SLOW_AT;   /* Nov 29: starts about 0.55 s (game time) before take-off and stays on, through the tap window, until he vaults or stumbles (each of those switches it off itself) */   /* Nov 29: gentle slow motion from the moment the object is on screen until the crosswalk man switches to the vault pose */
      if (inF && VP_SLOW < 1) { SLOMO.target = VP_SLOW; SLOMO.wd = 0; VP.slow = 1; } else if (VP.slow) { SLOMO.target = 1; VP.slow = 0; }
      /* the camera pushes in a few percent toward Naje and the object while time is slowed (on top of the game's own slow-motion look: soft blurred edges, drained colour, widescreen bars) */
      /* (Nov 30: the old push-in tied to the slow motion is replaced by vzTick) */ }
    if (o.hip) { try { hipStep(o, v); } catch (_) { o.done = true; } return; }   /* Dec 2: hippie jump objects on the board */
    /* Nov 29: a missed tap is now a stumble (tall props still get the plain vault until their own stumble is made) */
    const man = SET.ctl !== 'auto' && SET.ctl !== 'bot';   /* Nov 29 (B): Manual mode. An early jump that clears the object is a plain hop over it (no vault, no speed level, no flow link); one too low clips it */
    if (man && !(o.armed > 0) && !S.zip && !S.lamp && !S.lampFly && !S.bubble) { const fh = -(S.y - (S.fy || 0))/CHAR_SCALE;
      if (xu >= Pn.xL - 30 && xu <= Pn.xR + 10 && fh < Pn.H*0.8 && (!S.gnd || xu >= Pn.xL - 10)) { o.clipY = Math.min(0, S.y - (S.fy || 0)); try { sBegin(o, Pn.H > TALL ? 3 : 0, xu, v); } catch (_) { S.vault = null; } return; }   /* too low (or he landed short and ran into it): it clips him */
      if (xu > Pn.xR + 10) { o.done = true; if (!o.pr) o.pr = {kind: 'hop', t0: S.t}; return; } }   /* cleared it */
    if (Pn.H <= TALL) { try { const vu = v/CHAR_SCALE, xe = Pn.xL - 190 - sIE()*vu;
        if (o.armed === -1 && !o.ev) o.ev = pick(['old', 'E1', 'E2', 'E3']);   /* Nov 29: an early tap picks one of four early stumbles */
        if (o.armed === -1 && o.ev !== 'old' && on) { if (o.eX === undefined || Math.abs(o.eV - v) > 40) { o.eX = sEStart(o, v, o.ev); o.eV = v; } if (xu >= o.eX - 4 && xu < o.eX + 320) { sBegin(o, 2, xu, v); return; } if (xu >= o.eX + 320) o.ev = 'old'; }
        if (o.armed === -1 && o.ev === 'old' && on && xu >= xe && xu < Pn.xL - 190 - sIE()*vu*0.5) { sBegin(o, 1, xu, v); return; }
        if (xu >= Pn.xT - 100 && !(o.armed > 0)) { const xs = Math.max(Pn.xT - 100, Pn.xL - sLead() - 0.12*vu); if (on && xu >= xs && xu < xs + 170) { sBegin(o, 0, xu, v); return; } if (xu > xs + 170 && !man) o.done = true; return; } } catch (_) { S.vault = null; } }
    if (Pn.H > TALL && !(o.armed > 0)) { try { if (o.cX === undefined || Math.abs(o.cV - v) > 40) { o.cX = cStart(o, v); o.cV = v; } if (on && xu >= o.cX - 4 && xu < o.cX + 300) { sBegin(o, 3, xu, v); return; } if (xu >= o.cX + 300 && !man) o.done = true; } catch (_) { S.vault = null; } if (xu >= Pn.xT - 90) return; }   /* Nov 29: no good tap on a tall cart = the crash */
    if (xu >= Pn.x0) { if (on && xu < Pn.xT - 90 && o.armed > 0) { begin(o, o.armed > 0 ? o.armed : 0, xu); return; } if (xu > Pn.xT - 90) o.done = true; } }
  function vHold(o){ if (!o.pr) { for (const k of ['inT', 'inR', 'ptc', 'ptT', 'upT', 'hotT']) delete o[k]; o.sC = o.sZ = o.vq = 0; if (o.fb) { o.fb.x = 1e9; delete o.fb.tapOK; delete o.fb.tapNo; } } if (VP.slow) { SLOMO.target = 1; VP.slow = 0; } }
  /* Dec 2 (test version): after a fall he restarts further back. Every object from there on is set back up as new, so he vaults it again (he used to run straight through the ones he had already passed) and no old arrow stays up */
  const runUp = () => 2.3*Math.max(300, (() => { try { return window.__CF.spdNow(); } catch (_) { return 436; } })());   /* room for the arrow's whole intro before the tap window */
  function back(x, lo){ if (!window.__NEW) return x; const R = runUp();   /* a restart point too close to an object (no time for its prompt) moves back until there is room, but never past lo */
    for (let n = 0; n < 6; n++) { let moved = false; for (const o of list) { if (o.sc === undefined && !size(o)) continue; const c = o.cx, need = c - (o.hw || 80) - R; if (c > x + 40 && x > need && need >= lo) { x = need; moved = true; } } if (!moved) break; } return x; }
  function rewind(x){ if (!window.__NEW) return; cur = null; if (S.vault) S.vault = null; const R = runUp(); for (const o of list) { if (o.sc === undefined && !size(o)) continue; if (o.cx < x + 40 || o.cx - (o.hw || 80) - R < x) continue; o.done = false;
      for (const k of ['pr', 'inT', 'inR', 'ptc', 'ptT', 'upT', 'hotT', 'armed', 'eX', 'eV', 'cX', 'cV', 'ev', 'clipY']) delete o[k]; o.sC = o.sZ = o.sP = o.vq = 0; o.st = 0; o.t0 = 0; o.cue = 0; if (o.Pn) o.fb = {k: 'mat', x: 1e9, hip: o.hip ? 1 : 0}; }
    if (VP.slow) { SLOMO.target = 1; VP.slow = 0; } }
  function startOld(o, dist, q){ const v0 = Math.max(300, Math.abs(S.vx)), span = dist/0.46; let v = v0*(q === 0 ? 0.62 : q === 2 ? 1.1 : 1), T = cl(span/v, 0.4, 0.95); v = span/T;
    const A = run(S.phase), B = run(0.02), e = jv('uarmA'), w = jv('farmA'), reach = Math.hypot(e[0], e[1]) + Math.hypot(w[0], w[1]), H = o.top/CHAR_SCALE, RL = RUN_LIFT ?? A.hy, top = H + reach*0.86 + 10;
    const K = [Object.assign({u: 0}, A),
      {u: 0.20, lean: 52, hy: RL + 30, fT: -62, fK: 86, fF: 10, bT: 46, bK: 14, bF: 62, fA: -118, fE: -18, bA: -104, bE: -24, head: -26},
      {u: 0.46, lean: q === 0 ? 62 : 80, hy: top, fT: -122, fK: 132, fF: 20, bT: -108, bK: 136, bF: 26, fA: -86, fE: -8, bA: -80, bE: -10, head: -44},
      {u: 0.70, lean: 34, hy: top - 20, fT: -96, fK: 30, fF: -30, bT: -78, bK: 52, bF: -18, fA: 46, fE: -22, bA: 62, bE: -16, head: -14},
      {u: 0.90, lean: 10, hy: RL - 28, fT: -34, fK: 34, fF: -6, bT: 4, bK: 86, bF: 40, fA: -34, fE: -74, bA: 36, bE: -84, head: -2},
      Object.assign({u: 1}, B)];
    S.vault = {o, q, x0: S.x, t: 0, v, T, K, A, H, C: null}; S.face = 1; jumpQueued = false; attackQueued = false; try { window.__skfx && window.__skfx.play('jump'); } catch (_) {} pose(S.vault); }
  function poseOld(V){ const u = cl(V.t/V.T, 0, 1), K = V.K; let i = 0; while (i < K.length - 2 && u >= K[i + 1].u) i++; const k0 = K[Math.max(0, i - 1)], k1 = K[i], k2 = K[i + 1], k3 = K[Math.min(K.length - 1, i + 2)], q = (u - k1.u)/(k2.u - k1.u);
    const C = {u, hfx: lerp(V.A.hfx, -12, s3(u*4)), hbx: lerp(V.A.hbx, 12, s3(u*4)), wr: 1 - Math.sin(Math.PI*u)}; for (const c of CH) C[c] = cr(k0[c], k1[c], k2[c], k3[c], q);
    const hk = s3((u - 0.16)/0.1)*(1 - s3((u - 0.56)/0.1));
    if (hk > 0) { const xr = (S.x - V.o.cx)/CHAR_SCALE, hx = -xr + 20, hyT = C.hy - V.H - 26, f = ik(C, -61, false, hx - 16, hyT), b = ik(C, 50, true, hx + 30, hyT);
      C.fA = lerp(C.fA, C.fA + nrm(f[0] - C.fA), hk); C.fE = lerp(C.fE, C.fE + nrm(f[1] - C.fE), hk); C.bA = lerp(C.bA, C.bA + nrm(b[0] - C.bA), hk); C.bE = lerp(C.bE, C.bE + nrm(b[1] - C.bE), hk); C.wr = 0; }
    V.C = C; return C; }
  function tickOld(dt){ if (GOLEM_TEST !== 'vault') { if (list.length) list = []; if (S.vault) S.vault = null; return; } if (state === 0) load(); if (S.vault && list.indexOf(S.vault.o) < 0) S.vault = null;
    if (state < 2 || !list.length || !S.started || S.over || S.end || S.skate) { if (S.vault && (S.over || S.end)) S.vault = null; return; }
    const V = S.vault;
    if (V) { V.t += dt; const u = Math.min(1, V.t/V.T); S.vx = V.v; S.x = V.x0 + V.v*V.t; S.ownX = 1; S.vy = 0; const C = pose(V); S.y = (S.fy || 0) - Math.max(0, C.hy - V.A.hy)*CHAR_SCALE*0.9; S.gnd = false; S.inv = Math.max(S.inv || 0, 0.06); jumpQueued = false; attackQueued = false;
      if (!V.o.st && u > 0.26) { V.o.st = 1; V.o.t0 = S.t; S.shake = Math.max(S.shake || 0, V.q === 0 ? 0.12 : 0.04); }
      if (u >= 1) { S.y = S.fy || 0; S.vy = 0; S.gnd = true; S.ab = 0; S.vault = null; V.o.done = true; const top = V.o.top;
        if (V.q === 0) { fx.push({k: 'txt', x: V.o.cx, y: GROUND_Y - top - 70, t: 0, s: 'CLIPPED IT', c: '#ff9d6b'}); S.vx = V.v*0.9; }
        else { fx.push({k: 'txt', x: V.o.cx, y: GROUND_Y - top - 70, t: 0, s: V.q === 2 ? 'CLEAN VAULT!' : 'VAULT!', c: V.q === 2 ? '#5BE3A0' : '#7fdcff'}); try { flowLink('vault', V.o); } catch (_) {} if (V.q === 2) S.focus = Math.min(100, (S.focus || 0) + 3); }
        try { window.__skfx && window.__skfx.play('fland'); } catch (_) {} }
      return; }
    let o = null; for (const p of list) { if (p.done) continue; if (p.sc === undefined && !size(p)) continue; if (p.cx < S.x - p.hw - 40) { p.done = true; continue; } o = p; break; }
    for (const p of list) p.cue = 0; if (!o) return;
    const dist = o.cx - S.x, span = Math.max(300, o.hw*2 + 230), ideal = 0.46*span, on = S.gnd && (S.y - (S.fy || 0)) > -2 && !S.zip && !S.lamp && !S.lampFly && !S.bubble && !(S.hurt > 0.3);
    o.cue = dist < ideal*2.6 ? (dist < ideal*1.55 && dist > ideal*0.55 ? 2 : 1) : 0;
    if (on && SET.ctl === 'bot' && dist <= ideal*1.02 && dist > ideal*0.55) { start(o, dist, 2); return; }   /* the test bot vaults by itself, dead on time */
    if (on && jumpQueued && dist < ideal*1.55 && dist > ideal*0.55) { start(o, dist, Math.abs(dist - ideal) < ideal*0.2 ? 2 : 1); return; }
    if (on && dist < o.hw + 24 && dist > 12) { start(o, Math.max(dist, 46), 0); return; }
    if (S.gnd && dist <= 12) o.done = true; }
  /* ===== Nov 29: the two stumbles (approved on the motion-test pages), for every prop that is not a tall one.
     LATE (no tap by the time he reaches it): his foot clips the top, he pitches over it, lands in a deep lurch, then slow wide off-balance stomps build back into his run.
     EARLY (tapped before the ring was green): he trips short of the prop, wobbles on, runs into it before he has his balance back, goes over onto his hands and knees,
     stops for a beat, steps up, and stomps back to speed. The test pages used a knee-high crate, so here each one is fitted to the prop: he is carried up by the
     prop's extra height while he crosses it, and the crossing is held longer for wide props, so he always comes down past its far edge. ===== */
  const SB = 2330, SCH = CH.concat(['hfx', 'hbx']), HH = {hfx: -10, hbx: 10}; let S_LEAD = 0, S_IE = 0;
  function sLeg(C, bk){ const x0 = bk ? C.hbx : C.hfx, th = bk ? C.bT : C.fT, kn = bk ? C.bK : C.fK, ft = bk ? C.bF : C.fF, k = rot(bk ? LEN.thighB : LEN.thighA, th), a = rot(bk ? LEN.shinB : LEN.shinA, th + kn), ax = x0 + k[0] + a[0], ay = k[1] + a[1], h = rot(LEN.heel, ft), t = rot(LEN.toe, ft); return {ky: k[1], tx: ax + t[0], low: Math.max(ay + h[1], ay + t[1])}; }
  const sFeet = C => Math.max(sLeg(C, 0).low, sLeg(C, 1).low), sKnee = C => Math.max(sFeet(C), sLeg(C, 0).ky + 44, sLeg(C, 1).ky + 44), sAng = v => Math.atan2(-v[0], v[1])*DG;
  function sHands(C){ let low = -1e9; for (const [bk, side, sa, ea] of [[0, -61, C.fA, C.fE], [1, 50, C.bA, C.bE]]) { const s = rot([side, SHOULDER_Y + 13], C.lean), e = rot(jv(bk ? 'uarmB' : 'uarmA'), C.lean + sa), w = rot(jv(bk ? 'farmB' : 'farmA'), C.lean + sa + ea), wl = Math.hypot(w[0], w[1]); low = Math.max(low, s[1] + e[1] + w[1]*(1 + 70/wl) + 8); } return low; }
  const sAll = C => Math.max(sKnee(C), sHands(C));
  /* hands flat on the ground under his shoulders, elbows bending back toward his knees */
  function sArmsDown(C, hyG, w){ for (const [bk, side, A, E, tx] of [[0, -61, 'fA', 'fE', 196], [1, 50, 'bA', 'bE', 256]]) { const U = jv(bk ? 'uarmB' : 'uarmA'), F = jv(bk ? 'farmB' : 'farmA'), L1 = Math.hypot(U[0], U[1]), L2 = Math.hypot(F[0], F[1]), Sh = rot([side, SHOULDER_Y + 13], C.lean);
      const T = [tx - Sh[0], hyG - 84 - Sh[1]], dr = Math.hypot(T[0], T[1]), d = cl(dr, Math.abs(L1 - L2) + 2, L1 + L2 - 1), al = Math.acos(cl((L1*L1 + d*d - L2*L2)/(2*L1*d)))*DG, a1 = sAng(T) + al;
      const El = [-L1*Math.sin(a1/DG), L1*Math.cos(a1/DG)], k = d/dr, v2 = [T[0]*k - El[0], T[1]*k - El[1]], sa = nrm(a1 - sAng(U) - C.lean), ea = nrm(sAng(v2) - sAng(F) - C.lean - sa);
      C[A] = lerp(C[A], sa, w); C[E] = lerp(C[E], ea, w); } }
  function sSpl(K, p){ let i = 0; while (i < K.length - 2 && p >= K[i + 1].t) i++; const k0 = K[Math.max(0, i - 1)], k1 = K[i], k2 = K[i + 1], k3 = K[Math.min(K.length - 1, i + 2)], q = cl((p - k1.t)/(k2.t - k1.t), 0, 1), C = {}; for (const c of SCH) C[c] = cr(k0[c], k1[c], k2[c], k3[c], q); return C; }
  /* distance and stride tables against the animation clock p: his legs only turn over as fast as he is travelling */
  function sTab(M_){ const N = 700, d = M_.TV/N; M_.X = [0]; M_.PH = [0.30]; for (let i = 1; i <= N; i++) { const p = (i - 0.5)*d, f = M_.f(p); M_.X.push(M_.X[i - 1] + f*M_.vu*d); M_.PH.push(M_.PH[i - 1] + (M_.stg(p) ? f*M_.sp/0.36*d : 0)); }
    const at = (A, p) => { const i = cl(p/M_.TV, 0, 1)*N, j = Math.min(N - 1, Math.floor(i)); return lerp(A[j], A[j + 1], i - j); }; M_.x = p => at(M_.X, p); M_.ph = p => at(M_.PH, p); }
  /* real seconds -> the animation clock, with a hold while he crosses a wide prop and a slowed stretch while he comes down off a high one */
  function sClock(M_, tl){ let pc = 0, ex = 0; for (const [a, b, k, fz] of M_.W) { if (tl < a - pc) return [pc + tl, ex, 0, 0]; tl -= a - pc; pc = a;
      if (fz) { const hv = (M_.hf || M_.f(a))*M_.vu; if (tl < k) return [a, ex + tl*hv, k > 0.05 ? Math.sin(Math.PI*tl/k) : 0, tl]; tl -= k; ex += k*hv; } else { const dur = (b - a)*k; if (tl < dur) { const p = a + tl/k; return [p, ex + (k - 1)*(M_.x(p) - M_.x(a)), 0, 0]; } tl -= dur; ex += (k - 1)*(M_.x(b) - M_.x(a)); pc = b; } }
    return [Math.min(M_.TV, pc + tl), ex, 0, 0]; }
  const sDur = M_ => M_.TV + M_.W.reduce((s, [a, b, k, fz]) => s + (fz ? k : (b - a)*(k - 1)), 0);
  /* the stagger: slow, wide, heavy stomps, lunging forward on one and rearing back on the next, arms swinging loose. q: 1 = worst, 0 = running normally */
  function sStag(M_, p, q){ const r = 1 - q, qq = (q *= (M_.stk || 1)), ph = M_.ph(p), R = run(ph), sw = Math.sin(2*Math.PI*ph), st = Math.cos(4*Math.PI*ph), a = Math.sin(2*Math.PI*ph - 0.5), e = Math.sin(2*Math.PI*ph - 1.4), C = Object.assign({}, R);
    C.fT *= 1 + 0.16*q; C.bT *= 1 + 0.16*q; C.fK += q*(20 + 16*st); C.bK += q*(20 + 16*st); C.lean = lerp(44, 20, r) + 17*q*sw;
    C.fA = lerp(-40 + 58*a, R.fA, r); C.bA = lerp(-52 - 58*a, R.bA, r); C.fE = Math.min(-8, lerp(-52 - 36*e, R.fE, r)); C.bE = Math.min(-8, lerp(-52 + 36*e, R.bE, r)); C.head = lerp(-14 + 8*sw, -4, r); C.hy = sFeet(C); return C; }
  /* the first trip (both stumbles open with it): toe catch, pitch forward, tumble, lurch, hang */
  function sTrip(RL, vr){ if (vr && S_VK[vr]) return sTripV(RL, vr); return [
      {t: 0.12, lean: 30, hy: RL + 6,   fT: -46, fK: 40,  fF: 20,  bT: 30,  bK: 30,  bF: 60,  fA: -30,  fE: -70, bA: 20,   bE: -60, head: 6, ...HH},
      {t: 0.18, lean: 54, hy: RL + 24,  fT: -8,  fK: 96,  fF: 110, bT: 44,  bK: 44,  bF: 96,  fA: -124, fE: -24, bA: -150, bE: -18, head: -14, ...HH},
      {t: 0.24, lean: 74, hy: RL + 10,  fT: -44, fK: 84,  fF: 60,  bT: 22,  bK: 104, bF: 120, fA: -150, fE: -10, bA: -168, bE: -8,  head: -26, ...HH},
      {t: 0.32, lean: 76, hy: RL - 40,  fT: -62, fK: 26,  fF: -6,  bT: -6,  bK: 110, bF: 110, fA: -128, fE: -8,  bA: -150, bE: -8,  head: -28, ...HH},
      {t: 0.36, lean: 72, hy: RL - 120, fT: -58, fK: 78,  fF: 0,   bT: 6,   bK: 96,  bF: 100, fA: -96,  fE: -6,  bA: -118, bE: -8,  head: -26, ...HH},
      {t: 0.50, lean: 62, hy: RL - 130, fT: -30, fK: 84,  fF: 0,   bT: 20,  bK: 70,  bF: 80,  fA: -84,  fE: -20, bA: -104, bE: -20, head: -20, ...HH}]; }
  const sLead = () => S_LEAD || (S_LEAD = sLeg(sTrip(0)[0], 0).tx), sFA = p => 1 - 0.68*s3((p - 0.10)/0.28), sFB = p => 0.32 + 0.20*s3((p - 0.64)/0.48);
  const sIE = () => { if (!S_IE) { for (let p = 0; p < 1.12; p += 0.004) S_IE += (p < 0.64 ? sFA(p) : sFB(p))*0.004; } return S_IE; };
  function sLate(o, xu, v){ const Pn = o.Pn, vu = v/CHAR_SCALE, RL = RUN_LIFT ?? run(0.083).hy, L = 0, Tp = 0,   /* he stays on the ground: a stumble never carries him up and over like a vault */ sp = cl(vu/SB, 0.7, 1.3), TV = 2.15;
    const M_ = {kind: 0, o, vu, sp, RL, L, Tp, TV, t: 0, x0: xu, v0: v, ph0: S.phase, hit: 0, lx: xu};
    M_.rec = p => cl((p - 0.64)/(TV - 0.64 - 0.12), 0, 1); M_.f = p => p < 0.64 ? sFA(p) : 0.32 + 0.68*Math.pow(s3(M_.rec(p)), 1.25); M_.stg = p => p >= 0.64; sTab(M_);
    const kd = 1 + Math.min(0.6, L/900), need = Pn.W + sLead() + 150, base = M_.x(0.26) - M_.x(0.12) + kd*(M_.x(0.36) - M_.x(0.26)); M_.hf = 1; M_.W = [[0.24, 0.24, 0, 1], [0.26, 0.36, kd, 0]]; M_.Ttot = Tp + sDur(M_);
    M_.lift = (t, p) => L*s3(t/(Tp + 0.12))*(1 - s3((p - 0.26)/0.10));
    M_.vr = pick(['A', 'B', 'C']); M_.stk = S_STK[M_.vr]; M_.stgAt = 0.64;   /* Nov 29: one of the three late stumbles at random */
    M_.KA = [Object.assign({t: 0}, run(S.phase + Tp*sp/0.36)), ...sTrip(RL, M_.vr), Object.assign({t: 0.64}, sStag(M_, 0.64, 1))];
    M_.raw = p => p < 0.64 ? sSpl(M_.KA, p) : sStag(M_, p, 1 - s3(M_.rec(p)));
    M_.fin = (C, p) => { const low = sFeet(C); C.hy = low > C.hy ? low : lerp(C.hy, low, s3((p - 0.33)/0.05)); };
    return M_; }
  function sEarly(o, xu, v){ const Pn = o.Pn, vu = v/CHAR_SCALE, RL = RUN_LIFT ?? run(0.083).hy, L = 0, sp = cl(vu/SB, 0.7, 1.3), T1 = 0.64;
    let acc = 0, pp = 0; const tgt = (Pn.xL - 190 - xu)/vu; while (acc < tgt && pp < 3) { acc += (pp < T1 ? sFA(pp) : sFB(pp))*0.004; pp += 0.004; }
    const T2 = Math.max(T1 + 0.15, pp), TD = T2 + 0.38, TU = T2 + 0.74, TS = T2 + 1.28, TV = TS + 1.45, kd = 1 + Math.min(0.6, L/900), need = 680;
    const M_ = {kind: 1, o, vu, sp, RL, L, Tp: 0, TV, T2, t: 0, x0: xu, v0: v, ph0: S.phase, hit: 0, lx: xu, FV: 1};
    M_.rec = p => cl((p - TS)/(TV - TS - 0.12), 0, 1);
    M_.f = p => p < T1 ? sFA(p) : p < T2 ? sFB(p) : p < TD ? lerp(0.52, M_.FV, s3((p - T2)/0.08))*(1 - s3((p - TD + 0.14)/0.14)) : p < TU + 0.12 ? 0 : p < TS ? 0.26*s3((p - TU - 0.12)/(TS - TU - 0.12)) : 0.26 + 0.74*Math.pow(s3(M_.rec(p)), 1.25);
    M_.stg = p => (p >= T1 && p < T2) || p >= TS; sTab(M_);
    const trav = () => M_.x(T2 + 0.20) - M_.x(T2) + kd*(M_.x(T2 + 0.34) - M_.x(T2 + 0.20)) + M_.x(TD) - M_.x(T2 + 0.34); let Tx = 0, tr = trav();
    if (need < tr) { M_.FV = cl(need/tr, 0.35, 1); sTab(M_); } else Tx = (need - tr)/vu;
    M_.W = [[T2 + 0.10, T2 + 0.10, Tx, 1], [T2 + 0.20, T2 + 0.34, kd, 0]]; M_.Ttot = sDur(M_);
    M_.lift = (t, p) => L*s3((p - T2 + 0.20)/0.26)*(1 - s3((p - T2 - 0.20)/0.14));
    const q1 = p => 1 - 0.35*s3((p - T1)/0.48), st1 = p => sStag(M_, p, q1(p)), st2 = p => sStag(M_, p, 1 - s3(M_.rec(p)));
    M_.KA = [Object.assign({t: 0}, run(S.phase)), ...sTrip(RL), Object.assign({t: T1}, st1(T1))];
    M_.KC = [Object.assign({t: T2}, st1(T2)),
      {t: T2 + 0.10, lean: 70, hy: RL - 10,  fT: 14,  fK: 92,  fF: 130, bT: 42,  bK: 56,  bF: 110, fA: -92,  fE: -74, bA: -136, bE: -8,  head: -22, ...HH},   /* legs swept out, body thrown over the top */
      {t: T2 + 0.22, lean: 84, hy: RL - 150, fT: -8,  fK: 100, fF: 150, bT: 20,  bK: 90,  bF: 140, fA: -70,  fE: -86, bA: -104, bE: -6,  head: -8, ...HH},
      {t: T2 + 0.34, lean: 90, hy: RL - 290, fT: -14, fK: 100, fF: 160, bT: 0,   bK: 98,  bF: 160, fA: -54,  fE: -90, bA: -92,  bE: -8,  head: 6, ...HH},     /* hands and knees hit */
      {t: T2 + 0.45, lean: 99, hy: RL - 300, fT: -18, fK: 104, fF: 164, bT: -4,  bK: 102, bF: 164, fA: -56,  fE: -64, bA: -60,  bE: -62, head: 22, ...HH},    /* elbows buckle */
      {t: T2 + 0.60, lean: 95, hy: RL - 290, fT: -14, fK: 100, fF: 160, bT: 0,   bK: 98,  bF: 160, fA: -78,  fE: -22, bA: -82,  bE: -20, head: 2, ...HH},     /* the stopped beat */
      {t: TU,        lean: 93, hy: RL - 290, fT: -14, fK: 100, fF: 160, bT: 0,   bK: 98,  bF: 160, fA: -82,  fE: -14, bA: -86,  bE: -12, head: -6, ...HH},
      {t: TU + 0.20, lean: 66, hy: RL - 250, fT: -84, fK: 98,  fF: 4,   bT: 6,   bK: 96,  bF: 150, fA: -64,  fE: -34, bA: -78,  bE: -24, head: -10, ...HH},   /* one foot steps up under him */
      {t: TU + 0.38, lean: 54, hy: RL - 150, fT: -62, fK: 80,  fF: 0,   bT: 30,  bK: 64,  bF: 80,  fA: -18,  fE: -74, bA: -104, bE: -40, head: -14, ...HH},   /* he drives up off it */
      Object.assign({t: TS}, st2(TS))];
    M_.raw = p => { const C = p < T1 ? sSpl(M_.KA, p) : p < T2 ? st1(p) : p < TS ? sSpl(M_.KC, p) : st2(p), wd = s3((p - TD + 0.07)/0.07)*(1 - s3((p - TU - 0.16)/0.12)); if (wd > 0) sArmsDown(C, sKnee(C), wd);
      const g = p < 0.33 ? 0 : (p > T2 && p < T2 + 0.20) ? 1 - s3((p - T2)/0.06) + s3((p - T2 - 0.14)/0.06) : 1, low = sAll(C); C.hy = low > C.hy ? low : lerp(C.hy, low, cl(g, 0, 1)); return C; };
    M_.fin = C => { const low = sAll(C); if (low > C.hy) C.hy = low; };
    return M_; }
  const S_TAPS = [[-0.03, 1], [-0.015, 2], [0, 3], [0.015, 2], [0.03, 1]];
  function sPose(M_, p){ const acc = {}; let ws = 0; for (const [d, w] of S_TAPS) { const C = M_.raw(cl(p + d, 0, M_.TV)); for (const c of SCH) acc[c] = (acc[c] || 0) + C[c]*w; ws += w; } const C = {}; for (const c of SCH) C[c] = acc[c]/ws; M_.fin(C, p); return C; }
  function sBegin(o, kind, xu, v){ vpLv(-1); try { onHurt(); } catch (_) {}   /* Nov 29: a stumble costs one speed level and scuffs his shoes like a hit does */ const M_ = kind === 3 ? cCrash(o, xu, v) : kind === 2 ? sEarlyE(o, xu, v, o.ev) : kind ? sEarly(o, xu, v) : sLate(o, xu, v); if (kind === 1) M_.stgAt = 0.64; M_.yo = o.clipY || 0; o.clipY = 0; S.vault = {o, q: 0, stm: M_, Pn: o.Pn, x: xu, v, C: null}; S.face = 1; jumpQueued = false; attackQueued = false; cur = null;
    if (kind === 1 || kind === 2 || (kind === 3 && o.armed === -1)) fx.push({k: 'txt', x: S.x + 40, y: GROUND_Y - 150, t: 0, s: 'TOO EARLY!', c: '#ff9d6b'}); sTick(S.vault, 0); }
  function sTick(V, dt){ const M_ = V.stm, o = V.o; M_.t += dt; const t = M_.t, t1 = t - M_.Tp; let p = 0, ex = 0, hw = 0, ht = 0, C;
    if (t1 < 0) { C = Object.assign({}, run(M_.ph0 + t*M_.sp/0.36)); } else { [p, ex, hw, ht] = sClock(M_, t1); C = sPose(M_, p); }
    if (hw > 0) { const a = Math.sin(19*ht), b = Math.sin(19*ht + 1.7); C.fA += 30*hw*a; C.bA -= 30*hw*a; C.fE = Math.min(-6, C.fE - 20*hw*(0.5 + 0.5*b)); C.bE = Math.min(-6, C.bE - 20*hw*(0.5 - 0.5*b)); C.fK += 16*hw*b; C.bK -= 16*hw*b; C.fT -= 12*hw*b; C.bT += 12*hw*b; C.head += 8*hw*a; }   /* crossing a wide prop: he flails across it at full speed, never frozen */
    const xU = M_.x0 + (t1 < 0 ? t*M_.vu : M_.Tp*M_.vu + M_.x(p) + ex), vx = dt > 0 ? (xU - M_.lx)*CHAR_SCALE/dt : M_.v0; M_.lx = xU;
    C.hy += M_.lift(t, p); C.u = cl(t/M_.Ttot, 0, 1); C.wr = 0; V.C = C; V.x = xU;
    S.vx = vx; S.x = o.cx + xU*CHAR_SCALE; S.ownX = 1; S.vy = 0; S.y = (S.fy || 0) - Math.max(0, C.hy - M_.RL)*CHAR_SCALE; if (M_.yo) S.y += M_.yo*(1 - s3(t/0.2));   /* clipped in mid-air: he comes down into the stumble instead of snapping to the ground */ S.gnd = false; S.inv = Math.max(S.inv || 0, 0.06); jumpQueued = false; attackQueued = false; cur = null; try { SLOMO.target = SLOMO.k = 1; } catch (_) {}
    if (!M_.hit && (M_.kind ? p >= M_.T2 : t1 >= 0.12)) { M_.hit = 1; if (M_.kind === 3) { o.crash = 1; vs('crash'); vs('wobCart', 0.08); vs({icecart: 'spillIce', hotdog: 'spillDog', lemonade: 'spillLemon'}[o.k], 0.3); if (M_.o.armed !== -1) fx.push({k: 'txt', x: o.cx, y: GROUND_Y - o.Hpx - 60, t: 0, s: 'TOO LATE!', c: '#ff9d6b'}); } else { vs('trip'); vsReact(o, true); } if (!o.st) { o.st = 1; o.t0 = S.t; } S.shake = Math.max(S.shake || 0, M_.kind ? 0.18 : 0.14); if (!M_.kind) fx.push({k: 'txt', x: o.cx, y: GROUND_Y - o.Hpx - 60, t: 0, s: 'TOO LATE!', c: '#ff9d6b'}); }
    if (!M_.sF && M_.stgAt && p >= M_.stgAt) { M_.sF = 1; vs('staggerFumble'); } if (!M_.sR && t >= M_.Ttot - 0.55) { M_.sR = 1; vs('staggerRegain'); }   /* Nov 29: the two stagger sounds */
    if (t >= M_.Ttot || sCut(M_, p)) { S.y = S.fy || 0; S.vy = 0; S.gnd = true; S.ab = 0; S.vault = null; S.vx = M_.v0; S.phase = ((M_.ph(M_.TV) % 1) + 1) % 1; o.done = true; } }
  /* ===== Nov 29 (approved): stumble VARIETY. A late stumble picks A (the first one), B (goes down harder, a hand brushes the ground) or C (a lighter clip,
     skips over and gets his balance back sooner) at random. An early tap picks the first early stumble or one of three new ones (E1-E3), where he jumps
     too soon and is already coming down when he reaches the object: E1 his back foot scuffs the top edge, E2 he lands on top and his foot slides off the
     far edge, E3 he comes down short, his shin hits the front and he is thrown over it. ===== */
  const S_VK = {
    B: [[0.06, 50, 24, 10, 100, 110, 30, 60, 90, -100, -40, -120, -30, -10], [null, 66, 10, -30, 90, 70, 40, 100, 120, -110, -20, -130, -14, -20], [-0.04, 80, -40, -50, 40, 0, 10, 110, 110, -90, -10, -120, -10, -24], [0, 84, -170, -54, 96, 0, 20, 120, 130, -70, -4, -100, -10, -18], [0.14, 66, -140, -26, 88, 0, 24, 76, 84, -60, -30, -96, -24, -18]],
    C: [[0.06, 40, 20, -20, 80, 90, 34, 40, 80, -70, -50, -90, -40, -8], [null, 50, 40, -50, 70, 40, 20, 90, 100, -80, -40, -100, -40, -12], [-0.04, 48, -10, -56, 20, -4, 0, 100, 100, -60, -50, -90, -40, -14], [0, 44, -70, -50, 64, 0, 10, 90, 90, -50, -60, -80, -50, -12], [0.14, 36, -40, -24, 60, 0, 26, 60, 70, -40, -60, -70, -50, -10]] };
  const S_STK = {A: 1, B: 1.1, C: 0.6, E1: 0.8, E2: 0.9, E3: 1.05};
  const pick = a => a[Math.floor(Math.random()*a.length)];
  /* E1-E3: hy is either a number (hip lift above his run height, raised by how much taller the object is than the test crate) or [foot, a, b]:
     that foot sits a*H + b above the ground (H = the object's height) */
  const E_BH = 215, E_T = {HIT: 0.42, OVER: 0.54, LAND: 0.66, STG: 0.94, TV: 2.45};
  const E_KEYS = {
    E1: [[0.32, {lean: 16, hy: 150, fT: -62, fK: 84, fF: 30, bT: 2, bK: 92, bF: 96, fA: -66, fE: -44, bA: -30, bE: -52, head: 0}],
      [0.42, {lean: 22, hy: ['B', 1, 0], fT: -40, fK: 22, fF: -8, bT: 34, bK: 44, bF: 84, fA: -54, fE: -56, bA: 18, bE: -50, head: 2}],
      [0.49, {lean: 46, hy: ['F', 0, 130], fT: -50, fK: 34, fF: 0, bT: 52, bK: 92, bF: 124, fA: -98, fE: -30, bA: -100, bE: -22, head: -12}],
      [0.54, {lean: 58, hy: ['F', 0, 46], fT: -62, fK: 22, fF: -4, bT: 20, bK: 104, bF: 116, fA: -104, fE: -16, bA: -112, bE: -16, head: -20}],
      [0.66, {lean: 60, hy: -120, fT: -56, fK: 76, fF: 0, bT: 8, bK: 92, bF: 98, fA: -88, fE: -10, bA: -100, bE: -12, head: -20}],
      [0.80, {lean: 52, hy: -130, fT: -30, fK: 84, fF: 0, bT: 20, bK: 70, bF: 80, fA: -80, fE: -20, bA: -90, bE: -20, head: -16}]],
    E2: [[0.32, {lean: 14, hy: 160, fT: -58, fK: 80, fF: 24, bT: 4, bK: 90, bF: 94, fA: -60, fE: -46, bA: -26, bE: -50, head: 0}],
      [0.42, {lean: 12, hy: ['F', 1, 0], fT: -32, fK: 34, fF: 0, bT: 22, bK: 66, bF: 84, fA: -46, fE: -50, bA: -10, bE: -46, head: 0}],
      [0.50, {lean: -4, hy: ['F', 1, -26], fT: -74, fK: 12, fF: -26, bT: 30, bK: 74, bF: 96, fA: -84, fE: -34, bA: -64, bE: -36, head: 8}],
      [0.58, {lean: 14, hy: ['F', 0, 70], fT: -54, fK: 26, fF: -10, bT: 14, bK: 84, bF: 96, fA: -76, fE: -28, bA: -70, bE: -30, head: 2}],
      [0.66, {lean: 40, hy: -110, fT: -52, fK: 80, fF: 0, bT: 10, bK: 90, bF: 96, fA: -72, fE: -18, bA: -80, bE: -18, head: -12}],
      [0.80, {lean: 44, hy: -120, fT: -30, fK: 82, fF: 0, bT: 20, bK: 72, bF: 82, fA: -74, fE: -22, bA: -84, bE: -22, head: -14}]],
    E3: [[0.30, {lean: 16, hy: 130, fT: -60, fK: 84, fF: 30, bT: 4, bK: 90, bF: 94, fA: -64, fE: -44, bA: -30, bE: -52, head: 0}],
      [0.42, {lean: 22, hy: ['F', 0.43, 0], fT: -42, fK: 52, fF: 30, bT: 30, bK: 70, bF: 90, fA: -60, fE: -50, bA: -20, bE: -50, head: 2}],
      [0.48, {lean: 58, hy: ['F', 0.7, 0], fT: -10, fK: 100, fF: 110, bT: 42, bK: 62, bF: 100, fA: -110, fE: -20, bA: -116, bE: -20, head: -18}],
      [0.54, {lean: 74, hy: ['F', 0.28, 0], fT: -44, fK: 84, fF: 60, bT: 22, bK: 104, bF: 120, fA: -116, fE: -12, bA: -124, bE: -12, head: -26}],
      [0.61, {lean: 76, hy: ['F', 0, 14], fT: -62, fK: 26, fF: -6, bT: -6, bK: 110, bF: 110, fA: -110, fE: -8, bA: -118, bE: -8, head: -28}],
      [0.66, {lean: 72, hy: -120, fT: -58, fK: 78, fF: 0, bT: 6, bK: 96, bF: 100, fA: -94, fE: -6, bA: -110, bE: -8, head: -26}],
      [0.80, {lean: 62, hy: -130, fT: -30, fK: 84, fF: 0, bT: 20, bK: 70, bF: 80, fA: -84, fE: -20, bA: -100, bE: -20, head: -20}]] };
  function sEarlyE(o, xu, v, vr){ const Pn = o.Pn, vu = v/CHAR_SCALE, RL = RUN_LIFT ?? run(0.083).hy, sp = cl(vu/SB, 0.7, 1.3), T = E_T, H = Pn.H, dH = Math.max(-60, H - E_BH);
    const M_ = {kind: 2, vr, stk: S_STK[vr], o, vu, sp, RL, L: 0, Tp: 0, TV: T.TV, T2: T.HIT, t: 0, x0: xu, v0: v, ph0: S.phase, hit: 0, lx: xu, stgAt: T.STG, W: [], hf: 0.8};
    M_.rec = p => cl((p - T.STG)/(T.TV - T.STG - 0.12), 0, 1);
    M_.f = p => p < T.STG ? 1 - 0.68*s3((p - T.HIT + 0.02)/(T.LAND - T.HIT + 0.04)) : 0.32 + 0.68*Math.pow(s3(M_.rec(p)), 1.25); M_.stg = p => p >= T.STG; sTab(M_);
    const air = t => s3((t - 0.12)/0.12);   /* how much of the object's extra height the jump carries */
    const K = [Object.assign({t: 0}, run(S.phase)),
      {t: 0.10, lean: 24, hy: ['B', 0, 0], fT: -64, fK: 76, fF: 10, bT: 40, bK: 12, bF: 72, fA: -58, fE: -52, bA: 34, bE: -42, head: 4},   /* the push-off */
      {t: 0.22, lean: 18, hy: 110, fT: -70, fK: 90, fF: 24, bT: 12, bK: 80, bF: 90, fA: -70, fE: -44, bA: -24, bE: -50, head: 2}];        /* rising, tucking the back leg under */
    for (const [t, k] of E_KEYS[vr]) K.push(Object.assign({t}, k));
    for (const k of K) { if (k.hy === undefined || k.t === 0) continue; Object.assign(k, HH);
      if (Array.isArray(k.hy)) k.hy = sLeg(k, k.hy[0] === 'B').low + k.hy[1]*H + k.hy[2]; else k.hy = RL + k.hy + (k.t < T.HIT ? dH*air(k.t) : k.hy > 0 ? dH : 0); }
    K.push(Object.assign({t: T.STG}, sStag(M_, T.STG, 1)));
    M_.KA = K; M_.raw = p => p < T.STG ? sSpl(M_.KA, p) : sStag(M_, p, 1 - s3(M_.rec(p)));
    M_.fin = (C, p) => { const low = sFeet(C), gw = Math.min(1, s3((p - T.LAND + 0.03)/0.05) + (p < 0.12 ? 1 - s3((p - 0.04)/0.08) : 0)); C.hy = low > C.hy ? low : lerp(C.hy, low, gw); };
    M_.lift = () => 0;
    /* where his foot meets the object at the moment of contact, and the hold that carries him across a wide one */
    const Ch = sSpl(K, T.HIT), foot = sLeg(Ch, vr === 'E1'), cx = M_.x(T.HIT) + foot.tx - (vr === 'E1' ? 0 : 34);
    M_.cx = cx; M_.tgt = vr === 'E1' ? Pn.xR - 30 : vr === 'E2' ? Pn.xL + 40 : Pn.xL + 4;
    if (vr === 'E2') { const need = (Pn.xR - 20) - M_.tgt - (M_.x(0.50) - M_.x(T.HIT)); if (need > 10) M_.W = [[T.HIT, T.HIT, need/(M_.hf*vu), 1]]; }
    if (vr === 'E3') { const need = (Pn.xR + 40) - M_.tgt - (M_.x(0.61) - M_.x(T.HIT)); if (need > 10) M_.W = [[0.48, 0.48, need/(M_.hf*vu), 1]]; }
    M_.Ttot = sDur(M_); return M_; }
  /* where an E stumble has to start so his foot reaches the object at the right spot */
  function sEStart(o, v, vr){ const M_ = sEarlyE(o, 0, v, vr); return M_.tgt - M_.cx; }

  /* ===== Nov 29 (approved): the TALL-OBJECT CRASH (ice cream cart, hot dog stand, lemonade stand). No good tap and the object is too tall to go over:
     he runs into it front shoulder first, the cart jolts, rocks on its wheels and spills. He bounces back off it with two short skidding hops, catches
     himself bent over with his hands near his knees and shakes it off, then staggers round it on the camera side with one hand trailing along the cart,
     and builds back to speed through wide stomps. Arms never flung around, never over his head. ===== */
  const C_T = {HIT: 0.10, CATCH: 0.60, ST: 1.05, S2: 1.95, TV: 2.95};
  const bump = (t, a, b) => (t <= a || t >= b) ? 0 : Math.sin(Math.PI*(t - a)/(b - a));
  function cStag(M_, t, q){ const r = 1 - q, ph = M_.ph(t), R = run(ph), sw = Math.sin(2*Math.PI*ph), st = Math.cos(4*Math.PI*ph), C = Object.assign({}, R);
    C.fT *= 1 + 0.14*q; C.bT *= 1 + 0.14*q; C.fK += q*(18 + 14*st); C.bK += q*(18 + 14*st); C.lean = lerp(34, 20, r) + 12*q*sw;
    const a = Math.sin(2*Math.PI*ph - 0.5), e = Math.sin(2*Math.PI*ph - 1.4);
    C.fA = lerp(-24 + 40*a, R.fA, r); C.bA = lerp(-30 - 40*a, R.bA, r); C.fE = Math.min(-14, lerp(-58 - 26*e, R.fE, r)); C.bE = Math.min(-14, lerp(-58 + 26*e, R.bE, r));
    C.head = lerp(-8 + 6*sw, -4, r); return C; }
  function cCrash(o, xu, v){ const Pn = o.Pn, vu = v/CHAR_SCALE, RL = RUN_LIFT ?? run(0.083).hy, sp = cl(vu/SB, 0.7, 1.3), T = C_T, NT = 900;
    const M_ = {kind: 3, o, vu, sp, RL, L: 0, Tp: 0, TV: T.TV, T2: T.HIT, t: 0, x0: xu, v0: v, ph0: S.phase, hit: 0, lx: xu, W: [], stgAt: T.ST, FV: 0.35, TB: T.S2};
    const REC = t => cl((t - T.S2)/(T.TV - T.S2 - 0.12), 0, 1);
    const f = t => t < T.HIT ? 1 : t < T.HIT + 0.06 ? lerp(1, -0.5, s3((t - T.HIT)/0.06)) : t < T.CATCH ? -0.5*(1 - s3((t - T.HIT - 0.06)/(T.CATCH - T.HIT - 0.06))) : t < T.ST ? 0 : t < T.S2 ? M_.FV*s3((t - T.ST)/0.16) : M_.FV + (1 - M_.FV)*Math.pow(s3(REC(t)), 1.25);
    const build = () => { const d = T.TV/NT; M_.X = [0]; M_.PH = [0.30]; for (let i = 1; i <= NT; i++) { const t = (i - 0.5)*d, fv = f(t); M_.X.push(M_.X[i - 1] + fv*vu*d); M_.PH.push(t < T.ST ? M_.PH[i - 1] : M_.PH[i - 1] + (0.45 + 0.55*fv)*sp/0.36*d); } };
    const at = (A, t) => { const i = cl(t/T.TV, 0, 1)*NT, j = Math.min(NT - 1, Math.floor(i)); return lerp(A[j], A[j + 1], i - j); }; M_.x = t => at(M_.X, t); M_.ph = t => at(M_.PH, t);
    const stagA = t => cStag(M_, t, 0.85 - 0.1*s3((t - T.ST)/(T.S2 - T.ST))), stag2 = t => cStag(M_, t, 0.75*(1 - s3(REC(t))));
    const z = {...HH}, KA = () => [Object.assign({t: 0}, run(S.phase)),
      {t: T.HIT,        lean: 10,  fT: -10, fK: 36, fF: 8,   bT: 30, bK: 46, bF: 62, fA: -6,  fE: -112, bA: 8,   bE: -84, head: 8,  ...z},   /* front shoulder turned in, forearm tucked across his chest: the hit */
      {t: T.HIT + 0.06, lean: -4,  fT: -22, fK: 28, fF: -4,  bT: 20, bK: 52, bF: 44, fA: -18, fE: -96,  bA: -10, bE: -70, head: -6, ...z},   /* the jolt runs back through him */
      {t: 0.26,         lean: -16, fT: -40, fK: 18, fF: -18, bT: 6,  bK: 60, bF: 30, fA: -32, fE: -34,  bA: -18, bE: -30, head: -10, ...z},  /* knocked back: a short hop, arms come forward for balance */
      {t: 0.38,         lean: -12, fT: -42, fK: 10, fF: -22, bT: 18, bK: 38, bF: 40, fA: -26, fE: -36,  bA: -14, bE: -34, head: -8, ...z},   /* lands on his heels, skidding */
      {t: 0.48,         lean: -6,  fT: -30, fK: 28, fF: -10, bT: 24, bK: 50, bF: 46, fA: -22, fE: -40,  bA: -12, bE: -38, head: -4, ...z},   /* a second, smaller hop */
      {t: T.CATCH,      lean: 38,  fT: -34, fK: 72, fF: 0,   bT: 26, bK: 74, bF: 40, fA: -58, fE: -24,  bA: -50, bE: -28, head: 14, ...z},   /* catches himself: bent over, hands near his knees */
      {t: 0.92,         lean: 34,  fT: -30, fK: 66, fF: 0,   bT: 24, bK: 70, bF: 40, fA: -54, fE: -26,  bA: -46, bE: -30, head: 10, ...z},
      Object.assign({t: T.ST}, stagA(T.ST))];
    build(); let K = KA(); for (const k of K) if (k.hy === undefined) k.hy = 0;
    /* the cart sits exactly where his shoulder meets it, and he gets round it before he speeds back up */
    const Ch = sSpl(K, T.HIT), L0 = sLeg(Ch, 0), L1 = sLeg(Ch, 1), off = Math.max(72, L0.tx - 20, L1.tx - 20, Ch.hfx + 60);
    M_.cx = M_.x(T.HIT) + off; M_.tgt = Pn.xL;
    const need = (Pn.xR + 170) - (M_.tgt - M_.cx + M_.x(T.ST)); M_.FV = cl(need/(vu*(T.S2 - T.ST - 0.08)), 0.18, 0.75); build(); K = KA(); for (const k of K) if (k.hy === undefined) k.hy = 0;
    const X0 = M_.tgt - M_.cx; M_.TB = T.S2; for (let t = T.ST; t < T.TV; t += 0.01) if (X0 + M_.x(t) > Pn.xR + 60) { M_.TB = t; break; }
    M_.dz = t => s3((t - T.ST + 0.05)/0.28)*(1 - s3((t - M_.TB)/0.3));   /* how far he has stepped toward the camera to get round the cart */
    M_.raw = t => { const C = t < T.ST ? sSpl(K, t) : t < T.S2 ? Object.assign(stagA(t), HH) : Object.assign(stag2(t), HH);
      if (t >= T.ST) { const R = run(M_.ph(t)); C.hfx = R.hfx; C.hbx = R.hbx; }
      const sh = bump(t, 0.62, 0.95); C.head += 9*Math.sin((t - 0.62)*28)*sh; C.lean += 4*Math.sin((t - 0.62)*9)*sh;   /* shaking it off */
      C.lean += 2.5*Math.sin((t - 0.6)*14)*bump(t, 0.6, 1.05);   /* breathing heave while bent over */
      const x = M_.x0 + M_.x(t), inSpan = s3((x - (Pn.xL - 80))/120)*(1 - s3((x - (Pn.xR + 40))/120)), w = M_.dz(t)*inSpan;   /* one hand trails along the cart */
      if (w > 0) { C.bA = lerp(C.bA, 22 + 6*Math.sin(t*9), w); C.bE = lerp(C.bE, -22, w); }
      C.fA = Math.max(C.fA, -80); C.bA = Math.max(C.bA, -80);
      C.hy = sFeet(C) + 28*bump(t, 0.17, 0.35) + 14*bump(t, 0.42, 0.55); return C; };
    M_.fin = C => { const low = sFeet(C); if (low > C.hy) C.hy = low; };
    M_.lift = () => 0; M_.Ttot = T.TV; return M_; }
  function cStart(o, v){ const M_ = cCrash(o, 0, v); return M_.tgt - M_.cx; }
  /* the cart rocking on its wheels after the hit (degrees) */
  const cRock = a => a > 0 ? 6.5*Math.exp(-a*3.2)*Math.sin(a*17) : 0;
  /* the spill, with real weight (gravity 9.8 m/s² at Naje's scale). Items slide off the back edge by inertia as the cart jolts forward; the rock back
     flings one or two forward. Each kind lands its own way and settles flat on a side, never propped on a corner. Units: rig units from the cart's centre. */
  const SP_ITEMS = {icecart: ['scoop_pink', 'scoop_mint', 'scoop_vanilla', 'scoop_choc', 'cone'], hotdog: ['dog1', 'ketchup', 'dog2', 'mustard'], lemonade: ['lemon1', 'lemon_half', 'lemon2', 'cup1', 'lemon3', 'cup2']};
  const SP_KIND = {scoop_pink: 'splat', scoop_mint: 'splat', scoop_vanilla: 'splat', scoop_choc: 'splat', cone: 'side', dog1: 'flop', dog2: 'flop', ketchup: 'bottle', mustard: 'bottle', lemon1: 'ball', lemon2: 'ball', lemon3: 'ball', lemon_half: 'flop', cup1: 'light', cup2: 'light'};
  const SP_PHYS = {splat: {e: 0, mu: 0, roll: 0, sq: 1}, flop: {e: 0.14, mu: 0.55, roll: 0, sq: 0.25}, bottle: {e: 0.3, mu: 0.75, roll: 0.6, sq: 0}, light: {e: 0.34, mu: 0.6, roll: 0.3, sq: 0}, side: {e: 0.3, mu: 0.6, roll: 0.3, sq: 0}, ball: {e: 0.45, mu: 0.96, roll: 1, sq: 0.12}};
  const SP_V = [[-240, -260, 0.00], [-420, -380, 0.03], [-130, -150, 0.07], [-330, -300, 0.12], [210, -420, 0.32], [-520, -200, 0.05]], SP_G = 9300, SP_IH = 92;
  const SPI = {}; let spState = 0;
  function spLoad(){ spState = 1; fetch('packs/p12.json').then(r => r.json()).then(L => { for (const [k, mime, b64] of L) { const im = new Image(); im.src = 'data:' + mime + ';base64,' + b64; SPI[k] = im; } spState = 2; }).catch(() => { spState = 0.5; }); }
  const spHalf = (w, h, r) => Math.abs(w/2*Math.sin(r)) + Math.abs(h/2*Math.cos(r));
  function spSim(o, age){ const out = [], names = SP_ITEMS[o.k], Pn = o.Pn; if (!names) return out; if (o.spC && o.spC.age === age) return o.spC.out;
    SP_V.forEach(([vx0, vy0, dl], i) => { const a = age - 0.02 - dl, nm = names[i % names.length], K = SP_KIND[nm], P = SP_PHYS[K], im = SPI[nm], h = SP_IH, w = im && im.naturalWidth ? im.naturalWidth/im.naturalHeight*h : h;
      let x = -Pn.W*0.25 + i*26 - 60, y = -Pn.H*0.62 - (i % 3)*18, vx = vx0, vy = vy0, r = i*0.7, wr = vx0*0.006 + (i % 2 ? 2.5 : -2), sq = 0, hit = 0, gnd = false; const dt = 1/240;
      if (a <= 0) return;
      for (let t = 0; t < a; t += dt) { vy += SP_G*dt; vx *= 1 - 0.15*dt; x += vx*dt; y += vy*dt; r += wr*dt; sq = Math.max(0, sq - dt*3);
        const fl = 6 - spHalf(w, h, r);
        if (y > fl) { y = fl; const imp = vy; hit = Math.max(hit, imp); vy = -vy*P.e; if (vy > -120) vy = 0; vx *= P.mu; sq = Math.min(1, P.sq*imp/1400); if (P.roll && K === 'ball') wr = vx/(h/2); else wr *= 0.35; gnd = true; }
        if (gnd && vy === 0) { vx *= Math.pow(K === 'ball' ? 0.06 : 0.02, dt); if (Math.abs(vx) < 8) vx = 0;
          if (K === 'ball') { wr = vx/(h/2); if (vx === 0) { const tg = Math.round(r/Math.PI)*Math.PI; r += (tg - r)*Math.min(1, dt*10); } }
          else { const st = K === 'flop' || K === 'splat' ? Math.PI : Math.PI/2, t0 = Math.round(r/st)*st, tg = (K === 'bottle' && Math.cos(t0) < -0.5) || (K === 'side' && Math.abs(Math.cos(t0)) > 0.5) ? t0 + (r > t0 ? 1 : -1)*Math.PI/2 : t0; wr = 0; r += (tg - r)*Math.min(1, dt*22); }
          y = 6 - spHalf(w, h, r); }
        if (gnd && vy === 0 && vx === 0 && Math.abs(wr) < 1e-3 && t > 1.6) break; }
      out.push([x, y, r, P.sq === 1 && hit > 0 ? 0.55 : sq, nm, w, h]); });
    o.spC = {age, out}; return out; }
  function spDraw(o, cx, g, age){ if (spState === 0) spLoad(); if (spState < 2) return; const k = CHAR_SCALE;
    for (const [x, y, r, sq, nm, w, h] of spSim(o, age)) { const im = SPI[nm]; if (!im || !im.naturalWidth) continue; ctx.save(); ctx.translate(cx + x*k, g + y*k); ctx.scale(k, k);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0, -y + 6, 40, 7, 0, 0, 7); ctx.fill();
      const hb = spHalf(w, h, r); ctx.translate(0, hb); ctx.scale(1 + 0.5*sq, 1 - 0.45*sq); ctx.translate(0, -hb); ctx.rotate(r); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore(); } }

  /* ===== Nov 29 (picked on the Vault sounds page): the vault SOUNDS. Freesound recordings, trimmed as asked, kept in packs/vsnd.json. Follows the Sound FX setting. ===== */
  const VS = {ac: null, b: {}, st: 0, out: null};
  const VS_VOL = {cardIn: 0.5, zone: 0.5, promptGood: 0.55, early: 0.55, late: 0.55, cardOut: 0.45};
  function vsInit(){ if (VS.ac) { if (VS.ac.state !== 'running') { try { VS.ac.resume(); } catch (_) {} } return; }
    try { VS.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; } const ac = VS.ac; ac.__dk = ac.createGain(); ac.__dk.connect(ac.destination); (window.__dks = window.__dks || []).push(ac); VS.out = ac.__dk;
    if (!VS.st) { VS.st = 1; fetch('packs/vsnd.json').then(r => r.json()).then(J => { for (const k in J) { const bin = atob(J[k]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); ac.decodeAudioData(u8.buffer, b => { VS.b[k] = b; }, () => {}); } VS.st = 2; }).catch(() => { VS.st = 0; }); } }
  addEventListener('pointerdown', vsInit, true); addEventListener('touchend', vsInit, true); addEventListener('keydown', vsInit, true); addEventListener('click', vsInit, true);
  function vs(k, dl){ try { const ac = VS.ac; if (!ac || ac.state !== 'running' || !VS.b[k] || SET.sfx <= 0 || !vOn()) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = VS.b[k]; s.playbackRate.value = 1 + (Math.random() - 0.5)*0.03;
      g.gain.value = (VS_VOL[k] ?? 0.85)*(SET.sfx/100); s.connect(g); g.connect(VS.out); s.start(ac.currentTime + (dl || 0)); } catch (_) {} }
  function vsTick(hot){ try { const ac = VS.ac; if (!ac || ac.state !== 'running' || !VS.b.tick || SET.sfx <= 0 || !vOn()) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = VS.b.tick; s.playbackRate.value = (hot ? 1.12 : 1) + (Math.random() - 0.5)*0.04; g.gain.value = (hot ? 0.5 : 0.32)*(SET.sfx/100); s.connect(g); g.connect(VS.out); s.start(); } catch (_) {} }   /* Nov 30: the bead's tick (Freesound #810763 'single bubble pop 01' by mokasza, CC BY 4.0) */
  /* what each object is made of, for the wobble after a stumble and for his hands landing on top */
  const VS_MAT = {bench: 'wobMetal', sbench: 'wobMetal', cafe: 'wobMetal', scooters: 'wobMetal', ac: 'wobMetal', cart: 'wobCart', icecart: 'wobCart', hotdog: 'wobCart', lemonade: 'wobWood',
    barricade: 'wobWood', surf: 'wobWood', crate: 'wobWood', cooler: 'wobPlastic', bins: 'wobPlastic', kayak: 'wobPlastic', rboard: 'wobPlastic', barrier: 'wobHeavy', planter: 'wobHeavy', hydrant: 'wobHeavy'};
  const VS_METAL = {bench: 1, sbench: 1, cafe: 1, scooters: 1, ac: 1, cart: 1, icecart: 1, hotdog: 1, bikerack: 1, mailbox: 1, news: 1, hydrant: 1, rac: 1, mow: 1};
  /* objects with their own reaction (a list plays in order, each with its delay in seconds) */
  const VS_SPEC = {bins: [['cat', 0.05]], crate: [['rooster', 0.04], ['wings', 0.22]], rac: [['dumpster', 0], ['raccoon', 0.3]], sand: [['sand', 0]], news: [['newsDoor', 0], ['papers', 0.22]], cone: [['cones', 0]], mow: [['mower', 0.05]],
    couch: [['couch', 0]], boxes: [['boxes', 0]], chairs: [['chairs', 0]], bikerack: [['bikes1', 0], ['bikes2', 0.3]], mailbox: [['mailbox', 0]], amp: [['amp1', 0], ['amp2', 0.45]]};
  function vsReact(o, stumble){ const L = VS_SPEC[o.k]; if (L) { for (const [k, d] of L) vs(k, d); return; } if (stumble) vs(VS_MAT[o.k] || 'wobble', 0.03); }
  function sTripV(RL, vr){ const at = [0.18, 0.24, 0.32, 0.36, 0.50]; return [{t: 0.12, lean: 30, hy: RL + 6, fT: -46, fK: 40, fF: 20, bT: 30, bK: 30, bF: 60, fA: -30, fE: -70, bA: 20, bE: -60, head: 6, ...HH},
    ...S_VK[vr].map((r, i) => ({t: at[i], lean: r[1], hy: RL + r[2], fT: r[3], fK: r[4], fF: r[5], bT: r[6], bK: r[7], bF: r[8], fA: r[9], fE: r[10], bA: r[11], bE: r[12], head: r[13], ...HH}))]; }
  /* ===== Nov 29: the vault TAP prompt (picked on the options page). Corner brackets close in on the prop and lock in mint when it is time;
     a hologram of the crosswalk man floats above the prop (walking = not yet, leaping = tap; green with its grid lit on a good tap,
     red when too early (walking, shaking no) or too late (still leaping)); an iris ring closes onto the Jump button with a TAP label.
     It replaces the round TAP ring, in the vault test only. ===== */
  const VP = {tn: {}, ov: null, oc: null, on: false, slow: 0, lv: 0, ph: 0, tw: 0, cz: 0}, VP_STEP = 0.12, VP_MAX = 5,   /* speed levels: each good vault adds one (+12% each, up to 5), each stumble or hit takes one away, never below his normal speed */ W_HI = 0.30, WHI = () => window.__NEW ? 0.45 : W_HI   /* Dec 1 (test version): wider tap window (opens 0.15 s sooner) */, CLN = () => window.__NEW ? 0.09 : 0.06   /* clean-vault band, wider in test */, W_LO = -0.12, SHOWP = 1.2, VP_SLOW = 1, VP_SLOW_AT = 0.3, VP_FIXED = true, VP_CARD = true;   /* Nov 29 (alt): slow motion off (VP_SLOW 1 = normal speed); VP_FIXED parks the hologram in the upper middle of the screen */   /* Nov 29: tap window 0.24 s of game time (was 0.54), slow motion from 0.3 s before it closes in */   /* VP_SLOW: the gentle slow motion while an object comes up */
  const eo = t => 1 - Math.pow(1 - cl(t, 0, 1), 3), sq = t => s3(cl(t, 0, 1));
  function vpMainCtx(){ return ctx; }
  function vpTint(n, col){ const key = n + col; if (VP.tn[key]) return VP.tn[key]; const im = IM['xw_' + n]; if (!im || !im.naturalWidth) return null; const q = document.createElement('canvas'); q.width = im.naturalWidth; q.height = im.naturalHeight; const x = q.getContext('2d'); x.drawImage(im, 0, 0);
    if (col !== 'white') { x.globalCompositeOperation = 'source-in'; x.fillStyle = {mint: '#8ffad0', red: '#ff2440', green: '#46ff7e', amber: '#ffc233', orange: '#ff8a1c', ink: '#05101a'}[col]; x.fillRect(0, 0, q.width, q.height); } return (VP.tn[key] = q); }
  function vpFig(n, col, x, y, h, a, glow, sc, gb){ const ctx = VP.dc || vpMainCtx(); const q = vpTint(n, col); if (!q || a <= 0.01) return; const s = h/q.height*(sc || 1), w = q.width*s, hh = q.height*s; ctx.save(); ctx.globalAlpha = a; if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = gb || 14; }
    if (n === 'walk') ctx.drawImage(q, x - w/2, y - hh, w, hh); else ctx.drawImage(q, x - w/2, y - hh/2, w, hh); ctx.restore(); }
  function vpHolo(sx, y, topY, h, tc, pr, age, show, rt){ const ctx = VP.dc || vpMainCtx(); const k = h/86, good = !!pr && (pr.kind === 'clean' || pr.kind === 'nice'), fail = !!pr && !good, hot = !pr && tc <= WHI() && tc >= W_LO, fl = 0.9 + 0.1*Math.sin(rt*53);
    const a = VP.fix ? (pr ? 1 : (hot ? 1 : 0.88)) : good ? 1 - cl((age - 0.5)/0.35, 0, 1) : fail ? 1 - cl((age - 0.75)/0.35, 0, 1) : show*(hot ? 1 : 0.88); if (a <= 0.01) return;
    const gk = good ? 1 - cl((age - 0.2)/0.5, 0, 1) : 0, tone = good ? [70, 255, 125] : fail ? [255, 36, 64] : hot ? [127, 248, 200] : [170, 235, 255], rg = al => `rgba(${tone[0]},${tone[1]},${tone[2]},${al})`;
    ctx.save(); ctx.globalAlpha = a;
    if (!VP.fix) { const col = ctx.createLinearGradient(0, topY, 0, y); col.addColorStop(0, rg(0.28 + 0.45*gk)); col.addColorStop(1, rg(0.06 + 0.25*gk)); ctx.fillStyle = col; ctx.fillRect(sx - 3*k, y, 6*k, topY - y); ctx.fillStyle = rg(0.75); ctx.beginPath(); ctx.ellipse(sx, topY - 1, 8*k, 2*k, 0, 0, 7); ctx.fill(); }   /* a thin beam from the prop's top */
    const cone = ctx.createLinearGradient(0, y, 0, y - h - 18*k); cone.addColorStop(0, rg(0.3 + 0.45*gk + (fail ? 0.08 : 0))); cone.addColorStop(1, rg(0)); ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(sx - 12*k, y); ctx.lineTo(sx + 12*k, y); ctx.lineTo(sx + 46*k, y - h - 18*k); ctx.lineTo(sx - 46*k, y - h - 18*k); ctx.fill();
    ctx.shadowColor = rg(1); ctx.shadowBlur = 8 + 24*gk + (fail ? 12 : 0); ctx.strokeStyle = rg(0.9); ctx.lineWidth = (1.4 + 1.2*gk)*k; ctx.beginPath(); ctx.ellipse(sx, y, 28*k, 5*k, 0, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
    if (good) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*(0.08 + 0.22*gk); ctx.fillStyle = 'rgb(70,255,125)'; for (let yy = y - h - 4*k; yy < y; yy += 4*k) ctx.fillRect(sx - 48*k, yy, 96*k, 1.1*k); for (let xx = sx - 48*k; xx <= sx + 48*k + 0.1; xx += 16*k) ctx.fillRect(xx, y - h - 4*k, k, h + 4*k);
      ctx.globalAlpha = a*0.5*gk; ctx.strokeStyle = 'rgb(110,255,150)'; ctx.shadowColor = 'rgb(60,255,120)'; ctx.shadowBlur = 18; ctx.lineWidth = 1.2*k; ctx.strokeRect(sx - 48*k, y - h - 4*k, 96*k, h + 4*k); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
    const L = h*0.72, ly = y - h*0.55;
    if (good) { vpFig('leap', 'green', sx, ly, L, a, 'rgba(60,255,120,1)', 1 + 0.08*eo(age/0.3), 16 + 26*gk); ctx.save(); ctx.globalCompositeOperation = 'lighter'; vpFig('leap', 'green', sx, ly, L, a*0.6*gk, 'rgba(60,255,120,1)', 1 + 0.08*eo(age/0.3), 34); ctx.restore(); }
    else if (fail && pr.kind === 'miss') { vpFig('leap', 'red', sx, ly, L, a*0.95, 'rgba(255,20,50,1)', 1, 22); ctx.save(); ctx.globalCompositeOperation = 'lighter'; vpFig('leap', 'red', sx, ly, L, a*0.55, 'rgba(255,20,50,1)', 1, 34); ctx.restore(); }   /* too late: still leaping, red */
    else if (fail) { const dx = 7*k*Math.sin(age*42)*(1 - cl(age/0.5, 0, 1)); vpFig('walk', 'red', sx + dx, y - 2*k, h, a*0.95, 'rgba(255,20,50,1)', 1, 22); ctx.save(); ctx.globalCompositeOperation = 'lighter'; vpFig('walk', 'red', sx + dx, y - 2*k, h, a*0.55, 'rgba(255,20,50,1)', 1, 34); ctx.restore(); }   /* too early: walking, shaking its head no, red */
    else { const m = sq((WHI() - tc)/0.07), ck = hot ? 'mint' : 'white', glow = hot ? 'rgba(111,245,192,.95)' : 'rgba(200,240,255,.6)', sc = 1 + (hot ? 0.04*(0.5 + 0.5*Math.sin(rt*22)) : 0);
      if (m < 0.5) vpFig('walk', ck, sx, y - 2*k - 1.4*k*Math.abs(Math.sin(rt*7.5)), h, a*0.85*fl, glow, sc); else vpFig('leap', ck, sx, ly, L, a*0.85*fl, glow, sc); }
    if (!good) { ctx.save(); ctx.globalAlpha = 0.22*a; ctx.fillStyle = '#061018'; for (let yy = y - h - 4*k; yy < y; yy += 4*k) ctx.fillRect(sx - 48*k, yy, 96*k, 1.3*k); ctx.restore(); } }
  function vpDrawOld(o, cam){ const Pn = o.Pn, F = 1.64, g = GROUND_Y + 2, cx = o.cx - cam, x0 = cx - o.Wpx/2, x1 = cx + o.Wpx/2, y0 = g - o.Hpx, pr = o.pr, age = pr ? S.t - pr.t0 : 0, tc = o.ptc, rt = S.t, hx = cx + Pn.xP*CHAR_SCALE;
    const good = !!pr && (pr.kind === 'clean' || pr.kind === 'nice'), hot = !pr && tc <= WHI() && tc >= W_LO, show = sq((SHOWP - tc)/0.18), pg = cl(1 - tc/SHOWP, 0, 1), pulse = 0.5 + 0.5*Math.sin(rt*22);
    if (!pr && show <= 0) return;
    { const m0 = lerp(64, 9, eo(pg/0.86))*F, lk = good ? eo(age/0.16) : 0, m = pr ? (lk ? lerp(4*F, -Math.min(x1 - x0, g - y0)/2, eo((age - 0.12)/0.22)) : m0 + 26*F*eo(age/0.4)) : m0 - (hot ? 3*F*pulse : 0);
      const a = pr ? (good ? 1 - cl((age - 0.3)/0.2, 0, 1) : 1 - cl(age/0.45, 0, 1)) : show, col = pr ? (lk ? '#6ff5c0' : pr.kind === 'early' ? '#ff9d7a' : '#aab9c8') : hot ? '#6ff5c0' : '#f0faff', L = 14*F;
      if (a > 0.01) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = (hot ? 2.6 : 1.8)*F; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = hot || lk ? '#6ff5c0' : 'rgba(200,240,255,.8)'; ctx.shadowBlur = hot ? 14 : 6;
        const bx0 = x0 - m, bx1 = x1 + m, by0 = y0 - m, by1 = g + Math.min(m, 6*F), rot = pr && pr.kind === 'early' ? 0.25*eo(age/0.4) : 0, drop = pr && pr.kind === 'early' ? 40*F*age*age : 0;
        for (const [qx, qy, sx, sy] of [[bx0, by0, 1, 1], [bx1, by0, -1, 1], [bx0, by1, 1, -1], [bx1, by1, -1, -1]]) { ctx.save(); ctx.translate(qx, qy + drop); ctx.rotate(rot*sx); ctx.beginPath(); ctx.moveTo(0, sy*L); ctx.lineTo(0, 0); ctx.lineTo(sx*L, 0); ctx.stroke(); ctx.restore(); }
        if (!pr) { ctx.shadowBlur = 0; const yy = y0 - 14*F - 4*F*Math.sin(rt*6); ctx.beginPath(); ctx.moveTo(hx - 5*F, yy - 6*F); ctx.lineTo(hx + 5*F, yy - 6*F); ctx.lineTo(hx, yy); ctx.fill();
          if (hot) { const sw = (rt*1.6) % 1; ctx.globalAlpha = a*(1 - sw); ctx.lineWidth = 1.2*F; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, sw) - 18*F, y0 + 1); ctx.lineTo(lerp(x0, x1, sw) + 18*F, y0 + 1); ctx.stroke(); } }
        ctx.restore(); }
      if (lk && age > 0.2 && age < 0.6) { const q = (age - 0.2)/0.4, r = 30*F*eo(q); ctx.save(); ctx.globalAlpha = 1 - q; ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#6ff5c0'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.moveTo(hx - r*1.8, y0); ctx.lineTo(hx, y0 - 2.2*F); ctx.lineTo(hx + r*1.8, y0); ctx.lineTo(hx, y0 + 2.2*F); ctx.fill();
        ctx.beginPath(); ctx.moveTo(hx, y0 - r); ctx.lineTo(hx + 1.6*F, y0); ctx.lineTo(hx, y0 + r); ctx.lineTo(hx - 1.6*F, y0); ctx.fill(); ctx.restore(); } }
    /* the hologram: 40% down the screen (about where the building tops are), raised for tall props so it never overlaps them */
    { const sc = VIEW.scale || 1, Hs = cv.height/sc, h = 0.143*Hs, y = Math.min(0.40*Hs - (VIEW.top || 0), y0 - 0.05*Hs); if (!VP_FIXED) vpHolo(cx, y, y0, h, tc, pr, age, show, rt); } }
  /* Nov 30 (editor version, window.__NEW only), second pass: the vault prompt as part of the street.
     ROAD: the timing is road paint, on the asphalt below the curb, slanted at the same angle as the sidewalk joints and worn like real thermoplastic.
     A painted run-up lane with three cross bars (he reaches them 1.00 s, 0.66 s and 0.44 s before take-off, so the beat speeds up) and a green box
     that is exactly the tap window; the solid white block inside it is the "clean" spot. In-road studs along the curb side switch on as his lead foot
     passes each bar (white, warm, amber), and the box lights green on GO. Everything lines up along the lane's TOP edge (the curb side), under his feet.
     FRAME: slim neon corners around the object (bright core, soft colour glow, no black outline). They step in one notch per bar and close flush in green on GO.
     BUTTON: nothing on the Jump button until GO, then one wide flash. The crosswalk-man card stays for the first 3 good vaults in a row (VP.st), then steps aside;
     a miss or an early tap brings it back.
     VB_NUDGE slides the whole lane left/right (world px) if his lead foot doesn't meet the bars on the phone. */
  const VF = 1.64, VB_NUDGE = 0, VB_T = [1.0, 0.66, 0.44], VB_M = [58, 40, 26, 15, 6], VB_C = ['#eef7ff', '#eef7ff', '#ffe9a8', '#ffb545', '#4dff8f'], VB_BAD = '#ff4d5e',
    VR_SL = -1.5, VR_H = 46, VR_FOOT = -84, VR_BW = [20, 24, 28], VR = {pat: {}};   /* VR_SL: the sidewalk joints' slant; VR_FOOT: from the tap reader's target (102 px ahead of him) back to his lead foot */
  const eb = t => { t = cl(t, 0, 1); const u = t - 1; return 1 + 2.3*u*u*u + 1.3*u*u; };   /* ease out with a small overshoot: the clack */
  function vpStage(tc){ const ST = [SHOWP, VB_T[0], VB_T[1], VB_T[2], WHI()]; let s = 0; for (let i = 1; i < 5; i++) if (tc <= ST[i]) s = i; return {s, since: ST[s] - tc}; }
  /* worn road paint: a tile of solid colour with chips, pits and drag marks knocked out of it, pinned to the road so the wear never swims */
  function vrPat(c, col, cam, yT){ let P = VR.pat[col]; if (!P) { const q = document.createElement('canvas'); q.width = q.height = 192; const x = q.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 192, 192);
      let sd = 7; const rn = () => { sd = (sd*16807) % 2147483647; return sd/2147483647; }; x.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 420; i++) { x.globalAlpha = 0.25 + 0.75*rn(); x.beginPath(); x.arc(rn()*192, rn()*192, 0.5 + 1.5*rn()*rn(), 0, 7); x.fill(); }
      for (let i = 0; i < 16; i++) { x.globalAlpha = 0.12 + 0.2*rn(); x.beginPath(); x.ellipse(rn()*192, rn()*192, 5 + 9*rn(), 2 + 3*rn(), rn()*3, 0, 7); x.fill(); }
      x.lineCap = 'round'; for (let i = 0; i < 22; i++) { const px = rn()*192, py = rn()*192, ln = 10 + 34*rn(); x.globalAlpha = 0.2 + 0.35*rn(); x.lineWidth = 0.6 + 1.1*rn(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + ln, py + (rn() - 0.5)*3); x.stroke(); }
      P = VR.pat[col] = {q, p: null, c: null}; }
    if (P.c !== c) { P.p = c.createPattern(P.q, 'repeat'); P.c = c; }
    try { P.p.setTransform(new DOMMatrix([1, 0, VR_SL, 1, -cam, yT])); } catch (_) {} return P.p; }
  /* Nov 30 (later): the road cues are now painted crosswalk men instead of bars, with no lane lines or box. Three walking men (he reaches them
     1.00 s, 0.66 s and 0.44 s before take-off) and a vaulting man centred on the clean spot of the tap window, which turns green while the window is open.
     Each man has a road stud on the curb side, right above him. The men use the user's own two crosswalk figure pictures (xw_walk, xw_leap), laid flat on the road. */
  const VR_FIG = {}, VR_FS = 0.62;   /* VR_FS: how much the men lean back with the road (the bars used the full sidewalk slant, 1.5) */
  function vrFig(n, col){ const key = n + col; if (VR_FIG[key]) return VR_FIG[key]; const im = IM['xw_' + n]; if (!im || !im.naturalWidth) return null;
    const q = document.createElement('canvas'); q.width = im.naturalWidth; q.height = im.naturalHeight; const x = q.getContext('2d'); x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, q.width, q.height);
    /* Nov 30 (later): clean, crisp figures (no worn-paint texture) */
    return (VR_FIG[key] = q); }
  /* each street's sidewalk top surface, measured from its art: [back edge y, curb crack y, joint slant (x per y)]. Floors with no sidewalk use the St Pete band */
  const VS_WALK = {b_road: [364, 412, -1.4], road: [371, 406, -1.8], l2_brick: [362, 413, -1.0], bu_base: [355, 425, -1.03], _: [364, 412, -1.4]};
  const VR_MH = 96, VR_PSP = 0.55;   /* VR_MH: the men's height on the road (px); VR_PSP: how much wider their feet end is than their head end */
  function vrWarp(n, col){ const key = 'w' + n + col; if (VR_FIG[key]) return VR_FIG[key]; const src = vrFig(n, col); if (!src) return null;
    const hh = VR_MH, w0 = src.width*hh/src.height, pad = 4, N = 48, top = 1, bot = 1 + VR_PSP, shear = VR_FS*hh, W = Math.ceil(w0*bot + shear + pad*2), q = document.createElement('canvas');
    q.width = W; q.height = Math.ceil(hh + pad*2); const x = q.getContext('2d'), ax = pad + shear + w0*bot/2;   /* ax: where his head's centre line sits in the picture */
    for (let i = 0; i < N; i++) { const v0 = i/N, vm = (i + 0.5)/N, sc = top + (bot - top)*vm, ww = w0*sc, cx = ax - VR_FS*hh*vm;
      x.drawImage(src, 0, src.height*v0, src.width, src.height/N, cx - ww/2, pad + hh*v0, ww, hh/N + 0.6); }
    q.ax = ax; q.pad = pad; return (VR_FIG[key] = q); }
  function vpRoad(c, o, cam, a, tc, pr, age, good, rt){
    const f = o.fb; if (!f || !(f.x < 1e8)) return; if (o.sx === undefined) o.sx = f.x; else if (!pr) o.sx += (f.x - o.sx)*0.35;
    const spd = window.__CF && window.__CF.spdNow ? Math.max(200, window.__CF.spdNow()) : Math.max(300, Math.abs(S.vx || 0));
    let ry = 0, tod = 'A'; try { ry = THEME.roadY; } catch (_) {} try { tod = TOD_NOW || 'A'; } catch (_) {}
    let rd = ''; try { rd = THEME.road; } catch (_) {} const SW = VS_WALK[rd] || VS_WALK._, yT = SW[0], yB = SW[1], SLW = SW[2], H = VR_H, dim = tod === 'N' ? 0.5 : tod === 'S' ? 0.66 : 0.8;   /* Nov 30: the bars are painted on the sidewalk's top surface, back edge to the curb crack */
    const X = t => o.sx + VR_FOOT + VB_NUDGE - t*spd - cam + SLW*(yT - (GROUND_Y + 2));   /* the bar's back-edge x, placed so the bar crosses his feet line exactly at his lead foot */
    const hot = !pr && tc <= WHI() && tc >= W_LO, pul = 0.5 + 0.5*Math.sin(rt*18), bad = !!pr && !good, res = pr ? 1 - cl(age/0.5, 0, 1) : 0;
    /* one painted man: top-centre pinned at (x, yT + 3), leaning back with the road, with an optional coloured glow traced from his own shape */
    /* one painted man, laid on the road: much bigger, slanted back with the road and widening toward the bottom (nearer the camera), like real road
       markings in perspective. The warped figure is built once per pose and colour, then drawn with his head pinned under his stud. */
    /* one crosswalk bar, laid on the road: the same size as the men were (96 px), slanted back with the road and wider toward the bottom (nearer the camera).
       Clean solid paint; its top edge is centred right under its stud. (The man picture is ignored now; n is kept so the calls stay the same.) */
    const man = (n, x, fill, al, glowCol, gA, gB) => { const hh = yB - yT, wT = 40, wB = wT, y0 = yT, dx = SLW*hh;   /* back edge to the curb crack, at that sidewalk's own joint slant */   /* Nov 30: true parallelograms at the exact slant of the sidewalk joints, so every bar runs parallel to them and to each other */
      const p = () => { c.beginPath(); c.moveTo(x - wT/2, y0); c.lineTo(x + wT/2, y0); c.lineTo(x + dx + wB/2, y0 + hh); c.lineTo(x + dx - wB/2, y0 + hh); c.closePath(); };
      c.save(); c.globalAlpha = a*al; c.fillStyle = fill; p(); c.fill();
      if (glowCol && gA > 0.01) { c.globalCompositeOperation = 'lighter'; c.shadowColor = glowCol; c.shadowBlur = gB; c.globalAlpha = a*gA; c.fillStyle = glowCol; p(); c.fill(); }
      c.restore(); };
    const stud = (x, col, on) => { const y = yT + 1; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(12,12,14,.55)'; c.beginPath(); c.ellipse(x, y + 1.4, 7, 3.9, 0, 0, 7); c.fill();
      if (on > 0.02) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 1, x, y, 26); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a*0.7*on; c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52); c.restore();
        c.shadowColor = col; c.shadowBlur = 10; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 5.8, 3.2, 0, 0, 7); c.fill(); c.shadowBlur = 0; c.globalAlpha = a*on; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y - 0.3, 3.3, 1.7, 0, 0, 7); c.fill(); }
      else { c.fillStyle = '#4a4f57'; c.beginPath(); c.ellipse(x, y, 5.8, 3.2, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x - 0.8, y - 0.9, 2.2, 0.9, 0, 0, 7); c.fill(); } c.restore(); };
    c.save();
    /* the three walking men: each brightens with a warm glow as his foot reaches it, and stays lit */
    for (let j = 0; j < 3; j++) { const t = VB_T[j], xc = X(t), lit = !!pr || tc <= t, since = pr ? 9 : t - tc, pop = lit && !pr ? 1 - cl(since/0.16, 0, 1) : 0, col = bad ? VB_BAD : good ? VB_C[4] : VB_C[j + 1];
      man('walk', xc, '#f3efe6', 1, col, lit ? 0.18 + 0.5*pop + 0.3*res : 0, 14); if (pop > 0.02) man('walk', xc, '#ffffff', pop*0.5);
      stud(xc, col, lit ? (pr ? 0.4 + 0.6*res : 1) : 0); }
    /* the vaulting man: white paint until the window opens, then green paint with a pulse; green or red on the result */
    { const xc = X(0), fill = pr ? (bad ? '#e0424f' : '#2fd46e') : hot ? '#3be07a' : '#f3efe6', gc = bad ? VB_BAD : '#3dff7a';
      man('leap', xc, fill, 1, gc, hot ? 0.35 + 0.3*pul : pr ? 0.75*res : 0, 18);
      stud(xc, gc, hot ? 0.75 + 0.25*pul : pr ? res : 0); }
    c.restore(); }
  /* neon corners: a soft dark halo so they hold on bright walls, the colour tube with its glow, then a white-hot core */
  function vpCorners(c, x0, y0, x1, y1, m, L, w, col, glow, flash, rot, drop){
    const bx0 = x0 - m, bx1 = x1 + m, by0 = y0 - m, by1 = y1 + Math.min(m, 3*VF), r = Math.min(7*VF, L*0.45);
    for (const [qx, qy, sx, sy] of [[bx0, by0, 1, 1], [bx1, by0, -1, 1], [bx0, by1, 1, -1], [bx1, by1, -1, -1]]) {
      c.save(); c.translate(qx, qy + drop); c.rotate(rot*sx); const p = () => { c.beginPath(); c.moveTo(0, sy*L); c.arcTo(0, 0, sx*L, 0, r); c.lineTo(sx*L, 0); }; c.lineJoin = 'round'; c.lineCap = 'round';
      c.shadowColor = 'rgba(4,10,20,.6)'; c.shadowBlur = 7; c.strokeStyle = 'rgba(4,10,20,.42)'; c.lineWidth = w + 3.5*VF; p(); c.stroke();
      c.shadowColor = col; c.shadowBlur = glow; c.strokeStyle = col; c.lineWidth = w; p(); c.stroke(); c.shadowBlur = glow*0.5; p(); c.stroke();
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,' + (0.72 + 0.28*flash).toFixed(3) + ')'; c.lineWidth = w*(0.36 + 0.3*flash); p(); c.stroke();
      c.restore(); } }
  /* Nov 30 (latest, editor version): the vault cue is one arrow hovering over Naje's head. White, pointing right while an object comes up;
     it swings up and turns green when it's time to tap. Too early = red and still pointing right (with a little shake). Too late = red, pointing up.
     The road bars, studs and neon brackets are off for now (their code is kept). */
  const VA = {white: '#f4fbff', green: '#3dff7a', red: '#ff3b4f', dg: '#14b545', dr: '#d3132b'};   /* dg/dr: the darker solid green and red (test version) */
  /* a minimal turn-signal arrow: one rounded stroke for the shaft and a chevron head, glowing like a traffic light's LED arrow. A faint dark shadow keeps it readable on bright skies */
  function vpArrow(c, x, y, ang, col, sc, al, glow){ if (al <= 0.01) return; c.save(); c.translate(x, y); c.rotate(ang); c.scale(sc, sc); c.globalAlpha = al;
    const p = () => { c.beginPath(); c.moveTo(-13, 0); c.lineTo(12, 0); c.moveTo(3, -9); c.lineTo(12.5, 0); c.lineTo(3, 9); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (window.__NEW) {   /* Dec 1 (late, test version): no outline. Green and red are one solid, darker colour (no lighter core); the glow is the same colour */
      if (col === VA.green) {   /* Dec 1 (night, test version): bright green again, with a thin white glowing outline */
        c.shadowColor = '#ffffff'; c.shadowBlur = glow*0.7; c.strokeStyle = '#ffffff'; c.lineWidth = 6.0; p(); c.stroke(); c.shadowBlur = 0; p(); c.stroke();
        c.strokeStyle = VA.green; c.lineWidth = 4.2; p(); c.stroke(); c.restore(); return; }
      const cc = col === VA.red ? VA.dr : col; c.shadowColor = cc; c.shadowBlur = glow; c.strokeStyle = cc; c.lineWidth = 4.2; p(); c.stroke(); c.shadowBlur = glow*0.5; p(); c.stroke(); c.restore(); return; }
    c.shadowColor = 'rgba(4,10,20,.5)'; c.shadowBlur = 5; c.strokeStyle = 'rgba(4,10,20,.32)'; c.lineWidth = 6.4; p(); c.stroke(); if (window.__NEW) { c.shadowBlur = 0; c.strokeStyle = '#000'; c.lineWidth = 8.3; p(); c.stroke(); }   /* Dec 1 (test version): black outline */
    c.shadowColor = col; c.shadowBlur = glow; c.strokeStyle = col; c.lineWidth = 4.2; p(); c.stroke(); c.shadowBlur = glow*0.5; p(); c.stroke();
    c.shadowBlur = 0; c.globalAlpha = al*0.55; c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; p(); c.stroke();   /* a hot core, like a lit LED */
    c.restore(); }
  /* ===== Dec 1 (night, test version): the arrow's INTRO, approved from the sample page (claude.ai/artifact/WBo4L2dgKWXeMeBPEbLzoV).
     A firefly of light gathers, pops into an orb, beats once, shoots forward like a comet leaving a brush-stroke line, the head opens like wings,
     embers lift off; then while it waits it stays alive (a slow shimmer now and then, a tiny ember once in a while). ===== */
  const VAI = (() => { const BS = 1;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a)*t;
const eo = t => 1 - Math.pow(1 - cl(t), 3), eio = t => { t = cl(t); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; };
const eback = t => { t = cl(t); const c1 = 1.7, c3 = c1 + 1; return 1 + c3*Math.pow(t - 1, 3) + c1*Math.pow(t - 1, 2); };
const eb = t => { t = cl(t); const c = 1.5; return 1 + (c + 1)*Math.pow(t - 1, 3) + c*Math.pow(t - 1, 2); };
const INTRO = 1.0;
const hash = n => { const s = Math.sin(n*127.1 + 311.7)*43758.5453; return s - Math.floor(s); };
const noise = x => { const i = Math.floor(x), f = x - i, u = f*f*(3 - 2*f); return lerp(hash(i), hash(i + 1), u)*2 - 1; };
const OX = -5;   /* where the light gathers (a little behind the middle, so the comet has room to run) */
const CY = [150, 205, 255], LV = [186, 152, 255];   /* the halo's cool edge: cyan into lavender */
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const SPECKS = Array.from({length: 6}, (_, i) => ({a: i/6*Math.PI*2 + hash(i)*0.8, R: 30 + hash(i + 9)*16, t0: hash(i + 3)*0.08, sw: 1.3 + hash(i + 5)*0.9, r: 0.7 + hash(i + 7)*0.5}));
const SPARKS = Array.from({length: 9}, (_, i) => ({x: OX + 1.5 + i*2.0, vy: (i % 2 ? 1 : -1)*(7 + hash(i + 21)*9), vx: -3 - hash(i + 23)*5, life: 0.28 + hash(i + 25)*0.18}));
const EMBERS = Array.from({length: 8}, (_, i) => ({x: -12 + i*3.3 + hash(i + 41)*1.5, y: -2 - hash(i + 43)*5, t0: 0.76 + hash(i + 45)*0.24, vy: -(9 + hash(i + 47)*9), wob: 1.5 + hash(i + 49)*2, life: 0.55 + hash(i + 51)*0.35, r: 0.55 + hash(i + 53)*0.45}));
function softDot(c, x, y, r, a, col = [255, 255, 255]){ if (a <= 0.005 || r <= 0.01) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a*0.45)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
/* the head's wings at opening amount k (0 = folded back along the shaft, 1 = open; >1 overshoots) */
const wingPts = k => { const a = lerp(0.12, Math.atan2(9, 9.5), k), L = lerp(5, Math.hypot(9, 9.5), cl(k*1.25)); return [[12.5 - Math.cos(a)*L, -Math.sin(a)*L], [12.5 - Math.cos(a)*L, Math.sin(a)*L]]; };

function orbIntro(c, x, y, sc, t, rt, done){   /* done(): call when the brush has handed over to the real arrow */
  c.save(); c.translate(x, y); c.scale(sc, sc); c.lineCap = 'round'; c.lineJoin = 'round';
  const L = c;   /* light layers use 'lighter' so they add up like real light */
  /* ---- 1. gathering ---- */
  L.globalCompositeOperation = 'lighter';
  for (const p of SPECKS) { const u = (t - p.t0)/0.24; if (u <= 0 || u >= 1.05) continue;
    const pos = q => { const e = eio(cl(q)), r = p.R*(1 - e), an = p.a + p.sw*(1 - e)*2.2; return [OX + Math.cos(an)*r, Math.sin(an)*r*0.75]; };
    const [px, py] = pos(u), [qx, qy] = pos(u - 0.1), a = cl(u*3)*(0.35 + 0.65*u)*(u > 1 ? 1 - (u - 1)/0.05 : 1);
    const g = L.createLinearGradient(qx, qy, px, py); g.addColorStop(0, 'rgba(200,230,255,0)'); g.addColorStop(1, `rgba(235,246,255,${0.7*a})`);
    L.strokeStyle = g; L.lineWidth = p.r*0.9; L.beginPath(); L.moveTo(qx, qy); L.lineTo(px, py); L.stroke(); softDot(L, px, py, p.r*3.2, a, [240, 250, 255]); }
  /* the air ripples where they meet: two thin wobbling rings closing in */
  { const u = cl((t - 0.04)/0.24); if (u > 0 && u < 1) for (let k = 0; k < 2; k++) { const R = lerp(20 - k*5, 5, eio(u)), a = 0.055*Math.sin(Math.PI*u);
    L.strokeStyle = rgba(k ? LV : CY, a); L.lineWidth = 1.1; L.shadowColor = rgba(CY, 0.5); L.shadowBlur = 4.7; L.beginPath(); for (let i = 0; i <= 40; i++) { const an = i/40*Math.PI*2, rr = R*(1 + 0.06*noise(an*1.6 + rt*4 + k*9)); const px = OX + Math.cos(an)*rr, py = Math.sin(an)*rr*0.8; i ? L.lineTo(px, py) : L.moveTo(px, py); } L.closePath(); L.stroke(); L.shadowBlur = 0; } }
  /* ---- orb position / size through spark, heartbeat and stroke ---- */
  const born = cl((t - 0.22)/0.1), beat = cl((t - 0.35)/0.11), strokeU = eio((t - 0.45)/0.25);
  const hx = lerp(OX, 12.5, strokeU), tx = lerp(OX, -13, eio((t - 0.45)/0.14));
  const pulse = 1 + 0.2*Math.sin(Math.PI*2*beat)*(1 - beat)*(beat > 0 ? 1 : 0), orbFade = 1 - eio((t - 0.62)/0.2);
  const oR = 4.3*eback((t - 0.22)/0.13)*pulse*lerp(1, 0.6, strokeU);
  if (born > 0 && orbFade > 0) {
    /* flash at the moment it's born */
    { const u = cl((t - 0.22)/0.16); if (u < 1) softDot(L, OX, 0, 6 + 20*eo(u), 0.55*(1 - u)); }
    /* halo: cool cyan-lavender edge */
    { const R = 17*pulse*lerp(1, 0.7, strokeU), a = born*orbFade, g = L.createRadialGradient(hx, 0, 0, hx, 0, R);
      g.addColorStop(0, `rgba(255,255,255,${0.5*a})`); g.addColorStop(0.3, rgba(CY, 0.26*a)); g.addColorStop(0.65, rgba(LV, 0.1*a)); g.addColorStop(1, rgba(LV, 0)); L.fillStyle = g; L.beginPath(); L.arc(hx, 0, R, 0, 7); L.fill(); }
    /* the hot core */
    softDot(L, hx, 0, Math.max(0.1, oR*2.1), 0.9*born*orbFade, [255, 255, 255]); softDot(L, hx, 0, Math.max(0.1, oR*0.9), 0.8*born*orbFade);
    /* two threads of light circling inside it */
    { const a = cl((t - 0.28)/0.08)*(1 - cl((t - 0.55)/0.1))*0.8; if (a > 0) { L.lineWidth = 0.45; for (let k = 0; k < 2; k++) { L.save(); L.translate(hx, 0); L.rotate((k ? -1 : 1)*rt*8 + k*1.3); L.scale(1, 0.42); L.strokeStyle = rgba(k ? LV : CY, a); L.beginPath(); L.arc(0, 0, oR*1.5, 0.3, 2.6); L.stroke(); L.restore(); } } }
    /* 4-point star glint, turning slowly */
    { const a = cl((t - 0.24)/0.05)*(1 - cl((t - 0.3)/0.42))*0.9; if (a > 0) { L.save(); L.translate(hx, 0); L.rotate(0.35 + t*1.1); for (let k = 0; k < 4; k++) { const len = (k % 2 ? 11 : 17)*(0.7 + 0.3*pulse);
      const g = L.createLinearGradient(0, 0, len, 0); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(220,240,255,0)'); L.fillStyle = g; L.beginPath(); L.moveTo(0, -0.7); L.lineTo(len, 0); L.lineTo(0, 0.7); L.fill(); L.rotate(Math.PI/2); } L.restore(); } } }
  /* ring of light rippling out from the birth */
  { const u = cl((t - 0.24)/0.4); if (u > 0 && u < 1) { L.strokeStyle = rgba(CY, 0.32*(1 - u)); L.lineWidth = 0.4*(1 - u) + 0.15; L.beginPath(); L.ellipse(OX, 0, 5 + 22*eo(u), (5 + 22*eo(u))*0.85, 0, 0, 7); L.stroke(); } }
  /* ---- 4. the brush stroke (the shaft) ---- */
  const settle = eio((t - 0.66)/0.24), hand = cl((t - 0.86)/0.1);   /* hand: brush -> the real arrow */
  if (t > 0.45 && hand < 1) { const a = 1 - hand, wT = lerp(1.6, 4.2, settle), wH = lerp(6.4, 4.2, settle), gl = (7 + 18*(1 - settle))*BS;
    /* the ribbon: a wisp lagging behind the head, swinging outside the line, settling onto it */
    L.globalCompositeOperation = 'lighter'; const rA = (1 - eio((t - 0.62)/0.26))*0.8; if (rA > 0) for (let k = 0; k < 2; k++) { L.strokeStyle = rgba(k ? LV : [225, 242, 255], rA*(k ? 0.7 : 1)); L.lineWidth = k ? 0.5 : 0.8; L.shadowColor = rgba(CY, 0.8); L.shadowBlur = 2.3; L.beginPath();
      for (let i = 0; i <= 36; i++) { const f = i/36, xx = lerp(tx, hx, f), lag = Math.sin(Math.PI*Math.min(1, (1 - f)*1.15)), amp = (5.2 + 1.6*k)*lag*(1 - settle)*Math.min(1, (hx - tx)/12);
        const yy = (k ? -1 : 1)*amp*Math.sin(xx*0.2 - t*13 + k*1.7) + amp*0.3*noise(xx*0.18 + t*6 + k*5); i ? L.lineTo(xx, yy) : L.moveTo(xx, yy); } L.stroke(); } L.shadowBlur = 0;
    /* the stroke: thick and soft near the orb, fine at the tail; one tapered shape, one glow */
    const r0 = wT/2, r1 = wH/2, d = Math.max(0.01, hx - tx), sa = Math.asin(cl((r1 - r0)/d, -1, 1));
    const shape = () => { c.beginPath(); c.arc(tx, 0, r0, Math.PI/2 + sa, Math.PI*1.5 - sa); c.arc(hx, 0, r1, -Math.PI/2 - sa, Math.PI/2 + sa); c.closePath(); };
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = a*eio((hx - tx)/9); c.fillStyle = VA.white; c.shadowColor = '#e3f2ff'; c.shadowBlur = gl; shape(); c.fill(); c.shadowBlur = gl*0.45; shape(); c.fill(); c.shadowBlur = 0; c.globalAlpha = 1; }
  /* sparks flick off as the head passes */
  L.globalCompositeOperation = 'lighter';
  for (const s of SPARKS) { const tp = 0.45 + 0.25*(s.x - OX)/(12.5 - OX), u = (t - tp)/s.life; if (u <= 0 || u >= 1) continue; const tt = u*s.life,
    px = s.x + s.vx*tt, py = s.vy*tt - 6*tt*tt*Math.sign(s.vy)*-1, a = (1 - u)*0.9, dx = s.vx*0.03, dy = s.vy*0.03;
    L.strokeStyle = `rgba(240,250,255,${a})`; L.lineWidth = 0.55; L.beginPath(); L.moveTo(px - dx, py - dy); L.lineTo(px, py); L.stroke(); softDot(L, px, py, 1.6, a*0.7); }
  /* ---- 5. the head unfurls (painted smear while it moves, no ghost copies) ---- */
  { const k = eb((t - 0.64)/0.22); if (t > 0.64 && hand < 1) { const a = 1 - hand, [w1, w2] = wingPts(k), [p1, p2] = wingPts(Math.max(0, k - 0.3));
      const sm = cl(1 - (t - 0.64)/0.24)*0.4; if (sm > 0.01) for (const [w, p] of [[w1, p1], [w2, p2]]) { const g = L.createLinearGradient(p[0], p[1], w[0], w[1]); g.addColorStop(0, 'rgba(220,240,255,0)'); g.addColorStop(1, `rgba(235,246,255,${sm*a})`);
        L.fillStyle = g; L.beginPath(); L.moveTo(12.5, 0); L.lineTo(p[0], p[1]); L.lineTo(w[0], w[1]); L.closePath(); L.fill(); }
      c.globalCompositeOperation = 'source-over'; const lw = lerp(3.2, 4.2, settle), gl = (7 + 18*(1 - settle))*BS; c.globalAlpha = a; c.strokeStyle = VA.white; c.lineWidth = lw; c.shadowColor = '#e3f2ff';
      const wp = () => { c.beginPath(); c.moveTo(w1[0], w1[1]); c.lineTo(12.5, 0); c.lineTo(w2[0], w2[1]); }; c.shadowBlur = gl; wp(); c.stroke(); c.shadowBlur = gl*0.45; wp(); c.stroke(); c.shadowBlur = 0; c.globalAlpha = 1; } }
  c.restore();
  /* the real arrow takes over (same size and width), with the extra glow calming down */
  if (hand > 0) vpArrow(c, x, y, 0, VA.white, sc, hand, 7 + 16*(1 - eio((t - 0.85)/0.35)));
  /* ---- 6. exhale: embers lift off, one shine runs along it ---- */
  c.save(); c.translate(x, y); c.scale(sc, sc); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const e of EMBERS) { const u = (t - e.t0)/e.life; if (u <= 0 || u >= 1) continue; const tt = u*e.life, px = e.x + Math.sin(tt*e.wob*3 + e.x)*1.6*u, py = e.y + e.vy*tt*(1 - 0.35*u);
    softDot(c, px, py, e.r*3.4*(1 - 0.5*u), Math.sin(Math.PI*Math.min(1, u*1.4))*0.8*(1 - u), [235, 245, 255]); softDot(c, px, py, e.r*1.1, 0.9*cl(u*4)*(1 - u)); }
  { const u = (t - 0.84)/0.26; if (u > 0 && u < 1) { const sx = lerp(-22, 22, eio(u)), g = c.createLinearGradient(sx - 6, 0, sx + 6, 0), a = Math.sin(Math.PI*u)*0.9;
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = 4.4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-13, 0); c.lineTo(12, 0); c.moveTo(3, -9); c.lineTo(12.5, 0); c.lineTo(3, 9); c.stroke(); } }
  c.restore(); }

/* ===== while it waits: never frozen. A slow shimmer travels along it now and then; once in a while one tiny ember floats off. ===== */
function idleLife(c, x, y, sc, w){   /* w: seconds since the intro ended */
  c.save(); c.translate(x, y); c.scale(sc, sc); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
  { const P = 1.7, u = ((w + 1.3) % P)/0.6; if (u < 1) { const sx = lerp(-20, 20, eio(u)), a = Math.sin(Math.PI*u)*0.55, g = c.createLinearGradient(sx - 5, 0, sx + 5, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = 4.4;
    c.beginPath(); c.moveTo(-13, 0); c.lineTo(12, 0); c.moveTo(3, -9); c.lineTo(12.5, 0); c.lineTo(3, 9); c.stroke(); } }
  { const P = 1.1, n = Math.floor((w + 0.5)/P), u = ((w + 0.5) % P)/0.9; if (n > 0 && u < 1) { const ex = -11 + hash(n)*22, ey = (hash(n + 3) - 0.5)*2, px = ex + Math.sin(u*5 + n)*1.4, py = ey - 14*u;
    softDot(c, px, py, 2.4*(1 - 0.4*u), 0.6*Math.sin(Math.PI*u), [235, 245, 255]); softDot(c, px, py, 0.7, 0.8*(1 - u)); } }
  c.restore(); }

  return {D: INTRO, intro: orbIntro, idle: idleLife}; })();
  const eio2 = t => t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2;
  function vpDraw(o, cam){ if (!window.__NEW) return vpDrawOld(o, cam);
    const pr = o.pr, age = pr ? S.t - pr.t0 : 0, tc = o.ptc, rt = S.t, good = !!pr && (pr.kind === 'clean' || pr.kind === 'nice'), early = !!pr && pr.kind === 'early';
    /* the intro starts 1.85 s before take-off and must be done before the tap window opens (it plays faster if he gets there sooner) */
    if (!pr && o.inT === undefined && tc <= SHOWP + 0.65) { o.inT = S.t; o.inR = Math.max(1, VAI.D/Math.max(0.15, tc - WHI() - 0.1)); }
    const inA = o.inT === undefined ? -1 : (S.t - o.inT)*(o.inR || 1), intro = !pr && inA >= 0 && inA < VAI.D && tc > WHI(), show = o.inT !== undefined ? 1 : 0;
    if (!pr && show <= 0) return;
    const hot = !pr && tc <= WHI() && tc >= W_LO;
    if (!pr && tc <= WHI() && !o.upT) o.upT = S.t;   /* when it swung up */
    const a = pr ? (good ? 1 - cl((age - 0.3)/0.22, 0, 1) : 1 - cl((age - 0.45)/0.25, 0, 1)) : show; if (a <= 0.01) return;
    let ry = 0; try { ry = RISE_Y || 0; } catch (_) {}
    let hx = S.x - cam + 4; try { const H = window.__HEADP; if (H && !S.vault) { const q = ctx.getTransform().invertSelf().transformPoint(H); if (Math.abs(q.x - hx) < 120) hx = q.x; } } catch (_) {}   /* centred on his head as it was drawn last frame */
    VP.ax = VP.ax === undefined || Math.abs(VP.ax - hx) > 80 ? hx : VP.ax + (hx - VP.ax)*0.35; const x = VP.ax, feet = GROUND_Y + ry + Math.min(0, S.y || 0), y = feet - 235 + (pr ? 0 : 2.5*Math.sin(rt*6));
    const up = pr ? !early : tc <= WHI(), swing = up ? eb(o.upT ? (S.t - o.upT)/0.2 : 1) : 0, ang = -Math.PI/2*swing;   /* Dec 1 (night): a quick 0.2 s turn upward (was 0.1) */
    const gk = !pr && hot && o.upT ? eio2(cl((S.t - o.upT)/0.12, 0, 1)) : 1;   /* ...changing from white to green as it turns */
    const col = pr ? (good ? VA.green : VA.red) : hot ? VA.green : VA.white, pul = 0.5 + 0.5*Math.sin(rt*20);
    const sc = (window.__NEW ? 1.166 : 0.95)*(pr ? (good ? 1 + 0.22*eo(age/0.15)*(1 - cl((age - 0.15)/0.2, 0, 1)) : 1) : 0.7 + 0.3*show) * (hot ? 1 + 0.06*pul : 1);
    const sh = early ? 5*Math.sin(age*46)*(1 - cl(age/0.4, 0, 1)) : 0;
    try { const T = ctx.getTransform(), q = T.transformPoint(new DOMPoint(x + sh, y)); window.__VAP = {x: q.x, y: q.y, s: T.a*sc}; } catch (_) {}   /* where the arrow is on the game canvas, for the "Follow the arrow" freeze */
    if (!pr && show >= 1 && !intro && !o.vq) { o.vq = 1; window.__VFZREQ = performance.now(); }   /* the arrow has fully appeared: the page decides if this is the game's first, and freezes */
    if (window.__vfzHide) return;   /* during the freeze the page draws the arrows, sharp, above the glass */
    const c = ctx; c.save();
    if (intro) { try { VAI.intro(c, x, y, sc, inA, rt); } catch (_) {} c.restore(); return; }   /* orb -> arrow */
    if (inA >= VAI.D && inA < VAI.D + 0.8 && !pr && !hot && tc > WHI()) { try { VAI.intro(c, x, y, sc, inA, rt); } catch (_) {} }   /* its last embers drift off (it draws the arrow itself) */
    else if (!pr && hot && gk < 1) { vpArrow(c, x, y, ang, VA.white, sc, a*(1 - gk), 7 + 7*gk); vpArrow(c, x, y, ang, VA.green, sc, a*gk, 14 + 8*pul); }   /* white fades into green while it turns */
    else vpArrow(c, x + sh, y, ang, col, sc, a, hot ? 14 + 8*pul : pr ? 16 : 7);
    if (!pr && !hot && inA >= VAI.D) { try { VAI.idle(c, x, y, sc, inA - VAI.D); } catch (_) {} }   /* waiting: shimmer + the odd ember */
    c.restore(); }
  /* the Jump button (editor version): nothing until GO, then one wide flash + a soft glow while the window is open. A thumb covers the button, so it is only a "now!" nudge; the ding and the road carry the timing. */
  function vpAp(o){ if (!window.__NEW) return vpApOld(o);
    if (!o) return vpApOld(null); if (o.pr) return vpApOld(o);
    const hot = o.ptc <= WHI() && o.ptc >= W_LO; if (!hot) return vpApOld(null);
    vpApOld(null); const bj = document.getElementById('bj'); if (!bj || !bj.offsetWidth || !VP.oc) return;
    const c = VP.oc, dpr = Math.min(2, window.devicePixelRatio || 1), r = bj.getBoundingClientRect(); c.setTransform(dpr, 0, 0, dpr, 0, 0); VP.on = true;
    const jx = r.left + r.width/2, jy = r.top + r.height/2, jr = r.width/2, ha = Math.max(0, S.t - (o.hotT === undefined ? S.t : o.hotT)), mint = '#3dff7a';
    c.save(); c.lineCap = 'round';
    const gl = c.createRadialGradient(jx, jy, jr*0.4, jx, jy, jr*2.4); gl.addColorStop(0, 'rgba(61,255,122,' + (0.34 + 0.1*Math.sin(S.t*20)).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(61,255,122,0)'); c.fillStyle = gl; c.beginPath(); c.arc(jx, jy, jr*2.4, 0, 7); c.fill();
    for (const dl of [0, 0.08]) { const q = cl((ha - dl)/0.24, 0, 1); if (q > 0 && q < 1) { c.globalAlpha = 1 - q; c.strokeStyle = mint; c.shadowColor = mint; c.shadowBlur = 18; c.lineWidth = 7*(1 - q) + 1.5; c.beginPath(); c.arc(jx, jy, jr*(1.05 + 2.4*eo(q)), 0, 7); c.stroke(); } }
    if (ha < 0.12) { c.globalAlpha = 0.55*(1 - ha/0.12); c.fillStyle = '#e8fff5'; c.shadowBlur = 0; c.beginPath(); c.arc(jx, jy, jr*1.25, 0, 7); c.fill(); }
    c.restore(); }
  /* the iris ring and its TAP label, on a see-through layer over the Jump button (everyone without the editor flag) */
  function vpApOld(o){ if (!VP.ov) { const q = document.createElement('canvas'); q.id = 'vltAp'; q.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:60'; document.body.appendChild(q); VP.ov = q; VP.oc = q.getContext('2d'); }
    const q = VP.ov, c = VP.oc, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(innerWidth*dpr), H = Math.round(innerHeight*dpr); if (q.width !== W || q.height !== H) { q.width = W; q.height = H; }
    c.setTransform(1, 0, 0, 1, 0, 0); if (VP.on || o) c.clearRect(0, 0, W, H); VP.on = !!o; if (!o) return; const bj = document.getElementById('bj'); if (!bj || !bj.offsetWidth) return; const r = bj.getBoundingClientRect(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const jx = r.left + r.width/2, jy = r.top + r.height/2, jr = r.width/2, pr = o.pr, age = pr ? S.t - pr.t0 : 0, tc = o.ptc, rt = S.t, hot = !pr && tc <= WHI() && tc >= W_LO, show = sq((SHOWP - tc)/0.18), pg = cl(1 - tc/SHOWP, 0, 1), pulse = 0.5 + 0.5*Math.sin(rt*22), mint = '#6ff5c0', cor = '#ff9d7a';
    const target = jr*1.22, R = pr ? target : lerp(jr*3.4, target, eo(pg/0.9)), spin = rt*1.4, a = pr ? 1 - cl(age/0.45, 0, 1) : show; c.save(); c.lineCap = 'round';
    if (!pr || pr.kind === 'miss') { c.globalAlpha = a*(pr ? 0.6 : 1); c.strokeStyle = hot ? mint : 'rgba(240,250,255,' + (0.5 + 0.4*pg) + ')'; c.lineWidth = hot ? 2.6 : 1.5; c.shadowColor = hot ? mint : 'rgba(190,240,255,.9)'; c.shadowBlur = hot ? 16 : 6; const RR = pr ? target*(1 - 0.5*eo(age/0.4)) : R;
      c.beginPath(); c.arc(jx, jy, RR, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) { const an = spin + i*Math.PI/3; c.beginPath(); c.arc(jx, jy, RR + 5, an, an + 0.42); c.stroke(); }
      if (!pr) { const gl = c.createRadialGradient(jx, jy, jr*0.5, jx, jy, jr*1.9); gl.addColorStop(0, hot ? `rgba(111,245,192,${0.32 + 0.2*pulse})` : `rgba(200,240,255,${0.18*pg})`); gl.addColorStop(1, 'rgba(111,245,192,0)'); c.shadowBlur = 0; c.fillStyle = gl; c.beginPath(); c.arc(jx, jy, jr*1.9, 0, 7); c.fill();
        c.font = '700 9px Syncopate, sans-serif'; c.fillStyle = hot ? mint : '#f0faff'; c.globalAlpha = a; c.textAlign = 'left'; const t = 'TAP', gap = 3.2, ws = [...t].map(ch => c.measureText(ch).width), w = ws.reduce((p, v) => p + v, 0) + gap*2; let px = jx - w/2; [...t].forEach((ch, i) => { c.fillText(ch, px, jy - jr*1.9 - 4); px += ws[i] + gap; }); } }
    if (pr && pr.kind !== 'miss') { const good = pr.kind !== 'early'; c.shadowColor = good ? mint : cor; c.shadowBlur = 14;
      if (good) { const q2 = cl(age/0.5, 0, 1); c.globalAlpha = 1 - q2; c.strokeStyle = mint; c.lineWidth = 3*(1 - q2) + 0.5; c.beginPath(); c.arc(jx, jy, jr*(1.1 + 1.6*eo(q2)), 0, 7); c.stroke(); c.globalAlpha = 0.5*(1 - cl(age/0.25, 0, 1)); c.fillStyle = '#e8fff5'; c.beginPath(); c.arc(jx, jy, jr, 0, 7); c.fill(); }
      else { c.strokeStyle = cor; c.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const an = i*Math.PI/3 + 0.3, d = 34*eo(age/0.5); c.globalAlpha = 1 - cl(age/0.5, 0, 1); c.beginPath(); c.arc(jx + Math.cos(an + 0.2)*d, jy + Math.sin(an + 0.2)*d, target, an, an + 0.7); c.stroke(); } } }
    c.restore(); }
  /* Nov 30: cinematic push-in. Eases in (~0.9 s) as the vault prompt comes up, framing Naje and the object together; holds through the vault;
     eases back out (~0.8 s) the moment he lands, or as soon as a stumble begins. A critically damped spring on real time, so it never snaps or overshoots */
  const VZ_AMT = 0.13;
  function vzTick(){ const now = performance.now(), rdt = Math.min(0.05, Math.max(0, (now - (VP.zT || now))/1000)); VP.zT = now;
    let tgt = 0, fo = null; const V = S.vault;
    if (V && !V.stm) { if (V.x < V.Pn.xLand) { tgt = 1; fo = V.o; } }
    else if (!V) { for (const o of list) { if (o.done || !o.Pn || o.ptc === undefined || (o.pr && o.pr.kind !== 'clean' && o.pr.kind !== 'nice') || (!o.pr && S.t - (o.ptT || 0) > 0.15)) continue; if (o.pr) { tgt = 1; fo = o; break; } if (o.ptc <= SHOWP) { tgt = 1; fo = o; break; } } }
    if (S.over || S.end || S.skate) tgt = 0;
    const w = tgt ? 6.2 : 5.4; let z = VP.zz || 0, v = VP.zv || 0; const acc = w*w*(tgt - z) - 2*w*v; v += acc*rdt; z += v*rdt; if (z < 0.0005 && !tgt) { z = 0; v = 0; } z = Math.max(0, Math.min(1.02, z)); VP.zz = z; VP.zv = v;
    if (fo) { const wx = S.x*0.62 + (fo.cx || S.x)*0.38, wy = GROUND_Y - 130; if (!VP.zo) VP.zo = {x: wx, y: wy}; else { const k = Math.min(1, rdt*4); VP.zo.x += (wx - VP.zo.x)*k; VP.zo.y += (wy - VP.zo.y)*k; } }
    if (cv.style.transform) cv.style.transform = '';
    if (z <= 0.0005) { window.__VZ = null; VP.zo = null; return; }
    const O = VP.zo || {x: S.x, y: GROUND_Y - 130}; window.__VZ = {s: 1 + (window.__NEW ? VZ_AMT : 0.06)*z, x: O.x, y: O.y}; }
  function vpLv(d){ const n = Math.max(0, Math.min(VP_MAX, VP.lv + d)); if (n === VP.lv) return; VP.lv = n; vs(d > 0 ? 'speedUp' : 'speedDown'); fx.push({k: 'txt', x: S.x + 40, y: GROUND_Y - 300, t: 0, s: d > 0 ? 'SPEED +' + n : n ? 'SPEED -1' : 'BASE SPEED', c: d > 0 ? '#5BE3A0' : '#ff9d6b'}); }
    /* Nov 29 (alt): the crosswalk hologram parked in the upper middle of the screen. It fades and un-blurs in when a vault object comes up, holds through the vault or stumble, then fades and blurs out */
  function vpHL(){ if (!VP_FIXED) return; if (!VP.hl) { const q = document.createElement('canvas'); q.id = 'vltHolo'; q.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:59;opacity:0'; document.body.appendChild(q); VP.hl = q; VP.hc = q.getContext('2d'); }
    const q = VP.hl, dc = VP.hc, now = performance.now(), rd = Math.min(0.1, Math.max(0, (now - (VP.hT || now))/1000)); VP.hT = now; let best = null;
    for (const o of list) { if (!o.Pn) continue; const act = o.ptc !== undefined && ((!o.pr && S.t - (o.ptT || 0) <= 0.15 && o.ptc <= SHOWP) || (o.pr && !o.done && o.pr.kind !== 'hop') || (S.vault && S.vault.o === o && !(o.pr && o.pr.kind === 'hop')));
      o.hv = cl((o.hv || 0) + (act ? rd/0.35 : -rd/0.45), 0, 1); if (o.hv > 0.001 && (!best || o.hv >= best.hv)) best = o; }
    const tf0 = cv.style.transform; if (tf0) cv.style.transform = 'none'; const r = cv.getBoundingClientRect(); if (tf0) cv.style.transform = tf0;   /* Nov 30: the prompt keeps its size while the world zooms */
    if (q.width !== cv.width || q.height !== cv.height) { q.width = cv.width; q.height = cv.height; } q.style.left = r.left + 'px'; q.style.top = r.top + 'px'; q.style.width = r.width + 'px'; q.style.height = r.height + 'px';
    dc.setTransform(1, 0, 0, 1, 0, 0); dc.clearRect(0, 0, q.width, q.height); if (!best) { q.style.opacity = '0'; if (VP.cd) VP.cd.style.opacity = '0'; return; }
    if (window.__NEW) {   /* Nov 30: the crosswalk man card is off for now in the editor version (was: only after 3 good vaults in a row) */ q.style.opacity = '0'; if (VP.cd) VP.cd.style.opacity = '0'; return; }
    const e = best.hv*best.hv*(3 - 2*best.hv), bl = ((1 - e)*12).toFixed(1); q.style.opacity = e.toFixed(3); q.style.filter = q.style.webkitFilter = 'blur(' + bl + 'px)';
    const m = vpMainCtx(), sc = VIEW.scale || 1; try { const B = window.__VZbase; if (B && window.__VZ) dc.setTransform(B[0], 0, 0, B[0], B[1], B[2]); else dc.setTransform(m.getTransform()); } catch (_) { dc.setTransform(sc, 0, 0, sc, 0, (VIEW.top || 0)*sc); }
    const Hs = cv.height/sc, h = 0.143*Hs, x = (viewWNow || cv.width/sc)/2, y = 0.36*Hs - (VIEW.top || 0), pr = best.pr, age = pr ? S.t - pr.t0 : 0;
    if (VP_CARD) { const hf = h*0.95, k = hf/108, cw = 176*k, ch = 196*k, rr = 22*k, yc = y - h*0.5, x0 = x - cw/2, y0 = yc - ch/2;
      let M = null; try { M = dc.getTransform(); } catch (_) {} if (!M) M = {a: sc, d: sc, e: 0, f: (VIEW.top || 0)*sc};
      const rat = r.width/Math.max(1, cv.width), d = vpCardEl(), L = r.left + (M.a*x0 + M.e)*rat, T = r.top + (M.d*y0 + M.f)*rat;
      d.style.left = L.toFixed(1) + 'px'; d.style.top = T.toFixed(1) + 'px'; d.style.width = (M.a*cw*rat).toFixed(1) + 'px'; d.style.height = (M.d*ch*rat).toFixed(1) + 'px'; d.style.borderRadius = (M.a*rr*rat).toFixed(1) + 'px'; d.style.opacity = e.toFixed(3);
      VP.dc = dc; try { vpCard(dc, x, x0, y0, cw, ch, rr, k, best, pr, age); } finally { VP.dc = null; } return; }
    VP.dc = dc; VP.fix = 1; try { vpHolo(x, y, y, h, best.ptc, pr, age, 1, S.t); } finally { VP.dc = null; VP.fix = 0; } }
  /* Nov 29: option B, the frosted glass card. The real blur comes from a see-through div behind the drawing layer (backdrop-filter) */
  function vpCardEl(){ if (!VP.cd) { const d = document.createElement('div'); d.id = 'vltCard'; d.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:58;opacity:0;background:rgba(10,26,46,.34);-webkit-backdrop-filter:blur(14px) saturate(1.25);backdrop-filter:blur(14px) saturate(1.25);box-shadow:0 14px 34px rgba(8,30,60,.32)'; document.body.appendChild(d); VP.cd = d; } return VP.cd; }
  function vpCard(c, x, x0, y0, cw, ch, rr, k, o, pr, age){
    const kind = pr ? (pr.kind === 'clean' || pr.kind === 'nice' ? 'good' : pr.kind === 'miss' ? 'late' : 'early') : (o.ptc <= WHI() ? 'hot' : 'wait'), res = kind === 'good' || kind === 'early' || kind === 'late', hot = kind === 'hot', rt = S.t;
    const col = kind === 'good' ? 'green' : res ? 'red' : 'white', RGB = {white: '243,248,255', green: '61,255,122', red: '255,43,69'}, rg = (n, a) => 'rgba(' + RGB[n] + ',' + a + ')';
    const gk = kind === 'good' ? 1 - 0.5*cl((age - 0.3)/0.8, 0, 1) : res ? 0.85 : 0;
    const path = () => { c.beginPath(); c.moveTo(x0 + rr, y0); c.arcTo(x0 + cw, y0, x0 + cw, y0 + ch, rr); c.arcTo(x0 + cw, y0 + ch, x0, y0 + ch, rr); c.arcTo(x0, y0 + ch, x0, y0, rr); c.arcTo(x0, y0, x0 + cw, y0, rr); c.closePath(); };
    c.save(); path(); c.clip();
    if (gk) { c.fillStyle = rg(col, 0.16*gk); c.fillRect(x0, y0, cw, ch); }
    const sh = c.createLinearGradient(x0, y0, x0 + cw*0.7, y0 + ch); sh.addColorStop(0, 'rgba(255,255,255,.2)'); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); c.fillStyle = sh; c.fillRect(x0, y0, cw, ch);
    /* the man */
    const pose = kind === 'early' || kind === 'wait' ? 'walk' : 'leap', shake = kind === 'early' ? Math.sin(age*44)*(1 - cl(age/0.55, 0, 1))*4*k : 0, fx = x + shake, fyc = y0 + 92*k, fh = 108*k;
    vpFig(pose, col, fx, pose === 'walk' ? fyc + fh/2 : fyc - fh*0.04, pose === 'walk' ? fh : fh*0.72, 1, res ? rg(col, 0.9) : hot ? 'rgba(255,255,255,.95)' : null, hot ? 1 + 0.025*Math.sin(rt*24) : 1, res ? 22 : 14);
    /* the track: the bead moves at one steady pace; the lit band in the middle is exactly the tap window */
    const ty = y0 + ch - 26*k, tx0 = x0 + 22*k, tx1 = x0 + cw - 22*k, TL = 0.89, TR = -0.71, X = t => tx0 + (TL - t)/(TL - TR)*(tx1 - tx0), za = X(WHI()), zb = X(W_LO);
    if (window.__NEW) { c.fillStyle = 'rgba(6,18,34,.45)'; c.fillRect(tx0 - k, ty - 2.2*k, tx1 - tx0 + 2*k, 4.4*k); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(tx0, ty - 1.1*k, tx1 - tx0, 2.2*k); } else { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(tx0, ty - 0.5*k, tx1 - tx0, k); }   /* Nov 30: a thicker, clearer line on a dark under-stroke */
    for (let i = 0; i <= 8; i++) { const xx = tx0 + (tx1 - tx0)*i/8; if (xx > za - 3*k && xx < zb + 3*k) continue; { const g = window.__NEW ? 1.6 : 1; c.fillRect(xx - 0.5*g*k, ty - 2*g*k, g*k, 4*g*k); } }
    c.save(); const zc = kind === 'good' ? rg('green', 0.6) : res ? rg('red', 0.35) : hot ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.16)'; if (kind === 'good' || hot) { c.shadowColor = kind === 'good' ? rg('green', 1) : 'rgba(255,255,255,.9)'; c.shadowBlur = 10; }
    c.fillStyle = zc; { const g = window.__NEW ? 1.57 : 1; c.fillRect(za, ty - 3.5*g*k, zb - za, 7*g*k); } c.fillStyle = kind === 'good' ? rg('green', 1) : res ? rg('red', 0.9) : 'rgba(255,255,255,.9)'; { const g = window.__NEW ? 1.45 : 1, h = window.__NEW ? 1.5 : 1; c.fillRect(za - 0.6*h*k, ty - 6*g*k, 1.2*h*k, 12*g*k); c.fillRect(zb - 0.6*h*k, ty - 6*g*k, 1.2*h*k, 12*g*k); } c.restore();
    const tn = pr ? (pr.kind === 'miss' ? o.ptc - age : o.ptc) : o.ptc, tq = Math.max(TR, Math.min(TL, tn)), ba = cl((TL - tn)/0.08, 0, 1), bx = X(tq), bc = res ? col : 'white';
    if (false && window.__NEW && !pr && tn <= TL && tn >= TR) { const ti = Math.floor((TL - tn)/(TL - TR)*8); if (o.tki === undefined) o.tki = ti; else if (ti > o.tki) { o.tki = ti; vsTick(tn <= WHI() && tn >= W_LO); } }   /* Nov 30 (editor version): a soft bubble-pop as the bead passes each mark on its line, a touch brighter in the tap zone */
    if (ba > 0) { c.save(); c.globalAlpha = ba; c.fillStyle = rg(bc, 1); c.shadowColor = rg(bc, 1); c.shadowBlur = window.__NEW ? (hot ? 18 : 10) : (hot ? 14 : 8); const br = (window.__NEW ? (hot ? 7 : 6) : (hot ? 4 : 3.2))*k; c.beginPath(); c.arc(bx, ty, br, 0, 7); c.fill(); c.shadowBlur = 0; if (window.__NEW) { c.lineWidth = 1.4*k; c.strokeStyle = 'rgba(6,18,34,.75)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(bx - br*0.3, ty - br*0.3, br*0.3, 0, 7); c.fill(); } c.restore(); }   /* Nov 30: a bigger bead with a dark rim and a highlight */
    /* the word, and three small dots */
    { const t = ({wait: 'WAIT', hot: 'VAULT', good: 'NICE', early: 'EARLY', late: 'LATE'})[kind], fs = 8.5*k; c.font = '700 ' + fs.toFixed(2) + 'px Syncopate, sans-serif'; c.textAlign = 'left'; c.fillStyle = kind === 'wait' ? 'rgba(255,255,255,.85)' : hot ? '#fff' : rg(col, 1); let px = x0 + 18*k; for (const chh of t) { c.fillText(chh, px, y0 + 22*k); px += c.measureText(chh).width + fs*0.42; }
      c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x0 + cw - 20*k - i*7*k, y0 + 19*k, 1.6*k, 0, 7); c.fill(); } }
    c.restore();
    /* the rim */
    c.save(); path(); const eg = c.createLinearGradient(x0, y0, x0, y0 + ch); eg.addColorStop(0, gk ? rg(col, 0.95) : 'rgba(255,255,255,.75)'); eg.addColorStop(1, gk ? rg(col, 0.45) : 'rgba(255,255,255,.18)'); c.strokeStyle = eg; c.lineWidth = 1.2*k; if (gk) { c.shadowColor = rg(col, 0.9); c.shadowBlur = 18*gk; } c.stroke(); c.restore();
    if (kind === 'good') { const q = cl(age/0.7, 0, 1), ee = 1 - Math.pow(1 - q, 3), g = 16*k*ee; c.save(); c.globalAlpha = 1 - ee; c.strokeStyle = rg('green', 0.9); c.lineWidth = 1.5*k; c.beginPath(); c.moveTo(x0 - g + rr, y0 - g); c.arcTo(x0 + cw + g, y0 - g, x0 + cw + g, y0 + ch + g, rr + g); c.arcTo(x0 + cw + g, y0 + ch + g, x0 - g, y0 + ch + g, rr + g); c.arcTo(x0 - g, y0 + ch + g, x0 - g, y0 - g, rr + g); c.arcTo(x0 - g, y0 - g, x0 + cw + g, y0 - g, rr + g); c.closePath(); c.stroke(); c.restore(); } }
  function vpAll(cam){ let pc = null; for (const o of list) { if (!o.Pn || o.ptc === undefined) continue; if (!o.pr && S.t - (o.ptT || 0) > 0.15) continue;   /* never show a prompt that isn't being kept up to date */ const age = o.pr ? S.t - o.pr.t0 : 0; if (o.pr && (age > 1.7 || o.pr.kind === 'hop')) continue; vpDraw(o, cam); if (!pc && (!o.pr || age < 0.6)) pc = o; } vpAp(pc); vpHL(); }
  function spr(key, x, y, k, a){ const im = IM[key], m = M[key]; if (!im || !m) return; if (a !== undefined) ctx.globalAlpha = a; ctx.drawImage(im, x - m.ax*k, y - m.ay*k, m.w*k, m.h*k); if (a !== undefined) ctx.globalAlpha = 1; }
  function vpGroundAll(cam){ if (!window.__NEW || true) return;   /* Nov 30: sidewalk bars off for now */ for (const o of list) { if (!o.Pn || o.ptc === undefined) continue; if (!o.pr && S.t - (o.ptT || 0) > 0.15) continue; const pr = o.pr, age = pr ? S.t - pr.t0 : 0; if (pr && (age > 1.7 || pr.kind === 'hop')) continue;
      const tc = o.ptc, good = !!pr && (pr.kind === 'clean' || pr.kind === 'nice'), show = sq((SHOWP - tc)/0.18); if (!pr && show <= 0) continue;
      const a = pr ? (good ? 1 - cl((age - 0.4)/0.25, 0, 1) : 1 - cl((age - 0.55)/0.35, 0, 1)) : show; if (a <= 0.01) continue;
      ctx.save(); try { vpRoad(ctx, o, cam, a, tc, pr, age, good, S.t); } catch (_) {} ctx.restore(); } }   /* Nov 30: the sidewalk bars go down first, under the objects and Naje */
  function draw(cam){ try { if (window.__vfzHide) { GL.cap = true; VP.capOn = 1; window.__NJS = () => GL.lay[0]; } else if (VP.capOn) { VP.capOn = 0; if (!GL.on) GL.cap = false; } } catch (_) {}   /* Nov 30: Naje on his own sheet while the vault freeze is up */
    if (state >= 2 && vOn()) { try { vpGroundAll(cam); } catch (_) {} } try { hipBoard(cam); } catch (_) {} drawProps(cam); if (state >= 2 && vOn()) { try { vpAll(cam); } catch (_) {} } }
  function drawProps(cam, only){ if (state < 2 || !vOn()) return; const g = GROUND_Y + 2;
    for (const o of list) { if (only ? o !== only : (S.vault && S.vault.stm && S.vault.stm.kind !== 3 && S.vault.o === o)) continue;   /* Nov 29: during a stumble the object is drawn after him, in front */ if (o.sc === undefined && !size(o)) continue; const x = o.x - cam, cx = o.cx - cam; if (cx < -420 || cx > viewWNow + 420) continue; const d = D[o.k], age = o.st ? S.t - o.t0 : -1;
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(cx, g, o.hw*0.95, 7, 0, 0, 7); ctx.fill();
      { const gp = 0.8 + 0.2*Math.sin(S.t*4); if (false) { ctx.shadowColor = `rgba(70,255,130,${gp.toFixed(3)})`; ctx.shadowBlur = Math.max(34, 24*cv.width/Math.max(1, innerWidth)); ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; } }   /* Nov 29: the green glow is off */   /* Nov 29: a steady green glow around every vault object */
      { const cu = 0;   /* Nov 29: the old edge-glow cue is off; the new prompt does this job */ if (cu) { const p = 0.6 + 0.4*Math.sin(S.t*(cu === 2 ? 18 : 6)); ctx.shadowColor = cu === 2 ? `rgba(60,255,150,${0.75 + 0.25*p})` : `rgba(215,245,255,${0.55*p})`; ctx.shadowBlur = cu === 2 ? 34 : 16; } }   /* the prompt: the prop's own edges glow, soft white as it comes up, bright green when it's time to tap */
      if (d[2] === 'f') { const fr = o.st ? Math.min(5, 1 + Math.floor(age/d[3])) : 0; spr(o.k + fr, x, g, o.sc); spr(o.k + fr, x, g, o.sc); spr(o.k + fr, x, g, o.sc); }
      else { if (o.crash) { const a = cRock(age), piv = cx + (a > 0 ? 1 : -1)*(o.Wpx/2 - 40*CHAR_SCALE), py = g - 30*CHAR_SCALE; ctx.translate(piv, py); ctx.rotate(a*Math.PI/180); ctx.translate(-piv, -py); }   /* Nov 29: the crashed cart rocks on its wheels */ const wob = o.st && !o.crash ? Math.sin(age*34)*Math.exp(-age*7)*0.07 : 0; if (wob) { ctx.translate(cx, g); ctx.rotate(wob*0.5); ctx.scale(1 + wob*0.5, 1 - wob); ctx.translate(-cx, -g); } spr(o.k, x, g, o.sc); spr(o.k, x, g, o.sc); spr(o.k, x, g, o.sc); }
      ctx.restore();
      if (o.crash) spDraw(o, cx, g, age);   /* Nov 29: and spills */
      if (d[2] === 'roo' && M.roo0) { const k = 84/M.roo0.h, y0 = g - o.top + 3; if (!o.st) spr('roo0', cx, y0, k); else if (age < 0.09) spr('roo1', cx, y0, k); else if (age < 1.15) { const a = (age - 0.09), fr = 2 + (Math.floor(a/0.085) % 4); spr('roo' + fr, cx + 250*a + 20, y0 - 175*a + 60*a*a - 6, k, cl(1 - (a - 0.7)/0.36, 0, 1)); } }
      if (d[2] === 'cat' && M.cat0) { const k = 78/M.cat0.h, bx = cx + 27, y0 = g - o.top + 5; if (!o.st) spr('cat0', bx, y0, k); else if (age < 0.07) spr('cat1', bx, y0, k); else if (age < 0.32) spr('cat2', bx, y0, k*1.06); else if (age < 0.42) spr('cat3', bx, y0, k);
        else if (age < 0.78) { const a = (age - 0.42)/0.36; spr('cat4', bx - 150*a, y0 + (g - y0)*a*a - 26*Math.sin(Math.PI*a), k); } else if (age < 0.9) spr('cat5', bx - 160, g, k); else if (age < 1.6) { const a = age - 0.9; spr('cat4', bx - 170 - 620*a, g - 4, k, cl(1 - (a - 0.35)/0.3, 0, 1)); } }
      if (false && o.cue === 2 && SET.ctl !== 'auto' && !o.st && !S.vault) { const y = g - Math.max(o.top, M[key0(o)].h*o.sc) - 30, pp = 1 + 0.08*Math.sin(S.t*18); ctx.save(); ctx.translate(cx, y); ctx.scale(pp, pp); ctx.font = '700 24px Syncopate, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(40,255,150,.95)'; ctx.shadowBlur = 18; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(6,40,24,.85)'; ctx.strokeText('TAP', 0, 0); ctx.fillStyle = '#b9ffd9'; ctx.fillText('TAP', 0, 0); ctx.restore(); }   /* a green TAP in the game's font over the prop, only while the tap counts */
      if (false) { const hot = o.cue === 2, p = 0.6 + 0.4*Math.sin(S.t*(hot ? 18 : 7)), y = g - o.top - 4; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.shadowColor = hot ? '#5BE3A0' : '#bfefff'; ctx.shadowBlur = hot ? 16 : 9; ctx.strokeStyle = hot ? `rgba(120,255,190,${0.75*p + 0.2})` : `rgba(215,245,255,${0.4*p})`; ctx.lineWidth = hot ? 3.2 : 2; ctx.beginPath(); ctx.moveTo(cx - o.hw*0.7, y); ctx.lineTo(cx + o.hw*0.7, y); ctx.stroke(); ctx.restore(); } } }
  function naje(sx){ const V = S.vault, C = V.C || pose(V), u = C.u; USE_FIST = false; ctx.save(); try { ctx.translate(sx, GROUND_Y + (S.fy || 0) + RISE_Y); ctx.scale(CHAR_SCALE, CHAR_SCALE); if (V.stm && V.stm.dz) { const dz = V.stm.dz(cl(V.stm.t, 0, V.stm.TV)); ctx.translate(0, 130*dz); ctx.scale(1 + 0.08*dz, 1 + 0.08*dz); }   /* Nov 29: stepping toward the camera to get round a crashed cart */ ctx.scale(S.face, 1); ctx.translate(0, -C.hy);
      ctx.save(); ctx.rotate(rad(C.lean)); arm(50, C.bA, C.bE, true, -C.bE*0.3*C.wr); ctx.restore();
      ctx.save(); ctx.translate(C.hbx, 0); legAt(C.bT, C.bK, C.bF - C.bT - C.bK, true); ctx.restore();
      ctx.save(); ctx.translate(C.hfx, 0); legAt(C.fT, C.fK, C.fF - C.fT - C.fK, false); ctx.restore();
      ctx.save(); ctx.rotate(rad(C.lean)); ctx.save(); ctx.translate(0, SHOULDER_Y - 30); piece('torso', P.torso); ctx.restore();
      const hk = u > 0.1 && u < 0.86 && P.h_fierce && img.h_fierce && img.h_fierce.naturalWidth ? 'h_fierce' : 'h_neutral';
      ctx.save(); ctx.translate(HEAD_FWD, NECK_Y + 22); ctx.rotate(rad(C.head)); piece(hk, P[hk]); ctx.restore();
      arm(-61, C.fA, C.fE, false, -C.fE*0.3*C.wr); ctx.restore(); } finally { ctx.restore(); } if (V.stm && V.stm.kind !== 3) { try { drawProps(S.x - sx, V.o); } catch (_) {} } }   /* Nov 29: when he stumbles he is behind the object (not in the cart crash, where he steps out in front of it) */
  return {hipKey, hipPlant, hipDraw, get lv(){ return VP.lv; }, get okN(){ return VP.okN || 0; }, get on(){ return vOn(); }, foot, mix, tick, draw, naje, street, fake, rewind, back, get list(){ return list; }, get state(){ return state; }, get slowing(){ try { return !!VP.slow; } catch (_) { return false; } }, D};
})(); window.__VLT = VLT;
function drawZipNaje(cam){ if (window.__NEW) { try { if (zipPuppet(cam)) return; } catch (_) {} }
  const z = S.zip, q0 = cabPos(z.c), [zox, zoy] = zipOff(z), q = {x: q0.x + zox, y: q0.y + zoy, bar: q0.bar + zoy}, x = q.x - cam, H = img.cb_handle;   /* (Dec 1: drawn where the grab blend has him) */   /* the plain trolley: his drawn frames already hold a bar, so only the wheels and chains are drawn here */
  const sw = Math.sin(z.t*4.4), k = sw > 0 ? 0 : 1, im = (window.__NEW && img['nh' + (k + 1) + 'c']) || img['nh' + (k + 1)]   /* Dec 1 (editor version): frames recoloured to match his puppet (skin, cap, shirt, pants, shoes) */, a = ZIP.A[k], s = ZIP.sc;
  ctx.save(); ctx.translate(x, q.bar); ctx.rotate(sw*0.06);
  if (H) { const w = ZIP.hw*2, h = w*H.height/H.width, CUT = 0.845; ctx.drawImage(H, 0, 0, H.width, H.height*CUT, -w/2, -ZIP.wheel - h*0.17, w, h*CUT); }   /* cut off above the trolley's own bar (no double handle) */
  if (im) { if (S.boost > 0) { const pulse = 0.7 + 0.3*Math.sin(S.t*10); ctx.save(); ctx.shadowColor = `rgba(70,190,255,${pulse})`; ctx.shadowBlur = 22*VIEW.scale; ctx.drawImage(im, -a[0]*s, -a[1]*s, im.width*s, im.height*s); ctx.drawImage(im, -a[0]*s, -a[1]*s, im.width*s, im.height*s); ctx.restore(); }   /* the Locked In glow rides along */
    ctx.drawImage(im, -a[0]*s, -a[1]*s, im.width*s, im.height*s); }
  ctx.restore();
}
/* Dec 1 (17:30, editor version): NAJE'S PUPPET ON THE ZIPLINE (instead of the two still pictures). Both hands grip the handle's bar, his body hangs
   below it and swings like a pendulum (zipSwing), legs trailing and tucking with the swing, and everything rides the jolt and the cable's sag. */
let ZP_L = null;
function zipPuppet(cam){ const z = S.zip; if (!z || !img.torso || !img.torso.naturalWidth) return false;
  const q0 = cabPos(z.c), [zox, zoy] = zipOff(z), dy = (z.jy || 0) + (z.sag || 0), bx = q0.x + zox - cam, by = q0.bar + zoy + dy, CS = CHAR_SCALE, th = z.th || 0, om = z.om || 0, H = img.cb_handle;
  if (!ZP_L) { const e = jv('uarmA'), w = jv('farmA'); ZP_L = {l1: Math.hypot(e[0], e[1]), l2: Math.hypot(w[0], w[1]) + 30, ae: Math.atan2(e[1], e[0])*180/Math.PI, aw: Math.atan2(w[1], w[0])*180/Math.PI, e2: jv('uarmB'), w2: jv('farmB')}; }
  const L = ZP_L, reach = (L.l1 + L.l2)*0.93, hx = 6, hy = SHOULDER_Y + 13 - reach;   /* where his hands are, in his own body frame (hip = 0,0) */
  const ik = (side, back, tx, ty) => { const e = back ? L.e2 : jv('uarmA'), w = back ? L.w2 : jv('farmA'), l1 = Math.hypot(e[0], e[1]), l2 = Math.hypot(w[0], w[1]) + 30, ae = Math.atan2(e[1], e[0])*180/Math.PI, aw = Math.atan2(w[1], w[0])*180/Math.PI;
    const dx = tx - side, dy2 = ty - (SHOULDER_Y + 13), d = Math.min(l1 + l2 - 2, Math.max(Math.abs(l1 - l2) + 2, Math.hypot(dx, dy2))), base = Math.atan2(dy2, dx)*180/Math.PI;
    const a1 = Math.acos(Math.max(-1, Math.min(1, (l1*l1 + d*d - l2*l2)/(2*l1*d))))*180/Math.PI, a2 = Math.acos(Math.max(-1, Math.min(1, (l1*l1 + l2*l2 - d*d)/(2*l1*l2))))*180/Math.PI, t1 = base + a1, t2 = t1 - (180 - a2);
    const shA = t1 - ae; return [shA, t2 - aw - shA]; };
  const sw = Math.max(-1, Math.min(1, om/3)), tk = Math.max(0, Math.min(1, 0.35 + 0.5*sw)), wob = Math.sin(z.t*5.3)*4;   /* swinging forward: knees come up a little; swinging back: legs trail long */
  const C = {fT: -18 - 30*tk + wob, fK: 24 + 46*tk, bT: -2 - 18*tk - wob, bK: 34 + 40*tk, head: -10 - 6*sw};
  C.fF = C.fT + C.fK + 14; C.bF = C.bT + C.bK + 10;
  const [fA, fE] = ik(-61, false, hx - 8, hy), [bA, bE] = ik(50, true, hx + 10, hy);
  ctx.save(); ctx.translate(bx, by);
  ctx.save(); ctx.rotate(-th); ctx.scale(CS, CS); ctx.translate(-hx, -hy);   /* the whole body pivots on his hands */
  arm(50, bA, bE, true, 0);
  ctx.save(); ctx.translate(8, 0); legAt(C.bT, C.bK, C.bF - C.bT - C.bK, true); ctx.restore();
  ctx.save(); ctx.translate(-8, 0); legAt(C.fT, C.fK, C.fF - C.fT - C.fK, false); ctx.restore();
  ctx.save(); ctx.translate(0, SHOULDER_Y - 30); piece('torso', P.torso); ctx.restore();
  const fk = P.h_fierce ? 'h_fierce' : 'h_neutral'; ctx.save(); ctx.translate(HEAD_FWD, NECK_Y + 22); ctx.rotate(rad(C.head)); piece(fk, P[fk]); ctx.restore();
  ctx.restore();
  if (H) { const w = ZIP.hw*2, h = w*H.height/H.width; ctx.drawImage(H, -w/2, -ZIP.wheel - h*0.17, w, h); }   /* the whole trolley, its grab bar included: over his back hand */
  ctx.save(); ctx.rotate(-th); ctx.scale(CS, CS); ctx.translate(-hx, -hy); arm(-61, fA, fE, false, 0); ctx.restore();   /* Dec 1: his front (right) hand wraps OVER the bar */
  ctx.restore(); return true; }
function drawGeysers(g, cam){
  for (const gy of g.geys) { const lv = img['lv' + gyFrame(gy)], im = lv && lv.naturalWidth ? lv : img['gy' + gyPhase(gy)]; if (!im) continue; const h = GY_H, w = h*im.width/im.height, x = gy.x - cam;
    ctx.save(); if (gyHot(gy)) { ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, GY_BASE - h*0.5, 10, x, GY_BASE - h*0.5, 160); gr.addColorStop(0, 'rgba(255,140,40,.35)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 170, GY_BASE - h, 340, h); ctx.globalCompositeOperation = 'source-over'; }
    ctx.drawImage(im, x - w/2, GY_BASE - h, w, h); ctx.restore(); } }
function drawTide(g, cam){
  if (!g.tide || !img.r_tide) return; const T = img.r_tide, ty = GROUND_Y + tideY(g), tw = 543, th = tw*T.height/T.width, a = g.x0 + 4 - cam, b = g.x1 - 4 - cam;
  ctx.save(); ctx.beginPath(); ctx.rect(a, ty - 30, b - a, 2000); ctx.clip(); ctx.globalAlpha = 0.9;
  const off = (TT*40) % tw;
  for (let x = Math.floor((a + cam)/tw)*tw - cam - off; x < b; x += tw) ctx.drawImage(T, x, ty - 14, tw + 1, th);
  ctx.fillStyle = '#123e57'; ctx.fillRect(a, ty - 14 + th - 2, b - a, 2000); ctx.restore(); }
