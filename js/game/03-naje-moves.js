function resize() {
  const dpr = Math.min(2, window.devicePixelRatio||1);
  cv.width = innerWidth*dpr; cv.height = innerHeight*dpr;
}
addEventListener('resize', resize);

let last = 0;
// ================= combat =================
// ---- attack choreography: keyframes over the swing (p = 0..1) ----
const ATK = {
  // boxer right hook: shoulders hunch, fist cocks back, far (left) leg steps back, hook whips around at shoulder height
  punch: { time: 0.46, strike: 0.40, fast: [0.26, 0.5], keys: [
    [0.00, {fT:-10,fK:16, bT:16,bK:12, fA:10, fE:-60,  bA:-30,bE:-120, lean:4,  hunch:0.3, twist:0}],
    [0.26, {fT:-14,fK:20, bT:30,bK:14, fA:42, fE:-118, bA:-48,bE:-132, lean:8,  hunch:1, twist:-6}],
    [0.40, {fT:-16,fK:22, bT:32,bK:14, fA:-90,fE:-54,  bA:-38,bE:-136, lean:20, hunch:1, twist:10}],
    [0.62, {fT:-16,fK:22, bT:32,bK:14, fA:-86,fE:-60,  bA:-38,bE:-136, lean:18, hunch:1, twist:8}],
    [1.00, {fT:-12,fK:18, bT:22,bK:12, fA:-10,fE:-90,  bA:-36,bE:-120, lean:8,  hunch:0.6, twist:0}],
  ]},
  // stomp: right knee hikes high, arms flare out, then the foot drives down while the elbows pump down with it
  // stomp: back leg stays long and planted (rising onto its toes), right knee hikes way up, then the foot drives down
  // through the head and plants flat on the ground
  kick: { time: 0.66, strike: 0.54, fast: [0.46, 0.66], keys: [
    [0.00, {fT:-6,  fK:12,  bT:4, bK:8, fA:0,  fE:-20, bA:0,  bE:-20,  lean:2,  hunch:0,   drop:0,   fF:-6,  bF:-12}],
    [0.20, {fT:-62, fK:84,  bT:5, bK:6, fA:-30,fE:-70, bA:28, bE:-70,  lean:-2, hunch:0.2, drop:0,   fF:24,  bF:-4}],
    [0.40, {fT:-126,fK:130, bT:6, bK:4, fA:-66,fE:-98, bA:50, bE:-106, lean:-8, hunch:0.4, drop:0,   fF:40,  bF:22}],
    [0.47, {fT:-130,fK:122, bT:6, bK:4, fA:-74,fE:-102,bA:56, bE:-110, lean:-10,hunch:0.5, drop:0,   fF:34,  bF:24}],
    [0.54, {fT:-74, fK:52,  bT:7, bK:5, fA:-30,fE:-70, bA:32, bE:-76,  lean:6,  hunch:0.8, drop:0.3, fF:6,   bF:10}],
    [0.64, {fT:-30, fK:18,  bT:8, bK:8, fA:-16,fE:-56, bA:20, bE:-58,  lean:12, hunch:1,   drop:1,   fF:-12, bF:-16}],
    [0.80, {fT:-30, fK:20,  bT:8, bK:10,fA:-14,fE:-56, bA:20, bE:-58,  lean:12, hunch:0.9, drop:0.9, fF:-10, bF:-18}],
    [1.00, {fT:-12, fK:14,  bT:6, bK:10,fA:0,  fE:-30, bA:4,  bE:-30,  lean:4,  hunch:0.2, drop:0,   fF:-2,  bF:-16}],
  ]},
};
/* Nov 29 test version: MMA HIGH KICK, every other punch on the ground. Same timing and the same hit zone as the punch (so it plays exactly the same), the shin whipping to head height instead of the hook */
ATK.mma = { time: 0.46, strike: 0.40, fast: [0.26, 0.52], keys: [
  [0.000, {lean:8, fT:34, fK:34, fF:2, bT:-32, bK:10, bF:14, fA:-62, fE:-104, bA:-70, bE:-108, hunch:0, twist:0}],   /* far foot plants, guard up */
  [0.080, {lean:8, fT:34, fK:34, fF:2, bT:-32, bK:10, bF:14, fA:-62, fE:-104, bA:-70, bE:-108, hunch:0, twist:0}],
  [0.173, {lean:0, fT:-30, fK:96, fF:34, bT:-16, bK:18, bF:-2, fA:-58, fE:-110, bA:-72, bE:-112, hunch:0, twist:0}],   /* knee drives up */
  [0.253, {lean:-14, fT:-96, fK:128, fF:64, bT:-4, bK:10, bF:0, fA:-40, fE:-100, bA:-78, bE:-116, hunch:0, twist:0}],   /* chamber */
  [0.347, {lean:-30, fT:-132, fK:60, fF:32, bT:4, bK:4, bF:14, fA:10, fE:-40, bA:-84, bE:-118, hunch:0, twist:0}],   /* the whip */
  [0.400, {lean:-40, fT:-146, fK:0, fF:62, bT:8, bK:2, bF:24, fA:46, fE:-16, bA:-88, bE:-120, hunch:0, twist:0}],   /* impact: leg straight at head height */
  [0.500, {lean:-38, fT:-142, fK:10, fF:60, bT:10, bK:2, bF:22, fA:44, fE:-18, bA:-88, bE:-120, hunch:0, twist:0}],
  [0.680, {lean:-12, fT:-92, fK:124, fF:60, bT:16, bK:8, bF:-4, fA:-30, fE:-96, bA:-74, bE:-112, hunch:0, twist:0}],   /* snap back */
  [0.940, {lean:12, fT:-34, fK:14, fF:14, bT:30, bK:26, bF:4, fA:-20, fE:-80, bA:-40, bE:-86, hunch:0, twist:0}],   /* steps down */
  [1.000, {lean:12, fT:-34, fK:14, fF:14, bT:30, bK:26, bF:4, fA:-20, fE:-80, bA:-40, bE:-86, hunch:0, twist:0}] ]};
/* Dec 1 (editor version): WIDE PUNCHES. Ground punches rotate: A crescent hook, B overhand, then the original punch (approved on the motion test
   https://claude.ai/artifact/G2TZau1ST4wphqtffJxz4H). Same timing and hit moment as the punch; S.atkType stays 'punch' and S.atkV names the variant.
   These keys use ABSOLUTE foot angles (fF/bF, 0 = flat) and are joined with a smooth curve (no stop at each key) so the fist travels one continuous arc.
   left(p) = his left arm, [angle from straight down, elbow]: relaxed, elbow slightly bent, fist closed; swings forward a little while loading, back past the hip on the hit.
   The back foot stays planted (02 limbs: knee, then thigh, eased until the back foot reaches the street). fA past 180 = the arm keeps wheeling the same way (B goes over the top). */
