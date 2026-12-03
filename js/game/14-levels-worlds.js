// ================= LEVELS: deliver the sneakers, keep them clean, beat the clock =================
const LEVELS = [
  { name: 'Level 1', shoe: {name: 'White & Orange Lows', paid: 180, value: 280, kicks: 'k'}, buyer: 'Kevin', faceDY: 0.13, standing: ['kv_st0', 'kv_st1', 'kv_st2', 'kv_st3'], standH: 200, standDT: 0.5,
    dist: 12000, time: 110, craters: [2700, 6200, 9400], brushes: [4600, 8300],
    lines: { hello: "Ayy, there he is! Let's see 'em.",
             great: p => `Yo, these are CLEAN! No questions asked.`,
             meh:   p => `Man... these took a beating. I'll still take 'em, I guess.`,
             nope:  () => `Nah, I'm good. These are cooked.` } },
  { name: 'Level 2', theme: 'night', shoe: {name: 'Navy & Gold Runners', paid: 150, value: 240, kicks: 'm'}, buyer: 'Justin', rig: 'ju', faces: 'JU', faceX: 0.7, faceS: 0.88, faceDY: 0.02, standing: ['ju_fullA', 'ju_fullB'], standH: 193,
    dist: 14000, time: 125, craters: [2300, 4900, 7560, 10400], brushes: [4100, 7300, 10600],
    lines: { hello: "Took you long enough. Lemme see.",
             great: p => `Oh these are MINT. Done deal.`,
             meh:   p => `Eh... they've seen some things. Not thrilled, but fine.`,
             nope:  () => `Bro. I'm not paying for these. No way.` } },
  { name: 'Level 3', shoe: {name: 'Black & Red Highs', paid: 220, value: 340, kicks: 'j'}, theme: 'beach', buyer: 'Arnold', rig: 'ar', standing: ['ar_full', 'ar_fullB'], standH: 185, faces: 'AR', faceX: 0.7, faceS: 0.9, faceDY: 0.1,   // Justin (rig 'ju', faces 'JU') is stored, ready for another level
    dist: 16000, time: 140, craters: [2400, 5300, 8200, 11100, 14000], brushes: [3900, 7000, 10200, 13300],
    lines: { hello: "Finally! You got the heat?",
             great: p => `Ohhh these are crispy! Run it.`,
             meh:   p => `These been through it, bro. I ain't happy about it.`,
             nope:  () => `Get those outta my face. I'm good.` } },
  { name: 'Tutorial', tutorial: true, theme: 'river',   /* 'office' = the stored Gray Office tutorial */ shoe: {name: 'White & Orange Lows', paid: 180, value: 280, kicks: 'k'}, buyer: '', dist: 5200, time: 999, craters: [], brushes: [],
    lines: {hello: '', great: () => '', meh: () => '', nope: () => ''} },
  { name: 'Thrift', theme: 'thrift', shoe: {name: 'Navy & Gold Runners', paid: 150, value: 240, kicks: 'm'}, buyer: 'Justin', rig: 'ju', faces: 'JU', faceX: 0.7, faceS: 0.88, faceDY: 0.02, standing: ['ju_fullA', 'ju_fullB'], standH: 193,
    dist: 14000, time: 125, craters: [2400, 4900, 7560, 10500], brushes: [4100, 7300, 10600],
    lines: { hello: "Took you long enough. Lemme see.",
             great: p => `Oh these are MINT. Done deal.`,
             meh:   p => `Eh... they've seen some things. Not thrilled, but fine.`,
             nope:  () => `Bro. I'm not paying for these. No way.` } },   /* Justin is the stand-in buyer here */
  { name: 'Riverwalk', theme: 'river', shoe: {name: 'White & Orange Lows', paid: 180, value: 280, kicks: 'k'}, buyer: 'Ian', standing: ['ia_full', 'ia_full2'], standH: 192, faces: 'IA', splitUp: 0.09, splitPre: true, faceX: 0.7, faceS: 0.9, faceDY: 0.1,   /* Ian: close-ups IA1-IA8, looks camera/shoes back and forth (IA6/IA8) */
    dist: 12000, time: 110, craters: [2600, 5800, 9000], brushes: [4600, 8300],
    lines: { hello: "Yooo, you made it! Lemme see 'em.",
             great: p => `Sheesh, these are FRESH! Easy yes.`,
             meh:   p => `Hmm... they got some wear on 'em. Could be better.`,
             nope:  () => `Nah bro. I can't do these. Hard pass.` } },
  { name: 'Busch', theme: 'busch', shoe: {name: 'White & Orange Lows', paid: 180, value: 280, kicks: 'k'}, buyer: 'Ian', standing: ['ia_full', 'ia_full2'], standH: 192, faces: 'IA', splitUp: 0.09, splitPre: true, faceX: 0.7, faceS: 0.9, faceDY: 0.1,   /* Ian: close-ups IA1-IA8, looks camera/shoes back and forth (IA6/IA8) */
    dist: 12000, time: 110, craters: [2800, 6200, 9400], brushes: [4800, 8000],
    lines: { hello: "Yooo, you made it! Lemme see 'em.",
             great: p => `Sheesh, these are FRESH! Easy yes.`,
             meh:   p => `Hmm... they got some wear on 'em. Could be better.`,
             nope:  () => `Nah bro. I can't do these. Hard pass.` } },
  { name: 'Raymond James', shoe: {name: 'Black & Red Highs', paid: 220, value: 340, kicks: 'j'}, theme: 'stadium', buyer: 'Arnold', rig: 'ar', standing: ['ar_full', 'ar_fullB'], standH: 185, faces: 'AR', faceX: 0.7, faceS: 0.9, faceDY: 0.1,   /* Arnold is the stand-in buyer here */
    dist: 15000, time: 130, craters: [2800, 5300, 8060, 11200], brushes: [4000, 7600, 11200],
    lines: { hello: "Finally! You got the heat?",
             great: p => `Ohhh these are crispy! Run it.`,
             meh:   p => `These been through it, bro. I ain't happy about it.`,
             nope:  () => `Get those outta my face. I'm good.` } },
  { name: 'Boss Battle', theme: 'office', boss: true, shoe: {name: 'White & Orange Lows', paid: 180, value: 280, kicks: 'k'}, buyer: '', dist: 1300, time: 999, craters: [], brushes: [],
    lines: {hello: '', great: () => '', meh: () => '', nope: () => ''} },
];
// each level's look: background layers, what's under the sidewalk, crater art, and a tint for shared art
const THEMES = {
  stadium: {lcr: 'dlc', layers: [{k: 's_sky', speed: 0.03, y: 0, sky: true, skyBot: 300, skyTop: 'rgb(20,120,235)'}, {k: 's_pano', fixed: true, pan: true, y: -152, live: 'stadium'},
                     {k: 's_crowd', speed: 0.8, y: 208, wave: true}, {k: 's_floor', speed: 1.0, y: 306}, {k: 's_rail', speed: 1.0, y: 216}, {overK: 's_over'}, {props: true, speed: 1.0, base: 336}],
          road: 's_floor', roadY: 880, fore: false, rim: {k: 's_rim', w: 869, h: 236, y: 352, band: 40, pad: 40},
          edge: {w: 451, h: 451, top: 350, lip: 321, lipR: 130, fade: 4, k: 's_edgeL', kR: 's_edgeR', grid: 0, holeL: 321, holeR: 130},
          tint: 'none', platLow: true, zoom: 0.78, overL: 's_over', pillar: 's_col', pel: true, slab: {sl_long: 's_slL', sl1: 's_sl1', sl2: 's_sl2', cr1: 's_cr1', cr2: 's_cr2', cr3: 's_cr3'}, hoop: 's_hoop', hoopCfg: {h: 104, dy: -350, rim: 0.52, net: 1.0, nw: 0.36, pillar: true}, propDY: {s_fan0: -13, s_fan5: -20}, propSP: 330, propJit: true, propShadow: true,
          props: ['s_fan0', 's_cart', 's_fan2', 's_trash', 's_fan1', 's_col', 's_fan3', 's_cooler', 's_fan4', 's_merch', 's_fan5', 's_rope', 's_fan0', 's_hat', 's_fan3', 's_col', 's_fan2', 's_trash']},
  thrift: {lcr: 'tlc', layers: [{topFill: 'rgb(88,92,119)', y: -272}, {ceilK: 't_ceil', y: -272}, {k: 't_wall', speed: 0.08, y: -272}, {fill: 'rgb(170,155,149)', y: 660}, {k: 't_floor', speed: 1.0, y: 234}, {k: 't_far', speed: 0.32, y: -60},
                    {lineup: ['t_jackets', 't_pants', 't_books1', 't_elec1', 't_shirts', 't_books2', 't_elec2'], speed: 1.0, base: 322, gap: 46, shade: {"t_jackets":{"feet":[[0,16],[259,275],[519,535]],"gap":20,"rack":true},"t_pants":{"feet":[[0,16],[259,276],[519,536]],"gap":19,"rack":true},"t_books1":{"feet":[[0,9],[24,31],[315,321],[336,345]],"gap":10,"rack":false},"t_elec1":{"feet":[[0,9],[24,31],[316,323],[338,347]],"gap":8,"rack":false},"t_shirts":{"feet":[[0,16],[259,275],[519,535]],"gap":16,"rack":true},"t_books2":{"feet":[[0,9],[24,31],[316,322],[337,346]],"gap":10,"rack":false},"t_elec2":{"feet":[[0,9],[24,31],[316,323],[338,347]],"gap":8,"rack":false}}}, {props: true, speed: 1.0, base: 352}],
          road: 't_floor', roadY: 900, fore: false, rim: {k: 't_rim', w: 869, h: 212, y: 352, band: 40, pad: 40},
          edge: {w: 451, h: 451, top: 350, lip: 341, lipR: 110, fade: 4, k: 't_edgeL', kR: 't_edgeR', grid: 0, holeL: 300, holeR: 151},
          tint: 'none', platLow: true, zoom: 0.78, imps: true, slab: {sl_long: 't_slL', sl1: 't_sl1', sl2: 't_sl2', cr1: 't_cr1', cr2: 't_cr2', cr3: 't_cr3'}, hoop: 't_hoop', hoopCfg: {h: 196, dy: -22, rim: 0.29, net: 0.48, nw: 0.2}, propSP: 470, propJit: true, propShadow: true,
          props: ['tp_round', 'tp_manq', 'tp_cart', 'tp_hats', 'tp_shoes', 'tp_manq_lean', 'tp_table', 'tp_bin', 'tp_manq_torso', 'tp_round', 'tp_manq_legs', 'tp_shoes', 'tp_manq_1leg', 'tp_cart']},
  busch: {lcr: 'bulc', slab: {sl_long: 'bu_slL', sl1: 'bu_sl1', sl2: 'bu_sl1', cr1: 'bu_sl1', cr2: 'bu_cr2', cr3: 'bu_cr3'},   /* Busch (Nov 21): Naje runs along the top of the palace's pink perimeter wall; trees and construction behind, the coaster skyline far back, the palace once along the way */
          layers: [{k: 'bu_sky', speed: 0.04, y: 0, sky: true, skyBot: 215, skyTop: 'rgb(72,155,229)', sw: 1500, skyH: 560}, {park: 'bu_far', base: 186, scale: 0.6}, {birds: 1, speed: 0.05}, {k: 'bu_haze', speed: 0.1, y: 6}, {k: 'bu_trees3', speed: 0.15, y: 4}, {k: 'bu_trees2', speed: 0.18, y: 36}, {k: 'bu_trees', speed: 0.22, y: 72}, {gir: 1, speed: 0.34}, {crane: 1, speed: 0.35, at: [2530, 4726], base: 252, h: 190}, {k: 'bu_mid', speed: 0.35, y: 35}, {sign: 'bu_sign', speed: 0.9, at: 0, h: 240, top: 8, base: 380}, {k: 'bu_wall', speed: 1.0, y: 273}],
          road: 'bu_base', roadY: 273 + 507 - 2, fore: false, pit: 'bu_pit', rim: {k: 'bu_rim', w: 698, h: 246, y: 352, cut: 16, band: 58, pad: 40},
          edge: {w: 560, h: 451, top: 350, lip: 300, lipR: 262, fade: 4, k: 'bu_edgeL', kR: 'bu_edgeR', grid: 0, holeL: 270, holeR: 300},
          tint: 'none', platLow: true, zoom: 0.78, hoop: 'r_hoop', hoopCfg: {h: 270, dy: -58, rim: 0.36, net: 0.58, nw: 0.3}, imps: true},
  river: {lcr: 'rlc', slab: {sl_long: 'r_slL', sl1: 'r_sl1', sl2: 'r_sl2', cr1: 'r_sl1', cr2: 'r_cr2', cr3: 'r_cr3'}, layers: [{k: 'r_sky', speed: 0.04, y: 0, sky: true, skyBot: 205, skyTop: 'rgb(104,161,247)', sw: 'fit', topFromArt: true}, {k: 'r_water', speed: 0.12, y: 196}, {k: 'r_pano', speed: 0.3, y: -96},
                   {k: 'r_pave', speed: 1.0, y: 296}, {k: 'r_rail', speed: 1.0, y: 235}, {props: true, speed: 1.0, base: 314}],
          road: 'r_paveB', roadY: 296 + 617 - 2, fore: false, rim: {k: 'r_rim', w: 1875, h: 248, y: 352, cut: 16, band: 40, pad: 40},   /* cut: the real floor runs down to the lip's broken front edge */
          edge: {w: 451, h: 451, top: 350, lip: 249, lipR: 196, fade: 4, k: 'r_edgeL', kR: 'r_edgeR', grid: 0, holeL: 248, holeR: 197},
          tint: 'none', platLow: true, zoom: 0.78, hoop: 'r_hoop', hoopCfg: {h: 270, dy: -58, rim: 0.36, net: 0.58, nw: 0.3}, propSP: 420, propJit: true, imps: true, propDY: {r_palm: 14, r_bench: 12, r_trash: 12}, statues: ['r_bust0', 'r_bust1', 'r_bust2', 'r_bust3'], props: ['r_lamp', 'r_bench', 'r_lamp', 'r_palm', 'r_trash', 'r_lamp', 'r_rack', 'r_palm']},
  day:   {layers: [{k: 'sky', speed: 0.05, y: 0, sky: true, keep: true}, {wires: {sp: 620, speed: 0.42, top: 96, base: 250, w: 3, arm: 15, sag: 13, col: '#3b2230'}}, {wires: {sp: 780, speed: 0.5, top: 20, base: 250, w: 5, arm: 24, sag: 24, col: '#2a1622', ph: 300}}, {k: 'far', speed: 0.3, y: -150}, {k: 'c_oldmid', speed: 0.6, y: -150}, {critters: {keys: ['c_cat1', 'c_cat2', 'c_cat3'], speed: 0.6, base: 345, sp: 760, sc: 0.8, ph: 300}}, {roadUnder: true}, {k: 'ground', speed: 1.0, y: -38}], roadBirds: {keys: ['c_crane3', 'c_gator1', 'c_crane2', 'c_gator2', 'c_crane1', 'c_gator3'], speed: 1.0, base: 528, sp: 1100, sc: 1.15, clear: 560}, road: 'road', roadY: 440, fore: true, foreY: 22, zoom: 0.78, edge: {w: 470, h: 470, top: 333.1, lip: 380.6, fade: 262, k: 'edge', lipR: null, kR: null, grid: 0, holeL: null, holeR: null}, tint: 'none', platLow: true},
  beach: {layers: [{k: 'b_sky', speed: 0.05, y: 0, sky: true}, {k: 'b_ocean', speed: 0.12, y: -59.6}, {k: 'b_city', fixed: true, y: 104.33, drift: [0.2, 0.9]}, {k: 'b_sand', speed: 0.3, y: -61}, {k: 'b_dunes', speed: 0.62, y: -68}, {k: 'b_walk', speed: 1.0, y: 46.4}],
          road: 'b_road', roadY: 588, roadH: 45, zoom: 0.78, fore: false, rim: {k: 'b_rim', w: 1086, h: 203, y: 363, band: 28, pad: 70}, platLow: true, hoop: 'b_hoop',
          edge: {w: 937, h: 706, top: 175.99, lip: 841.8, lipR: 95.2, fade: 4, k: 'b_edgeL', kR: 'b_edgeR', grid: 0, holeL: 716.75, holeR: 220.25}, tint: 'none'},
  night: {layers: [{k: 'l2_sky', speed: 0.05, y: 0, sky: true, stars: true}, {k: 'l2_city', speed: 0.14, y: -185, twinkle: true}, {haze: [-60, 90, 'rgba(20,26,60,0)', 'rgba(28,34,72,.72)']}, {k: 'l2_palms', speed: 0.42, y: -195}, {k: 'l2_shops2', speed: 0.6, y: -149, neon: [['neon_cigars', 259], ['neon_tattoo', 682], ['neon_lofts', 862], ['neon_cafe', 1066], ['neon_bar', 1271]]}, {pavers: 'l2_walk', speed: 0.6, y0: 285, y1: 367}, {pave: [285, 297, 'rgba(30,24,40,.7)', 'rgba(30,24,40,0)']}, {props: true, speed: 0.6, base: 306}, {k: 'l2_ground', speed: 1.0, y: 108.26}], topLine: 361.5, chickens: true, crowd: ['crowd1', 'crowd5', 'crowd2', 'crowd6', 'crowd3', 'crowd7', 'crowd4', 'crowd8'], props: ['yb_lamp', 'yb_trash', 'yb_bench', 'yb_lamp', 'yb_rack', 'yb_lamp', 'yb_trash', 'yb_lamp'],
          road: 'l2_brick', roadY: 444.99, zoom: 0.78, roadH: 41.606, fore: false, rim: {k: 'l2_rim', w: 1086, h: 203, y: 363, band: 28, pad: 70}, bricks3d: true, platLow: true, pit: 'l2_pit', hoop: 'l2_hoop', slab: {sl_long: 'nL', sl1: 'n1', sl2: 'n1', cr1: 'nc1', cr2: 'nc2', cr3: 'nc3'}, edge: {w: 602.45, h: 687.88, top: 108.26, lip: 545.92, lipR: 56.53, fade: 4, k: 'l2_edgeL', kR: 'l2_edgeR', grid: 200.8175, holeL: null, holeR: null}, tint: 'brightness(.62) saturate(.8) hue-rotate(-14deg)'},
};
/* STORED: Gray Office (old tutorial look). Set the tutorial's theme back to 'office' to use it. */
THEMES.office = Object.assign({}, THEMES.day, {office: true, road: 'o_grassB', roadY: 852, fore: false,
  propSP: 560, propJit: true, props: ['o_plant', 'o_trash', 'o_plant', 'o_cooler', 'o_plant', 'o_trash', 'o_plant', 'o_trash', 'o_plant', 'o_wet', 'o_plant', 'o_trash']});   // tutorial: back wall now, cubicles/floor/props as they arrive
