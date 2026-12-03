// ================= BOSS BATTLE (test mode): a BIG Glitch Man in the Gray Office =================
// Naje has a red life bar instead of the shoe bar. Glitch Man floats too high to punch from the floor:
// jump off furniture and floating platforms to land jump attacks. After a slam he sinks to the floor, tired,
// and ground punches work too. Three phases: each one faster, with one more attack.
const BOSS = {on: false};
const BZ = {big: 2.4, zoom: 0.62, hp: 30, W: 1300, hover: -260, focusPerHit: 7};
const BPH = [   /* phase 1 / 2 / 3 */
  {gap: 1.7,  tele: 0.95, tired: 2.6, wins: 0, moves: ['scan', 'slam']},
  {gap: 1.35, tele: 0.78, tired: 2.1, wins: 4, moves: ['scan', 'slam', 'windows']},
  {gap: 1.0,  tele: 0.62, tired: 1.7, wins: 6, moves: ['scan', 'slam', 'windows', 'tele', 'double']}];
const BDMG = {scan: 15, slam: 20, wave: 12, win: 10};
const BAND2 = {high: [-215, -115], low: [-62, 4]};   /* duck under the high beam, jump the low one */
// the arena: solid office furniture on the floor, a few floating panels, and panels that de-rez in and out
const BFURN = [['desk', 200], ['cab', 560], ['paper', 860], ['desk', 1120]];
const BPLAT = [{x: 380, top: 165, hw: 72}, {x: 990, top: 170, hw: 72},
  {x: 700, top: 262, hw: 66, derez: [3.2, 2.2, 0.0]}, {x: 470, top: 305, hw: 62, derez: [3.0, 2.4, 1.3]}, {x: 1215, top: 238, hw: 60, derez: [2.8, 2.0, 2.4]}];
/* ================= THE SCAM REVEAL: the customer unfolds into Glitch Man and the world crashes into the Gray Office =================
   Spider unfolding: his back splits, long jointed legs unfold like a folding chair, plant on the floor and lift him high,
   his face splits down the middle and Glitch Man rises out. Meanwhile the setting slices, smears and tiles over into the office. */
const SCAM_LINES = ['You got Zelle?', 'Cut me a deal.', 'You come alone?', 'These hard as hell', 'I need that', "I'm glad you're here", 'Let me see something', 'Sounds like a deal', 'These go crazy twin', 'You got Venmo?'];
let XF = null; const XF_T = 4.6;
const IXF_SEQ = [[1, .8], [2, .10], [1, .05], [2, .30], [3, .08], [2, .04], [3, .32], [4, .10], [3, .04], [4, .30], [5, .22], [4, .04], [5, .10], [6, .08], [5, .04], [6, .38], [7, .30], [8, .07], [7, .05], [8, 99]];   /* Ian's turn, Train to Busan style: still -> violent snap -> stutter back a frame -> snap forward -> hold */
const IXF_FOOT = [1774, 1765, 1735, 1737, 1702, 1705, 1705, 1716, 1761];   /* lowest body pixel in each 887x1774 frame (to keep his feet planted) */
const IXF_SH = [[0, 0, 157, 180, 18, 12], [158, 0, 41, 67, 386, 231], [200, 0, 61, 65, 32, 188], [262, 0, 49, 56, 275, 5], [312, 0, 27, 55, 51, 478], [340, 0, 46, 52, 300, 416], [387, 0, 39, 50, 339, 506], [427, 0, 36, 48, 324, 48], [464, 0, 25, 48, 388, 312], [0, 181, 35, 47, 394, 128], [36, 181, 27, 42, 358, 79], [64, 181, 41, 41, 122, 163], [106, 181, 35, 38, 97, 420], [142, 181, 41, 37, 79, 455], [184, 181, 20, 35, 345, 469], [205, 181, 19, 33, 405, 178], [225, 181, 34, 32, 284, 327], [260, 181, 24, 30, 366, 260], [285, 181, 19, 30, 201, 551], [305, 181, 22, 27, 18, 234], [328, 181, 19, 27, 40, 276], [348, 181, 24, 27, 102, 397], [373, 181, 20, 26, 44, 317], [394, 181, 29, 24, 156, 119], [424, 181, 16, 24, 58, 558], [441, 181, 17, 23, 323, 466], [459, 181, 22, 22, 136, 16], [482, 181, 18, 22, 160, 27], [0, 229, 18, 22, 51, 130], [19, 229, 16, 22, 383, 482], [36, 229, 18, 22, 193, 538], [55, 229, 18, 21, 185, 43], [74, 229, 21, 21, 91, 202], [96, 229, 15, 21, 402, 353], [112, 229, 16, 21, 291, 675], [129, 229, 19, 20, 304, 111], [149, 229, 22, 20, 145, 139], [172, 229, 25, 20, 13, 369], [198, 229, 13, 20, 20, 401], [212, 229, 19, 19, 57, 163], [232, 229, 18, 19, 71, 213], [251, 229, 15, 19, 54, 255], [267, 229, 22, 18, 206, 17], [290, 229, 12, 18, 325, 30], [303, 229, 18, 18, 298, 312], [322, 229, 14, 18, 75, 453], [337, 229, 13, 17, 169, 51], [351, 229, 13, 17, 379, 204], [365, 229, 13, 17, 395, 210], [379, 229, 13, 16, 379, 117], [393, 229, 12, 16, 176, 141], [406, 229, 13, 16, 67, 237], [420, 229, 12, 16, 37, 495], [433, 229, 14, 15, 397, 106], [448, 229, 19, 15, 36, 353], [468, 229, 13, 15, 342, 425], [482, 229, 11, 15, 202, 513], [494, 229, 11, 15, 269, 631], [0, 252, 14, 14, 285, 135], [15, 252, 11, 14, 56, 340], [27, 252, 14, 14, 315, 354], [42, 252, 11, 14, 81, 497], [54, 252, 13, 13, 306, 64], [68, 252, 11, 13, 342, 95], [80, 252, 12, 13, 36, 126], [93, 252, 10, 13, 327, 147], [104, 252, 11, 13, 42, 149], [116, 252, 20, 13, 197, 166], [137, 252, 13, 13, 109, 194], [151, 252, 11, 13, 405, 228], [163, 252, 12, 13, 107, 261], [176, 252, 11, 13, 377, 292], [188, 252, 10, 13, 65, 322], [199, 252, 11, 13, 391, 368], [211, 252, 11, 13, 254, 607], [223, 252, 11, 12, 133, 86], [235, 252, 13, 12, 316, 99], [249, 252, 11, 12, 329, 368], [261, 252, 10, 12, 88, 372], [272, 252, 11, 11, 128, 109], [284, 252, 11, 11, 289, 126], [296, 252, 12, 11, 349, 207], [309, 252, 10, 11, 387, 305], [320, 252, 10, 10, 331, 109], [331, 252, 10, 10, 24, 273], [342, 252, 9, 9, 374, 220]];   /* frame-6 shell pieces: [atlas x, y, w, h, x, y in the 444x888 frame] */
function ixfFrame(tt){ let a = 0; for (let j = 0; j < IXF_SEQ.length; j++) { a += IXF_SEQ[j][1]; if (tt < a) return j; } return IXF_SEQ.length - 1; }
function xfStart(){ XF = {t: 0, t0: 0, x: CUST ? CUST.x : S.x + 180, swapped: false, legs: [0, 1, 2, 3].map(i => ({side: i < 2 ? -1 : 1, k: i % 2, d: 0.08*i}))};
  if (L.buyer === 'Ian' && img.ixf1 && img.ixf1.naturalWidth && img.ixf8 && img.ixf8.naturalWidth) Object.assign(XF, {ian: true, t: -1.25, t0: -1.25, step: -1, kick: 0, jx: 0, jr: 0});
  S.face = 1; S.vx = 0; keys.l = keys.r = keys.run = false; }
