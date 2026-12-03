function todPreload(){ /* quietly fetch every time of day after the game has started, defaults first */
  const q = []; for (const [n, s] of Object.entries(TOD_SETS)) q.unshift([n, s.def]); for (const [n, s] of Object.entries(TOD_SETS)) for (const c of s.times) if (c !== s.def) q.push([n, c]);
  const next = () => { const j = q.shift(); if (j) todLoad(j[0], j[1]).then(() => setTimeout(next, 30)); }; next(); }
let THEME = THEMES.day;
let LV = 0, L = LEVELS[0], START_X = 260, END_X = START_X + L.dist, SKATE_GO = false, SKT = false;   /* SKT: this level is skate practice */
const FOCUS_GAIN = 0.45, BOOST_T = 8, BOOST_FOCUS = 100, BOOST_SPEED = 1.4, HIT_COND = 8, BRUSH_COND = 25;
/* ================= THE MONEY RULES (every number of the economy lives here) =================
   day = 3 levels (morning or afternoon, sunset, night). Wins stay the same size; losses grow $10 a day. */
const ECO = {
  start: 100,                                   // every run opens with this much
  noSale: day => 40 + 10*(day - 1),             // lost sale / shoes destroyed
  pick: day => 15 + 5*(day - 1),                // the pickpocket (he always leaves you $1)
  bossWin: n => 120 + 20*n, bossLose: n => 80 + 20*n,   // n = bosses met so far (boss fights are not built yet)
  bossFirst: 2,                                 // Nov 23: the first boss chase is always level 3 (n = 2)
  bossGap: [2, 4],                              // then a boss every 2 to 4 levels (was 3 to 5, first one random too)
  streak: 10, streakMax: 30,                    // each success in a row adds $10, up to $30
  tip: 10, tipPace: 160,                        // quick delivery: reach the buyer faster than this many px per second
  hitFocus: 10,                                 // focus lost per hit (shoe damage: HIT_COND per hit, FALL.cond per fall)
  killFocus: 3, startFocus: 40,                 // more enemies (Nov 17): each kill gives a little less, each hit costs a little less
  respawn: 1.2, respawnQuick: 0.7, firstSpawn: 2.6,   // seconds before the next enemy (was 1.6 / 0.8 / 2.5)
  treatGap: day => { const a = Math.min(2500, 1500 + 125*(day - 1)); return a + Math.random()*1000; },   // treats come by distance walked, a bit rarer each day
  brushes: day => day <= 2 ? 2 : 1,             // baking sodas per level
};
const GAME = {on: false, n: 0, day: 1, round: 0, money: ECO.start, money0: ECO.start, streak: 0, best: ECO.start, tod: null, nextBoss: 0, bosses: 0};
/* ===== ESCALATION CLAUSE (Nov 23, an experiment) =====
   After level 3, difficulty and variety climb 3x faster: level 4 plays like the old level 7, level 5 like the old level 10, and so on.
   It only changes how hard a level plays (enemy pace, crater difficulty, level length, which enemies have shown up, treats, baking sodas),
   not the day count, the money rules or the boss schedule. To TAKE IT OUT: set ESCALATION_CLAUSE = false (everything goes back to one notch per level). */
const ESCALATION_CLAUSE = true;
function escN(n){ return ESCALATION_CLAUSE && n > 2 ? 3*n - 3 : n; }   /* level index (0 = level 1) -> the level index it plays like: level 4 -> 7, 5 -> 10, 6 -> 13... */
function runSync(){ GAME.day = Math.floor(GAME.n/3) + 1; GAME.round = GAME.n % 3; const dn = Math.max(0, GAME.n - (GAME.hold || 0) - (window.__NEW ? 1 : 0));   /* Dec 1 (editor version): the climb starts one level later: levels 1 and 2 both play at the opening pace, level 5 plays like the old level 4 */ window.RUN_LEVEL = escN(dn)*0.4; GAME.dday = Math.floor(escN(dn)/3) + 1;   /* dday: the 'day' used for difficulty only */   /* Nov 23: a straight climb: every level a bit harder than the one before (the old morning dip made level 4 easier than level 3) */   /* Nov 23: difficulty steps come from levels actually finished: a level lost to destroyed shoes doesn't count, so the next world plays at the same difficulty (time of day still moves on) */ }   /* staircase: each morning is easier than last night, harder than last morning */
function startRun(n0 = 0){ Object.assign(GAME, {on: true, hold: 0, sold: 0, tries: 0, bestStreak: 0, bossWins: 0, kills: 0, picked: 0, hist: [ECO.start], fcarry: 0, nextPick: null, seenThief: false, seenSteal: false, todWant: null, n: n0, n0, steps: 0, bossAt: -1, hold: 0, money: ECO.start, money0: ECO.start, streak: 0, best: ECO.start, tod: null, bosses: 0});
  GAME.nextBoss = window.__NEW ? Math.max(5, n0 + ECO.bossFirst) : n0 + ECO.bossFirst;   /* Dec 1 (editor version): the first Scammer chase comes at the end of level 6 */ runSync(); }
function runPick(){ if (GAME.nextPick) { const p = GAME.nextPick; GAME.nextPick = null; return p; } return runPickFor(GAME.round, GAME.on && GAME.n === GAME.nextBoss); }
function runPickFor(round, boss = false){   /* the next level of the run: the right time of day for the round, in a world that has that time, never the same world twice in a row */
  const c = round === 0 ? (Math.random() < 0.5 ? 'M' : 'A') : round === 1 ? 'S' : 'N';
  let ok = LEVELS.map((l, i) => i).filter(i => { const l = LEVELS[i], th = l.theme || 'day', set = TOD_SETS[th]; return !l.tutorial && !l.boss && i !== LV && (set ? set.times.includes(c) : th === 'thrift' || c === 'S'); });
  if (!ok.length) ok = LEVELS.map((l, i) => i).filter(i => !LEVELS[i].tutorial && !LEVELS[i].boss && TOD_SETS[LEVELS[i].theme || 'day']);
  if (boss) { const ok2 = ok.filter(i => (LEVELS[i].theme || 'day') !== 'thrift' && !['Arnold', 'Justin'].includes(LEVELS[i].buyer)); if (ok2.length) ok = ok2; }   /* Nov 23: a boss level is never one the Scammer can't appear in, so he shows up exactly on schedule */
  return {lv: ok[Math.floor(Math.random()*ok.length)], c}; }
const HISCORE = { get(){ try { return JSON.parse(localStorage.getItem('fgj_best') || 'null') || {day: 0, cash: 0}; } catch (_) { return {day: 0, cash: 0}; } },
  put(day, cash){ const b = HISCORE.get(), n = {day: Math.max(b.day, day), cash: Math.max(b.cash, cash)}; try { localStorage.setItem('fgj_best', JSON.stringify(n)); } catch (_) {} return n; } };
// price: full value at 76% condition, more above, less below, no sale under 25%
function salePrice(c){   /* under 25% nobody buys; 25-75% is a 'meh' $10-$45; 76%+ is a success $50-$75 */
  if (c < 25) return 0; const r5 = v => Math.round(v/5)*5, m = L && L.__prize ? 2 : 1;   /* Nov 26: the Scammer's special pair pays double */
  return m*(c >= 76 ? r5(50 + (Math.min(100, c) - 76)/24*25) : r5(10 + (c - 25)/50*35)); }
const SNEAKERS = ["sn_aj1", "sn_af1", "sn_am1", "sn_aj3", "sn_aj11", "sn_dunk", "sn_ss", "sn_chuck", "sn_vans", "sn_nb", "k", "m", "j"]; let KICK_DECK = [];
function dealKicks(){ if (!KICK_DECK.length) KICK_DECK = SNEAKERS.slice().sort(() => Math.random() - .5); return KICK_DECK.pop(); }   /* shuffled deck: no repeats until all 10 have shown */
function kicksKey(c){ return L.shoe.kicks + (c > 75 ? 1 : c > 50 ? 2 : c > 25 ? 3 : 4); }

/* buyers: dealt out like shuffled cards, so who's waiting at the end changes every playthrough */
const BUYER_KEYS = ['buyer', 'rig', 'vS', 'vDX', 'bubR', 'faces', 'faceX', 'faceS', 'faceDY', 'standing', 'standH', 'standDY', 'watchWalk', 'standDT', 'splitUp', 'splitPre', 'lines'];
const BUYERS = (() => { const take = n => { const o = {}; const lv = LEVELS.find(l => l.buyer === n); for (const k of BUYER_KEYS) if (lv[k] !== undefined) o[k] = lv[k]; return o; };
  return [take('Kevin'), take('Ian'),   /* Nov 27: Justin and Arnold are on the sidelines for now (still stored, just not dealt) */
    {buyer: 'Russ', faces: 'RU', vS: 1.085, vDX: 0.06, faceX: 0.7, faceS: 0.9, faceDY: 0.1, standing: ['ru_fullA', 'ru_fullB'], standH: 200, standDY: 5,
     lines: { hello: "Gentleman's delivery! Appreciate you, brother. Let's have a look.",
              great: p => `Now THAT'S customer service. I'm leaving you five stars.`,
              meh:   p => `They've lived a little, huh? I respect it. Barely.`,
              nope:  () => `Brother... did you walk here THROUGH the lava? I'll pass, respectfully.`,
              late:  'Russ had a dinner reservation.' }}]; })();
let BUYER_DECK = [], LAST_BUYER = null, PICK_BUYER = null, SALE_JUMP = null, SALE_BOSS = false;   // menu choices: a set customer, and/or skip straight to the sale
function dealBuyer(){
  if (!BUYER_DECK.length) { BUYER_DECK = BUYERS.slice(); for (let i = BUYER_DECK.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i + 1)); [BUYER_DECK[i], BUYER_DECK[j]] = [BUYER_DECK[j], BUYER_DECK[i]]; }
    if (BUYER_DECK[BUYER_DECK.length - 1] === LAST_BUYER) BUYER_DECK.unshift(BUYER_DECK.pop()); }   // never the same guy twice in a row
  return LAST_BUYER = BUYER_DECK.pop(); }
/* ===== Nov 23: LEVEL PLANS. Every level in a run is laid out fresh as a run of legs, each ending in a crater: ride legs (on foot,
   street rides chained together, enemies between) and skate legs (board, rails, ramp over the crater). Each level draws one of four
   mixes, never the same one twice in a row, and every level is longer than the last; craters get longer and more complex with it.
   The mixes are shares of TIME (rides / skate / craters), turned into distance by how fast each one covers ground. ===== */
const PROFILES = [{k: 'allround', t: [0.32, 0.30, 0.38], sk: 1}, {k: 'skateday', t: [0.20, 0.50, 0.30], sk: 2}, {k: 'gauntlet', t: [0.25, 0.20, 0.55], sk: 1}, {k: 'streets', t: [0.46, 0.24, 0.30], sk: 1}];
let PLAN_SK = null, PLAN_SLOT = 0, CRS = null;
/* ===== Dec 1 (editor version): BEGINNER COURSE. The first four levels are a scripted ramp: one new idea at a time, each level a short line of momentum.
     1  on foot: enemies, vaults, bouncers. No craters.                  2  on foot: enemies, craters, zip lines, poles.
     3  a few vaults, then the first board: skating to the buyer with rails, bouncers and enemies. No craters. A new board always waits just ahead.
     4  on foot and skating mixed: a zip-line crater, poles, and ramp leaps over craters.
     5+ everything mixed as before, only shorter (26,000 px on level 5, 2,500 more every level until it meets the old lengths).
   A leg marked park has no crater: its crater is parked far past the buyer (the same trick the skate practice street uses), so the street just runs on.
   The street between is scripted in beats (courseFill): V vault, Vt a second vault right behind, B bounce, BIG mattress into bubble wrap / ball,
   P pole and the bounce it lands on, F a fight (about 1,000 px of open street where the next enemy is called in at once). Each beat starts where the
   last one sets him down, so a level reads as one line: move, fight, move. ===== */