const WLEFT = p => { const ss0 = x => x*x*(3-2*x), cl = v => Math.max(0, Math.min(1, v)), load = ss0(cl(p/0.25))*(1 - ss0(cl((p - 0.27)/0.13))), hit = ss0(cl((p - 0.3)/0.1))*(1 - ss0(cl((p - 0.62)/0.38))); return [-6 - 14*load + 14*hit, -26 - 6*load - 4*hit]; };
ATK.hook = { time: 0.46, strike: 0.40, fast: [0.27, 0.52], curve: true, plant: true, left: WLEFT, keys: [
  [0.00, {fT:-10, fK:16, fF:0,  bT:16, bK:12, bF:4,  fA:10,  fE:-60,  lean:4,   twist:0,   hunch:0.3}],   /* guard */
  [0.12, {fT:-14, fK:20, fF:0,  bT:20, bK:20, bF:2,  fA:64,  fE:-120, lean:-2,  twist:-8,  hunch:0.5}],   /* loading up */
  [0.25, {fT:-20, fK:24, fF:0,  bT:24, bK:28, bF:0,  fA:104, fE:-148, lean:-8,  twist:-16, hunch:0.6}],   /* cocked behind his shoulder, weight on the back leg */
  [0.32, {fT:-24, fK:30, fF:0,  bT:28, bK:20, bF:14, fA:66,  fE:-130, lean:6,   twist:-4,  hunch:0.8}],   /* hips fire, elbow leads */
  [0.36, {fT:-26, fK:34, fF:0,  bT:32, bK:14, bF:26, fA:-20, fE:-108, lean:15,  twist:8,   hunch:0.9}],   /* fist sweeping round past his chest */
  [0.40, {fT:-26, fK:36, fF:0,  bT:36, bK:10, bF:34, fA:-112,fE:-8,   lean:22,  twist:16,  hunch:1}],     /* impact: long and level at shoulder height, back heel up */
  [0.50, {fT:-26, fK:36, fF:0,  bT:36, bK:10, bF:34, fA:-104,fE:-16,  lean:25,  twist:18,  hunch:1}],
  [0.68, {fT:-22, fK:30, fF:0,  bT:30, bK:12, bF:20, fA:-60, fE:-70,  lean:16,  twist:10,  hunch:0.8}],
  [1.00, {fT:-10, fK:16, fF:0,  bT:16, bK:12, bF:4,  fA:10,  fE:-60,  lean:4,   twist:0,   hunch:0.3}] ]};
ATK.over = { time: 0.46, strike: 0.40, fast: [0.27, 0.54], curve: true, plant: true, left: WLEFT, keys: [
  [0.00, {fT:-10, fK:16, fF:0,  bT:16, bK:12, bF:4,  fA:10,  fE:-60,  lean:4,   twist:0,   hunch:0.3}],
  [0.12, {fT:-14, fK:20, fF:0,  bT:20, bK:16, bF:2,  fA:88,  fE:-132, lean:-3,  twist:-8,  hunch:0.4}],
  [0.25, {fT:-20, fK:24, fF:0,  bT:24, bK:16, bF:0,  fA:130, fE:-150, lean:-9,  twist:-16, hunch:0.4}],   /* elbow high, fist behind his head */
  [0.32, {fT:-24, fK:30, fF:0,  bT:28, bK:12, bF:14, fA:182, fE:-124, lean:4,   twist:-4,  hunch:0.6}],   /* elbow over the top */
  [0.36, {fT:-26, fK:34, fF:0,  bT:32, bK:8,  bF:26, fA:218, fE:-48,  lean:15,  twist:8,   hunch:0.85}],  /* whip */
  [0.40, {fT:-26, fK:36, fF:0,  bT:36, bK:6,  bF:34, fA:250, fE:-6,   lean:24,  twist:16,  hunch:1}],     /* impact: coming down onto it */
  [0.50, {fT:-26, fK:36, fF:0,  bT:36, bK:6,  bF:34, fA:262, fE:-12,  lean:28,  twist:18,  hunch:1}],
  [0.68, {fT:-22, fK:30, fF:0,  bT:30, bK:10, bF:20, fA:316, fE:-50,  lean:16,  twist:10,  hunch:0.8}],   /* keeps wheeling down past his hip */
  [1.00, {fT:-10, fK:16, fF:0,  bT:16, bK:12, bF:4,  fA:370, fE:-60,  lean:4,   twist:0,   hunch:0.3}] ]};   /* 370 = 10, one full turn */
function atkDef(){ const V = S.atkV && ATK[S.atkV]; return (V && V.base === S.atkType && V) || ATK[S.atkType]; }   /* Dec 1: a variant only applies to its own move type (punch or kick) */
function atkContact(){ const V = S.atkV && ATK[S.atkV]; return (V && V.base === S.atkType && CONTACT[S.atkV]) || CONTACT[S.atkType] || CONTACT.punch; }   /* Dec 1, 23:50: fixed: it called itself forever (froze the game with 'Maximum call stack size exceeded') */
ATK.hook.base = ATK.over.base = 'punch';
/* Dec 1 (editor version): KICK VARIATIONS for ground crawlers, rotating A soccer, B push, C low side kick (approved on the motion test
   https://claude.ai/artifact/1GfWGPiP1MF3zjPat1cQLh, test 6). Same time 0.66 / strike 0.54 as the stomp. Absolute foot angles, smooth curve, left arm hanging at his side,
   fists closed, ankle limits (ankle: true). x = how far he travels in puppet units (used only when there's no step-in target; see 22). */
const KLEFT = () => [3, -16];
ATK.soccer = { base: 'kick', time: 0.66, strike: 0.54, fast: [0.40, 0.68], curve: true, ankle: true, left: KLEFT, keys: [
  [0.00, {fT:-10,fK:16,fF:0,bT:16,bK:12,bF:4,fA:10,fE:-60,lean:4,twist:0,hunch:0.3,x:0}],
  [0.12, {fT:-30,fK:30,fF:10,bT:26,bK:22,bF:22,fA:30,fE:-70,lean:10,twist:0,hunch:0.2,x:70}],
  [0.24, {fT:30,fK:60,fF:120,bT:-26,bK:20,bF:0,fA:-24,fE:-70,lean:6,twist:0,hunch:0.2,x:160}],
  [0.40, {fT:46,fK:108,fF:199,bT:-18,bK:28,bF:0,fA:44,fE:-40,lean:-2,twist:-8,hunch:0.3,x:238}],
  [0.48, {fT:-8,fK:74,fF:111,bT:-16,bK:26,bF:0,fA:50,fE:-34,lean:-5,twist:0,hunch:0.3,x:254}],
  [0.54, {fT:-52,fK:18,fF:16,bT:-14,bK:24,bF:0,fA:54,fE:-30,lean:-10,twist:8,hunch:0.3,x:262}],
  [0.64, {fT:-96,fK:12,fF:-72,bT:-10,bK:18,bF:14,fA:48,fE:-34,lean:-16,twist:10,hunch:0.2,x:270}],
  [0.82, {fT:-40,fK:40,fF:4,bT:-6,bK:18,bF:4,fA:20,fE:-50,lean:0,twist:0,hunch:0.2,x:276}],
  [1.00, {fT:-10,fK:16,fF:0,bT:16,bK:12,bF:4,fA:10,fE:-60,lean:4,twist:0,hunch:0.3,x:280}] ] };