function xfUpdate(dt){
  if (XF && XF.ian) { const j = ixfFrame(XF.t - XF.t0);   /* each snap: a hard jerk + a jolt of shake; shards fly when the shell bursts */
    if (j !== XF.step) { const back = XF.step >= 0 && IXF_SEQ[j][0] < IXF_SEQ[XF.step][0]; XF.step = j; XF.kick = IXF_SEQ[j][0] === 0 ? 0 : back ? 0.6 : 1; XF.jx = (Math.random() - .5)*(back ? 8 : 16); XF.jr = (Math.random() - .5)*(back ? 0.03 : 0.07);
      if (IXF_SEQ[j][0] === 6 && XF.shT == null) XF.shT = XF.t; }   /* frame 6's own shell pieces blow outward from here (see drawIanXF) */
    XF.kick = Math.max(0, XF.kick - dt*5); }
  if (!XF) return; XF.t += dt; S.db = 1; S.vx = 0; jumpQueued = false; attackQueued = false; keys.l = keys.r = keys.run = false; FACE_OVR = 'h_shock'; S.shake = Math.max(S.shake || 0, XF.ian ? (XF.t < 3.2 ? 0.006 + 0.05*XF.kick : 0) : XF.t > 0.6 && XF.t < 3.4 ? 0.025 : 0);
  if (!XF.ian && XF.t > 0.6 && XF.t < 3.2 && Math.random() < dt*40) fx.push({k: 'pix', x: XF.x + (Math.random() - .5)*160, y: GROUND_Y - 80 - Math.random()*320, vx: (Math.random() - .5)*200, vy: -60 - Math.random()*120, t: 0, r: 3 + Math.random()*6, c: ['#ff2b4a', '#14e6ff', '#ff2bd6'][(Math.random()*3) | 0], float: 1});
  if (!XF.swapped && XF.t > 3.15) { XF.swapped = true;   /* under cover of the crash: the world is now the office arena */
    const lv = LEVELS.findIndex(l => l.boss); if (lv >= 0) { const keep = {money: GAME.money}; LV = lv; L = LEVELS[lv]; THEME = todTheme('office'); layers = THEME.layers; Object.assign(EDGE, THEME.edge); GAME.money = keep.money; }
    BOSS.run = true; bossBegin(); S.x = BOSS.L + 95; S.maxX = S.x; S.y = 0; S.vy = 0; S.gnd = true; S.plat = null; S.camX = undefined; S.camMin = S.camHold = 0; S.end = null; CUST = null;
    S.started = true; S.walkIn = false; BOSS.st = 'enter'; BOSS.t = 0; }
  if (XF.t >= XF_T) { XF = null; FACE_OVR = null; S.db = 0; }
}
function xfLeg(x0, y0, side, u, k){   /* one jointed leg: a long fleshy limb, knee cocked high like a spider's, with a red circuit seam */
  const kx = x0 + side*(40 + (70 + 40*k)*u), ky = y0 - 25 - (110 + 30*k)*u, fx2 = x0 + side*(70 + (150 + 90*k)*u), fy = y0 + (GROUND_Y - y0 + 4)*u;
  const seg = (ax, ay, bx, by, bend, w0, w1) => { const mx = (ax + bx)/2 + side*bend, my = (ay + by)/2 - Math.abs(bend)*0.4;
    for (const [w, c] of [[w0 + 6, '#1a070c'], [w0, '#5a1724'], [w1, '#8a2a3a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); }
    ctx.save(); ctx.shadowColor = '#ff2b4a'; ctx.shadowBlur = 12*VIEW.scale; ctx.strokeStyle = 'rgba(255,70,90,.95)'; ctx.lineWidth = 2; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -S.t*80;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); ctx.restore(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  seg(x0, y0, kx, ky, 10, 15, 7); seg(kx, ky, fx2, fy, -14, 11, 5);
  ctx.fillStyle = '#16141e'; ctx.beginPath(); ctx.arc(kx, ky, 8, 0, 6.3); ctx.fill();
  ctx.fillStyle = '#ff2b4a'; ctx.shadowColor = '#ff2b4a'; ctx.shadowBlur = 10*VIEW.scale; ctx.beginPath(); ctx.arc(kx, ky, 3.2, 0, 6.3); ctx.fill();
  ctx.restore(); return [fx2, fy]; }
window.CROUCH_ART = (() => { try { return localStorage.getItem('fgj_crouch') === '1'; } catch (_) { return false; } })();   /* new crouch art: off until approved */
const SC_NECK = [130, 174, 180, 225];   /* neck-stub centers (px in the cut art, before the 0.6 shrink), 12px below the top */
function drawScared(){   /* the scared sequence while the customer turns: backing away -> stumbling back -> frozen -> guard up, his animated head on the neck */
  const t = XF.t0 ? (XF.t - XF.t0)*3.15/(3.15 - XF.t0) : XF.t, i = t < 1.0 ? 0 : t < 2.0 ? 1 : t < 3.0 ? 2 : 3, b = img['nj_sc' + (i + 1)]; if (!b || !b.naturalWidth) return;
  const k = 1.27/0.6, bw = b.naturalWidth*k, bh = b.naturalHeight*k, tr = Math.sin(S.t*31)*2.5;
  ctx.drawImage(b, -bw*0.5 + tr, -bh, bw, bh);
  const hi = img[FACE_OVR || 'h_shock']; if (!hi || !hi.naturalWidth) return;
  const nx = -bw*0.5 + SC_NECK[i]*0.6*k + tr, ny = -bh + 12*0.6*k, hs = 0.9, hw = hi.naturalWidth*hs, hh = hi.naturalHeight*hs;
  ctx.drawImage(hi, nx - hw*0.43, ny - hh*0.97 + 18, hw, hh); }
const BQ_NAJE = {t3: 0, n34: 1, t4: 1, n45: 1, t5: 1, n56: 1, t6: 1, n67: 1, n78: 2, s3: 2, g1: 2, s4: 3, s5: 3, d1: 3, d2: 3, s7: 3, e1: 3, e2: 3};   /* he only starts reacting at the 4th frame of the transformation; at the launch he's blown away (plain hurt puppet) */   /* which scared pose Naje holds through each beat */
let NJ_PRE = 0, GZ = null;   /* Nov 26: Naje's early fright and the slow push-in that start with the glitch */
const GZ_K = 0.32, GZ_T = () => BEND.D + 4.735;   /* how far it pushes in; in for half the time, back out for the other half, home just as the Scammer launches ('fx') */
function gzTime(){ if (!GZ) return -1; return BSQ ? (GL.dur || BEND.D) + BSQ.t : Math.min((performance.now() - GZ.t0)/1000, (GL.dur || BEND.D)); }
function najePreI(){ if (!NJ_PRE) return -1; if (!CHS.on) { NJ_PRE = 0; return -1; } if (BSQ) { if (bqStep(BSQ.t).i < 3) return 1; NJ_PRE = 0; return -1; } return CHS.st === 'seq' && performance.now() - NJ_PRE >= 1000 ? 1 : -1; }   /* a second into the glitch he flinches into his 2nd scared pose and holds it until the transformation's own first reaction */
function bqNajeI(){ if (!BSQ) return -1; const k = bqStep(BSQ.t).k; return BQ_NAJE[k] ?? -1; }
const SC_HEM = [[78, 148], [135, 136], [112, 152], [73, 125]];   /* where the shirt hem crosses his front hip in each scared pose (px in the body art): the pair hangs from under it */
function drawScaredB(i, WM){   /* a scared pose for the boss sequence, still wearing the pair on his hip until it's stolen */
  const b = img['nj_sc' + (i + 1)]; if (!b || !b.naturalWidth) return; const k = 2.0, bw = b.naturalWidth*k, bh = b.naturalHeight*k, tr = Math.sin(S.t*31)*2.5;
  ctx.drawImage(b, -bw*0.5 + tr, -bh, bw, bh);
  const hi = img[FACE_OVR || 'h_shock']; if (hi && hi.naturalWidth) { const nx = -bw*0.5 + SC_NECK[i]*0.6*k + tr, ny = -bh + 12*0.6*k, hs = 0.67, hw = hi.naturalWidth*hs, hh = hi.naturalHeight*hs; const o = [[0, 0], [0, 0], [0, 0], [20, 16]][i]; ctx.drawImage(hi, nx - hw*0.36 + o[0], ny - hh*0.97 + 29 + o[1], hw, hh); }   /* head sized like his normal standing self and sunk onto the collar so no bare neck stub shows; the crouch needs it further down and forward */
  const H = SC_HEM[i], d = ctx.getTransform().transformPoint(new DOMPoint(-bw*0.5 + H[0]*k + tr, -bh + H[1]*k)), w = WM.inverse().transformPoint(d);   /* the hem point, in world space */
  KICK_POS = {x: w.x + (VIEW.cam || 0), y: w.y + KICK_H*0.55}; if (KICK_HIDE >= 1) return;
  ctx.save(); ctx.setTransform(WM); ctx.translate(w.x, w.y); ctx.globalAlpha *= 1 - KICK_HIDE;
  ctx.beginPath(); ctx.rect(-120, 0, 240, 300); ctx.clip(); ctx.translate(0, -5); ctx.rotate(Math.sin(S.t*2.3)*0.06);   /* everything above the hem is hidden, so the top of the knot reads as tucked under his shirt */
  if (KICK_GLOW > 0) { ctx.shadowColor = 'rgba(95,240,255,.95)'; ctx.shadowBlur = 26*KICK_GLOW*VIEW.scale; }
  ctx.lineCap = 'round'; for (const [c, wd] of [['#111', 3.4], ['#efe2cc', 1.8]]) { ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(-1.2, 0); ctx.lineTo(-0.6, LACE_X); ctx.moveTo(1.2, 0); ctx.lineTo(0.6, LACE_X); ctx.stroke(); }
  drawKicksAt(0, LACE_X - KNOT*KICK_H*0.35, 1); ctx.restore(); }
function drawCrouch(){   /* terrified crouch still (puppet units, feet at 0), with his animated head on the neck */
  const b = img.nj_crouch, k = 0.94, bw = b.naturalWidth*k, bh = b.naturalHeight*k, tr = Math.sin(S.t*38)*4;
  ctx.drawImage(b, -bw*0.5 + tr, -bh, bw, bh);
  const hk = FACE_OVR || 'h_shock', hi = img[hk]; if (!hi || !hi.naturalWidth) return;
  const nx = -bw*0.5 + bw*(430/901) + tr, ny = -bh + bh*(55/1207), hs = 0.9, hw = hi.naturalWidth*hs, hh = hi.naturalHeight*hs;
  ctx.drawImage(hi, nx - hw*0.43, ny - hh*0.97, hw, hh); }
const EYE_CU = {IA: [[190, 264], [262, 251]], JU: [[232, 190], [307, 174]], AR: [[189, 157], [260, 150]], RU: [[131, 139], [181, 131]], K: [[227, 181], [292, 182]]};   /* close-up eye centers (px in the <F>2V/9V art) */
const EYE_FULL = {ar_full: [[.22, .073], [.36, .072]], ia_full: [[.27, .115], [.43, .112]], ju_fullA: [[.30, .098], [.45, .096]], kv_st0: [[.36, .096], [.50, .096]], ru_fullA: [[.37, .085], [.47, .085]]};   /* full-body eye spots (fraction of the standing art) */
function eyeGlow(x, y, r, k){   /* beady laser eyes: tight red halo + white-hot core, brighter as k goes 0 -> 1 */
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(x, y, 0, x, y, r*(2.2 + 1.6*k)); g.addColorStop(0, `rgba(255,40,10,${0.75*k})`); g.addColorStop(0.35, `rgba(255,20,0,${0.35*k})`); g.addColorStop(1, 'rgba(255,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r*(2.2 + 1.6*k), 0, 6.3); ctx.fill();
  g = ctx.createRadialGradient(x, y, 0, x, y, r*0.7); g.addColorStop(0, `rgba(255,245,230,${k})`); g.addColorStop(0.5, `rgba(255,120,60,${0.8*k})`); g.addColorStop(1, 'rgba(255,40,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r*0.7, 0, 6.3); ctx.fill(); ctx.restore(); }
function darkAir(k){ if (k <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const W = cv.width, H = cv.height, g = ctx.createRadialGradient(W/2, H*0.45, H*0.1, W/2, H*0.45, H*0.9);
  g.addColorStop(0, `rgba(4,4,12,${0.35*k})`); g.addColorStop(1, `rgba(2,2,8,${0.75*k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function drawXF(cam){   /* the unfolding, drawn where the customer stood */
  if (XF && !XF.swapped && XF.ian) { drawIanXF(cam); return; }
  if (!XF || XF.swapped) return; const t = XF.t, x = XF.x - cam, im = L.standing ? img[[].concat(L.standing)[0]] : null; if (!im) return;
  const h = L.standH || 190, w = h*im.width/im.height, u = ss(Math.max(0, Math.min(1, (t - 0.7)/1.4))), lift = 140*u, split = ss(Math.max(0, Math.min(1, (t - 2.3)/0.7)));
  const sx = (Math.random() - .5)*6*(t > 0.5 ? 1 : 0), y0 = GROUND_Y - lift;
  for (const L2 of XF.legs) { const uu = ss(Math.max(0, Math.min(1, (t - 0.7 - L2.d)/1.3))); if (uu > 0) xfLeg(x + sx, y0 - h*0.62, L2.side, uu, L2.k); }
  ctx.save();
  if (split <= 0) ctx.drawImage(im, x - w/2 + sx, y0 - h, w, h);
  else for (const sd of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.rect(sd < 0 ? x - w : x, y0 - h - 20, w, h + 40); ctx.clip(); ctx.translate(sd*split*70, 0); ctx.rotate(sd*split*0.12); ctx.drawImage(im, x - w/2 + sx, y0 - h, w, h); ctx.restore(); }
  ctx.restore();
  if (split > 0) { BOSS.d = BOSS.d || {}; const gm = {type: 'scam', state: 'tear', t: t*0.6, flash: 0, bob: S.t*3, hurtAmt: 0, aimAmt: 0, armStretch: 0, asv: 0, rag: 0, swing: 0, swv: 0, sx: 1, sy: 1, srot: 0, big: 0.9 + 1.2*split, hy: -h*0.75, x: XF.x, hp: 1, lunge: 0};
    ctx.save(); ctx.globalAlpha = split; try { drawScamEnemy(gm, x, y0 - h*0.2); } catch (_) {} ctx.restore(); }
  { const key = [].concat(L.standing)[0], ep = EYE_FULL[key] || [[.4, .09], [.52, .09]];   /* the same laser eyes, now on the full body (they ride apart with the split) */
    ep.forEach(([fx, fy], i) => eyeGlow(x - w/2 + sx + fx*w + split*(i ? 70 : -70), y0 - h + fy*h, 2.4, (1 - split*0.6)*(0.85 + 0.15*Math.sin(S.t*7)))); }
}
function drawIanXF(cam){   /* Ian: the 8 drawn frames, snapped Busan-style, feet planted */
  const t = XF.t, tt = t - XF.t0;   /* full body: normal lighting (the dark air is only in the close-up) */
  const j = ixfFrame(tt), f = IXF_SEQ[j][0];
  if (f === 0) { const key = [].concat(L.standing)[0], sim = img[key]; if (!sim || !sim.naturalWidth) return;   /* still his normal body, red eyes glowing, before the first turn */
    const h0 = L.standH || 192, w0 = h0*sim.width/sim.height, x0 = XF.x - cam - w0/2 + Math.sin(S.t*23)*0.6, y0 = GROUND_Y - h0;
    ctx.drawImage(sim, x0, y0, w0, h0); const ep = EYE_FULL[key] || [[.4, .09], [.52, .09]];
    ep.forEach(([fx, fy]) => eyeGlow(x0 + fx*w0, y0 + fy*h0, 2.4, 0.85 + 0.15*Math.sin(S.t*7))); return; }
  const NX = img.ixn1 && img.ixn1.naturalWidth;   /* the new sheet: Ian turns into the new glass-headed Scammer; frames sit on one ground line, same scale, no growing */
  const im = NX ? img['ixn' + f] : img[f === 6 && img.ixf6b && img.ixf6b.naturalWidth ? 'ixf6b' : 'ixf' + f]; if (!im || !im.naturalWidth) return;
  const k0 = (L.standH || 192)/1757, grow = NX ? 1 : 1 + 0.12*ss(Math.max(0, Math.min(1, (f - 5)/3))), k = k0*grow, w = (NX ? 1200 : 887)*k, h = (NX ? 2000 : 1774)*k;
  const tw = Math.sin(S.t*47)*1.2 + Math.sin(S.t*23)*0.8, x = XF.x - cam + XF.jx*XF.kick + tw, foot = NX ? GROUND_Y : GROUND_Y + (1774 - IXF_FOOT[f])*k, top = NX ? -h*0.96 : -h;
  ctx.save(); ctx.translate(x, foot); ctx.rotate(XF.jr*XF.kick); ctx.drawImage(im, -w/2, top, w, h);
  if (XF.kick > 0.5) { ctx.globalAlpha = (XF.kick - 0.5)*0.5; ctx.drawImage(im, -w/2 - 5, top, w, h); ctx.globalAlpha = 1; }   /* smear on the snap */
  const SA = img.ixf6s; if (!NX && XF.shT != null && SA && SA.naturalWidth) { const sT = XF.t - XF.shT, u = w/444;   /* the shell pieces drawn in frame 6, each one blasting out from the body */
    if (sT < 1.7) for (let n = 0; n < IXF_SH.length; n++) { const [ax, ay, aw, ah, sx, sy] = IXF_SH[n], r1 = ((n*73) % 97)/97, r2 = ((n*41) % 89)/89;
      const cx = sx + aw/2, cy = sy + ah/2, dx = cx - 222, dy = cy - 400, dl = Math.hypot(dx, dy) || 1, big = aw*ah > 4000, sp = (big ? 140 : 230 + 300*r1)*Math.min(1.4, 0.6 + dl/250);
      const px = cx + dx/dl*sp*sT, py = cy + (dy/dl*sp - 120 - 80*r2)*sT + 520*sT*sT, rot = (r2 - 0.5)*(big ? 2 : 11)*sT, al = 1 - ss(Math.max(0, Math.min(1, (sT - 0.75)/0.9)));
      if (al <= 0) continue; ctx.save(); ctx.globalAlpha = al; ctx.translate(-w/2 + px*u, -h + py*u); ctx.rotate(rot); ctx.drawImage(SA, ax, ay, aw, ah, -aw*u/2, -ah*u/2, aw*u, ah*u); ctx.restore(); } }
  ctx.restore(); }
function drawXFScreen(){   /* no glitch over the transformation (so the body change reads clearly): just a quick dip to black for the move to the office */
  if (!XF) return; { const t = XF.t, k = t < 3.15 ? Math.max(0, Math.min(1, (t - 2.85)/0.3)) : Math.max(0, 1 - (t - 3.15)/0.5);
    if (k > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); } return; }
  if (!XF) return; const t = XF.t, W = cv.width, H = cv.height; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const a = ss(Math.max(0, Math.min(1, (t - 1.0)/1.0))) * (1 - ss(Math.max(0, Math.min(1, (t - 3.3)/0.5))));
  if (a > 0) { for (let i = 0; i < 6 + 14*a; i++) { const sy = Math.random()*H, sh = (4 + Math.random()*40)*a, off = (Math.random() - .5)*160*a*VIEW.scale; try { ctx.drawImage(cv, 0, sy, W, sh, off, sy, W, sh); } catch (_) {} }
    ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 10*a; i++) { ctx.fillStyle = ['rgba(255,0,60,.35)', 'rgba(0,240,255,.3)'][i % 2]; ctx.fillRect(0, Math.random()*H, W, (1 + Math.random()*5)*VIEW.scale); } ctx.globalCompositeOperation = 'source-over'; }
  const m = Math.max(0, Math.min(1, (t - 2.3)/0.85)), back = Math.max(0, Math.min(1, (t - 3.15)/0.7)), N = 9, cs = Math.ceil(W/N);
  if (m > 0 && back < 1) for (let gx = 0; gx < N; gx++) for (let gy = 0; gy * cs < H; gy++) {   /* mosaic squares flip shut, then flip open onto the office */
    const d = ((gx*7 + gy*13) % 11)/11*0.6, f = Math.max(0, Math.min(1, (m - d)/0.4)) * (1 - Math.max(0, Math.min(1, (back - d*0.6)/0.45)));
    if (f <= 0) continue; const hw = cs*f/2; ctx.fillStyle = `rgba(${10 + 30*((gx + gy) % 2)},${12 + 20*((gx + gy) % 2)},${22 + 18*((gx + gy) % 2)},1)`;
    ctx.fillRect(gx*cs + cs/2 - hw, gy*cs, hw*2, cs + 1); if (f > 0.6 && Math.random() < 0.08) { ctx.fillStyle = 'rgba(255,40,70,.5)'; ctx.fillRect(gx*cs, gy*cs, cs, 2); } }
  if (t > 3.15) { const b = (t - 3.15)/1.4, rows = 4, lit = Math.floor(b*rows*1.3);   /* office lights flicker on, row by row */
    ctx.fillStyle = `rgba(4,6,12,${Math.max(0, 0.75 - b*0.75)})`; ctx.fillRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) if (r < lit && Math.random() < (r === lit - 1 ? 0.5 : 0.08)) { ctx.fillStyle = 'rgba(200,230,255,.12)'; ctx.fillRect(0, r*H*0.08, W, H*0.05); } }
  ctx.restore(); }
function bossBegin(){
  const L0 = START_X - 60;
  Object.assign(BOSS, {on: true, L: L0, R: L0 + BZ.W, hp: BZ.hp, phase: 0, st: 'wait', t: 0, next: 1.2, x: L0 + BZ.W*0.72, hy: BZ.hover, vx: 0, face: 1, bob: 0,
    tx: L0 + BZ.W*0.72, txT: 0, last: null, sinceSlam: 0, wins: [], waves: [], beam: null, mark: null, cup: null, cupUsed: false, dieT: 0, chain: null, shownHp: BZ.hp, hitT: 0,
    d: {type: 'scam', state: 'hover', t: 0, flash: 0, bob: 0, hurtAmt: 0, aimAmt: 0, armStretch: 0, asv: 0, rag: 0, swing: 0, swv: 0, sx: 1, sy: 1, srot: 0, big: BZ.big}});
  FURN = BFURN.map(([k, x]) => { const T = FURN_T[k]; return Object.assign({x: L0 + x, y: GROUND_Y - T.top, st: 'idle', fade: 1, dy: 0, dx: 0}, T); });
  for (const p of BPLAT) FURN.push({x: L0 + p.x, y: GROUND_Y - p.top, hw: p.hw, float: true, derez: p.derez || null, st: 'idle', on: 1, fade: 1, dy: 0, dx: 0, ph: 0});
  S.life = 100; S.treatX = 1e12; S.bubble = null; S.cond = 100; S.focus = ECO.startFocus; S.over = false; S.boost = 0;
  items = []; demons = []; brushQ = []; gaps = []; hoops = [];
  document.body.classList.add('boss'); document.getElementById('over').style.display = 'none';
  document.getElementById('over').classList.remove('win');
}
function secured(then, word = 'Secured', glow = 'rgba(63,211,238,.6)'){   /* Nov 23: the game blurs and SECURED lands center screen, then the phone comes up */
  document.body.classList.add('secd');   /* the whole game (HUD too) blurs behind the words */
  let el = document.getElementById('secd'); if (!el) { el = document.createElement('div'); el.id = 'secd'; document.body.appendChild(el);
    const st = document.createElement('style'); st.textContent = "#secd{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:40}#secd span{font:700 clamp(18px,6.2vw,30px)/1.1 'Syncopate',sans-serif;letter-spacing:.12em;white-space:nowrap;text-transform:uppercase;color:#fff;opacity:0;text-shadow:0 0 18px rgba(63,211,238,.6),0 0 2px rgba(255,255,255,.9),0 4px 20px rgba(0,0,0,.8)}#secd span.in{animation:secIn 2.3s cubic-bezier(.2,1,.3,1) forwards}@keyframes secIn{0%{opacity:0;transform:scale(1.3)}16%{opacity:1;transform:scale(1)}78%{opacity:1;transform:scale(1.02)}100%{opacity:0;transform:scale(.96)}}"; document.head.appendChild(st); }
  document.body.classList.add('scr2on'); el.innerHTML = `<span style="text-shadow:0 0 18px ${glow},0 0 2px rgba(255,255,255,.9),0 4px 20px rgba(0,0,0,.8)">${word}</span>`; requestAnimationFrame(() => el.firstChild.classList.add('in')); if (window.__skfx && word !== 'Secured') window.__skfx.play('saway');   /* Nov 26: 'Secured' lands silently */ document.documentElement.style.setProperty('background', '#000', 'important');   /* Nov 26: the blur let the page's blue backing show through along the screen edges; black behind it now */
  const t0 = performance.now(); let tm = 0; const fin = () => { if (fin.d) return; fin.d = 1; clearTimeout(tm); removeEventListener('pointerdown', sk, true); el.innerHTML = ''; then(); setTimeout(() => { document.body.classList.remove('secd'); document.documentElement.style.removeProperty('background'); }, 800); }, sk = () => { if (performance.now() - t0 > 250) fin(); };
  addEventListener('pointerdown', sk, true); tm = setTimeout(fin, 2200); }   /* Nov 25: tap to skip */
function bossRunEnd(won){   /* a boss fight inside a run: win money or lose money, then on to the next level */
  const n = Math.max(0, GAME.bosses - 1), amt = won ? ECO.bossWin(n) : ECO.bossLose(n), from0 = GAME.money; if (won) GAME.bossWins = (GAME.bossWins || 0) + 1;
  GAME.money = won ? GAME.money + amt : Math.max(0, GAME.money - amt); GAME.best = Math.max(GAME.best || 0, GAME.money);
  fx.push({k: 'txt', x: S.x, y: GROUND_Y - 260, t: 0, s: won ? `SCAMMER DOWN  +$${amt}` : `SCAMMED  -$${amt}`, c: won ? '#5BE3A0' : '#ff4d6d'});
  BOSS.run = false;
  if (won && CHS.on && SCR2.use()) { setTimeout(() => secured(() => SCR2.won(from0)), 600); return; }
  if (!won && CHS.on && SCR2.use()) { window.__gotAway && window.__gotAway(); secured(() => SCR2.chase(from0), 'He got away', 'rgba(255,80,90,.55)'); return; }   /* Nov 23: chase lost: HE GOT AWAY, then the scammer's post */   /* Nov 23: chase won: SECURED, then Find My Kicks */
  setTimeout(() => { if (GAME.money <= 0) { if (SCR2.use()) { SCR2.broke(from0, 'Scammed', Math.round(from0)); return; } const el = document.getElementById('result'); el.dataset.over = '1'; } runNext(); }, 1800); }
function bossRestart(){   /* Try again / Fight again: back to the start of the fight, no drop */
  bossBegin(); S.x = BOSS.L + 95; S.y = 0; S.vx = 0; S.vy = 0; S.gnd = true; S.plat = null; S.fy = 0; S.hurt = 0; S.inv = 0; S.atk = 0; S.combo = null; S.drop = null;
  S.camX = undefined; S.started = true; S.walkIn = false; BOSS.next = 0.8; fx = []; }
function bossPhaseOf(hp){ return hp > BZ.hp*2/3 ? 0 : hp > BZ.hp/3 ? 1 : 2; }
function bossHurt(kind){
  if (!(S.inv > 0)) buzz(45);
  if (S.inv > 0 || S.over || BOSS.st === 'dying' || BOSS.st === 'dead') return;
  if (S.boost > 0) { shieldBlock(); return; }
  const dmg = BDMG[kind] || 10;
  S.life = Math.max(0, S.life - dmg); S.hurt = 1; S.inv = 1.1; S.vx = (S.x < BOSS.x ? -1 : 1)*170;
  S.focus = Math.max(0, S.focus - ECO.hitFocus);
  fx.push({k: 'txt', x: S.x, y: GROUND_Y + S.y - 230, t: 0, s: `-${dmg}`, c: '#ff4d6d'});
  fx.push({k: 'burst', x: S.x, y: GROUND_Y + S.y - 110, t: 0, c: '#ff3355'});
  const lb = document.getElementById('life'); lb.classList.remove('hit'); void lb.offsetWidth; lb.classList.add('hit');
  if (S.life <= 0) bossLose();
}
function bossLose(){
  if (BOSS.run) { S.over = true; S.hurt = 1; BOSS.wins = []; BOSS.beam = null; BOSS.mark = null; setTimeout(() => bossRunEnd(false), 1100); return; }
  S.over = true; S.overKind = 'boss'; keys.l = keys.r = keys.run = keys.duck = false; S.hurt = 1;
  BOSS.wins = []; BOSS.beam = null; BOSS.mark = null;
  setOverText('You lost', 'Glitch Man wins this round.'); document.getElementById('retry').textContent = 'Try again';
  setTimeout(() => { if (BOSS.on && S.over) document.getElementById('over').style.display = 'flex'; }, 1100);
}
function bossAttack(){   /* tap: punch toward him. In the air it's a jump attack, which always counts */
  if (S.atk > 0 || S.db > 0.3 || S.hurt > 0.4 || S.over || S.drop || BOSS.st === 'dying' || BOSS.st === 'dead') return;
  S.face = BOSS.x >= S.x ? 1 : -1; S.atkType = 'punch'; if (window.__FT && S.gnd) { S.pn = (S.pn || 0) + 1; if (S.pn % 2 === 0) S.atkType = 'mma'; } S.atk = ATK[S.atkType].time; S.atkHit = false; S.atkTry = false; S.trail = []; S.target = null; S.step = null;
  if (S.gnd && BOSS.st === 'tired') { const gap = Math.abs(BOSS.x - S.x) - 120; if (gap > 0 && gap < 120) S.step = {x0: S.x, x1: S.x + S.face*gap}; }
}
function bossBox(){   /* where he can be hit, relative to the floor (negative = up) */
  const t = BOSS.st === 'tired' || BOSS.st === 'rise' && BOSS.t < 0.25;
  return t ? {x0: BOSS.x - 130, x1: BOSS.x + 130, y0: BOSS.hy - 380, y1: BOSS.hy + 10}
           : {x0: BOSS.x - 95, x1: BOSS.x + 95, y0: BOSS.hy - 460, y1: BOSS.hy - 100};
}
function bossTryHit(){
  if (!BOSS.on || ['dying', 'dead', 'enter', 'wait', 'rage', 'out'].includes(BOSS.st)) return;
  const C = CONTACT.punch, cx = S.x + C.dx*S.face, cy = S.y + C.dy, b = bossBox(), pad = 32;
  if (cx < b.x0 - pad || cx > b.x1 + pad || cy < b.y0 - pad || cy > b.y1 + pad) return;
  const dmg = S.boost > 0 ? 2 : 1; BOSS.hp = Math.max(0, BOSS.hp - dmg); BOSS.hitT = 0.35;
  BOSS.d.flash = 0.18; BOSS.d.hurtAmt = 1; S.hitstop = 0.06; S.shake = Math.max(S.shake || 0, 0.12);
  if (BOSS.st !== 'tired') BOSS.vx += S.face*260;
  fx.push({k: 'impact', x: cx, y: GROUND_Y + cy, t: 0, kick: false, big: dmg > 1, word: dmg > 1 ? 'CRIT!' : WORDS[(Math.random()*WORDS.length)|0]});
  for (let i = 0; i < 8; i++) fx.push({k: 'pix', x: cx, y: GROUND_Y + cy, vx: (Math.random() - .5)*320, vy: -60 - Math.random()*200, t: 0, r: 3 + Math.random()*5, c: ['#14e6ff', '#ff2bd6', '#39ff88'][i % 3]});
  if (!S.boost) { S.focus = Math.min(100, S.focus + BZ.focusPerHit); }
  if (S.y < -20) { S.vy = Math.min(S.vy, -330); }   /* a little bounce off him after a jump attack */
  if (BOSS.hp <= 0) { BOSS.st = 'dying'; BOSS.t = 0; BOSS.wins = []; BOSS.waves = []; BOSS.beam = null; BOSS.mark = null; S.inv = 99; return; }
  const ph = bossPhaseOf(BOSS.hp); if (ph !== BOSS.phase) { BOSS.phase = ph; BOSS.st = 'rage'; BOSS.t = 0; BOSS.beam = null; BOSS.mark = null; BOSS.wins = []; BOSS.waves = []; }
}
function bossPick(){
  const P = BPH[BOSS.phase]; let m;
  if (BOSS.sinceSlam >= 2) m = 'slam';   /* he never goes long without a slam, so the tired windows keep coming */
  else { const opts = P.moves.filter(x => x !== BOSS.last); m = opts[Math.floor(Math.random()*opts.length)]; }
  BOSS.last = m; BOSS.sinceSlam = m === 'slam' ? 0 : BOSS.sinceSlam + 1;
  return m;
}
function bossStart(m){
  const P = BPH[BOSS.phase]; BOSS.t = 0;
  if (m === 'scan' || m === 'double') { BOSS.st = 'scan'; BOSS.beam = {band: Math.random() < 0.5 ? 'high' : 'low', n: m === 'double' ? 2 : 1, t: 0, fire: false, tele: P.tele}; }
  else if (m === 'slam') { BOSS.st = 'slamUp'; BOSS.mark = null; }
  else if (m === 'windows') { BOSS.st = 'windows';
    const n = P.wins || 4, xs = [], lo = Math.max(BOSS.L + 60, S.x - 330), hi = Math.min(BOSS.R - 60, S.x + 330);
    xs.push(Math.max(lo, Math.min(hi, S.x + (Math.random() - .5)*40)));   /* one always comes down right on you */
    for (let k = 0; k < 60 && xs.length < n; k++) { const x = lo + Math.random()*(hi - lo); if (xs.every(q => Math.abs(q - x) > 125)) xs.push(x); }
    BOSS.wins = xs.map((x, i) => ({x, t: -i*0.22, st: 'warn', y: -900, hit: false, warn: P.tele})); }
  else if (m === 'tele') { BOSS.st = 'out'; BOSS.chain = Math.random() < 0.5 ? 'scan' : 'slam'; }
}
function bossUpdate(dt){
  const B = BOSS, d = B.d; if (!B.on) return;
  if (S.drop) return;
  B.t += dt; B.bob += dt; d.bob = B.bob; d.t += dt; d.flash = Math.max(0, d.flash - dt); d.hurtAmt = Math.max(0, d.hurtAmt - dt*3); B.hitT = Math.max(0, B.hitT - dt);
  const P = BPH[B.phase], spd = 1 + 0.18*B.phase;
  B.face = S.x <= B.x ? 1 : -1;
  // drift: he hangs back at a distance from Naje, on whichever side has more room
  const hovering = ['idle', 'scan', 'windows', 'enter', 'wait', 'rage'].includes(B.st);
  if (hovering) {
    B.txT -= dt; if (B.txT <= 0 || (Math.abs(B.x - S.x) < 90 && Math.abs(B.tx - S.x) < 90)) { B.txT = 2.2 + Math.random()*1.5;
      const side = (S.x - B.L) > (B.R - S.x) ? -1 : 1, want = S.x + side*(270 + Math.random()*110); B.tx = Math.max(B.L + 140, Math.min(B.R - 140, want)); }
    const ax = (B.tx - B.x)*5 - B.vx*3.2; B.vx += ax*dt; B.x += B.vx*dt;
    B.hy = lerp(B.hy, BZ.hover + Math.sin(B.bob*2.1)*14, Math.min(1, dt*3));
    const target = Math.max(-16, Math.min(16, B.vx*0.05)) + Math.sin(B.bob*1.6)*2; d.swv += ((target - d.swing)*32 - d.swv*4.5)*dt; d.swing += d.swv*dt;
  }
  B.x = Math.max(B.L + 90, Math.min(B.R - 90, B.x));
  const aiming = B.st === 'scan' || B.st === 'windows';
  d.aimAmt = lerp(d.aimAmt || 0, aiming ? 1 : 0, Math.min(1, dt*10));
  d.asv += ((((aiming ? 1 : 0)) - d.armStretch)*140 - d.asv*10)*dt; d.armStretch += d.asv*dt;
  d.state = B.st === 'enter' ? 'tear' : (B.st === 'tired' || B.st === 'rage' || B.st === 'dying' || (B.beam && B.beam.fire)) ? 'scan' : 'hover';
  d.rag = lerp(d.rag || 0, B.st === 'tired' ? 0.5 : 0, Math.min(1, dt*5));
  d.srot = lerp(d.srot || 0, B.st === 'tired' ? -14*B.face : 0, Math.min(1, dt*6));
  // platforms that de-rez: solid for a while, glitch out, gone, glitch back in
  for (const q of FURN) if (q.derez) { const [on, off, ph] = q.derez, cyc = on + off + 0.9, c = ((TT + ph) % cyc + cyc) % cyc;
    q.glitch = c > on - 0.7 && c < on ? (c - (on - 0.7))/0.7 : c > on + off ? 1 - (c - on - off)/0.9 : 0;   /* flickers before it goes and while it comes back */
    const solid = c < on || c > on + off + 0.55; if (!solid && q.st !== 'gone') { q.st = 'gone'; q.on = 0; for (let i = 0; i < 14; i++) fx.push({k: 'pix', x: q.x + (Math.random() - .5)*q.hw*2, y: q.y + Math.random()*16, vx: (Math.random() - .5)*120, vy: -40 - Math.random()*90, t: 0, r: 3 + Math.random()*5, c: ['#14e6ff', '#ff2bd6', '#9fefff'][i % 3]}); }
    if (solid && q.st === 'gone') { q.st = 'idle'; q.on = 1; }
    if (!solid) q.on = c > on + off ? (c - on - off)/0.9 : 0; }
  // the coffee: once, in phase 3, only when he's hurting
  if (B.phase === 2 && !B.cupUsed && S.life < 50 && !B.cup) { const spots = FURN.filter(q => !q.derez && Math.abs(q.x - S.x) > 250); const sp = spots[Math.floor(Math.random()*spots.length)] || FURN[0];
    B.cup = {x: sp.x, top: sp.y - GROUND_Y, y: -900, vy: 0, t: 0}; B.cupUsed = true; }
  if (B.cup) { const c = B.cup; c.t += dt; c.y = Math.min(c.top - 34, c.y + 420*dt);
    if (Math.abs(S.x - c.x) < 46 && GROUND_Y + c.y > GROUND_Y + S.y - 200 && c.y < S.y + 10) { S.life = Math.min(100, S.life + 25); B.cup = null;
      fx.push({k: 'txt', x: S.x, y: GROUND_Y + S.y - 235, t: 0, s: '+25 life', c: '#ff8fa0'}); for (let i = 0; i < 10; i++) { const a = i/10*Math.PI*2; fx.push({k: 'spark', x: S.x, y: GROUND_Y + S.y - 120, vx: Math.cos(a)*150, vy: Math.sin(a)*150, t: 0, r: 3 + Math.random()*3}); } } }
  // shockwaves along the floor
  for (const w of B.waves) { w.x += w.dir*560*dt; w.t += dt;
    if (!w.hit && Math.abs(S.x - w.x) < 34 && S.y > -38) { w.hit = true; bossHurt('wave'); } }
  B.waves = B.waves.filter(w => w.x > B.L - 40 && w.x < B.R + 40);
  // falling error windows
  for (const w of B.wins) { w.t += dt;
    if (w.st === 'warn' && w.t >= w.warn) { w.st = 'fall'; w.t = 0; }
    if (w.st === 'fall') { w.y = lerp(-900, 0, Math.min(1, w.t/0.3)); const top = w.y - 74;
      if (!w.hit && Math.abs(S.x - w.x) < 48 + 22 && w.y > S.y - (S.db > 0.5 ? 105 : 190) && top < S.y) { w.hit = true; bossHurt('win'); }
      if (w.t >= 0.3) { w.st = 'land'; w.t = 0; S.shake = Math.max(S.shake || 0, 0.06);
        for (let i = 0; i < 12; i++) fx.push({k: 'pix', x: w.x + (Math.random() - .5)*90, y: GROUND_Y - 20 - Math.random()*50, vx: (Math.random() - .5)*300, vy: -60 - Math.random()*160, t: 0, r: 3 + Math.random()*6, c: ['#2b6cff', '#dfe6ee', '#ff3b3b'][i % 3]}); } }
  }
  B.wins = B.wins.filter(w => !(w.st === 'land' && w.t > 0.05));
  switch (B.st) {
    case 'wait': if (B.t > 0.2) { B.st = 'enter'; B.t = 0; d.t = 0; } break;
    case 'enter': if (B.t > 1.5) { B.st = 'idle'; B.t = 0; B.next = 1.1; } break;
    case 'idle': B.next -= dt*spd; if (B.next <= 0) bossStart(B.chain || bossPick()); B.chain = null; break;
    case 'scan': { const bm = B.beam; bm.t += dt;
      if (!bm.fire && bm.t >= bm.tele) { bm.fire = true; bm.t = 0; S.shake = Math.max(S.shake || 0, 0.08); }
      if (bm.fire) { const [y0, y1] = BAND2[bm.band], H = S.db > 0.5 ? 105 : 190;
        if (S.y - H < y1 && S.y > y0) bossHurt('scan');
        if (bm.t > 0.36) { if (--bm.n > 0) { bm.band = bm.band === 'high' ? 'low' : 'high'; bm.fire = false; bm.t = 0; bm.tele = 0.5; } else { B.beam = null; B.st = 'idle'; B.next = P.gap; } } }
      break; }
    case 'windows': if (B.t > 0.3 && !B.wins.length) { B.st = 'idle'; B.next = P.gap; } break;
    case 'slamUp': { const u = Math.min(1, B.t/0.5); B.hy = lerp(B.hy, -980, Math.min(1, dt*6)); B.x = lerp(B.x, S.x, Math.min(1, dt*2));
      if (u >= 1) { B.st = 'slamTrack'; B.t = 0; B.mark = {x: S.x, lock: false}; } break; }
    case 'slamTrack': { const m = B.mark, follow = P.tele*0.7; B.hy = -980;
      if (B.t < follow) m.x = lerp(m.x, Math.max(B.L + 90, Math.min(B.R - 90, S.x)), Math.min(1, dt*6)); else m.lock = true;
      B.x = m.x; if (B.t >= follow + 0.38) { B.st = 'slamDown'; B.t = 0; } break; }
    case 'slamDown': { B.hy = lerp(-980, -20, Math.min(1, (B.t/0.17)**2)); B.x = B.mark.x;
      if (B.t >= 0.17) { B.hy = -20; B.st = 'tired'; B.t = 0; B.mark = null; S.shake = 0.32; S.hitstop = 0.05;
        if (Math.abs(S.x - B.x) < 125 && S.y > -175) bossHurt('slam');
        B.waves.push({x: B.x - 60, dir: -1, t: 0}, {x: B.x + 60, dir: 1, t: 0});
        fx.push({k: 'impact', x: B.x, y: GROUND_Y - 10, t: 0, kick: true, big: true, word: 'CRASH!'});
        for (let i = 0; i < 20; i++) fx.push({k: 'dust', x: B.x + (Math.random() - .5)*220, y: GROUND_Y - 2, vx: (Math.random() - .5)*420, vy: -40 - Math.random()*160, t: 0, r: 7 + Math.random()*12}); }
      break; }
    case 'tired': B.hy = lerp(B.hy, -8, Math.min(1, dt*4)); B.vx = 0; if (B.t > P.tired) { B.st = 'rise'; B.t = 0; } break;
    case 'rise': B.hy = lerp(B.hy, BZ.hover, Math.min(1, dt*3.5)); if (B.t > 0.7) { B.st = 'idle'; B.t = 0; B.next = P.gap*0.7; } break;
    case 'out': if (B.t > 0.32) { const nx = Math.max(B.L + 140, Math.min(B.R - 140, 2*S.x - B.x)); B.x = Math.abs(nx - S.x) < 200 ? Math.max(B.L + 140, Math.min(B.R - 140, S.x + (S.x - B.x > 0 ? 1 : -1)*280)) : nx; B.vx = 0; B.tx = B.x; B.st = 'in'; B.t = 0; } break;
    case 'in': if (B.t > 0.3) { B.st = 'idle'; B.next = 0.15; } break;
    case 'rage': S.shake = Math.max(S.shake || 0, 0.05); if (B.t > 1.3) { B.st = 'idle'; B.t = 0; B.next = 0.6; } break;
    case 'dying': S.shake = Math.max(S.shake || 0, 0.04*(1 - B.t/2.4)); if (Math.random() < 0.5) fx.push({k: 'pix', x: B.x + (Math.random() - .5)*220, y: GROUND_Y + B.hy - Math.random()*480, vx: (Math.random() - .5)*220, vy: -40 - Math.random()*140, t: 0, r: 4 + Math.random()*7, c: ['#14e6ff', '#ff2bd6', '#39ff88', '#1fbf9a'][(Math.random()*4)|0], float: 1});
      if (B.t > 2.4 && B.run) { B.st = 'dead'; B.t = 0; S.over = true; bossRunEnd(true); break; }
      if (B.t > 2.4) { B.st = 'dead'; B.t = 0; S.over = true; S.overKind = 'boss'; document.getElementById('over').classList.add('win'); setOverText('Glitch Man down', 'System restored.'); document.getElementById('retry').textContent = 'Fight again';
        setTimeout(() => { if (BOSS.on) document.getElementById('over').style.display = 'flex'; }, 500); } break;
  }
}
// ---- drawing ----
function errWin(x, y, a, shadowOnly){   /* an old-school error pop-up, bottom-center at (x, y) */
  const w = 96, h = 74, x0 = x - w/2, y0 = y - h;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = '#c9d0d8'; ctx.fillRect(x0, y0, w, h); ctx.fillStyle = '#1d4fd8'; ctx.fillRect(x0 + 3, y0 + 3, w - 6, 15);
  ctx.fillStyle = '#fff'; ctx.font = '700 9px system-ui'; ctx.textAlign = 'left'; ctx.fillText('ERROR', x0 + 7, y0 + 14);
  ctx.fillStyle = '#e8e8e8'; ctx.fillRect(x0 + w - 16, y0 + 5, 11, 11); ctx.fillStyle = '#111'; ctx.font = '700 9px system-ui'; ctx.fillText('×', x0 + w - 14, y0 + 14);
  ctx.fillStyle = '#e02424'; ctx.beginPath(); ctx.arc(x0 + 20, y0 + 40, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText('×', x0 + 20, y0 + 45);
  ctx.fillStyle = '#222'; ctx.font = '600 8px system-ui'; ctx.textAlign = 'left'; ctx.fillText('Sale failed.', x0 + 36, y0 + 37); ctx.fillText('Funds not found', x0 + 36, y0 + 48);
  ctx.fillStyle = '#dfe3e8'; ctx.fillRect(x0 + w/2 - 18, y0 + 56, 36, 13); ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.strokeRect(x0 + w/2 - 18, y0 + 56, 36, 13); ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.fillText('OK', x0 + w/2, y0 + 66);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, w, h);
  ctx.restore();
}
function drawBossPlats(cam){
  for (const q of FURN) { if (!q.float) continue; const x = q.x - cam, y = q.y, w = q.hw*2, a = q.derez ? q.on : 1; if (a <= 0.01 && !q.glitch) continue;
    ctx.save();
    if (q.derez) {   /* a hologram panel: cyan wireframe, scanlines, chopped into blocks when it glitches */
      const g = q.glitch || 0, seg = 8;
      for (let i = 0; i < seg; i++) { const sx = x - q.hw + i*w/seg, r = hash(i*13 + Math.floor(TT*18)), off = g > 0 ? (r - 0.5)*24*g : 0;
        if (g > 0 && r < g*0.55) continue;
        ctx.globalAlpha = Math.max(0.15, a)*(g > 0 && r < g ? 0.5 : 1);
        ctx.fillStyle = 'rgba(40,220,255,.38)'; ctx.fillRect(sx + off, y + off*0.2, w/seg + 0.5, 20);
        ctx.fillStyle = 'rgba(190,250,255,1)'; ctx.fillRect(sx + off, y + off*0.2, w/seg + 0.5, 3.5); }
      ctx.globalAlpha = Math.max(0.15, a)*0.55; ctx.fillStyle = 'rgba(160,250,255,.35)'; for (let k = 6; k < 18; k += 4) ctx.fillRect(x - q.hw, y + k, w, 1);
      ctx.globalAlpha = Math.max(0.1, a)*0.5; ctx.strokeStyle = '#7ff0ff'; ctx.lineWidth = 2; ctx.strokeRect(x - q.hw, y, w, 20);
      const gl = ctx.createRadialGradient(x, y + 9, 0, x, y + 9, q.hw*1.1); gl.addColorStop(0, `rgba(80,230,255,${0.4*a})`); gl.addColorStop(1, 'rgba(80,230,255,0)'); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gl; ctx.fillRect(x - q.hw*1.2, y - q.hw*0.6, q.hw*2.4, q.hw*1.4);
    } else {   /* a floating ceiling panel: steel slab on two thin hanging cables */
      ctx.strokeStyle = 'rgba(30,34,40,.55)'; ctx.lineWidth = 1.2; for (const s of [-0.7, 0.7]) { ctx.beginPath(); ctx.moveTo(x + s*q.hw, y); ctx.lineTo(x + s*q.hw, -2000); ctx.stroke(); }
      const g = ctx.createLinearGradient(0, y, 0, y + 20); g.addColorStop(0, '#9aa3ad'); g.addColorStop(0.2, '#6e7781'); g.addColorStop(1, '#3d434b');
      ctx.fillStyle = g; ctx.fillRect(x - q.hw, y, w, 20); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x - q.hw, y, w, 2);
      ctx.strokeStyle = '#1b1e23'; ctx.lineWidth = 2; ctx.strokeRect(x - q.hw, y, w, 20);
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 3, q.hw*0.8, 5, 0, 0, 7); ctx.fill();
    }
    ctx.restore(); }
}
function drawBossBack(cam){
  const B = BOSS; if (!B.on) return;
  drawBossPlats(cam);
  // slam marker on the floor
  if (B.mark) { const x = B.mark.x - cam, p = 0.5 + 0.5*Math.sin(TT*(B.mark.lock ? 30 : 12));
    ctx.save(); ctx.strokeStyle = `rgba(255,40,60,${B.mark.lock ? 0.95 : 0.55 + 0.3*p})`; ctx.lineWidth = B.mark.lock ? 4 : 2.5; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 120, 16, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = `rgba(255,30,50,${B.mark.lock ? 0.28 : 0.12})`; ctx.fill(); ctx.restore(); }
  if (B.st === 'dead' || B.st === 'slamTrack' || (B.st === 'slamUp' && B.hy < -900)) return;
  const d = B.d, x = B.x - cam, y = GROUND_Y + B.hy;
  // his shadow
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.globalAlpha = Math.max(0.15, 1 + B.hy/700); ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 120, 14, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save();
  let a = 1; if (B.st === 'enter') a = ss(Math.min(1, B.t/1.2)); if (B.st === 'out') a = 1 - B.t/0.32; if (B.st === 'in') a = B.t/0.3; if (B.st === 'dying') a = 1 - ss(Math.max(0, (B.t - 1.2)/1.2));
  ctx.globalAlpha = a;
  ctx.translate(x, 0); ctx.scale(B.face, 1); ctx.translate(-x, 0);
  if (B.st === 'enter' || B.st === 'out' || B.st === 'in' || B.st === 'rage' || B.st === 'dying' || (B.st === 'tired' && Math.random() < 0.35)) {
    const amt = B.st === 'enter' ? 120*(1 - a) + 14 : B.st === 'dying' ? 30 + 90*ss(Math.min(1, B.t/2)) : 60;
    scamSliced(d, x, y, amt, 9, Math.floor(B.bob*20), d.flash > 0);
  } else { const keep = d.state; if (B.st === 'tear') d.state = 'hover'; drawScamEnemy(d, x, y); d.state = keep; }
  ctx.restore();
}
function drawBossFront(cam){
  const B = BOSS; if (!B.on) return;
  // beam: red warning line, then a blast across the whole office at that height
  if (B.beam) { const bm = B.beam, [y0, y1] = BAND2[bm.band], ym = GROUND_Y + (y0 + y1)/2, hh = (y1 - y0)/2, px = PHONE.x - cam, py = PHONE.y;
    ctx.save();
    if (!bm.fire) { const k = Math.min(1, bm.t/bm.tele), fl = 0.5 + 0.5*Math.sin(bm.t*(14 + 26*k));
      ctx.setLineDash([14, 10]); ctx.lineDashOffset = -bm.t*120; ctx.strokeStyle = `rgba(255,40,60,${0.35 + 0.5*fl})`; ctx.lineWidth = 2;
      for (const yy of [GROUND_Y + y0, GROUND_Y + y1]) { ctx.beginPath(); ctx.moveTo(-50, yy); ctx.lineTo(viewWNow + 50, yy); ctx.stroke(); }
      ctx.setLineDash([]); ctx.fillStyle = `rgba(255,30,50,${0.06 + 0.1*k})`; ctx.fillRect(-50, GROUND_Y + y0, viewWNow + 100, y1 - y0);
      ctx.fillStyle = `rgba(255,90,100,${0.6 + 0.4*fl})`; ctx.font = "700 13px 'Syncopate', sans-serif"; ctx.textAlign = 'center';
      ctx.fillText(bm.band === 'high' ? '▼ DUCK ▼' : '▲ JUMP ▲', S.x - cam, GROUND_Y + (bm.band === 'high' ? y0 - 14 : y0 - 12));
      const pg = ctx.createRadialGradient(px, py, 0, px, py, 30 + 20*k); pg.addColorStop(0, `rgba(255,120,130,${0.4 + 0.5*k})`); pg.addColorStop(1, 'rgba(255,40,60,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 50, 0, 7); ctx.fill(); }
    else { const k = Math.sin(Math.min(1, bm.t/0.36)*Math.PI);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const w = hh*(1.6 - i*0.45)*(0.7 + 0.3*k); ctx.fillStyle = ['rgba(255,30,50,.28)', 'rgba(255,90,100,.45)', 'rgba(255,235,235,.9)'][i]; ctx.fillRect(-50, ym - w, viewWNow + 100, w*2); }
      ctx.strokeStyle = 'rgba(255,200,205,.8)'; ctx.lineWidth = 6*k; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (S.x - cam > px ? 40 : -40), ym); ctx.stroke();
      for (let i = 0; i < 10; i++) { ctx.fillStyle = `rgba(255,${150 + Math.random()*100|0},${160 + Math.random()*90|0},.7)`; ctx.fillRect(Math.random()*viewWNow, ym + (Math.random() - .5)*hh*2.2, 20 + Math.random()*60, 2); } }
    ctx.restore(); }
  // shockwaves
  for (const w of B.waves) { const x = w.x - cam; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, GROUND_Y - 6, 0, x, GROUND_Y - 6, 46); g.addColorStop(0, 'rgba(160,255,200,.85)'); g.addColorStop(1, 'rgba(57,255,136,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, GROUND_Y - 8, 46, 34, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(200,255,220,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w.dir*40, GROUND_Y); ctx.quadraticCurveTo(x, GROUND_Y - 44, x + w.dir*16, GROUND_Y); ctx.stroke(); ctx.restore(); }
  // error windows: a red X marks the spot, then the box drops
  for (const w of B.wins) { const x = w.x - cam;
    if (w.st === 'warn' && w.t > 0) { const k = Math.min(1, w.t/w.warn), fl = 0.5 + 0.5*Math.sin(w.t*24);
      ctx.save(); ctx.strokeStyle = `rgba(255,50,60,${0.5 + 0.4*fl})`; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.strokeRect(x - 48, GROUND_Y - 74, 96, 74); ctx.setLineDash([]);
      ctx.fillStyle = `rgba(255,40,50,${0.1 + 0.15*k})`; ctx.fillRect(x - 48, GROUND_Y - 74, 96, 74); ctx.restore(); }
    if (w.st === 'fall') errWin(x, GROUND_Y + w.y, 1); }
  // the coffee
  if (B.cup) { const c = B.cup, x = c.x - cam, y = GROUND_Y + c.y + Math.sin(c.t*3)*4; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, 'rgba(255,170,180,.55)'); g.addColorStop(1, 'rgba(255,90,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#f4efe6'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 13, y - 14); ctx.lineTo(x + 13, y - 14); ctx.lineTo(x + 10, y + 16); ctx.lineTo(x - 10, y + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(x - 12, y - 4, 24, 8); ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.arc(x + 15, y + 1, 6, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; for (const s of [-5, 4]) { ctx.beginPath(); ctx.moveTo(x + s, y - 18); ctx.quadraticCurveTo(x + s + 6, y - 26 - Math.sin(c.t*4 + s)*3, x + s, y - 34); ctx.stroke(); }
    ctx.restore(); }
  // phase change: the whole screen glitches
  if (B.st === 'rage' || (B.st === 'dying' && B.t < 1.6)) { const amt = B.st === 'rage' ? Math.sin(Math.min(1, B.t/1.3)*Math.PI) : 0.6*(1 - B.t/1.6);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const n = Math.round(4 + 10*amt);
    for (let i = 0; i < n; i++) { const sy = Math.random()*cv.height, sh = (4 + Math.random()*26)*(cv.width/innerWidth), off = (Math.random() - .5)*90*amt*(cv.width/innerWidth); try { ctx.drawImage(cv, 0, sy, cv.width, sh, off, sy, cv.width, sh); } catch (e) {} }
    ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 12*amt; i++) { ctx.fillStyle = ['rgba(0,255,255,.5)', 'rgba(255,0,200,.5)', 'rgba(57,255,136,.45)'][i % 3]; ctx.fillRect(Math.random()*cv.width, Math.random()*cv.height, 20 + Math.random()*140, 3 + Math.random()*10); }
    ctx.restore();
    if (B.st === 'rage') { ctx.save(); ctx.globalAlpha = amt; ctx.fillStyle = '#ff4d6d'; ctx.shadowColor = 'rgba(255,40,70,.9)'; ctx.shadowBlur = 18; ctx.font = "700 34px 'Syncopate', sans-serif"; ctx.textAlign = 'center'; ctx.fillText('PHASE ' + (B.phase + 1), viewWNow/2, GROUND_Y - 760); ctx.restore(); } }
}
function bossHud(){
  if (!BOSS.on) return;
  const lf = document.getElementById('lifeF'); if (lf) { const v = Math.max(0, S.life ?? 100); lf.style.width = v + '%'; document.getElementById('life').classList.toggle('low', v < 30); }
  BOSS.shownHp = lerp(BOSS.shownHp ?? BOSS.hp, BOSS.hp, 0.08);
  const bf = document.getElementById('bossF'), bg = document.getElementById('bossG'); if (bf) { bf.style.width = (BOSS.hp/BZ.hp*100) + '%'; bg.style.width = (BOSS.shownHp/BZ.hp*100) + '%'; }
  const bb = document.getElementById('bossBar'); if (bb) { bb.classList.toggle('hit', BOSS.hitT > 0); bb.classList.toggle('gone', BOSS.st === 'dead' || BOSS.st === 'wait' || BOSS.st === 'enter' && BOSS.t < 0.6); }
}
window.__BOSS = BOSS;
function start() {
  document.getElementById('load').remove();
  calibrate(); calibrateRunLift(); STAND_LOW = footLow(-12,0,IDLE[0],IDLE[1],IDLE[2]-IDLE[0]-IDLE[1]).low; resize();
  if (!img.i_brush) img.i_brush = makeBrushPlaceholder();
  setupLevel(0); setTimeout(todPreload, 1500);
  document.getElementById('go').onclick = () => { document.getElementById('intro').style.display = 'none'; window.homeOff && homeOff(); S.started = true; };
  document.getElementById('nextLv').onclick = () => runNext();
  document.getElementById('againLv').onclick = () => { GAME.money = GAME.money0; document.getElementById('result').style.display = 'none'; fadeToLevel(LV); };   /* edit mode only: same level, same buyer, money back to where the level started */
  document.getElementById('goHome').onclick = () => { document.getElementById('result').style.display = 'none'; setupLevel(LV); showHome(); };
  document.querySelectorAll('#intro .lvpick span').forEach((b, k) => b.onclick = () => setupLevel(b.dataset.lv ? +b.dataset.lv : k));
  document.getElementById('pzA').src = img.pz_a.src; document.getElementById('pzB').src = img.pz_b.src;
  let sm = (window.__sndSw && window.__sndSw.mode) || 'on'; const mb = document.getElementById('musicB');   /* Nov 30: the Sound button: ON, EFFECTS ONLY (editor's phone for now), OFF. Effects only and off let players use their own music */
  { const st = document.createElement('style'); st.textContent = '#paused #musicB.fx svg{stroke:#8DA2B2}#paused #musicB.fx .mu .nt{animation:none;opacity:.55}'; document.head.appendChild(st); }
  const sndShow = () => { const t = document.getElementById('musicTxt'); t.textContent = sm.toUpperCase(); t.classList.toggle('off', sm === 'off'); mb.classList.toggle('off', sm === 'off'); mb.classList.toggle('fx', sm === 'fx'); mb.dataset.l = sm === 'fx' ? 'Effects' : 'Sound'; };
  const sndVol = m => { try { const v = JSON.parse(localStorage.getItem('fgj_sndv') || 'null') || {mus: 80, sfx: 80}; if (SET.mus > 0) v.mus = SET.mus; if (SET.sfx > 0) v.sfx = SET.sfx; localStorage.setItem('fgj_sndv', JSON.stringify(v));
    SET.mus = m === 'on' ? v.mus : 0; SET.sfx = m === 'off' ? 0 : v.sfx; setSave(); } catch (_) {} };   /* the game's own Music / Sound effects volumes follow the button (and come back after) */
  sndShow(); if (sm !== 'on') sndVol(sm);
  let sndAt = 0; const sndTog = () => { const n = performance.now(); if (n - sndAt < 450) return; sndAt = n; { if (sndM && sndM.classList.contains('on')) sndClose(); else sndMenu(); return; }   /* Nov 30: RELEASED, the Sound menu for everyone */ sm = sm === 'on' ? (window.__NEW ? 'fx' : 'off') : sm === 'fx' ? 'off' : 'on';
    try { window.__sndSw && window.__sndSw.set(sm); } catch (_) {} sndVol(sm); sndShow();
    try { let t = document.getElementById('sndToast'); if (!t) { t = document.createElement('div'); t.id = 'sndToast'; t.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 6%);transform:translateX(-50%);z-index:60;padding:9px 16px;border-radius:999px;background:rgba(14,34,51,.86);color:#fff;font:700 11px/1.2 Syncopate,sans-serif;letter-spacing:.1em;white-space:nowrap;pointer-events:none;transition:opacity .3s'; document.body.appendChild(t); }
      t.textContent = sm === 'on' ? 'SOUND ON' : sm === 'fx' ? 'EFFECTS ONLY · YOUR MUSIC CAN PLAY' : 'SOUND OFF · YOUR MUSIC CAN PLAY'; t.style.display = 'block'; t.style.opacity = '1'; clearTimeout(t._h); clearTimeout(t._g); t._h = setTimeout(() => { t.style.opacity = '0'; t._g = setTimeout(() => { t.style.display = 'none'; t.textContent = ''; }, 400); }, 2200); } catch (_) {} };
  mb.onclick = sndTog;   /* also caught by position, in case anything sits on top of the button */
  for (const ev of ['pointerup', 'touchend']) document.addEventListener(ev, e => { try { if (getComputedStyle(document.getElementById('paused')).display === 'none') return; const p = e.changedTouches ? e.changedTouches[0] : e, r = mb.getBoundingClientRect(); if (r.width && p.clientX >= r.left - 8 && p.clientX <= r.right + 8 && p.clientY >= r.top - 8 && p.clientY <= r.bottom + 8) sndTog(); } catch (_) {} }, true);
  const sndPick = m => { sm = m; try { window.__sndSw && window.__sndSw.set(m); } catch (_) {} sndVol(m); sndShow(); };   /* Nov 30: SOUND MENU (editor's phone for now): tap the Sound button, pick Sound on / Effects only / Sound off */
  const SNDI = {on: '<svg viewBox="0 0 24 24"><path d="M3.8 9.4h3.4L12 5.5v13L7.2 14.6H3.8z"/><path d="M15.3 9.1a4.1 4.1 0 0 1 0 5.8"/><path d="M17.9 6.6a7.7 7.7 0 0 1 0 10.8"/></svg>',
    fx: '<svg viewBox="0 0 24 24"><path d="M3.8 9.4h3.4L12 5.5v13L7.2 14.6H3.8z"/><path d="M18.2 5.6l.95 2.45 2.45.95-2.45.95-.95 2.45-.95-2.45-2.45-.95 2.45-.95z"/><path d="M16 14.6l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/></svg>',
    off: '<svg viewBox="0 0 24 24"><path d="M3.8 9.4h3.4L12 5.5v13L7.2 14.6H3.8z"/><path d="M15.6 9.6l4.8 4.8M20.4 9.6l-4.8 4.8"/></svg>'};
  { const st = document.createElement('style'); st.textContent = `
    #sndM{position:fixed;inset:0;z-index:2147483100;pointer-events:none}#sndM.on{pointer-events:auto}
    #sndM .card{position:absolute;display:flex;gap:6px;width:300px;padding:7px;border-radius:26px;box-sizing:border-box;
      background:linear-gradient(160deg,rgba(255,255,255,.62),rgba(255,255,255,.34));-webkit-backdrop-filter:blur(26px) saturate(1.8);backdrop-filter:blur(26px) saturate(1.8);
      border:1px solid rgba(255,255,255,.75);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 14px 34px -10px rgba(14,34,51,.45);
      transform-origin:var(--ox) calc(100% + 10px);opacity:0;transform:translateY(10px) scale(.86);transition:opacity .18s ease,transform .36s cubic-bezier(.2,1.25,.35,1)}
    #sndM.on .card{opacity:1;transform:none}
    #sndM .o{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;height:84px;border-radius:20px;border:1px solid transparent;
      font:700 8px/1.25 'Syncopate',sans-serif;letter-spacing:.14em;margin-right:0;text-align:center;text-transform:uppercase;color:#0E2233;transition:background .22s,border-color .22s,box-shadow .22s,color .22s,transform .12s}
    #sndM .o:active{transform:scale(.95)}
    #sndM .o svg{width:26px;height:26px;fill:none;stroke:#0E2233;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;transition:stroke .22s}
    #sndM .o.sel{background:rgba(255,255,255,.72);border-color:rgba(255,255,255,.95);color:#0096B4;box-shadow:inset 0 1px 0 #fff,0 0 0 1.5px rgba(25,195,227,.65),0 6px 16px -6px rgba(25,195,227,.6)}
    #sndM .o.sel svg{stroke:#0096B4}
    #sndR{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;background:rgba(14,34,51,0);transition:background .3s;pointer-events:none}
    #sndR.on{background:rgba(14,34,51,.42);pointer-events:auto}
    #sndR .card{width:250px;padding:26px 20px 18px;border-radius:30px;box-sizing:border-box;text-align:center;
      background:linear-gradient(160deg,rgba(255,255,255,.34),rgba(255,255,255,.1));-webkit-backdrop-filter:blur(26px) saturate(1.8);backdrop-filter:blur(26px) saturate(1.8);
      border:1px solid rgba(255,255,255,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 22px 44px -12px rgba(14,34,51,.55);
      opacity:0;transform:translateY(14px) scale(.9);transition:opacity .22s ease,transform .4s cubic-bezier(.2,1.25,.35,1)}
    #sndR.on .card{opacity:1;transform:none}
    #sndR svg{width:40px;height:40px;fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 10px rgba(25,195,227,.8))}
    #sndR h3{margin:12px 0 6px;font:700 12px/1.4 'Syncopate',sans-serif;letter-spacing:.14em;color:#fff;text-shadow:0 1px 8px rgba(14,34,51,.45)}
    #sndR p{margin:0 0 18px;font:600 14px/1.3 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:rgba(255,255,255,.88);text-shadow:0 1px 6px rgba(14,34,51,.4)}
    #sndR .ok{display:block;height:44px;border-radius:999px;background:rgba(255,255,255,.85);color:#0E2233;font:700 10px/44px 'Syncopate',sans-serif;letter-spacing:.24em;box-shadow:inset 0 1px 0 #fff,0 8px 18px -8px rgba(14,34,51,.5);transition:transform .12s}
    #sndR .ok:active{transform:scale(.96)}`; document.head.appendChild(st); }
  { const st = document.createElement('style'); st.textContent = '#paused{z-index:2147483000!important}#sndToast{z-index:2147483150!important}'; document.head.appendChild(st); }   /* Nov 30: nothing from the game (tutorial hints, prompts, rings) can show on top of the pause menu */
  let sndM = null, sndR = null;
  const sndBtn = () => { try { SKFX.play('button'); } catch (_) {} };
  const sndSel = () => { if (sndM) sndM.querySelectorAll('.o').forEach(o => o.classList.toggle('sel', o.dataset.m === sm)); };
  const sndClose = () => { if (sndM) sndM.classList.remove('on'); };
  const sndRem = () => { if (!sndR) { sndR = document.createElement('div'); sndR.id = 'sndR';
      sndR.innerHTML = '<div class="card"><svg viewBox="0 0 24 24"><path d="M5.6 16.6h12.8l-1.7-2.3V10a4.7 4.7 0 0 0-9.4 0v4.3z"/><path d="M10.1 19.3a2 2 0 0 0 3.8 0"/><path d="M4 3.8l16 16.4"/></svg><h3>TURN OFF<br>SILENT MODE</h3><p>to hear game effects</p><b class="ok">GOT IT</b></div>';
      document.body.appendChild(sndR); for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend']) sndR.addEventListener(ev, e => e.stopPropagation());
      sndR.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.ok') || !e.target.closest('.card')) { sndBtn(); sndR.classList.remove('on'); } }); }
    requestAnimationFrame(() => requestAnimationFrame(() => sndR.classList.add('on'))); };
  const sndMenu = () => { if (!sndM) { sndM = document.createElement('div'); sndM.id = 'sndM';
      sndM.innerHTML = '<div class="card">' + [['on', 'Sound<br>on'], ['fx', 'Effects<br>only'], ['off', 'Sound<br>off']].map(([k, l]) => '<div class="o" data-m="' + k + '">' + SNDI[k] + '<span>' + l + '</span></div>').join('') + '</div>';
      document.body.appendChild(sndM); for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend']) sndM.addEventListener(ev, e => e.stopPropagation());
      sndM.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - (sndM._at || 0) < 600) return;   /* the same tap that opened it lands on the menu a moment later: ignore it */ const o = e.target.closest('.o'); if (!o) { if (!e.target.closest('.card')) sndClose(); return; }
        sndBtn(); const m = o.dataset.m; if (m !== sm) sndPick(m); sndSel(); setTimeout(sndClose, 220); if (m === 'fx') setTimeout(sndRem, 300); }); }
    sndM._at = performance.now(); sndSel(); const r = mb.getBoundingClientRect(), c = sndM.querySelector('.card'), w = 300, cx = r.left + r.width/2, x = Math.round(Math.min(innerWidth - w - 10, Math.max(10, cx - w/2)));
    c.style.left = x + 'px'; c.style.bottom = Math.round(innerHeight - r.top + 14) + 'px'; c.style.setProperty('--ox', Math.round(cx - x) + 'px');
    requestAnimationFrame(() => requestAnimationFrame(() => sndM.classList.add('on'))); };
  document.getElementById('settingsB').onclick = () => {};      // settings come later
  // preview the hand-off: jump straight to the buyer with the sneakers at a chosen condition
  document.querySelectorAll('#intro .dev span').forEach(el => el.onclick = () => {
    document.getElementById('intro').style.display = 'none'; window.homeOff && homeOff(); S.started = true; S.walkIn = false; S.bubble = null;
    S.cond = +el.dataset.c; S.x = endTrigger() + 1; S.vx = WALK_SPEED; S.maxX = S.x; S.camX = S.camHold = S.camMin = S.x - viewWNow*0.3; demons = []; items = [];
  });
  requestAnimationFrame(frame);
}
// expose for testing
window.__measure = () => {
  const oc = document.createElement('canvas'); oc.width = 2000; oc.height = 1200; const real = ctx; const out = {};
  const scan = () => { const a = ctx.getImageData(0,0,2000,1200).data; let mn = 1e9, mx = -1e9, yn=1e9, yx=-1e9; for (let y=0;y<1200;y++) for (let x=0;x<2000;x++) if (a[(y*2000+x)*4+3] > 60) { if (x<mn) mn=x; if (x>mx) mx=x; if (y<yn) yn=y; if (y>yx) yx=y; } return [mn-1000, mx-1000, yn-900, yx-900]; };
  try {
    ctx = oc.getContext('2d', {willReadFrequently:true});
    const keep = {...S}; S.vx = 0; S.atk = 0; S.combo = null; S.y = 0; S.ab = 0; S.db = window.__mduck ? 1 : 0; S.rb = 0; S.hurt = 0;
    ctx.save(); ctx.translate(1000, 900); ctx.scale(CHAR_SCALE, CHAR_SCALE); drawPuppet(); ctx.restore(); out.me = scan(); Object.assign(S, keep);
    for (const type of ['air','ground']) { ctx.clearRect(0,0,2000,1200); const d = {type, bob:0, flash:0, state:'windup', t:1, lunge:0};
      if (type==='air') drawAirDemon(d, 1000, 900 + DEMON.air.y); else drawGroundDemon(d, 1000, 900); out[type] = scan(); }
  } finally { ctx = real; }
  return out;
};
window.__pkCmp = (key, sc, fe, dx) => { const oc=document.createElement('canvas'); oc.width=1400; oc.height=1100; const real=ctx; let u;
 try { ctx=oc.getContext('2d'); const keep={...S}; Object.assign(S,{vx:0,atk:0,combo:null,y:0,ab:0,db:0,rb:0,hurt:0,broke:0});
  ctx.save(); ctx.translate(450,1050); ctx.scale(CHAR_SCALE*5,CHAR_SCALE*5); drawPuppet(); ctx.restore(); Object.assign(S,keep);
  const im=img['pk_'+key], H=sc*5, W=im.width*H/im.height; ctx.drawImage(im, 450+(dx||500)-fe*W, 1050-H, W, H);
  ctx.strokeStyle='red'; ctx.beginPath(); ctx.moveTo(0,1050); ctx.lineTo(1400,1050); ctx.stroke(); u=oc.toDataURL(); } finally { ctx=real; } return u; };
window.__probe = () => ({hand: toWorld(HAND), foot: toWorld(FOOT), x:S.x, y:S.y, g:GROUND_Y, p: S.atk>0 ? atkProgress() : -1});
window.__scamShot = (opts) => {
  const oc = document.createElement('canvas'); oc.width = 1400; oc.height = 520; const real = ctx;
  try { ctx = oc.getContext('2d'); ctx.fillStyle = '#7fb3a0'; ctx.fillRect(0,0,1400,520);
    opts.forEach((o, i) => { const d = Object.assign({bob:0, swing:0, srot:0, aimAmt:0, hurtAmt:0, rag:0}, o);
      ctx.save(); ctx.translate(120 + i*230, 470); ctx.scale(2, 2); ctx.translate(0, 0); SCAM_REC = false;
      ctx.scale(SCAM_SCALE, SCAM_SCALE); drawScamPuppet(d, false); SCAM_REC = true; ctx.restore(); });
  } finally { ctx = real; }
  return oc.toDataURL();
};
window.__warpX = x => { S.x = x; S.camX = undefined; }; window.__warpTo = fr => { S.x = START_X + L.dist*fr; VIEW.cam = undefined; S.camX = undefined; }; window.__items = () => items; window.__dem = () => demons; window.__puff = (x,y,s) => spawnPuff(x,y,s); window.__wisp = (x,y) => fx.push({k:'wisp', x, y, t:0, seed:1}); window.__limbs = limbs; window.__S = S; window.__keys = keys; window.__gait = gait; window.__cd = () => CYCLE_DIST;

// controls
// hold the left side of the screen to run, tap the right side to hit (buttons excluded)
{ let runId = null;
  addEventListener('pointerdown', e => {
    if (e.target.closest('.btn') || e.target.closest('#over') || e.target.closest('#paused') || S.over || PAUSED) return;
    e.preventDefault();
    if (S.end && S.end.phase !== 'walkin') { skipEnding(); return; }   /* in the close-up: a tap hurries the conversation along */
    if (S.end && CUST) {      // tapping the customer starts the deal; nothing else to hit now
      const r = cv.getBoundingClientRect(), px = (e.clientX - r.left)*cv.width/r.width, py = (e.clientY - r.top)*cv.height/r.height;
      const wx = px/VIEW.scale + VIEW.cam, wy = py/VIEW.scale - VIEW.top, h = L.standH || 190;
      if (Math.abs(wx - CUST.x) < h*0.3 + 20 && wy > GROUND_Y - h - 50 && wy < GROUND_Y + 30) { if (!S.end.tapped && !S.end.boss) if (window.__skfx) window.__skfx.play('confirm'); S.end.tapped = true;   /* Nov 25: no confirm ding when the buyer is about to turn into the Scammer */ }
      return; }
    if (!S.skate) attackQueued = true;   /* on the board a tap or swipe is for tricks, never a punch */
  }, {passive:false});
  const end = e => { if (e.pointerId === runId) { runId = null; keys.run = false; } };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
}

// walk buttons: hold ▶ to walk, slide your finger further right while holding to run; ◀ backs up a few steps
{ const R = document.getElementById('br'), L = document.getElementById('bl'); let rx = null, rid = null;
  R.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { R.setPointerCapture(e.pointerId); } catch(_){} rid = e.pointerId; rx = e.clientX; keys.r = true; keys.run = false; R.classList.add('on'); });
  R.addEventListener('pointermove', e => { if (e.pointerId !== rid) return; const dx = Math.max(0, Math.min(28, e.clientX - rx)); R.style.transform = `translateX(${dx}px)`;
    const run = dx > 26; keys.run = run; R.classList.toggle('run', run); });
  const rOff = e => { if (e.pointerId !== rid) return; rid = null; keys.r = false; keys.run = false; R.style.transform = ''; R.classList.remove('on', 'run'); };
  R.addEventListener('pointerup', rOff); R.addEventListener('pointercancel', rOff);
  let lx = null, lid = null;
  L.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { L.setPointerCapture(e.pointerId); } catch(_){} lid = e.pointerId; lx = e.clientX; keys.l = true; keys.run = false; L.classList.add('on'); });
  L.addEventListener('pointermove', e => { if (e.pointerId !== lid || !BOSS.on) return; const dx = Math.max(0, Math.min(28, lx - e.clientX)); L.style.transform = `translateX(${-dx}px)`;
    const run = dx > 26; keys.run = run; L.classList.toggle('run', run); });   /* boss fights: slide ◀ further left to run */
  const lOff = () => { lid = null; keys.l = false; if (BOSS.on) keys.run = false; L.style.transform = ''; L.classList.remove('on', 'run'); };
  L.addEventListener('pointerup', lOff); L.addEventListener('pointercancel', lOff); }
document.getElementById('bj').addEventListener('pointerdown', e => { e.preventDefault(); jumpQueued = true; });
// ---- joystick capsule: push the knob left/right to walk, all the way to run. Controls fade when idle and wake on touch ----
{ const J = document.getElementById('joy'), K = J.querySelector('.knob'), TR = J.querySelector('.trail'); let id = null, cx0 = 0;
  const travel = () => J.clientWidth/2 - K.offsetWidth/2 - 6;
  const tD = () => J.clientHeight/2 + (J.querySelector('.stem').offsetHeight) - K.offsetHeight/2 - 6;
  let cy0 = 0;
  const put = (dx, dy = 0) => { if (dy > 16 && dy > Math.abs(dx)*1.25) { const td = tD(), y = Math.min(td, dy);   /* clearly pulled down (not just drifting): duck / crouch-ride */
      K.style.transform = `translateY(${y.toFixed(1)}px)`; keys.r = keys.l = keys.run = false; keys.duck = y > td*0.45;
      J.classList.remove('act', 'run', 'gr', 'gl'); J.classList.toggle('gd', keys.duck); TR.style.width = '0px'; return; }
    keys.duck = false; J.classList.remove('gd');
    const t = travel(), d = Math.max(-t, Math.min(t, dx)), mag = Math.abs(d)/t, dir = d > 6 ? 1 : d < -6 ? -1 : 0, run = mag > 0.5;   /* a short push walks, half the travel already runs: running is the comfortable resting spot */
    K.style.transform = `translateX(${d.toFixed(1)}px)`; keys.r = dir > 0; keys.l = dir < 0; keys.run = run && dir !== 0;
    J.classList.toggle('act', dir !== 0); J.classList.toggle('run', run && dir !== 0); J.classList.toggle('gr', dir > 0); J.classList.toggle('gl', dir < 0);
    const w = Math.abs(d); TR.style.width = w + 'px'; TR.style.left = (d < 0 ? J.clientWidth/2 - w : J.clientWidth/2) + 'px';
    TR.style.background = `linear-gradient(${d < 0 ? 270 : 90}deg,rgba(25,195,227,0),rgba(25,195,227,${run ? .85 : .5}))`; };
  J.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { J.setPointerCapture(e.pointerId); } catch(_){} id = e.pointerId; const r = J.getBoundingClientRect(); cx0 = r.left + r.width/2; cy0 = r.top + r.height/2; K.style.transition = 'none'; put(e.clientX - cx0, e.clientY - cy0); });
  J.addEventListener('pointermove', e => { if (e.pointerId === id) put(e.clientX - cx0, e.clientY - cy0); });
  const off = e => { if (e.pointerId !== id) return; id = null; K.style.transition = 'transform .22s cubic-bezier(.3,1.5,.5,1)'; put(0); };
  J.addEventListener('pointerup', off); J.addEventListener('pointercancel', off);
  window.__joy = (dx, dy) => { const r = J.getBoundingClientRect(); cx0 = r.left + r.width/2; put(dx, dy || 0); }; }
{ let idleT = null; const wake = (x, y) => { document.body.classList.remove('idle'); clearTimeout(idleT); const nap = () => { if (keys.l || keys.r || keys.duck || document.querySelector('.pad .btn.on')) { idleT = setTimeout(nap, 600); return; } document.body.classList.add('idle'); }; idleT = setTimeout(nap, 2600);   /* never fades while a control is held */
    if (x != null) { const r = document.createElement('i'); r.className = 'ctl-rip'; r.style.left = x + 'px'; r.style.top = y + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 600); } };
  addEventListener('pointerdown', e => { if (e.target.closest('#joy, .pad .btn, #bp')) wake(e.clientX, e.clientY); else wake(); }, true);
  wake(); }