function courseN(){ return window.__NEW && GAME.on && !window.__prof && !window.__noCourse ? Math.max(0, GAME.n - (GAME.hold || 0)) : 99; }
function coursePlan(theme){ const n = courseN(); if (n > 3) return null; const r = (a, b) => Math.round(a + Math.random()*(b - a));
  if (n === 0) return {prof: 'course1', course: 1, __long: 1, legs: [{kind: 'rides', len: r(12400, 12700), park: true, beats: ['V', 'F', 'B', 'V', 'F', 'B', 'V', 'Vt', 'BIG', 'V']}], slots: [900], tail: 1900, D: 14500};   /* Dec 2: 1,700 px longer to fit the bigger fight arenas */
  if (n === 1) return {prof: 'course2', course: 2, __long: 1, legs: [{kind: 'rides', len: r(6600, 6800), cr: {rooms: ['hop', 'up']}, beats: ['F', 'P']}, {kind: 'rides', len: r(5200, 5400), cr: {rooms: ['hop', 'cable'], zip: true}, beats: ['P']}], slots: [1250, 2500], tail: 2000, D: 17900};
  if (n === 2) { const a = r(1650, 1800), l1 = r(2300, 2500), o = r(2500, 2700), l2 = r(2800, 3000);
    return {prof: 'course3', course: 3, __long: 1, legs: [{kind: 'rides', len: r(3950, 4100), park: true, beats: ['V', 'V', 'Vt']}, {kind: 'skate', len: a + l1 + o + l2 + 2300, park: true, rails: [[a, a + l1], [a + l1 + o, a + l1 + o + l2]]}], slots: [900, 900], tail: 1900, D: 18500}; }
  return {prof: 'course4', course: 4, __long: 1, legs: [{kind: 'rides', len: r(2900, 3100), cr: {rooms: ['hop', 'cable'], zip: true}, beats: ['F']}, {kind: 'skate', len: r(4500, 4800), cr: {rooms: ['hop']}}, {kind: 'rides', len: r(6200, 6400), park: true, beats: ['F', 'P']}, {kind: 'skate', len: r(3900, 4200), cr: {rooms: ['hop', 'up']}}], slots: [2500, 1500, 900, 1700], tail: 1800, D: 25300}; }
function courseBuild(PL){ let cur = START_X; const parked = [];
  for (let k = 0; k < PL.legs.length; k++) { const leg = PL.legs[k]; leg.x0 = cur;
    if (leg.park) { cur += leg.len; leg.x1 = cur; parked.push(leg); continue; }
    nextGapX = cur + leg.len; PLAN_SK = leg.kind === 'skate' ? Math.max(1400, leg.len - 320) : 0; PLAN_SLOT = PL.slots[k]; GAP_LIMIT = nextGapX + PL.slots[k] + 1200; CRS = leg.cr || {}; genGap();
    const g = gaps[gaps.length - 1]; leg.g = g; leg.x1 = g.x0; cur = g.x1; }
  END_X = cur + PL.tail; L.dist = END_X - START_X; window.BU_END = END_X; if (CUST) CUST.x = END_X + 88;
  const real = gaps.length; let px = END_X + 60000;
  for (const leg of parked) { const sk = leg.kind === 'skate'; nextGapX = px; PLAN_SK = sk ? px - leg.x0 : 0; PLAN_SLOT = 900; GAP_LIMIT = px + 1500; CRS = {}; genGap();
    const g = gaps[gaps.length - 1]; g.park = true; leg.g = g;
    if (sk && g.skate) { const q = g.skate; q.board = leg.x0; q.every = true; q.rails = leg.rails.map(([a, b]) => [leg.x0 + a, leg.x0 + b]); q.r0 = q.rails[0][0]; q.r1 = q.rails[0][1]; }
    px = g.x1 + 20000; }
  PLAN_SK = null; PLAN_SLOT = 0; CRS = null;
  let m = -1; for (let k = 0; k < real; k++) if (m < 0 || Math.abs(gaps[k].x0 - START_X - L.dist/2) < Math.abs(gaps[m].x0 - START_X - L.dist/2)) m = k;
  { const B2 = []; for (let k = 0; k < real; k++) if (!gaps[k].skate) B2.push(gaps[k].x0 - START_X - 900 - Math.random()*500); if (!real) B2.push(L.dist*0.5); B2.push(L.dist - 1800); L.brushes = B2; }
  return m; }
function courseFill(H){ const PL = L.__plan, {ride, vput, free, R, M, own, entries, treat, RUNV, lampOK} = H, rnd = (a, b) => a + Math.random()*(b - a);
  const fights = PL.fights = []; PL.fi = 0; let noV = -1e9;
  const side = ['mat', ...own.filter(q => q === 'can' || q === 'truck')], pick = () => side[(Math.random()*side.length) | 0];
  const T = {   /* every beat takes the spot where he is down and running, and returns where it sets him down again (null: it did not fit, the line moves on) */
    r: c => c + rnd(320, 420),
    F: (c, to) => { if (c + 900 > to) return null; fights.push(c + 120); noV = c + 3300; return c + rnd(1450, 1600); },   /* Dec 2: a real arena: no vault for 3,300 px, so the fight is over before the next vault (bounces may follow) */
    V: (c, to) => c < noV ? null : vput(c + rnd(260, 380), to, false, false),
    Vt: (c, to) => c < noV ? null : vput(c, to, false, true),
    B: (c, to, kind) => { for (let tr = 0; tr < 4; tr++) { const k = kind || pick(), xt = c + R[k].pre + rnd(0, 40); if (xt + R[k].arc(0).dx > to) continue; const l = ride(k, xt, 0, {treat: 0.8}); if (l != null) return l; } return null; },
    BIG: (c, to) => { const pk = Math.random() < 0.6 ? 'bw' : 'ball', C = BN[pk], xt = c + R.mat.pre, a = flowArc(M.v, 0, RUNV, -C.top), x2 = xt + a.dx, mx = xt + M.hw + 12;
      if (!(x2 + 900 < to + 500 && free(mx) && free(x2, 200))) return T.B(c, to);
      const v2 = Math.min(2000, Math.max(C.v, a.vy*C.gain + C.add)), b = flowArc(v2, C.top, RUNV, 0);
      BNC.push({k: 'mat', x: mx, sq: 0, rail: true}); BNC.push({k: pk, x: x2, sq: 0}); trailAdd(xt, flowPath(M.v, 0, RUNV, -C.top).slice(1, -1)); trailAdd(x2, flowPath(v2, C.top, RUNV, 0).slice(1, -1)); treat(x2 + b.xa, b.apex - 100); return x2 + b.dx; },
    P: (c, to) => { if (!lampOK) { const l = T.B(c, to); return l == null ? null : (T.B(l, to) ?? l); }   /* worlds without lamp posts: two bounces stand in for the pole */
      const xt = c + R.lamp.pre, land = R.lamp.from(xt) + R.lamp.arc(0).dx;
      if (land + 1650 <= to) { if (ride('lamp', xt, 0, {noTreat: true}) == null) return null; return land + 1650; }   /* Dec 1 (11:34): no mattress at the landing any more: clear street for his landing rolls (~1,400 px) */
      for (let tr = 0; tr < 4; tr++) { const k2 = pick(), r2 = R[k2]; if (land + r2.arc(0).dx > to) continue; const nT = TRAILS.length, nI = items.length, nL = LAMPS.length;
        if (ride('lamp', xt, 0, {noTreat: true}) == null) return null;
        const l3 = ride(k2, land - (k2 === 'mat' ? M.hw*0.4 : r2.hw) - 12, 0, {treat: 0.8}); if (l3 != null) return l3; LAMPS.length = nL; TRAILS.length = nT; items.length = nI; }
      return null; } };
  const run = (beats, from, to) => { let c = from; for (const b of beats) { const nx = T[b](c, to); if (nx != null) c = nx; } return c; };
  for (const leg of PL.legs) { if (!leg.beats) continue;
    const nextSk = PL.legs[PL.legs.indexOf(leg) + 1], g = leg.park ? null : leg.g;
    let to = g ? (entries.find(x => x < g.x0 && x > g.x0 - 1300) ?? g.x0 - 600) : nextSk && nextSk.kind === 'skate' ? leg.x1 - 300 : leg.x1;
    to = Math.min(to, END_X - 1900); leg.endAt = run(leg.beats, leg.x0 + (leg.x0 === START_X ? 700 : 250), to); leg.to = to; }
  /* level 3's skate street: a mattress throws him onto each rail, another waits where each rail ends, enemies are called in on the open street and on the rails */
  for (const leg of PL.legs) { const q = leg.park && leg.kind === 'skate' && leg.g && leg.g.skate; if (!q) continue; const ra = q.rails, lim = END_X - 1900;
    const mat = (x, th) => { if (x > lim || x < q.board + 500 || BNC.some(b => Math.abs(b.x - x) < 300)) return; BNC.push({k: 'mat', x, sq: 0, rail: true}); if (th) treat(x + 420, th); };
    fights.push(q.board + 620);
    for (let i = 0; i < ra.length; i++) { const [a, b] = ra[i], nx = ra[i + 1] ? ra[i + 1][0] : lim;
      mat(a - 760, -430); fights.push(a + 0.3*(b - a)); mat(b + 96, -500); if (nx - b > 1900) fights.push(b + 760); if (!ra[i + 1] && nx - b > 1500) mat(b + 1250, -520); }
    fights.sort((x, y) => x - y); }
  for (const leg of PL.legs) { const q = !leg.park && leg.kind === 'skate' && leg.g && leg.g.skate; if (!q) continue; const ra = q.rails && q.rails[0]; fights.push(q.board + 600); if (ra) fights.push(ra[0] + 0.45*(ra[1] - ra[0])); }   /* level 4's skate legs: one enemy on the open street, one flyer on the rail */
  { const real = gaps.filter(g => !g.park), last = real[real.length - 1]; if (last && END_X - last.x1 > 1700) fights.push(last.x1 + 320); }   /* the home stretch is never empty */
  fights.sort((x, y) => x - y); }
function courseTick(dt){ const PL = L && L.__plan; if (!window.__NEW || !PL || !PL.course || !S.started || S.over || S.end || CHS.on) return;
  const F = PL.fights || []; while ((PL.fi || 0) < F.length && S.x > F[PL.fi || 0]) { PL.fi = (PL.fi || 0) + 1; if (!S.walkIn && S.x < END_X - 1200) spawnT = Math.min(spawnT, 0.12); }   /* a fight beat: the next enemy is called in now */
  for (const g of gaps) { const q = g.skate; if (!q || !q.every || !q.got || S.skate || S.hs || S.lamp || S.zip) continue;   /* level 3: knocked off the board? Another one is already waiting a few strides ahead */
    if (S.x < q.board + 100 || S.x + 560 > END_X - 2300) continue; q.board = S.x + 560; q.got = false; fx.push({k: 'txt', x: q.board, y: GROUND_Y - 240, t: 0, s: 'NEW BOARD', c: '#19C3E3'}); } }
function courseTrim(pl){ const n = courseN(); if (n > 90 || pl.course) return; const T = 26000 + 2500*(n - 4), tot = () => pl.legs.reduce((a, l) => a + l.len, 0) + pl.slots.reduce((a, b) => a + b, 0) + pl.tail;
  for (let q = 0; q < 8 && tot() > T && pl.legs.length > 3; q++) { const sk = pl.legs.filter(l => l.kind === 'skate').length, rd = pl.legs.length - sk, c = [];   /* fewer legs rather than squeezed ones: every leg keeps the room its rides need */
    for (let k = 1; k < pl.legs.length - 1; k++) if (pl.legs[k].kind === 'skate' ? sk > 1 : rd > 2) c.push(k); if (!c.length) break;
    const k = c[(Math.random()*c.length) | 0]; pl.legs.splice(k, 1); pl.slots.splice(k, 1); }
  const t2 = tot(); if (t2 > T*1.1) { const f = Math.max(0.62, T/t2); for (const l of pl.legs) l.len = Math.round(Math.max(l.kind === 'skate' ? 3600 : 2300 + POLE_XTRA, l.len*f)); }   /* a three-leg level that is still long: its legs come in a little */
  pl.D = tot(); }