ATK.push = { base: 'kick', time: 0.66, strike: 0.54, fast: [0.42, 0.62], curve: true, ankle: true, left: KLEFT, keys: [
  [0.00, {fT:-10,fK:16,fF:0,bT:16,bK:12,bF:4,fA:10,fE:-60,lean:4,twist:0,hunch:0.3,x:0}],
  [0.16, {fT:-104,fK:132,fF:26,bT:-2,bK:22,bF:0,fA:-38,fE:-120,lean:8,twist:-6,hunch:0.8,x:-6}],
  [0.36, {fT:-118,fK:140,fF:20,bT:-6,bK:26,bF:0,fA:-34,fE:-124,lean:10,twist:-10,hunch:0.9,x:-10}],
  [0.47, {fT:-92,fK:70,fF:-10,bT:-14,bK:12,bF:10,fA:10,fE:-90,lean:-6,twist:2,hunch:0.6,x:30}],
  [0.54, {fT:-62,fK:0,fF:-48,bT:-26,bK:2,bF:22,fA:62,fE:-24,lean:-26,twist:10,hunch:0.3,x:86}],
  [0.62, {fT:-60,fK:0,fF:-46,bT:-28,bK:2,bF:24,fA:66,fE:-22,lean:-28,twist:12,hunch:0.3,x:98}],
  [0.76, {fT:-104,fK:128,fF:14,bT:-8,bK:14,bF:4,fA:-10,fE:-96,lean:-4,twist:0,hunch:0.5,x:112}],
  [1.00, {fT:-10,fK:16,fF:0,bT:16,bK:12,bF:4,fA:10,fE:-60,lean:4,twist:0,hunch:0.3,x:130}] ] };
ATK.side = { base: 'kick', time: 0.66, strike: 0.54, fast: [0.40, 0.64], curve: true, ankle: true, left: KLEFT, keys: [
  [0.00, {fT:-10,fK:16,fF:0,bT:16,bK:12,bF:4,fA:10,fE:-60,lean:4,twist:0,hunch:0.3,x:0}],
  [0.20, {fT:-80,fK:138,fF:60,bT:-4,bK:26,bF:0,fA:-30,fE:-100,lean:8,twist:-10,hunch:0.6,x:0}],
  [0.38, {fT:-84,fK:130,fF:50,bT:-14,bK:20,bF:0,fA:20,fE:-80,lean:-10,twist:-18,hunch:0.5,x:10}],
  [0.54, {fT:-62,fK:4,fF:-53,bT:-38,bK:4,bF:0,fA:70,fE:-24,lean:-40,twist:-6,hunch:0.3,x:30}],
  [0.64, {fT:-60,fK:6,fF:-50,bT:-40,bK:4,bF:0,fA:72,fE:-22,lean:-42,twist:-6,hunch:0.3,x:32}],
  [0.80, {fT:-80,fK:130,fF:52,bT:-10,bK:18,bF:0,fA:10,fE:-80,lean:-8,twist:-10,hunch:0.5,x:36}],
  [1.00, {fT:-10,fK:16,fF:0,bT:16,bK:12,bF:4,fA:10,fE:-60,lean:4,twist:0,hunch:0.3,x:40}] ] };
const crK = (p0, p1, p2, p3, t) => { const t2 = t*t, t3 = t2*t; return 0.5*((2*p1) + (-p0 + p2)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t2 + (-p0 + 3*p1 - 3*p2 + p3)*t3); };
const ss = x => x*x*(3-2*x);
function atkProgress(off = 0){ const A = atkDef(); return S.atk + off > 0 ? Math.min(1, 1 - (S.atk + off)/A.time) : -1; }
function atkPose(off = 0){
  const p = atkProgress(off); if (p < 0) return null;
  const A0 = atkDef(), K = A0.keys; let i = 0; while (i < K.length-2 && p >= K[i+1][0]) i++;
  if (A0.curve) { const k0 = K[Math.max(0, i-1)][1], k1 = K[i][1], k2 = K[i+1][1], k3 = K[Math.min(K.length-1, i+2)][1], t = Math.max(0, Math.min(1, (p - K[i][0])/(K[i+1][0] - K[i][0]))), k = {};
    for (const key of Object.keys(k1)) k[key] = crK(k0[key], k1[key], k2[key], k3[key], t);
    k.fF = k.fF - k.fT - k.fK; k.bF = k.bF - k.bT - k.bK;   /* absolute foot angles -> the relative ones the puppet uses */
    if (A0.ankle) { const lim = r => Math.max(-30, Math.min(60, ((r + 180) % 360 + 360) % 360 - 180)); k.fF = lim(k.fF); k.bF = lim(k.bF); }   /* the shoe never twists off the ankle */
    const L = A0.left(p); k.bA = L[0] - k.lean; k.bE = L[1]; if (k.fA > 180) k.fA -= 360;   /* same angle; keeps the ease back into his run from spinning the arm the long way round */
    const w = Math.min(1, p/0.12, (1-p)/0.22); return {k, w: ss(Math.max(0, w)), p}; }
  const [p0, a] = K[i], [p1, b] = K[i+1], t = ss(Math.max(0, Math.min(1, (p-p0)/(p1-p0))));
  const fa = a.fF ?? -(a.fT+a.fK), fb = b.fF ?? -(b.fT+b.fK);
  const k = {fF: lerp(fa, fb, t)};
  for (const key of Object.keys(a)) if (key !== 'fF') k[key] = lerp(a[key], b[key] ?? 0, t);
  if (a.bF === undefined) delete k.bF;
  const w = Math.min(1, p/0.12, (1-p)/0.22);   // ease in from his walk, ease back out
  return {k, w: ss(Math.max(0, w)), p};
}
// measured from the art: his front edge is 23px ahead of his center; demons' leading edges are 56 (flier) / 76 (crawler claws) behind theirs.
// They hold this distance while winding up, and the lunge ends exactly at his front edge.
const FRONT_EDGE = 23, LUNGE = 30, LEAD = { air: 56, ground: 76 };
const STOP = { air: FRONT_EDGE + LEAD.air + LUNGE, ground: FRONT_EDGE + LEAD.ground + LUNGE };
const REACH = [12, 175];
// where the fist / foot is at the moment of impact (measured), and where on each demon it should land
const CONTACT = { punch: {dx: 62, dy: -156, aim: -12}, kick: {dx: 54, dy: -52, aim: 0} }; CONTACT.mma = CONTACT.punch;   CONTACT.hook = {dx: 75, dy: -149, aim: -12}; CONTACT.over = {dx: 78, dy: -144, aim: -12}; CONTACT.soccer = {dx: 43, dy: -25, aim: 0}; CONTACT.push = {dx: 77, dy: -68, aim: 0}; CONTACT.side = {dx: 75, dy: -54, aim: 0};   /* Dec 1: the wide punches reach a bit further (measured on the motion test) */   /* the MMA kick hits where the punch does */
// demon body boxes relative to its anchor x and the ground line (measured from the art)
const BOX = { air: {x0: -52, x1: 70, y0: -262, y1: -72}, ground: {x0: -74, x1: 100, y0: -118, y1: 12}, scam: {x0: -62, x1: 46, y0: -205, y1: -10}, imp: {x0: -62, x1: 62, y0: -150, y1: 10}, pel: {x0: -70, x1: 60, y0: -55, y1: 45}, thief: {x0: -38, x1: 42, y0: -185, y1: 0} };
function contactHits(d){
  if (d.type === 'scam' && (S.y - S.fy > -40 || !['hover','aim','scan'].includes(d.state))) return false;
  const C = atkContact(), B = BOX[d.type], ax = d.x - d.lunge, dy = d.type === 'scam' ? d.hy : (d.dy || 0);
  const AP = atkPose(), hop = AP ? (AP.k.hop ?? 0)*AP.w : 0;
  const cx = S.x + C.dx*S.face, cy = S.y + C.dy - hop;
  const pad = d.turret ? 48 : window.__NEW && (d.type === 'ground' || d.type === 'air') ? 26 : 10;   // the crater fire-demon: generous reach, one hit takes it out   /* Dec 2 (test): fire demons get a little more reach: the soccer kick's toe used to stop 2 px short of a crawler waiting at its usual distance, so it never connected */
  if (d.type === 'imp') return false;   /* can't be hit: jump over it */
  if (d.turret) { const c = turretChest(d), fd = (c.x - S.x)*S.face, cy = c.y - GROUND_Y; return fd > -50 && fd < 220 && cy > S.y - 340 && cy < S.y + 90; }   /* Nov 23: the crater fire-flier: a hit from anywhere around his body connects, jumping at it included (the old box sat too low for a jump) */
  if (d.type === 'drone') { if (d.state === 'broke' || d.state === 'leave' || d.state === 'dead') return false; const fd = (d.x - S.x)*S.face; return fd > -70 && fd < 210 && d.y + 40 > S.y - 340 && d.y - 30 < S.y + 20; }   /* Nov 23: a jump that gets his fists anywhere near the drone's box connects (the old window missed at the top of a plain jump) */   /* jump up and punch it out of the air */
  if (d.type === 'pigeons') { if (d.state === 'dead') return false; const fx0 = S.x + S.face*60, fy = S.y - 150; const b = d.birds.filter(b => !b.gone && (b.x - S.x)*S.face > -70 && (b.x - S.x)*S.face < 200 && b.y > S.y - 310 && b.y < S.y + 40).sort((a, c) => Math.hypot(a.x - fx0, a.y - fy) - Math.hypot(c.x - fx0, c.y - fy))[0]; if (b) d.hitBird = b; return !!b; }   /* Nov 23: anywhere from his feet to above his head, just behind him to well in front: up on a bounce, a bird down at his legs still gets punched */   /* Nov 23: a wider reach, on both sides of his fist, so swinging up into a flock from a platform connects */
  if (d.type === 'gate') { const hd = (gateHeadX(d) - S.x)*S.face; return hd > -60 && hd < 150 && S.y - S.fy > -230; }   /* Nov 23: the Gator Gate's head: a generous zone in front of it, no need to get right up in its face */
  if (d.type === 'floatie') return (d.x - S.x)*S.face > -30 && Math.abs(d.x - (S.x + S.face*70)) < 150 && (d.y || 0) > S.y - 240;   /* the floatie: a big soft target, anything that swings at it connects */
  if (d.type === 'imp_old') return cx >= ax + B.x0 - 24 && cx <= ax + B.x1 + 24 && cy >= B.y0 + dy - 24 && cy <= B.y1 + 10;   /* a puddle of water: any hit that reaches its height bursts it */
  return cx >= ax + B.x0 - pad && cx <= ax + B.x1 + pad && cy >= B.y0 + dy - pad && cy <= B.y1 + dy + pad;
}                            // world px in front of him that a hit lands
const DEMON = { air:{h:175, y:-160}, ground:{h:75, y:0}, scam:{h:200, y:0}, imp:{h:100, y:0}, pel:{h:120, y:0}, thief:{h:185, y:0} };
const MID = { air: -160, ground: -45, scam: -110, imp: -55, pel: -130, thief: -100 };   // where on each enemy hit effects go (relative to the ground)
let demons = [], fx = [], spawnT = 4.5, viewWNow = 900;
let attackQueued = false, PAUSED = false;
function setPause(on){ if (on && !PAUSED) if (window.__skfx) window.__skfx.play('pause'); PAUSED = on; if (!on) { const p = document.getElementById('paused'); p.classList.remove('set'); const c = document.getElementById('credBox'); if (c) c.classList.remove('on'); } document.getElementById('paused').style.display = on ? 'flex' : 'none'; document.getElementById('bp').textContent = on ? '▶' : '❚❚'; keys.run = false; keys.duck = false; keys.r = false; keys.l = false; }

