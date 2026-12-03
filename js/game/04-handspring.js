/* ===== Nov 29 (approved): HANDSPRING USES (test version). The approved forward handspring (motion test 9), on the game's own puppet.
   1. Knocked off the board (not in a crater): in the frame he leaves the board his body sits where the skating picture's did (pushing and crouched pictures:
      feet on the deck, a smaller puppet that grows back to full size by the time his hands land), he drops onto both feet and handsprings away.
   2. A big landing on the street (a zip line drop, a high bounce): his feet meet the ground in the handspring's two-foot frame and he rolls it into a handspring.
   3. The first time in a level he reaches top speed: one handspring flourish out of the sprint.
   Only where there is clear street ahead: no crater, no vault object. Nothing can hurt him mid-handspring. ===== */
const HSP = (() => {
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = x => x*x*(3 - 2*x), dg = r => r*180/Math.PI;
  const cr = (p0, p1, p2, p3, t) => { const t2 = t*t, t3 = t2*t; return .5*((2*p1) + (-p0 + p2)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t2 + (-p0 + 3*p1 - 3*p2 + p3)*t3); };
  const SPEED = 2330, VM = SPEED*1.2, TV = 1.60, CH = ['lean', 'hy', 'fT', 'fK', 'fF', 'bT', 'bK', 'bF', 'fA', 'fE', 'bA', 'bE', 'head', 'spin'];
  let SIN = 100, SOUT = 228, XP = 0, RE = 517, XC0 = 0, XC1 = 0, TC1 = 0.668, HC0 = 380, HC1 = 400, ready = false; const TC0 = 0.54, T_LD = 0.18, T_TO = 0.25, DIVE_PK = 390, BOOST = 240;
  const RL = () => RUN_LIFT ?? 506;
  function runPose(ph){ const f = gait(ph, RUN), b = gait(ph + 0.5, RUN), roll = Math.sin(ph*2*Math.PI), hipF = {x: -12 - 9*roll, y: 0}, hipB = {x: 12 + 9*roll, y: 0};
    const swing = p => { const a = 2*Math.PI*(p - 0.78); return Math.cos(a) + 0.12*Math.cos(2*a); }, sF = swing(ph + 0.5), sB = swing(ph);
    return {fT: f[0], fK: f[1], fF: f[2], bT: b[0], bK: b[1], bF: b[2], fA: 30 - 58*sF, bA: 30 - 58*sB, fE: -60 - 8*Math.max(0, sF), bE: -60 - 8*Math.max(0, sB), lean: 20, head: -4, hipF, hipB, hy: RL()}; }
  function hsKeys(){ const R = RL(), T = s => s/TV;
    return [{u: 0, spin: 0},
      {u: T(0.10), spin: 0, lean: 6, hy: R + 70, fT: -62, fK: 78, fF: 0, bT: 14, bK: 10, bF: 62, fA: -60, fE: -40, bA: -50, bE: -40, head: -8},
      {u: T(T_LD), spin: 0, lean: 16, hy: R - 40, fT: -40, fK: 62, fF: 0, bT: -36, bK: 60, bF: 0, fA: 44, fE: -26, bA: 50, bE: -26, head: -4},
      {u: T(T_TO), spin: 8, lean: 42, hy: R - 10, fT: 28, fK: 8, fF: 56, bT: 32, bK: 8, bF: 60, fA: -150, fE: -10, bA: -144, bE: -12, head: -30},
      {u: T(0.32), spin: 30, lean: 38, hy: R + 150, fT: 40, fK: 12, fF: 92, bT: 50, bK: 10, bF: 100, fA: -166, fE: -8, bA: -158, bE: -10, head: -44},
      {u: T(0.40), spin: 58, lean: 28, hy: R + 250, fT: 46, fK: 10, fF: 100, bT: 56, bK: 8, bF: 106, fA: -172, fE: -5, bA: -166, bE: -6, head: -56},
      {u: T(0.47), spin: 84, lean: 22, hy: R + 150, fT: 30, fK: 10, fF: 94, bT: 52, bK: 6, bF: 106, fA: -174, fE: -4, bA: -170, bE: -4, head: -50},
      {u: T(TC0), spin: SIN, lean: 20, hy: R - 150, fT: 4, fK: 10, fF: 84, bT: 46, bK: 4, bF: 104, fA: -174, fE: -3, bA: -170, bE: -3, head: -40},
      {u: T(TC0 + (TC1 - TC0)*0.5), spin: (SIN + SOUT)/2, lean: 2, hy: R, fT: -30, fK: 6, fF: 60, bT: 40, bK: 4, bF: 110, fA: -170, fE: -40, bA: -168, bE: -40, head: -34},
      {u: T(TC1), spin: SOUT, lean: -8, hy: R - 100, fT: 12, fK: 8, fF: 80, bT: 24, bK: 8, bF: 96, fA: -180, fE: 0, bA: -178, bE: 0, head: -30},
      {u: T(TC1 + 0.19), spin: 268, lean: -20, hy: R + 120, fT: 20, fK: 16, fF: 70, bT: 26, bK: 18, bF: 84, fA: -172, fE: -6, bA: -168, bE: -6, head: -24},
      {u: T(TC1 + 0.38), spin: 340, lean: -4, hy: R - 24, fT: -10, fK: 24, fF: 20, bT: -4, bK: 22, bF: 20, fA: -170, fE: -6, bA: -164, bE: -6, head: -10},
      {u: T(TC1 + 0.44), spin: 356, lean: 12, hy: R - 66, fT: -52, fK: 88, fF: 0, bT: -46, bK: 84, bF: 0, fA: -120, fE: -30, bA: -112, bE: -32, head: -2},
      {u: T(TC1 + 0.61), spin: 360, lean: 4, hy: R + 150, fT: 2, fK: 8, fF: 50, bT: 10, bK: 10, bF: 58, fA: -36, fE: -50, bA: 24, bE: -56, head: -8},
      {u: T(TC1 + 0.75), spin: 360, lean: 14, hy: R - 30, fT: -36, fK: 44, fF: 0, bT: 20, bK: 40, bF: 40, fA: -40, fE: -60, bA: 30, bE: -70, head: -4},
      {u: 1, spin: 360}]; }
  function raw(u){ const K = hsKeys(), A = runPose(0.083), B = runPose(0.02); Object.assign(K[0], A, {spin: 0}); Object.assign(K[K.length - 1], B, {spin: 360});
    let i = 0; while (i < K.length - 2 && u >= K[i + 1].u) i++; const k0 = K[Math.max(0, i - 1)], k1 = K[i], k2 = K[i + 1], k3 = K[Math.min(K.length - 1, i + 2)], q = (u - k1.u)/(k2.u - k1.u);
    const C = {hipF: {x: lerp(A.hipF.x, -8, sm(cl(u*6))), y: 0}, hipB: {x: lerp(A.hipB.x, 8, sm(cl(u*6))), y: 0}}; for (const c of CH) C[c] = cr(k0[c], k1[c], k2[c], k3[c], q); C.spin = u >= (TC1 + 0.61)/TV ? 360 : cl(C.spin, 0, 360);
    { const tt = u*TV, a = TC1 + 0.37, b = TC1 + 0.50; if (tt > a) { const w = sm(cl((tt - a)/(b - a))), w2 = sm(cl((tt - b)/0.14)); for (const [c, up, dn] of [['fA', -170, 8], ['fE', -6, -14], ['bA', -164, 14], ['bE', -6, -14]]) C[c] = lerp(lerp(up, dn, w), C[c], w2); } }
    return C; }
  function palm0(C){ let x = 0, y = 0; for (const [bk, side, sa, ea] of [[0, -61, C.fA, C.fE], [1, 50, C.bA, C.bE]]) { const s = rot([side, SHOULDER_Y + 13], C.lean), e = rot(jv(bk ? 'uarmB' : 'uarmA'), C.lean + sa), w = rot(jv(bk ? 'farmB' : 'farmA'), C.lean + sa + ea), wl = Math.hypot(w[0], w[1]); x += (s[0] + e[0] + w[0]*(1 + 46/wl))/2; y += (s[1] + e[1] + w[1]*(1 + 46/wl))/2; } return [x, y]; }
  function spinFor(C, x){ const p = palm0(C), r = Math.hypot(p[0], p[1]), a0 = dg(Math.atan2(p[1], p[0])), a = dg(Math.acos(cl((XP - x)/r, -1, 1))); let s = a - a0; while (s < 0) s += 360; while (s >= 360) s -= 360; return s; }
  function lowest(C){ let low = -1e9; const tst = p => { const q = rot(p, C.spin || 0); if (q[1] > low) low = q[1]; };
    for (const [bk, hx, th, kn, ft] of [[0, C.hipF.x, C.fT, C.fK, C.fF], [1, C.hipB.x, C.bT, C.bK, C.bF]]) { const k = rot(bk ? LEN.thighB : LEN.thighA, th), a = rot(bk ? LEN.shinB : LEN.shinA, th + kn), ax = hx + k[0] + a[0], ay = k[1] + a[1], h = rot(LEN.heel, ft), o = rot(LEN.toe, ft); tst([ax + h[0], ay + h[1]]); tst([ax + o[0], ay + o[1]]); tst([hx + k[0], k[1] + 40]); }
    tst(palm0(C)); const hd = rot([HEAD_FWD, NECK_Y - 215], C.lean); tst(hd); return low; }
  function init(){ if (ready || !LEN) return ready; const C = raw(TC0/TV); const p = palm0(C); RE = Math.hypot(p[0], p[1]); XC0 = TC0*VM; XP = XC0 + 0.74*RE; XC1 = XP + 0.20*RE; TC1 = XC1/VM;
    for (let n = 0; n < 3; n++) { SIN = spinFor(raw(TC0/TV), XC0); SOUT = spinFor(raw(TC1/TV), XC1); } HC0 = rot(palm0(raw(TC0/TV)), SIN)[1]; HC1 = rot(palm0(raw(TC1/TV)), SOUT)[1]; return (ready = true); }
  const par = (t, t0, t1, h0, h1, pk) => { const q = cl((t - t0)/(t1 - t0)); return lerp(h0, h1, q) + pk*4*q*(1 - q); };
  function env(tt){ const R = RL(), tL = TC1 + 0.38, tS = tL + 0.10, tR = tS + 0.26;
    if (tt < 0.04) return R - 20*sm(tt/0.04); if (tt < T_LD) return par(tt, 0.04, T_LD, R - 20, R - 40, 96); if (tt < T_TO) return R - 40 + 30*sm((tt - T_LD)/(T_TO - T_LD));
    if (tt < TC0) return par(tt, T_TO, TC0, R - 10, HC0, DIVE_PK); if (tt < TC1) return null; if (tt < tL) return par(tt, TC1, tL, HC1, R - 30, 250);
    if (tt < tS) return R - 30 - 58*Math.sin(Math.PI*(tt - tL)/(tS - tL)); if (tt < tR) return par(tt, tS, tR, R - 30, R - 26, 160);
    const q = cl((tt - tR)/(TV - tR)); return R - 26 - 22*Math.sin(Math.PI*q) + 26*q; }
  const xOf = tt => tt*VM + BOOST*sm(cl((tt - TC1)/0.30));
  function poseOnce(tt){ const x = xOf(tt), u = cl(tt/TV), C = raw(u), cw = sm(cl((x - XC0 + 110)/110))*(1 - sm(cl((x - XC1)/110)));
    if (cw > 0) { const s = spinFor(C, cl(x, XP - RE*0.985, XP + RE*0.985)); let d = s - C.spin; while (d > 180) d -= 360; while (d < -180) d += 360; C.spin = C.spin + d*cw; }
    const e = env(tt); C.hy = e === null ? rot(palm0(C), C.spin)[1] : e;
    const sw = sm(cl((tt - T_LD + 0.035)/0.035))*(1 - sm(cl((tt - T_TO)/0.03))); if (sw > 0) C.hy = lerp(C.hy, lowest(C), sw); return C; }
  const TAPS = [[-0.036, 1], [-0.018, 2], [0, 3], [0.018, 2], [0.036, 1]], NUM = CH.concat(['hx', 'bx']);
  function at(tt){   /* the handspring at time tt from its start (beyond its end: running on) */
    if (tt < 0 || tt > TV) { const x = tt < 0 ? tt*SPEED : TV*VM + BOOST + (tt - TV)*SPEED; return {C: Object.assign(runPose(tt < 0 ? 0.083 + tt/0.36 : 0.02 + (tt - TV)/0.36), {spin: 0}), x, face: 'h_neutral'}; }
    const acc = {}; let ws = 0; for (const [d, w] of TAPS) { const C = poseOnce(cl(tt + d, 0, TV)); C.hx = C.hipF.x; C.bx = C.hipB.x; for (const c of NUM) acc[c] = (acc[c] || 0) + C[c]*w; ws += w; }
    const C = {}; for (const c of NUM) C[c] = acc[c]/ws; C.hipF = {x: C.hx, y: 0}; C.hipB = {x: C.bx, y: 0}; const low = lowest(C); if (low > C.hy) C.hy = low;
    return {C, x: xOf(tt), face: tt/TV > 0.06 && tt/TV < 0.92 ? 'h_fierce' : 'h_neutral'}; }
  function mixC(A, B, w){ const C = {}; for (const c of CH) C[c] = lerp(A[c] ?? 0, B[c] ?? 0, w); C.hipF = {x: lerp(A.hipF.x, B.hipF.x, w), y: 0}; C.hipB = {x: lerp(A.hipB.x, B.hipB.x, w), y: 0}; return C; }
  /* ---- the skating pictures: where his body axis sits (picture px), where his shoes stand on the deck, and the puppet in the same pose ---- */
  const AX = {st: [[183, 440], [195, 162]], p0: [[140, 430], [165, 150]], c1: [[200, 365], [214, 142]], c2: [[240, 330], [305, 130]],
    p1: [[210, 420], [275, 150]], p2: [[300, 380], [385, 135]], p3: [[335, 372], [444, 142]], p4: [[290, 370], [385, 135]], p5: [[180, 390], [245, 140]], p6: [[190, 390], [245, 140]]};
  const DECK = {st: 887, p0: 885, c1: 748, c2: 525, p1: 785, p2: 715, p3: 706, p4: 700, p5: 750, p6: 755};
  const PUSH_DN = {fT: -28, fK: 40, fF: 0, bT: 60, bK: 8, bF: 74, fA: -40, fE: -70, bA: 50, bE: -40, head: -14}, PUSH_UP = {fT: -28, fK: 40, fF: 0, bT: 40, bK: 96, bF: 120, fA: -40, fE: -70, bA: 50, bE: -40, head: -14};
  const MP = {st: {fT: -4, fK: 6, fF: 0, bT: 4, bK: 6, bF: 0, fA: 6, fE: -12, bA: -4, bE: -12, head: 0}, p0: {fT: -4, fK: 6, fF: 0, bT: 4, bK: 6, bF: 0, fA: 6, fE: -12, bA: -4, bE: -12, head: 0},
    c1: {fT: -30, fK: 50, fF: 0, bT: -20, bK: 44, bF: 0, fA: 10, fE: -20, bA: -20, bE: -20, head: 0}, c2: {fT: -70, fK: 110, fF: 0, bT: -62, bK: 104, bF: 0, fA: -20, fE: -30, bA: -40, bE: -30, head: 0},
    p1: PUSH_DN, p2: PUSH_DN, p3: PUSH_DN, p6: PUSH_DN, p4: PUSH_UP, p5: PUSH_UP};
  const NECK_PT = [8, -215], PUP_AX = dg(Math.atan2(NECK_PT[0], -NECK_PT[1])), SK_R = () => SK_K/CHAR_SCALE;
  function frontLow(C){ return footLow(C.hipF.x, 0, C.fT, C.fK, C.fF - C.fT - C.fK, false).low; }
  function matched(k){ const P = SKP[k], A = AX[k]; if (!P || !A || P.ax == null) return null; const R = SK_R(), left = -P.ax*R + (P.kind === 'gside' ? 15/CHAR_SCALE : 0), top = 7/CHAR_SCALE - P.h*R;
    const lean = dg(Math.atan2(A[1][0] - A[0][0], A[0][1] - A[1][1])) - PUP_AX, C = Object.assign({hipF: {x: -10, y: 0}, hipB: {x: 10, y: 0}, spin: 0, lean}, MP[k] || MP.st), n = rot(NECK_PT, lean);
    if (k !== 'st' && k !== 'p0') {   /* pushing and crouched: feet on the deck where his shoes were, neck where the picture's neck is, at the size that does both */
      const deck = -(top + DECK[k]*R), L = frontLow(C), nkX = left + A[1][0]*R, nkH = -(top + A[1][1]*R), sc = cl((nkH - deck)/(L - n[1]), 0.6, 1); C.hy = deck/sc + L; return {C, off: nkX - sc*n[0], sc}; }
    const mx = left + (A[0][0] + A[1][0])/2*R, my = top + (A[0][1] + A[1][1])/2*R, m = rot([NECK_PT[0]/2, NECK_PT[1]/2], lean); C.hy = Math.max(-(my - m[1]), lowest(C)); return {C, off: mx - m[0], sc: 1}; }
  /* ---- running it ---- */
  let H = null, air = {on: false, pk: 0}, topDone = null;
  function room(kind){ if (S.face !== 1 || CHS.on || BOSS.on || (L && L.tutorial) || S.over || S.end || S.zip || S.combo || S.lamp || S.lampFly || S.bubble || S.drop) return false;
    const D = kind === 'top' ? 1100 : 1000;   /* Nov 30: only the stretch the handspring itself covers has to be clear (it was asking for a whole screen, which almost never happens) */
    try { if (window.__VLT.list.some(o => !o.done && o.x > S.x - 60 && o.x < S.x + D + 220)) return false; } catch (_) {}
    const p = S.plat; if (p) return p.type === 'static' && !p.sink && !p.blink && !p.rail && !p.saw && (!p.st || p.st === 'idle') && Math.abs(p.dx || 0) < 0.5 && p.x + pHW(p) >= S.x + D + 20;   /* on a slab: a still one, long enough */
    if (gaps.some(g => g.x1 > S.x - 40 && g.x0 < S.x + D + 80)) return false;
    for (let x = S.x; x <= S.x + D + 80; x += 80) if (!solidAt(x)) return false; return true; }
  function start(kind, k, v0){ if (!window.__FT || !init()) return false; const tt0 = kind === 'top' ? 0 : T_LD, rate = cl(Math.abs(v0 || 470)/((VM*CHAR_SCALE)*0.9), 0.85, 1.35);
    let entry = null; if (kind === 'bail') entry = matched(k) || matched('st'); else if (kind === 'land') entry = {C: Object.assign({hipF: {x: -10, y: 0}, hipB: {x: 10, y: 0}, spin: 0, head: 0}, {fT: -12, fK: 26, fF: 50, bT: -2, bK: 32, bF: 56, fA: 14, fE: -3, bA: 22, bE: -3, lean: -5}), off: 0, sc: 1};
    if (entry && kind === 'land') entry.C.hy = lowest(entry.C);
    if (kind === 'top') entry = {C: runPose(S.phase || 0.083), off: 0, sc: 1};
    H = {kind, t: 0, tt0, rate, v0: Math.abs(v0 || 470), x0: S.x, y0: S.fy || 0, entry, TB: kind === 'bail' ? 0.12 : kind === 'land' ? 0.07 : 0.1, A0: null}; if (window.__NEW) { H.rate *= 1.5; H.TB /= 1.5; }   /* Nov 30 test version: 150% speed (picked on the Handspring sounds page) */
    H.A0 = at(tt0); H.tHand = H.TB + Math.max(0, TC0 - tt0)/H.rate; H.C = (entry || H.A0).C; H.off = entry ? entry.off || 0 : 0; H.sc = entry && entry.sc || 1; H.face = 'h_fierce'; S.hs = H; S.vault = null; S.atk = 0; S.combo = null; S.ff = false; return true; }
  function tick(dt){ if (!window.__FT) { S.hs = H = null; return; }
    if (!H && !S.hs) {   /* watching for the big landing and for the first time at top speed */
      if (window.__NEW && air.on && !S.gnd && !S.vault && !S.skate && S.vy > 0 && !air.pole && !air.atk && !air.rollTry && S.y - air.pk > 120 && !S.lamp && !S.lampFly && !S.zip && !S.combo && !attackQueued && !((S.atk || 0) > 0)) {   /* Dec 1 (editor version): the dive roll lands a big drop: it starts about a third of a second before touchdown */
        const h = -S.y, g = 2300, tLand = (-S.vy + Math.sqrt(S.vy*S.vy + 2*g*Math.max(0, h)))/g, drop = h + (S.y - air.pk);
        const why = (S.bncT ?? -9) >= (air.t0 ?? 0) - 0.15 ? drop > 270 : air.zip ? drop > 200 : (air.f0 ?? 0) < -150 && drop > 300;   /* off a bouncer, off a zip line, or down from somewhere high onto the street */
        const early = !!window.__NEW && !air.rollE;   /* Dec 2 (editor version): first try much earlier (0.62 s out) so he leans forward with his arms out early in the arc; if there's no room then, one more try at the old point */
        if (why && early && tLand < 0.62) { air.rollE = true; if (h > 0 && roll('land', null, Math.abs(S.vx))) { air.on = false; return; } }
        else if (tLand < 0.36 && why) { air.rollTry = true; if (h > 0 && roll('land', null, Math.abs(S.vx))) { air.on = false; return; } } }
      if (window.__NEW) { const dn = !!keys.duck; if (dn && !air.dn && S.gnd && !S.skate && !S.vault && !S.zip && !S.combo && !S.lamp && !BOSS.on && S.vx > 250 && S.t - (air.lastRoll ?? -9) > 0.5 && !((S.atk || 0) > 0)) { if (roll('dodge', null, S.vx)) { air.lastRoll = S.t; air.dn = dn; return; } } air.dn = dn; }   /* Dec 1 (editor version): ▼ at full speed = the dodge roll */
      if (!S.gnd && !S.vault && !S.skate) { if (!air.on) { air.on = true; air.pk = S.y; air.atk = false; air.rollTry = false; air.rollE = false; air.zip = false; air.f0 = S.fy || 0; air.t0 = S.t; air.pole = false; } air.pk = Math.min(air.pk, S.y); if (S.lampFly || S.lamp) air.pole = true; if (S.zip) air.zip = true; if (attackQueued || (S.atk || 0) > 0) air.atk = true; }   /* Nov 30: an attack tapped on the way down wins over the landing handspring */
      else if (air.on) { air.on = false; const drop = S.y - air.pk; if (!window.__NEW && S.gnd && !S.skate && !S.vault && drop > 270 && S.vx > 120 && !(window.__NEW && (air.atk || attackQueued || (S.atk || 0) > 0)) && !(window.__NEW && !air.pole && (S.bncT ?? -9) >= (air.t0 ?? 0) - 0.15) && room('land'))   /* Nov 30 test version: never after a bounce: it broke bounce chains */ start('land', null, Math.abs(S.vx)); }
      if (!H) { let lv = 0; try { lv = window.__VLT.lv; } catch (_) {} if (topDone !== L) { if (!window.__NEW && lv >= 5 && S.gnd && !S.skate && !S.vault && S.vx > 120 && !(window.__NEW && (attackQueued || (S.atk || 0) > 0)) && room('top')) { topDone = L; start('top', null, Math.abs(S.vx)); } } }
      return; }
    if (S.hs !== H || S.over || S.end || S.zip || S.combo || S.bubble || S.drop || S.skate || (window.__NEW && (S.lamp || S.lampFly))) { S.hs = H = null; return; }
    if (H.dr) { rollTick(dt); return; }   /* Dec 1 (editor version): the dive roll */   /* Dec 1 (editor version): a pole takes over from a handspring */
    H.t += dt; let C, off = 0, x;
    if (H.t < H.TB) { const q = sm(H.t/H.TB), E = H.entry || {C: H.A0.C, off: 0}; C = mixC(E.C, H.A0.C, q); off = lerp(E.off || 0, 0, q); x = H.x0 + H.v0*H.t; H.face = 'h_fierce'; }
    else { const tt = H.tt0 + (H.t - H.TB)*H.rate; if (!H.sH && tt >= TC0) { H.sH = 1; psn('hsHand'); } if (!H.sP && tt >= 0.70) { H.sP = 1; psn('hsPush'); }   /* Nov 30 test version: hands plant = Blocking Arm With Hand (#321810), push off = Swish 5 (#395368) */ if (tt >= TV + 0.12) { S.hs = H = null; S.gnd = true; S.y = S.fy || 0; S.vy = 0; S.ab = 0; S.phase = ((0.02 + (tt - TV)/0.36) % 1 + 1) % 1; return; }
      const Q = at(tt); C = Q.C; H.face = Q.face; x = H.x0 + H.v0*H.TB + (Q.x - H.A0.x)*CHAR_SCALE; }
    const sc0 = H.entry && H.entry.sc || 1; H.sc = sc0 >= 1 ? 1 : lerp(sc0, 1, sm(cl(H.t/Math.max(0.05, H.tHand))));
    H.C = C; H.off = off; if (window.__NEW) { const vC = H.px == null ? Math.max(60, S.vx || 0) : Math.max(60, (x - H.px)/Math.max(dt, 1e-3)); H.px = x; S.vx = vC; S.x = x; S.ownX = 1; } else { S.vx = Math.max(60, (x - S.x)/Math.max(dt, 1e-3)); S.x = x; }   /* Dec 1 (13:10, editor version): same zig-zag fix as the roll: he sits exactly on the flip's path, and the main loop doesn't step him again this frame (S.ownX) */ if (H.tgt) { S.inv = Math.max(S.inv || 0, 0.3); const d = H.tgt; if (!H.ko && x >= d.x - (d.lunge || 0) - 30) { H.ko = 1; hsKO(d); } }   /* Dec 1 (editor version): the attack handspring takes out its enemy as he passes over it, and nothing can hurt him mid-flip */ S.vy = 0; S.y = H.y0; S.gnd = false; S.face = 1; S.inv = Math.max(S.inv || 0, 0.08); S.hurt = 0;
    jumpQueued = false; attackQueued = false; }
  function draw(sx){ const C = H && H.C; if (!C) return false; USE_FIST = false; let done = false; try { done = rollBlur(sx); } catch (_) {} if (!done) body(C, sx); return true; }
  /* Dec 1 (editor version, 12:35): MOTION BLUR on the pole roll, a smooth "painted" smear (the user disliked visible ghost copies). He's drawn once onto a hidden
     canvas, then that image is stamped many times, each turned back a hair along his spin and slid back a hair along his path, so faintly and so close together
     (1-2 px) that the stamps melt into one soft streak, like a long-exposure photo; his crisp body goes on top. The smear's length follows his speed: longest at
     the dive, gone by the time he's slowed to running speed. No ctx.filter (older iPhones can't blur a canvas). */
  let SMC = null;
  function rollBlur(sx){ const R = H.dr; if (!window.__NEW || !R || R.kind !== 'pole' || R.t <= 0) return false;
    if (R.t < R.tH) return false;   /* Dec 1 (13:00): no smear in the air (the dive); it starts when his hands hit and he balls up */
    const s = cl((R.t - R.tH)/Math.max(0.1, (R.TV - 0.12) - R.tH)), k = 0.62*sm(cl((R.t - R.tH)/0.07))*Math.pow(1 - s, 1.35); if (k < 0.012) return false;   /* fades by time across the whole roll (not by speed), a long soft tail; 0.62 = less intense overall */
    const C = H.C, W0 = 0.05, tb = Math.max(0, R.t - W0), Cb = dPose(R, tb), arc = rad(Math.min(30, Math.max(0, C.spin - Cb.spin)))*Math.sqrt(k), CS = CHAR_SCALE, M = ctx.getTransform();
    const zx = Math.hypot(M.a, M.b), slide = (dX(R, R.t) - dX(R, tb))*CS*zx*Math.sqrt(k);
    const lx = sx + (H.off || 0)*CS, ly = GROUND_Y + H.y0 + RISE_Y + (DPIV - C.hy)*CS, px = M.a*lx + M.c*ly + M.e, py = M.b*lx + M.d*ly + M.f;   /* the roll's pivot, in screen pixels */
    const cvs = ctx.canvas; if (!SMC || SMC.width !== cvs.width || SMC.height !== cvs.height) { SMC = document.createElement('canvas'); SMC.width = cvs.width; SMC.height = cvs.height; }
    const r = Math.ceil(1000*CS*zx), x0 = Math.max(0, Math.floor(px - r)), y0 = Math.max(0, Math.floor(py - r)), w = Math.min(cvs.width - x0, 2*r), h = Math.min(cvs.height - y0, 2*r); if (w <= 0 || h <= 0) return false;
    const c2 = SMC.getContext('2d'), main = ctx; c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(x0, y0, w, h); c2.setTransform(M.a, M.b, M.c, M.d, M.e, M.f); c2.globalAlpha = 1;
    ctx = c2; try { body(C, sx); } finally { ctx = main; }
    const N = 32, a0 = ctx.globalAlpha; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = N; i >= 1; i--) { const q = i/N; ctx.globalAlpha = a0*0.2*k*Math.pow(1 - q, 1.2);   /* solid next to him, fading out along the tail */
      ctx.save(); ctx.translate(px - slide*q, py); ctx.rotate(-arc*q); ctx.translate(-px, -py); ctx.drawImage(SMC, x0, y0, w, h, x0, y0, w, h); ctx.restore(); }
    ctx.globalAlpha = a0*(1 - 0.3*k); ctx.drawImage(SMC, x0, y0, w, h, x0, y0, w, h);   /* his body on top, a little see-through at top speed so the smear reads through him (one image, so his limbs never show through each other) */
    ctx.restore(); ctx.globalAlpha = a0; return true; }
  function body(C, sx){ ctx.save(); try { ctx.translate(sx + (H.off || 0)*CHAR_SCALE, GROUND_Y + H.y0 + RISE_Y); ctx.scale(CHAR_SCALE*(H.sc || 1), CHAR_SCALE*(H.sc || 1)); ctx.translate(0, -C.hy); if (C.spin) { if (H.dr) { ctx.translate(0, DPIV); ctx.rotate(rad(C.spin)); ctx.translate(0, -DPIV); } else ctx.rotate(rad(C.spin)); }
      ctx.save(); ctx.rotate(rad(C.lean)); arm(50, C.bA, C.bE, true, 0); ctx.restore();
      ctx.save(); ctx.translate(C.hipB.x, 0); legAt(C.bT, C.bK, C.bF - C.bT - C.bK, true); ctx.restore();
      ctx.save(); ctx.translate(C.hipF.x, 0); legAt(C.fT, C.fK, C.fF - C.fT - C.fK, false); ctx.restore();
      ctx.save(); ctx.rotate(rad(C.lean)); ctx.save(); ctx.translate(0, SHOULDER_Y - 30); piece('torso', P.torso); ctx.restore();
      const fk = H.face && P[H.face] ? H.face : 'h_neutral'; ctx.save(); ctx.translate(HEAD_FWD, NECK_Y + 22); ctx.rotate(rad(C.head)); piece(fk, P[fk]); ctx.restore();
      arm(-61, C.fA, C.fE, false, 0); ctx.restore(); } finally { ctx.restore(); } }
  /* Dec 1 (editor version): every 5th attack on foot is a forward handspring at the enemy in front (never at a trash golem). Returns false if there's no room, so a normal attack happens instead */
  function attack(d){ if (!window.__NEW || !room('top')) return false; if (!start('top', null, Math.max(470, Math.abs(S.vx)))) return false; H.tgt = d || null; S.hs = H; return true; }
  function hsKO(d){ if (!d || d.type === 'golem' || d.type === 'scam' || d.turret || ['dead', 'ash', 'down', 'held', 'shat', 'pop'].includes(d.state)) return;
    d.blue = true; if (d.type === 'imp') impSplat(d); else if (d.type === 'pel') pelBurst(d); else if (d.type === 'gate' && typeof gateFlatten === 'function' && d.state !== 'flat') gateFlatten(d); else { d.hp = 1; hitDemon(d); } }
  /* ===== Dec 1 (editor version, approved on the motion test page): DIVE ROLL. The landing for a high bounce, and the way he comes off a skateboard bail.
     He dives forward, hands meet the ground, chin tucks, knees snap up and he rolls over his back in a ball, then comes up onto his feet straight into his run.
     It runs inside this handspring module (S.hs = the roll, H.dr = true) so everything that already waits for a handspring waits for the roll too. ===== */
  const DPIV = -105, DCH = ['spin', 'lean', 'fT', 'fK', 'fF', 'bT', 'bK', 'bF', 'fA', 'fE', 'bA', 'bE', 'head'], DTAPS = [[-0.03, 1], [-0.015, 2], [0, 3], [0.015, 2], [0.03, 1]];
  const D_LAND = {lean: 6, fT: -14, fK: 30, fF: 28, bT: -2, bK: 36, bF: 22, fA: 18, fE: -6, bA: 26, bE: -6, head: -6};
  let DTW = 70, DHD = null;
  function dInit(){ if (DHD) return; try { DTW = img.torso.width*P.torso.s/2*0.82; const h = img.h_neutral, hw = h.width*P.h_neutral.s, hh = h.height*P.h_neutral.s; DHD = {cx: (0.5 - P.h_neutral.pv[0])*hw, cy: (0.5 - P.h_neutral.pv[1])*hh, rx: hw*0.40, ry: hh*0.42}; } catch (_) { DHD = {cx: 0, cy: -110, rx: 95, ry: 110}; } }
  function dOutline(C){ const pts = [];
    for (const [bk, hx, th, kn, ft] of [[0, C.hipF.x, C.fT, C.fK, C.fF], [1, C.hipB.x, C.bT, C.bK, C.bF]]) { const k = rot(bk ? LEN.thighB : LEN.thighA, th), a = rot(bk ? LEN.shinB : LEN.shinA, th + kn), ax = hx + k[0] + a[0], ay = k[1] + a[1], h = rot(LEN.heel, ft), o = rot(LEN.toe, ft);
      pts.push([ax + h[0], ay + h[1]], [ax + o[0], ay + o[1]]); for (let r = 0; r < 6; r++) { const q = rot([0, 40], r*60); pts.push([hx + k[0] + q[0], k[1] + q[1]]); } pts.push([hx + k[0] + a[0]*0.5, k[1] + a[1]*0.5]); }
    for (const [bk, side, sa, ea] of [[0, -61, C.fA, C.fE], [1, 50, C.bA, C.bE]]) { const s = rot([side, SHOULDER_Y + 13], C.lean), e = rot(jv(bk ? 'uarmB' : 'uarmA'), C.lean + sa), w = rot(jv(bk ? 'farmB' : 'farmA'), C.lean + sa + ea), wl = Math.hypot(w[0], w[1]);
      pts.push([s[0] + e[0] + w[0]*(1 + 40/wl), s[1] + e[1] + w[1]*(1 + 40/wl)], [s[0] + e[0], s[1] + e[1]]); }
    for (let i = 0; i <= 6; i++) { const y = lerp(10, SHOULDER_Y - 20, i/6); pts.push(rot([-DTW, y], C.lean), rot([DTW, y], C.lean)); }
    for (let i = 0; i < 12; i++) { const a = i*Math.PI/6, hp = rot([DHD.cx + DHD.rx*Math.cos(a), DHD.cy + DHD.ry*Math.sin(a)], C.head); pts.push(rot([HEAD_FWD + hp[0], NECK_Y + 22 + hp[1]], C.lean)); }
    return pts; }
  function dLow(C){ let low = -1e9; for (const p of dOutline(C)) { const q = rot([p[0], p[1] - DPIV], C.spin || 0), y = q[1] + DPIV; if (y > low) low = y; } return low; }
  function dArmIK(C, side, back, tx, ty){ const e = jv(back ? 'uarmB' : 'uarmA'), w = jv(back ? 'farmB' : 'farmA'), l1 = Math.hypot(e[0], e[1]), l2 = Math.hypot(w[0], w[1]) + 30, ae = dg(Math.atan2(e[1], e[0])), aw = dg(Math.atan2(w[1], w[0]));
    const sh = rot([side, SHOULDER_Y + 13], C.lean), dx = tx - sh[0], dy = ty - sh[1], d = Math.min(l1 + l2 - 2, Math.max(Math.abs(l1 - l2) + 2, Math.hypot(dx, dy))), base = dg(Math.atan2(dy, dx));
    const a1 = dg(Math.acos(cl((l1*l1 + d*d - l2*l2)/(2*l1*d), -1, 1))), a2 = dg(Math.acos(cl((l1*l1 + l2*l2 - d*d)/(2*l1*l2), -1, 1))), th1 = base - a1, th2 = th1 + (180 - a2);
    const shA = th1 - ae - C.lean; return [shA, th2 - aw - C.lean - shA]; }
  function dKeys(R){ const H = R.tH;
    const dive = R.early ? [   /* Dec 2 (editor version): early lean: arms reach out within ~0.15 s, then he tips forward steadily all the way to the hands */
      {u: Math.min(0.15, H*0.28), spin: 12, lean: 12, fT: -6, fK: 30, fF: 40, bT: 10, bK: 34, bF: 46, fA: -92, fE: -16, bA: -82, bE: -20, head: -8},
      {u: H*0.62, spin: 36, lean: 14, fT: 4, fK: 22, fF: 56, bT: 18, bK: 24, bF: 64, fA: -112, fE: -12, bA: -104, bE: -14, head: -8},
      {u: H - 0.13, spin: 62, lean: 14, fT: 14, fK: 14, fF: 70, bT: 24, bK: 18, bF: 80, fA: -126, fE: -10, bA: -118, bE: -12, head: -6}]
      : H >= 0.3 ? [{u: H*0.45, spin: 8, lean: 14, fT: -4, fK: 26, fF: 40, bT: 12, bK: 30, bF: 46, fA: -70, fE: -20, bA: -60, bE: -24, head: -10},
      {u: H - 0.16, spin: 62, lean: 14, fT: 14, fK: 14, fF: 70, bT: 24, bK: 18, bF: 80, fA: -126, fE: -10, bA: -118, bE: -12, head: -6}]
      : [{u: H*0.55, spin: 48, lean: 18, fT: -10, fK: 40, fF: 50, bT: 30, bK: 20, bF: 80, fA: -116, fE: -14, bA: -108, bE: -16, head: -6}];   /* the dodge: a quick low dive straight out of his stride */
    return [{u: 0, spin: 0, ...R.start}, ...dive,
      {u: H, spin: 94, lean: 22, fT: 6, fK: 24, fF: 70, bT: 18, bK: 30, bF: 80, fA: -122, fE: -18, bA: -114, bE: -20, head: 34},
      {u: H + 0.07, spin: 116, lean: 50, fT: -60, fK: 96, fF: 60, bT: -44, bK: 100, bF: 66, fA: -112, fE: -30, bA: -104, bE: -34, head: 78},
      {u: H + 0.15, spin: 168, lean: 50, fT: -112, fK: 138, fF: 30, bT: -100, bK: 134, bF: 36, fA: -60, fE: -80, bA: -52, bE: -84, head: 74},
      {u: H + 0.24, spin: 236, lean: 36, fT: -134, fK: 150, fF: 14, bT: -124, bK: 148, bF: 18, fA: -40, fE: -80, bA: -34, bE: -84, head: 52},
      {u: H + 0.34, spin: 300, lean: 34, fT: -132, fK: 150, fF: 10, bT: -122, bK: 148, bF: 14, fA: -40, fE: -80, bA: -34, bE: -84, head: 40},
      {u: H + 0.43, spin: 348, lean: 40, fT: -124, fK: 148, fF: 0, bT: -114, bK: 146, bF: 4, fA: -50, fE: -60, bA: -30, bE: -70, head: 16},
      {u: H + 0.51, spin: 372, lean: 34, fT: -104, fK: 132, fF: 0, bT: -86, bK: 120, bF: 0, fA: -70, fE: -40, bA: 16, bE: -60, head: -4},
      {u: H + 0.64, spin: 360, ...runPose(0.70)}]; }
  /* Dec 1 (editor version, 11:34): MULTI-ROLL for the pole throw. R.n extra full spins are slipped into the tuck (at tH + 0.24, deep in the ball):
     for R.E seconds the tucked pose holds while the spin keeps turning, slowing as he slows (spin rate wA to wB), then the roll finishes as usual. */
  const dC = (R, tt) => R.gs && tt > R.tH ? R.tH + (tt - R.tH)*R.gs : tt;   /* Dec 2 (editor version): the ground part of the landing roll runs R.gs times faster */
  function dWarp(R, tt){ if (!R.E) return [tt, 0]; const tI = R.tH + 0.24; if (tt <= tI) return [tt, 0]; if (tt >= tI + R.E) return [tt - R.E, 360*R.n];
    const s = (tt - tI)/R.E; return [tI, 360*R.n*(R.wA*s + (R.wB - R.wA)*s*s/2)/((R.wA + R.wB)/2)]; }
  function dRaw(R, tt0){ const [tt, ex] = dWarp(R, dC(R, tt0)); const K = R.K; let i = 0; while (i < K.length - 2 && tt >= K[i + 1].u) i++; const k0 = K[Math.max(0, i - 1)], k1 = K[i], k2 = K[i + 1], k3 = K[Math.min(K.length - 1, i + 2)], q = cl((tt - k1.u)/(k2.u - k1.u));
    const C = {hipF: {x: -8, y: 0}, hipB: {x: 8, y: 0}}; for (const c of DCH) C[c] = cr(k0[c], k1[c], k2[c], k3[c], q); C.spin = cl(C.spin, 0, 380) + ex;
    const w = sm(cl((tt - (R.tH + 0.51))/0.13)); if (w > 0) { const P0 = runPose(0.70); for (const c of DCH) if (c !== 'spin') C[c] = lerp(C[c], P0[c], w); C.hipF.x = lerp(-8, P0.hipF.x, w); C.hipB.x = lerp(8, P0.hipB.x, w); }
    { const H = R.tH, ww = sm(cl((tt - H - 0.08)/0.09))*(1 - sm(cl((tt - H - 0.38)/0.08))); if (ww > 0) for (const [bk, side, ka, kb] of [[0, -61, 'fA', 'fE'], [1, 50, 'bA', 'bE']]) {   /* hands hold his shins in the ball */
        const hx = bk ? C.hipB.x : C.hipF.x, th = bk ? C.bT : C.fT, kn = bk ? C.bK : C.fK, k = rot(bk ? LEN.thighB : LEN.thighA, th), a = rot(bk ? LEN.shinB : LEN.shinA, th + kn), [sA, eA] = dArmIK(C, side, bk, hx + k[0] + a[0]*0.45 + 18, k[1] + a[1]*0.45);
        const nm = v => { while (v > 180) v -= 360; while (v < -180) v += 360; return v; }; C[ka] += nm(sA - C[ka])*ww; C[kb] += nm(eA - C[kb])*ww; } }
    return C; }
  const dAir = (R, tt) => R.h0 + R.vy0*tt - 0.5*R.g*tt*tt;
  function dHy1(R, tt){ const C = dRaw(R, tt), low = dLow(C); if (tt < R.tH) return Math.max(dAir(R, tt), low); const tb = dWarp(R, dC(R, tt))[0]; return lerp(low, RL(), sm(cl((tb - (R.tH + 0.55))/0.09))); }
  function dPose(R, tt){ tt = cl(tt, 0, R.TV); const C = dRaw(R, tt); let hs = 0, ws = 0; for (const [d, w] of DTAPS) { hs += dHy1(R, cl(tt + d, 0, R.TV))*w; ws += w; } C.hy = Math.max(hs/ws, dLow(C)); return C; }
  function dBuild(R){ R.K = dKeys(R); R.TV = R.tH + (0.64 + (R.E || 0))/(R.gs || 1); const HC = dLow(dRaw(R, R.tH)); R.g = Math.max(400, 2*(R.h0 - HC + R.vy0*R.tH)/(R.tH*R.tH));
    const dt = 1/240; R.XT = [0]; let x = 0, prev = dPose(R, 0); for (let t = dt; t <= R.TV + 1e-9; t += dt) { const C = dPose(R, t); let v = R.V;   /* on the ground his travel follows the roll, so he rolls instead of sliding */
      const pc = dC(R, t); if (pc > R.tH && pc < R.tH + 0.46) v = lerp(R.V, cl((C.hy - DPIV)*rad(C.spin - prev.spin)/dt, R.V*0.7, R.V*1.15), sm(cl((pc - R.tH)/0.06)));
      if (pc >= R.tH + 0.46) v = lerp(v, R.VE, sm(cl((pc - R.tH - 0.46)/0.2)));
      if (R.kind === 'pole') v = t < R.tH ? R.V : R.VE + (R.V - R.VE)*(1 - sm(cl((t - R.tH)/(R.TV - R.tH))));   /* the pole roll: the throw's speed fades across all the rolls down to running speed */
      x += v*dt; R.XT.push(x); prev = C; } R.XDT = dt; }
  const dX = (R, tt) => { if (tt >= R.TV) return R.XT[R.XT.length - 1] + (tt - R.TV)*R.VE; const f = Math.max(0, tt)/R.XDT, i = Math.floor(f); return lerp(R.XT[i], R.XT[Math.min(R.XT.length - 1, i + 1)], f - i); };
  /* clear street for the whole roll: no crater, slab, vault object, bouncer, pole, furniture or rail on the way */
  function rollRoom(x0, len, chase, tight){ if (S.face !== 1 || (CHS.on && !chase) || BOSS.on || (L && L.tutorial) || S.over || S.end || S.zip || S.combo || S.lamp || S.bubble || S.drop) return false;
    /* Dec 2 (editor version): 'tight' (the landing roll) only keeps out of what he'd really reach: roll end + 60, a vault object still needs 200 px of run-up after it, a crater 140 px, a bouncer just 40 (running onto one is fine) */
    const x1 = x0 + len + (tight ? 60 : 120); try { if (window.__VLT.list.some(o => !o.done && o.x > x0 - 60 && o.x < x1 + (tight ? 200 : 220))) return false; } catch (_) {}
    if (gaps.some(g => g.x1 > x0 - 40 && g.x0 < x1 + (tight ? 140 : 80))) return false; if (BNC.some(b => b.x > x0 - 40 && b.x < x1 + (tight ? 40 : 160))) return false; if (LAMPS.some(l => l.x > x0 - 40 && l.x < x1 + 60)) return false;
    if (FURN.some(q => q.x + q.hw > x0 && q.x - q.hw < x1)) return false;
    for (let x = x0; x <= x1; x += 60) if (!solidAt(x)) return false; return true; }
  /* kind 'land': called while he's falling from a high bounce, about a third of a second before he'd touch down. kind 'bail': knocked off the board (k = the skating picture he was in) */
  function roll(kind, k, v0){ if (!window.__NEW || !window.__FT || !LEN) return false; dInit(); const CS = CHAR_SCALE;
    const V = cl(Math.abs(v0 || 470), 300, kind === 'pole' ? 2600 : 760)/CS, R = {kind, V, VE: V, t: 0};
    if (kind === 'pole') { const vE = cl(Math.abs(k || 470), 300, 900); R.VE = vE/CS; R.n = cl(Math.round((Math.abs(v0 || 0) - vE)/450), 1, 3); R.wA = Math.max(1, V*CS/vE); R.wB = 1; R.E = R.n*0.34*2/(1 + R.wA); }   /* (k carries the speed to come out at; extra spins by how much there is to lose; each extra spin ~0.34 s at running pace, quicker while he's still fast) */
    let entry = null;
    if (kind === 'bail') { entry = matched(k) || matched('st'); if (!entry) return false; Object.assign(R, {start: Object.assign({}, D_LAND, {lean: entry.C.lean, fT: entry.C.fT, fK: entry.C.fK, fF: entry.C.fF, bT: entry.C.bT, bK: entry.C.bK, bF: entry.C.bF, fA: entry.C.fA, fE: entry.C.fE, bA: entry.C.bA, bE: entry.C.bE, head: entry.C.head}), h0: entry.C.hy + 20, vy0: 900, tH: 0.50}); R.V = Math.max(R.V, 2500); }
    else if (kind === 'dodge') { const P0 = runPose(S.phase || 0); Object.assign(R, {start: {lean: P0.lean, fT: P0.fT, fK: P0.fK, fF: P0.fF, bT: P0.bT, bK: P0.bK, bF: P0.bF, fA: P0.fA, fE: P0.fE, bA: P0.bA, bE: P0.bE, head: P0.head}, h0: RL(), vy0: 300, tH: 0.22}); }
    else { const h = Math.max(0, -S.y)/CS, vUp = -S.vy/CS, gP = 2300/CS, HC = 360;   /* real gravity: when do his hips get down to hands-on-the-ground height */
      const a = 0.5*gP, b = -vUp, c = HC - RL() - h, tHit = (-b + Math.sqrt(Math.max(0, b*b - 4*a*c)))/(2*a); Object.assign(R, {start: Object.assign({}, D_LAND), h0: RL() + h, vy0: vUp, tH: cl(tHit, 0.30, window.__NEW ? 0.70 : 0.42)}); if (window.__NEW) { R.gs = 1.2; if (R.tH > 0.42) R.early = true; } }
    dBuild(R); let len = dX(R, R.TV)*CS;
    if (kind === 'land') {   /* Dec 2 (editor version): not enough clear street for the full roll? try a shorter, slower tuck-and-roll (75%, then 60% of the speed) before giving up */
      const ax = () => R.early ? dX(R, Math.max(0, R.tH - 0.3))*CS : 0;   /* Dec 2 (editor version): an early start spends longer high in the air, so the street check starts where he's low enough to touch things */
      let ok = rollRoom(S.x + ax(), len - ax(), false, true);
      for (const f of [0.75, 0.6]) { if (ok) break; const v = Math.max(300/CS, V*f); if (v >= R.V - 1e-6) continue; R.V = R.VE = v; R.short = f; dBuild(R); len = dX(R, R.TV)*CS; ok = rollRoom(S.x + ax(), len - ax(), false, true); }
      if (!ok) return false; }
    else if (!rollRoom(S.x, len, kind === 'dodge')) return false;
    R.x0 = S.x; R.y0 = kind === 'land' || kind === 'pole' ? 0 : S.fy || 0; R.off = entry ? entry.off || 0 : 0; R.sc0 = entry ? entry.sc || 1 : 1; R.TB = kind === 'bail' ? 0.08 : 0.06; R.entryC = entry ? entry.C : null;
    H = {dr: R, kind: 'roll', C: dPose(R, 0), off: R.off, sc: R.sc0, face: 'h_fierce', y0: R.y0}; S.hs = H; S.vault = null; S.atk = 0; S.combo = null; S.ff = false; return true; }
  function rollTick(dt){ const R = H.dr; R.t += dt; const tt = R.t;
    if (!R.sD && tt >= Math.max(0, R.tH - 0.24)) { R.sD = 1; psn('rlDive'); } if (!R.sH && tt >= R.tH) { R.sH = 1; psn('hsHand'); } if (!R.sF && tt >= R.tH + (0.43 + (R.E || 0))/(R.gs || 1)) { R.sF = 1; psn('rlCloth'); }   /* Dec 1 picks (Dive roll sounds page): whoosh at the dive, Blocking Arm With Hand at hands plant, cloth rustle at feet down */
    if (tt >= R.TV + 0.08) { S.hs = H = null; S.gnd = true; S.y = R.y0; S.vy = 0; S.ab = 0; S.vx = R.VE*CHAR_SCALE; S.phase = ((0.70 + (tt - R.TV)/0.36) % 1 + 1) % 1; return; }
    let C = dPose(R, tt); if (R.entryC && tt < R.TB) C = mixC(R.entryC, C, sm(tt/R.TB));
    if (R.entryC) { const q = sm(cl(tt/Math.max(0.05, R.tH))); H.off = lerp(R.off, 0, q); H.sc = R.sc0 >= 1 ? 1 : lerp(R.sc0, 1, q); }
    H.C = C; H.face = tt > 0.05 && tt < R.TV - 0.12 ? 'h_fierce' : 'h_neutral';
    const x = R.x0 + dX(R, tt)*CHAR_SCALE; if (window.__NEW) { const h = Math.max(dt, 1e-3), vC = Math.max(60, (dX(R, tt) - dX(R, Math.max(0, tt - h)))*CHAR_SCALE/h); S.vx = vC; S.x = x; S.ownX = 1; } else { S.vx = Math.max(60, (x - S.x)/Math.max(dt, 1e-3)); S.x = x; }   /* Dec 1 (13:00, editor version): he sits exactly on the roll's path and the main loop doesn't step him again this frame (S.ownX); it used to overshoot then get pulled back every other frame, a zig-zag that made the roll look choppy */ S.vy = 0; S.y = R.y0; S.gnd = false; S.face = 1; S.inv = Math.max(S.inv || 0, 0.08); S.hurt = 0;
    jumpQueued = false; attackQueued = false; }
  return {start, tick, draw, room, attack, roll, rollRoom, get on(){ return !!H; }};
})(); window.__HSP = HSP;

