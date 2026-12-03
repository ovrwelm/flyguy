/* Nov 30 (editor version): "Follow the arrow" freeze. While it's up, every joint drifts loosely on its own slow wave, like he's floating in space,
   but only by a few degrees, so he keeps the shape of the pose he froze in. Eases in over 0.8 s so nothing jumps. */
function FLR(){ if (!window.__vfzHide) return 0; const u = Math.min(1, (performance.now() - (window.__vfzT || 0))/800); return u*u*(3 - 2*u); }   /* eases in over 0.8 s */
function FLT(k, amp){ if (!window.__vfzHide) return 0; const t = (performance.now() - (window.__vfzT || 0))/1000, r = FLR(); amp *= 0.25;   /* Nov 30: made more subtle again (a quarter of the first try); also used by the floating shoes */
  return amp*r*(0.7*Math.sin(t*(0.85 + 0.21*k) + k*1.7) + 0.3*Math.sin(t*(0.43 + 0.13*k) + k*0.6)); }
function arm(side, shA, elA, back, wrA=0) { { const b = back ? 3 : 0, r = FLR(); if (r > 0) { shA = shA + ((back ? -2 : 6) - shA)*r; elA = elA + (-12 - elA)*r; wrA = wrA*(1 - r); }   /* freeze: his arms settle down by his sides */ shA += FLT(1 + b, 9); elA += FLT(2 + b, 13); wrA += FLT(3 + b, 10); }
  const x = back?'B':'A';
  ctx.save();
  ctx.translate(side, SHOULDER_Y + 13); ctx.rotate(rad(shA));
  const e = jv('uarm'+x);
  ctx.save();
  ctx.translate(e[0], e[1]); xp(e, 0.35); ctx.rotate(rad(elA));
  const w = jv('farm'+x);
  // hand under the forearm so the bracelet sits over the wrist
  ctx.save(); ctx.translate(w[0], w[1]); xp(w, 0.35); if (REC && !back) { const m = ctx.getTransform(); HAND.x = m.e; HAND.y = m.f; } const phoneOn = !back && NPH.k > 0.4 && img.phoneArm; if (phoneOn) ctx.restore(); else { ctx.rotate(rad(wrA)); if (USE_FIST) { if (window.__NEW) { ctx.rotate(rad(-wrA)); ctx.scale(1.2, 1.2); } piece(back ? 'fistB' : 'fist', back ? P.fistB : P.fist, back); }   /* Dec 1 (editor version): fists stay in line with the forearm (no wrist bend) and are 20% bigger while he punches */ else piece('hand'+x, P['hand'+x], back); if (!back && NPH.k > 0.4) drawPhone((NPH.k - 0.4)/0.6); ctx.restore(); }
  if (phoneOn) {   /* phone out: forearm, wrist, bracelet, hand and phone are ONE drawing (so nothing can look twisted or lose its wrist), laid along the forearm from the elbow */
    const PA = window.__pa || [0.0858, 0.8516, 221, -35.2, 0.9, 0], wl = Math.hypot(w[0], w[1]), k = wl/PA[2]*PA[4], im = img.phoneArm;
    ctx.save(); ctx.rotate(Math.atan2(w[1], w[0]) - rad(PA[3]) + rad(PA[5])); const W2 = im.width*k, H2 = im.height*k, ox = -PA[0]*W2, oy = -PA[1]*H2;
    { const a = Math.min(1, Math.max(0, (NPH.k - 0.4)/0.6)*1.4), GB = window.__gb || [0.74, 0.1, -150, 150, 16, 95], fl = 0.9 + 0.1*Math.sin(S.t*6.3);   /* the screen's light: a soft beam out of the FRONT of the phone toward his face, drawn under the phone so its back stays unlit */
      ctx.save(); ctx.translate(ox + W2*GB[0], oy + H2*GB[1]); ctx.rotate(rad(GB[2])); ctx.globalCompositeOperation = 'lighter';
      const L2 = GB[3], w0 = GB[4], w1 = GB[5], gr = ctx.createLinearGradient(0, 0, L2, 0);
      gr.addColorStop(0, `rgba(150,225,255,${0.6*a*fl})`); gr.addColorStop(0.55, `rgba(130,215,255,${0.36*a*fl})`); gr.addColorStop(1, 'rgba(120,210,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -w0); ctx.lineTo(L2, -w1); ctx.lineTo(L2, w1); ctx.lineTo(0, w0); ctx.closePath(); ctx.fill();
      const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 40); rg.addColorStop(0, `rgba(180,238,255,${0.55*a*fl})`); rg.addColorStop(1, 'rgba(170,235,255,0)'); ctx.fillStyle = rg; ctx.fillRect(-40, -40, 80, 80);
      const fw = ctx.createRadialGradient(L2*0.72, 0, 6, L2*0.72, 0, 78); fw.addColorStop(0, `rgba(140,220,255,${0.5*a*fl})`); fw.addColorStop(1, 'rgba(140,220,255,0)'); ctx.fillStyle = fw; ctx.fillRect(L2*0.72 - 78, -78, 156, 156);   /* the wash across his face */
      ctx.restore(); }
    ctx.drawImage(im, ox, oy, W2, H2);
    ctx.restore(); }
  else piece('farm'+x, P['farm'+x], back);
  // rounded elbow in skin tone so upper arm and forearm read as one limb
  if (!EXP) { ctx.beginPath(); ctx.arc(0, 4, 25, 0, Math.PI*2);
  ctx.fillStyle = back ? '#68402a' : '#91593a'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#141414';
  ctx.beginPath(); ctx.arc(0, 4, 25, rad(120), rad(235 - elA)); ctx.stroke(); }
  ctx.restore();
  piece('uarm'+x, P['uarm'+x], back);
  ctx.restore();
}

// --- state ---
const S = {x:260, maxX:260, camMin:0, camHold:0, vx:0, y:0, vy:0, face:1, phase:0, t:0, land:0, ab:0, rb:0, db:0, atk:0, atkType:'punch', atkHit:false, hurt:0, inv:0, focus:100, funds:100, over:false, gnd:true, fy:0, plat:null, gzv:1};
const keys = {l:false, r:false, run:false, duck:false};
let jumpQueued = false;
const WALK_SPEED = 165, RUN_SPEED = 360;

// ---------- gait: keyframes per leg [phase, thigh, knee, foot angle vs ground] ----------
// thigh: negative = swung forward. knee: positive = bent. foot: negative = toes up, positive = heel up
const GAIT = [
  [0.00, -30, 10, -14],  // heel strike, long reach forward
  [0.10, -23, 30,  -2],  // weight lands, knee sinks
  [0.20, -16, 32,   0],  // settle: hold the bend for a beat
  [0.32,  -6, 16,   0],  // spring up out of it
  [0.47,   6, 12,   8],  // heel peels
  [0.56,  10, 32,  24],  // push-off, foot stays close
  [0.65, -14, 70,  18],  // thigh swinging forward, knee folding
  [0.76, -42, 88,   8],  // knee driven up high
  [0.88, -40, 42,  -6],  // shin swings out
  [0.95, -33, 15, -12],  // reach
  [1.00, -30, 10, -14],
];
// running: shorter ground contact, heel kicks up under the hips, big knee drive, both feet leave the ground
const RUN = [
  [0.00, -26, 20,  -6],  // land under the body
  [0.10, -12, 40,   0],  // knee absorbs
  [0.24,   8, 28,   8],  // drive through
  [0.36,  24, 26,  38],  // toe-off
  [0.48,  12, 98,  42],  // heel snaps up behind
  [0.62, -32,118,  22],  // knee whips forward, foot tucked
  [0.78, -58, 76,   2],  // high knee
  [0.90, -42, 30,  -8],  // reach down to the ground
  [1.00, -26, 20,  -6],
];
// body slows while it settles onto each foot, then picks back up (feet stay planted because the step follows distance)
function stepSpeed(ph){ const c=(1+Math.cos(4*Math.PI*(ph-0.15)))/2; return 1 - 0.38*c*c; }
function cr(p0,p1,p2,p3,t){const t2=t*t,t3=t2*t;return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3);}
function gait(ph, T=GAIT){
  ph = ((ph%1)+1)%1;
  const n = T.length-1;
  let i = 0; while (i < n-1 && ph >= T[i+1][0]) i++;
  const a = T[(i-1+n)%n], b = T[i], c = T[i+1], d = T[(i+2)%n];
  const t = (ph-b[0])/(c[0]-b[0]);
  if (!window.__NEW) return [1,2,3].map(j => cr(a[j],b[j],c[j],d[j],t));
  return [cr(a[1],b[1],c[1],d[1],t), cr(a[2],b[2],c[2],d[2],t), cr(a[3],b[3],c[3],d[3],t)];   /* Dec 1: same numbers, no throwaway helper list */
}
const IDLE = [-3, 7, 0];
const lerp = (a,b,t) => a+(b-a)*t;

