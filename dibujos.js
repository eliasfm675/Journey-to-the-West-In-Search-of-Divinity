// Dibujos: personajes, paisaje y decorado, todo con trazos en canvas (sin imágenes).
// Cada personaje se dibuja con los pies en (0,0) y mirando a la derecha.
const TINTA = '#221a2e', cacheP = {};
const P = s => cacheP[s] || (cacheP[s] = new Path2D(s));
const F = (c, col, s, w = 1.7) => { const p = P(s); c.fillStyle = col; c.fill(p); if (w) { c.strokeStyle = TINTA; c.lineWidth = w; c.stroke(p); } };
const L = (c, col, w, s) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(P(s)); };
const O = (c, col, x, y, rx, ry = rx, w = 1.7, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fillStyle = col; c.fill(); if (w) { c.strokeStyle = TINTA; c.lineWidth = w; c.stroke(); } };
// Miembro articulado: hombro/cadera, codo/rodilla, mano/pie
const M = (c, col, w, x1, y1, x2, y2, x3, y3) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(x2, y2, x3, y3); c.strokeStyle = TINTA; c.lineWidth = w + 3; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const onda = (c, col, w, x, y, dx, dy, t, amp) => { // cinta o pluma que ondea
  c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x + dx * .3, y + dy * .3 + Math.sin(t) * amp, x + dx * .7, y + dy * .7 - Math.sin(t + 1) * amp, x + dx, y + dy + Math.sin(t + 2) * amp);
  c.strokeStyle = TINTA; c.lineWidth = w + 2.4; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
};
function pluma(c, col, x, y, dx, dy, t) { // pluma de faisán: sube, se arquea y cae hacia atrás, acabada en punta
  const k = Math.sin(t) * 5, X = x + dx, Y = y + dy + k; c.beginPath(); c.moveTo(x - 2, y);
  c.bezierCurveTo(x - 4, y - 38, X + 12, y - 52 + k, X, Y); c.bezierCurveTo(X + 16, y - 43 + k, x + 3, y - 30, x + 3, y); c.closePath();
  c.fillStyle = col; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.5; c.stroke();
}
function piernas(c, e, col, bota, sep = 6, alto = 26, w = 8) {
  const f = e.fase || 0, anda = Math.min(1, Math.abs(e.vx || 0) / 2);
  if (e.nado > .3) { // cada uno nada a su manera: Wukong patalea, Bajie encoge y estira como una rana, Wujing ondula como un pez
    for (const s of [-1, 1]) {
      const b = e.braz || 0; let rx = s * sep * .6 + 3, ry = -alto / 2, px, py;
      if (e.estilo === 'rana') { const k = (1 + Math.sin(b)) / 2; rx = s * (sep + 9 * k); ry = -alto * .5 - 5 * k; px = s * (sep * .5 + 15 * Math.sin(b * .5) ** 2 * (1 - k) + 3); py = -k * 13 + 3; }
      else if (e.estilo === 'pez') { const o = Math.sin(b); rx = s * 3 + o * 6; px = s * 3 - Math.sin(b + 1.1) * 13; py = 2; }
      else { const o = Math.sin(b * 2 + (s > 0 ? Math.PI : 0)); rx += o * 4; px = s * 2 + o * 11; py = 1 - Math.abs(o) * 2; }
      M(c, col, w, s * sep * .5, -alto, rx, ry, px, py - 4); c.save(); c.translate(px, py - 3); c.rotate(.95 + (px - rx) * -.03); F(c, bota, 'M-5,-7 L4,-7 Q12,-4 12,0 L-5,0Z'); c.restore();
    }
    return;
  }
  for (const s of [-1, 1]) {
    const a = f + (s > 0 ? Math.PI : 0), cojea = e.cansa && s > 0 ? .4 : 1; // cansado, arrastra una pierna
    let px = s * sep * .7 + Math.sin(a) * 13 * anda * cojea, py = -Math.max(0, Math.cos(a)) * 9 * anda * (e.cansa ? cojea * .7 : 1);
    if (e.aire) { px = s > 0 ? 11 : -9; py = s > 0 ? -12 : -4; }
    M(c, col, w, s * sep * .6, -alto, s * sep * .6 + 5, -alto / 2 + py * .6, px, py - 4);
    c.save(); c.translate(px, py); F(c, bota, 'M-5,-7 L4,-7 Q12,-4 12,0 L-5,0Z'); c.restore();
  }
}
// Postura del tronco: con poca vida va encorvado y respira hondo. Las piernas se dibujan fuera de ella.
const jadeo = (e, t) => Math.sin(t * .13), libre = e => e.atk == null && e.ext == null && !e.mira && !e.embiste;
function encorva(c, e, t) { if (!e.cansa || e.nado > .3) return; const j = jadeo(e, t), v = Math.min(1, Math.abs(e.vx || 0) / 2); c.translate(0, -24); c.rotate(libre(e) ? .28 + j * .035 + v * .06 : .07); c.scale(1 + j * .012, 1 + j * .028); c.translate(0, 24 + Math.abs(Math.sin(e.fase || 0)) * 3 * v); }
function cabizbajo(c, e, t) { if (e.nado > .3) c.rotate(-(e.incl || 0) * .72); else if (e.duele) c.rotate(-.22 + Math.sin(t * 1.3) * .06); else if (e.cansa) c.rotate(.1 + jadeo(e, t) * .07); }
// Cara de dolor o de cansancio: párpados caídos o apretados, cejas de pena, boca abierta y sudor
function apuro(c, e, t, { x1, x2, y, r, piel, bx, by, fx, fy }) {
  if (!e.cansa && !e.duele) return; const j = jadeo(e, t), aprieta = e.duele || t % 150 < 26;
  for (const [x, s] of [[x1, 1], [x2, -1]]) {
    if (aprieta) { O(c, piel, x, y, r + 1.2, r + 1, 0); L(c, TINTA, 1.7, s > 0 ? `M${x - r},${y - 2} L${x + r - .5},${y} L${x - r},${y + 2}` : `M${x + r},${y - 2} L${x - r + .5},${y} L${x + r},${y + 2}`); }
    else { c.save(); c.beginPath(); c.rect(x - r - 2, y - r - 2, 2 * r + 4, r + 1.8); c.clip(); O(c, piel, x, y, r + .6, r + .6, 0); c.restore(); L(c, TINTA, 1.5, `M${x - r},${y - .2} L${x + r},${y - .2}`); }
    L(c, TINTA, 1.6, s > 0 ? `M${x - r},${y - r - .5} L${x + r},${y - r - 3.2}` : `M${x - r},${y - r - 3.2} L${x + r},${y - r - .5}`);
  }
  const h = e.duele ? 3.4 : 2.6 + j * 1.3; O(c, '#6b1a22', bx, by, e.duele ? 5 : 3.6, h, 1.2); if (!e.duele) O(c, '#ee8a86', bx + .6, by + h * .5, 2.2, 1.3, 0);
  if (e.nado > .3) return;
  for (const [k, dx] of [[0, 0], [38, 7]]) { const n = (t + k) % 76; if (n < 46) { c.save(); c.globalAlpha *= 1 - Math.max(0, n - 32) / 14; c.translate(fx - dx - n * .16, fy + n * n * .013); F(c, '#9fe3f5', 'M0,-5 Q4,1 0,3.4 Q-4,1 0,-5Z', 1); c.restore(); } }
}
// Brazo que rema: gira entero alrededor del hombro
function brazo(c, col, w, x, y, a, largo, mano, rm) { const X = x + Math.cos(a) * largo, Y = y + Math.sin(a) * largo; M(c, col, w, x, y, x + Math.cos(a - .35) * largo * .55, y + Math.sin(a - .35) * largo * .55, X, Y); O(c, mano, X, Y, rm); }
function baston(c, x, y, a, atras, delante, [q1, q2, q3] = ['#b3202a', '#e8604a', '#ffd34d']) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = TINTA; c.fillRect(-atras - 1.5, -4.5, atras + delante + 3, 9);
  c.fillStyle = q1; c.fillRect(-atras, -3, atras + delante, 6);
  c.fillStyle = q2; c.fillRect(-atras, -3, atras + delante, 1.8);
  c.fillStyle = q3; c.fillRect(-atras, -3.6, 12, 7.2); c.fillRect(delante - 12, -3.6, 12, 7.2);
  c.fillStyle = '#fff3b8'; c.fillRect(-atras, -3, 12, 1.8); c.fillRect(delante - 12, -3, 12, 1.8);
  c.restore();
}
function nube(c, x, y, e = 1, col = '#fff', som = '#8fc3d6') {
  c.save(); c.translate(x, y); c.scale(e, e);
  F(c, col, 'M-44,8 Q-58,6 -52,-4 Q-46,-12 -36,-8 Q-32,-22 -16,-18 Q-4,-30 12,-19 Q28,-24 32,-9 Q46,-12 50,-1 Q54,9 40,9 Z');
  L(c, som, 2.4, 'M-36,-1 Q-30,-9 -24,-2 Q-22,4 -28,3 M-10,-8 Q0,-18 8,-8 Q11,1 2,1 Q-4,-1 0,-6 M22,-2 Q30,-9 35,-2 Q35,4 29,2');
  c.restore();
}