function frontDist(d){ return ((d.type === 'gate' ? gateHeadX(d) + 30 : d.x) - S.x)*S.face; }   /* the Gator Gate is long: what counts is its head */
function startAttack(){
  if (S.skate && !S.combo && !S.over && !S.drop) { if (!golemRailHit('l', true)) skHit(); return; }   /* on the board: tapping attack at a golem does the board attack (rail, ground or air) */
  if (S.combo || S.over || S.drop || S.skate) return;   /* no hitting on the board */
  if (BOSS.on) { bossAttack(); return; }
  { const gd = demons.find(q => q.type === 'golem' && tgStage(q) === 2 && q.state !== 'ash' && q.state !== 'dead' && Math.abs(q.x - S.x) < 230);   /* the half-size golem: every attack is a spinning stomp */
    if (gd && !(gd.stT != null && S.t - gd.stT < 0.6)) { gd.stT = S.t; const hop = S.y - S.fy > -20; startCombo(gd); if (hop) { S.vy = -1000; S.gnd = false; S.combo.hop = true; } return; } }
  if (S.y - S.fy < -20) {   // airborne: jump + attack = combo finisher on a nearby demon
    // only when he's genuinely on top of it: close in front, and (for the flier) up at its height
    let near = null, best = 1e9;
    for (const d of demons) {
      const fd = (d.x - (d.lunge || 0) - S.x)*(d.type === 'slushie' ? S.face : 1), ok = d.type === 'ground' ? (fd > (window.__FT ? -45 : 25) && fd < (window.__FT ? 200 : 140)) : d.type === 'slushie' ? (!['shat', 'dead', 'slide'].includes(d.state) && fd > -20 && fd < 190 && S.y - S.fy < -40) : (fd > 40 && fd < 150 && S.y - S.fy < -70);   /* Nov 23: jump + attack over a slushie: stomp it */
      if (d.type !== 'scam' && d.type !== 'imp' && d.type !== 'pel' && d.type !== 'thief' && d.type !== 'golem' && d.type !== 'drone' && d.type !== 'pigeons' && !d.turret && !['dead','held'].includes(d.state) && !(window.__NEW && d.state === 'exitR') && ok && fd < best) { best = fd; near = d; } }   /* Dec 1 (editor version): an enemy that is leaving can't be hit (flying off a pole he used to catch it from behind, and the hit stopped the fling) */
    if (!near) { const g = demons.find(q => q.type === 'golem' && !q.cube && tgStage(q) < 2 && !(window.__NEW && q.hp > 2) && q.state !== 'ash' && q.state !== 'dead' && S.y - S.fy < -70 && (q.x - S.x)*S.face > -100*TG_SC[tgStage(q)] && (q.x - S.x)*S.face < 100*TG_SC[tgStage(q)] + 170);   /* Nov 23: jump + attack near a trash golem: dive onto his head like the flier finisher (Dec 2 test: only as the killing blow; a stomp counts 2, so only at 2 HP or less) */
      if (g) { S.face = g.x >= S.x ? 1 : -1; startCombo(g); if (S.y > -218*TG_SC[tgStage(g)] - 70) { S.combo.hop = true; S.vy = Math.min(S.vy, -950); } return; } }   /* below his head: spring up over it first */
    if (near) { if (L.tutorial && near.type === 'ground') TUT.slamD = near; startCombo(near); return; }
    { const dq = demons.find(q => q.type === 'drone' && !['broke', 'leave', 'dead', 'in'].includes(q.state) && Math.abs(q.x - S.x) < 210 && q.y + 40 > S.y - 340); if (dq && Math.abs(dq.x - S.x) > 25) S.face = dq.x > S.x ? 1 : -1; }   /* up near the drone: turn to it */
    { const pq = demons.find(q => q.type === 'pigeons' && q.state !== 'dead'); if (pq) { const b = pq.birds.filter(b => !b.gone && Math.abs(b.x - S.x) < 200 && b.y > S.y - 310 && b.y < S.y + 40).sort((a, c) => Math.abs(a.x - S.x) - Math.abs(c.x - S.x))[0]; if (b && Math.abs(b.x - S.x) > 25) S.face = b.x > S.x ? 1 : -1; } }   /* up among the flock: turn to the nearest bird */
  }
  if (S.atk > 0 || S.db > 0.3 || S.hurt > 0.4) return;
  { const alive = d => !['dead', 'ash', 'held'].includes(d.state) && !d.turret;   /* he punches the way he's facing; he only spins round for an enemy right behind him with nothing in front */
    const back = demons.some(d => alive(d) && -frontDist(d) > 10 && -frontDist(d) < (d.type === 'thief' ? 100 : 170));
    const front = demons.some(d => alive(d) && frontDist(d) > -10 && frontDist(d) < 220);
    if (back && !front) S.face = -S.face; }   /* turn around on the pickpocket */
  // pick the move that fits the closest demon ahead: kick the crawlers, punch the fliers
  let near = null, best = 1e9;
  for (const d of demons) { const fd = frontDist(d); if (d.state!=='dead' && !d.turret && d.type !== 'imp' && fd > -10 && fd < 320 && fd < best) { best = fd; near = d; } }
  const lowT = near && (near.type === 'ground' || (near.type === 'floatie' && (near.y || 0) > -40) || near.type === 'gate' || (near.type === 'imp' && near.state !== 'leap'));
  if (window.__NEW && S.gnd && !S.skate && S.y - S.fy > -20) { S.fa = (S.fa || 0) + 1;   /* Dec 1 (editor version): every 5th attack on foot is a handspring that takes out the enemy in front. Never at a trash golem: then the next attack tries again */
    if (S.fa >= 5) { const t = near && near.type !== 'golem' && near.type !== 'scam' ? near : null, golemAhead = near && near.type === 'golem';
      if (!golemAhead && S.face === 1) { try { if (HSP.attack(t)) { S.fa = 0; return; } } catch (_) {} } S.fa = 4; } }
  S.atkType = lowT && S.y - S.fy > -20 ? 'kick' : 'punch'; if (window.__FT && S.atkType === 'punch' && S.gnd) { S.pn = (S.pn || 0) + 1; if (S.pn % 2 === 0) S.atkType = 'mma'; }   /* Nov 29 test version: every other punch is an MMA high kick */
  S.atkV = null; if (window.__NEW && S.atkType === 'punch') { S.wp = ((S.wp || 0) + 1) % 3; S.atkV = S.wp === 1 ? 'hook' : S.wp === 2 ? 'over' : null; }   /* Dec 1 (editor version): every punch, ground or air, rotates hook, overhand, original (never the same style twice in a row; the back-foot plant only runs on the ground) */
  if (window.__NEW && S.atkType === 'kick') { S.wk = ((S.wk || 0) + 1) % 3; S.atkV = ['side', 'soccer', 'push'][S.wk]; }   /* Dec 1 (editor version): kicks rotate soccer, push, side kick (the first kick is soccer) */
  S.axP = null;
  S.atk = atkDef().time; S.atkHit = false; S.atkTry = false; S.trail = [];
  // step in so the fist / foot actually lands on the demon (only if it's close enough to reach with one step)
  S.target = null; S.step = null;
  if (near && S.gnd) {
    const C = atkContact(), dx = ((near.type === 'gate' ? gateHeadX(near) + 30 : near.x) - near.lunge) + C.aim*S.face - (S.x + C.dx*S.face);
    const fit = S.atkType === 'kick' ? lowT : (near.type === 'drone' || near.type === 'air' || near.type === 'golem' || near.type === 'slushie' || near.type === 'floatie' || near.type === 'imp' || near.type === 'pel' || near.type === 'thief');
    if (fit && dx*S.face > -40 && dx*S.face < 135) { S.target = near; S.step = {x0: S.x, x1: S.x + dx}; }
  }
}