// forward kinematics so feet can be planted on the ground
function rot(v, deg){const r=rad(deg),c=Math.cos(r),s=Math.sin(r);return [v[0]*c-v[1]*s, v[0]*s+v[1]*c];}
let LEN = null;
function lens(){
  const f = img.shoeA;
  const vec = k => { const d=P[k], im=img[k]; return [(d.end[0]-d.pv[0])*im.width*d.s, (d.end[1]-d.pv[1])*im.height*d.s]; };
  LEN = {
    thighA: vec('thighA'), thighB: vec('thighB'), shinA: vec('shinA'), shinB: vec('shinB'),
    heel: [(0.06-P.shoe.pv[0])*f.width*P.shoe.s, (0.86-P.shoe.pv[1])*f.height*P.shoe.s],
    toe:  [(0.97-P.shoe.pv[0])*f.width*P.shoe.s, (0.9-P.shoe.pv[1])*f.height*P.shoe.s],
  };
}
function footLow(hx, hy, th, kn, ft, back){ // lowest y of heel/toe + ankle x
  const k = rot(back?LEN.thighB:LEN.thighA, th);
  const a = rot(back?LEN.shinB:LEN.shinA, th+kn);
  const ax = hx+k[0]+a[0], ay = hy+k[1]+a[1];
  const h = rot(LEN.heel, th+kn+ft), o = rot(LEN.toe, th+kn+ft);
  return {ax, low: Math.max(ay+h[1], ay+o[1])};
}
let CYCLE_DIST = 120; // world px per full stride cycle (computed so planted feet don't skate)
function calibrate(){
  lens();
  const g0 = gait(0), g1 = gait(0.56);
  const f0 = footLow(0,0,g0[0],g0[1],g0[2]-g0[0]-g0[1]);
  const f1 = footLow(0,0,g1[0],g1[1],g1[2]-g1[0]-g1[1]);
  CYCLE_DIST = Math.abs(f0.ax - f1.ax)*CHAR_SCALE/0.56;
  const r0 = gait(0,RUN), r1 = gait(0.36,RUN);
  const q0 = footLow(0,0,r0[0],r0[1],r0[2]-r0[0]-r0[1]), q1 = footLow(0,0,r1[0],r1[1],r1[2]-r1[0]-r1[1]);
  // stance covers 36% of the cycle; the rest of the ground is covered in the air
  RUN_DIST = Math.abs(q0.ax - q1.ax)*CHAR_SCALE/0.36*0.62;
}
function calibrateRunLift(){
  const keep = S.rb; S.rb = 1; let sum = 0, n = 48;
  for (let i = 0; i < n; i++) sum += limbs(i/n, 1, false).lift;
  RUN_LIFT = sum/n; S.rb = keep;
}
let RUN_DIST = 200, RUN_LIFT = null;
const mix = (ph) => { const w = gait(ph), r = gait(ph, RUN); return w.map((v,i)=>lerp(v, r[i], S.rb)); };
function flight(ph){ // how high both feet are off the ground, 0..1
  ph = ((ph%1)+1)%1;
  const win = p => (p>0.36 && p<0.5) ? Math.sin(Math.PI*(p-0.36)/0.14) : 0;
  return Math.max(win(ph), win((ph+0.5)%1));
}

function pose(walk, ph = S.phase){
  const F = mix(ph), B = mix(ph+0.5);
  const f = F.map((v,i)=>lerp(IDLE[i],v,walk)), b = B.map((v,i)=>lerp(IDLE[i],v,walk));
  // hips: the hip of the forward leg rolls forward, the swinging side dips (that's the swagger)
  const roll = Math.sin(ph*2*Math.PI);
  const hipF = {x:-12 - 9*roll*walk, y:  ((ph%1)>0.62 ? 5 : 0)*walk};
  const hipB = {x: 12 + 9*roll*walk, y: (((ph+0.5)%1)>0.62 ? 5 : 0)*walk};
  return {f, b, hipF, hipB, roll};
}

let STAND_LOW = 560;
/* Nov 29: SOMERSAULT JUMP. The flip rides on the normal jump: the physics are untouched, only the pose and a forward turn around his middle change.
   One full turn by 92% of the airtime; he opens up into his normal air pose just before he lands. Landing early (a ledge) finishes the turn in 0.1 s. */
function flipT(vy){ let y = 0, v = vy, t = 0; const dt = 1/240; while (t < 2) { v += (v < -110 ? 2500 : v < 110 ? 1500 : 2300)*dt; y += v*dt; t += dt; if (y >= 0 && v > 0) break; } return Math.max(0.3, t); }
const FLIPK = [[0.00, {fT: 6, fK: 4, fFoot: 36, bT: 14, bK: 6, bFoot: 36, fA: -172, fE: -8, bA: -166, bE: -8, lean: 10, head: -10}],   /* punch: legs snap straight, arms thrown high */
  [0.22, {fT: -104, fK: 138, fFoot: -4, bT: -96, bK: 142, bFoot: -8, fA: -96, fE: -30, bA: -88, bE: -34, lean: 48, head: 14}],   /* arms whip down, knees come up */
  [0.48, {fT: -128, fK: 152, fFoot: 16, bT: -120, bK: 154, bFoot: 14, fA: -62, fE: -52, bA: -56, bE: -56, lean: 72, head: 22}],   /* tight tuck, chin down */
  [0.72, {fT: -88, fK: 96, fFoot: -2, bT: -80, bK: 102, bFoot: -10, fA: -110, fE: -20, bA: -100, bE: -24, lean: 44, head: 6}],   /* opening up, spotting the ground */
  [0.90, {fT: -30, fK: 40, fFoot: 20, bT: -20, bK: 44, bFoot: 16, fA: -60, fE: -40, bA: -46, bE: -46, lean: 8, head: -2}],
  [1.00, {fT: -12, fK: 26, fFoot: 36, bT: -2, bK: 32, bFoot: 26, fA: 14, fE: -3, bA: 22, bE: -3, lean: -5, head: 0}]];   /* his normal air pose, ready for the normal landing */