const lim01 = v => Math.max(-1, Math.min(1, (v || 0) / 6));
const DIB = {
  wukong(c, e, t) {
    const X = e.falso ? { ...BASE.wukong, ro: '#6a3fa0', pa: '#2f9c82', pe: '#6a5a58', pi: '#3a3458', c: '#d8d0e0' } : viste('wukong', e.traje); // e.traje: ver trajes.js
    const v = Math.min(1, Math.abs(e.vx || 0) / 4), k = Math.sin(t * .07);
    if (e.nube) nube(c, 0, 8, .85);
    if (X.atras) X.atras(c, t); if (X.capa) X.capa(c, t, v);
    onda(c, X.pe, 4, -8, -26, -26, -8 - v * 6, t * .12, 8);                       // cola
    onda(c, X.pa, 5, -4, -50, -30 - v * 16, 6 - v * 10, t * .17, 5);              // pañuelo
    let a = -1.3, hx = 15, hy = -33, at = 34, de = 46;
    if (v > .3) { a = -.3; at = 42; de = 36; hx = 12; }
    if (e.aire) { a = -.75; at = 40; de = 40; }
    let arco = null;
    if (e.atk != null) {
      const p = 1 - (1 - e.atk) ** 3;
      a = e.golpe === 2 ? -1.6 + p * 6.6 : e.golpe === 1 ? .9 - p * 2.9 : -2.3 + p * 3.1;
      hx = 5 + Math.cos(a) * 15; hy = -44 + Math.sin(a) * 15; at = 16; de = 66; arco = p;
    }
    if (e.ext != null) { a = 0; hx = 18; hy = -40; at = 24; de = 56 + 290 * Math.sin(Math.min(1, e.ext * 1.15) * Math.PI); }
    const nada = e.nado > .3 && libre(e), flojo = e.cansa && libre(e) && !nada && !e.aire, b = e.braz || 0;
    if (flojo) { a = -1.84; hx = 31; hy = -43; at = 34; de = 26; }                    // el bastón, de muleta
    c.save(); encorva(c, e, t);
    if (nada) brazo(c, X.ro, 8, -4, -48, b + Math.PI, 23, X.pe, 4.6);
    else if (flojo) { M(c, X.ro, 8, -7, -48, -15, -36, 2, -27); O(c, X.pe, 2, -27, 4.6); }
    else M(c, X.ro, 8, -7, -48, -14, -40, e.mira ? 6 : -4, e.mira ? -62 : -34);         // brazo de atrás
    c.restore(); piernas(c, e, X.pt, X.bo); c.save(); encorva(c, e, t);
    if (nada) baston(c, -9, -40, -1.25, 40, 40, X.vara);                                       // al nadar lo lleva a la espalda
    F(c, X.to || X.ro, 'M-11,-53 Q0,-58 11,-53 L13,-26 Q0,-21 -13,-26Z');
    F(c, X.cu, 'M-6,-55 L2,-40 L12,-52 L9,-56Z', 1.2);
    F(c, X.pi, 'M-14,-33 L14,-33 L18,-15 L11,-19 L6,-12 L0,-18 L-6,-12 L-11,-18 L-18,-14Z');   // piel de tigre
    if (!X.liso) L(c, TINTA, 2, 'M-10,-31 L-12,-22 M-4,-31 L-5,-21 M3,-31 L4,-21 M9,-31 L12,-21');
    F(c, X.ci, 'M-14,-36 L14,-36 L14,-31 L-14,-31Z', 1.2); if (X.torso) X.torso(c, t);
    // cabeza
    c.save(); c.translate(2, -67 + k * .8); if (e.aturd) c.rotate(Math.sin(t * .8) * .12); cabizbajo(c, e, t);
    if (X.pluma) { pluma(c, X.pa, 0, -14, -46 - v * 10, 2 + v * 8, t * .08); pluma(c, X.ro, 5, -15, -36 - v * 12, -16 + v * 8, t * .08 + .7); }
    O(c, X.pe, -14, 1, 5, 6); O(c, X.oreja, -14, 1, 2.4, 3.2, 0);
    F(c, X.pe, 'M-15,2 Q-17,-16 0,-17 Q17,-16 16,1 L20,5 L15,7 L16,12 L9,13 Q1,19 -7,13 L-14,13 L-13,8 L-19,6Z');
    F(c, X.c, 'M3,-6 Q-6,-13 -8,-3 Q-9,4 -3,7 Q-3,14 5,14 Q13,13 12,7 Q17,3 15,-4 Q12,-12 3,-6Z', 1.1);
    F(c, X.ma, 'M3,-5 Q-5,-11 -6,-3 Q-3,2 1,1Z M4,-5 Q12,-11 14,-3 Q11,2 6,1Z', 0);
    const ojo = e.mira ? '#fff6b0' : X.ojo;
    O(c, ojo, -1.5, -2.5, 3, e.aturd ? .8 : 3, 1.1); O(c, ojo, 9, -2.5, 3, e.aturd ? .8 : 3, 1.1);
    if (!e.mira && !e.aturd) { O(c, TINTA, -.5, -2.3, 1.3, 1.6, 0); O(c, TINTA, 10, -2.3, 1.3, 1.6, 0); }
    L(c, TINTA, 1.5, 'M0,9 Q5,12 10,8 M3,4 L4,5 M6,5 L7,4');
    apuro(c, e, t, { x1: -1.5, x2: 9, y: -2.5, r: 3, piel: X.ma, bx: 5, by: 9.5, fx: -10, fy: -8 });
    if (X.gorro) X.gorro(c, t); else { F(c, '#ffd34d', 'M-15,-6 Q1,-16 16,-7 L16,-11 Q1,-21 -15,-11Z', 1.4);              // diadema
    F(c, '#ffd34d', 'M-1,-15 Q2,-24 6,-19 Q10,-23 10,-14Z', 1.3); O(c, X.pa, 4.5, -15, 1.9, 1.9, 0); }
    c.restore();
    if (arco != null && arco < .97) {                                                  // estela del golpe
      const g = e.golpe, a0 = g === 2 ? a - 2.6 : g === 1 ? a + 1.5 : a - 1.5;
      c.save(); c.globalAlpha = .75 * (1 - arco * .6); c.beginPath(); c.arc(5, -44, 80, a0, a, g === 1); c.arc(5, -44, 48, a, a0 + (g === 1 ? -.4 : .4), g !== 1); c.closePath(); c.fillStyle = '#ffe27a'; c.fill(); c.restore();
    }
    if (nada) brazo(c, X.ro, 8, 6, -49, b, 24, X.pe, 4.8);
    else { baston(c, hx, hy, a, at, de, X.vara); M(c, X.ro, 8, 7, -49, (7 + hx) / 2 + 3, (hy - 49) / 2 + 7, hx, hy); O(c, X.pe, hx, hy, 4.8, 4.6); } if (X.hombro) X.hombro(c);
    c.restore();
  },

  piedra(c, e, t) { // la roca de la que nació, con su cara tallada
    F(c, '#8d95a3', 'M-31,0 Q-38,-22 -27,-44 Q-22,-70 2,-74 Q26,-72 29,-46 Q38,-20 31,0Z', 2);
    F(c, '#b3bbc7', 'M-20,-42 Q-16,-66 4,-69 Q20,-67 22,-52 Q4,-62 -8,-50 Q-16,-44 -20,-42Z', 0); F(c, '#6d7587', 'M12,0 Q24,-16 26,-40 Q36,-18 29,-1Z', 0);
    L(c, '#59607a', 2, 'M-26,-18 L-14,-24 L-10,-12 M20,-30 L27,-36 M-4,-6 L6,-10 L12,-4');
    F(c, '#c9d0d9', 'M3,-50 Q-8,-58 -11,-48 Q-12,-40 -5,-37 Q-5,-27 5,-27 Q15,-28 14,-37 Q21,-41 18,-49 Q15,-58 3,-50Z', 1.4);
    L(c, TINTA, 2, 'M-7,-45 Q-3,-42 0,-45 M7,-45 Q10,-42 14,-45 M0,-33 Q5,-30 10,-34'); F(c, '#ffd34d', 'M-20,-56 Q2,-68 24,-57 L24,-62 Q2,-74 -19,-62Z', 1.4);
    F(c, '#3fae8c', 'M-33,0 Q-30,-9 -22,-6 Q-16,-11 -10,-4 L-8,0Z', 1.3);
  },
  halcon(c, e, t) {
    const pica = e.pica > 0, a = pica ? -.5 : Math.sin(t * .28) * .75; c.save(); c.translate(0, -34); c.rotate(pica ? .6 : lim01(e.vy) * .25);
    onda(c, '#d8262c', 4, 2, -5, -46, 2, t * .2, 6);
    F(c, '#8a4f22', 'M-18,0 L-46,-8 L-42,0 L-48,7 L-18,8Z');
    const ala = (col, col2, k) => { c.save(); c.translate(0, -5); c.scale(1, k); F(c, col, 'M12,0 Q8,-32 -14,-56 Q-16,-46 -20,-48 Q-20,-38 -28,-38 Q-24,-28 -32,-25 Q-24,-8 -10,2Z'); L(c, col2, 2, 'M2,-8 Q-4,-28 -14,-42 M-4,-6 Q-12,-22 -22,-31'); c.restore(); };
    ala('#8a4f22', '#d39a4a', .75 * Math.cos(a) * (a > 0 ? -.6 : 1) || .1);
    F(c, '#b06a2a', 'M-22,2 Q-12,-13 10,-12 Q22,-22 32,-12 Q34,-4 26,2 Q10,16 -8,11 Q-18,9 -22,2Z'); F(c, '#fbdcb8', 'M24,-1 Q10,13 -6,9 Q8,4 14,-4Z', 0);
    F(c, '#ffd34d', 'M31,-12 Q42,-10 41,-1 Q36,-5 30,-4Z', 1.4); O(c, '#ffd84a', 25, -10, 3, 3, 1.1); O(c, TINTA, 26, -10, 1.3, 1.5, 0); F(c, '#ffd34d', 'M14,-16 Q22,-24 32,-15 L32,-19 Q22,-28 13,-19Z', 1.2);
    L(c, '#ffd34d', 3, 'M0,11 L-3,19 L3,20 M7,10 L6,18 L12,18');
    ala('#c27a34', '#ffd98a', Math.sin(a) * -1 || .1); c.restore();
  },

  bajie(c, e, t) {
    const X = viste('bajie', e.traje), k = Math.sin(t * .05), emb = e.embiste;
    const nada = e.nado > .3 && libre(e), flojo = e.cansa && libre(e) && !nada && !e.aire, b = e.braz || 0, abre = (1 + Math.sin(b)) / 2;
    const ra = emb ? .15 : e.atk != null ? -2.3 + (1 - (1 - e.atk) ** 3) * 2.8 : flojo ? -1.84 : -1.2, rastrillo = (x, y, a) => {
      c.save(); c.translate(x, y); c.rotate(a);                                        // rastrillo de nueve dientes
      c.fillStyle = TINTA; c.fillRect(-42, -3.5, 100, 7); c.fillStyle = '#7b5230'; c.fillRect(-41, -2, 98, 4);
      F(c, '#d9a92f', 'M52,-20 L60,-20 L60,20 L52,20Z');
      for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(59, -20 + i * 4.6); c.lineTo(71, -18 + i * 4.6); c.lineTo(59, -16.5 + i * 4.6); c.fillStyle = '#f6e6a8'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = .9; c.stroke(); }
      c.restore();
    };
    if (X.capa) X.capa(c, t, Math.min(1, Math.abs(e.vx || 0) / 4)); c.save(); encorva(c, e, t);
    if (nada) { rastrillo(-20, -30, -1.4); brazo(c, X.ma, 10, -10, -52, -1.5 - abre * 1.7, 24, '#dc8f80', 5.2); }  // braza: los dos brazos se abren a la vez
    else if (flojo) { M(c, X.ma, 10, -14, -50, -27, -34, -8, -30); O(c, '#dc8f80', -8, -30, 5.2); }
    else M(c, X.ma, 10, -14, -50, -24, -40, -14, -32);
    c.restore(); piernas(c, e, X.pt, X.bo, 9, 24, 10); c.save(); encorva(c, e, t);
    F(c, X.ro, 'M-19,-56 Q0,-66 18,-56 Q27,-36 22,-18 Q0,-10 -22,-18 Q-28,-38 -19,-56Z');
    F(c, X.pa, 'M-3,-58 Q18,-54 20,-38 Q19,-24 4,-23 Q-8,-28 -9,-42Z', 1.3); if (X.ombligo) L(c, '#b8705f', 1.6, 'M7,-34 Q10,-32 12,-35');
    F(c, X.fa, 'M-24,-26 Q0,-15 24,-26 L23,-19 Q0,-8 -23,-19Z', 1.3); if (X.torso) X.torso(c, t);
    c.save(); c.translate(6, -72 + k); cabizbajo(c, e, t);
    if (X.gorro0) F(c, '#1d1a2b', 'M-15,-9 Q-4,-24 12,-13 L10,-5 L-14,-2Z');
    F(c, '#eaa898', 'M-15,2 Q-16,-13 1,-14 Q17,-12 17,3 Q14,16 0,16 Q-14,15 -15,2Z');
    c.save(); c.translate(-10, -8); c.rotate(k * .08); F(c, '#dc8f80', 'M2,-2 Q-16,-6 -20,12 Q-20,20 -12,16 Q-2,12 3,5Z'); c.restore();
    F(c, '#dc8f80', 'M8,-11 Q18,-18 22,-9 Q21,-2 13,-5Z');
    F(c, '#f6c5b6', 'M6,1 Q16,-3 24,1 Q27,7 23,12 Q12,14 6,10Z'); O(c, '#8c4a44', 17, 6, 1.7, 2.5, 0); O(c, '#8c4a44', 22, 6, 1.4, 2.2, 0);
    O(c, '#fff', 3, -3, 3.2, 3.2, 1.2); O(c, TINTA, 4.2, -2.7, 1.5, 1.7, 0); O(c, '#fff', 13, -4, 2.8, 3, 1.2); O(c, TINTA, 14, -3.7, 1.4, 1.6, 0);
    L(c, TINTA, 1.6, 'M5,14 Q12,18 18,13'); F(c, '#fff', 'M15,13 L17,8 L19,13Z', 1);
    if (e.nado > .3) O(c, '#eaa898', -2, 8, 6, 5.4, 1.2);                              // carrillos llenos de aire
    apuro(c, e, t, { x1: 3, x2: 13, y: -3.4, r: 3, piel: '#eaa898', bx: 11, by: 14.5, fx: -9, fy: -10 });
    if (X.gorro) X.gorro(c, t); else F(c, '#ffd34d', 'M-13,-9 Q2,-17 15,-9 L15,-12 Q2,-21 -13,-12Z', 1.2);
    c.restore();
    if (nada) brazo(c, X.ro, 11, 10, -52, -1.2 + abre * 2.1, 25, '#eaa898', 5.5);
    else { const x = flojo ? 39 : 22, y = flojo ? -50 : -38; rastrillo(x, y, ra); M(c, X.ro, 11, 14, -52, 26, flojo ? -42 : -48, x, y); O(c, '#eaa898', x, y, 5.5); } if (X.hombro) X.hombro(c);
    c.restore();
  },

  sha(c, e, t) {
    const X = viste('sha', e.traje), k = Math.sin(t * .045 + 1);
    const nada = e.nado > .3 && libre(e), flojo = e.cansa && libre(e) && !nada && !e.aire, o = Math.sin((e.braz || 0) - .9);
    c.save(); if (nada) { c.translate(0, -30); c.rotate(o * .1); c.translate(0, 30); } encorva(c, e, t);
    if (X.capa) X.capa(c, t, Math.min(1, Math.abs(e.vx || 0) / 4));
    if (nada) { M(c, X.ma, 9, -6, -60, 2, -78, 10, -98); O(c, '#4d8593', 10, -98, 4.6); }  // los brazos por delante, con el báculo como un arpón
    else if (flojo) { M(c, X.ma, 9, -11, -58, -22, -42, 3, -44); O(c, '#4d8593', 3, -44, 4.8); }
    else M(c, X.ma, 9, -11, -58, -20, -48, -12, -38);
    c.restore(); piernas(c, e, X.pt, X.bo, 7, 28, 9); c.save(); if (nada) { c.translate(0, -30); c.rotate(o * .1); c.translate(0, 30); } encorva(c, e, t);
    F(c, X.ro, 'M-15,-64 Q0,-71 15,-64 L19,-18 Q0,-10 -19,-18Z');
    F(c, X.fa, 'M-17,-40 L17,-40 L17,-34 L-17,-34Z', 1.3); L(c, X.ma, 2, 'M-5,-32 L-7,-15 M6,-32 L8,-15');
    if (X.torso) X.torso(c, t);
    for (let i = 0; i < 7; i++) { const a = .35 + i * .41; O(c, '#f4ead2', Math.cos(a) * 14, -61 + Math.sin(a) * 13, 3.4, 3.4, 1.1); }
    c.save(); c.translate(3, -81 + k); cabizbajo(c, e, t);
    F(c, '#7c2a22', 'M-16,8 Q-21,-14 -5,-18 Q14,-20 15,-4 L6,-6 L-10,4Z');
    F(c, '#5f9aa8', 'M-12,0 Q-12,-13 2,-13 Q15,-12 14,2 Q12,14 2,14 Q-11,13 -12,0Z');
    F(c, '#c03a28', 'M-13,3 Q-6,9 2,6 Q10,9 15,3 Q18,18 9,20 Q6,30 1,22 Q-9,24 -13,12Z');
    F(c, '#c03a28', 'M-6,-7 L1,-4 L1,-7Z M6,-4 L13,-7 L6,-8Z', .9);
    O(c, '#fff6d8', -1.5, -1.5, 2.9, 2.7, 1.1); O(c, TINTA, -.6, -1.3, 1.3, 1.5, 0); O(c, '#fff6d8', 9, -1.5, 2.7, 2.7, 1.1); O(c, TINTA, 9.8, -1.3, 1.3, 1.5, 0);
    F(c, '#4d8593', 'M3,-1 L7,5 L1,5Z', 1); if (X.diad) F(c, '#ffd34d', 'M-13,-8 Q1,-15 15,-8 L15,-12 Q1,-20 -13,-12Z', 1.2);
    apuro(c, e, t, { x1: -1.5, x2: 9, y: -1.5, r: 2.9, piel: '#5f9aa8', bx: 3.5, by: 10, fx: -10, fy: -9 }); if (X.gorro) X.gorro(c, t);
    c.restore();
    c.save(); if (nada) { c.translate(16, -92); c.rotate(-1.5); } else { c.translate(e.atk != null ? 26 : flojo ? 35 : 19, flojo ? -60 : -42); c.rotate(e.atk != null ? (e.golpe === 1 ? .7 - e.atk * 2.4 : -2 + (1 - (1 - e.atk) ** 3) * 2.4) : flojo ? -1.84 : -1.45); }                                   // báculo con media luna
    c.fillStyle = TINTA; c.fillRect(-42, -3.4, 96, 6.8); c.fillStyle = '#56657a'; c.fillRect(-41, -2, 94, 4);
    F(c, '#cfe3e8', 'M52,-3 Q58,-16 72,-15 Q62,-8 62,0 Q62,8 72,15 Q58,16 52,3Z'); F(c, '#cfe3e8', 'M-40,-4 L-54,-10 L-58,0 L-54,10 L-40,4Z');
    c.restore();
    if (nada) { M(c, X.ro, 10, 9, -60, 20, -76, 16, -92); O(c, '#5f9aa8', 16, -92, 5); }
    else { const x = flojo ? 35 : 19, y = flojo ? -60 : -42; M(c, X.ro, 10, 11, -59, 22, flojo ? -50 : -54, x, y); O(c, '#5f9aa8', x, y, 5); } if (X.hombro) X.hombro(c);
    c.restore();
  },

  tang(c, e, t) { // a lomos del caballo-dragón blanco; monta: 'pardo' es su primer caballo y 'pie', sin él
    const V = viste('tang', e.traje), pie = e.monta === 'pie', X = e.monta === 'pardo' ? { cu: '#b87a44', pa: '#8f5a2e', p2: '#a96c3a', co: '#4a2f22', cr: '#3a2420' } : { cu: '#fbfdfb', pa: '#dbe8ea', p2: '#fff', co: '#e9f3f4', cr: '#7fc7c4' };
    const f = e.fase || 0, v = Math.min(1, Math.abs(e.vx || 0) / 2), b = Math.sin(f * 2) * 1.5 * v, k = Math.sin(t * .04);
    c.save(); c.translate(0, b);
    if (pie) { c.translate(0, 34); c.save(); c.translate(0, -34 - b); piernas(c, e, '#e9e0cf', '#5a3a2a', 7, 18, 6); c.restore(); F(c, V.si, 'M-15,-62 L18,-62 L23,-42 Q0,-37 -21,-42Z'); L(c, V.sl, 2, 'M-19,-45 L21,-45'); } else {
    onda(c, X.co, 7, -34, -46, -20, 30, t * .06, 4);
    for (const [x, d] of [[-24, 0], [18, 2], [-16, Math.PI], [26, 5]]) M(c, d ? X.p2 : X.pa, 7, x, -34, x + 3 + Math.sin(f + d) * 7 * v, -18, x + Math.sin(f + d) * 13 * v, -3 - b - Math.max(0, Math.cos(f + d)) * 6 * v);
    F(c, X.cu, 'M-36,-50 Q-16,-58 12,-53 Q24,-56 32,-76 Q36,-90 46,-91 L48,-98 L52,-90 Q58,-84 68,-74 Q70,-66 62,-66 Q54,-68 50,-70 Q46,-52 36,-40 Q28,-28 6,-31 Q-24,-26 -36,-34 Q-42,-42 -36,-50Z');
    F(c, X.cr, 'M46,-94 Q32,-92 27,-74 Q22,-62 12,-54 Q26,-54 34,-70 Q36,-84 47,-88Z', 1.3);
    O(c, TINTA, 54, -80, 1.8, 2.2, 0); L(c, '#c8242b', 2.4, 'M60,-67 L55,-85 L44,-87 M58,-74 Q36,-60 18,-62');
    F(c, V.si, 'M-20,-56 L16,-56 L20,-34 L-22,-34Z'); L(c, V.sl, 2, 'M-19,-38 L17,-38'); }
    if (V.atras) V.atras(c, t);
    F(c, V.ro, 'M-14,-92 Q0,-98 12,-92 L18,-60 Q16,-46 24,-38 L10,-36 Q4,-50 -16,-54Z');
    L(c, V.li, 1.6, 'M-8,-94 L6,-52 M4,-95 L14,-58 M-13,-80 L15,-80 M-14,-67 L17,-67');
    F(c, V.ba, 'M-14,-92 L2,-94 L-12,-62 L-16,-58Z', 1.2); if (V.torso) V.torso(c, t);
    if (pie) { L(c, TINTA, 5.5, 'M24,-34 L24,-108'); L(c, '#c98a1e', 3, 'M24,-34 L24,-108'); O(c, 'transparent', 24, -116, 8, 8, 0); c.beginPath(); c.arc(24, -116, 8, 0, 7); c.strokeStyle = TINTA; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = '#ffd34d'; c.lineWidth = 3; c.stroke(); }
    M(c, V.ro, 8, 8, -86, 20, -80, 20, -72); F(c, '#fbdcb8', 'M17,-78 L25,-84 L26,-72 L18,-68Z', 1.2);
    c.save(); c.translate(1, -106 + k * .6);
    O(c, '#fbe0c4', 0, 2, 11, 12.5); O(c, '#fbe0c4', -9, 3, 2.6, 4, 1.2);
    if (V.gorro) V.gorro(c, t); else { F(c, '#ffd34d', 'M-12,-5 L-13,-17 L-7,-12 L-6,-23 L0,-15 L4,-25 L7,-15 L13,-21 L12,-5 Q0,-9 -12,-5Z'); O(c, '#d92f30', 3.4, -12, 2.2, 2.4, 0); O(c, '#d92f30', -6, -10, 1.6, 2, 0); }
    L(c, TINTA, 1.4, 'M0,2 Q2,4 4.5,2 M7,2 Q9,4 10.5,2 M-1,-2 L4,-2.6 M7,-2.6 L10.5,-2 M3,9 Q5.5,10.5 8,9'); O(c, '#d92f30', 5.6, -3.6, 1.1, 1.1, 0);
    c.restore(); c.restore();
  },

  hueso(c, e, t) {
    const p = e.prep || 0, arq = e.tipo === 'arquero', H = '#f3ecd6';
    const ax = p > 0 ? -8 : e.gol ? 26 : 16, ay = p > 0 ? -72 : e.gol ? -26 : -38;
    c.save(); if (e.dano) c.translate(Math.sin(t * 2) * 2, 0);
    M(c, H, 3.4, -5, -48, -12, -40, -6, -32);
    piernas(c, e, H, '#cfc3a4', 6, 26, 3.6);
    F(c, arq ? '#5a3a78' : '#3a4a78', 'M-10,-32 L10,-32 L13,-14 L7,-19 L3,-12 L-2,-18 L-7,-12 L-13,-16Z');
    M(c, H, 3.2, 0, -54, 0, -42, 0, -32); L(c, TINTA, 5.4, 'M-9,-50 Q0,-46 9,-50 M-8,-44 Q0,-40 8,-44 M-6,-38 Q0,-35 6,-38'); L(c, H, 3, 'M-9,-50 Q0,-46 9,-50 M-8,-44 Q0,-40 8,-44 M-6,-38 Q0,-35 6,-38');
    c.save(); c.translate(1, -66 + Math.sin(t * .08 + (e.x || 0)) * 1);
    F(c, H, 'M-12,0 Q-13,-14 1,-14 Q14,-13 13,-1 Q13,4 9,5 L8,11 L-3,11 L-5,6 Q-11,5 -12,0Z');
    O(c, TINTA, -.5, -2, 3.8, 4.2, 0); O(c, TINTA, 8, -2, 3.2, 4, 0); const oj = p > 0 ? '#ff5a3c' : '#7fe0e6'; O(c, oj, .2, -1.8, 1.7, 1.9, 0); O(c, oj, 8.4, -1.8, 1.5, 1.8, 0);
    L(c, TINTA, 1.3, 'M0,7 L0,11 M3,7 L3,11 M6,7 L6,11 M4,2 L5,4');
    F(c, arq ? '#5a3a78' : '#c8242b', 'M-13,-5 Q1,-13 14,-5 L14,-9 Q1,-18 -13,-9Z', 1.2); L(c, arq ? '#5a3a78' : '#c8242b', 3, 'M-12,-7 L-22,-2');
    c.restore();
    c.save(); c.translate(ax, ay); c.rotate(p > 0 ? -2 : e.gol ? .5 : -.9);
    if (arq) { c.scale(.9, .9); DIB.femur(c); } else { F(c, '#6b4a2e', 'M-10,-2.5 L3,-2.5 L3,2.5 L-10,2.5Z', 1.2); F(c, '#c9d3d6', 'M3,-3 L26,-6 Q38,-5 42,-11 Q42,2 30,5 L3,4Z'); }
    c.restore(); M(c, H, 3.4, 6, -50, (6 + ax) / 2 + 3, (ay - 50) / 2 + 6, ax, ay);
    c.restore();
  },
  femur(c) { F(c, '#f8f2df', 'M-14,-3 Q-20,-9 -22,-3 Q-27,0 -22,3 Q-20,9 -14,3 L14,3 Q20,9 22,3 Q27,0 22,-3 Q20,-9 14,-3Z', 1.5); },
  fuego(c, e, t) {
    const w = Math.sin(t * .2 + e.x) * 3;
    c.save(); c.globalAlpha *= .3; O(c, '#6fe3ff', 0, -14, 30 + w, 30 + w, 0); c.restore();
    c.beginPath(); c.moveTo(-15, -10); c.quadraticCurveTo(-14, 5, 0, 5); c.quadraticCurveTo(15, 5, 15, -10); c.quadraticCurveTo(14, -22, 5 + w, -44); c.quadraticCurveTo(3, -30, -4, -28); c.quadraticCurveTo(-14, -24, -15, -10);
    c.fillStyle = '#35b4dc'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.7; c.stroke();
    O(c, '#d8fbff', 0, -9, 9.5, 10.5, 0); O(c, TINTA, -2.5, -10, 2.3, 3, 0); O(c, TINTA, 5, -10, 2.3, 3, 0); L(c, TINTA, 1.6, 'M-2,-3 Q1,-6 5,-3');
  },

  dama(c, e, t) {
    const k = Math.sin(t * .05), h = Math.sin(t * .08) * 4, p = e.prep, ga = e.garra;
    c.save(); c.translate(0, -8 + k * 4); if (ga) c.rotate(.35);
    onda(c, '#b9a8e0', 9, -8, -62, -46, -8, t * .07, 10); onda(c, '#8f7cc4', 7, -8, -56, -50, 14, t * .07 + 1, 10);
    c.beginPath(); c.moveTo(-10, -62); c.quadraticCurveTo(-13, -30, -34 + h, 2); c.quadraticCurveTo(-20, 8, -14 + h, -1); c.quadraticCurveTo(-4, 11, 4 + h, 0); c.quadraticCurveTo(14, 9, 22 + h, -2); c.quadraticCurveTo(13, -30, 11, -62); c.closePath();
    c.fillStyle = '#f7f3fb'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.7; c.stroke();
    L(c, '#c9bfe2', 2, 'M-6,-38 Q-10,-18 -18,-6 M3,-38 Q3,-18 2,-6 M8,-38 Q12,-18 15,-8');
    F(c, '#5b3f94', 'M-11,-46 L11,-46 L12,-37 L-12,-37Z', 1.4); F(c, '#5b3f94', 'M-2,-38 L5,-38 L8,-12 L1,-16 L-3,-10Z', 1.3); O(c, '#f3ecd6', 1, -41, 4.4, 4.6, 1.2); O(c, TINTA, -.4, -41.6, 1.1, 1.3, 0); O(c, TINTA, 2.6, -41.6, 1.1, 1.3, 0);
    const mx = p ? 16 : ga ? 38 : 24, my = p ? -92 : ga ? -52 : -46 + k * 2;
    M(c, '#e6def4', 9, -8, -60, -24, -52, p ? -20 : -22, p ? -88 : -42);
    M(c, '#fff', 10, 8, -60, (8 + mx) / 2 + 2, my / 2 - 24, mx, my); c.save(); c.translate(mx, my); if (p) c.rotate(-1.2); F(c, '#fff', 'M-6,-6 L4,-5 L2,22 L-12,16Z', 1.4); F(c, '#f3ecd6', 'M2,-4 L17,-9 L8,-2 L20,-1 L8,2 L16,8 L2,4Z', 1.2); c.restore();
    c.save(); c.translate(2, -76);
    F(c, '#1b1626', 'M-13,-4 Q-15,-19 1,-19 Q15,-18 13,-2 L10,4 L-6,4 Q-10,26 -20,34 Q-18,12 -13,-4Z'); O(c, '#1b1626', -2, -24, 10, 8); O(c, '#1b1626', -3, -35, 6, 6);
    F(c, '#fdf3ee', 'M-8,-6 Q2,-12 11,-6 Q13,4 4,11 Q-7,6 -8,-6Z', 1.2);
    F(c, '#c1123a', 'M-5,-3 Q-1,-6 3,-2 Q-1,0 -5,-3Z M6,-2 Q9,-6 12,-3 Q9,0 6,-2Z', .8); O(c, '#fff', -.6, -2.8, .9, .9, 0); O(c, '#fff', 9, -2.8, .9, .9, 0);
    F(c, '#c1123a', 'M2,5 Q4.5,3.5 7,5 Q4.5,8 2,5Z', 0); O(c, '#c1123a', 4.5, -8, 1.2, 1.6, 0);
    F(c, '#f3ecd6', 'M-14,-22 L-26,-30 L-23,-25 L-28,-24 L-13,-17Z M8,-24 L22,-32 L18,-26 L23,-24 L10,-19Z', 1.2);
    c.restore(); c.restore();
  },

  chica(c, e, t) {
    const k = Math.sin(t * .05);
    piernas(c, e, '#e8e0f0', '#c8242b', 4, 16, 5);
    F(c, '#ef8fa8', 'M-9,-40 L9,-40 Q16,-20 18,-7 Q0,-1 -18,-7 Q-15,-22 -9,-40Z'); L(c, '#c9607e', 1.6, 'M-4,-34 L-8,-8 M4,-34 L7,-8');
    F(c, '#2f9c82', 'M-10,-56 Q0,-60 10,-56 L12,-37 L-12,-37Z'); L(c, '#fff', 2, 'M-3,-57 L3,-46 L8,-57');
    c.save(); c.translate(1, -68 + k * .7); O(c, '#1b1626', -9, -11, 6, 6); O(c, '#1b1626', 9, -12, 5.5, 5.5); O(c, '#1b1626', 0, -2, 13, 13); F(c, '#fde0c8', 'M-8,-4 Q2,-9 12,-4 Q14,6 5,11 Q-8,8 -8,-4Z', 1.2);
    O(c, TINTA, 0, 1, 1.5, 2, 0); O(c, TINTA, 8, 1, 1.5, 2, 0); O(c, '#f3a0a0', -3, 5, 2, 1.4, 0); O(c, '#f3a0a0', 10, 5, 1.6, 1.4, 0); L(c, '#b8324a', 1.5, 'M3,6.5 Q4.5,8 6.5,6.5'); O(c, '#ffd34d', -9, -11, 2, 2, .8); O(c, '#ffd34d', 9, -12, 2, 2, .8); c.restore();
    F(c, '#c98f45', 'M12,-34 L32,-34 L29,-20 L15,-20Z'); L(c, '#7b5230', 1.6, 'M14,-34 Q22,-54 30,-34 M14,-29 L31,-29 M20,-34 L20,-20 M25,-34 L25,-20'); O(c, '#fff', 18, -36, 4.5, 3.5, 1.1); O(c, '#fff', 26, -36, 4.5, 3.5, 1.1);
    M(c, '#2f9c82', 7, 7, -53, 17, -50, 20, -44);
  },
  anciana(c, e, t) {
    const k = Math.sin(t * .04);
    piernas(c, e, '#6a5a78', '#2a2238', 5, 14, 5);
    F(c, '#8a5a86', 'M-14,-46 Q-6,-56 8,-48 Q15,-26 15,-7 Q0,-1 -16,-7 Q-19,-28 -14,-46Z'); L(c, '#ffd34d', 2, 'M2,-50 Q6,-30 4,-5'); F(c, '#d8b25a', 'M-17,-29 L15,-27 L15,-22 L-17,-24Z', 1.2);
    c.save(); c.translate(9, -57 + k * .6); O(c, '#d9d6de', -11, -8, 7, 6.5); O(c, '#d9d6de', -1, -2, 12.5, 12); F(c, '#f0c9a6', 'M-6,-4 Q3,-8 11,-3 Q14,6 5,11 Q-6,8 -6,-4Z', 1.2);
    L(c, TINTA, 1.5, 'M-1,1 Q1,-1 3,1 M7,1 Q9,-1 10.5,1 M2,8 Q5,6 7,8'); L(c, '#b98a68', 1.1, 'M-4,4 L-1,5 M-3,-3 L3,-4'); L(c, '#c8242b', 2.6, 'M-17,-13 L-6,-4'); c.restore();
    L(c, TINTA, 6, 'M28,0 L27,-44 Q26,-51 19,-48'); L(c, '#8a5a30', 3.4, 'M28,0 L27,-44 Q26,-51 19,-48'); M(c, '#8a5a86', 8, 5, -45, 14, -36, 26, -36); O(c, '#f0c9a6', 27, -36, 4);
  },
  anciano(c, e, t) {
    const k = Math.sin(t * .04 + 2);
    piernas(c, e, '#c9b58a', '#2a2238', 5, 14, 5);
    F(c, '#4b7a9c', 'M-13,-54 Q0,-60 11,-54 Q16,-28 16,-7 Q0,-1 -16,-7 Q-16,-30 -13,-54Z'); F(c, '#2c4c6a', 'M-15,-33 L14,-33 L15,-27 L-15,-27Z', 1.2);
    c.save(); c.translate(4, -65 + k * .6); O(c, '#f0c9a6', 0, 0, 11, 12); F(c, '#fff', 'M-8,4 Q3,8 11,3 Q13,16 6,34 Q-6,20 -8,4Z', 1.2); L(c, TINTA, 1.5, 'M0,-1 Q2,-3 4,-1 M7,-1 Q9,-3 10.5,-1'); L(c, '#fff', 2.4, 'M-1,-5 L4,-6 M7,-6 L12,-5');
    F(c, '#e3bd6a', 'M-24,-5 Q-4,-22 1,-24 Q8,-20 25,-5 Q1,-11 -24,-5Z'); L(c, '#a87b34', 1.3, 'M1,-23 L-12,-9 M1,-23 L1,-10 M1,-23 L14,-9'); c.restore();
    M(c, '#4b7a9c', 8, 6, -50, 18, -46, 17, -36); O(c, '#f0c9a6', 17, -36, 4); for (let i = 0; i < 8; i++) { const a = i * .785 + k * .1; O(c, '#7a2f22', 18 + Math.cos(a) * 6, -27 + Math.sin(a) * 9, 2.1, 2.1, .8); }
  },
  melocoton(c) {
    F(c, '#f7a7a0', 'M0,-12 Q-15,-14 -14,1 Q-11,13 0,14 Q12,13 14,1 Q15,-14 0,-12Z'); F(c, '#e85c62', 'M0,-12 Q14,-14 13,1 Q11,12 1,13 Q9,2 0,-12Z', 0); L(c, '#b8324a', 1.5, 'M0,-12 Q6,-2 1,7'); F(c, '#2f9c82', 'M0,-12 Q-4,-22 -16,-20 Q-12,-10 0,-12Z M0,-12 Q4,-23 14,-20 Q10,-11 0,-12Z', 1.2);
  },
};