/* ===== Nov 22: TRICK-KILLS on the board. Jump on your skateboard close to a demon ahead of you (not a puddle) and a quick two-arrow prompt pops up.
   Nail both arrows and he throws the trick that matches the SECOND arrow, tilting and driving the board into the demon: it's gone (kill focus + a little speed).
   Miss it and he wipes out: shoes scuffed, focus lost, board gone. Snappier than the crater-leap prompts: 0.9 s, the game at 70% speed. ===== */
window.__tkl = () => TKL; const TKL = {on: true, win: 1300, slow: 0.6, reach: 300, d: null, lunge: null, lean: 0};
function tkTarget(){ let best = null;
  for (const d of demons) { if (d.type !== 'air' || d.state === 'ash' || d.state === 'dead' || (d.state === 'ignite' && d.t < 0.25)) continue; const dx = d.x - S.x;
    if (dx > 20 && dx < TKL.reach && (!best || dx < best.x - S.x)) best = d; }
  return best; }
function tkTry(){ const K = S.skate; if (K) K.stompArm = false; return; if (!TKL.on || !K || K.fly || CHS.on || BOSS.on || TKL.d || ARW.active()) return;
  if (demons.some(d => d.type === 'imp' && d.state !== 'ash' && d.state !== 'dead' && Math.abs(d.x - S.x) < 320)) return;   /* a jump that's clearing a puddle stays a plain jump */
  const d = tkTarget(); if (!d) return;
  const dirs = ['r', 'l', 'u', 'd'], a = dirs[Math.floor(Math.random()*4)]; let b = dirs[Math.floor(Math.random()*4)]; if (b === a) b = dirs[(dirs.indexOf(a) + 1 + Math.floor(Math.random()*3)) % 4];
  TKL.d = d; S.inv = Math.max(S.inv, 1.7); SLOMO.target = TKL.slow;   /* it can't hit him while he's mid-prompt */
  ARW.ask([a, b], '', TKL.win, ok => { SLOMO.target = 1; const dd = TKL.d;
    if (!ok || !S.skate || !dd || dd.state === 'ash' || dd.state === 'dead') { TKL.d = null; if (!ok && S.skate) { S.inv = 0; hurtPlayer(dd || {x: S.x + 60}); } return; }   /* missed: he falls, scuffs the shoes, loses focus and the board */
    airTrick(atkTrick(b)); TKL.lunge = {d: dd, t: 0, x0: S.x, y0: S.y}; }); }
const tkGolemNear = q => q.type === 'golem' && tgStage(q) < 2 && q.state !== 'ash' && q.state !== 'dead' && q.x - S.x > 10 && q.x - S.x < 118*TG_SC[tgStage(q)] + 45;
const tkSky = q => {   /* Nov 23: the drone and the pigeons count as flyers for board tricks: trick into them from a jump */
  if (q.type === 'drone') return !['broke', 'leave', 'dead', 'in'].includes(q.state) && q.x - S.x > -40 && q.x - S.x < 220 && q.y + 50 > S.y - 260;   /* (he has to be up near it) */
  if (q.type === 'pigeons') { if (q.state === 'dead' || q.state === 'leave') return false; const b = q.birds.filter(b => !b.gone && b.x - S.x > -60 && b.x - S.x < 220 && b.y > S.y - 290).sort((a, c) => Math.abs(a.x - S.x) - Math.abs(c.x - S.x))[0]; if (b) q.hitBird = b; return !!b; }
  return false; };