function flipS(){ const F = S.som; if (!F) return null;
  if (S.skate || S.combo || S.atk > 0 || S.zip || S.swing || S.vault || S.hs || S.bubble || S.lamp || S.lampFly || S.drop || S.over || S.end || (S.hurt || 0) > 0.2 || (S.knockT || 0) > 0) { if (S.t - F.t0 < 0.25) S.jn = Math.max(0, (S.jn || 0) - 1); S.som = null; return null; }   /* (a swipe down just brings the landing sooner: the turn finishes as he touches down) */   /* cut off before it really started: the next jump gets the somersault instead */
  const e = S.t - F.t0; if (e < 0) { S.som = null; return null; }
  if (S.gnd && e > 0.06 && F.land == null) F.land = S.t;
  let s = Math.min(1, e/F.T), w = ss(Math.min(1, s/0.05))*(1 - ss(Math.min(1, Math.max(0, (s - 0.86)/0.14))));
  const e2 = Math.min(1, Math.max(0, (s - 0.06)/0.86)); let spin = 360*(ss(e2)*0.55 + e2*0.45);
  if (F.land != null) { const q = Math.min(1, (S.t - F.land)/0.1); if (q >= 1 && s >= 1) { S.som = null; return null; } spin = lerp(F.ls ?? spin, 360, ss(q)); w = w*(1 - ss(q)); if (q >= 1) { S.som = null; return null; } }
  if (s >= 1 && F.land == null) { if (e > F.T + 0.6) { S.som = null; return null; } spin = 360; w = 0; }
  let i = 0; while (i < FLIPK.length - 2 && s >= FLIPK[i + 1][0]) i++; const [p0, a] = FLIPK[i], [p1, b] = FLIPK[i + 1], t = ss(Math.max(0, Math.min(1, (s - p0)/(p1 - p0)))), k = {};
  for (const key in a) k[key] = lerp(a[key], b[key], t); return {s, w, spin: spin % 360 === 0 ? 0 : spin, k}; }