const POLE_XTRA = window.__PX ?? 1300;   /* Dec 1: was 2400, then 700 when the slingshot was halved; 1300 since the burst throw (~2,400 px now, ~1,000 before Nov 30) */
function planLevel(theme){ try { const cp = window.__NEW ? coursePlan(theme) : null; if (cp) { GAME.prof = cp.prof; return cp; } } catch (err) { console.warn('course plan', err); }   /* Dec 1 (editor version): levels 1 to 4 are the beginner course */
  try { const ap = window.__CF && window.__CF.plan ? window.__CF.plan(theme) : null; if (ap) { GAME.prof = ap.prof; return ap; } } catch (_) {}   /* Nov 28: test version, Auto: its own level plan */
  const lv = window.RUN_LEVEL || 0, rnd = (a, b) => a + Math.random()*(b - a);
  const pool = PROFILES.filter(p => p.k !== GAME.prof), P = window.__prof ? PROFILES.find(p => p.k === window.__prof) : pool[(Math.random()*pool.length) | 0]; GAME.prof = P.k;
  const D = Math.min(theme === 'stadium' ? 38000 : 60000, 30000 + 2600*lv);   /* every level longer than the last */
  const V = [540, 700, 270], w = P.t.map((t, i) => t*V[i]), W = w[0] + w[1] + w[2]; let Lr = D*w[0]/W, Ls = D*w[1]/W, Lc = D*w[2]/W;
  const avg = Math.min(5000, 1400 + 300*lv), nS = Math.max(1, Math.min(4, Math.max(P.sk, Math.round(Ls/7500))));   /* skate legs of about 5,000 to 8,000 px each */
  const nC = Math.max(nS + 2, Math.min(8, Math.round(Lc/avg)));   /* always at least two craters to cross on foot */
  const slots = []; { let sum = 0; for (let k = 0; k < nC; k++) { const v = (0.75 + 0.5*k/Math.max(1, nC - 1))*rnd(0.9, 1.1); slots.push(v); sum += v; } for (let k = 0; k < nC; k++) slots[k] = Math.max(900, Math.min(5600, avg*slots[k])); }   /* crater length comes straight from the difficulty: every level's craters are longer than the last level's */   /* later craters in a level run longer */
  const kinds = Array(nC).fill('rides'); { const idx = []; for (let k = 1; k < nC; k++) idx.push(k); for (let q = 0; q < nS && idx.length; q++) { const j = (Math.random()*idx.length) | 0, k = idx[j]; kinds[k] = 'skate'; idx.splice(j, 1); const a = idx.indexOf(k - 1), b = idx.indexOf(k + 1); if (idx.length > nS - q && a >= 0) idx.splice(a, 1); if (idx.length > nS - q && b >= 0) idx.splice(idx.indexOf(k + 1), 1); } }   /* skate legs spread out, never the opening leg */
  const nR = kinds.filter(k => k === 'rides').length, per = Math.max(2300, (Lr - 2600)/(nR + 0.6)), tail = Math.round(1700 + per*0.3),   /* Nov 26: a shorter walk from the last crater to the buyer (was 2600 + 0.6 of a leg, about 4,000 to 5,500 px) */ perS = Math.max(3500, Ls/Math.max(1, nS));
  const legs = kinds.map((k, i) => ({kind: k, len: Math.round(k === 'skate' ? perS*rnd(0.88, 1.12) : i === 0 ? Math.max(2500, per*rnd(0.7, 0.95)) : per*rnd(0.85, 1.2))}));
  return {prof: P.k, legs, slots, tail, D}; }
window.__plan = () => L.__plan && {prof: L.__plan.prof, D: L.__plan.D, legs: L.__plan.legs.map(l => l.kind[0] + l.len), slots: L.__plan.slots.map(Math.round), real: Math.round(END_X - START_X), craters: gaps.map(g => Math.round(g.x1 - g.x0) + (g.skate ? 's' : '') + ':' + g.rooms.length)};
function setupLevel(i){ cjStop(); if (!LEVELS[i].tutorial && window.__skfx) window.__skfx.loopOff('tutmus', 0.4);   /* Nov 26: leaving the tutorial for any other level stops its music */
  const keepB = i === LV && L && L.__b ? L.__b : null;   // retrying the same level keeps the same buyer
  if (!LEVELS[i].tutorial && !GAME.on) startRun(window.DEV_N || 0);   /* a fresh run: $100, day 1 (the edit menu can start it later in the run) */
  const keepK = i === LV && L && L.__k ? L.__k : null;   // a retry keeps the same pair
  LV = i; L = LEVELS[i];
  if (!L.tutorial && L.buyer) { const pb = PICK_BUYER && BUYERS.find(x => x.buyer === PICK_BUYER); PICK_BUYER = null; const b = pb || keepB || dealBuyer(), o = Object.assign({}, L); for (const k of BUYER_KEYS) delete o[k]; L = Object.assign(o, b, {__b: b}); }
  if (!L.tutorial && !L.boss && !SKATE_GO) { const pl = planLevel(L.theme || 'day');
    if (window.__NEW && !pl.__long) { pl.__long = 1; for (const l of pl.legs) if (l.kind !== 'skate') l.len += POLE_XTRA; }   /* Nov 30 test version: the pole slingshot flies ~2,400 px further than before, so every on-foot stretch gets that much more street (longer levels, same number of poles) */
    if (window.__NEW && !pl.__trim) { pl.__trim = 1; try { courseTrim(pl); } catch (err) { console.warn('course trim', err); } }   /* Dec 1 (editor version): level 5 on: shorter levels (fewer legs), growing a little every level */
    const tot = pl.legs.reduce((a, l) => a + l.len, 0) + pl.slots.reduce((a, b) => a + b, 0) + pl.tail;
    L = Object.assign({}, L, {__plan: pl, __skx: 1, dist: Math.round(tot), time: Math.round(tot/125), craters: pl.legs.map((l, k) => 2500 + k*3000), brushes: []}); }
  else { const k = L.tutorial ? 1 : Math.min(2.2, 1 + 0.15*(window.RUN_LEVEL || 0));   /* harder rounds are longer, so the bigger craters have room */
    if (k > 1) L = Object.assign({}, L, {dist: Math.round(L.dist*k), time: Math.round(L.time*k), craters: L.craters.map(c => Math.round(c*k)), brushes: L.brushes.map(c => Math.round(c*k))}); }
  { const pz = !keepK && GAME.on && GAME.prizeNext && !L.tutorial && !L.boss && !SKATE_GO; if (pz) GAME.prizeNext = false;   /* Nov 26: the special pair won from the Scammer is the pair he carries into the next level (no shoe bubble to grab), and it sells for double */
    const kk = keepK || (pz ? PRIZE.kicks : dealKicks()), isP = kk === PRIZE.kicks; L = Object.assign({}, L, {__k: kk, __prize: isP, shoe: Object.assign({}, L.shoe, {kicks: kk}, isP ? {name: PRIZE.name} : {})}); }   /* every level hands Naje a pair from the sneaker deck */
  if (SKATE_GO) L = Object.assign({}, L, CHASE_GO ? {__skx: 1, craters: [600000], dist: 620000} : {__skx: 1, __skNoCr: 1, craters: window.__NEW && !GOLEM_TEST ? Array.from({length: 40}, (_, i) => 9000 + i*9500).concat([600000]) : [600000], dist: 620000});   /* Dec 2 (test version): skate practice gets crater leaps: a crater with its ramp about every 9,500 px */   /* boss chase: no craters at all (the one far past the end only exists so there is a board to ride) */   /* skate practice: a long open run before every crater */
  { const SKX = L.craters && L.craters.length >= 2 ? Math.max(4200, 9000 - (L.craters[1] - L.craters[0])) : 0;   /* much longer skate stretch: in St Pete and Chapel, open up extra road before the second crater (where the board waits) */
    if (!L.tutorial && !L.__skx && SK_THEMES.includes(L.theme || 'day') && L.craters && L.craters.length >= 2) L = Object.assign({}, L, {__skx: 1, dist: L.dist + SKX, craters: L.craters.map((c, k) => k >= 1 ? c + SKX : c)}); }
  END_X = START_X + L.dist; window.BU_END = END_X;   /* Busch: where the plaza meetup sits, kept even when a boss chase pushes the end away */
  if (!THEMES.day.layers) THEMES.day.layers = layers;
  if (!THEMES.office.own) { THEMES.office.own = true; THEMES.office.layers = null; }   /* it was copied from Chapel: give the office its own layers */
  if (!THEMES.office.layers) THEMES.office.layers = [{topFill: '#2b2d32', y: -411}, {k: 'o_hall', speed: 0.12, y: -413}, {fx: 'haze1'}, {fx: 'haze2'}, {k: 'o_floor', speed: 1.0, y: 244}];
  THEME = todTheme(L.theme || 'day'); layers = THEME.layers; Object.assign(EDGE, THEME.edge); themeCables(); stormReset(); if (ST_WORLDS.includes(L.theme || 'day')) stScmPrep();
  document.querySelectorAll('#intro .lvpick span').forEach((b, k) => b.classList.toggle('on', (b.dataset.lv ? +b.dataset.lv : k) === i));
  gaps = []; hoops = []; bolts = []; EC_BALLS = []; CARTS = []; SLICKS = []; FOODL = []; cartT = 6; CP = null; items = []; demons = []; fx = []; CUST = null; CLOSE_BG = null; if (L.standing) CUST = {x: END_X + 88, ph: 0, walking: false, static: true};   // he waits at the end of the street   // clear the last level's customer so he can't show up early
  { const C = L.craters.slice(); let m = -1;
    if (C.length) { m = 0; C.forEach((c, k) => { if (Math.abs(c - L.dist/2) < Math.abs(C[m] - L.dist/2)) m = k; });
      const want = L.dist/2 + 560, lo = m > 0 ? C[m - 1] + 2400 : 1500, hi = m + 1 < C.length ? C[m + 1] - 2400 : L.dist - 3200; C[m] = Math.max(lo, Math.min(hi, want)); }   /* slide that crater so the hoop in front of it sits at the halfway mark */
    const PL = L.__plan;
    if (PL && PL.course) m = courseBuild(PL);   /* Dec 1 (editor version): a beginner course level */
    else if (PL) {   /* a planned level: each leg is measured from where the last crater really ended */
      for (let k = 0; k < PL.legs.length; k++) { const leg = PL.legs[k]; nextGapX = (k ? gaps[k - 1].x1 : START_X) + leg.len; PLAN_SK = leg.kind === 'skate' ? Math.max(1400, leg.len - 320) : 0; PLAN_SLOT = PL.slots[k]; GAP_LIMIT = nextGapX + PL.slots[k] + 300; genGap(); }
      PLAN_SK = null; PLAN_SLOT = 0; END_X = gaps[gaps.length - 1].x1 + PL.tail; L.dist = END_X - START_X; window.BU_END = END_X; if (CUST) CUST.x = END_X + 88;
      m = 0; gaps.forEach((g, k) => { if (Math.abs(g.x0 - START_X - L.dist/2) < Math.abs(gaps[m].x0 - START_X - L.dist/2)) m = k; });
      { const B2 = []; for (let k = 0; k < gaps.length; k++) if (!gaps[k].skate && k > 0) B2.push(gaps[k].x0 - START_X - 900 - Math.random()*500); B2.push(L.dist - 1800); L.brushes = B2; } }   /* baking soda waits on the on-foot legs */
    else for (let k = 0; k < C.length; k++) { nextGapX = START_X + C[k]; GAP_LIMIT = k + 1 < C.length ? START_X + C[k + 1] - 700 : END_X - 1200;
      if (SKATE_GO) { if (gaps.length) nextGapX = Math.max(nextGapX, gaps[gaps.length - 1].x1 + 9000); GAP_LIMIT = nextGapX + 1900; }
      genGap(); }
    hoops = m >= 0 ? [hoops[m]] : []; }
  GAP_LIMIT = 1e12;
  nextGapX = 1e12;                                  // no extra craters beyond the level's own
  makeBouncers(); for (const b of BNC) if (b.k === 'mat' && !b.rail && Math.random() < 0.4) b.k = 'yoga';   /* Nov 23: some mattresses become yoga balls, for variety */
  flowReset();
  brushQ = L.brushes.map(d => START_X + d); { const keep = L.tutorial ? 9 : ECO.brushes(GAME.dday || GAME.day); while (brushQ.length > keep) brushQ.splice(Math.floor(Math.random()*brushQ.length), 1); }   /* fewer baking sodas on later days */
  GAME.money0 = GAME.money;
  FURN = [];   // no loose office furniture in the tutorial
  BOSS.on = false; document.body.classList.remove('boss');
  document.getElementById('retry').textContent = 'Try again'; document.getElementById('over').classList.remove('win');
  Object.assign(S, {x: START_X, y: 0, vx: 0, vy: 0, gnd: true, fy: 0, plat: null, maxX: START_X, camMin: 0, camHold: 0, camX: 0, gzv: 1,
    camHold: -1e9, camX: undefined, signA: null, signT0: null, pano: null, lastF: null, focus: ECO.startFocus,   /* Nov 21: focus no longer carries between levels */ funds: L.tutorial || !GAME.on ? ECO.start : GAME.money, kills: 0, cond: 100, lvT: 0, treatX: START_X + 900, boost: 0, bubble: null, end: null, over: false, hurt: 0, inv: 0, atk: 0, combo: null, broke: 0, panic: 0,
    timeLeft: 999, kang: 0, kvel: 0, started: false, walkIn: true, skate: null, pitFall: null}); RAILS = [];
  S.x = START_X - 330; S.maxX = S.x;
  S.bubble = L.__prize ? null : {x: START_X + 120, y: GROUND_Y - 140, hx: START_X + 120, hy: GROUND_Y - 140, vx: 0, vy: 0, t: 0, intro: true};   /* (the prize pair is already in his hands) */
  spawnT = ECO.firstSpawn; itemT = 5;
  document.getElementById('over').style.display = 'none';
  document.getElementById('result').style.display = 'none';
  INFO = null; document.getElementById('tut').classList.remove('on'); document.getElementById('tutTap').classList.remove('on'); document.getElementById('hud').classList.remove('hlS', 'hlE'); if (!L.tutorial) document.body.classList.remove('tutorial');
  showIntro();
}
let brushQ = [];
function showIntro(){
  const el = document.getElementById('intro');
  el.querySelector('.lv').textContent = L.name;
  el.querySelector('.shoe').textContent = ''; el.querySelector('.shoe').style.display = 'none';   /* Nov 25: no shoe names */
  el.querySelector('.paid').textContent = `$${L.shoe.paid}`;
  el.querySelector('.buyer').textContent = L.buyer;
  el.querySelector('.time').textContent = fmtTime(L.time);
  const pic = el.querySelector('img'), k = img[L.shoe.kicks + '1']; if (k) pic.src = k.src;
  if (window.__NEW) {   /* Dec 2 (editor version): the old "Level 1 / Naje paid / Deliver to" card is retired: it never shows. If a reset ever leaves nothing on screen (no Home, no title, no level running), go back to the Home Screen instead of a dead card */
    el.style.display = 'none'; S.started = false; clearTimeout(window.__ivT);
    window.__ivT = setTimeout(() => { try {
      const h = document.getElementById('home'), sh = id => { const e = document.getElementById(id); return e && getComputedStyle(e).display !== 'none'; };
      if (S.started || (window.__NEW && L.tutorial) || document.getElementById('title') || (h && h.style.display === 'block') || sh('result') || sh('over') || window.__seqBusy || window.__seqKeep) return;
      window.__introStuck = new Error('level reset with nothing on screen').stack; console.warn('[intro] stuck after a level reset: back to Home');
      window.showHome && showHome(); } catch (e) {} }, 600);
    return; }
  el.style.display = 'flex'; S.started = false;
}
function fmtTime(t){ t = Math.max(0, Math.ceil(t)); return `${Math.floor(t/60)}:${String(t%60).padStart(2, '0')}`; }