/* TOD-MANIFEST (generated) */ const TODF = {'stadium':{'s_cart_M':'assets/tod2/s_cart_M.webp','s_cart_N':'assets/tod2/s_cart_N.webp','s_cart_S':'assets/tod2/s_cart_S.webp','s_col_M':'assets/tod2/s_col_M.webp','s_col_N':'assets/tod2/s_col_N.webp','s_col_S':'assets/tod2/s_col_S.webp','s_cooler_M':'assets/tod2/s_cooler_M.webp','s_cooler_N':'assets/tod2/s_cooler_N.webp','s_cooler_S':'assets/tod2/s_cooler_S.webp','s_crowd_M':'assets/tod2/s_crowd_M.webp','s_crowd_N':'assets/tod2/s_crowd_N.webp','s_crowd_S':'assets/tod2/s_crowd_S.webp','s_fan0_M':'assets/tod2/s_fan0_M.webp','s_fan0_N':'assets/tod2/s_fan0_N.webp','s_fan0_S':'assets/tod2/s_fan0_S.webp','s_fan1_M':'assets/tod2/s_fan1_M.webp','s_fan1_N':'assets/tod2/s_fan1_N.webp','s_fan1_S':'assets/tod2/s_fan1_S.webp','s_fan2_M':'assets/tod2/s_fan2_M.webp','s_fan2_N':'assets/tod2/s_fan2_N.webp','s_fan2_S':'assets/tod2/s_fan2_S.webp','s_fan3_M':'assets/tod2/s_fan3_M.webp','s_fan3_N':'assets/tod2/s_fan3_N.webp','s_fan3_S':'assets/tod2/s_fan3_S.webp','s_fan4_M':'assets/tod2/s_fan4_M.webp','s_fan4_N':'assets/tod2/s_fan4_N.webp','s_fan4_S':'assets/tod2/s_fan4_S.webp','s_fan5_M':'assets/tod2/s_fan5_M.webp','s_fan5_N':'assets/tod2/s_fan5_N.webp','s_fan5_S':'assets/tod2/s_fan5_S.webp','s_floor_M':'assets/tod2/s_floor_M.webp','s_floor_N':'assets/tod2/s_floor_N.webp','s_floor_S':'assets/tod2/s_floor_S.webp','s_hat_M':'assets/tod2/s_hat_M.webp','s_hat_N':'assets/tod2/s_hat_N.webp','s_hat_S':'assets/tod2/s_hat_S.webp','s_merch_M':'assets/tod2/s_merch_M.webp','s_merch_N':'assets/tod2/s_merch_N.webp','s_merch_S':'assets/tod2/s_merch_S.webp','s_over_M':'assets/tod2/s_over_M.webp','s_over_N':'assets/tod2/s_over_N.webp','s_over_S':'assets/tod2/s_over_S.webp','s_pano_M':'assets/tod2/s_pano_M.webp','s_pano_N':'assets/tod2/s_pano_N.webp','s_pano_S':'assets/tod2/s_pano_S.webp','s_rail_M':'assets/tod2/s_rail_M.webp','s_rail_N':'assets/tod2/s_rail_N.webp','s_rail_S':'assets/tod2/s_rail_S.webp','s_rope_M':'assets/tod2/s_rope_M.webp','s_rope_N':'assets/tod2/s_rope_N.webp','s_rope_S':'assets/tod2/s_rope_S.webp','s_trash_M':'assets/tod2/s_trash_M.webp','s_trash_N':'assets/tod2/s_trash_N.webp','s_trash_S':'assets/tod2/s_trash_S.webp','s_sky_M':'assets/tod/s_sky_M.webp','s_sky_N':'assets/tod/s_sky_N.webp','s_sky_S':'assets/tod/s_sky_S.webp'},'night':{'chk0_M':'assets/tod2/chk0_M.webp','chk0_S':'assets/tod2/chk0_S.webp','chk1_M':'assets/tod2/chk1_M.webp','chk1_S':'assets/tod2/chk1_S.webp','chk2_M':'assets/tod2/chk2_M.webp','chk2_S':'assets/tod2/chk2_S.webp','chk3_M':'assets/tod2/chk3_M.webp','chk3_S':'assets/tod2/chk3_S.webp','chk4_M':'assets/tod2/chk4_M.webp','chk4_S':'assets/tod2/chk4_S.webp','chk5_M':'assets/tod2/chk5_M.webp','chk5_S':'assets/tod2/chk5_S.webp','crowd1_M':'assets/tod2/crowd1_M.webp','crowd1_S':'assets/tod2/crowd1_S.webp','crowd2_M':'assets/tod2/crowd2_M.webp','crowd2_S':'assets/tod2/crowd2_S.webp','crowd3_M':'assets/tod2/crowd3_M.webp','crowd3_S':'assets/tod2/crowd3_S.webp','crowd4_M':'assets/tod2/crowd4_M.webp','crowd4_S':'assets/tod2/crowd4_S.webp','crowd5_M':'assets/tod2/crowd5_M.webp','crowd5_S':'assets/tod2/crowd5_S.webp','crowd6_M':'assets/tod2/crowd6_M.webp','crowd6_S':'assets/tod2/crowd6_S.webp','crowd7_M':'assets/tod2/crowd7_M.webp','crowd7_S':'assets/tod2/crowd7_S.webp','crowd8_M':'assets/tod2/crowd8_M.webp','crowd8_S':'assets/tod2/crowd8_S.webp','l2_brick_M':'assets/tod2/l2_brick_M.webp','l2_brick_S':'assets/tod2/l2_brick_S.webp','l2_city_M':'assets/tod2/l2_city_M.webp','l2_city_S':'assets/tod2/l2_city_S.webp','l2_ground_M':'assets/tod2/l2_ground_M.webp','l2_ground_S':'assets/tod2/l2_ground_S.webp','l2_palms_M':'assets/tod2/l2_palms_M.webp','l2_palms_S':'assets/tod2/l2_palms_S.webp','l2_shops2_M':'assets/tod2/l2_shops2_M.webp','l2_shops2_S':'assets/tod2/l2_shops2_S.webp','l2_walk_M':'assets/tod2/l2_walk_M.webp','l2_walk_S':'assets/tod2/l2_walk_S.webp','yb_bench_M':'assets/tod2/yb_bench_M.webp','yb_bench_S':'assets/tod2/yb_bench_S.webp','yb_lamp_M':'assets/tod2/yb_lamp_M.webp','yb_lamp_S':'assets/tod2/yb_lamp_S.webp','yb_rack_M':'assets/tod2/yb_rack_M.webp','yb_rack_S':'assets/tod2/yb_rack_S.webp','yb_trash_M':'assets/tod2/yb_trash_M.webp','yb_trash_S':'assets/tod2/yb_trash_S.webp','l2_sky_M':'assets/tod/l2_sky_M.webp','l2_sky_N':'assets/tod/l2_sky_N.webp','l2_sky_S':'assets/tod/l2_sky_S.webp'},'beach':{'b_city_M':'assets/tod2/b_city_M.webp','b_city_N':'assets/tod2/b_city_N.webp','b_city_S':'assets/tod2/b_city_S.webp','b_dunes_M':'assets/tod2/b_dunes_M.webp','b_dunes_N':'assets/tod2/b_dunes_N.webp','b_dunes_S':'assets/tod2/b_dunes_S.webp','b_ocean_M':'assets/tod2/b_ocean_M.webp','b_ocean_N':'assets/tod2/b_ocean_N.webp','b_ocean_S':'assets/tod2/b_ocean_S.webp','b_road_M':'assets/tod2/b_road_M.webp','b_road_N':'assets/tod2/b_road_N.webp','b_road_S':'assets/tod2/b_road_S.webp','b_sand_M':'assets/tod2/b_sand_M.webp','b_sand_N':'assets/tod2/b_sand_N.webp','b_sand_S':'assets/tod2/b_sand_S.webp','b_sky_N':'assets/tod2/b_sky_N.webp','b_walk_M':'assets/tod2/b_walk_M.webp','b_walk_N':'assets/tod2/b_walk_N.webp','b_walk_S':'assets/tod2/b_walk_S.webp','b_sky_M':'assets/tod/b_sky_M.webp','b_sky_S':'assets/tod/b_sky_S.webp'},'river':{'r_bench_A':'assets/tod2/r_bench_A.webp','r_bench_N':'assets/tod2/r_bench_N.webp','r_bench_S':'assets/tod2/r_bench_S.webp','r_bust0_A':'assets/tod2/r_bust0_A.webp','r_bust0_N':'assets/tod2/r_bust0_N.webp','r_bust0_S':'assets/tod2/r_bust0_S.webp','r_bust1_A':'assets/tod2/r_bust1_A.webp','r_bust1_N':'assets/tod2/r_bust1_N.webp','r_bust1_S':'assets/tod2/r_bust1_S.webp','r_bust2_A':'assets/tod2/r_bust2_A.webp','r_bust2_N':'assets/tod2/r_bust2_N.webp','r_bust2_S':'assets/tod2/r_bust2_S.webp','r_bust3_A':'assets/tod2/r_bust3_A.webp','r_bust3_N':'assets/tod2/r_bust3_N.webp','r_bust3_S':'assets/tod2/r_bust3_S.webp','r_lamp_A':'assets/tod2/r_lamp_A.webp','r_lamp_N':'assets/tod2/r_lamp_N.webp','r_lamp_S':'assets/tod2/r_lamp_S.webp','r_palm_A':'assets/tod2/r_palm_A.webp','r_palm_N':'assets/tod2/r_palm_N.webp','r_palm_S':'assets/tod2/r_palm_S.webp','r_pano_A':'assets/tod2/r_pano_A.webp','r_pano_N':'assets/tod2/r_pano_N.webp','r_pano_S':'assets/tod2/r_pano_S.webp','r_paveB_A':'assets/tod2/r_paveB_A.webp','r_paveB_N':'assets/tod2/r_paveB_N.webp','r_paveB_S':'assets/tod2/r_paveB_S.webp','r_pave_A':'assets/tod2/r_pave_A.webp','r_pave_N':'assets/tod2/r_pave_N.webp','r_pave_S':'assets/tod2/r_pave_S.webp','r_rack_A':'assets/tod2/r_rack_A.webp','r_rack_N':'assets/tod2/r_rack_N.webp','r_rack_S':'assets/tod2/r_rack_S.webp','r_rail_A':'assets/tod2/r_rail_A.webp','r_rail_N':'assets/tod2/r_rail_N.webp','r_rail_S':'assets/tod2/r_rail_S.webp','r_sky_A':'assets/tod2/r_sky_A.webp','r_sky_N':'assets/tod2/r_sky_N.webp','r_sky_S':'assets/tod2/r_sky_S.webp','r_trash_A':'assets/tod2/r_trash_A.webp','r_trash_N':'assets/tod2/r_trash_N.webp','r_trash_S':'assets/tod2/r_trash_S.webp','r_water_A':'assets/tod2/r_water_A.webp','r_water_N':'assets/tod2/r_water_N.webp','r_water_S':'assets/tod2/r_water_S.webp'}};
const TOD_TOP = {'sky_M': 'rgb(110,129,164)', 's_sky_M': 'rgb(109,164,253)', 's_sky_N': 'rgb(0,8,58)', 's_sky_S': 'rgb(61,30,112)', 'l2_sky_M': 'rgb(133,179,253)', 'l2_sky_N': 'rgb(1,15,70)', 'l2_sky_S': 'rgb(80,31,140)', 'b_sky_N': 'rgb(1,17,54)', 'b_sky_M': 'rgb(111,163,253)', 'b_sky_S': 'rgb(81,24,130)', 'r_sky_A': 'rgb(28,128,246)', 'r_sky_N': 'rgb(0,8,58)', 'r_sky_S': 'rgb(80,31,140)'};
const TOD_NEW = ['beach', 'night', 'river', 'stadium'];