/* Nov 29 test version: anything still hanging around a vault object he's about to cross (or crossing) slips away in a puff, and fireballs near it fizzle */
function vltClear(){ if (window.__NEW) { const room = vltRoom(); if (room < 900) for (const d of demons) if ((d.type === 'ground' || d.type === 'air') && (d.state === 'retract' || d.state === 'prepare')) clearAway(d); }   /* Dec 2 (editor version): a fight still going when a vault is close ends on the enemy's own recoil: it keeps backing off and leaves */
  let L = []; try { L = window.__VLT.list.filter(o => !o.done && o.x > S.x - 300 && o.x < S.x + 1300); } catch (_) {} if (!L.length && !S.vault) return;
  const near = x => L.some(o => x > o.x - 900 && x < o.x + 600) || (S.vault && Math.abs(x - S.x) < 700);
  for (let i = demons.length - 1; i >= 0; i--) { const d = demons[i]; if (d.type === 'scam' || d.state === 'dead' || d.state === 'ash' || d.state === 'held' || (S.combo && S.combo.d === d)) continue;
    const xs = d.type === 'pigeons' ? (d.birds || []).filter(b => !b.gone).map(b => b.x) : [d.x]; if (!xs.some(near)) continue;
    if (window.__NEW && xs.some(x => x > (S.camX ?? 0) - 40 && x < (S.camX ?? 0) + viewWNow + 40)) { if (!S.vault && (d.type === 'ground' || d.type === 'air') && ['ignite', 'approach', 'windup', 'strike', 'knock'].includes(d.state)) continue; clearAway(d); continue; }   /* Dec 2 (editor version): an attack already under way plays out first (it ends well before the object); it leaves on its own recoil, never mid-approach */   /* Nov 30 test version: never swept away in plain sight, mid-vault included: it backs off instead */
    for (let j = 0; j < 10; j++) fx.push({k: 'dust', x: (xs[0] ?? d.x) + (Math.random() - .5)*70, y: GROUND_Y + (MID[d.type] ?? -60) + (Math.random() - .5)*60, vx: (Math.random() - .5)*120, vy: -40 - Math.random()*80, t: 0, r: 3 + Math.random()*5});
    if (d.slk) SLICKS = SLICKS.filter(k => k !== d.slk); if (d.plat) FURN = FURN.filter(p => p !== d.plat); demons.splice(i, 1); }
  try { for (const b of EC_BALLS) if (near(b.x)) b.dead = true; } catch (_) {} }