// every joint angle for a given step phase (used for the real pose and for motion-blur ghosts)
function limbs(ph, walk, air){
  let {f, b, hipF, hipB, roll} = pose(walk, ph);
  const spk = sprK(), spw = spk >= 0 && !air ? S.rb*walk : 0;   /* Nov 29 (approved): SPRINT FORM in the vault test, by speed level: longer stride, knee driven higher, heel snapping up, toes pushing off */
  if (spw > 0) { const k = spk, legM = (g, p) => { const q = ((p % 1) + 1) % 1, rec = Math.max(0, Math.sin(Math.PI*Math.min(1, Math.max(0, (q - 0.40)/0.42)))), push = Math.max(0, Math.sin(Math.PI*Math.min(1, Math.max(0, (q - 0.22)/0.26)))); return [g[0]*(1 + 0.2*k) - 10*k*rec, Math.min(150, g[1]*(1 + 0.12*k) + 34*k*rec), g[2] + 16*k*push - 8*k*rec]; };
    const f2 = legM(f, ph), b2 = legM(b, ph + 0.5); f = f.map((v, i) => lerp(v, f2[i], spw)); b = b.map((v, i) => lerp(v, b2[i], spw)); hipF = {x: hipF.x*(1 + 0.3*k*spw), y: hipF.y}; hipB = {x: hipB.x*(1 + 0.3*k*spw), y: hipB.y}; }
  if (S.land > 0 && !air) { const q = Math.sin(S.land*Math.PI/2); f[0]-=10*q; b[0]-=10*q; f[1]+=30*q; b[1]+=30*q; }
  const preQ = S.pre > 0 && !air ? ss(1 - S.pre/0.085) : 0;
  if (preQ) { const q = preQ; f[0]-=30*q; b[0]-=26*q; f[1]+=66*q; b[1]+=62*q; }   // knees snap down before the spring
  // feet: relative foot angle = desired angle vs ground minus thigh+knee
  let fFoot = f[2]-f[0]-f[1], bFoot = b[2]-b[0]-b[1];
  let fT=f[0], fK=f[1], bT=b[0], bK=b[1];
  // arms swing with the OPPOSITE leg, a hair late for follow-through
  const lagF = mix(ph+0.5-0.04)[0], lagB = mix(ph-0.04)[0];
  let fA = lerp(4, lagF*0.42, walk), bA = lerp(-2, lagB*0.42, walk);   // + = arm swings back
  let fE = -(10 + walk*Math.max(0,-fA)*0.8), bE = -(10 + walk*Math.max(0,-bA)*0.8);
  // sprinter arms: big drive from the shoulder, elbow held open, flat hand in line with the forearm
  const rw = S.rb*walk;
  // run arms follow a smooth pendulum (not the knee-jerky leg curve): forward when the opposite knee drives up
  const swing = p => { const a = 2*Math.PI*(p - 0.78); return Math.cos(a) + 0.12*Math.cos(2*a); };
  const sF = swing(ph+0.5), sB = swing(ph);
  fA = lerp(fA, 30 - 58*sF, rw); bA = lerp(bA, 30 - 58*sB, rw);
  // elbows at ~120 degrees, closing a touch on the forward drive
  fE = lerp(fE, -60 - 8*Math.max(0,sF), S.rb); bE = lerp(bE, -60 - 8*Math.max(0,sB), S.rb);
  if (spw > 0) { const k = spk, sw2 = s => s > 0 ? (58 + 22*k)*s : (58 + 8*k)*s, lag = 0.035 + 0.02*k, sFl = swing(ph + 0.5 - lag), sBl = swing(ph - lag), c = (v, a, b) => Math.max(a, Math.min(b, v));   /* sprint arms: the upper arm leads, the forearm trails it */
    fA = lerp(fA, c(30 - 4*k - sw2(sF), -56, 92), spw); bA = lerp(bA, c(30 - 4*k - sw2(sB), -56, 92), spw);
    fE = lerp(fE, -(62 + 16*k) - 12*k*Math.max(0, sFl) + 16*k*Math.max(0, -sFl) - 8*Math.max(0, sF)*(1 - k), spw); bE = lerp(bE, -(62 + 16*k) - 12*k*Math.max(0, sBl) + 16*k*Math.max(0, -sBl) - 8*Math.max(0, sB)*(1 - k), spw); }
  // duck: full squat, butt down by the heels, arms wrapped around the knees
  const db = S.db;
  if (db > 0) {
    const D = {fT:-128, fK:150, bT:-122, bK:146, fA:-52, fE:-66, bA:-28, bE:-88};
    fT=lerp(fT,D.fT,db); fK=lerp(fK,D.fK,db); bT=lerp(bT,D.bT,db); bK=lerp(bK,D.bK,db);
    fFoot = lerp(fFoot, -(fT+fK), db); bFoot = lerp(bFoot, -(bT+bK), db);   // soles flat on the ground
    fA=lerp(fA,D.fA,db); fE=lerp(fE,D.fE,db); bA=lerp(bA,D.bA,db); bE=lerp(bE,D.bE,db);
  }
  if (preQ) { fA = lerp(fA, 28, preQ); bA = lerp(bA, 34, preQ); fE = lerp(fE, -100, preQ); bE = lerp(bE, -105, preQ); }   // arms cock back, elbows bent
  const L1 = footLow(hipF.x, hipF.y, fT, fK, fFoot), L2 = footLow(hipB.x, hipB.y, bT, bK, bFoot, true);
  let lift = Math.max(L1.low, L2.low);
  if (RUN_LIFT !== null) lift = lerp(lift, RUN_LIFT, S.rb*walk*(1-db));
  if (spw > 0 && RUN_LIFT !== null) { const kM = Math.max(spk, 0.6); lift = lerp(lift, sprBase(spk) + 9*kM*Math.sin(4*Math.PI*(ph - 0.16)), spw*(1 - db)); }   /* a steady line plus one smooth rise and fall per step (torso and head move at levels 0-2 the way they do at level 3) */   // running: hips glide level, no bounce
  const ab = S.ab;
  if (ab > 0) {
    const up = Math.max(0, Math.min(1, -S.vy/720));
    // Jumpman-style: far arm straight up behind the head, near arm back, front knee up, back leg trailing
    const m = S.jm ?? 1, A0 = {fT:-2, fK:6, fFoot:46, bT:3, bK:8, bFoot:44};
    const A = {fT:lerp(A0.fT, -12, m), fK:lerp(A0.fK, 26, m), fFoot:lerp(A0.fFoot, 36, m), bT:lerp(A0.bT, -2, m), bK:lerp(A0.bK, 32, m), bFoot:lerp(A0.bFoot, 26, m), fA:14 - 6*up, fE:-3, bA:22 - 6*up, bE:-3};   // leap: arms straight back past the hips, legs hanging with a slight backward sweep, toes pointed   // superhero-dive leap: arms back past the hips, legs swept behind, toes pointed
    fT=lerp(fT,A.fT,ab); fK=lerp(fK,A.fK,ab); fFoot=lerp(fFoot,A.fFoot,ab);
    bT=lerp(bT,A.bT,ab); bK=lerp(bK,A.bK,ab); bFoot=lerp(bFoot,A.bFoot,ab);
    fA=lerp(fA,A.fA,ab); fE=lerp(fE,A.fE,ab); bA=lerp(bA,A.bA,ab); bE=lerp(bE,A.bE,ab);
    lift = lerp(lift, STAND_LOW, ab);
  }
  if ((S.panic || 0) > 0 || S.pitFall) {     // arms windmilling, legs kicking
    const t = S.panicT || 0, w = Math.min(1, t/0.07);
    fA = lerp(fA, -95 + 85*Math.sin(t*24), w); bA = lerp(bA, -95 + 85*Math.sin(t*24 + 2.6), w); fE = lerp(fE, -35, w); bE = lerp(bE, -45, w);
    fT = lerp(fT, -22 + 30*Math.sin(t*19), w); bT = lerp(bT, 12 - 30*Math.sin(t*19), w);
    fK = lerp(fK, 50 + 22*Math.sin(t*19 + 1.2), w); bK = lerp(bK, 50 - 22*Math.sin(t*19 + 1.2), w);
    fFoot = lerp(fFoot, 10, w); bFoot = lerp(bFoot, 10, w);
  }
  if (!S.skate) { S.iceW = (S.iceW || 0) + (((S.iceT || 0) > 0 && S.gnd ? 1 : 0) - (S.iceW || 0))*Math.min(1, (1/60)*8); }
  if ((S.iceW || 0) > 0.02 && !S.skate && !(S.atk > 0)) {   /* Nov 23: on the slick: knees bent, feet wide like he's on ice (arms stay normal) */
    const w = S.iceW, t = S.t, wb = Math.sin(t*7.5), wb2 = Math.sin(t*11 + 1);
    fT = lerp(fT, fT*0.6 - 14 + 6*wb, w); bT = lerp(bT, bT*0.6 + 16 - 6*wb, w); fK = lerp(fK, 22, w*0.7); bK = lerp(bK, 26, w*0.7);
  }
  if (S.ff && !S.skate) {   /* fast-fall: knees snapped up and tucked, arms up and back, leaning into the drop */
    fT = -78; bT = -64; fK = 112; bK = 118; fA = -150; bA = -165; fE = -20; bE = -25; }
  if ((S.flailT || 0) > S.t) {   /* thrown up by the Golem's slam: arms and legs flail out in front of him */
    const t = S.t, w = Math.min(1, (S.flailT - S.t)/0.25)*Math.min(1, (S.t - (S.flailT - 0.95))/0.08);
    const u = Math.min(1, (S.t - (S.flailT - 0.95))/0.3), wa = Math.min(w, u*u*(3 - 2*u));   /* the arms swing out in front in one smooth motion and stay there */
    fA = lerp(fA, -100, wa); bA = lerp(bA, -82, wa); fE = lerp(fE, -22, wa); bE = lerp(bE, -34, wa);
    fT = lerp(fT, -70 + 14*Math.sin(t*15), w); bT = lerp(bT, -58 - 12*Math.sin(t*15), w);
    fK = lerp(fK, 58 + 16*Math.sin(t*15 + 1), w); bK = lerp(bK, 72 - 16*Math.sin(t*15 + 1), w);
    fFoot = lerp(fFoot, 8, w); bFoot = lerp(bFoot, 8, w);
  }
  { const FS = flipS(); if (FS && FS.w > 0) { const k = FS.k, w = FS.w;   /* Nov 29: somersault jump pose */
    fT = lerp(fT, k.fT, w); fK = lerp(fK, k.fK, w); bT = lerp(bT, k.bT, w); bK = lerp(bK, k.bK, w); fFoot = lerp(fFoot, k.fFoot, w); bFoot = lerp(bFoot, k.bFoot, w);
    fA = lerp(fA, k.fA, w); fE = lerp(fE, k.fE, w); bA = lerp(bA, k.bA, w); bE = lerp(bE, k.bE, w); } }
  // attack poses (boxer hook / knee-up stomp), blended in and out of whatever he was doing
  const AP = atkPose();
  if (AP) {
    const w = AP.w, k = AP.k;
    fT=lerp(fT,k.fT,w); fK=lerp(fK,k.fK,w); bT=lerp(bT,k.bT,w); bK=lerp(bK,k.bK,w);
    fFoot = lerp(fFoot, (k.fF ?? -(k.fT+k.fK)), w); bFoot = lerp(bFoot, (k.bF ?? -(k.bT+k.bK)), w);
    fA=lerp(fA,k.fA,w); fE=lerp(fE,k.fE,w); bA=lerp(bA,k.bA,w); bE=lerp(bE,k.bE,w);
    if (atkDef().plant && S.ab < 0.5) { const fy = footLow(hipF.x, hipF.y, fT, fK, fFoot).low, bAbs = bFoot + bT + bK, by = (t, kk) => footLow(hipB.x, hipB.y, t, kk, bAbs - t - kk, true).low;   /* Dec 1: wide punches keep the back foot on the street */
      if (by(bT, bK) < fy - 1) { let lo = 0, hi = Math.max(0, bK); for (let n = 0; n < 20; n++) { const m = (lo + hi)/2; if (by(bT, m) < fy) hi = m; else lo = m; } bK = lo;
        if (by(bT, bK) < fy - 1) { let a = Math.min(0, fT), b2 = bT; for (let n = 0; n < 20; n++) { const m = (a + b2)/2; if (by(m, bK) < fy) b2 = m; else a = m; } bT = a; } bFoot = bAbs - bT - bK; } }
    const L1b = footLow(hipF.x, hipF.y, fT, fK, fFoot), L2b = footLow(hipB.x, hipB.y, bT, bK, bFoot, true);
    if (S.ab < 0.5) lift = lerp(lift, Math.max(L1b.low, L2b.low), w);
  }
  // combo poses
  if (S.combo) {
    const c = S.combo;
    if (c.type === 'cannon') {   // tight cannonball: knees to chest, arms wrapped around shins
      fT=-128; fK=150; bT=-122; bK=146; fFoot=-22; bFoot=-24; fA=-52; fE=-66; bA=-28; bE=-88;
    } else if (c.type === 'fling') {   // grab his ankles overhead, then haul him down over the shoulder
      const t = c.t, wind = ss(Math.min(1, Math.max(0, (t - 0.12)/0.14)))*(1 - ss(Math.min(1, Math.max(0, (t - 0.26)/0.1)))), e = Math.pow(Math.min(1, Math.max(0, (t - 0.26)/0.22)), 1.6), back = ss(Math.min(1, Math.max(0, (t - 0.6)/0.25)));
      fA = lerp(lerp(-172 - 26*wind, -38, e), -10, back); fE = lerp(lerp(-6, -22, e), -30, back);
      bA = lerp(lerp(-164 - 26*wind, -26, e), 0, back);  bE = lerp(lerp(-10, -26, e), -30, back);
      fT = lerp(lerp(-36, -54, e), -10, back); fK = lerp(lerp(56, 98, e), 14, back);
      bT = lerp(lerp(14, 36, e), 6, back);     bK = lerp(lerp(38, 80, e), 12, back);
      fFoot = t < 0.4 ? 24 : -(fT+fK); bFoot = t < 0.4 ? 30 : -(bT+bK);
      const L1f = footLow(hipF.x, hipF.y, fT, fK, fFoot), L2f = footLow(hipB.x, hipB.y, bT, bK, bFoot, true);
      lift = Math.max(L1f.low, L2f.low);
    } else {
      const p = Math.min(1, c.t/COMBO_TIME.knee);
      const K = [
        [0.00, {fT:-40, fK:60,  bT:10, bK:40, fA:-108,fE:-14, bA:30, bE:-40}],   // lunge, near hand reaching up and over
        [0.30, {fT:-30, fK:70,  bT:12, bK:30, fA:-122,fE:-72, bA:40, bE:-50}],   // fingers hooked behind its head
        [0.46, {fT:-104,fK:128, bT:18, bK:20, fA:-92, fE:-70, bA:30, bE:-60}],   // yank down + knee drives up into the face
        [0.62, {fT:-100,fK:124, bT:18, bK:22, fA:-84, fE:-64, bA:28, bE:-56}],
        [1.00, {fT:-50, fK:70,  bT:20, bK:30, fA:-20, fE:-40, bA:20, bE:-40}],
      ];
      let i = 0; while (i < K.length-2 && p >= K[i+1][0]) i++;
      const [p0,a] = K[i], [p1,b] = K[i+1], t = ss(Math.max(0, Math.min(1, (p-p0)/(p1-p0))));
      fT=lerp(a.fT,b.fT,t); fK=lerp(a.fK,b.fK,t); bT=lerp(a.bT,b.bT,t); bK=lerp(a.bK,b.bK,t);
      fA=lerp(a.fA,b.fA,t); fE=lerp(a.fE,b.fE,t); bA=lerp(a.bA,b.bA,t); bE=lerp(a.bE,b.bE,t);
      fFoot = 20; bFoot = 30;
      if (c.jk) { const J = jkPose(p); fT = J.fT; fK = J.fK; bT = J.bT; bK = J.bK; fA = J.fA; fE = J.fE; bA = J.bA; bE = J.bE; fFoot = J.fFoot; bFoot = J.bFoot; }
    }
  }
  // hurt: arms fly up, recoil
  const h = S.hurt;
  if (h > 0) { fA=lerp(fA,-120,h); fE=lerp(fE,-40,h); bA=lerp(bA,-100,h); bE=lerp(bE,-30,h); fK=lerp(fK,fK+18,h); bK=lerp(bK,bK+18,h); }
  if (window.__FT && !S.skate && !S.drop && !S.combo && !S.vault) {   /* Nov 29 (approved): small LIFE TOUCHES. Landing: the knees soak up more of the drop, arms dip. Standing: a slow breath, a weight shift from foot to foot */
    const lu = S.t - (S.lgT ?? -9), lg = S.gnd && !air && lu >= 0 && lu < 0.7 ? Math.exp(-lu*7)*Math.sin(Math.min(Math.PI/2, lu*14)) : 0, sw = (1 - walk)*(S.gnd && !air ? 1 : 0)*((S.atk || 0) > 0 ? 0 : 1);
    if (lg > 0.002 || sw > 0.01) { const L0 = Math.max(footLow(hipF.x, hipF.y, fT, fK, fFoot).low, footLow(hipB.x, hipB.y, bT, bK, bFoot, true).low);
      if (lg > 0) { fK += 34*lg; bK += 38*lg; fT -= 12*lg; bT -= 8*lg; fFoot -= 22*lg; bFoot -= 30*lg; fA -= 14*lg; bA -= 10*lg; fE -= 16*lg; bE -= 16*lg; }
      if (sw > 0) { const br = Math.sin(2*Math.PI*S.t/1.3), sh = Math.sin(2*Math.PI*S.t/2.6 - 1.2); fT += 2.5*sh*sw; bT -= 2.5*sh*sw; fK -= 3*sh*sw; bK += 3*sh*sw; fFoot += 0.5*sh*sw; bFoot -= 0.5*sh*sw; hipF = {x: hipF.x + 4*sh*sw, y: hipF.y}; hipB = {x: hipB.x + 4*sh*sw, y: hipB.y}; fA -= 2*br*sw; bA -= 2*br*sw; fE -= 2*br*sw; bE -= 2*br*sw; }
      const L1 = Math.max(footLow(hipF.x, hipF.y, fT, fK, fFoot).low, footLow(hipB.x, hipB.y, bT, bK, bFoot, true).low); lift += L1 - L0; } }
  if (S.drop) { const N = {fT,fK,bT,bK,fA,fE,bA,bE,fFoot,bFoot,lift,hipF,hipB, fAx: footLow(hipF.x, hipF.y, fT, fK, fFoot).ax, bAx: footLow(hipB.x, hipB.y, bT, bK, bFoot, true).ax};
    const D = S.drop.pose = dropPose(N); ({fT,fK,bT,bK,fA,fE,bA,bE,fFoot,bFoot,lift} = D); }
  return {fT,fK,fFoot,bT,bK,bFoot,fA,fE,bA,bE,hipF,hipB,roll,lift};
}