const TOD_GRADE = {'stadium':{'full':['s_slL','s_edgeL','s_edgeR','s_rim','s_sl1','s_sl2','s_cr1','s_cr2','s_cr3','s_hoop'],'soft':['dlc1','dlc2','dlc3','dlc4','dlc5','s_edgeL_g','s_edgeR_g'],'t':{'M':[[163.19,163.14,163.18],[0.573,0.554,0.625],[83.68,99.61,127.34]],'S':[[163.19,163.14,163.18],[1.247,1.251,0.56],[158.42,115.96,125.6]],'N':[[163.19,163.14,163.18],[0.556,0.557,0.557],[46.52,57.83,85.75]]}},'night':{'full':['l2_rim','n1','nc1','nc2','nc3','nL','l2_edgeL','l2_edgeR','l2_edgeL3','l2_edgeR3','l2_pit','l2_hoop','sign2'],'soft':['l2_edgeL_g','l2_edgeR_g','l2_edgeL3_g','l2_edgeR3_g','l2_pit_g'],'t':{'M':[[87.34,45.0,50.96],[0.885,1.019,1.018],[83.13,62.99,78.61]],'S':[[87.34,45.0,50.96],[1.133,1.213,1.137],[131.94,52.67,62.14]]}},'beach':{'full':['b_edgeL','b_edgeR','b_rim','b_hoop','sign3','sl1','sl2','cr1','cr2','cr3','sl_long'],'soft':['b_edgeL_g','b_edgeR_g'],'t':{'M':[[144.87,125.47,117.68],[0.65,0.667,0.682],[108.0,113.23,142.27]],'S':[[144.87,125.47,117.68],[1.201,1.218,1.046],[151.09,94.64,89.54]],'N':[[144.87,125.47,117.68],[0.703,0.765,0.803],[36.08,54.51,83.66]]}},'river':{'full':['r_edgeL','r_edgeR','r_rim','r_sl1','r_sl2','r_slL','r_cr2','r_cr3','r_hoop','r_tide'],'soft':['rlc1','rlc2','rlc3','rlc4','r_edgeL_g','r_edgeR_g','r_rim_g'],'t':{'A':[[134.23,138.22,153.38],[1.246,1.251,0.792],[124.94,135.4,152.45]],'S':[[134.23,138.22,153.38],[1.249,1.249,0.598],[139.97,108.33,118.22]],'N':[[134.23,138.22,153.38],[1.24,0.885,0.81],[29.08,43.37,63.23]]}}};
/* /TOD-MANIFEST */
/* Chapel (Nov 17): the original sunset art, relit for morning and night. Only the skies are new pictures; everything else is the same art recoloured */
TODF.busch = {bu_sky_M: 'assets/bu_sky_M.webp', bu_sky_S: 'assets/tod2/r_sky_S.webp', bu_sky_N: 'assets/tod2/r_sky_N.webp'};   /* Busch borrows the Riverwalk skies (same city, same sky); everything else is the afternoon art relit */
TOD_GRADE.busch = {full: ['bu_crM', 'bu_crJ', 'bu_crH', 'bu_sign', 'bu_gir1', 'bu_gir2', 'bu_gir3', 'bu_gir4', 'bu_far', 'bu_haze', 'bu_trees4', 'bu_trees3', 'bu_trees2', 'bu_trees', 'bu_mid', 'bu_pal', 'bu_wall', 'bu_base', 'bu_edgeL', 'bu_edgeR', 'bu_slL', 'bu_sl1', 'bu_cr2', 'bu_cr3', 'bu_rim', 'bu_pit', 'r_hoop', 'sk_rail_busch2'], soft: ['bulc1', 'bulc2', 'bulc3', 'bulc4'],
  over: {M: {keys: ['bu_wall', 'bu_edgeL', 'bu_edgeR', 'bu_rim', 'bu_slL', 'bu_sl1', 'bu_cr2', 'bu_cr3', 'bu_pit'], t: [[202, 116, 98], [0.55, 0.66, 0.86], [108, 82, 92]]}},   /* dawn: the pink wall sits in cool shadow, dusky mauve */
  t: {M: [[123.3, 121.4, 74.5], [0.72, 0.74, 0.86], [92, 90, 86]], S: [[123.3, 121.4, 74.5], [0.814, 0.663, 0.606], [136.6, 81.1, 65.0]], N: [[123.3, 121.4, 74.5], [0.5, 0.518, 0.453], [27.5, 40.0, 50.4]]}};