/* Nov 30: board attacks only land on real contact. SKJ.reach = how far past his board's nose the jab can stretch; SKJ.touch = how close the nose has to be at the strike */
const SKJ = {reach: 95, touch: 26};
function skFrontX(d){ if (d.type === 'pigeons') return (d.hitBird ? d.hitBird.x : d.x) - 40; if (d.type === 'drone') return d.x - 50; if (d.type === 'golem') return d.x - 60*TG_SC[tgStage(d)]; if (d.type === 'gate') return gateHeadX(d) - 40;
  const B = BOX[d.type]; return (d.x - (d.lunge || 0)) + (B ? B.x0 : -50); }   /* the near edge of its body */
function skGap(d){ return skFrontX(d) - (S.x + 46); }   /* board nose to body (negative = already overlapping) */
function skVert(d){ let t, b; const dy = d.dy || 0;   /* its body's height span vs his (board up to his head) */
  if (d.type === 'pigeons') { const y = d.hitBird ? d.hitBird.y : (d.y || -200); t = y - 35; b = y + 35; }
  else if (d.type === 'drone') { t = d.y - 30; b = d.y + 45; }
  else if (d.type === 'golem') { t = tgStage(d) === 2 ? -166 : -218*TG_SC[tgStage(d)]; b = 0; }
  else if (d.type === 'floatie') { t = (d.y || 0) - 160; b = (d.y || 0) + 10; }
  else if (BOX[d.type]) { t = BOX[d.type].y0 + dy; b = BOX[d.type].y1 + dy; }
  else { t = -170 + dy; b = 10 + dy; }
  return b > S.y - 225 && t < S.y + 15; }
const skReach = q => { const g = skGap(q); return g > -120 && g <= SKJ.reach && skVert(q); };
const skTouch = q => { const g = skGap(q); return g > -160 && g <= SKJ.touch && skVert(q); };
/* Dec 2 (test version): a swipe only becomes a board attack when the jab will really land; otherwise it stays a normal trick. HIT is always the attack. */
const skWillHit = q => { if (!q || !skReach(q)) return false; const n = Math.max(14, Math.min(SKJ.reach + 8, skGap(q) + 8)), x0 = S.x; let ok = false; try { S.x = x0 + n; ok = skTouch(q); } finally { S.x = x0; } return ok; };
function skJab(d){ if (!d || !skReach(d)) return false; TKL.zip = {d, t: 0, off: 0, hit: false, need: Math.max(14, Math.min(SKJ.reach + 8, skGap(d) + 8))}; S.inv = Math.max(S.inv, 0.6); return true; }   /* just far enough for the nose to dig into its body, then back */
const tkFlyerOld = () => demons.find(q => tkSky(q) || tkGolemNear(q) || q.type === 'air' && q.state !== 'ash' && q.state !== 'dead' && !(q.state === 'ignite' && q.t < 0.25) && q.x - S.x > 10 && q.x - S.x < 170);
const tkFlyer = () => window.__NEW ? demons.find(q => (tkSky(q) || tkGolemNear(q) || q.type === 'air' && q.state !== 'ash' && q.state !== 'dead' && !(q.state === 'ignite' && q.t < 0.25)) && skReach(q)) : tkFlyerOld();   /* Nov 30: contact rules are 5-tap test version only until approved */
function tkAirCheck(){ const K = S.skate; if (!K || K.fly || ((S.gnd || (S.plat && S.plat.rail)) && !(K.trick && K.trick.rail)) || !K.trick || K.trick.used || S.t - K.trick.t > 0.45 || TKL.lunge || TKL.zip || TKL.stomp || CHS.on || BOSS.on || (S.y > -40 && !(K.trick && K.trick.rail))) return;
  if (window.__NEW && K.trick.k === 16) return;   /* Dec 2 (editor version): a coffin never hits anything */
  const d = tkFlyer(); if (!d) return;
  if (!window.__NEW) { K.trick.used = true; if (K.trick.k !== 9) K.trick.k = 9; TKL.zip = {d, t: 0, off: 0, hit: false, need: Math.max(24, Math.min(85, d.type === 'pigeons' ? (d.hitBird ? d.hitBird.x : d.x) - 40 - (S.x + 46) : d.type === 'drone' ? (d.x - 50) - (S.x + 46) : d.type === 'golem' ? (d.x - 60*TG_SC[tgStage(d)]) - (S.x + 46) : (d.x - 52) - (S.x + 46)))}; S.inv = Math.max(S.inv, 0.6); return; }
  if ((window.__NEW && !skWillHit(d)) || !skJab(d)) return; K.trick.used = true; if (K.trick.k !== 9 && !window.__NEW) K.trick.k = 9; }   /* Nov 30 test version: the 360 or the airwalk, whichever he threw: the jab lands it */   /* the trick itself carries him into the flyer */
function tkZipUpdate(dt){ const Z = TKL.zip; if (!Z) return; Z.t += dt; const O = 0.08, B = 0.14, d = Z.d;
  if (!Z.hit && Z.t >= O && (!d || (window.__NEW && !skTouch(d)))) Z.hit = true;   /* Nov 30: the nose didn't reach its body (it moved, or he whiffed): no hit */   /* a quick jab of the board: out just far enough to touch it, then back */
  const e = Z.t < O ? 1 - Math.pow(1 - Z.t/O, 3) : 1 - ss(Math.min(1, (Z.t - O)/B)), off = Z.need*e; S.x += off - Z.off; Z.off = off; TKL.lean = Math.max(TKL.lean, 0.8*e);
  if (!Z.hit && Z.t >= O) { Z.hit = true; S.hitstop = 0.06; S.shake = Math.max(S.shake || 0, 0.12);
    if (d.type === 'golem') { if (d.state !== 'ash' && d.state !== 'dead') hitDemon(d, false); }   /* the golem takes it as one punch (armored until he's slammed) */
    else if (d.type === 'drone') { if (!['broke', 'dead', 'leave'].includes(d.state)) { droneHit(d); fx.push({k: 'txt', x: d.x, y: GROUND_Y + d.y - 70, t: 0, s: 'TRICK KILL!', c: '#ffd34d'}); if (S.skate) S.skate.v += 70; } }
    else if (d.type === 'floatie' && !fgSoft(d)) { if (d.state !== 'dead' && d.state !== 'pop') hitDemon(d, false); }   /* puffed: the board trick just boings off it */
    else if (d.type === 'pigeons') { if (d.state !== 'dead') { pigeonHit(d); fx.push({k: 'txt', x: S.x + 60, y: GROUND_Y + S.y - 200, t: 0, s: 'TRICK KILL!', c: '#ffd34d'}); if (S.skate) S.skate.v += 50; } }
    else if (d.state !== 'ash' && d.state !== 'dead') { fx.push({k: 'impact', x: d.x - 30, y: GROUND_Y + (MID[d.type] ?? MID.air) + (d.dy || 0), t: 0, kick: false, big: true, word: 'TRICK KILL!'}); d.hp = 1; hitDemon(d, false); if (S.skate) S.skate.v += 70; } }
  if (Z.t >= O + B) TKL.zip = null; }