const DECO = {
  pino(c, t, z) {
    L(c, TINTA, 15, 'M0,4 Q-8,-40 6,-70 Q20,-100 2,-140 M4,-76 Q30,-90 48,-92 M8,-104 Q-20,-110 -40,-122'); L(c, ['#8a5a34', '#5b3246', '#2b2f4e', '#6a4a44'][z], 10, 'M0,4 Q-8,-40 6,-70 Q20,-100 2,-140 M4,-76 Q30,-90 48,-92 M8,-104 Q-20,-110 -40,-122');
    const v = [['#1f7f6c', '#46b592'], ['#2a4a68', '#8c4a68'], ['#143a56', '#28657a'], ['#2f7f96', '#f4fbff']][z];
    for (const [x, y, s] of [[52, -98, 1], [-44, -128, .95], [4, -150, 1.15]]) { c.save(); c.translate(x + Math.sin(t * .02 + x) * 1.5, y); c.scale(s, s); F(c, v[0], 'M-40,8 Q-48,-6 -32,-10 Q-26,-24 -8,-19 Q6,-30 20,-18 Q38,-18 40,-2 Q44,10 28,9Z'); F(c, v[1], 'M-30,0 Q-28,-14 -8,-12 Q4,-22 16,-12 Q30,-12 32,0 Q0,-6 -30,0Z', 0); c.restore(); }
  },
  bambu(c, t, z) {
    const v = [['#3f9a5e', '#7cc774'], ['#4a5a68', '#8a7a78'], ['#1f4f60', '#3a7a80']][z], a = Math.sin(t * .018) * 5;
    for (const [x, h] of [[0, 190], [16, 150], [-15, 165]]) {
      c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x, -h / 2, x + 8 + a, -h); c.strokeStyle = TINTA; c.lineWidth = 9; c.stroke(); c.strokeStyle = v[0]; c.lineWidth = 6; c.stroke();
      c.strokeStyle = TINTA; c.lineWidth = 1.6; for (let y = 24; y < h; y += 26) { c.beginPath(); c.moveTo(x - 3 + y / 40, -y); c.lineTo(x + 5 + y / 40, -y); c.stroke(); }
      for (let i = 0; i < 5; i++) { c.save(); c.translate(x + 6 + a * (1 - i * .12), -h + i * 22); c.rotate((i % 2 ? .5 : 2.5) + a * .01); F(c, v[1], 'M0,0 Q14,-8 34,2 Q14,7 0,0Z', 1); c.restore(); }
    }
  },
  farol(c, t, z) { // linterna de piedra
    F(c, '#8d95a3', 'M-13,4 L-9,-8 L9,-8 L13,4Z M-5,-8 L-4,-44 L4,-44 L5,-8Z M-15,-44 L15,-44 L12,-50 L-12,-50Z'); F(c, ['#ffe9a8', '#ffcf5a', '#ffc24a'][z], 'M-10,-50 L10,-50 L10,-68 L-10,-68Z'); L(c, TINTA, 1.6, 'M0,-50 L0,-68'); F(c, '#a9b1bd', 'M-24,-66 Q-10,-70 -5,-82 L5,-82 Q10,-70 24,-66Z'); O(c, '#a9b1bd', 0, -86, 4);
    if (z) { c.save(); c.globalAlpha = .16; O(c, '#ffc24a', 0, -58, 46 + Math.sin(t * .1) * 2, 46, 0); c.restore(); }
  },
  seco(c, t, z) { L(c, TINTA, 12, 'M0,4 Q6,-40 -4,-74 Q-10,-104 -34,-124 M-2,-70 Q18,-92 40,-98 Q50,-104 54,-120 M-14,-98 Q-6,-120 4,-134 M28,-95 Q30,-110 24,-122'); L(c, ['#6a5040', '#4a2c44', '#39406a'][z], 7, 'M0,4 Q6,-40 -4,-74 Q-10,-104 -34,-124 M-2,-70 Q18,-92 40,-98 Q50,-104 54,-120 M-14,-98 Q-6,-120 4,-134 M28,-95 Q30,-110 24,-122'); },
  huesos(c) { for (const [x, y, r] of [[-34, -3, .2], [24, -4, -.3], [-6, -12, .1], [44, -2, .5]]) { c.save(); c.translate(x, y); c.rotate(r); DIB.femur(c); c.restore(); } F(c, '#e6dcc0', 'M-14,-14 Q-15,-34 2,-34 Q19,-33 17,-17 L13,-14 L12,-7 L-4,-7 L-6,-13Z'); O(c, TINTA, -1, -21, 4.4, 5, 0); O(c, TINTA, 10, -21, 4, 4.8, 0); },
  arco(c) { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); for (let i = 0; i < 4; i++) { c.save(); c.translate(i * 9, 0); L(c, TINTA, 11, 'M44,6 Q92,-90 12,-168'); L(c, i % 2 ? '#d8cfb6' : '#b9b3ae', 7.5, 'M44,6 Q92,-90 12,-168'); c.restore(); } c.restore(); } c.save(); c.translate(-3, -140); c.scale(1.7, 1.7); DECO.huesos2(c); c.restore(); },
  huesos2(c) { F(c, '#e6dcc0', 'M-14,-14 Q-15,-34 2,-34 Q19,-33 17,-17 L13,-14 L12,-7 L-8,-7 L-9,-13Z'); O(c, '#5b3f94', -5, -20, 4.4, 5, 1); O(c, '#5b3f94', 9, -20, 4.4, 5, 1); },
};