/* ================= LEVEL-START DROP =================
   Naje falls in from the sky like a rag doll (butt first, arms and legs trailing up), hits, bounces a hair, sits dazed, then
   gets up the way a sore person does: lean forward, pull one foot in, push off a hand, drag the other foot under, rise, straighten.
   Free fall is real gravity (h = g t^2 / 2). After impact the legs are solved with inverse kinematics so planted feet stay planted. */
const DROP = {g: 1500, H: 800, e: 0.13, sit: 62, end: 4.15, up: 0.9};   /* get-up at half its old speed (the intro is skippable now) */
DROP.Tf = Math.sqrt(2*DROP.H/DROP.g); DROP.v0 = DROP.g*DROP.Tf; DROP.Tb = 2*DROP.e*DROP.v0/DROP.g;
function trk(K, t){   /* smooth curve through keyframes [time, value] (Catmull-Rom, so motion flows through keys instead of stopping on each) */
  if (t <= K[0][0]) return K[0][1]; const n = K.length; if (t >= K[n-1][0]) return K[n-1][1];
  let i = 0; while (t > K[i+1][0]) i++;
  const p0 = K[Math.max(0, i-1)], p1 = K[i], p2 = K[i+1], p3 = K[Math.min(n-1, i+2)], h = p2[0] - p1[0], u = (t - p1[0])/h;
  const m1 = i > 0 ? (p2[1] - p0[1])/(p2[0] - p0[0])*h : 0, m2 = i+2 < n ? (p3[1] - p1[1])/(p3[0] - p1[0])*h : 0, u2 = u*u, u3 = u2*u;
  return (2*u3 - 3*u2 + 1)*p1[1] + (u3 - 2*u2 + u)*m1 + (-2*u3 + 3*u2)*p2[1] + (u3 - u2)*m2;
}
function legIK(tx, ty, back){   /* hip at 0,0 -> thigh and knee angles that put the ankle on (tx, ty), knee bending forward */
  const k = back ? LEN.thighB : LEN.thighA, a = back ? LEN.shinB : LEN.shinA, l1 = Math.hypot(k[0], k[1]), l2 = Math.hypot(a[0], a[1]);
  const pk = Math.atan2(k[1], k[0]), pa = Math.atan2(a[1], a[0]), d0 = Math.hypot(tx, ty) || 1, d = Math.max(Math.abs(l1 - l2) + 2, Math.min(l1 + l2 - 2, d0));
  tx *= d/d0; ty *= d/d0;
  const g = Math.atan2(ty, tx), a1 = g - Math.acos(Math.max(-1, Math.min(1, (l1*l1 + d*d - l2*l2)/(2*l1*d)))), a2 = Math.atan2(ty - l1*Math.sin(a1), tx - l1*Math.cos(a1));
  let T = (a1 - pk)*180/Math.PI, Kn = (a2 - pa)*180/Math.PI - T; while (Kn > 180) Kn -= 360; while (Kn < -180) Kn += 360;
  return {T, K: Kn, reach: l1 + l2};
}
function dropPose(N){   /* N = the normal standing pose, so the last beat can settle exactly into it */
  const d = S.drop, t = d.t, tau = t - DROP.Tf, o = {};
  const sp = Math.min(1, t/DROP.Tf);   /* faster fall = limbs dragged further up by the air */
  /* free fall: loose, out of phase, like a dropped doll */
  const F = {fT: -100 - 16*sp + 13*Math.sin(t*9.1), fK: 34 + 20*Math.sin(t*11.3 + 1), bT: -90 - 14*sp + 14*Math.sin(t*8.3 + 2.1), bK: 44 + 22*Math.sin(t*10.1 + 3),
             fA: -112 - 22*sp + 20*Math.sin(t*12.2), fE: -34 + 18*Math.sin(t*14 + 1), bA: -98 - 22*sp + 22*Math.sin(t*10.7 + 2), bE: -40 + 18*Math.sin(t*13 + 2.5),
             lean: -30 - 8*sp + 4*Math.sin(t*7), head: -16 + 6*Math.sin(t*8)};
  if (tau < 0) { Object.assign(o, F, {fFoot: 12, bFoot: 16, lift: DROP.sit, hx: -170, w: 1}); return o; }
  const SL = N.lift, hipH = trk([[0, DROP.sit - 10], [0.07, DROP.sit - 16], [0.24, DROP.sit], [1.5, DROP.sit], [1.78, DROP.sit + 26], [2.3, 262], [2.62, 250], [3.05, 380], [3.45, SL], [4.15, SL]], tau);
  const hx = trk([[0, -170], [1.5, -170], [1.8, -150], [2.3, -28], [2.62, -24], [3.45, 0], [4.15, 0]], tau);
  o.lift = hipH; o.hx = hx;
  o.lean = trk([[0, F.lean], [0.11, 26], [0.3, 4], [0.58, -24], [1.3, -21], [1.62, 14], [2.0, 44], [2.3, 40], [2.62, 43], [3.1, 26], [3.5, -5], [3.8, 3], [4.15, 0]], tau);
  o.head = trk([[0, F.head], [0.09, 30], [0.27, -14], [0.5, 12], [0.82, 16], [0.94, 23], [1.03, 9], [1.12, 22], [1.21, 10], [1.32, 14], [1.6, 2], [2.0, 12], [2.62, 16], [3.2, 4], [3.5, -10], [3.85, 2], [4.15, 0]], tau);
  o.fA = trk([[0, F.fA], [0.13, -36], [0.3, 44], [0.52, 58], [1.3, 54], [1.62, -8], [2.0, -44], [2.3, -74], [2.62, -72], [3.1, -30], [3.48, 30], [3.78, 26], [4.15, N.fA]], tau);
  o.fE = trk([[0, F.fE], [0.13, -52], [0.3, -24], [0.52, -10], [1.3, -12], [1.62, -52], [2.0, -22], [2.3, -34], [2.62, -40], [3.1, -52], [3.48, -24], [3.62, -34], [3.78, -22], [4.15, N.fE]], tau);
  o.bA = trk([[0, F.bA], [0.16, -30], [0.34, 48], [0.56, 62], [1.62, 50], [2.02, 6], [2.3, -34], [2.62, -62], [3.15, -18], [3.6, 2], [4.15, N.bA]], tau);
  o.bE = trk([[0, F.bE], [0.16, -48], [0.34, -22], [0.56, -8], [1.62, -8], [2.02, -6], [2.3, -42], [2.62, -42], [3.15, -30], [4.15, N.bE]], tau);
  /* legs: ankle targets in ground space, solved back to joint angles */
  const AH = 46, nearPlant = N.fAx + 6, farPlant = N.bAx - 4;
  const leg = (back, hip, plantX, t0, t1) => {   /* t0..t1 = when this foot is pulled in and planted */
    const jy = hipH - hip.y, R = legIK(1, 0, back).reach - 14;
    const ext = h => hx + hip.x + Math.sqrt(Math.max(1, R*R - Math.pow(jy - h, 2)));
    const u = Math.max(0, Math.min(1, (tau - t0)/(t1 - t0))), e = u*u*(3 - 2*u);
    const kick = tau < 0.5 ? 26*Math.exp(-tau*9)*Math.abs(Math.sin(tau*17)) : 0;   /* heels slap the ground and rattle */
    const rest = lerp(18, AH, e);   /* leg out straight: the heel rests on the floor; planted: the sole does */
    const ay = rest + kick + 64*Math.sin(u*Math.PI)*(u > 0 && u < 1 ? 1 : 0);
    const ax = lerp(ext(18), plantX, e), ik = legIK(ax - (hx + hip.x), jy - ay, back);
    return {T: ik.T, K: ik.K, flat: e};
  };
  const n = leg(false, N.hipF, nearPlant, 1.36, 1.8), b = leg(true, N.hipB, farPlant, 1.84, 2.3);
  const slam = ss(Math.min(1, tau/0.09));   /* the legs keep falling for a few frames after the hips stop */
  o.fT = lerp(F.fT, n.T, slam); o.fK = lerp(F.fK, n.K, slam); o.bT = lerp(F.bT, b.T, slam); o.bK = lerp(F.bK, b.K, slam);
  o.fFoot = lerp(14, -(o.fT + o.fK), n.flat); o.bFoot = lerp(18, -(o.bT + o.bK), b.flat);
  /* settle into the normal standing pose */
  const w = o.w = 1 - ss(Math.max(0, Math.min(1, (tau - 3.75)/0.4)));
  for (const k of ['fT', 'fK', 'bT', 'bK', 'fA', 'fE', 'bA', 'bE', 'fFoot', 'bFoot', 'lift']) o[k] = lerp(N[k], o[k], w);
  o.hx *= w; o.head *= w;
  return o;
}
function dropFace(){ const tau = S.drop.t - DROP.Tf;
  return tau < 0 ? 'h_shock' : tau < 0.62 ? 'h_hurt' : tau < 0.98 ? 'h_tired' : tau < 1.1 ? 'h_blink' : tau < 1.34 ? 'h_tired' : tau < 2.3 ? 'h_hurt' : tau < 2.62 ? 'h_tired' : tau < 3.3 ? 'h_hurt' : tau < 3.52 ? 'h_blink' : tau < 3.85 ? 'h_tired' : 'h_neutral'; }