// ---- per-frame level logic ----
function updateLevel(dt, rdt){
  if (S.end) updateEnding(rdt);
  if (!S.started || S.over || S.end) return;
  // clock
  if (!S.end && !S.drop) S.lvT += dt;   /* no countdown any more: this only decides the quick-delivery tip */
  if (!L.tutorial && !S.end && S.cond <= 0) { shoesDestroyed(); return; }
  // focus boost: reach 80 and you're locked in
  if (!S.boost && !S.bubble && !CHS.on && !(L.tutorial && TUT.feed) && S.lastF != null && S.focus > S.lastF && S.focus - S.lastF < 30) S.focus = S.lastF + (S.focus - S.lastF)*(window.__NEW ? 0.7 : FOCUS_GAIN);   /* Dec 1 (editor version): gains count 70% (was 45%) */   /* Nov 23 (v2): every focus gain counts for less than half */
  if (!S.boost && !S.bubble && !CHS.on && !(L.tutorial && TUT.feed) && FLOW.n < 3 && S.focus > 50)   /* Nov 23: not in the tutorial's lock-in lesson (it has no chains to build, so the eye could never open) */ S.focus = Math.max(50, S.focus - (window.__NEW ? 0.5 : 1.2)*dt);   /* Dec 1 (editor version): cools down slower (0.5/s, was 1.2/s) */   /* Nov 23 (v2): without a chain of ×3 or more, focus above 50 cools down fast: Locked In takes a real streak */
  S.lastF = S.focus;
  if (!S.boost && !S.bubble && !S.end && !CHS.on && S.focus >= BOOST_FOCUS) {   /* never Locked In during a boss chase */
    S.focus = 100; S.boost = BOOST_T;
    { const li = document.getElementById('lockedIn'); if (li && !CHS.on) {   /* not during a boss chase, for now */ LIA.word(); if (window.__skfx) window.__skfx.play('lockon'); } }   /* the LOCKED IN! badge slams in at the top of the screen */
  }
  if (S.boost > 0) { const n = Math.ceil(S.boost - 1e-6);   /* last three seconds: a big 3, 2, 1 so you know the bridges are about to drop */
    if (n <= 3 && n !== S.liN && !CHS.on) { S.liN = n; LIA.num(n); } }
  else S.liN = 0;
  const LI_AUTO = () => !!window.__NEW && (SET.ctl === 'auto' || SET.ctl === 'bot');
  if (S.boost > 0) { const crHold = window.__NEW && ((S.skate && S.skate.fly) || gaps.some(g => g.skate && S.x > g.skate.ramp - 60 && S.x < g.x1 + 40) || (LI_AUTO() && gaps.some(g => g.bridge && S.x > g.x0 - 700 && S.x < g.x1 + 40)));   /* Dec 2 (editor version, Auto): once a bridge is showing, Locked In can't run out until he's fully across it */   /* Dec 2 (test version): Locked In is paused from a crater's ramp to its far side, so a crater leap (or a missed one) doesn't use up its time */
    S.boost = Math.max(0, S.boost - (crHold ? 0 : dt)); if (S.boost === 0) { if (window.__skfx) window.__skfx.play('lockoff'); if (!CHS.on) LIA.end(); S.focus = 35; fx.push({k:'txt', x: S.x, y: GROUND_Y - 250, t: 0, s: 'focus fading…', c: '#9fc4ff'}); } }
  // force-field bridges: switch on ahead of him while boosted; never vanish while he's on one
  for (const g of gaps) {
    const on = S.x > g.x0 - 30 && S.x < g.x1 + 30;
    if (S.boost > 0 && S.x > g.x0 - 700 && S.x < g.x1 && !(S.skate && g.skate) && (g.bridge || !LI_AUTO() || S.boost > 0.6)) g.bridge = true;   /* (Dec 2, editor Auto: a new bridge only comes up with some Locked In left, so the hold can't chain on forever) */
    if (g.bridge && S.skate && g.skate) g.bridge = false;   /* Nov 20: on a board, a skate crater never gets the Locked In bridge. He always rides the ramps (the bridge used to carry the board straight past the second ramp) */
    if (g.bridge && S.y > 30 && S.x > g.x0 - 30 && S.x < g.x1 + 30 && !S.zip && !S.over && S.vy > -900) {   /* Locked In while he's down in the crater: the force field throws him back up onto the bridge */
      S.vy = -1300; S.gnd = false; S.plat = null; S.combo = null; S.knockT = 0;
      if (!S.saved || S.t - S.saved > 1) { S.saved = S.t; fx.push({k: 'txt', x: S.x, y: GROUND_Y - 200, t: 0, s: 'saved!', c: '#7cc4ff'}); for (let i = 0; i < 10; i++) fx.push({k: 'spark', x: S.x, y: GROUND_Y + S.y - 60, vx: (Math.random() - .5)*260, vy: -80 - Math.random()*220, t: 0, r: 3 + Math.random()*3}); } }
    if (g.bridge && S.boost <= 0) { g.bridge = false; if (on && S.gnd && !S.plat) { S.gnd = false; S.vy = Math.max(S.vy, 0); } }   /* the countdown warned you: when Locked In ends, the bridge goes, even right under your feet */
    g.bt = Math.max(0, Math.min(1, (g.bt || 0) + (g.bridge ? 1 : -1)*dt*(g.bridge ? 2.6 : 4)));
    g.rip = (g.rip || []).filter(r => (r.t += dt) < 0.6);
    if (g.bridge && on && S.gnd && !S.plat && Math.abs(S.vx) > 30) { g.ripT = (g.ripT || 0) - dt; if (g.ripT <= 0) { g.rip.push({x: S.x, t: 0}); g.ripT = 0.22; } }
  }
  if (BOSS.on) { bossUpdate(dt); return; }
  // toothbrush + baking soda combos at fixed spots
  while (brushQ.length && brushQ[0] < (S.camMin || 0) + viewWNow + 80) { let bx = brushQ.shift(); for (let k = 0; k < 6 && demons.some(d => d.state !== 'dead' && Math.abs(enSpanX(d, bx)) < 170); k++) bx += 170; items.push({type: 'brush', x: bx, h: -110, bob: Math.random()*6}); }   /* (nudged clear of any enemy standing there) */
  // bubble chase
  if (S.bubble) updateBubble(dt);
  // the finish: customer walks up
  if (L.tutorial) { tutUpdate(dt); return; }
  if (!S.end && !S.bubble && S.x >= endTrigger()) startEnding();
}
// ---- hits: focus and the sneakers both take damage (not while locked in) ----
function onHurt(){
  buzz(40);
  if (S.boost > 0) return false;
  S.cond = Math.max(0, S.cond - HIT_COND);
  fx.push({k:'txt', x: S.x, y: GROUND_Y - 205, t: 0, s: `-${HIT_COND}% kicks`, c: '#ffb84d'});
  return true;
}
function shieldBlock(){
  fx.push({k:'impact', x: S.x + 20, y: GROUND_Y + S.y - 110, t: 0, kick: false, big: false, word: 'SHIELD!'});
  S.inv = 0.6;
}
// ---- focus hits 0: the sneakers float off in a bubble, screen locks until you pop it ----
function startBubble(){
  const g = gaps.find(q => S.x > q.x0 - 260 && S.x < q.x1 + 120);
  S.bubble = {x: S.x, y: GROUND_Y - 120, vx: 170, vy: -150, t: 0, locked: !g, drift: g ? g.x1 + 330 : null};   // pops off his hip and drifts away
  S.focus = 0;
  fx.push({k:'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: 'the kicks!!', c: '#ffffff'});
  for (const d of demons) { if (d.turret) { d.state = 'leave'; d.t = 0; } else if (d.type === 'scam') { d.state = 'flyoff'; d.t = 0; d.vx = 0; d.vy = 0; } else { d.state = 'exitR'; d.t = 0; } }
  bolts = [];
}
function updateBubble(dt){
  const b = S.bubble; if (b.intro) { b.t += dt; b.x = b.hx + Math.sin(b.t*0.9)*16; b.y = b.hy + Math.sin(b.t*1.7)*9; }
  if (!b.intro && !b.locked) {        // over a crater: float forward to the far side and wait there
    b.t += dt; const tx = b.drift + Math.sin(b.t*0.9)*24, ty = GROUND_Y - 305 + Math.sin(b.t*1.6)*14;
    b.vx += ((tx - b.x)*2.2 - b.vx*1.6)*dt; b.vy += ((ty - b.y)*2.2 - b.vy*1.6)*dt; b.x += b.vx*dt; b.y += b.vy*dt;
    if (S.gnd && !S.plat && solidAt(S.x) && !gaps.some(q => S.x > q.x0 - 300 && S.x < q.x1 + 300)) b.locked = true;
  }
  const cam = S.camX ?? 0, x0 = cam + 70, x1 = cam + viewWNow - 70, y0 = GROUND_Y - 345, y1 = GROUND_Y - 272;   // above his reach: jump for it
  if (!b.intro && b.locked) { b.t += dt;
  b.vx += Math.sin(b.t*1.3)*30*dt; b.vy += Math.cos(b.t*1.7)*30*dt;
  const sp = Math.hypot(b.vx, b.vy), want = b.t < 0.9 ? Math.max(115, sp*0.97) : 115; b.vx *= want/sp; b.vy *= want/sp;
  b.x += b.vx*dt; b.y += b.vy*dt;
  if (b.x < x0) { b.x = x0; b.vx = Math.abs(b.vx); } if (b.x > x1) { b.x = x1; b.vx = -Math.abs(b.vx); }
  if (b.y < y0) { b.y = y0; b.vy = Math.abs(b.vy); } if (b.y > y1) { b.y = y1; b.vy = -Math.abs(b.vy); } }
  // pop it by running into it or punching it
  const top = GROUND_Y + S.y - 205, bot = GROUND_Y + S.y, R = b.intro ? 60 : 46;
  let pop = (b.intro || b.t > 0.9) && Math.abs(b.x - S.x) < R + 20 && b.y > top - R && b.y < bot + R*0.3;
  if (!pop && (b.intro || b.t > 0.9) && S.atk > 0) { const h = toWorld(HAND); pop = Math.hypot(h.x - b.x, h.y - b.y) < R + 12; }
  if (pop) {
    for (let i = 0; i < 14; i++) { const a = i/14*Math.PI*2; fx.push({k:'spark', x: b.x, y: b.y, vx: Math.cos(a)*220, vy: Math.sin(a)*220, t: 0, r: 3 + Math.random()*3}); }
    fx.push({k:'impact', x: b.x, y: b.y, t: 0, kick: false, big: true, word: 'POP!'});
    if (b.intro) { if (!NU_SEEN[LV]) { NU_SEEN[LV] = true; NEXTUP = {t: 0}; }   // first grab of this level: the 'Next up' card (game frozen meanwhile)
      S.bubble = null; S.kang = -0.6; S.kvel = 0; fx.push({k:'txt', x: S.x, y: GROUND_Y - 240, t: 0, s: 'got the kicks!', c: '#ffd25a'}); spawnT = 3; return; }
    S.bubble = null; S.focus = 40; S.inv = 1.5; spawnT = 2.5;
  }
}
function drawBubble(cam){
  const b = S.bubble; if (!b) return;
  const kk = b.intro ? 2 : 1, x = b.x - cam, y = b.y, R = b.intro ? 60 : 46, wob = 1 + 0.04*Math.sin(b.t*5);
  // the sneakers tumbling inside
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(b.t*1.4)*0.5); drawKicksAt(-KICK_H*kk*0.05, -KICK_H*kk*0.56, kk); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(wob, 2 - wob);
  const g = ctx.createRadialGradient(-R*0.3, -R*0.35, R*0.1, 0, 0, R);
  g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.75, 'rgba(160,220,255,.12)'); g.addColorStop(0.92, 'rgba(190,140,255,.35)'); g.addColorStop(1, 'rgba(120,230,255,.6)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-R*0.38, -R*0.42, R*0.18, R*0.09, -0.7, 0, 7); ctx.fill();
  ctx.restore();
}
// ---- the sneakers: hanging pair, drawn with the lace loop at (x, y) ----
const KICK_H = 52;          // world height of the hanging pair, loop to soles (one shoe ~ the size of his own)
const KNOT = 0.155, LACE_X = 13;   // extra lace length (world px) between the shirt hem and the knot         // knot sits this far down from the top of the loop
let KICK_W = null, KDT = 0, KICK_HIDE = 0, KICK_GLOW = 0, KICK_POS = null;   /* boss steal: the pair glows, then vanishes off his hip */
function drawKicksAt(x, y, k){
  const im = img[kicksKey(S.cond)]; if (!im) return;
  const h = KICK_H*k, w = h*im.width/im.height, axr = 156/318, ayr = 9/399;
  ctx.drawImage(im, x - axr*w, y - ayr*h, w, h);
}
function drawKicksHook(){
  // the hem of his shirt, on the near side, in the puppet's own space -> world space
  const d = ctx.getTransform().transformPoint(new DOMPoint(-30, 10));   // pinned just under the shirt hem (the shirt is drawn over it)
  const w = KICK_W.inverse().transformPoint(d);
  const wx = w.x + (VIEW.cam || 0), wy = w.y;
  // pendulum on a moving pivot: the hip's acceleration swings the shoes; in mid-air they float
  if (KDT > 0) {
    // drive the swing from how his body actually speeds up / slows down (smoothed), not frame-to-frame jitter
    const K = S.kick || (S.kick = {vx: S.vx, vy: S.vy, ax: 0, ay: 0});
    const rax = Math.max(-2600, Math.min(2600, (S.vx - K.vx)/KDT)), ray = S.gnd ? 0 : Math.max(-2600, Math.min(2600, (S.vy - K.vy)/KDT));
    K.vx = S.vx; K.vy = S.vy; K.ax += (rax - K.ax)*Math.min(1, KDT*14); K.ay += (ray - K.ay)*Math.min(1, KDT*14);
    const Lp = KICK_H*0.62 + LACE_X, g = 1500, n = 3, h = KDT/n;
    for (let i = 0; i < n; i++) {
      const th = S.kang;
      let acc = (-(g - 0.55*K.ay)*Math.sin(th) - 0.55*K.ax*Math.cos(th))/Lp - 4.5*S.kvel;     // lighter in the air, never fully weightless
      if (S.gnd && Math.abs(S.vx) > 20) acc += Math.sin(S.phase*Math.PI*4)*5*Math.min(1, Math.abs(S.vx)/260);   // little bump each step
      const wind = Math.max(0, Math.min(1.5, (Math.abs(S.vx) - 175)/190));                  // above walking pace the air pushes them back
      if (wind > 0) { acc += (-Math.sign(S.vx)*3300*Math.pow(wind, 1.25)*Math.cos(th))/Lp;
        acc += (Math.sin(S.t*19 + 1.3) + 0.6*Math.sin(S.t*31))*26*wind; }                    // and they flap in it
      S.kvel += acc*h; S.kang = Math.max(-1.45, Math.min(1.45, S.kang + S.kvel*h));
    }
  }
  KICK_POS = {x: wx, y: wy + (LACE_X + KICK_H*0.45)*Math.cos(S.kang)};
  if (KICK_HIDE >= 1) return;
  ctx.save(); ctx.setTransform(KICK_W); ctx.translate(w.x, w.y); ctx.rotate(-S.kang + (window.__vfzHide ? FLT(15, 14)*Math.PI/180 : 0));   /* Nov 30: in the vault freeze the pair drifts on its laces like it's floating */ if (S.face < 0) ctx.scale(-1, 1); ctx.globalAlpha *= 1 - KICK_HIDE;
  if (KICK_GLOW > 0) { ctx.shadowColor = 'rgba(95,240,255,.95)'; ctx.shadowBlur = 26*KICK_GLOW*VIEW.scale; }
  // extra lace from the pin down to the knot, then the pair (same height as before)
  ctx.lineCap = 'round'; for (const [c, wd] of [['#111', 3.4], ['#efe2cc', 1.8]]) { ctx.strokeStyle = c; ctx.lineWidth = wd;
    ctx.beginPath(); ctx.moveTo(-1.2, 0); ctx.lineTo(-0.6, LACE_X); ctx.moveTo(1.2, 0); ctx.lineTo(0.6, LACE_X); ctx.stroke(); }
  drawKicksAt(0, LACE_X - KNOT*KICK_H*0.35, 1); ctx.restore();
}
function drawKicksOnHip(sx){
  if (S.bubble || S.broke > 0) return;
  const hipH = lerp(lerp(96, 58, S.db), 84, S.pre > 0 ? 0.6 : 0);
  const x = sx + 6*S.face, y = GROUND_Y + S.y - hipH;
  ctx.save(); ctx.translate(x, y); ctx.rotate(S.kang); if (S.face < 0) ctx.scale(-1, 1);
  if (S.boost > 0) { ctx.shadowColor = 'rgba(80,200,255,.9)'; ctx.shadowBlur = 12*VIEW.scale; }
  drawKicksAt(0, 0, 1); ctx.restore();
}
// ---- force-field bridge ----
function drawBridge(g, cam){
  const k = g.bt || 0; if (k <= 0) return;
  const x0 = g.x0 - cam - 6, full = (g.x1 - g.x0) + 12, w = full*Math.min(1, k*1.15), x1 = x0 + w, t = S.t;
  const TOP = 365, MID = 410, BOT = 440, a = Math.min(1, k*1.6);
  ctx.save(); ctx.globalAlpha = a;
  // walking surface: translucent glass slab with a cool gradient, same depth as the sidewalk
  let gr = ctx.createLinearGradient(0, TOP, 0, MID); gr.addColorStop(0, 'rgba(170,240,255,.42)'); gr.addColorStop(1, 'rgba(90,200,255,.55)');
  ctx.fillStyle = gr; ctx.fillRect(x0, TOP, w, MID - TOP);
  // curb face: deeper and denser
  gr = ctx.createLinearGradient(0, MID, 0, BOT); gr.addColorStop(0, 'rgba(60,160,255,.7)'); gr.addColorStop(1, 'rgba(30,90,220,.45)');
  ctx.fillStyle = gr; ctx.fillRect(x0, MID, w, BOT - MID);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, TOP, w, BOT - TOP + 40); ctx.clip();
  // hex lattice shimmer drifting across the slab
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(160,240,255,.22)'; ctx.lineWidth = 1;
  const R = 9, hw = R*Math.sqrt(3), off = (t*18) % hw;
  for (let row = 0, y = TOP + 4; y < BOT; row++, y += R*1.5) for (let x = x0 - hw + (row % 2 ? hw/2 : 0) - off; x < x1 + hw; x += hw) {
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI/6 + i*Math.PI/3; const px = x + R*0.92*Math.cos(an), py = y + R*0.92*Math.sin(an)*(y < MID ? 0.55 : 1); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke(); }
  // sweeping highlight band
  const sx = x0 + ((t*260) % (full + 300)) - 150; gr = ctx.createLinearGradient(sx - 70, 0, sx + 70, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(220,250,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(sx - 70, TOP, 140, BOT - TOP);
  // tile seams that match the sidewalk's slanted joints
  ctx.strokeStyle = 'rgba(210,250,255,.55)'; ctx.lineWidth = 1.5;
  for (let x = x0 - ((g.x0 % 150) + 150); x < x1 + 40; x += 150) { ctx.beginPath(); ctx.moveTo(x + 22, TOP); ctx.lineTo(x, MID); ctx.lineTo(x, BOT); ctx.stroke(); }
  ctx.restore();
  // crisp glowing edges: back edge, curb lip, bottom
  ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = 'rgba(80,210,255,1)'; ctx.shadowBlur = 10*VIEW.scale;
  ctx.strokeStyle = 'rgba(210,250,255,.95)'; ctx.lineWidth = 2;
  for (const y of [TOP + 1, MID]) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  ctx.strokeStyle = `rgba(120,220,255,${0.55 + 0.25*Math.sin(t*7)})`; ctx.beginPath(); ctx.moveTo(x0, BOT); ctx.lineTo(x1, BOT); ctx.stroke();
  ctx.shadowBlur = 0;
  // energy drips falling off the underside into the crater
  for (let i = 0; i < Math.floor(w/26); i++) { const px = x0 + 13 + i*26 + Math.sin(i*7.1)*6, ph = (t*0.9 + i*0.37) % 1, len = 8 + 18*hash(i*3.3);
    ctx.strokeStyle = `rgba(110,210,255,${0.45*(1 - ph)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, BOT + ph*30); ctx.lineTo(px, BOT + ph*30 + len); ctx.stroke(); }
  // sparkles drifting up off the surface
  for (let i = 0; i < Math.floor(w/40); i++) { const ph = (t*0.6 + i*0.53) % 1, px = x0 + 20 + i*40 + Math.sin(t*2 + i)*8, py = TOP + 20 - ph*40;
    ctx.fillStyle = `rgba(220,250,255,${0.8*(1 - ph)})`; ctx.beginPath(); ctx.arc(px, py, 1.6 + (1 - ph)*1.4, 0, 7); ctx.fill(); }
  // ripples where he steps
  for (const r of (g.rip || [])) { const q = r.t/0.6; ctx.strokeStyle = `rgba(200,250,255,${0.7*(1 - q)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x - cam, 388, 10 + q*46, 3 + q*9, 0, 0, 7); ctx.stroke(); }
  // emitters at each broken lip
  for (const ex of [x0, x0 + full]) { if (ex > x1 + 1) continue; const p = 0.6 + 0.4*Math.sin(t*6 + ex);
    const eg = ctx.createRadialGradient(ex, MID, 0, ex, MID, 26); eg.addColorStop(0, `rgba(230,250,255,${p})`); eg.addColorStop(1, 'rgba(60,180,255,0)');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, MID, 26, 0, 7); ctx.fill(); }
  // the building front edge while it forms
  if (k < 0.87) { const eg = ctx.createRadialGradient(x1, (TOP + BOT)/2, 0, x1, (TOP + BOT)/2, 40); eg.addColorStop(0, 'rgba(255,255,255,.95)'); eg.addColorStop(1, 'rgba(80,200,255,0)');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(x1, (TOP + BOT)/2, 40, 0, 7); ctx.fill(); }
  ctx.restore();
}
// ---- out of time ----
function applySale(e){   /* a sale adds its price; a lost sale costs the day's penalty */
  const sold = e.price > 0, d = sold ? e.price : -ECO.noSale(GAME.day), from = S.funds;
  GAME.streak = sold && S.cond >= 76 ? GAME.streak + 1 : 0; e.from = from;
  if (GAME.on) { GAME.tries++; if (sold) GAME.sold++; GAME.bestStreak = Math.max(GAME.bestStreak || 0, GAME.streak); }
  S.funds = Math.max(0, S.funds + d); e.delta = d; GAME.money = S.funds; GAME.best = Math.max(GAME.best, GAME.money);
  CASHA = {from, to: S.funds, t0: performance.now(), d}; if (d) if (window.__skfx) window.__skfx.play('cash');   /* Nov 26: the sale pays out with the levels' cash pickup sound (the long coin run is gone) */
  const el = document.getElementById('cashD'); el.className = d < 0 ? 'dn' : ''; el.innerHTML = [(d < 0 ? '−$' : '+$') + Math.abs(d)].concat(e.tags || []).join('<br>');
}
function shoesDestroyed(){   /* the shoe bar hit zero: nothing left to sell. The sale is lost, on to the next level */
  if (S.over) return; S.over = true; S.overKind = 'shoes'; if (GAME.on) GAME.hold = (GAME.hold || 0) + 1; S.plat = null; S.boost = 0; keys.run = keys.r = keys.l = false;
  const d = -ECO.noSale(GAME.day), from0 = S.funds; GAME.streak = 0; S.funds = Math.max(0, S.funds + d); GAME.money = S.funds; if (GAME.on) GAME.tries++;
  fx.push({k:'impact', x: S.x, y: GROUND_Y + S.y - 120, t: 0, kick: false, big: true, word: 'RUINED!'});
  const before = S.funds - d;
  if (SCR2.use()) { setTimeout(() => { if (GAME.money <= 0) SCR2.broke(from0, 'Shoes destroyed', Math.round(from0 - GAME.money)); else SCR2.level({price: 0, delta: Math.round(GAME.money - from0), from: from0}, 'ruined'); }, 900); return; }
  setTimeout(() => { const nr = (GAME.n + 1) % 3, pk = GAME.nextPick = runPickFor(nr, GAME.n + 1 === GAME.nextBoss);   /* the next level is chosen now, so the card can say when it is */
    showPanel({title: 'Shoes destroyed', bad: true, delta: d, count: [Math.round(before), Math.round(GAME.money)], rows: [['Total loss', '−$' + Math.abs(d)]], next: ['Your next drop', nr === 0 ? (pk.c === 'M' ? 'Tomorrow morning' : 'Tomorrow afternoon') : nr === 1 ? 'This evening' : 'Tonight'], btn: 'Go'}); }, 900);
}
// ---- the ending: customer walks up, then an over-the-shoulder close-up ----
let CUST = null, CLOSE_BG = null, PANEL_BG = null;
function endTrigger(){ return END_X - viewWNow*0.5 - 75; }
function startEnding(){
  if (XF || BOSS.on) return;   /* the scam reveal / boss fight owns the screen */
  // the game takes over: Naje eases into a walk while Kevin walks in, and they meet in the middle of the screen
  const meet = CUST && CUST.static ? CUST.x - 88 : S.x + viewWNow*0.5 + 75;
  S.end = {phase: 'walkin', t: 0, fade: 0, typed: 0, meet, nStop: meet - 88, kStop: meet + 88, boss: !!(GAME.on && !L.tutorial && !L.boss && GAME.bossAt === GAME.n)};
  keys.run = false; keys.r = false; keys.l = false; S.boost = 0;
  if (S.skate) { const vx = S.skate.v || 0; S.skate = null; RAILS = []; S.plat = null; SLOMO.target = SLOMO.k = 1; ARW.end(); if (TKL.zip) TKL.zip = null; S.vx = Math.min(vx, 320);   /* Nov 23: rolling in on a board: he steps off it here, so the meet (and a boss chase after it) starts on foot like it should */
    for (let i = 0; i < 6; i++) fx.push({k: 'dust', x: S.x, y: GROUND_Y - 6, vx: (Math.random() - 0.3)*160, vy: -Math.random()*90, t: 0, r: 3 + Math.random()*3}); }
  for (const d of demons) { if (d.turret) { d.state = 'leave'; d.t = 0; } else if (d.type === 'scam') { d.state = 'flyoff'; d.t = 0; } else if (d.state !== 'dead') { d.state = 'exitR'; d.t = 0; } }
  bolts = []; items = items.filter(it => it.x < S.x);
  if (CUST && CUST.static) { S.end.n0 = S.end.nStop - S.x; S.end.cam0 = S.camX; return; }   // he's already standing there: only Naje walks up
  CUST = {x: meet + viewWNow*0.5 + 90, ph: 0, walking: true};
}
function updateEnding(dt){
  const e = S.end; e.t += dt;
  if (e.phase === 'walkin') {
    const remN = Math.max(0, e.nStop - S.x), tN = remN/Math.max(Math.abs(S.vx), 70), remK = CUST.x - e.kStop;
    const spd = remN < 2 ? 150 : Math.max(60, Math.min(260, remK/Math.max(tN, 0.05)));    // timed so they arrive together
    if (remK > 0.5) { const RG = L.rig && RIGS[L.rig] && RIGS[L.rig].legs ? RIGS[L.rig] : null;
      if (RG) { const mv = Math.min(CUST.x - e.kStop, spd*stepSpeed(CUST.ph)*1.15*dt); CUST.x -= mv; CUST.ph += mv/splitCycle(RG); }   // Naje's step rhythm
      else { CUST.x = Math.max(e.kStop, CUST.x - spd*dt); CUST.ph += dt*spd/128; }
      CUST.walking = true; }
    else if (remN > 2) { CUST.walking = false; }
    else { CUST.walking = false; if (e.t2 === undefined) e.t2 = 0; e.t2 += dt; e.waitTap = !e.tapped;   // the customer waits for you to tap him
      if (e.t2 > 0.7 && !e.waitTap) { if (e.boss && !CHS.on && GAME.on) runChaseStart(); if (e.boss && CHS.on && CHS.st === 'seq') { if (!e.gl) { e.gl = 1; glitchStart(); } if (GL.on) return; S.end = null; bsqStart(); return; }   /* Nov 25: the glitch plays first, then he changes */ grabCloseBg(); e.phase = 'fadeout'; e.t = 0; cjStart(); } }   /* boss chase: no close-up, straight into the transformation */
  } else if (e.phase === 'fadeout') {
    e.fade = Math.min(1, e.t/0.55);
    if (e.t >= 0.55) { e.phase = 'close'; e.t = 0; e.line = L.lines.hello; e.typed = 0; e.face = 'K1'; }
  } else if (e.phase === 'close') {
    e.fade = Math.max(0, 1 - e.t/0.5);
    if (BUB.line === e.line && performance.now()/1000 - BUB.t0 > 0.26) e.typed = Math.min(e.line.length, e.typed + dt*38);
    if (e.typed >= e.line.length && e.t > 2.4) { e.phase = 'look'; e.t = 0; e.typed = 0; e.face = 'K6'; e.line = 'Hmm…'; }
  } else if (e.phase === 'look') {          // he looks the sneakers over before deciding
    if (BUB.line === e.line && performance.now()/1000 - BUB.t0 > 0.26) e.typed = Math.min(e.line.length, e.typed + dt*8);
    const LK2 = img[(L.faces || 'K') + '8'];   // a second look pose: glance back and forth between you and the shoes
    if (LK2) e.face = Math.floor(e.t/0.6) % 2 ? 'K8' : 'K6';
    if (e.t > (LK2 ? 3.6 : 1.9) && e.boss) { e.phase = 'bsmile'; e.t = 0; e.face = 'K2'; e.line = ''; e.typed = 0; return; }   /* boss level: he's not a buyer at all */
    if (e.t > (LK2 ? 3.6 : 1.9)) {
      let p = salePrice(S.cond); e.tags = [];
      if (p > 0 && GAME.on) {   /* extras ride on top of the sale: a hot streak of successes, and a tip for a quick delivery */
        if (S.cond >= 76 && GAME.streak > 0) { const b = Math.min(ECO.streakMax, ECO.streak*GAME.streak); p += b; e.hot = b; if (window.__skfx) window.__skfx.play('streak'); e.tags.push(`HOT STREAK +$${b}`); }
        if (S.lvT < L.dist/ECO.tipPace) { p += ECO.tip; e.tip = ECO.tip; e.tags.push(`QUICK DELIVERY +$${ECO.tip}`); e.quick = true; }
        { const fb = flowBonus(); if (fb) { p += fb; e.flow = fb; e.flowN = FLOW.best; e.tags.push(`FLOW ×${FLOW.best} +$${fb}`); } } }
      e.price = p;
      e.phase = 'offer'; e.t = 0; e.typed = 0;
      e.face = p === 0 ? (Math.random() < 0.5 ? 'K4' : 'K5') : S.cond >= 76 ? 'K2' : 'K3'; if (window.__skfx) window.__skfx.play(p === 0 ? 'snone' : S.cond >= 76 ? 'ssale' : 'smeh'); cjReact();
      e.line = p === 0 ? L.lines.nope() : (S.cond >= 76 ? L.lines.great(p) : L.lines.meh(p)) + (e.quick ? ' That was quick, too!' : '');
      if (img[(L.faces || 'K') + '7'] && e.face !== 'K3') {   // a big yes or a hard no: a quick shocked beat first
        e.next = {face: e.face, line: e.line}; e.phase = 'shock'; e.face = 'K7'; e.line = ''; }
    }
  } else if (e.phase === 'bsmile') {     /* the usual friendly smile... */
    if (e.t > 1.4) { e.phase = 'bred'; e.t = 0; e.red = true; e.typed = 0; e.face = 'K2'; e.line = SCAM_LINES[(Math.random()*SCAM_LINES.length) | 0]; }
  } else if (e.phase === 'bred') {       /* ...then the straight face and the red eyes */
    if (BUB.line === e.line && performance.now()/1000 - BUB.t0 > 0.26) e.typed = Math.min(e.line.length, e.typed + dt*24);
    if (e.typed >= e.line.length && e.t > 2.2) { e.phase = 'bfade'; e.t = 0; }
  } else if (e.phase === 'bfade') {
    e.fade = Math.min(1, e.t/0.45); if (e.t >= 0.45) { S.end = null; xfStart(); }
  } else if (e.phase === 'shock') {
    if (e.t > 0.9) { e.phase = 'offer'; e.t = 0; e.typed = 0; e.face = e.next.face; e.line = e.next.line; }
  } else if (e.phase === 'offer') {
    if (!e.paid) { e.paid = true; applySale(e); }   /* his reaction lands: the cash counter moves */
    if (BUB.line === e.line && performance.now()/1000 - BUB.t0 > 0.26) e.typed = Math.min(e.line.length, e.typed + dt*38);
    if (e.typed >= e.line.length && e.t > 3.0) { e.phase = 'done'; showResult(e); }
  }
}
function skipEnding(){   /* one tap = finish the line being typed; the next tap moves on to his next face and line */
  const e = S.end; if (!e || e.phase === 'done' || e.phase === 'walkin') return; const now = performance.now(); if (now - (e.skipT || 0) < 180) return; e.skipT = now;
  if (e.phase === 'fadeout') { e.t = 0.55; return; }
  if ((e.phase === 'close' || e.phase === 'offer') && e.line && e.typed < e.line.length) { e.typed = e.line.length; if (BUB.line === e.line) BUB.t0 = Math.min(BUB.t0, now/1000 - 0.3); return; }
  e.t = 99; }
function grabCloseBg(){
  // shrink the frame way down, then grow it back up in steps: a soft, smooth background blur
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, w|0); c.height = Math.max(2, h|0); return c; };
  const W = cv.width, H = cv.height, steps = [4, 10, 24], cs = [];
  let src = cv; for (const f of steps) { const c = mk(W/f, H/f); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); cs.push(c); src = c; }
  for (let i = cs.length - 2; i >= 0; i--) { const c = mk(cs[i].width, cs[i].height); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height); src = c; }
  CLOSE_BG = src;
  // the shoe panel's backdrop: the ground just behind Naje (grass/sand/bricks + sidewalk), heavily blurred
  { const sc = VIEW.scale, nx = (S.x - VIEW.cam - 220)*sc, ny = (GROUND_Y - 72 + VIEW.top)*sc, cw = 150*sc, chh = 88*sc;
    const c1 = mk(18, 21), g1 = c1.getContext('2d'); g1.imageSmoothingQuality = 'high'; g1.drawImage(cv, Math.max(0, nx), ny, cw, chh, 0, 0, 18, 21);
    const c2 = mk(250, 290), g2 = c2.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.filter = 'blur(6px)'; g2.drawImage(c1, -8, -8, 266, 306); PANEL_BG = c2; }
}