TODF.day = {sky_M: 'assets/tod2/c_sky_M.webp', sky_N: 'assets/tod2/c_sky_N.webp', c_oldmid_M: 'assets/tod2/c_oldmid_M.webp', c_oldmid_N: 'assets/tod2/c_oldmid_N.webp'};   /* Nov 27: Chapel houses repainted for dawn + night (Florida stucco homes, wide cypress pond) */
TOD_GRADE.day = {full: ['far', 'fore', 'c_oldmid', 'ground', 'road', 'edge', 'sl1', 'sl2', 'sl_long', 'cr1', 'cr2', 'cr3', 'slc1', 'slc2', 'slc3', 'slc4', 'slc5', 'bp1', 'sign1', 'c_cat1', 'c_cat2', 'c_cat3', 'c_crane1', 'c_crane2', 'c_crane3', 'c_gator1', 'c_gator2', 'c_gator3'], soft: ['dlc1', 'dlc2', 'dlc3', 'dlc4', 'dlc5'],
  t: {M: [[125.4, 97.3, 68.6], [0.8, 0.84, 0.98], [116, 118, 134]], N: [[125.4, 97.3, 68.6], [0.42, 0.5, 0.75], [26, 33, 58]]}};
/* ---- time of day: Ybor, St Pete and the Stadium each come in morning / afternoon / sunset / night.
   Every time has its own copy of the art (same names + _M/_A/_S/_N); picking a time just swaps which picture each name points at,
   then nudges where the new strips sit (they're shaped a little differently from the old ones). ---- */