// ---- settings (saved on this device) ----
const SET = (() => { const d = {mus: 80, sfx: 80, vib: true, shake: true, size: 'm'}; try { return Object.assign(d, JSON.parse(localStorage.getItem('fgj_set') || '{}')); } catch (e) { return d; } })();
function setSave(){ try { localStorage.setItem('fgj_set', JSON.stringify(SET)); } catch (e) {} }
{ const g = f => { try { return f(); } catch (_) { return undefined; } };   /* Nov 28: hands the controls test (editor-unlocked phones only) what it needs; the game's own values stay private otherwise */
  const G1 = {get S(){ return g(() => S); }, get keys(){ return g(() => keys); }, get gaps(){ return g(() => gaps); }, get TT(){ return g(() => TT); }, get pHW(){ return g(() => pHW); }, get demons(){ return g(() => demons); }, SET, setSave, get PAUSED(){ return g(() => PAUSED); }, get XF(){ return g(() => XF); }, get BSQ(){ return g(() => BSQ); }, get NEXTUP(){ return g(() => NEXTUP); }, get TUT(){ return g(() => TUT); }, get GAME(){ return g(() => GAME); }};
  window.__G = () => window.__NEW ? G1 : ({S: g(() => S), keys: g(() => keys), gaps: g(() => gaps), TT: g(() => TT), pHW: g(() => pHW), demons: g(() => demons), SET, setSave, PAUSED: g(() => PAUSED), XF: g(() => XF), BSQ: g(() => BSQ), NEXTUP: g(() => NEXTUP), TUT: g(() => TUT), GAME: g(() => GAME)});   /* Dec 1 (15:50): one shared object that always reads the live values (it used to build a fresh one, with 13 little functions, many times every frame) */
  window.__jq = v => { if (v !== undefined) jumpQueued = v; return jumpQueued; }; window.__atk = v => { attackQueued = v; }; }
function setApply(){ document.documentElement.style.setProperty('--bs', {s: 0.82, m: 1, l: 1.18}[SET.size] || 1);
  const q = id => document.getElementById(id); q('sMus').value = SET.mus; q('sMusV').textContent = SET.mus; q('sSfx').value = SET.sfx; q('sSfxV').textContent = SET.sfx;
  q('sVib').classList.toggle('on', SET.vib); if (!window.__DEV) { const vr = q('sVib').closest('.srow'); if (vr && vr.parentNode && vr.parentNode.id === 'setCard') { const hb = document.createElement('div'); hb.hidden = true; hb.appendChild(vr); document.body.appendChild(hb); } }   /* public version: the Vibration row is taken out (the rows below move up) */ q('sShk').classList.toggle('on', SET.shake); q('sSize').querySelectorAll('i').forEach(i => i.classList.toggle('on', i.dataset.v === SET.size)); }
function buzz(ms){ if (SET.vib && navigator.vibrate && window.__DEV) try { navigator.vibrate(ms); } catch (e) {} }   /* Nov 29: no vibration in the public version (iPhones can't vibrate from a web page) */