// ---------- Paisaje: montañas azul y verde, a la manera de la pintura qinglü ----------
const CIELO = [['#e2b765', '#fbeec6'], ['#a92f38', '#f8b25f'], ['#0a1536', '#38628f']];
const MONTE = [ // por zona y capa (lejos, medio, cerca): [cumbre, ladera, pie, filo]
  [['#7fb0b4', '#a9cdb6', '#f3e2b2', '#e6cf94'], ['#2f77a6', '#53ad97', '#e9d9a4', '#e4bf5c'], ['#174f8c', '#259079', '#bcc88c', '#f0c04a']],
  [['#c9566a', '#ec8a62', '#f8b468', '#ffc37a'], ['#6b3370', '#b8485f', '#ef8f5a', '#ffb45c'], ['#2c2a66', '#6e3068', '#c65a58', '#ff9f4f']],
  [['#2c5583', '#34668f', '#426f97', '#6f9dbb'], ['#193c6c', '#21577c', '#33678c', '#5fa3b4'], ['#0d234c', '#134260', '#1f4f70', '#3f8d9c']],
];
const ROCA = [['#3fae8c', '#1f6f9a', '#174a78', '#8fd6a8'], ['#b04a5a', '#5a2c62', '#33214c', '#f39a62'], ['#2a7480', '#1a3b66', '#101f42', '#63b8b4']];
function azar(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function montes(z, capa, esc) { // devuelve un mosaico de 1600x540 que se repite
  const cv = document.createElement('canvas'); cv.width = 1600 * esc; cv.height = 540 * esc;
  const c = cv.getContext('2d'); c.scale(esc, esc); c.lineJoin = 'round';
  const r = azar(77 + capa * 31), pal = MONTE[z][capa], n = [9, 8, 7][capa], hs = [[210, 330], [160, 300], [70, 190]][capa], base = 540;
  const picos = []; for (let i = 0; i < n; i++) picos.push({ x: (i + r() * .6) * 1600 / n, h: hs[0] + r() * (hs[1] - hs[0]) + 90, w: 95 + r() * 75 + (2 - capa) * 8, b: [r(), r(), r(), r()], s: r() });
  picos.sort((a, b) => b.h - a.h);
  const forma = (p, k) => { // pico con hombros redondeados
    const { w, h, b } = p, H = h * k, W = w * k; c.beginPath(); c.moveTo(-W * 1.25, 0);
    c.bezierCurveTo(-W * 1.2, -H * .2, -W * (1 + b[0] * .15), -H * .32, -W * .82, -H * .38); c.bezierCurveTo(-W * .86, -H * .56, -W * .66, -H * .62, -W * .5, -H * (.64 + b[1] * .06));
    c.bezierCurveTo(-W * .5, -H * .86, -W * .28, -H, 0, -H); c.bezierCurveTo(W * .26, -H, W * .4, -H * .88, W * .42, -H * (.74 + b[2] * .05));
    c.bezierCurveTo(W * .66, -H * .72, W * .76, -H * .56, W * .74, -H * .44); c.bezierCurveTo(W * 1.02, -H * .4, W * (1.08 + b[3] * .1), -H * .2, W * 1.25, 0); c.closePath();
  };
  for (const p of picos) for (const d of [-1600, 0, 1600]) {
    if (p.x + d < -300 || p.x + d > 1900) continue;
    c.save(); c.translate(p.x + d, base);
    const g = c.createLinearGradient(0, -p.h, 0, 0); g.addColorStop(0, pal[0]); g.addColorStop(.42, pal[1]); g.addColorStop(.85, pal[2]);
    forma(p, 1); c.fillStyle = g; c.fill(); c.strokeStyle = pal[3]; c.lineWidth = capa + 1; c.stroke(); c.clip();
    c.translate(p.w * (p.s * .5 - .1), 0);
    for (const [k, al] of [[.8, .3], [.6, .34], [.4, .36]]) { forma(p, k); c.globalAlpha = al; c.fillStyle = k === .6 ? pal[0] : pal[1]; c.fill(); c.globalAlpha = al + .25; c.lineWidth = 1.3; c.stroke(); }
    c.restore();
    if (capa && p.s > .45) { // pinos diminutos en las laderas
      c.fillStyle = pal[0]; for (let i = 0; i < 6; i++) { const X = p.x + d - p.w * .8 + i * p.w * .3, Y = base - p.h * (.42 + .1 * Math.sin(i * 2 + p.s * 9)); c.beginPath(); c.ellipse(X, Y - 9, 9, 4, 0, 0, 7); c.ellipse(X + 2, Y - 14, 6, 3, 0, 0, 7); c.fill(); c.fillRect(X, Y - 9, 1.8, 11); }
    }
    if (capa === 1 && p.s > .72 && z < 3) pagoda(c, p.x + d, base - p.h + 5, .62, z);
  }
  const g = c.createLinearGradient(0, 300, 0, 540); g.addColorStop(0, pal[2] + '00'); g.addColorStop(1, pal[2]); c.globalAlpha = .8; c.fillStyle = g; c.fillRect(0, 300, 1600, 240); // bruma
  return cv;
}
function pagoda(c, x, y, s, z) {
  const m = ['#c8382e', '#7c2348', '#30406c'][z], tj = ['#28536e', '#3a2350', '#132448'][z];
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 4; i++) { const w = 26 - i * 4, Y = -i * 26; c.fillStyle = m; c.fillRect(-w * .62, Y - 20, w * 1.24, 21); c.fillStyle = ['#ffe9a8', '#ffd36a', '#ffcf5a'][z]; c.fillRect(-4, Y - 14, 8, 11); c.beginPath(); c.moveTo(-w - 9, Y - 21); c.quadraticCurveTo(-w * .6, Y - 21, -w * .5, Y - 30); c.lineTo(w * .5, Y - 30); c.quadraticCurveTo(w * .6, Y - 21, w + 9, Y - 21); c.quadraticCurveTo(0, Y - 14, -w - 9, Y - 21); c.fillStyle = tj; c.fill(); }
  c.fillStyle = tj; c.fillRect(-1.5, -126, 3, 22); c.restore();
}
