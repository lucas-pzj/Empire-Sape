'use strict';
// ===================== LES FRINGUES : chaque pièce se dessine toute seule, à plat ou portée =====================
// Repère du corps : x = 0 au milieu, y = 0 aux pieds, négatif vers le haut. Épaules -98, taille -70, genoux -29.
// Une pièce g = {p: type, cut: coupe 0-3, fa: tissu, c1, c2: couleurs, mo: motif, lg: logo, lp: place du logo, le: lettre}

const COL = {
  noir: ['noir', '#26242d'], blanc: ['blanc', '#f8f6f1'], ecru: ['écru', '#eadfc8'], gris: ['gris', '#a3a6ad'], rouge: ['rouge', '#d3293a'], bordeaux: ['bordeaux', '#7a1f33'],
  rose: ['rose', '#f4a6c0'], fuchsia: ['fuchsia', '#e0317f'], orange: ['orange', '#f07a2c'], moutarde: ['moutarde', '#d79a1e'], jaune: ['jaune', '#f8cf3a'], sapin: ['vert sapin', '#1f5a43'],
  kaki: ['kaki', '#717447'], menthe: ['menthe', '#9fd9bd'], ciel: ['bleu ciel', '#9cc9ec'], cobalt: ['cobalt', '#2c54d3'], marine: ['marine', '#1f2d52'], lilas: ['lilas', '#b9a2e6'],
  prune: ['prune', '#5b2a62'], camel: ['camel', '#c18f58'], chocolat: ['chocolat', '#5a3a2a'], brut: ['bleu brut', '#34486f'], delave: ['délavé', '#86a5c8']
};
const COLK = Object.keys(COL), hx = k => (COL[k] || COL.noir)[1], colN = k => (COL[k] || COL.noir)[0];
const lum = h => { const n = parseInt(h.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
// éclaircir ou foncer une couleur
const mixC = (h, k, to) => { const a = parseInt(h.slice(1), 16), b = parseInt((to || (k < 0 ? '#000000' : '#ffffff')).slice(1), 16), q = Math.abs(k), f = s => Math.round(((a >> s) & 255) * (1 - q) + ((b >> s) & 255) * q); return '#' + ((1 << 24) + (f(16) << 16) + (f(8) << 8) + f(0)).toString(16).slice(1); };

// ---------- Motifs ----------
const MOT = {
  uni: {n: 'Uni', m: ''}, raye: {n: 'Rayures', m: 'à rayures'}, carreaux: {n: 'Carreaux', m: 'à carreaux'}, vichy: {n: 'Vichy', m: 'vichy'}, pois: {n: 'Pois', m: 'à pois'}, fleurs: {n: 'Fleurs', m: 'à fleurs'},
  leo: {n: 'Léopard', m: 'léopard'}, camo: {n: 'Camouflage', m: 'camouflage'}, tie: {n: 'Tie-dye', m: 'tie-dye'}, damier: {n: 'Damier', m: 'à damier'}, zebre: {n: 'Zèbre', m: 'zébré'}
};
const MOTK = Object.keys(MOT);
function motP(id, mo, a, b) {
  const P = (w, h, s) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${a}"/>${s}</pattern>`, c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  if (mo === 'raye') return P(8, 6.6, `<rect width="8" height="2.500" fill="${b}"/>`);
  if (mo === 'carreaux') return P(13, 13, `<rect x="4" width="4.600" height="13" fill="${b}" opacity=".55"/><rect y="4" width="13" height="4.600" fill="${b}" opacity=".55"/><path d="M1.500 0V13M0 1.500H13" stroke="${lum(a) > 0.6 ? '#fff' : mixC(a, 0.6)}" stroke-width=".7"/>`);
  if (mo === 'vichy') return P(6, 6, `<rect width="3" height="6" fill="${b}" opacity=".5"/><rect width="6" height="3" fill="${b}" opacity=".5"/>`);
  if (mo === 'pois') return P(9, 9, c(2.3, 2.3, 1.5, b) + c(6.8, 6.8, 1.5, b));
  if (mo === 'fleurs') { const f = (x, y, k) => [0, 72, 144, 216, 288].map(q => c((x + Math.sin(q * Math.PI / 180) * 1.9 * k).toFixed(1), (y - Math.cos(q * Math.PI / 180) * 1.9 * k).toFixed(1), 1.35 * k, b)).join('') + c(x, y, 1.1 * k, lum(b) > 0.55 ? '#e8a020' : '#ffe9b0'); return P(16, 16, f(4.5, 5, 1.1) + f(12.5, 12.5, 0.9) + `<path d="M11 4q1.500-1.800 3 0M3 12.500q1.500 1.800 3 0" stroke="${mixC(b, -0.25)}" stroke-width=".9" fill="none"/>`); }
  if (mo === 'leo') { const d = mixC(b, -0.62), s = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="2.300" ry="1.900" fill="${b}"/><path d="M-2.700 .4Q-2.600-2.500 .2-2.400M1.700-1.700Q3.400 .3 1.300 2M-.4 2.400Q-1.900 2.300-2.500 1.500" stroke="${d}" stroke-width="1.250" fill="none" stroke-linecap="round"/></g>`; return P(15, 15, s(3.6, 3.8, 10) + s(11, 9.4, 80) + s(3.4, 12, 200) + c(9.6, 2.4, 0.8, d) + c(7.2, 7.4, 0.7, d) + c(13.4, 14, 0.8, d)); }
  if (mo === 'camo') { const d = mixC(a, -0.42), l = mixC(b, 0.18); return P(27, 27, `<path d="M0 6Q5 1 10 5T19 7Q16 13 9 12T0 13Z" fill="${b}"/><path d="M15 17Q20 13 27 17V24Q20 27 16 23T15 17Z" fill="${d}"/><path d="M3 19Q8 16 11 20T7 26Q2 26 3 19Z" fill="${l}"/><path d="M20 1Q25-1 27 3V9Q22 9 20 1Z" fill="${d}"/>`); }
  if (mo === 'tie') return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="1" cy="-80" r="13" spreadMethod="repeat"><stop offset="0" stop-color="${b}"/><stop offset=".3" stop-color="${a}"/><stop offset=".55" stop-color="${mixC(a, 0.55, b)}"/><stop offset=".78" stop-color="${mixC(a, 0.35)}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  if (mo === 'damier') return P(7.2, 7.2, `<rect width="3.600" height="3.600" fill="${b}"/><rect x="3.600" y="3.600" width="3.600" height="3.600" fill="${b}"/>`);
  if (mo === 'zebre') return P(20, 15, `<path d="M0 2Q5 0 9 3T20 2V5Q14 7 10 5.500T0 5ZM2 9Q8 7 12 10T20 9.500Q15 13 11 12.500T2 9ZM0 13.500Q3 12 5 14.500L0 15Z" fill="${b}"/>`);
  return '';
}
// ---------- Tissus : une texture légère par-dessus ----------
const TEX = {
  laine: '<pattern id="ID" width="3.400" height="3" patternUnits="userSpaceOnUse"><path d="M0 .4L1.700 2.200 3.400 .4" stroke="rgba(0,0,0,.17)" stroke-width=".8" fill="none"/></pattern>',
  denim: '<pattern id="ID" width="2.200" height="2.200" patternUnits="userSpaceOnUse"><path d="M0 2.200L2.200 0" stroke="rgba(255,255,255,.2)" stroke-width=".5"/></pattern>',
  velours: '<pattern id="ID" width="2.300" height="8" patternUnits="userSpaceOnUse"><path d="M.6 0V8" stroke="rgba(0,0,0,.2)" stroke-width=".8"/></pattern>',
  moum: '<pattern id="ID" width="4.600" height="4.600" patternUnits="userSpaceOnUse"><path d="M.4 2q1.200-2 2.400 0t2.400 0M-1.800 4.300q1.200-2 2.400 0t2.400 0 2.400 0" stroke="rgba(0,0,0,.13)" stroke-width=".9" fill="none"/></pattern>',
  tech: '<pattern id="ID" width="4.200" height="4.200" patternUnits="userSpaceOnUse"><path d="M0 0H4.200M0 0V4.200" stroke="rgba(255,255,255,.2)" stroke-width=".5"/></pattern>',
  lin: '<pattern id="ID" width="2.600" height="2.600" patternUnits="userSpaceOnUse"><path d="M0 1H2.600M1 0V2.600" stroke="rgba(0,0,0,.08)" stroke-width=".5"/></pattern>'
};

// ---------- Logos maison, tous inventés ----------
const LOG = {
  coeur: {n: 'Cœur', d: c => `<path d="M0 4.400C-6.500 0-4.600-4.600-1.800-4 -.7-3.800 0-2.900 0-2.200 0-2.900 .7-3.800 1.800-4 4.600-4.600 6.500 0 0 4.400Z" fill="${c}"/>`},
  eclair: {n: 'Éclair', d: c => `<path d="M1.400-5.200L-3.600 .9H-.4L-1.500 5.200 3.700-1.100H.5Z" fill="${c}"/>`},
  etoile: {n: 'Étoile', d: c => `<path d="M0-5L1.500-1.600 5.100-1.300 2.400 1.100 3.200 4.700 0 2.800-3.200 4.700-2.400 1.100-5.100-1.300-1.500-1.600Z" fill="${c}"/>`},
  couronne: {n: 'Couronne', d: c => `<path d="M-5 3.600L-5.300-2.700-2.500-.4 0-4.300 2.500-.4 5.300-2.700 5 3.600Z" fill="${c}"/>`},
  oeil: {n: 'Œil', d: c => `<path d="M-5.600 0Q0-5.600 5.600 0 0 5.600-5.600 0Z" fill="none" stroke="${c}" stroke-width="1.300"/><circle r="1.900" fill="${c}"/>`},
  flamme: {n: 'Flamme', d: c => `<path d="M.4-5.400C1.600-2.600 4.300-1.500 3.900 1.700 3.600 4 2 5.200 0 5.200S-3.700 4-3.900 1.800C-4 0-2.700-1-2.400-2.500-1.500-2-1.200-1.200-1-.5-.1-1.800 .4-3.300 .4-5.400Z" fill="${c}"/>`},
  cerise: {n: 'Cerises', d: c => `<path d="M-2.600 1.500Q-1.500-3 2.400-4.800Q1.500-1.500 2.700 1.200" stroke="${c}" stroke-width="1" fill="none"/><circle cx="-2.700" cy="2.700" r="2.300" fill="${c}"/><circle cx="2.700" cy="2.600" r="2.300" fill="${c}"/>`},
  fantome: {n: 'Fantôme', d: c => `<path d="M-3.700 4.800V-.8Q-3.700-5 0-5T3.700-.8V4.800L1.900 3.400 0 4.800-1.900 3.400Z" fill="${c}"/><g fill="#fff" stroke="none"><circle cx="-1.300" cy="-1.300" r=".85"/><circle cx="1.300" cy="-1.300" r=".85"/></g>`},
  de: {n: 'Dé', d: c => `<rect x="-4" y="-4" width="8" height="8" rx="1.600" fill="${c}" transform="rotate(12)"/><g fill="#fff" transform="rotate(12)"><circle cx="-1.900" cy="-1.900" r=".8"/><circle r=".8"/><circle cx="1.900" cy="1.900" r=".8"/></g>`},
  lettre: {n: 'Ta lettre', d: (c, l) => `<text y="4" font-size="11" text-anchor="middle" fill="${c}" ${DF}>${esc(l || 'S')}</text>`}
};
const LOGK = Object.keys(LOG), LPN = {non: 'Sans logo', petit: 'Petit, sur le cœur', gros: 'Énorme, au milieu', partout: 'Partout'};
const logS = (g, x, y, k, c) => { const L = LOG[g.lg]; return L ? `<g transform="translate(${x} ${y}) scale(${k})">${L.d(c, g.le)}</g>` : ''; };

// couleur du logo : la deuxième si elle se voit, sinon un contraste
const logC = g => { const a = hx(g.c1), b = hx(g.c2 || 'blanc'); return (!g.mo || g.mo === 'uni') && Math.abs(lum(a) - lum(b)) > 0.18 ? b : lum(a) > 0.52 ? '#26242d' : '#fff'; };
// le remplissage : [définitions, valeur de fill]
function filG(g, id) {
  const a = hx(g.c1), b = hx(g.c2 || 'blanc'); let d = '', f = a; if (g.mo && g.mo !== 'uni' && MOT[g.mo]) { d = motP(id, g.mo, a, b); f = `url(#${id})`; } let t = '';
  if (TEX[g.fa]) { d += TEX[g.fa].replace('ID', id + 't'); t = `url(#${id}t)`; }
  if (g.lp === 'partout' && LOG[g.lg]) { const c = logC(g); d += `<pattern id="${id}l" width="13" height="13" patternUnits="userSpaceOnUse"><g transform="translate(3.500 3.500) scale(.46)">${LOG[g.lg].d(c, g.le)}</g><g transform="translate(10 10) scale(.46)">${LOG[g.lg].d(c, g.le)}</g></pattern>`; }
  return {d: d ? `<defs>${d}</defs>` : '', f, a, b, t, l: g.lp === 'partout' && LOG[g.lg] ? `url(#${id}l)` : '', dk: 'rgba(0,0,0,.2)', li: 'rgba(255,255,255,.3)'};
}
// un morceau de tissu : fond, texture, logos, ombre du côté droit
function bit(d, F, id, o) {
  o = o || {}; let s = `<path d="${d}" fill="${o.f || F.f}"/>`; if (F.t) s += `<path d="${d}" fill="${F.t}"/>`; if (F.l) s += `<path d="${d}" fill="${F.l}"/>`;
  if (!o.ns) s += `<clipPath id="${id}c"><path d="${d}"/></clipPath><path clip-path="url(#${id}c)" d="${o.sh || 'M5 -112Q9 -84 5.500 -66Q5 -40 9 4H60V-112Z'}" fill="rgba(0,0,0,.1)"/>`; return s;
}
const lnG = (d, c, w, x) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x || ''}/>`;
const mir = s => s + `<g transform="scale(-1 1)">${s}</g>`;
const topstitch = '#dfa558';

// ---------- Les hauts ----------
const TOPS = {
  tee: {sl: 0, hem: [-55, -54, -46, -71], sw: 8.6}, hoodie: {sl: 1, hem: [-54, -53, -46, -68], sw: 8.8, wide: 1.5}, chemise: {sl: 1, hem: [-53, -51, -44, -69], sw: 8}, pull: {sl: 1, hem: [-55, -53, -47, -69], sw: 8.6, wide: 0.8},
  veste: {sl: 1, hem: [-58, -56, -50, -71], sw: 9, wide: 1.6}, doudoune: {sl: 1, hem: [-57, -54, -47, -69], sw: 11.5, wide: 3}, manteau: {sl: 1, hem: [-24, -21, -14, -40], sw: 9.4, wide: 1.8, fl: 3.5}
};
function topG(g, o) {
  o = o || {}; const K = TOPS[g.p], c = g.cut || 0, L = [0, 2, 5.4, 1][c], id = 'g' + (++UIDN), F = filG(g, id), W = K.wide || 0, sh = 14.4 + L * 0.5 + W * 0.3, ch = 12.8 + L + W * 0.8, hy = K.hem[c], wy = Math.min(-70, hy - 9), wa = 10.8 + L * 1.05 + W, he = 11.6 + L * 1.1 + W + (K.fl || 0);
  const body = `M-6 -101Q0 -95.500 6 -101L${sh} -97.500Q${sh + 1.8} -92 ${ch} -84L${wa} ${wy}L${he} ${hy}Q0 ${hy + 2.4} ${-he} ${hy}L${-wa} ${wy}L${-ch} -84Q${-sh - 1.8} -92 ${-sh} -97.500Z`;
  const sw = K.sw + L * 0.62, fx1 = o.flat ? 7.5 : 3.2, ex = sh + fx1 + L * 0.3, wx = sh + (o.flat ? 13 : 4.2) + L * 0.3, wyy = o.flat ? -63 : -61.5, w2 = sw * (g.p === 'doudoune' ? 0.84 : 0.78), n1 = v => +v.toFixed(2);
  const arm = K.sl ? `M${sh - 5} -98.200Q${n1(ex + sw * 0.52)} -96.500 ${n1(ex + sw * 0.5)} -79L${n1(wx + w2 / 2)} ${wyy + (o.flat ? -1.5 : 0)}L${n1(wx - w2 / 2)} ${wyy + (o.flat ? 1.5 : 0.4)}L${n1(ex - sw * 0.46)} -76Q${n1(ex - sw * 0.5)} -84 ${sh - 6} -84Z` : `M${sh - 5} -98.200Q${n1(sh + 6)} -96.500 ${n1(sh + (o.flat ? 11 : 8) + L * 0.35)} -82.500L${n1(sh + (o.flat ? 2 : -0.4) - L * 0.1)} -79L${sh - 6} -84Z`;
  let slv = `<path d="${arm}" fill="${F.f}"/>` + (F.t ? `<path d="${arm}" fill="${F.t}"/>` : '') + (F.l ? `<path d="${arm}" fill="${F.l}"/>` : '') + `<path d="${arm}" fill="rgba(0,0,0,.09)"/>`;
  // poignets, épaisseurs
  const cuff = (col, w) => `<path d="M${lerp1(ex, wx, 0.8)} ${lerp1(-78, wyy, 0.8)}L${wx} ${wyy}" stroke="${col}" stroke-width="${n1(w * 0.8 + 0.4)}" fill="none"/>`; let pre = '', det = '', post = ''; const dk2 = mixC(F.a, -0.22), lt = mixC(F.a, 0.16), hemL = (n, w) => lnG(`M${-he + 0.6} ${hy - n}Q0 ${hy - n + 2.4} ${he - 0.6} ${hy - n}`, F.dk, w || 0.9);
  if (g.p === 'tee') { det = lnG('M-6.200 -100.600Q0 -94.800 6.200 -100.600', F.dk, 2) + hemL(1.6, 0.7); }
  else if (g.p === 'hoodie') {
    pre = `<path d="M-11 -97Q-13 -112 0 -113.500Q13 -112 11 -97Q0 -90 -11 -97Z" fill="${F.a}"/><path d="M-11 -97Q-13 -112 0 -113.500Q13 -112 11 -97Q0 -90 -11 -97Z" fill="rgba(0,0,0,.24)"/>`; slv += cuff(dk2, sw - 1.4);
    det = `<path d="M-9 -99.500Q0 -90 9 -99.500L6 -101.500Q0 -95.500 -6 -101.500Z" fill="${dk2}"/>` + (hy > -66 ? `<path d="M-5.600 -74H5.600L9 -65.500V-59H-9V-65.500Z" fill="rgba(0,0,0,.1)" stroke="${F.dk}" stroke-width=".8" stroke-linejoin="round"/>` : '') + lnG('M-2.700 -96V-85.500M2.900 -96V-87', lum(F.a) > 0.75 ? '#8a8378' : '#fff', 1.1) + `<path d="M${-he} ${hy}Q0 ${hy + 2.4} ${he} ${hy}L${he - 0.3} ${hy - 3.4}Q0 ${hy - 1} ${-he + 0.3} ${hy - 3.4}Z" fill="${dk2}" opacity=".85"/>`;
  } else if (g.p === 'chemise') {
    slv += cuff(lt, sw - 0.6); const N = []; for (let y = -89; y < hy - 4; y += 8) N.push(`<circle cx="0.900" cy="${y}" r=".95" fill="${lum(F.a) > 0.6 ? '#7a6f63' : '#fff'}"/>`);
    det = lnG(`M-1.400 -94V${hy + 1.6}`, F.dk, 0.8) + N.join('') + `<path d="M0 -94.500L-7 -103 -9.500 -96 -4.800 -91.500Z" fill="${lt}"/><path d="M0 -94.500L7 -103 9.500 -96 4.800 -91.500Z" fill="${mixC(F.a, 0.08)}"/>` + lnG('M0 -94.500L-4.800 -91.500-9.500 -96M0 -94.500L4.800 -91.500 9.500 -96', F.dk, 0.7) + (hy > -66 ? `<path d="M4 -86H9.500V-80.500L6.750 -79 4 -80.500Z" fill="rgba(0,0,0,.07)" stroke="${F.dk}" stroke-width=".6"/>` : '');
  } else if (g.p === 'pull') {
    slv += cuff(dk2, sw - 1.2); const rib = []; for (let x = -he + 2; x < he - 1; x += 2.4) rib.push(`M${x} ${hy - 3}V${hy + 0.8}`);
    det = lnG('M-6 -100.800Q0 -95 6 -100.800', dk2, 3.4) + `<path d="M${-he} ${hy}Q0 ${hy + 2.4} ${he} ${hy}L${he - 0.4} ${hy - 4}Q0 ${hy - 1.6} ${-he + 0.4} ${hy - 4}Z" fill="${dk2}" opacity=".8"/>` + lnG(rib.join(''), 'rgba(255,255,255,.16)', 0.7);
  } else if (g.p === 'veste') {
    const den = g.fa === 'denim', cui = g.fa === 'cuir', mo = g.fa === 'moum', st = den ? topstitch : F.dk, inn = o.open ? '' : `<path d="M-4.500 -100Q0 -95 4.500 -100L6.200 ${hy + 1.4}Q0 ${hy + 2.4} -6.200 ${hy + 1.4}Z" fill="#f2eee6"/>`;
    slv += cuff(den ? mixC(F.a, -0.12) : dk2, sw - (den ? 0.4 : 1.4));
    det = inn + lnG(`M-4.600 -99L-6.300 ${hy + 1.2}M4.600 -99L6.300 ${hy + 1.2}`, cui ? '#c9ced8' : st, cui ? 1.2 : 0.8) + (cui ? `<path d="M-5 -101L-13 -95.500-9.500 -90-12.500 -87.500-5.600 -76Z" fill="${lt}"/><path d="M5 -101L13 -95.500 9.500 -90 12.500 -87.500 5.600 -76Z" fill="${mixC(F.a, 0.1)}"/>` + lnG('M-12 -69L-8 -66M12 -69L8 -66', '#c9ced8', 1.2) : mo ? lnG('M-6 -101Q-11 -97 -6.500 -86M6 -101Q11 -97 6.500 -86', mixC(F.a, 0.3), 5) : `<path d="M-4.500 -101.500L-11.500 -98.500-9.500 -92-5 -95Z" fill="${lt}"/><path d="M4.500 -101.500L11.500 -98.500 9.500 -92 5 -95Z" fill="${mixC(F.a, 0.08)}"/>`) + (den ? mir(`<path d="M7 -86H12.500V-83L9.750 -81.500 7 -83Z" fill="rgba(0,0,0,.1)" stroke="${st}" stroke-width=".55"/>` + lnG(`M9 -81L8 ${hy - 2}`, st, 0.5)) : '') + (!cui ? hemL(2.8, 0.8) : '');
  } else if (g.p === 'doudoune') {
    const ys = []; for (let y = -90; y < hy - 3; y += 7.6) ys.push(y); pre = `<path d="${body}" fill="none" stroke="${F.f}" stroke-width="3.400" stroke-linejoin="round"/>`; slv += [0.34, 0.66].map(k => { const x = lerp1(ex, wx, k), y = lerp1(-80, wyy, k); return lnG(`M${x - sw * 0.46} ${y + 1}Q${x} ${y + 3} ${x + sw * 0.46} ${y - 0.6}`, F.dk, 1); }).join('');
    det = ys.map(y => lnG(`M${-ch - 0.5} ${y}Q0 ${y + 3.4} ${ch + 0.5} ${y}`, F.dk, 1.2) + lnG(`M${-ch + 2} ${y - 2.4}Q-6 ${y - 0.4} -2 ${y}`, 'rgba(255,255,255,.34)', 1.1)).join('') + lnG(`M0 -97V${hy + 1.4}`, '#d6dae2', 1.2) + `<path d="M-8.400 -99Q-9 -106.500 0 -107Q9 -106.500 8.400 -99Q0 -93.500 -8.400 -99Z" fill="${dk2}"/>` + lnG('M-7.400 -102.500Q0 -98.500 7.400 -102.500', 'rgba(255,255,255,.22)', 1);
  } else if (g.p === 'manteau') {
    det = (o.open ? '' : lnG(`M0 -80V${hy + 2}`, F.dk, 0.9) + [-74, -66, -58].map(y => `<circle cx="-3.600" cy="${y}" r="1.250" fill="${dk2}"/><circle cx="3.600" cy="${y}" r="1.250" fill="${dk2}"/>`).join('')) + `<path d="M-6 -101.500L-12 -95-9 -89.500-11 -87 0 -79V-93Z" fill="${lt}"/><path d="M6 -101.500L12 -95 9 -89.500 11 -87 0 -79V-93Z" fill="${mixC(F.a, 0.08)}"/><path d="M-4.500 -98L0 -91 4.500 -98Q0 -94.500 -4.500 -98Z" fill="#f2eee6"/>` + (hy > -36 ? lnG('M-12.500 -56L-7.500 -57.500M12.500 -56L7.500 -57.500', F.dk, 1.1) : '');
  }
  if (g.fa === 'satin') post += lnG(`M-8 -92Q-4 -80 -8.500 ${hy - 4}`, 'rgba(255,255,255,.42)', 2.2) + lnG('M6 -90Q8 -82 6 -74', 'rgba(255,255,255,.3)', 1.4);
  if (g.fa === 'cuir') post += lnG(`M-10.500 -90Q-8 -80 -10 ${hy - 4}`, 'rgba(255,255,255,.32)', 1.6);
  if (g.fa === 'moum') pre += `<path d="${body}" fill="none" stroke="${F.a}" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 4.400"/>`;
  if (g.fa === 'tech') post += lnG(`M${-ch + 1} -82H${ch - 1}`, 'rgba(255,255,255,.75)', 1.1);
  if (g.lg && g.lp && g.lp !== 'non' && g.lp !== 'partout') { const cc = logC(g), opn = g.p === 'veste' || g.p === 'manteau'; post += g.lp === 'gros' && !opn ? logS(g, 0, hy < -64 ? -84 : -81.5, 1.45, cc) : logS(g, opn ? 9.4 : 6.6, g.p === 'manteau' ? -84 : -88, opn && g.lp === 'gros' ? 0.8 : 0.52, cc); }
  return F.d + pre + (o.noSl ? '' : mir(slv)) + bit(body, F, id) + det + post;
}
const lerp1 = (a, b, k) => +(a + (b - a) * k).toFixed(2);

// ---------- Les bas ----------
function legDim(g) { const c = g.cut || 0, s = g.p === 'short'; return {hp: 11.2 + [0, 0.7, 2.6, 0.3][c], kn: [7.6, 9.4, 12.6, 7.8][c], an: [6.6, 9, 13, 12.6][c], cx: [6, 6.3, 7.6, 6.7][c], y: s ? [-40, -35, -27, -46][c] : -3.6, s}; }
// une jambe droite ; la gauche est son miroir. leg = dessin de la jambe nue et du pied, glissé dessous
function botG(g, o) {
  o = o || {}; const id = 'g' + (++UIDN), F = filG(g, id), D = legDim(g), c = g.cut || 0, jog = g.p === 'jogging', kn2 = D.s ? D.kn + 1.4 : D.kn, y = D.y, bx = D.s ? D.cx + 0.3 : D.cx, aw = D.s ? kn2 + (y > -30 ? 2 : 1) : D.an, ky = Math.min(-29, y - 6);
  const half = `M-.4 -71.500H10.300L${D.hp} -58L${(D.s ? bx : D.cx) + kn2 / 2} ${ky}L${bx + aw / 2} ${y}Q${bx} ${y + 1.2} ${bx - aw / 2} ${y}L${Math.max(0.2, D.cx - kn2 / 2)} ${ky}L.3 -51.500H-.4Z`, st = g.p === 'jean' || g.fa === 'denim' ? topstitch : F.dk;
  let d = '';
  if (jog) { d += `<path d="M${bx - aw / 2 + 0.8} ${y - 4}H${bx + aw / 2 - 0.8}V${y + 0.6}H${bx - aw / 2 + 0.8}Z" fill="${mixC(F.a, -0.22)}"/>` + (!g.mo || g.mo === 'uni' ? lnG(`M10.300 -69L${D.hp - 0.9} -58L${D.cx + kn2 / 2 - 1} -29L${bx + aw / 2 - 1.2} ${y - 4}`, F.b, 1.7) : ''); }
  else if (!D.s) d += lnG(`M${D.hp - 0.9} -58L${D.cx + kn2 / 2 - 0.9} -29L${bx + aw / 2 - 0.9} ${y - 1}`, st, 0.5, 'opacity=".8"') + lnG(`M${bx - aw / 2 + 0.8} ${y - 2}H${bx + aw / 2 - 0.8}`, st, 0.6) + (g.fa === 'denim' ? `<ellipse cx="${D.cx}" cy="-40" rx="${kn2 * 0.26}" ry="10" fill="#fff" opacity=".16"/>` : '') + (g.fa === 'velours' || g.fa === 'denim' ? '' : lnG(`M${D.cx + 0.2} -60L${bx + 0.2} ${y - 2}`, 'rgba(0,0,0,.12)', 0.7));
  else d += lnG(`M${bx - aw / 2 + 0.6} ${y - 2}H${bx + aw / 2 - 0.6}`, st, 0.6);
  d += lnG('M10.600 -68.500Q7 -66 7.400 -61.500L11 -60.500', st, 0.6);
  const shR = 'M7 -72L10 -20 14 2H30V-72Z', L = o.leg || (() => ''), one = (sgn, i) => `<g class="${o.walk ? (i ? 'lgR' : 'lgL') : ''}" style="transform-origin:0 -58px"><g transform="scale(${sgn} 1)">${L(D.cx)}${bit(half, F, id + 'h' + i, {sh: sgn > 0 ? shR : 'M-1 -72L4 -40 3.500 2H-4V-72Z'})}${d}</g></g>`;
  const belt = `<path d="M-10.600 -72Q0 -70.400 10.600 -72L10.900 -68.200Q0 -66.600 -10.900 -68.200Z" fill="${jog ? mixC(F.a, -0.2) : F.a}"/>` + lnG('M-10.900 -68.200Q0 -66.600 10.900 -68.200', st, 0.6) + (jog ? lnG('M-1.500 -68L-2.600 -62M1.500 -68L2.200 -61', '#fff', 0.9) : `<circle cx="0" cy="-69.200" r="1" fill="${g.p === 'jean' ? '#d7a04b' : '#fff'}"/>` + lnG('M.4 -67V-60Q2.800 -60 2.900 -63V-67', st, 0.55));
  const cutK = g.fa === 'cuir' ? mir(lnG(`M${D.cx - 1.5} -56L${D.cx - 1.8} -34`, 'rgba(255,255,255,.32)', 1.3)) : '';
  return F.d + one(-1, 0) + one(1, 1) + belt + cutK + (g.lg && g.lp && g.lp !== 'non' && g.lp !== 'partout' ? logS(g, D.cx + 0.4, g.lp === 'gros' ? (D.s ? -48 : -42) : -62, g.lp === 'gros' ? 0.95 : 0.42, logC(g)) : '');
}
// ---------- Jupes et robes ----------
function jupG(g) {
  const id = 'g' + (++UIDN), F = filG(g, id), c = g.cut || 0, hy = [-32, -37, -31, -49][c], w = [11.8, 15.4, 20, 15][c], d = `M-10.200 -71.500H10.200L${11.4 + (c === 2 ? 2 : 0)} -60L${w} ${hy}Q0 ${hy + 3} ${-w} ${hy}L${-11.4 - (c === 2 ? 2 : 0)} -60Z`; let x = '';
  if (c === 2) for (const q of [-0.66, -0.33, 0, 0.33, 0.66]) x += lnG(`M${q * 10} -67L${q * w} ${hy + 2 - Math.abs(q)}`, F.dk, 0.9); else x += lnG(`M${-w + 0.8} ${hy - 2}Q0 ${hy + 1} ${w - 0.8} ${hy - 2}`, g.fa === 'denim' ? topstitch : F.dk, 0.7);
  if (g.fa === 'satin' || g.fa === 'cuir') x += lnG(`M-5 -65Q-7 -52 -7 ${hy - 3}`, 'rgba(255,255,255,.35)', 1.8);
  return F.d + bit(d, F, id) + x + `<path d="M-10.400 -72Q0 -70.200 10.400 -72L10.700 -67.800Q0 -66 -10.700 -67.800Z" fill="${mixC(F.a, -0.14)}"/>` + (g.lg && g.lp && g.lp !== 'non' && g.lp !== 'partout' ? logS(g, g.lp === 'gros' ? 0 : 6, g.lp === 'gros' ? (hy - 66) / 2 : -60, g.lp === 'gros' ? 1 : 0.42, logC(g)) : '');
}
const strapsOf = g => ['satin', 'cuir', 'lin', 'tech'].includes(g.fa);
function robG(g, o) {
  o = o || {}; const id = 'g' + (++UIDN), F = filG(g, id), c = g.cut || 0, hy = [-35, -32, -24, -47][c], w = [12.2, 15.8, 23, 16][c], wa = [9.8, 12.4, 10, 10.4][c], sp = strapsOf(g), hp = [11.8, 13.4, 14, 11.8][c];
  const top = sp ? 'M-10 -100L-7.800 -100.500L-6.500 -92Q0 -86 6.500 -92L7.800 -100.500L10 -100L11.600 -87' : 'M-6.500 -101Q0 -94 6.500 -101L14 -97.500Q15 -92 12.200 -86', topL = sp ? '-11.600 -87' : '-12.200 -86Q-15 -92 -14 -97.500';
  const d = `${top}L${wa} -71L${hp} -60L${w} ${hy}Q0 ${hy + 3.2} ${-w} ${hy}L${-hp} -60L${-wa} -71L${topL}Z`; let x = '', s = '';
  if (!sp) { const a = `M11 -92.500Q16.500 -90.500 ${o.flat ? 19 : 17.4} -83`; s = mir(`<path d="${a}" stroke="${F.f}" stroke-width="8.600" fill="none"/><path d="${a}" stroke="rgba(0,0,0,.1)" stroke-width="8.600" fill="none"/>`); }
  if (c === 2) for (const q of [-0.6, -0.25, 0.2, 0.55]) x += lnG(`M${q * 9} -66Q${q * 15} -48 ${q * w} ${hy + 1}`, F.dk, 0.8);
  x += lnG(`M${-wa + 0.4} -71Q0 -68.800 ${wa - 0.4} -71`, c === 1 ? F.dk : mixC(F.a, -0.3), c === 1 ? 0.7 : 1.8) + (sp ? lnG('M-6.500 -92Q0 -86 6.500 -92', F.dk, 0.8) : lnG('M-6.500 -100.500Q0 -93.500 6.500 -100.500', F.dk, 1.6)) + lnG(`M${-w + 1} ${hy - 1.8}Q0 ${hy + 1.4} ${w - 1} ${hy - 1.8}`, F.dk, 0.6);
  if (g.fa === 'satin') x += lnG(`M-7 -84Q-5 -74 -8 ${hy - 4}`, 'rgba(255,255,255,.45)', 2.4) + lnG(`M7 -64Q9 -52 8 ${hy - 6}`, 'rgba(255,255,255,.3)', 1.6); if (g.fa === 'cuir') x += lnG(`M-8 -84Q-6 -70 -9 ${hy - 4}`, 'rgba(255,255,255,.32)', 1.6);
  return F.d + s + bit(d, F, id) + x + (g.lg && g.lp && g.lp !== 'non' && g.lp !== 'partout' ? logS(g, g.lp === 'gros' ? 0 : 6, g.lp === 'gros' ? -80 : -86, g.lp === 'gros' ? 1.2 : 0.46, logC(g)) : '');
}
// ---------- Baskets : de face sur le corps, de profil à plat ----------
function footG(g, x) {
  const c = g ? g.cut || 0 : 0, id = 'g' + (++UIDN), F = g ? filG(g, id) : {d: '', f: '#f3f1ec', a: '#f3f1ec', b: '#c9c2b8', t: '', l: ''}, so = lum(F.a) > 0.85 ? '#ddd6ca' : '#fff', H = c === 2 ? 5 : 3.2, tp = c === 1 ? -14 : -9.6;
  return F.d + `<path d="M${x - 5} ${-H}Q${x - 5.4} ${tp} ${x} ${tp - 0.4}Q${x + 5.4} ${tp} ${x + 5} ${-H}Z" fill="${F.f}"/><path d="M${x - 2} ${tp + 0.2}H${x + 2}L${x + 2.6} ${-H - 1.6}H${x - 2.6}Z" fill="${F.b}"/>` + (c === 3 ? `<path d="M${x - 4.6} ${-H - 3.4}H${x + 4.6}V${-H - 1.2}H${x - 4.6}Z" fill="${F.b}"/>` : lnG(`M${x - 2} ${-H - 3}H${x + 2}M${x - 1.8} ${-H - 4.8}H${x + 1.8}`, '#fff', 0.8)) + `<rect x="${x - 6}" y="${-H - 0.4}" width="12" height="${H + 0.6}" rx="1.700" fill="${so}"/>` + (c === 2 ? lnG(`M${x - 5} -1.200H${x + 5}`, F.b, 0.9) : '');
}
function shoeFlat(g) {
  const c = g.cut || 0, id = 'g' + (++UIDN), F = filG(g, id), hi = c === 1, ck = c === 2, so = lum(F.a) > 0.85 ? '#e4ddd1' : '#fff', dk = mixC(F.a, -0.2);
  const up = hi ? 'M9 48Q7 26 11 8Q22 3 36 7Q36 20 46 26Q58 33 74 35Q92 37 94 48Z' : 'M9 48Q5 34 11 21Q18 15 31 19Q38 26 47 27Q58 33 74 35Q92 37 94 48Z';
  return F.d + `<path d="${hi ? 'M30 12L39 2 48 8 50 28 40 26Z' : 'M27 20L37 9 47 15 50 30 42 28Z'}" fill="${F.b}"/>` + bit(up, F, id, {sh: 'M0 40H100V60H0Z'}) + `<path d="M74 35Q92 37 94 48H72Q70 40 74 35Z" fill="${mixC(F.a, 0.14)}"/>` + `<path d="${hi ? 'M9 48Q7 26 11 8L19 5.500Q17 26 22 48Z' : 'M9 48Q5 34 11 21L19 17.500Q17 32 22 48Z'}" fill="${F.b}"/>` + (c === 3 ? `<path d="M36 22L58 30 55 37 32 29ZM46 ${hi ? 24 : 27}L66 34 64 41 42 35Z" fill="${F.b}" stroke="rgba(0,0,0,.16)" stroke-width=".8"/>` : lnG(hi ? 'M37 12L47 9M37 18L49 15M41 24L52 21M48 28L57 25M55 31L63 28' : 'M39 22L49 18M45 26L54 22M52 29L60 25M59 32L66 29', '#fff', 2.2)) + lnG('M24 44Q36 34 60 40', dk, 1.4, 'opacity=".55"') +
    (ck ? `<path d="M5 46H96Q99 52 95 60Q92 64 84 62L70 60 54 63 38 60 22 63 10 61Q3 58 5 46Z" fill="${so}"/>` + lnG('M7 52H95', F.b, 1.8) : `<path d="M7 47H95Q98 52 95 57Q94 59 88 59H12Q6 59 6 54Z" fill="${so}"/>` + lnG('M8 53.500H95', 'rgba(0,0,0,.14)', 1)) + (g.lg && g.lp && g.lp !== 'non' && g.lp !== 'partout' ? logS(g, 33, 38, g.lp === 'gros' ? 1.4 : 0.8, logC(g)) : '');
}
// ---------- Sur la tête : la même casquette que dans toute la série ----------
const hatK = g => g.p === 'casquette' ? ['cap', 'capb', 'bob', 'visor'][g.cut || 0] : ['bonnet', 'bonnet', 'bonnet', 'capuche'][g.cut || 0];
// la cagoule : tout le visage, sauf les yeux et la mauvaise foi
const CGL = ['M37 101Q42 91 38 79Q32 67 33 50C34 25 46 16.500 60 16.500S86 25 87 50Q88 67 82 79Q78 91 83 101Q60 108 37 101Z', 'M60 44.500C73 44.500 79.500 50 79.500 58S73 71 60 71 40.500 66 40.500 58 47 44.500 60 44.500Z'];
function hatG(g, flat) {   // dans le repère du buste, 120 × 120
  const id = 'g' + (++UIDN), F = filG(g, id), k = hatK(g); let s = '';
  if (k === 'visor') s = `<path d="M36 47Q60 38 84 47V40Q60 31 36 40Z" fill="${F.f}"/><path d="M32 51C40 41 76 40 92 53C80 50 52 49 34 54.500C31 55 30.500 53 32 51Z" fill="${F.f}"/><path d="M32 51C40 41 76 40 92 53C80 50 52 49 34 54.500Z" fill="rgba(0,0,0,.26)"/>`;
  else if (k === 'bonnet') { const lg1 = g.cut === 2 ? 'M36 48Q34 8 62 8Q92 9 88 40L84 50Z' : 'M36 50C31 17 89 17 84 50Z', fold = 'M34.500 45Q60 36 85.500 45V55.500Q60 47 34.500 55.500Z', rb = []; for (let x = 38; x < 84; x += 4.6) rb.push(`M${x} ${(47 - (1 - Math.pow((x - 60) / 26, 2)) * 4).toFixed(1)}v6.500`);
    s = (g.cut === 1 ? `<circle cx="60" cy="18" r="9.500" fill="${F.b}"/><circle cx="57" cy="15" r="3.200" fill="rgba(255,255,255,.35)"/>` : '') + bit(lg1, F, id, {sh: 'M70 0Q80 24 76 52H110V0Z'}) + `<path d="${fold}" fill="${mixC(F.a, 0.12)}"/>` + lnG(rb.join(''), 'rgba(0,0,0,.18)', 1.1); }
  else if (k === 'capuche') s = (flat ? `<path d="${CGL[1]}" fill="${mixC(F.a, -0.62)}"/>` : '') + `<path d="${CGL[0]}${CGL[1]}" fill-rule="evenodd" fill="${F.f}"/><path d="M71 18.500C83 23 87.500 34 87 50Q88 67 82 79Q78 91 83 101L73 103.500Q71 88 75 77Q80 71 81.500 58Q80 38 71 18.500Z" fill="rgba(0,0,0,.17)"/><path d="${CGL[1]}" fill="none" stroke="rgba(0,0,0,.26)" stroke-width="2.400"/><path d="M41 88Q60 95 79 88M39.500 94Q60 101 81 94" stroke="rgba(0,0,0,.13)" stroke-width="1.500" fill="none"/>`;
  else s = HATS[k](F.f);
  if (g.lg && g.lp && g.lp !== 'non') s += k === 'capuche' ? logS(g, 60, 31, 1, logC(g)) : k === 'cap' || k === 'capb' || k === 'bonnet' ? (k === 'cap' ? `<circle cx="59" cy="33" r="7.400" fill="${F.a}"/>` : '') + logS(g, 59, k === 'bonnet' ? 48.5 : 33, k === 'bonnet' ? 0.8 : 1.2, logC(g)) : '';
  return F.d + s;
}
// ---------- Les sacs ----------
function bagFlat(g) {
  const c = g.cut || 0, id = 'g' + (++UIDN), F = filG(g, id), dk = mixC(F.a, -0.24), LG1 = (x, y, k) => g.lg && g.lp && g.lp !== 'non' && g.lp !== 'partout' ? logS(g, x, y, k * (g.lp === 'gros' ? 1.5 : 0.8), logC(g)) : '';
  if (c === 0) return F.d + lnG('M33 40C33 12 67 12 67 40', dk, 4) + bit('M18 36H82L88 88Q50 93 12 88Z', F, id, {sh: 'M62 30H100V100H68Z'}) + lnG('M19 41H81', F.dk, 1) + LG1(50, 64, 2.6);
  if (c === 1) return F.d + lnG('M4 40Q50 14 96 40', dk, 5) + `<rect x="44" y="22" width="12" height="8" rx="2" fill="#c9ced8"/>` + bit('M16 44Q50 34 84 44Q90 62 76 74Q50 82 24 74Q10 62 16 44Z', F, id, {sh: 'M62 30H100V100H68Z'}) + lnG('M20 52Q50 43 80 52', '#d6dae2', 1.8) + LG1(50, 63, 1.9);
  if (c === 2) return F.d + lnG('M42 16Q42 6 50 6T58 16', dk, 4) + bit('M24 34Q24 12 50 12T76 34V86Q50 92 24 86Z', F, id, {sh: 'M62 8H100V100H64Z'}) + `<path d="M31 56H69V82Q50 86 31 82Z" fill="rgba(0,0,0,.13)" stroke="${F.dk}" stroke-width="1"/>` + lnG('M31 62H69M28 34Q50 26 72 34', '#d6dae2', 1.6) + LG1(50, 44, 1.6);
  return F.d + lnG('M22 44Q26 8 50 8T78 44', '#e0b64a', 2.6, 'stroke-dasharray="4 2.500"') + bit('M20 42H80Q86 60 82 78Q50 84 18 78Q14 60 20 42Z', F, id, {sh: 'M62 30H100V100H66Z'}) + `<path d="M20 42H80L74 60Q50 66 26 60Z" fill="${mixC(F.a, 0.1)}"/>` + `<circle cx="50" cy="62" r="3.400" fill="#e0b64a"/>` + LG1(50, 51, 1.3);
}
function bagWorn(g) { const c = g.cut || 0, F1 = hx(g.c1); if (c === 1) return lnG('M-13 -95L12 -72', mixC(F1, -0.2), 2.4) + `<g transform="translate(-6 -90) rotate(28) scale(.2)">${bagFlat(g)}</g>`; if (c === 2) return mir(lnG('M9 -99Q11 -88 12.500 -78', mixC(F1, -0.15), 3.4)); const k = c === 0 ? 0.24 : 0.17; return `<g transform="translate(${-20 - 50 * k} ${c ? -62 : -63}) scale(${k})">${bagFlat(g)}</g>`; }

// ---------- À plat : la vignette d'une pièce ----------
const ZON = {tee: 'top', hoodie: 'top', chemise: 'top', pull: 'top', veste: 'top', doudoune: 'top', manteau: 'top', jean: 'bot', jogging: 'bot', short: 'bot', jupe: 'jup', robe: 'rob', baskets: 'foot', casquette: 'head', bonnet: 'head', sac: 'bag'};
const VBX = {top: [-41, -120, 82], manteau: [-54, -119, 108], bot: [-40, -76, 80], short: [-26, -77, 52], jup: [-28, -78, 56], rob: [-42, -106, 84], foot: [-4, -20, 108], head: [20, 0, 80], bag: [-5, -5, 110]};
function garG(g, o) { const z = ZON[g.p]; return z === 'top' ? topG(g, o) : z === 'bot' ? botG(g, o) : z === 'jup' ? jupG(g) : z === 'rob' ? robG(g, o) : z === 'foot' ? shoeFlat(g) : z === 'head' ? hatG(g, 1) : bagFlat(g); }
function gpic(g, o) {
  o = o || {}; const B = VBX[g.p] || VBX[ZON[g.p]], bg = o.bg === 0 ? '' : `<rect x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[2]}" fill="${o.bg || '#efe4e9'}"/><ellipse cx="${B[0] + B[2] / 2}" cy="${B[1] + B[2] * 0.5}" rx="${B[2] * 0.42}" ry="${B[2] * 0.42}" fill="#fff" opacity=".45"/>`;
  return `<svg class="gp ${o.c || ''}" viewBox="${B[0]} ${B[1]} ${B[2]} ${B[2]}" aria-hidden="true">${bg}${garG(g, {flat: 1})}</svg>`;
}
// ---------- Portée : quelqu'un, habillé de la tête aux pieds. p = null : un mannequin de vitrine ----------
// fit = {top, bot, coat, foot, head, bag} ; une robe va dans top
function model(p, fit, o) {
  o = o || {}; fit = fit || {}; const L = p ? p.lk || {} : {}, sk = p ? SKN[L.sk || 0] : ['#ece6e0', '#d3cac2'], T = fit.top, B = fit.bot, C = fit.coat, dress = T && T.p === 'robe', long1 = T && TOPS[T.p] && TOPS[T.p].sl || C, hd = fit.head, W = o.walk;
  const leg = x => `<path d="M5.600 -60L${x} -5" stroke="${sk[0]}" stroke-width="7" stroke-linecap="round" fill="none"/>${footG(fit.foot, x)}`;
  let s = ''; if (p) { const q = hd ? Object.assign({}, p, {lk: Object.assign({}, L, {hat: 'cap'})}) : Object.assign({}, p, {lk: Object.assign({}, L, {hat: null})}); s += `<g transform="translate(-25.200 -143) scale(.42)">${bust(q, {part: 'back'})}</g>`; }
  else s += lnG('M0 -60V-1', '#b9afa7', 2.4) + '<ellipse cx="0" cy="-.5" rx="13" ry="3" fill="#b9afa7"/>';
  // les bras, le buste
  const arm = 'M12 -93Q18.400 -89 18.200 -78L19.200 -62'; s += mir(`<path d="${arm}" stroke="${sk[0]}" stroke-width="6.200" stroke-linecap="round" fill="none"/>`) + `<path d="M-6 -100L-13 -97Q-14 -90 -11 -84L-9.400 -70L-11 -57H11L9.400 -70L11 -84Q14 -90 13 -97L6 -100Z" fill="${sk[0]}"/><rect x="-3.700" y="-107" width="7.400" height="11" rx="2.600" fill="${sk[0]}"/><path d="M-3.700 -101.500Q0 -98.500 3.700 -101.500V-99Q0 -96 -3.700 -99Z" fill="rgba(0,0,0,.14)"/>`;
  const dressed = B && ZON[B.p] === 'bot'; if (dressed) s += botG(B, {leg, walk: W}); else if (p || fit.foot) s += `<g class="${W ? 'lgL' : ''}" style="transform-origin:0 -58px"><g transform="scale(-1 1)">${leg(5.8)}</g></g><g class="${W ? 'lgR' : ''}" style="transform-origin:0 -58px">${leg(5.8)}</g>`;
  if (B && B.p === 'jupe') s += jupG(B); if (dress) s += robG(T, {}); else if (T) s += topG(T, {noSl: C ? 1 : 0});
  if (C) { const id = 'cc' + (++UIDN), h = TOPS[C.p].hem[C.cut || 0]; s += topG(C, {open: 1}) + (T || !p ? `<clipPath id="${id}"><path d="M-4.200 -102Q0 -97 4.200 -102L6.800 ${h + 4}H-6.800Z"/></clipPath><g clip-path="url(#${id})">${B ? (ZON[B.p] === 'bot' ? botG(B, {}) : jupG(B)) : ''}${dress ? robG(T, {}) : T ? topG(T, {noSl: 1}) : ''}</g>` + lnG(`M-4.200 -101L-6.800 ${h + 1.5}M4.200 -101L6.800 ${h + 1.5}`, 'rgba(0,0,0,.28)', 1) : ''); }
  if (fit.bag) s += bagWorn(fit.bag); s += mir(`<circle cx="${long1 ? 19.6 : 19.3}" cy="${long1 ? -59.6 : -60.6}" r="3.500" fill="${sk[0]}"/>`);
  if (p) { const q = Object.assign({}, p, {lk: Object.assign({}, L, {hat: hd ? 'cap' : null})}); let f = bust(q, {part: 'front', mood: o.mood}); if (hd) f = f.replace(HATS.cap(q.lk.hatc || '#1b1f45'), ''); s += `<g transform="translate(-25.200 -143) scale(.42)">${f}${hd ? hatG(hd) : ''}</g>`; }
  else s += `<ellipse cx="0" cy="-117" rx="8.600" ry="11" fill="#ece6e0"/><path d="M3 -127.500Q8.600 -124 8.600 -117T3 -106.500Q6 -117 3 -127.500Z" fill="#d3cac2"/>` + (hd ? `<g transform="translate(-23.400 -139.500) scale(.39)">${hatG(hd)}</g>` : '');
  return o.raw ? s : `<g transform="translate(${o.x || 0} ${o.y || 0}) scale(${o.k || 1})">${s}</g>`;
}
// une tenue complète autour d'une pièce : le reste s'accorde
function fitOf(g, seed) {
  const r = rng('ft' + (seed || g.id || g.p) + g.c1), p1 = a => a[Math.floor(r() * a.length)], z = ZON[g.p], N = lum(hx(g.c1)) > 0.5 ? ['noir', 'marine', 'brut', 'chocolat'] : ['blanc', 'ecru', 'gris', 'delave'], c = p1(N), w = (p, c1, fa, cut) => ({p, c1, c2: 'blanc', mo: 'uni', fa: fa || 'cot', cut: cut == null ? 1 : cut, lp: 'non'}), F = {foot: w('baskets', p1(['blanc', 'noir', 'ecru']), 'cot', p1([0, 0, 1, 2]))};
  if (z === 'top') { if (['veste', 'doudoune', 'manteau'].includes(g.p)) { F.coat = g; F.top = w(p1(['tee', 'pull', 'hoodie']), c); } else F.top = g; F.bot = g.p === 'tee' && r() < 0.25 ? w('short', p1(['ecru', 'noir', 'kaki'])) : w(p1(['jean', 'jean', 'jogging']), p1(['brut', 'noir', 'delave', 'ecru']), 'denim', p1([0, 1, 1, 2])); if (F.bot.p === 'jogging') F.bot.fa = 'cot'; }
  else if (z === 'bot' || z === 'jup') { F.bot = g; F.top = w(p1(['tee', 'pull', 'chemise', 'hoodie']), c); } else if (z === 'rob') F.top = g;
  else { F.top = w(p1(['hoodie', 'pull', 'tee']), c); F.bot = w('jean', p1(['brut', 'noir', 'delave']), 'denim'); F[z] = g; } return F;
}
// sur un cintre, vue de côté, pour les portants
function hangS(g, x, y, k) { const id = 'h' + (++UIDN), F = filG(g, id), z = ZON[g.p], h = z === 'rob' || g.p === 'manteau' ? 44 : z === 'bot' ? 38 : 28; return `<g transform="translate(${x} ${y}) scale(${k || 1})">${F.d}<path d="M0 -6q3 0 3 2.500T0 0v2" stroke="#8d8790" stroke-width="1.200" fill="none"/><path d="M0 1L-5.500 5V${h}H5.500V5Z" fill="${F.f}"/><path d="M1.500 2L5.500 5V${h}H1.500Z" fill="rgba(0,0,0,.14)"/></g>`; }
const rackS = (x, y, w, L, k) => { k = k || 1; const n = Math.max(1, Math.floor(w / 11)), it = []; for (let i = 0; i < n; i++) if (L.length) it.push(hangS(L[i % L.length], x + 7 + i * ((w - 14) / Math.max(1, n - 1)), y + 5, k)); return `<path d="M${x} ${y}H${x + w}" stroke="#6b6470" stroke-width="3" stroke-linecap="round"/><path d="M${x + 1.5} ${y}V${y + 58 * k}M${x + w - 1.5} ${y}V${y + 58 * k}" stroke="#6b6470" stroke-width="2.600"/><path d="M${x - 5} ${y + 58 * k}h13M${x + w - 8} ${y + 58 * k}h13" stroke="#6b6470" stroke-width="2.600" stroke-linecap="round"/>${it.join('')}`; };
// une pile bien pliée
const pileS = (x, y, L, n) => { let s = ''; for (let i = 0; i < (n || 4); i++) { const g = L[i % Math.max(1, L.length)], c = g ? hx(g.c1) : '#d9cdd3'; s += `<rect x="${x - 11 + (i % 2)}" y="${y - 5 - i * 5}" width="22" height="5" rx="2" fill="${c}"/><rect x="${x + 3 + (i % 2)}" y="${y - 5 - i * 5}" width="8" height="5" rx="2" fill="rgba(0,0,0,.13)"/>`; } return s; };