const skStompTargetNew = () => demons.find(d => d.type === 'slushie' ? (!['shat', 'dead'].includes(d.state) && d.x - S.x > -40 && d.x - S.x < 115) : d.type === 'gate' ? (d.state !== 'flat' && d.state !== 'dead' && gateHeadX(d) - S.x > -60 && gateHeadX(d) - S.x < 135) : d.type === 'floatie' ? (!['pop', 'dead', 'zip'].includes(d.state) && d.x - S.x > -40 && d.x - S.x < 115) : d.type === 'golem' ? (tgStage(d) === 2 && d.state !== 'ash' && d.state !== 'dead' && d.x - S.x > -30 && d.x - S.x < 130) : d.type === 'ground' && !d.railPass && !['ash', 'dead', 'held', 'stomped'].includes(d.state) && !(d.state === 'ignite' && d.t < 0.25) && d.x - (d.lunge || 0) - S.x > -30 && d.x - (d.lunge || 0) - S.x < 110);   /* Nov 30: he has to be nearly over it (was up to 230 px ahead) */
const skStompTargetOld = () => demons.find(d => d.type === 'slushie' ? (!['shat', 'dead'].includes(d.state) && d.x - S.x > -40 && d.x - S.x < 190) : d.type === 'gate' ? (d.state !== 'flat' && d.state !== 'dead' && gateHeadX(d) - S.x > -60 && gateHeadX(d) - S.x < 230) : d.type === 'floatie' ? (!['pop', 'dead', 'zip'].includes(d.state) && d.x - S.x > -40 && d.x - S.x < 180) : d.type === 'golem' ? (tgStage(d) === 2 && d.state !== 'ash' && d.state !== 'dead' && d.x - S.x > -30 && d.x - S.x < 210) : d.type === 'ground' && !d.railPass && !['ash', 'dead', 'held', 'stomped'].includes(d.state) && !(d.state === 'ignite' && d.t < 0.25) && d.x - (d.lunge || 0) - S.x > -30 && d.x - (d.lunge || 0) - S.x < 175);
const skStompTarget = () => window.__NEW ? skStompTargetNew() : skStompTargetOld();
function skStomp(d){ const K = S.skate; K.trick = null; K.tq = null; K.combo = 0; TKL.board = K; S.skate = null; const st = d.state, tt = d.t; startCombo(d); if (d.type === 'golem') { d.state = st; d.t = tt; if (S.y > -190) { S.vy = Math.min(S.vy, -Math.sqrt(2*2600*Math.max(40, S.y + 230))); S.combo.hop = true; } } }   /* too low to spin down onto him (e.g. off a rail): pop up first */   /* the golem keeps doing his own thing while Naje spins down on him */   /* same cannonball stomp as on foot */
function skBoardBack(){ if (!TKL.board || S.combo || (window.__NEW && S.lamp)) return; S.skate = TKL.board; TKL.board = null; S.post = 0; S.skate.v += 60; }
const skCanStomp = K => !CHS.on && !BOSS.on && !K.fly && !S.gnd && !S.combo && !(S.plat && S.plat.rail) && S.t - (K.railT ?? -9) >= 0.5 && !RAILS.some(q => Math.abs(S.x - q.x) <= q.hw + 60);
function skStompLate(){ const K = S.skate; if (!K || !K.trick || K.trick.used || S.t - K.trick.t > 0.35 || !skCanStomp(K)) return; const d = skStompTarget(); if (d) skStomp(d); }   /* swiped a moment early: still turns into the stomp */
function golemRailHit(dir, byHit){ const K = S.skate; if (!K || K.fly || S.combo || TKL.zip) return;   /* swiping while grinding near a golem: pop up off the rail and attack, same as from the air */
  const g = demons.find(q => q.type === 'golem' && q.state !== 'ash' && q.state !== 'dead' && q.x - S.x > -30 && q.x - S.x < (tgStage(q) === 2 ? 230 : 118*TG_SC[tgStage(q)] + 120)); if (!g) return;
  if (window.__NEW && !byHit && !(tgStage(g) < 2 ? skWillHit(g) : g.x - S.x < 130)) return false;   /* Dec 2 (test version): a swipe or tap near a golem only attacks when it will land; HIT always does */
  const gpop = S.gnd || (S.plat && S.plat.rail); if (gpop) { S.plat = null; S.gnd = false; S.y -= 2; S.vy = -560; } airTrick(gpop && window.__NEW ? 9 : atkTrick(dir));   /* Nov 30 test version: popping off the ground or a rail: the airwalk */
  if (!window.__NEW) { if (!TKL.zip && !S.combo && S.skate && tgStage(g) < 2) { const K = S.skate; if (K.trick) K.trick.used = true; TKL.zip = {d: g, t: 0, off: 0, hit: false, need: Math.max(24, Math.min(85, (g.x - 60*TG_SC[tgStage(g)]) - (S.x + 46)))}; S.inv = Math.max(S.inv, 0.6); } }
  else if (!TKL.zip && !S.combo && S.skate && tgStage(g) < 2 && skJab(g)) { const K = S.skate; if (K.trick) K.trick.used = true; }   /* Nov 30: only when he's close enough for the board to touch him */   /* Nov 23: a tap next to a golem always lands the board strike, however low the hop */
  return true; }
function tkStompCheck(){ tkAirCheck(); skBoardBack(); skStompLate(); const K = S.skate; if (!K || !K.stompArm || K.fly || S.gnd || (S.plat && S.plat.rail) || S.t - (K.railT ?? -9) < 0.7 || S.y > -30 || TKL.zip || TKL.lunge || TKL.stomp || CHS.on || BOSS.on) return;
  const d = demons.find(q => q.type === 'ground' && !q.railPass && q.state !== 'ash' && q.state !== 'dead' && !(q.state === 'ignite' && q.t < 0.25) && Math.abs(q.x + 25 - S.x) < 46); if (!d) return;   /* right on top of it only */
  K.stompArm = false; TKL.stomp = {d, t: 0, x0: S.x, y0: S.y}; d.state = 'stomped'; d.t = 0; d.lunge = 0; S.inv = Math.max(S.inv, 0.6); }   /* it's pinned where it is: he comes straight down on it */