function updateDrop(dt){
  const d = S.drop; if (!d.freeze && !d.hold && !d.snd && d.t < DROP.Tf*0.6) { d.snd = 1; if (window.__skfx) window.__skfx.play('lfall', 1.2 + d.t); }   /* F16 (no impact at its start), cued so the rush peaks as he lands */ const t0 = d.t; if (!d.freeze && !d.hold) d.t += dt*(d.t > DROP.Tf ? DROP.up : 1); if (t0 < DROP.Tf && d.t >= DROP.Tf) if (window.__skfx) window.__skfx.play('lland'); if (t0 < DROP.Tf + 1.5 && d.t >= DROP.Tf + 1.5) if (window.__skfx) window.__skfx.play('lup'); if (t0 < DROP.Tf + 2.3 && d.t >= DROP.Tf + 2.3) if (window.__skfx) window.__skfx.play('lstep');   /* Y11 as his foot plants and he stands */   /* G6 as he hits the ground, Y3 as he starts to get up */   /* a tap skips to the next phase (see the tap handler), never speeds it up */ const tau = d.t - DROP.Tf;   /* once he's down, the whole get-up plays DROP.up times faster */
  S.vx = 0; S.vy = 0; S.gnd = true; S.plat = null; S.fy = 0; S.face = 1; S.atk = 0; S.rb = 0; S.knockT = 0; S.knockFrom = null;
  if (tau < 0) S.y = -(DROP.H - DROP.g*d.t*d.t/2);
  else if (tau < DROP.Tb) S.y = -(DROP.e*DROP.v0*tau - DROP.g*tau*tau/2);   /* one small dead bounce */
  else S.y = 0;
  if (tau >= 0 && !d.hit) { d.hit = true; S.shake = 0.28; S.land = 1; S.hitstop = 0.04;
    const bx = S.x - 34;
    for (let i = 0; i < 16; i++) fx.push({k: 'dust', x: bx + (Math.random() - .5)*70, y: GROUND_Y - 2, vx: (i < 8 ? -1 : 1)*(60 + Math.random()*240), vy: -30 - Math.random()*110, t: 0, r: 5 + Math.random()*9}); }
  if (tau >= DROP.Tb && !d.hit2 && tau < 1) { d.hit2 = true; for (let i = 0; i < 5; i++) fx.push({k: 'dust', x: S.x - 34 + (Math.random() - .5)*50, y: GROUND_Y - 2, vx: (Math.random() - .5)*160, vy: -20 - Math.random()*40, t: 0, r: 4 + Math.random()*5}); }
  if (tau >= DROP.end && !d.freeze) { S.drop = null; S.y = 0; }
}
/* Nov 29 (approved): sprint form (vault test, by speed level) and small life touches (test version) */
function sprK(){ try { return window.__FT && window.__VLT && window.__VLT.on && !S.skate ? window.__VLT.lv/5 : -1; } catch (_) { return -1; } }
const SPR_B = {}; function sprBase(k){ const key = k.toFixed(2); if (SPR_B[key] != null) return SPR_B[key]; let s = 0; const n = 32;
  for (let i = 0; i < n; i++) { const p = i/n, M = (g, q) => { const u = ((q % 1) + 1) % 1, rec = Math.max(0, Math.sin(Math.PI*Math.min(1, Math.max(0, (u - 0.40)/0.42)))), push = Math.max(0, Math.sin(Math.PI*Math.min(1, Math.max(0, (u - 0.22)/0.26)))); return [g[0]*(1 + 0.2*k) - 10*k*rec, Math.min(150, g[1]*(1 + 0.12*k) + 34*k*rec), g[2] + 16*k*push - 8*k*rec]; };
    const F = M(gait(p, RUN), p), B = M(gait(p + 0.5, RUN), p + 0.5); s += Math.max(footLow(-12*(1 + 0.3*k), 0, F[0], F[1], F[2] - F[0] - F[1]).low, footLow(12*(1 + 0.3*k), 0, B[0], B[1], B[2] - B[0] - B[1], true).low); }
  return (SPR_B[key] = s/n); }