const TOD_LABEL = {M: 'Morning', A: 'Afternoon', S: 'Sunset', N: 'Night'}, TOD_ICON = {M: '🌅', A: '☀️', S: '🌇', N: '🌙'};
const TOD_SETS = {busch: {times: 'MASN', def: 'A'}, day: {times: 'MSN', def: 'S'}, stadium: {times: 'MASN', def: 'A'}, river: {times: 'MASN', def: 'M'}, beach: {times: 'MASN', def: 'A'}, night: {times: 'MSN', def: 'N'}};
let TOD_PICK = null, TOD_NOW = null;          // the time picked on the menu / the time the current level is showing
const TOD_HD = {r_pano_A: 2, r_pano_S: 2, r_pano_N: 2};   /* skies stay unsharpened (user's call, Nov 23) */   /* Nov 23: art stored at 2 pixels per world unit (sharp on a phone) */
const TOD_IMG = {}, IMG0 = {};                 // loaded time-of-day pictures / the regular pictures they temporarily replace
/* Nov 27: CHAPEL NIGHT SKY N2. The code (CNS, cnsPrep, cnsDraw, CNS_STARS_N2) lives in js/chapel_night_sky.js; the picture is assets/tod2/c_sky_N2.webp (asset pack 8). Both load once, then CHAPEL_N2 = cnsPrep(picture, CNS_STARS_N2). */
/* Chapel night sky (Nov 27): a painted sky picture plus crisp stars drawn in code, so they stay sharp at any zoom and twinkle.
   The picture covers world y CNS.TOP .. CNS.BOT, tall enough for the furthest pull-back (boss chase 0.52, bounce 0.6) with room to spare.
   cnsPrep(img, stars) once; cnsDraw(ctx, sky, ox, viewW, viewTop, t, ppw) every frame with the world transform already set.
     ox      = camera x * layer speed (the sky scrolls at 0.05 like before)
     viewW   = visible world width;  viewTop = world y of the top of the screen (-topPad)
     t       = seconds;  ppw = device pixels per world pixel (canvas scale), so stars keep a fixed on-screen size */