/* Nov 29 test version: the HIT button on the board. An enemy ahead: he pops and throws the right-swipe trick into it. An enemy he's in the air above: the down-swipe trick, straight down on it */
function skHit(){ const K = S.skate; if (!window.__FT || !K || K.fly || S.combo || TKL.zip || TKL.stomp || TKL.lunge || CHS.on || BOSS.on || S.over || S.end) return false;
  const alive = q => !q.turret && q.type !== 'scam' && q.type !== 'imp' && !['dead', 'ash', 'held', 'stomped', 'flung', 'shat', 'pop', 'flyoff', 'leave', 'broke'].includes(q.state) && !(q.state === 'ignite' && q.t < 0.25);
  const rail = S.plat && S.plat.rail, air = !S.gnd && !rail && S.y < -40;
  const stX = q => (q.type === 'gate' ? gateHeadX(q) : q.x + (q.type === 'ground' ? 25 : 0)) - S.x;   /* Nov 30 test version: a stomp counts from up to 220 px behind it, and he and a crawler pull together */
  if (air) { const g = demons.find(q => alive(q) && (q.type === 'ground' || q.type === 'slushie' || q.type === 'gate' || q.type === 'floatie' || (q.type === 'golem' && tgStage(q) === 2)) && (window.__NEW ? stX(q) > -70 && stX(q) < 220 : Math.abs(stX(q)) < 130));   /* Nov 30 (5-tap test version): only right above it (was 130) */
    if (g) { K.trick = {k: SWIPE_TRICK.d, t: S.t, used: true}; K.combo = (K.combo || 0) + 1;
      if (g.type === 'ground') { const gp = g.x + 25 - S.x, meet = window.__NEW && Math.abs(gp) > 30 ? S.x + gp*0.65 : g.x + 25;   /* far off: he covers most of the gap, it gets dragged the rest, so he lands partly over it */
        TKL.stomp = {d: g, t: 0, x0: S.x, x1: meet, y0: S.y, dx0: g.x, dx1: window.__NEW && Math.abs(gp) > 30 ? meet - 25 + Math.sign(gp)*18 : g.x}; g.state = 'stomped'; g.t = 0; g.lunge = 0; S.inv = Math.max(S.inv, 0.6); }
      else { skStomp(g); }
      return true; } }
  let d = null; try { d = tkFlyer(); } catch (_) {}
  if (!window.__NEW) {   /* the version friends have, until the Nov 30 contact rules are approved */
    if (!d) { const f = demons.filter(q => alive(q) && q.type !== 'pigeons' && q.type !== 'drone' && q.x - S.x > 10 && q.x - S.x < 420).sort((a, b) => a.x - b.x)[0];
      if (f) { K.trick = {k: atkTrick('r'), t: S.t, used: true}; K.combo = (K.combo || 0) + 1; TKL.lunge = {d: f, t: 0, x0: S.x, y0: S.y}; S.plat = null; S.gnd = false; S.inv = Math.max(S.inv, 0.8); return true; } }
    if (!d) return false;
    if (S.gnd || rail) { S.plat = null; S.gnd = false; S.y -= 2; S.vy = -560; }
    K.trick = {k: atkTrick('r'), t: S.t, used: true}; K.combo = (K.combo || 0) + 1;
    const tx = d.type === 'pigeons' ? (d.hitBird ? d.hitBird.x : d.x) : d.type === 'golem' ? d.x - 60*TG_SC[tgStage(d)] + 52 : d.x;
    TKL.zip = {d, t: 0, off: 0, hit: false, need: Math.max(24, Math.min(85, (tx - 52) - (S.x + 46)))}; S.inv = Math.max(S.inv, 0.6); return true; }
  if (!d) d = demons.filter(q => alive(q) && q.type !== 'pigeons' && q.type !== 'drone' && !(air && q.type === 'ground') && skReach(q)).sort((a, b) => a.x - b.x)[0] || null;   /* in the air a crawler only goes down to a stomp */   /* Nov 30: no more long sweeps: only an enemy within a board's jab */
  if (!d) { TKL.zip = {d: null, t: 0, off: 0, hit: true, need: 22}; return true; }   /* nothing in reach: a tiny jab of the board in place, no hit */
  const pop = S.gnd || rail; if (pop) { S.plat = null; S.gnd = false; S.y -= 2; S.vy = -560; }   /* a pop off the ground or the rail */
  K.trick = {k: pop ? 9 : atkTrick('r'), t: S.t, used: true}; K.combo = (K.combo || 0) + 1;   /* Nov 30 test version: from the ground it's always the airwalk */
  skJab(d); return true; }
function tkStompUpdate(dt){ const T = TKL.stomp; if (!T) return; const d = T.d; T.t += dt;
  if (T.dx1 != null) d.x = T.dx0 + (T.dx1 - T.dx0)*Math.min(1, T.t/0.12);
  const D = window.__NEW ? Math.max(0.12, Math.min(0.22, 0.1 + Math.abs(T.y0)/2500)) : 0.12, u = Math.min(1, T.t/D), ty = window.__NEW ? 0 : MID.ground - 30;   /* Nov 30: all the way down to the street */ S.x = T.x1 != null ? T.x0 + (T.x1 - T.x0)*u : T.x0; S.y = T.y0 + (ty - T.y0)*u*u; S.vy = 0; TKL.lean = Math.max(TKL.lean, 0.35*u);   /* accelerating straight down */
  if (u >= 1) { TKL.stomp = null; S.vy = -440; S.gnd = false; d.hp = 1; hitDemon(d, false); S.hitstop = 0.05; S.shake = Math.max(S.shake || 0, 0.2); d.squash = 0.3;   /* breaks the instant he lands, same beat as the walking stomp */
    fx.push({k: 'impact', x: S.x + 6, y: GROUND_Y - 52, t: 0, kick: true, big: true, word: 'TRICK STOMP!'});
    for (let i = 0; i < 16; i++) fx.push({k: 'dust', x: S.x + 10, y: GROUND_Y - 2, vx: (i < 8 ? -1 : 1)*(90 + Math.random()*220), vy: -30 - Math.random()*90, t: 0, r: 5 + Math.random()*7});
    if (S.skate) S.skate.v += 70; } }
function tkUpdate(dt){ if (S.gnd) S.poleFl = null; tkStompCheck(); tkStompUpdate(dt); tkZipUpdate(dt); const L0 = TKL.lunge; TKL.lean = Math.max(0, TKL.lean - dt*3.5); if (!L0) return; const d = L0.d; L0.t += dt; const u = Math.min(1, L0.t/0.2), e = u*u*(3 - 2*u);
  const tx = d.x - 34, ty = Math.min(-20, (d.type === 'air' ? MID.air : MID.ground) + 40);   /* drive the board into its body */
  S.x = L0.x0 + (tx - L0.x0)*e; S.y = L0.y0 + (ty - L0.y0)*e; S.vy = 0; TKL.lean = Math.max(TKL.lean, e);
  if (u >= 1) { TKL.lunge = null; TKL.d = null; S.vy = -380; S.gnd = false; S.hitstop = 0.06; S.shake = Math.max(S.shake || 0, 0.14);
    fx.push({k: 'impact', x: d.x - 20, y: GROUND_Y + ty, t: 0, kick: false, big: true, word: 'TRICK KILL!'});
    d.hp = 1; hitDemon(d, false); if (S.skate) S.skate.v += 70; } }   /* bounce off it, and the board picks up a little speed */
let GOLEM_TEST = false, ZP = null; const EN_SPAWN = {golem: () => spawnGolem(), vault: () => { spawnT = 30; }};   /* GOLEM_TEST: false, or the name of the enemy being tested */   /* ZP: a quick camera punch-in on a big hit */
function enSpanX(d, x){ const hl = d.type === 'gate' ? GG.len*GG.k/2 : d.type === 'golem' ? 90 : 0; return Math.abs(x - d.x) <= hl ? 0 : x - d.x - Math.sign(x - d.x)*hl; }   /* distance from x to the enemy's body (long ones measured from their ends) */
function itemNear(x, pad){ return items.some(it => !it.got && !it.crater && Math.abs(it.x - x) < pad); }
function enRoom(){ if (CHS.on) return false; const live = demons.filter(d => d.state !== 'dead' && d.state !== 'ash'); return live.length < 2 && !live.some(d => d.x > S.x - 150); }   /* Nov 23: more enemies: the next one can come as soon as the last is behind him (two at most) */