function lifeLH(walk, ph){ let lean = 0, head = 0; if (!window.__FT || S.skate || S.drop || S.combo) return {lean, head};
  const lu = S.t - (S.lgT ?? -9); if (S.gnd && lu >= 0 && lu < 0.7) { const g = Math.exp(-lu*7)*Math.sin(Math.min(Math.PI/2, lu*14)), hd = lu < 0.04 ? 0 : Math.exp(-(lu - 0.06)*8)*Math.sin((lu - 0.04)*16); lean += 12*g; head += 10*Math.max(0, hd); }   /* the chest folds over, the head nods a beat after the body */
  const sw = (1 - walk)*(S.gnd ? 1 : 0)*((S.atk || 0) > 0 ? 0 : 1); if (sw > 0) { const br = Math.sin(2*Math.PI*S.t/1.3); lean += 1.2*br*sw; head -= 1.2*br*sw; }
  const k = sprK(); if (k >= 0 && S.gnd) { const kM = Math.max(k, 0.6), step = Math.sin(4*Math.PI*(ph - 0.06)), w = S.rb*walk; lean += (10*k + kM*step)*w; head += (-8*k - 0.8*kM*step)*w; }   /* sprint: pitched into each stride, the head working against it */
  return {lean, head}; }
function drawPuppet() {
  if ((S.land || 0) > (S.__pl ?? 0) + 0.3) S.lgT = S.t; S.__pl = S.land || 0;   /* when he last landed (life touches) */
  const walk = Math.min(1, Math.abs(S.vx)/(WALK_SPEED*0.55));
  const air = !S.gnd || S.y - S.fy < -1;
  const ph = S.phase, tw = ph*2*Math.PI;
  const C = limbs(ph, walk, air);
  const wrist = 1 - S.rb;
  const AP0 = atkPose();
  USE_FIST = !!(AP0 && (S.atkType === 'punch' || (window.__NEW && S.atkType === 'kick' && S.atkV)) && AP0.w > 0.12);   /* Dec 1: fists closed on the new kicks too */

  // motion blur: faint copies of each limb at where it was a moment ago (only at speed, not mid-jump)
  const blur = S.rb*walk*(1-S.ab);
  const mk = list => blur > 0.05 ? list.map(([d,a]) => ({L:limbs(ph-d, walk, air), a:a*blur})) : [];
  let armGhosts = mk([[0.02,0.28],[0.04,0.16],[0.06,0.08]]);
  let legGhosts = mk([[0.015,0.38],[0.03,0.28],[0.047,0.2],[0.065,0.13],[0.085,0.08],[0.105,0.04]]);
  if (AP0) {
    const A = atkDef(), p = AP0.p, f = A.fast;
    const amt = p < f[0] ? 0 : p > f[1] ? Math.max(0, 1 - (p - f[1])/0.12) : 1;
    if (amt > 0.02) {
      const atkG = list => list.map(([d,a]) => { const keep = S.atk; S.atk += d; const L = limbs(ph, walk, air); S.atk = keep; return {L, a:a*amt}; });
      /* Dec 1 (editor version): PAINTED motion blur on punches and kicks (the user dislikes visible "ghost" copies). Instead of 5 spaced copies, the striking pose is
         stamped 30 times, packed 2 ms apart and each very faint, so they melt into one soft smear that's solid next to the limb and fades out along the swing. */
      const G = window.__NEW ? atkG(Array.from({length: 30}, (_, i) => { const q = (i + 1)/30; return [0.064*q, 0.085*Math.pow(1 - q, 1.3)]; }))
        : atkG([[0.012,0.42],[0.024,0.3],[0.036,0.2],[0.05,0.12],[0.065,0.06]]);
      armGhosts = G; if (S.atkType === 'kick' || S.atkType === 'mma' || (S.atkV && S.atkType === 'punch')) legGhosts = G;
    }
  }
  const withGhosts = (draw, G = armGhosts) => {
    for (let i = G.length-1; i >= 0; i--) { ctx.save(); ctx.globalAlpha = G[i].a; draw(G[i].L); ctx.restore(); }
    REC = true; draw(C); REC = false;
  };

  const breathe = Math.sin(S.t*2.2)*(1-walk);
  const aw = AP0 ? AP0.w : 0, ak = AP0 ? AP0.k : {};
  const fc = S.combo && S.combo.type === 'fling' ? S.combo : null;
  const flingLean = fc ? (fc.t < 0.26 ? -22*ss(Math.max(0, (fc.t - 0.12)/0.14)) : fc.t < 0.5 ? lerp(-22, 26, Math.pow(Math.min(1,(fc.t - 0.26)/0.22), 1.6)) : 26*(1 - ss(Math.min(1, (fc.t - 0.5)/0.3)))) : 0;
  const DPz = S.drop && S.drop.pose;
  let lean = lerp(lerp(lerp(lerp(4.5, 20, S.rb)*walk, 32, S.db), -5, S.ab*(1 - aw)), ak.lean ?? 0, aw) - 22*S.hurt + flingLean;   // in the air: chest out, a slight arch
  const hunch = (ak.hunch ?? 0)*aw + (S.pre > 0 && S.gnd ? ss(1 - S.pre/0.085)*0.9 : 0), twist = (ak.twist ?? 0)*aw;   // shoulders hunch in the crouch
  if (DPz) lean = lerp(lean, DPz.lean, DPz.w);
  const FSd = flipS(); if (FSd) lean = lerp(lean, FSd.k.lean, FSd.w);   /* somersault */
  const JKc = S.combo && S.combo.jk ? S.combo : null; if (JKc) lean = jkLean(Math.min(1, JKc.t/COMBO_TIME.knee));   /* jumping kick */
  const atkDrop = (ak.drop ?? 0)*aw*14 - (ak.hop ?? 0)*aw/CHAR_SCALE;
  const sway = Math.sin(tw)*2.2*walk*(1-S.rb*0.7);               // shoulder roll, once per stride
  const shoulderShift = -C.roll*7*walk;              // shoulders go the opposite way of hips
  const LT = lifeLH(walk, ph); lean += LT.lean;   /* Nov 29: life touches and sprint form (torso and head) */
  const headNod = Math.sin(tw*2 - 0.9)*2.5*walk*(1-S.rb) - 4*S.rb + LT.head;
  const torsoBounce = Math.sin(tw*2 - 0.9)*5*walk*(1-S.rb);

  ctx.save();
  ctx.scale(S.face, 1);
  ctx.translate(DPz ? DPz.hx : 0, -C.lift + atkDrop);
  if (FSd && FSd.spin) { ctx.translate(0, -80); ctx.rotate(rad(FSd.spin)); ctx.translate(0, 80); } if (FSd && S.som) S.som.ls = FSd.spin || (FSd.s > 0.5 ? 360 : 0);   /* the somersault turns him around his middle */
  // back arm + back leg, behind the body
  ctx.save(); ctx.rotate(rad(lean + sway*0.5)); ctx.translate(shoulderShift - twist*0.8, torsoBounce - hunch*12);
  xp([95, -20], 1); withGhosts(L => arm(50, L.bA, L.bE, true, -L.bE*0.3*wrist)); ctx.restore();
  withGhosts(L => { ctx.save(); ctx.translate(L.hipB.x, L.hipB.y); xp([45, 40], 1); legAt(L.bT, L.bK, L.bFoot, true); ctx.restore(); }, legGhosts);
  withGhosts(L => { ctx.save(); ctx.translate(L.hipF.x, L.hipF.y); xp([-45, 40], 1); legAt(L.fT, L.fK, L.fFoot, false); ctx.restore(); }, legGhosts);
  // torso + head pivot from the hips
  ctx.save();
  ctx.rotate(rad(lean + sway*0.5));
  ctx.translate(shoulderShift*0.5, torsoBounce + breathe*2);
  if (KICK_W) drawKicksHook();
  ctx.save(); ctx.translate(0, SHOULDER_Y-30); piece('torso', P.torso); ctx.restore();
  ctx.save(); ctx.translate(HEAD_FWD + shoulderShift*0.4 + hunch*6, NECK_Y + 22 + breathe*1.2 + hunch*14); xp([8, -95], 1); try { if (window.__NEW) window.__HEADP = ctx.getTransform().transformPoint(new DOMPoint(0, -70)); } catch (_) {}   /* Nov 30: where his head is on screen, so the vault arrow can sit right over it */
  ctx.rotate(rad(FLT(13, 6) + ((S.panic || 0) > 0 || S.pitFall ? 24 : -14*S.ab) + headNod + sway*0.4 - 20*S.db - 14*S.hurt + hunch*8 + (DPz ? DPz.head : 0) + (FSd ? FSd.k.head*FSd.w : 0) + (JKc ? 6 : 0) + 15*Math.max(0, (NPH.k - 0.4)/0.6))); const hk = faceKey(); piece(hk, P[hk]); ctx.restore();
  ctx.translate(shoulderShift*0.5 + twist, -hunch*12);
  { const k = NPH.k, e = v => v*v*(3 - 2*v), a = e(Math.min(1, k/0.4)), b = e(Math.max(0, (k - 0.4)/0.6)), PZ = window.__pz || (img.phoneArm ? [16, -34, -14, -84, 6] : [16, -34, -18, -98, 6]);   /* pocket pose, then the look-at-phone pose */
    xp([-95, -20], 1); withGhosts(L => { const fA = lerp(lerp(L.fA, PZ[0], a), PZ[2], b), fE = lerp(lerp(L.fE, PZ[1], a), PZ[3], b); arm(-61, fA, fE, false, lerp(-fE*0.3*wrist, PZ[4], b)); }); }
  ctx.restore();
  ctx.restore();
}
// which face to show right now (priority order)
let FACE_OVR = null;   // home screen can force a face
function faceKey(){
  if (window.__vfzHide && img.h_blink) return 'h_blink';   /* Nov 30: eyes closed for the whole "Follow the arrow" freeze */
  if (FACE_OVR) return FACE_OVR;
  if (NPH.k > 0.5 && !S.drop) return img.h_down ? 'h_down' : 'h_blink';   /* eyes down on the phone */
  if (S.drop) return dropFace();
  const draining = demons.some(d => d.type === 'scam' && d.state === 'scan');
  if (S.hurt > 0.15) return 'h_hurt';
  if (!S.gnd && S.y > 20) return 'h_shock';
  if (draining) return 'h_shock';
  if (S.atk > 0 || S.combo) return 'h_fierce';
  if ((S.chew || 0) > 0) return 'h_chew';
  if ((S.smirk || 0) > 0) return 'h_smirk';
  if ((S.blink || 0) > 0) return 'h_blink';
  if (S.focus < 30) return 'h_tired';
  return 'h_neutral';
}
function legAt(th, kn, ft, back){ { const b = back ? 3 : 0; th += FLT(7 + b, 7); kn += FLT(8 + b, 11); ft += FLT(9 + b, 9); }
  const sfx = back?'B':'A';
  ctx.rotate(rad(th));
  const k = back ? LEN.thighB : LEN.thighA;
  // calf + shoe first, so the thigh sits on top of the knee
  ctx.save();
  ctx.translate(k[0], k[1]); xp(k, 0.18); if (REC && !back) { const m = ctx.getTransform(); KNEE.x = m.e; KNEE.y = m.f; } ctx.rotate(rad(kn));
  const a = piece('shin'+sfx, P['shin'+sfx], back);
  ctx.save(); ctx.translate(a[0], a[1]); xp(a, 0.18); ctx.rotate(rad(ft));
  if (REC && !back) { const m = ctx.getTransform(); FOOT.x = m.e; FOOT.y = m.f; }
  piece('shoe'+sfx, P.shoe, back);
  ctx.restore();
  if (!EXP) {
  // rounded knee: same olive as the pants, so the bend reads as one pant leg
  ctx.beginPath(); ctx.arc(back?3:-2, 2, back?38:40, 0, Math.PI*2);
  ctx.fillStyle = back ? '#48432f' : '#655c46'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#141414';
  ctx.beginPath(); ctx.arc(back?3:-2, 2, back?38:40, rad(-kn-35), rad(45)); ctx.stroke(); // outline on the front of the knee only
  }
  ctx.restore();
  piece('thigh'+sfx, P['thigh'+sfx], back);
}