const CNS = {TOP: -830, BOT: 410};
function cnsPrep(img, stars){
  const spr = {};
  for (const [k, c] of [['w', '255,255,255'], ['b', '200,220,255'], ['y', '255,226,190']]) {
    const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.12, `rgba(${c},0.95)`); gr.addColorStop(0.3, `rgba(${c},0.35)`); gr.addColorStop(0.6, `rgba(${c},0.08)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); spr[k] = s; }
  const S = stars.map(([x, y, amp, r, g, b], i) => { const h = n => { const v = Math.sin(i*12.9898 + n*78.233)*43758.5453; return v - Math.floor(v); };
    const k = b > r + 0.04 ? 'b' : r > b + 0.06 ? 'y' : 'w';
    return {x, y, k, rd: Math.min(2.4, 0.55 + Math.sqrt(amp)*0.13), a: Math.min(1, 0.22 + amp/140), glow: amp > 70,
      tw: h(1) < 0.75, sp: 0.9 + h(2)*2.6, ph: h(3)*6.283, sp2: 2.3 + h(4)*3.1, dep: 0.25 + h(5)*0.35}; });
  let top = null; try { const c = document.createElement('canvas'); c.width = 32; c.height = 1; const g = c.getContext('2d'); g.drawImage(img, 0, 0, img.width, 2, 0, 0, 32, 1);
    const p = g.getImageData(0, 0, 32, 1).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < 32; i++) { r += p[i*4]; gg += p[i*4+1]; b += p[i*4+2]; } top = `rgb(${r/32|0},${gg/32|0},${b/32|0})`; } catch (e) {}
  return {img, S, spr, top};
}
function cnsDraw(ctx, sky, ox, viewW, viewTop, t, ppw){
  const H = CNS.BOT - CNS.TOP, ws = sky.img.width*H/sky.img.height;
  if (viewTop < CNS.TOP && sky.top) { ctx.fillStyle = sky.top; ctx.fillRect(0, viewTop - 2, viewW, CNS.TOP - viewTop + 4); }   /* (only past the furthest zoom it was built for) */
  let x0 = -(ox % ws); if (x0 > 0) x0 -= ws;
  for (let x = x0; x < viewW; x += ws) ctx.drawImage(sky.img, Math.floor(x), CNS.TOP, Math.ceil(ws) + 1, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const u = 1/ppw;
  for (let x = x0; x < viewW; x += ws) for (const s of sky.S) {
    const sx = x + s.x*ws; if (sx < -8*u || sx > viewW + 8*u) continue;
    const sy = CNS.TOP + s.y*H; if (sy < viewTop - 8*u) continue;
    let a = s.a; if (s.tw) { const w = 0.5 + 0.5*Math.sin(t*s.sp + s.ph)*Math.sin(t*s.sp2*0.37 + s.ph*1.7); a *= 1 - s.dep*w; }
    const r = s.rd*u*(s.glow ? 1 + 0.12*Math.sin(t*s.sp2 + s.ph) : 1);
    ctx.globalAlpha = a; ctx.drawImage(sky.spr[s.k], sx - r*2.2, sy - r*2.2, r*4.4, r*4.4);
    if (s.glow) { ctx.globalAlpha = a*0.35; const R = r*4.2; ctx.drawImage(sky.spr[s.k], sx - R, sy - R, R*2, R*2); } }
  ctx.restore();
}
/* (the artifact's frame only runs inline scripts, so the code lives here; the star list is data, fetched from js/cns_stars.json) */
const ownJson = f => fetch(new URL(f, location.href).pathname + location.search).then(r => { if (!r.ok) throw r.status; return r.json(); });
let CHAPEL_N2 = null, cnsLoading = false, CNS_P = null;
function cnsLoad(){ if (cnsLoading) return CNS_P; cnsLoading = true;
  const pic = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'assets/tod2/c_sky_N2.webp'; });
  return CNS_P = Promise.all([pic, ownJson('js/cns_stars.json')]).then(([i, stars]) => { CHAPEL_N2 = cnsPrep(i, stars); }).catch(() => { cnsLoading = false; }); }
/* Nov 27: SKY PAINTER skies. The shared code (skyxPrep, skyxDraw) is js/sky_painter.js; St Pete's star/moon data (STP_SKY) is js/b_sky_N2_data.js; the pictures are in asset pack 8.
   St Pete night: STP_N2 = skyxPrep({sky, clouds, stars, top, bot, moon}). Riverwalk afternoon: RIV_A2 = skyxPrep({sky, stars: [], top: -830, bot: 205}). Each is built once. */
/* Painted sky + crisp twinkling stars (+ optional sharp moon with its glow, and the painted clouds passing in front of it).
   The picture covers world y top..bot. skyxPrep once; skyxDraw every frame with the world transform set.
     ox = camera x * layer speed;  viewW = visible world width;  viewTop = world y of the screen top (-topPad)
     t = seconds;  ppw = device pixels per world pixel (canvas scale)
   moon: {img, x: 0..1 across one sky tile, wy: world y of its centre, d: world diameter, halo: [[radius in moon radii, [r,g,b]], ...], every: 2}
   It is drawn on every 'every'-th repeat of the sky only, so two moons never share the screen. */
function skyxPrep(o){
  const spr = {};
  for (const [k, c] of [['w', '255,255,255'], ['b', '200,220,255'], ['y', '255,226,190']]) {
    const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.12, `rgba(${c},0.95)`); gr.addColorStop(0.3, `rgba(${c},0.35)`); gr.addColorStop(0.6, `rgba(${c},0.08)`); gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); spr[k] = s; }
  const S = o.stars.map(([x, y, amp, r, g, b], i) => { const h = n => { const v = Math.sin(i*12.9898 + n*78.233)*43758.5453; return v - Math.floor(v); };
    const k = b > r + 0.04 ? 'b' : r > b + 0.06 ? 'y' : 'w';
    return {x, y, k, rd: Math.min(2.4, 0.55 + Math.sqrt(amp)*0.13), a: Math.min(1, 0.22 + amp/140), glow: amp > 70,
      tw: h(1) < 0.75, sp: 0.9 + h(2)*2.6, ph: h(3)*6.283, sp2: 2.3 + h(4)*3.1, dep: 0.25 + h(5)*0.35}; });
  let topC = null; try { const c = document.createElement('canvas'); c.width = 32; c.height = 1; const g = c.getContext('2d'); g.drawImage(o.img, 0, 0, o.img.width, 2, 0, 0, 32, 1);
    const p = g.getImageData(0, 0, 32, 1).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < 32; i++) { r += p[i*4]; gg += p[i*4+1]; b += p[i*4+2]; } topC = `rgb(${r/32|0},${gg/32|0},${b/32|0})`; } catch (e) {}
  return Object.assign({}, o, {S, spr, topC});
}
function skyxDraw(ctx, K, ox, viewW, viewTop, t, ppw){
  const H = K.bot - K.top, ws = K.img.width*H/K.img.height;
  if (viewTop < K.top && K.topC) { ctx.fillStyle = K.topC; ctx.fillRect(0, viewTop - 2, viewW, K.top - viewTop + 4); }
  let x0 = -(ox % ws); if (x0 > 0) x0 -= ws;
  for (let x = x0; x < viewW; x += ws) ctx.drawImage(K.img, Math.floor(x), K.top, Math.ceil(ws) + 1, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const u = 1/ppw;
  for (let x = x0; x < viewW; x += ws) for (const s of K.S) {
    const sx = x + s.x*ws; if (sx < -8*u || sx > viewW + 8*u) continue;
    const sy = K.top + s.y*H; if (sy < viewTop - 8*u) continue;
    let a = s.a; if (s.tw) { const w = 0.5 + 0.5*Math.sin(t*s.sp + s.ph)*Math.sin(t*s.sp2*0.37 + s.ph*1.7); a *= 1 - s.dep*w; }
    const r = s.rd*u*(s.glow ? 1 + 0.12*Math.sin(t*s.sp2 + s.ph) : 1);
    ctx.globalAlpha = a; ctx.drawImage(K.spr[s.k], sx - r*2.2, sy - r*2.2, r*4.4, r*4.4);
    if (s.glow) { ctx.globalAlpha = a*0.35; const R = r*4.2; ctx.drawImage(K.spr[s.k], sx - R, sy - R, R*2, R*2); } }
  ctx.restore();
  const M = K.moon; if (!M) return;
  for (let x = x0; x < viewW; x += ws) { const g = Math.round((ox + x)/ws); if (((g % M.every) + M.every) % M.every) continue;
    const mx = x + M.x*ws, my = M.wy, R = M.d/2, Rh = R*M.halo[M.halo.length - 1][0];
    if (mx + Rh < 0 || mx - Rh > viewW) continue;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(mx, my, R*0.9, mx, my, Rh), last = M.halo[M.halo.length - 1][0];
    for (const [f, [r, g2, b]] of M.halo) gr.addColorStop(Math.max(0, (f*R - R*0.9)/(Rh - R*0.9)), `rgb(${r|0},${g2|0},${b|0})`);
    gr.addColorStop(1, 'rgb(0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(mx - Rh, my - Rh, Rh*2, Rh*2); ctx.restore();
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(M.img, mx - R*M.pad, my - R*M.pad, R*M.pad*2, R*M.pad*2); ctx.restore();   /* the whole moon picture, smoothly scaled */
    if (K.clouds) {   /* the painted clouds pass in front of the moon */
      const k = K.clouds.width/ws, sx0 = (mx - Rh - x)*k, sw = Rh*2*k, sy0 = (my - Rh - K.top)*K.clouds.height/H, sh = Rh*2*K.clouds.height/H;
      ctx.drawImage(K.clouds, sx0, sy0, sw, sh, mx - Rh, my - Rh, Rh*2, Rh*2); } }
}
let STP_N2 = null, RIV_A2 = null, RIV_N2 = null, CHAPEL_S2 = null, STP_S2 = null, RIV_S2 = null, STAD_S2 = null, YBOR_S2 = null, BUSCH_S2 = null, CHAPEL_M2 = null, STP_M2 = null, STP_A2 = null, RIV_M2 = null, STAD_M2 = null, STAD_A2 = null, STAD_N2 = null, YBOR_M2 = null, YBOR_N2 = null, BUSCH_M2 = null, BUSCH_A2 = null, BUSCH_N2 = null; const SKYX_LD = {};   /* + Busch night */
const SKYK = {beach: {M: 'stpM', A: 'stpA', S: 'stpS', N: 'stp'}, river: {M: 'rivM', A: 'riv', S: 'rivS', N: 'rivN'}, day: {M: 'chM', S: 'chS'}, stadium: {M: 'stadM', A: 'stadA', S: 'stadS', N: 'stadN'}, night: {M: 'yborM', N: 'yborN'}, busch: {M: 'buM', A: 'buA', N: 'buN'}};   /* Nov 27: which painted sky each world + time uses; todLoad waits for it, so the old sky never flashes in first */   /* + Busch morning and afternoon (Nov 27) */   /* + Ybor morning and night (Nov 27) */   /* + stadium afternoon and night (Nov 27) */   /* + Riverwalk and stadium mornings (Nov 27) */   /* + St Pete morning and afternoon (Nov 27) */   /* + Busch sunset and Chapel morning (Nov 27) */   /* + Stadium and Ybor sunsets (S2) */   /* + St Pete and Riverwalk sunsets (S2) */   /* Nov 27: + Riverwalk night (N2, subtle stars) and Chapel sunset (S2) */
function stpDark(im){ try { const c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(143,148,173)'; g.fillRect(0, 0, c.width, c.height); return c; } catch (_) { return im; } }   /* Dec 2 (editor version): St Pete night sky darker (about 56% red, 58% green, 68% blue); the moon and stars stay as bright */
function skyxLoad(k){ if (SKYX_LD[k]) return SKYX_LD[k]; SKYX_LD[k] = 1;
  const pic = p => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = p; });
  const job = k === 'stp'
    ? Promise.all([ownJson('js/stp_sky.json'), pic('assets/tod2/b_sky_N2.webp'), pic('assets/tod2/b_moon.webp')]).then(([D, sky, moon]) => { if (window.__NEW) sky = stpDark(sky); STP_N2 = skyxPrep({img: sky, stars: D.stars, top: D.top, bot: D.bot, moon: Object.assign({img: moon}, D.moon)}); })   /* Nov 27: HD sky; the moon sits in clear sky, so no cloud overlay */
    : k === 'rivN' ? Promise.all([ownJson('js/riv_n2.json'), pic('assets/tod2/r_sky_N2.webp')]).then(([D, sky]) => { RIV_N2 = skyxPrep({img: sky, stars: D.stars, top: D.top, bot: D.bot}); })
    /* Dec 1 (test version only): St Pete sunset sky S2b, high sky with lots of far-off puffy clouds sitting low over the Gulf; friends keep b_sky_S2 */
    : k === 'stpS' ? Promise.all([ownJson(window.__NEW ? 'js/stp_s2b.json' : 'js/stp_s2.json'), pic(window.__NEW ? 'assets/tod2/b_sky_S2b.webp' : 'assets/tod2/b_sky_S2.webp')]).then(([D, sky]) => { STP_S2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    /* Dec 1: test version (__DEV) uses the less cloudy Riverwalk sunset C (r_sky_S2c); public keeps r_sky_S2; riv_s2c.json shrinks it (top -400 instead of -830) so the violet top shows on the phone */
    : k === 'rivS' ? Promise.all([ownJson(window.__NEW ? 'js/riv_s2c.json' : 'js/riv_s2.json'), pic(window.__NEW ? 'assets/tod2/r_sky_S2c.webp' : 'assets/tod2/r_sky_S2.webp')]).then(([D, sky]) => { RIV_S2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    : k === 'buN' ? Promise.all([ownJson('js/busch_n2.json'), pic('assets/tod2/bu_sky_N2.webp')]).then(([D, sky]) => { BUSCH_N2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    : k === 'buM' ? Promise.all([ownJson('js/busch_m2.json'), pic('assets/tod2/bu_sky_M2.webp')]).then(([D, sky]) => { BUSCH_M2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'buA' ? Promise.all([ownJson('js/busch_a2.json'), pic('assets/tod2/bu_sky_A2.webp')]).then(([D, sky]) => { BUSCH_A2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'yborM' ? Promise.all([ownJson('js/ybor_m2.json'), pic('assets/tod2/l2_sky_M2.webp')]).then(([D, sky]) => { YBOR_M2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    : k === 'yborN' ? Promise.all([ownJson('js/ybor_n2.json'), pic('assets/tod2/l2_sky_N2.webp')]).then(([D, sky]) => { YBOR_N2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    : k === 'stadA' ? Promise.all([ownJson('js/stad_a2.json'), pic('assets/tod2/s_sky_A2.webp')]).then(([D, sky]) => { STAD_A2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    : k === 'stadN' ? Promise.all([ownJson('js/stad_n2.json'), pic('assets/tod2/s_sky_N2.webp')]).then(([D, sky]) => { STAD_N2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    : k === 'rivM' ? Promise.all([ownJson('js/riv_m2.json'), pic('assets/tod2/r_sky_M2.webp')]).then(([D, sky]) => { RIV_M2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'stadM' ? Promise.all([ownJson('js/stad_m2.json'), pic('assets/tod2/s_sky_M2.webp')]).then(([D, sky]) => { STAD_M2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'stpM' ? Promise.all([ownJson('js/stp_m2.json'), pic('assets/tod2/b_sky_M2.webp')]).then(([D, sky]) => { STP_M2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'stpA' ? Promise.all([ownJson('js/stp_a2.json'), pic('assets/tod2/b_sky_A2.webp')]).then(([D, sky]) => { STP_A2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'buS' ? Promise.all([ownJson('js/busch_s2.json'), pic('assets/tod2/bu_sky_S2.webp')]).then(([D, sky]) => { BUSCH_S2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'chM' ? Promise.all([ownJson('js/chapel_m2.json'), pic('assets/tod2/c_sky_M2.webp')]).then(([D, sky]) => { CHAPEL_M2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    /* Dec 1 (test version only): Stadium sunset uses the new Chapel sunset sky (c_sky_S2b, high sky with far-off puffs); friends keep s_sky_S2 */
    : k === 'stadS' ? Promise.all([ownJson(window.__NEW ? 'js/stad_s2b.json' : 'js/stad_s2.json'), pic(window.__NEW ? 'assets/tod2/c_sky_S2b.webp' : 'assets/tod2/s_sky_S2.webp')]).then(([D, sky]) => { STAD_S2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    : k === 'yborS' ? Promise.all([ownJson('js/ybor_s2.json'), pic('assets/tod2/l2_sky_S2.webp')]).then(([D, sky]) => { YBOR_S2 = skyxPrep({img: sky, stars: [], top: D.top, bot: D.bot}); })
    /* Dec 1: test version (__DEV) uses the new high, far-cloud Chapel sunset (c_sky_S2b) with chapel_s2b.json (top -320, bot 300) so the whole sky fits the phone view; public keeps c_sky_S2 */
    : k === 'chS' ? Promise.all([ownJson(window.__NEW ? 'js/chapel_s2b.json' : 'js/chapel_s2.json'), pic(window.__NEW ? 'assets/tod2/c_sky_S2b.webp' : 'assets/tod2/c_sky_S2.webp')]).then(([D, sky]) => { CHAPEL_S2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); })
    : Promise.all([ownJson('js/riv_a2.json'), pic('assets/tod2/r_sky_A2.webp')]).then(([D, sky]) => { RIV_A2 = skyxPrep({img: sky, stars: D.stars || [], top: D.top, bot: D.bot}); });
  SKYX_LD[k] = job.catch(() => { SKYX_LD[k] = 0; }); return SKYX_LD[k]; }
setTimeout(() => { skyxLoad('chS'); skyxLoad('stpA'); skyxLoad('rivM'); skyxLoad('stadA'); skyxLoad('yborN'); skyxLoad('buA'); }, 2500);   /* (the worlds' default looks: Chapel sunset, St Pete afternoon, Riverwalk morning) */   /* sunset is Chapel's own default time, so its sky is fetched early rather than with the time-of-day art */
function todLoad(theme, c){ if (theme === 'day' && c === 'N') cnsLoad(); if (theme === 'beach' && c === 'N') skyxLoad('stp'); if (theme === 'river' && c === 'A') skyxLoad('riv'); if (theme === 'river' && c === 'N') skyxLoad('rivN'); if (theme === 'beach' && c === 'S') skyxLoad('stpS'); if (theme === 'river' && c === 'S') skyxLoad('rivS'); if (theme === 'day' && c === 'S') skyxLoad('chS'); if (theme === 'stadium' && c === 'S') skyxLoad('stadS'); if (theme === 'day' && c === 'M') skyxLoad('chM'); if (theme === 'beach' && c === 'M') skyxLoad('stpM'); if (theme === 'beach' && c === 'A') skyxLoad('stpA'); if (theme === 'river' && c === 'M') skyxLoad('rivM'); if (theme === 'stadium' && c === 'M') skyxLoad('stadM'); if (theme === 'stadium' && c === 'A') skyxLoad('stadA'); if (theme === 'stadium' && c === 'N') skyxLoad('stadN'); if (theme === 'night' && c === 'M') skyxLoad('yborM'); if (theme === 'night' && c === 'N') skyxLoad('yborN'); if (theme === 'busch' && c === 'M') skyxLoad('buM'); if (theme === 'busch' && c === 'A') skyxLoad('buA');   /* the new Chapel night sky comes down with the rest of Chapel's night art */ const set = TODF[theme] || {}, skk = SKYK[theme] && SKYK[theme][c], skp = theme === 'day' && c === 'N' ? cnsLoad() : skk ? skyxLoad(skk) : null;
  return Promise.all([skp, Promise.all(Object.keys(set).filter(k => k.endsWith('_' + c)).map(k => TOD_IMG[k] && TOD_IMG[k].__done ? null : new Promise(r => {
    const i = TOD_IMG[k] || new Image(); TOD_IMG[k] = i; if (TOD_HD[k]) i.__den = TOD_HD[k]; if (i.__done) return r();
    const done = () => { i.__done = true; r(); }; i.addEventListener('load', done); i.addEventListener('error', done); if (!i.__go && !set[k].startsWith('assets/')) { i.__go = 1; i.src = set[k]; } else if (!i.__go) { i.__go = 1; fetch(set[k]).then(r => { if (!r.ok) throw r.status; return r.blob(); }).then(b => { i.src = URL.createObjectURL(b); }, done); } else if (i.complete && i.naturalWidth) done();   /* fetched then shown as a blob: the page host only lets pictures load that way */ })))]); }
function todReady(theme, c){ const set = TODF[theme] || {}; return Object.keys(set).filter(k => k.endsWith('_' + c)).every(k => TOD_IMG[k] && TOD_IMG[k].__done && TOD_IMG[k].naturalWidth); }
const TOD_GC = {};   // recoloured copies, made once per world + time
function todGrade(name, c){   /* crater edges, rims, slabs, hoops, lava rocks: not stored per time of day — the originals are recoloured here to match that time's ground */
  const G = TOD_GRADE[name], P = G && G.t[c]; if (!P) return;
  const EXTRA = ['sk_rail_' + name, 'sk_ramp_' + name].concat(name === 'day' ? ['pit', 'rim', 'edge_g', 'hoop', 'lp_lamp', 'bn_can', 'bn_can_sq'] : []);   /* Nov 20: skate rails and ramps follow the time of day too; so do Chapel's crater pit, its grassy back edge and the glow edge */
  for (const [keys, s] of [[G.full.concat(EXTRA.filter(k => !G.full.includes(k))), 1], [G.soft, 0.35]]) for (const b of keys) { if ((TODF[name] || {})[b + '_' + c]) continue;   /* has its own painted art for this time: leave it as painted */ const src = img[b]; if (!src || !src.width) continue;
    const OV = G.over && G.over[c] && G.over[c].keys.includes(b) ? G.over[c].t : null, [m0, g, m1] = OV || P;   /* some pieces (Busch's pink wall) get their own relight */
    const id = name + c + b + (OV ? 'o' : ''); let cv = TOD_GC[id];
    if (!cv) { cv = document.createElement('canvas'); cv.width = src.naturalWidth || src.width; cv.height = src.naturalHeight || src.height; cv.naturalWidth = cv.width; cv.naturalHeight = cv.height; cv.complete = true;
      const x = cv.getContext('2d'); x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, cv.width, cv.height), p = d.data;
      const kr = 1 - s + s*g[0], kg = 1 - s + s*g[1], kb = 1 - s + s*g[2], or = s*(m1[0] - m0[0]*g[0]), og = s*(m1[1] - m0[1]*g[1]), ob = s*(m1[2] - m0[2]*g[2]);
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; p[i] = p[i]*kr + or; p[i + 1] = p[i + 1]*kg + og; p[i + 2] = p[i + 2]*kb + ob; }
      x.putImageData(d, 0, 0); TOD_GC[id] = cv; }
    IMG0[b] = src; img[b] = cv; }
}
const CAB_GC = {}; let CAB_ID = null;
function themeCables(){ CAB_ID = (L.theme || 'day') === 'thrift' ? null : (L.theme || 'day') + (TOD_NOW || '');   /* Thrift keeps the original columns */ if (CAB_GC[CAB_ID]) cabApply(); }   /* built from the first frame of the level (see cabSample) */
function cabApply(){ const set = CAB_GC[CAB_ID]; for (const k in set) { if (!(k in IMG0)) IMG0[k] = img[k]; img[k] = set[k]; } }
function cabSample(){   /* zip-line columns take on this world's sidewalk at this time of day: its colour, its light. Read once from the screen, then kept */
  if (!CAB_ID || CAB_GC[CAB_ID]) return; const sc = VIEW.scale, y0 = Math.round((GROUND_Y + 4 + VIEW.top)*sc), hh = Math.max(4, Math.round(26*sc));
  let d; try { d = cv.getContext('2d').getImageData(0, y0, cv.width, hh).data; } catch (_) { return; }
  const m = [0, 0, 0], q = [0, 0, 0]; let n = 0;
  for (let i = 0; i < d.length; i += 28) { const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 25 || (mx - mn)/mx > 0.32) continue;   /* pavement only: skip lava, grass, deep shadow */
    m[0] += r; m[1] += g; m[2] += b; q[0] += r*r; q[1] += g*g; q[2] += b*b; n++; }
  if (n < 40) return; const R = {m: m.map(v => v/n)}; R.s = q.map((v, k) => Math.sqrt(Math.max(1, v/n - R.m[k]**2)));
  const lum = v => 0.3*v[0] + 0.59*v[1] + 0.11*v[2], out = {};
  for (const [k, amt] of [['cb_anchor', 1], ['cb_wire', 0.5], ['cb_handle', 0.5], ['cb_handleM', 0.5]]) { const src = IMG0[k] || img[k]; if (!src || !src.width) continue;
    const c = document.createElement('canvas'); c.width = src.naturalWidth || src.width; c.height = src.naturalHeight || src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
    const D = g.getImageData(0, 0, c.width, c.height), p = D.data, am = [0, 0, 0], aq = [0, 0, 0]; let an = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { for (let j = 0; j < 3; j++) { am[j] += p[i + j]; aq[j] += p[i + j]*p[i + j]; } an++; }
    if (!an) continue; const A = am.map(v => v/an), AS = aq.map((v, j) => Math.sqrt(Math.max(1, v/an - A[j]**2))), lr = lum(R.m)/Math.max(1, lum(A));
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; for (let j = 0; j < 3; j++) {
      const full = (p[i + j] - A[j])/AS[j]*Math.max(R.s[j], AS[j]*0.6) + R.m[j], lit = p[i + j]*lr*(R.m[j]/Math.max(1, lum(R.m)))*(lum(A)/Math.max(1, A[j]));
      p[i + j] = amt >= 1 ? full : p[i + j] + (lit - p[i + j])*amt; } }
    g.putImageData(D, 0, 0); c.naturalWidth = c.width; c.naturalHeight = c.height; c.complete = true; out[k] = c; }
  CAB_GC[CAB_ID] = out; cabApply(); }
function todTheme(name){
  for (const k in IMG0) { img[k] = IMG0[k]; delete IMG0[k]; }     // regular art back first
  const T = THEMES[name], set = TOD_SETS[name]; TOD_NOW = null; if (!set) return T;
  const c = TOD_PICK && set.times.includes(TOD_PICK) ? TOD_PICK : set.def;
  if (c === set.def) { TOD_NOW = c; return T; }   /* each world's default time is its original art */
  if (!todReady(name, c)) { todLoad(name, c); return T; }          // not downloaded yet: this round keeps the regular art
  for (const k of Object.keys(TODF[name])) if (k.endsWith('_' + c)) { const b = k.slice(0, -2); IMG0[b] = img[b]; img[b] = TOD_IMG[k]; }
  todGrade(name, c);
  TOD_NOW = c; const H = k => img[k].height, top = TOD_TOP[(name === 'stadium' ? 's' : name === 'night' ? 'l2' : name === 'river' ? 'r' : 'b') + '_sky_' + c];
  if (name === 'busch') { if (c === 'A') return T; const tp = (window.BU_TOP || {M: 'rgb(22,29,57)', S: TOD_TOP.r_sky_S, N: TOD_TOP.r_sky_N})[c];
    return Object.assign({}, T, {layers: T.layers.map(L => L.k === 'bu_sky' ? Object.assign({}, L, {skyTop: tp}) : L)}); }
  if (name === 'river') { if (c === 'M') return T;   /* the original Riverwalk is the morning look */
    return Object.assign({}, T, {layers: T.layers.map(L => L.k === 'r_sky' ? Object.assign({}, L, {skyTop: top}) : L)}); }
  if (name === 'stadium' && TOD_NEW.includes('stadium')) {   /* relit originals: same layers, same layout as the original stadium */
    if (c === 'A') return T;
    const life = c === 'M' ? {k: 0.62, flash: [], screens: [[[48, 170], [252, 185], [252, 282], [48, 272]], [[1663, 243], [1790, 231], [1790, 331], [1662, 336]]], cannon: null, span: 2172, grade: 'M'} : undefined;   /* early morning: no cannon, nobody flashing photos; Nov 27: the jumbotrons are on, their clips recoloured to the morning's tones */
    return Object.assign({}, T, {layers: T.layers.map(L => L.k === 's_sky' ? Object.assign({}, L, {skyTop: top}) : L.live ? Object.assign({}, L, {life}) : L.wave && c === 'M' ? Object.assign({}, L, {wave: false}) : L)}); }
  if (name === 'night') { if (c === 'N') return T;   /* the original Ybor is the night look; morning + sunset are the same layers relit */
    const haze = c === 'M' ? ['rgba(190,205,235,0)', 'rgba(200,214,240,.35)'] : ['rgba(240,150,110,0)', 'rgba(235,140,110,.25)'];
    return Object.assign({}, T, {tint: 'none', crowd: c === 'M' ? null : T.crowd, layers: T.layers.map(L => L.k === 'l2_sky' ? Object.assign({}, L, {stars: false, skyTop: top}) : L.k === 'l2_city' ? Object.assign({}, L, {twinkle: c === 'S'}) :
      L.haze ? {haze: [L.haze[0], L.haze[1], haze[0], haze[1]]} : L.neon && c === 'M' ? Object.assign({}, L, {neon: []}) : L.pave ? {pave: [L.pave[0], L.pave[1], 'rgba(30,24,40,.25)', 'rgba(30,24,40,0)']} : L)}); }
  if (name === 'beach') { if (c === 'A') return T;   /* the original St Pete is the afternoon look */
    return Object.assign({}, T, {layers: T.layers.map(L => L.k === 'b_sky' ? Object.assign({}, L, {skyTop: top}) : L)}); }
  return T;
}

/* ================= STORM: the boss chase brings the weather with it (St Pete for now) =================
   STORM.k runs 0 (sunny) to 1 (full storm). Every background strip has a stormy twin of exactly the same size, faded in over the sunny one.
   Naje, the Scammer, the board, ramps, rails and pickups are cooled and darkened by one tint over the whole picture; the stormy art is stored
   that much lighter so it comes out right. Rain, splashes, ripple rings, lightning, the sliding clouds and the swaying palms are all drawn here. Visual only. */
const STORM = {k: 0, t: 0, rain: [], spl: [], rip: [], fl: 0, next: 4, bolt: null, slide: 0};
window.__STORM = STORM; window.__roadT = () => { const r = stormImg('b_road') || img.b_road; return [roadTall(r, true).toDataURL(), r.src ? 1 : 0, r.naturalWidth, r.naturalHeight]; }; window.__stTwin = k => { const c = stScmMake(k); return c ? c.toDataURL() : null; };
const ST_MAP = {b_sky: 'st_sky', b_ocean: 'st_ocean', b_city: 'st_city', b_sand: 'st_sand', b_dunes: 'st_dunes', b_walk: 'st_walk', b_road: 'st_road'};
const ST_TINT = [194, 214, 245], ST_PALMS = [[14, 190], [561, 793], [1123, 1297]], ST_BASE = 372, ST_TOP = 108;
function stDark(){ return TOD_NOW === 'N' || TOD_NOW === 'S'; }