function railBetween(a, b){ const lo = Math.min(a, b) - 260, hi = Math.max(a, b) + 260; return gaps.some(g => g.skate && !g.skate.gone && (g.skate.rails || []).some(([r0, r1]) => r1 > lo && r0 < hi)); }
function spawnDemon(){ const n0 = demons.length; if (window.__NEW && (S.lamp || S.lampFly)) { spawnT = 0.5; return; }   /* Dec 1 (editor version): no new enemy while he's on a pole or flying off one */ spawnDemon0();
  for (let i = demons.length - 1; i >= n0; i--) { const d = demons[i]; if (d.type === 'imp' && window.__NEW && window.__FT) { let vb = false; try { vb = window.__VLT.list.some(o => !o.done && o.x > S.x - 60 && o.x - 900 < d.x + 200 && d.x < o.x + 600 + 300); } catch (_) {} if (vb) { if (d.slk) SLICKS = SLICKS.filter(k => k !== d.slk); demons.splice(i, 1); spawnT = 0.5; } continue; }   /* Nov 30 test version: puddle imps stay clear of vaults too (they used to rise and then get swept away) */
    if (d.type === 'imp' || d.turret || d.type === 'scam') continue;   /* Nov 23: rails stay clear of enemies (puddles excepted): nothing spawns on or past a rail he still has to cross */
    if ((d.type === 'golem' || d.type === 'gate') && (LAMPS.some(l => l.x > S.x - 100 && l.x < d.x + 900) || BNC.some(b => b.x > S.x && b.x < d.x + 700) || (() => { try { return window.__VLT.list.some(o => !o.done && o.x > S.x && o.x < d.x + 700); } catch (_) { return false; } })())) { demons.splice(i, 1); spawnT = 0.5; continue; }   /* (Nov 29: nor in front of a vault object) */   /* Nov 23: no big blocker waiting where a ride throws him */
    const far = d.type === 'pigeons' || d.type === 'drone' || d.chase ? S.x + 900 : d.x;
    if (window.__FT) { let vb = false; try { const xs = d.type === 'pigeons' ? (d.birds || []).map(b => b.x).concat([d.x]) : [d.x]; vb = window.__VLT.list.some(o => !o.done && ((o.x > S.x - 60 && o.x < far + 900) || (window.__NEW && xs.some(x => x > o.x - 900 && x < o.x + 600)))); } catch (_) {}   /* Nov 30: also never where the vault clear-out would remove it later (that left its flames without a demon) */ if (vb) { if (d.slk) SLICKS = SLICKS.filter(k => k !== d.slk); demons.splice(i, 1); spawnT = 0.5; continue; } }   /* Nov 29 test version: no enemy anywhere near a vault object he still has to cross */
    if (railBetween(S.x, far)) { if (window.__NEW && S.skate && d.sk && (d.type === 'air' || (d.type === 'ground' && Math.random() < 0.6))) { if (d.type === 'ground') { d.type = 'air'; const sr = (S.camMin || 0) + viewWNow; d.x = Math.max(sr - 110, S.x + STOP.air + 80); d.igOff = sr - d.x; } continue; }   /* Dec 1 (editor version): flyer demons come at him on the rails again (a ground demon that would have stood on a rail often comes as a flyer instead) */ if (d.slk) SLICKS = SLICKS.filter(k => k !== d.slk); demons.splice(i, 1); spawnT = 0.5; } }   /* (a slick slushie spill goes with it) */   /* Nov 22: a new enemy never appears on top of a snack, taco or baking soda */
  for (let i = n0; i < demons.length; i++) { const d = demons[i]; if (d.turret || d.type === 'thief' || d.type === 'scam') continue;
    const pad = (d.type === 'gate' ? GG.len*GG.k/2 : d.type === 'golem' ? 90 : 0) + 150, scrR = (S.camMin || 0) + viewWNow;
    for (let k = 0; k < 8 && itemNear(d.x, pad); k++) { const nx = d.x + 120; if (d.state === 'ignite' && nx > scrR - 60) break; d.x = nx; if (d.igOff != null) d.igOff = Math.max(0, scrR - d.x); } } }
const EN_UNLOCK = {slushie: 2, drone: 3, thief: 4, golem: 4, floatie: 5, gate: 5, pigeons: 6};   /* Nov 23: the level number each new enemy first shows up on (fire demons and puddles from level 1) */