// Kevin: puppet from his parts sheet. Each leg and arm is ONE continuous piece (thigh+shin, upper arm+forearm merged),
// bent smoothly at the knee/elbow by drawing it in thin strips, so it stays a closed pant leg / arm with no split.
const KV = {sc: 0.128, HIP: [185, 562], SH: [130, 175], NECK: [166, 44], HOLE: [125, 257, 66, 24],
  leg: {top: 37, start: 40, fade: 30, end: 646, cx: 101, joint: 360, ank: 616, ax: {N: 65.5, F: 60.5}}, arm: {top: 27, cx: 71, joint: 225}};
function bendLimb(key, px, py, R, th, kn, foot, noDraw){
  const im = img[key]; if (!im) return null; const STEP = 4, BL = 30, cx = R.cx;
  if (!noDraw) for (let y = Math.max(0, R.start ?? R.top - 40); y < (R.end || im.height); y += STEP) {
    const m = y + STEP/2, wk = m < R.joint - BL ? 0 : m > R.joint + BL ? 1 : ss((m - (R.joint - BL))/(2*BL));
    const wf = foot && R.ank ? (m < R.ank - 12 ? 0 : m > R.ank + 12 ? 1 : ss((m - (R.ank - 12))/24)) : 0;
    ctx.save(); ctx.translate(px, py); ctx.rotate(th); ctx.translate(-cx, -R.top);
    if (wk) { ctx.translate(cx, R.joint); ctx.rotate(kn*wk); ctx.translate(-cx, -R.joint); }
    if (wf) { const ax = R.ax[foot]; ctx.translate(ax, R.ank); ctx.rotate(-(th + kn)*wf); ctx.translate(-ax, -R.ank); }
    if (R.fade) ctx.globalAlpha = Math.min(1, (y - R.start)/R.fade);
    ctx.drawImage(im, 0, y, im.width, STEP + 1.5, 0, y, im.width, STEP + 1.5);
    ctx.restore();
  }
  if (!foot) return null;   // where the ankle ended up, for the shoe
  const c = Math.cos, s = Math.sin, dx = R.ax[foot] - cx;
  const jx = 0, jy = R.joint - R.top, ax0 = dx, ay0 = R.ank - R.top;
  const rx = jx + (ax0 - jx)*c(kn) - (ay0 - jy)*s(kn), ry = jy + (ax0 - jx)*s(kn) + (ay0 - jy)*c(kn);
  return {x: px + rx*c(th) - ry*s(th), y: py + rx*s(th) + ry*c(th)};
}
// friends with one-piece arms and legs (sleeves ride on the arms); their sheets already face left
const RIGS = {
  ju: {p: 'ju_', sc: 0.132, NECK: [172, 48], HEAD: [178, 330], SH_N: [262, 70], SH_F: [50, 70], HIP_N: [195, 470], HIP_F: [110, 470], sole: 698,
    legN: {top: 40, start: 22, fade: 26, cx: 100, joint: 300, ank: 548, ax: {N: 120}},
    legF: {top: 40, start: 22, fade: 26, cx: 150, joint: 300, ank: 548, ax: {F: 146}},
    armN: {top: 50, cx: 90, joint: 240}, armF: {top: 50, cx: 100, joint: 240}},
  ar: {p: 'ar_', sc: 0.15, NECK: [165, 58], HEAD: [160, 285], SH_N: [268, 70], SH_F: [40, 70], hairF: true,
    // split legs: thigh hinges at the hip, shin at the knee, shoe stays flat at the ankle
    legs: {N: {hip: [225, 470], tp: [97, 22], kn: [100, 222], sp: [52, 14], an: [52, 160], fp: [125, 22], sole: 150, toe: [-120, 128], heel: [50, 138]},
           F: {hip: [70, 470], tp: [85, 22], kn: [80, 217], sp: [48, 14], an: [48, 160], fp: [140, 22], sole: 136, toe: [-135, 115], heel: [55, 122]}},
    armN: {top: 40, cx: 70, joint: 245}, armF: {top: 40, cx: 80, joint: 245}},
};
window.__RIGS = RIGS;
// split-leg friends walk on Naje's own step curve (same keyframes, same rhythm), mirrored to face left
function splitPose(R, ph, w){
  const SL = R.legs, d = Math.PI/180, g = p => gait(p).map((v, i) => lerp(IDLE[i], v, w));
  const rv = (a, v) => [v[0]*Math.cos(a) - v[1]*Math.sin(a), v[0]*Math.sin(a) + v[1]*Math.cos(a)];
  const leg = (side, G) => { const L = SL[side], th = -G[0]*d, kn = -G[1]*d, fa = -G[2]*d;
    const kv = rv(th, [L.kn[0] - L.tp[0], L.kn[1] - L.tp[1]]), K = [L.hip[0] + kv[0], L.hip[1] + kv[1]];
    const av = rv(th + kn, [L.an[0] - L.sp[0], L.an[1] - L.sp[1]]), A = [K[0] + av[0], K[1] + av[1]];
    const h = rv(fa, L.heel), t = rv(fa, L.toe);
    return {th, kn, fa, K, A, low: A[1] + Math.max(h[1], t[1])}; };
  return {N: leg('N', g(ph)), F: leg('F', g(ph + 0.5))};
}
function splitCycle(R){   // world px per stride, so planted feet don't skate
  if (R.cyc) return R.cyc;
  const a = splitPose(R, 0, 1).N.A[0], b = splitPose(R, 0.56, 1).N.A[0];
  return R.cyc = Math.abs(a - b)*R.sc/0.56;
}
function drawSplit(cam, R){
  const I = n => img[R.p + n]; if (!I('torso')) return;
  const SL = R.legs, d = Math.PI/180, x = CUST.x - cam, ph = CUST.ph;
  CUST.wk = lerp(CUST.wk ?? 0, CUST.walking ? 1 : 0, 0.12); const w = CUST.wk;
  const P = splitPose(R, ph, w), low = Math.max(P.N.low, P.F.low);
  // arms swing with the OPPOSITE leg, a hair late, like Naje's
  const armA = p => -lerp(4, gait(p)[0]*0.42, w)*d, armE = a => (10 + w*Math.max(0, a/d)*0.8)*d;
  const aN = armA(ph + 0.46), aF = armA(ph - 0.04);
  const put = (key, px, py, ax, ay, ang) => { const im = img[key]; if (!im) return; ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.drawImage(im, -ax, -ay); ctx.restore(); };
  const leg = (side, Q, back) => { const L = SL[side]; ctx.save(); if (back) ctx.filter = 'brightness(0.8)';
    put(R.p + 'shin' + side, Q.K[0], Q.K[1], L.sp[0], L.sp[1], Q.th + Q.kn);
    put(R.p + 'shoe' + side, Q.A[0], Q.A[1], L.fp[0], L.fp[1], Q.fa);
    put(R.p + 'thigh' + side, L.hip[0], L.hip[1], L.tp[0], L.tp[1], Q.th);
    ctx.restore(); };
  const arm = (side, a, back) => { const S0 = side === 'N' ? R.SH_N : R.SH_F; ctx.save(); if (back) ctx.filter = 'brightness(0.8)'; bendLimb(R.p + 'arm' + side, S0[0], S0[1], R['arm' + side], a, armE(-a), null); ctx.restore(); };
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 36, 6, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(x, GROUND_Y + 1); ctx.scale(R.sc, R.sc);
  const hx = (SL.N.hip[0] + SL.F.hip[0])/2, hy = SL.N.hip[1];
  ctx.translate(-hx, -low);
  arm('F', aF, true); leg('F', P.F, true); leg('N', P.N, false);
  ctx.save(); const lean = -0.02*w; ctx.translate(hx, hy); ctx.rotate(lean); ctx.translate(-hx, -hy);
  put(R.p + 'head', R.NECK[0], R.NECK[1], R.HEAD[0], R.HEAD[1], 0);
  ctx.drawImage(I('torso'), 0, 0);
  if (R.hairF) put(R.p + 'hairF', R.NECK[0], R.NECK[1], R.HEAD[0], R.HEAD[1], 0);
  arm('N', aN, false);
  ctx.restore(); ctx.restore();
}
function drawRig(cam, R){
  if (R.legs) return drawSplit(cam, R);
  const I = n => img[R.p + n];
  if (!I('torso')) return;
  const x = CUST.x - cam, walking = CUST.walking, ph = CUST.ph*Math.PI*2, k = walking ? 1 : 0;
  const SL = R.legs, L1 = SL ? SL.N.kn[1] - SL.N.tp[1] : R.legN.joint - R.legN.top, L2 = SL ? SL.N.an[1] - SL.N.sp[1] : R.legN.ank - R.legN.joint;
  // same stride as Kevin's, flipped because these sheets face left (forward = -x)
  const lp = off => { const p = ph + off; const sp = Math.sin(p); return [0.065 + (0.3*sp + 0.1*Math.max(0, sp))*k, -((0.06 + 0.62*Math.pow(Math.max(0, Math.sin(p + 1.2)), 1.5))*k + 0.03)]; };
  const N = lp(0), F = lp(Math.PI), reach = P => L1*Math.cos(P[0]) + L2*Math.cos(P[0] + P[1]);
  const drop = (L1 + L2) - Math.max(reach(N), reach(F));
  const bob = walking ? Math.pow(Math.abs(Math.sin(ph)), 0.7)*14 : Math.sin(S.t*2)*3;
  const put = (key, px, py, ax, ay, ang) => { const im = img[key]; if (!im) return; ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.drawImage(im, -ax, -ay); ctx.restore(); };
  const rot = (a, v) => [v[0]*Math.cos(a) - v[1]*Math.sin(a), v[0]*Math.sin(a) + v[1]*Math.cos(a)];
  const leg = (side, P, back) => { ctx.save(); if (back) ctx.filter = 'brightness(0.8)';
    if (SL) { const G = SL[side], th = P[0], kn = P[1];
      const kv = rot(th, [G.kn[0] - G.tp[0], G.kn[1] - G.tp[1]]), K = [G.hip[0] + kv[0], G.hip[1] + kv[1]];
      const av = rot(th + kn, [G.an[0] - G.sp[0], G.an[1] - G.sp[1]]), A = [K[0] + av[0], K[1] + av[1]];
      const pc = (k, at, pv, a) => { ctx.save(); ctx.translate(at[0], at[1]); ctx.rotate(a); ctx.drawImage(I(k + side), -pv[0], -pv[1]); ctx.restore(); };
      pc('shin', K, G.sp, th + kn);          // shin first...
      pc('shoe', A, G.fp, 0);                // ...sneaker stays flat on the ground...
      pc('thigh', G.hip, G.tp, th);          // ...shorts on top, so the knee hinge hides under the hem
    } else { const H = side === 'N' ? R.HIP_N : R.HIP_F; bendLimb(R.p + 'leg' + side, H[0], H[1], R['leg' + side], P[0], P[1], side); }
    ctx.restore(); };
  const arm = (side, sx, sy, a, e, back) => { ctx.save(); if (back) ctx.filter = 'brightness(0.8)'; bendLimb(R.p + 'arm' + side, sx, sy, R['arm' + side], a, e, null); ctx.restore(); };
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 36, 6, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(x, GROUND_Y + 1); ctx.scale(R.sc, R.sc);
  const top = SL ? -(SL.N.hip[1] + L1 + L2 + SL.N.sole) + drop + bob*0.2 : -(R.HIP_N[1] + R.sole - R.legN.top) + drop + bob*0.2;
  const hx = SL ? (SL.N.hip[0] + SL.F.hip[0])/2 : (R.HIP_N[0] + R.HIP_F[0])/2, hy = SL ? SL.N.hip[1] : R.HIP_N[1];
  ctx.translate(-hx, top);
  const sw = walking ? Math.sin(ph - 0.3) : Math.sin(S.t*2)*0.06;
  const lift = -bob*0.5, lean = walking ? -(0.012 + 0.015*Math.sin(ph*2 + 0.6)) : 0;
  arm('F', R.SH_F[0], R.SH_F[1] + lift, 0.22*sw, 0.12 + 0.12*Math.max(0, -sw), true);
  leg('F', F, true);
  leg('N', N, false);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(lean); ctx.translate(-hx, -hy + lift);
  const hr = walking ? -0.02 : 0;
  put(R.p + 'head', R.NECK[0], R.NECK[1], R.HEAD[0], R.HEAD[1], hr);
  ctx.drawImage(I('torso'), 0, 0);
  if (R.hairF) put(R.p + 'hairF', R.NECK[0], R.NECK[1], R.HEAD[0], R.HEAD[1], hr);    // the locs that hang in front of his shirt
  arm('N', R.SH_N[0], R.SH_N[1], -0.22*sw, 0.1 + 0.12*Math.max(0, sw), false);
  ctx.restore();
  ctx.restore();
}
function drawTapHint(cam){   /* he's waiting on you: thin white corner brackets breathe in around him and a faint ring ripples out, so your eye (and thumb) lands on him */
  const e = S.end, on = e && e.phase === 'walkin' && e.waitTap && CUST; document.getElementById('tapSale').classList.toggle('on', !!on); if (!on) return;
  e.ht = (e.ht || 0) + 1/60; const a = Math.min(1, e.ht/0.5), t = e.ht, h = (L.standH || 190), cx = CUST.x - cam, y1 = GROUND_Y + 10, y0 = GROUND_Y - h - 16, hw = h*0.3 + 8;
  const br = 0.5 + 0.5*Math.sin(t*3.2), g = 5 + 7*br, c = 16;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(255,255,255,${(0.55 + 0.4*(1 - br))*a})`; ctx.lineWidth = 1.6; ctx.shadowColor = 'rgba(255,255,255,.8)'; ctx.shadowBlur = 6;
  const L0 = cx - hw - g, R0 = cx + hw + g, T0 = y0 - g, B0 = y1 + g;
  for (const [x, y, sx, sy] of [[L0, T0, 1, 1], [R0, T0, -1, 1], [L0, B0, 1, -1], [R0, B0, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + sx*c, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy*c); ctx.stroke(); }
  for (const ph of [0, 0.5]) { const u = (t*0.55 + ph) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.45*(1 - u)*a})`; ctx.lineWidth = 1.2; ctx.shadowBlur = 0;   /* ground ripple under his feet */
    ctx.beginPath(); ctx.ellipse(cx, GROUND_Y + 2, 26 + u*50, (26 + u*50)*0.24, 0, 0, Math.PI*2); ctx.stroke(); }
  ctx.restore();
}
function drawCustomer(cam){
  if (CUST && CUST.static && L.standing) {
    const fr = [].concat(L.standing), im = img[fr[0]]; if (!im) return;
    const h = L.standH, w = h*im.width/im.height, x = CUST.x - cam;
    if (x < -w || x > viewWNow + w) return;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 40, 6, 0, 0, 7); ctx.fill(); ctx.restore();
    const br = 1 + Math.sin(S.t*1.8)*0.006;     // slow breathing
    // two poses, flashing back and forth while Naje walks up
    let k = fr.length > 1 ? Math.floor(S.t/(L.standDT || 0.7)) % fr.length : 0;
    if (L.watchWalk && S.end && S.end.phase === 'walkin') { const wt = S.end.t; k = wt > 0.25 && wt < 1.9 ? 1 : 0; }   // glances at his watch while Naje walks up   // swaps to his other pose every 0.7s (one replaces the other)
    ctx.drawImage(img[fr[k]] || im, x - w/2, GROUND_Y + 3 + (L.standDY || 0) - h*br, w, h*br);
    return; }
  if (CUST && L.rig && RIGS[L.rig]) { if (img[RIGS[L.rig].p + 'torso']) drawRig(cam, RIGS[L.rig]); return; }
  if (!CUST || !img.kv_torso) return;
  const x = CUST.x - cam, walking = CUST.walking, ph = CUST.ph*Math.PI*2, k = walking ? 1 : 0;
  const L1 = KV.leg.joint - KV.leg.top, L2 = KV.leg.ank - KV.leg.joint;
  const lp = off => { const p = ph + off; const sp = Math.sin(p); return [-0.065 - (0.3*sp + 0.1*Math.max(0, sp))*k, (0.06 + 0.62*Math.pow(Math.max(0, Math.sin(p + 1.2)), 1.5))*k + 0.03]; };   // ankle under the hip, longer forward reach, knee lifts as the leg swings forward
  const N = lp(0), F = lp(Math.PI), reach = P => L1*Math.cos(P[0]) + L2*Math.cos(P[0] + P[1]);
  const drop = (L1 + L2) - Math.max(reach(N), reach(F));
  const bob = walking ? Math.pow(Math.abs(Math.sin(ph)), 0.7)*14 : Math.sin(S.t*2)*3;
  const sh = img.kv_shoe, shoeH = sh.height*0.68;
  const put = (key, px, py, fx, fy, ang) => { const im = img[key]; ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.drawImage(im, -im.width*fx, -im.height*fy); ctx.restore(); };
  const leg = (side, hx, hy, P, back) => { ctx.save(); if (back) ctx.filter = 'brightness(0.8)';
    const a = bendLimb('kv_leg' + side, hx, hy, KV.leg, P[0], P[1], side, true);
    if (a) put('kv_shoe', a.x, a.y + 14, 0.36, 0.32, 0);                     // sneaker first...
    bendLimb('kv_leg' + side, hx, hy, KV.leg, P[0], P[1], side);        // ...then the pant leg, its cuff falling over the top
    ctx.restore(); };
  const arm = (side, sx, sy, a, e, back) => { ctx.save(); if (back) ctx.filter = 'brightness(0.8)'; bendLimb('kv_arm' + side, sx, sy, KV.arm, a, e, null); ctx.restore(); };
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 2, 36, 6, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(x, GROUND_Y + 1); ctx.scale(-KV.sc, KV.sc);          // mirrored: his sheet faces right
  const T = img.kv_torso, top = -(KV.HIP[1] + L1 + L2 + shoeH*0.62) + drop + bob*0.2;
  ctx.translate(-KV.HIP[0], top);
  const hx = KV.HIP[0], hy = KV.HIP[1], sw = walking ? Math.sin(ph - 0.3) : Math.sin(S.t*2)*0.06;
  const lift = -bob*0.5, lean = walking ? 0.012 + 0.015*Math.sin(ph*2 + 0.6) : 0;   // leaned back, rocking into each step
  arm('F', KV.SH[0] + 40, KV.SH[1] + lift + 6, -0.22*sw, -0.12 - 0.12*Math.max(0, -sw), true);
  leg('F', hx + 22, hy, F, true);
  leg('N', hx - 14, hy, N, false);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(lean); ctx.translate(-hx, -hy + lift);
  put('kv_head', KV.NECK[0], KV.NECK[1], 0.4, 0.92, walking ? 0.03 : 0);   // head held steady   // neck goes INTO the collar
  ctx.drawImage(T, 0, 0);
  { const [hx2, hy2, rx2, ry2] = KV.HOLE, SPx = 136, SPy = 96, aN = 0.22*sw;   // sleeve + arm swing together from the shoulder
    ctx.save(); ctx.translate(SPx, SPy); ctx.rotate(aN); ctx.translate(-SPx, -SPy);
    ctx.drawImage(img.kv_sleeveP, 0, 0);
    ctx.beginPath(); ctx.ellipse(hx2, hy2, rx2 - 3, ry2 - 3, 0, Math.PI, 0); ctx.rect(-400, hy2, 1200, 2000); ctx.clip();   // arm visible from inside the opening down
    arm('N', hx2 + 6, hy2 - 140, 0, -0.1 - 0.12*Math.max(0, sw), false); ctx.restore(); }
                                           // front lip of the sleeve over the arm
  ctx.restore();
  ctx.restore();
}
// close-up: blurred street behind, customer chest-up, Naje's shoulder in front, speech bubble
// leftmost solid pixel of an image at a given height (0..1 of its height), for tucking text boxes behind characters
const LEFT_EDGE = new WeakMap();
function leftEdge(im, fy){
  let a = LEFT_EDGE.get(im);
  if (!a) { const n = 120, c = document.createElement('canvas'), w = 200; c.width = w; c.height = n; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, n);
    const d = g.getImageData(0, 0, w, n).data; a = [];
    for (let y = 0; y < n; y++) { let x = 0; while (x < w && d[(y*w + x)*4 + 3] < 100) x++; a.push(x/w); }
    LEFT_EDGE.set(im, a); }
  const i = Math.max(0, Math.min(a.length - 1, Math.round(fy*(a.length - 1))));
  let m = 1; for (let k = Math.max(0, i - 3); k <= Math.min(a.length - 1, i + 3); k++) m = Math.min(m, a[k]);   // the most outward edge nearby
  return m;
}
const CROPC = new Map();   // does this art touch its own bottom/left edge (i.e. was it cut off)?
function artCrop(im){ if (CROPC.has(im)) return CROPC.get(im);
  const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, a = (x, y) => d[(y*w + x)*4 + 3];
  let b = 0, l = 0; for (let x = 0; x < w; x++) if (a(x, h - 1) > 128) b++; for (let y = 0; y < h; y++) if (a(0, y) > 128) l++;
  const r = {bottom: b > w*0.08, left: l > h*0.03}; CROPC.set(im, r); return r; }
// ================= HOME SCREEN: Naje on a floating hologram square =================
