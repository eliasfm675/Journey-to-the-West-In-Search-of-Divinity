// Dibujos de los niveles 2, 3 y 4: enemigos, jefes, decorado y proyectiles.
// Brazo con arma: la mano cambia de sitio según prepare o dé el golpe
function arma(c, e, col, w, hx, hy, pinta, largo = 0) {
  const p = e.prep, g = e.gol, ax = p ? -4 : g ? 26 + largo : 18, ay = p ? hy - 14 : g ? hy + 14 : hy + 14;
  c.save(); c.translate(ax, ay); c.rotate(largo ? (p ? -.25 : g ? 0 : -1.1) : (p ? -2 : g ? .5 : -.9)); pinta(); c.restore(); M(c, col, w, hx, hy, (hx + ax) / 2 + 3, (hy + ay) / 2 + 6, ax, ay);
}
const palo = (c, a, b, col = '#7b5230', w = 4) => { c.fillStyle = TINTA; c.fillRect(-a - 1.5, -w / 2 - 1.5, a + b + 3, w + 3); c.fillStyle = col; c.fillRect(-a, -w / 2, a + b, w); };
const ojos = (c, x1, x2, y, r, col = '#fff', pup = TINTA) => { for (const x of [x1, x2]) { O(c, col, x, y, r, r, 1.2); O(c, pup, x + r * .3, y, r * .45, r * .55, 0); } };

Object.assign(DIB, {
  gamba(c, e, t) {
    piernas(c, e, '#d9583e', '#a83a2c', 6, 20, 4);
    F(c, '#f07f5a', 'M-8,-14 Q-26,-22 -24,-46 Q-20,-66 0,-68 Q12,-68 12,-54 Q2,-44 10,-18 Q2,-8 -8,-14Z'); L(c, '#b8432f', 2, 'M-24,-40 Q-10,-42 2,-36 M-22,-28 Q-8,-30 5,-26 M-20,-52 Q-10,-54 4,-46');
    F(c, '#f07f5a', 'M-8,-14 L-26,-10 L-32,-18 L-30,-4 L-14,-4Z'); F(c, '#3f7fa8', 'M-14,-44 L10,-46 L12,-24 L-14,-20Z', 1.4); L(c, '#ffd34d', 2, 'M-13,-32 L11,-35');
    onda(c, '#f7a27e', 1.8, 8, -74, -44, -22, t * .1, 6); onda(c, '#f7a27e', 1.8, 10, -74, -38, -34, t * .1 + 1, 6);
    F(c, '#f58f68', 'M-10,-58 Q-10,-80 8,-80 Q22,-78 30,-66 L22,-60 Q10,-52 -4,-54Z'); F(c, '#3f7fa8', 'M-10,-68 Q-4,-88 14,-80 L16,-74 Q2,-76 -10,-64Z', 1.4); ojos(c, 8, 17, -69, 3.4);
    arma(c, e, '#f07f5a', 5, 4, -48, () => { palo(c, 38, 40); F(c, '#cfe3e8', 'M38,-6 L60,0 L38,6Z'); F(c, '#d8262c', 'M34,-5 L40,-5 L38,5 L32,12Z', 1); }, 8);
  },
  cangrejo(c, e, t) {
    const k = Math.sin(t * .1 + (e.fase || 0)) * 3; for (const s of [-1, 1]) for (const i of [0, 1, 2]) M(c, '#c8382e', 3.5, s * 14, -18, s * (26 + i * 5), -30 + i * 6 + k * s, s * (22 + i * 8), 0);
    F(c, '#e2532f', 'M-28,-24 Q-28,-48 0,-48 Q28,-48 28,-24 Q22,-8 0,-8 Q-22,-8 -28,-24Z'); F(c, '#f5835a', 'M-20,-32 Q-14,-44 4,-43 Q-10,-38 -14,-28Z', 0); L(c, TINTA, 1.8, 'M2,-20 Q10,-15 18,-21');
    L(c, TINTA, 5, 'M-1,-46 L-2,-58 M13,-46 L15,-58'); ojos(c, -2, 15, -60, 5);
    M(c, '#c8382e', 6, -22, -34, -36, -40, -34, -54); O(c, '#e2532f', -34, -60, 10, 8); F(c, TINTA, 'M-36,-60 L-28,-72 L-42,-72Z', 0);
    const p = e.prep, x = p ? 26 : 38, y = p ? -74 : -44; M(c, '#c8382e', 6, 22, -34, 36, -36, x, y); O(c, '#e2532f', x, y - 5, 12, 10); F(c, TINTA, `M${x},${y - 5} L${x + 12},${y - 16} L${x + 14},${y - 4}Z`, 0); if (p) O(c, '#8fdcf0', x + 6, y - 24, 9, 9, 1.4);
  },
  pezvol(c, e, t) {
    c.save(); c.rotate(Math.max(-1.3, Math.min(1.3, (e.vy || 0) * .1))); F(c, '#2f7f9c', 'M-20,-12 L-38,-26 L-34,-12 L-38,2Z'); F(c, '#5fc0d6', 'M-24,-12 Q-8,-32 18,-24 Q32,-18 34,-12 Q26,2 4,2 Q-14,2 -24,-12Z'); F(c, '#dff6fa', 'M-14,-7 Q4,-2 28,-7 Q18,1 4,1 Q-8,1 -14,-7Z', 0);
    F(c, '#2f7f9c', `M-2,-14 Q-16,${-34 - Math.sin(t * .5) * 8} -26,${-36 - Math.sin(t * .5) * 8} Q-20,-20 -8,-8Z`.replace(/\d+\.\d+/g, v => Math.round(v))); O(c, '#fff', 20, -15, 4.4); O(c, TINTA, 21, -15, 2, 2.4, 0); F(c, '#fff', 'M24,-6 L27,-1 L29,-7Z', 1); c.restore();
  },
  diablillo(c, e, t) {
    const k = Math.round(Math.sin(t * .2) * 3); piernas(c, e, '#a82a1c', '#5a1812', 6, 18, 5); onda(c, '#a82a1c', 3, -8, -20, -24, -14, t * .12, 6);
    F(c, '#d8401f', 'M-12,-44 Q0,-50 12,-44 L12,-16 Q0,-10 -12,-16Z'); F(c, '#3a2030', 'M-13,-24 L13,-24 L15,-10 L6,-14 L0,-8 L-7,-14 L-15,-10Z', 1.4);
    F(c, '#ffb42c', `M-14,-60 Q-22,-78 -10,-${88 + k} Q-8,-80 -2,-${94 - k} Q2,-82 10,-${90 + k} Q20,-76 14,-60Z`); F(c, '#fff0a0', 'M-6,-64 Q-8,-76 0,-80 Q8,-76 8,-64Z', 0);
    O(c, '#ec5a2a', 1, -56, 15, 13.5); F(c, '#3a2030', 'M-10,-66 L-18,-76 L-4,-68Z M10,-67 L20,-76 L14,-62Z', 1.2); ojos(c, 0, 10, -58, 4, '#ffe88a'); F(c, '#fff', 'M-3,-49 L12,-50 L8,-46 L5,-49 L2,-45Z', 1);
    arma(c, e, '#d8401f', 5, 8, -42, () => { c.translate(4, 0); O(c, '#ff8a1e', 0, 0, 9, 9, 1.4); O(c, '#fff0a0', 0, 0, 4.5, 4.5, 0); });
  },
  buey(c, e) {
    piernas(c, e, '#5a3a2a', '#2a1a18', 9, 24, 10); F(c, '#7a4a32', 'M-20,-58 Q0,-66 20,-58 L20,-22 Q0,-14 -20,-22Z'); F(c, '#4a5468', 'M-20,-56 Q0,-62 20,-56 L17,-34 L-17,-34Z'); O(c, '#ffd34d', 0, -46, 6, 6, 1.4); F(c, '#b3202a', 'M-21,-32 L21,-32 L23,-12 L8,-18 L0,-10 L-8,-18 L-23,-12Z', 1.4);
    c.save(); c.translate(6, -70); F(c, '#f0e2c0', 'M-10,-8 Q-28,-10 -26,-28 Q-18,-16 -4,-15Z M10,-10 Q26,-14 24,-30 Q16,-20 4,-16Z'); F(c, '#7a4a32', 'M-14,-2 Q-14,-17 2,-17 Q18,-16 18,0 Q16,14 2,14 Q-12,12 -14,-2Z'); F(c, '#d9a68a', 'M2,2 Q14,-3 24,3 Q26,14 12,15 Q0,13 2,2Z'); O(c, TINTA, 10, 7, 1.8, 2.2, 0); O(c, TINTA, 18, 7, 1.8, 2.2, 0); O(c, '#ffd34d', 14, 14, 3.4, 3.4, 1.2); ojos(c, 0, 11, -5, 3, '#ffd84a'); L(c, TINTA, 2.4, 'M-5,-11 L3,-8 M8,-8 L15,-11'); c.restore();
    arma(c, e, '#7a4a32', 9, 12, -54, () => { palo(c, 20, 40); F(c, '#b9c4cc', 'M24,-4 Q22,-24 42,-22 Q38,-10 40,-4Z M24,4 Q22,24 42,22 Q38,10 40,4Z'); });
  },
  arana(c, e, t) {
    const f = (e.fase || 0) * 1.6, s = e.prep ? 6 : 0; for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const a = Math.sin(f + i * 1.6 + q) * 5; M(c, q < 0 ? '#2c1b45' : '#4a2f70', 3, -4 + i * 5, -20 + s, -22 + i * 16 + a, -44 + s + Math.abs(i - 1.5) * 6, -34 + i * 23 + a, 0); }
    c.save(); c.translate(0, s); O(c, '#4a2f70', -15, -27, 20, 17); F(c, '#a6e05a', 'M-24,-34 L-14,-28 L-24,-20 L-20,-27Z M-8,-36 L-6,-27 L-10,-18 L-13,-27Z', 0); O(c, '#5d3c8a', 10, -21, 13, 11); O(c, '#ff5a3c', 13, -25, 3.4, 3.4, 1); O(c, '#ff5a3c', 20, -23, 2.8, 2.8, 1); O(c, '#ffb0a0', 14, -26, 1.1, 1.1, 0); F(c, '#fff', 'M12,-13 L14,-5 L17,-12Z M18,-13 L21,-6 L23,-14Z', 1); c.restore();
  },
  pez(c, e, t) {
    const a = Math.round(Math.sin(t * .09) * 5); onda(c, '#ffb42c', 12, -20, -40, -44, 14, t * .08, 9); onda(c, '#f0702a', 10, -18, -36, -40, 28, t * .08 + 1, 9);
    piernas(c, e, '#c8501e', '#7c2a18', 11, 24, 11); F(c, '#f0802a', 'M-28,-74 Q0,-90 26,-72 Q36,-44 26,-20 Q0,-8 -26,-20 Q-38,-46 -28,-74Z'); F(c, '#fbe3b0', 'M0,-72 Q24,-66 25,-44 Q22,-26 6,-22 Q-8,-40 0,-72Z', 1.3);
    L(c, '#c8501e', 2, 'M-24,-60 Q-18,-54 -12,-60 M-28,-48 Q-20,-42 -14,-48 M-26,-36 Q-18,-30 -12,-36'); F(c, '#1f6f8a', 'M-30,-32 Q0,-20 30,-32 L32,-14 Q16,-4 0,-10 Q-16,-4 -32,-14Z'); L(c, '#ffd34d', 2.5, 'M-30,-29 Q0,-17 30,-29');
    c.save(); c.translate(6, -92); F(c, '#ffb42c', `M-18,-8 Q-34,-26 ${-44 - a},-14 Q-34,-6 ${-42 - a},8 Q-28,10 -16,4Z`); F(c, '#f0802a', 'M-22,4 Q-24,-24 4,-26 Q30,-24 34,0 Q30,20 6,20 Q-18,20 -22,4Z'); F(c, '#fbe3b0', 'M8,6 Q24,0 35,4 Q32,20 12,19 Q4,14 8,6Z', 1.2); L(c, TINTA, 2.2, 'M12,11 Q22,6 32,10'); F(c, '#fff', 'M16,9 L19,15 L21,8Z M26,8 L28,14 L30,9Z', 1);
    ojos(c, 6, 24, -7, 7.5, '#fff6d0'); L(c, TINTA, 3, 'M-3,-18 L10,-13 M20,-13 L32,-17'); onda(c, '#ffb42c', 2.4, 32, 6, 16, 18, t * .1, 4); onda(c, '#ffb42c', 2.4, 10, 14, -10, 22, t * .1, 4);
    F(c, '#ffd34d', 'M-14,-22 L-18,-40 L-7,-32 L2,-46 L10,-32 L22,-40 L19,-20 Q2,-28 -14,-22Z'); O(c, '#1f8fb0', 2, -30, 3.4, 4, 1.2); c.restore();
    const p = e.prep || e.est === 'salto', x = p ? 10 : 34, y = p ? -108 : -46; c.save(); c.translate(x, y); c.rotate(p ? -1.9 : -.7); palo(c, 26, 42, '#8a5a30', 5); F(c, '#c98a3a', 'M36,-20 Q50,-26 66,-20 Q74,0 66,20 Q50,26 36,20 Q30,0 36,-20Z'); L(c, '#f3cf7a', 2.4, 'M42,-20 Q38,0 42,20 M60,-20 Q66,0 60,20'); c.restore(); M(c, '#f0802a', 11, 18, -64, (18 + x) / 2 + 8, (y - 64) / 2 + 4, x, y); O(c, '#c8501e', x, y, 7);
  },
  toro(c, e, t) {
    const b = e.fur, piel = b ? '#f2ece2' : '#4a3340', os = b ? '#c9b8b0' : '#2e2030', carga = e.est === 'carga', k = Math.sin(t * .05);
    c.save(); if (carga) { c.translate(6, 0); c.rotate(.22); }
    onda(c, '#b3202a', 12, -16, -80, -40 - (carga ? 24 : 0), 34 - (carga ? 24 : 0), t * .09, 7); piernas(c, e, piel, '#2a1a18', 13, 30, 13);
    F(c, piel, 'M-32,-84 Q0,-100 32,-84 Q40,-54 28,-28 Q0,-16 -28,-28 Q-40,-56 -32,-84Z'); F(c, '#c98a1e', 'M-30,-80 Q0,-90 30,-80 L26,-48 Q0,-38 -26,-48Z'); L(c, '#7a4a12', 2, 'M-26,-68 Q0,-76 28,-68 M-26,-58 Q0,-64 27,-58'); O(c, '#d8262c', 2, -66, 8, 8, 1.6); F(c, '#8a1c24', 'M-32,-44 Q0,-32 32,-44 L36,-18 L22,-24 L12,-12 L0,-20 L-12,-12 L-22,-24 L-36,-18Z');
    O(c, '#c98a1e', -28, -82, 13, 11); O(c, '#c98a1e', 30, -82, 13, 11);
    c.save(); c.translate(10, -102 + k); F(c, '#f0e2c0', 'M-12,-10 Q-44,-10 -44,-44 Q-32,-24 -4,-22Z M14,-14 Q44,-18 40,-52 Q30,-32 6,-24Z'); L(c, '#b89a60', 1.8, 'M-30,-20 L-34,-28 M30,-26 L33,-34'); F(c, piel, 'M-20,-2 Q-22,-26 4,-27 Q28,-25 28,0 Q26,22 4,22 Q-18,20 -20,-2Z'); F(c, os, 'M-20,-6 Q-36,-10 -34,4 Q-26,8 -18,4Z', 1.4);
    F(c, b ? '#f0b8a8' : '#a87a78', 'M4,4 Q22,-4 38,4 Q42,22 22,24 Q2,22 4,4Z'); O(c, TINTA, 17, 10, 2.8, 3.4, 0); O(c, TINTA, 30, 10, 2.6, 3.4, 0); O(c, '#ffd34d', 24, 20, 5.4, 5.4, 1.6); O(c, b ? '#f0b8a8' : '#a87a78', 24, 17, 3.4, 3, 0); ojos(c, 2, 19, -7, 4.6, e.prep || b ? '#ff6a3c' : '#ffd84a'); F(c, os, 'M-8,-18 L8,-11 L8,-16Z M14,-11 L29,-17 L14,-16Z', 1); F(c, '#d8262c', 'M-10,-24 Q4,-42 18,-24 Q4,-30 -10,-24Z', 1.3);
    if (carga || e.prep) { c.globalAlpha = .7; O(c, '#fff', 44 + t % 12, 12, 5, 4, 0); O(c, '#fff', 52 + t % 14, 8, 3.4, 3, 0); c.globalAlpha = 1; } c.restore();
    const p = e.prep, x = p ? 22 : 38, y = p ? -112 : -58; c.save(); c.translate(x, y); c.rotate(p ? -1.2 : carga ? .1 : -1.2); palo(c, 48, 56, '#39405a', 6); c.fillStyle = '#ffd34d'; c.fillRect(-48, -4, 12, 8); F(c, '#cfd8de', 'M54,-16 L82,-14 L66,-8 L90,0 L66,8 L82,14 L54,16Z'); c.restore(); M(c, piel, 13, 26, -76, (26 + x) / 2 + 10, (y - 76) / 2 + 6, x, y); O(c, piel, x, y, 8); c.restore();
  },
  princesa(c, e, t) {
    const k = Math.sin(t * .05), h = Math.sin(t * .08) * 4, p = e.prep, v = e.est === 'viento', ga = e.garra;
    c.save(); c.translate(0, -6 + k * 3); if (ga) c.rotate(.3); onda(c, '#ffb42c', 7, -8, -62, -44, -6, t * .08, 9);
    c.beginPath(); c.moveTo(-10, -62); c.quadraticCurveTo(-13, -30, -28 + h, 2); c.quadraticCurveTo(-6, 11, 22 + h, 0); c.quadraticCurveTo(14, -30, 11, -62); c.closePath(); c.fillStyle = '#c8242b'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.7; c.stroke();
    F(c, '#1f7f6c', 'M-12,-64 Q0,-70 12,-64 L14,-34 L18,-14 L6,-22 L-2,-12 L-10,-22 L-20,-14 L-13,-36Z'); L(c, '#ffd34d', 2.4, 'M-13,-42 L13,-42 M-2,-66 L2,-52 L8,-66'); M(c, '#1f7f6c', 9, -8, -60, -22, -52, -20, -40);
    c.save(); c.translate(2, -78); O(c, '#1b1626', -2, -18, 12, 11); O(c, '#1b1626', -13, -10, 6, 8); O(c, '#1b1626', 12, -14, 5.5, 7); F(c, '#fbdcc4', 'M-9,-6 Q2,-13 12,-6 Q14,5 4,12 Q-8,7 -9,-6Z', 1.2); F(c, '#c1123a', 'M-6,-6 L3,-2 L-4,-1Z M6,-2 L13,-6 L12,-1Z', 0); O(c, TINTA, 0, -1, 1.6, 1.8, 0); O(c, TINTA, 8.5, -1, 1.6, 1.8, 0); F(c, '#c1123a', 'M2,6 Q5,4 8,6 Q5,9 2,6Z', 0); F(c, '#ffd34d', 'M-13,-12 Q0,-22 13,-12 L16,-24 L6,-20 L1,-32 L-5,-20 L-15,-24Z', 1.4); c.restore();
    const a = v ? Math.sin(t * .35) * .8 - .1 : p ? -1.6 : -.7, x = v ? 28 : p ? 12 : 22, y = p ? -74 : -52; c.save(); c.translate(x, y); c.rotate(a); palo(c, 6, 16, '#8a5a30', 4); F(c, '#3f9a5e', 'M12,0 Q24,-28 60,-24 Q84,-14 88,0 Q84,14 60,24 Q24,28 12,0Z'); L(c, '#9fdc8a', 2, 'M14,0 L84,0 M30,0 L42,-18 M46,0 L60,-19 M62,0 L74,-13 M30,0 L42,18 M46,0 L60,19 M62,0 L74,13'); c.restore(); M(c, '#1f7f6c', 9, 8, -60, (8 + x) / 2, (y - 60) / 2 + 6, x, y); O(c, '#fbdcc4', x, y, 4.4); c.restore();
  },
  reina(c, e, t) {
    const k = Math.sin(t * .06) * 2, alto = e.y < 400; for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { const a = Math.sin(t * .08 + i * 1.7 + q) * 5, X = -58 + i * 38 + q * 5 + a; M(c, q < 0 ? '#2c1b45' : '#4a2f70', 5.5, -14 + i * 9, -34, X * .8, -78 + Math.abs(i - 1.5) * 12, X * 1.25, alto ? -10 + Math.abs(i - 1.5) * 14 : 0); }
    c.save(); c.translate(0, k); O(c, '#4a2f70', -30, -42, 36, 29); F(c, '#a6e05a', 'M-48,-56 L-32,-44 L-48,-28 L-41,-42Z M-20,-60 L-16,-44 L-22,-28 L-27,-44Z', 0); O(c, '#5d3c8a', 12, -36, 21, 17);
    F(c, '#c12a6a', 'M2,-46 Q0,-70 6,-82 L26,-82 Q30,-66 28,-44 Q14,-36 2,-46Z'); L(c, '#ffd34d', 2.4, 'M2,-56 L29,-56 M10,-82 L15,-68 L22,-82');
    const p = e.prep; M(c, '#e9d3f0', 7, 6, -76, -10, -72, p ? -12 : -8, p ? -104 : -54); M(c, '#e9d3f0', 7, 26, -76, 42, -72, p ? 40 : 46, p ? -106 : -62); F(c, '#a6e05a', p ? 'M38,-108 L46,-118 L44,-106Z M34,-108 L34,-120 L40,-108Z' : 'M46,-66 L58,-66 L48,-60Z M46,-60 L56,-54 L44,-56Z', 1);
    c.save(); c.translate(17, -98); F(c, '#1b1626', 'M-15,4 Q-18,-20 2,-20 Q18,-18 15,4 L18,28 L8,10 L-10,10 L-20,32Z'); F(c, '#f1e2f6', 'M-9,-6 Q2,-12 12,-6 Q14,6 4,13 Q-8,8 -9,-6Z', 1.2); for (const [x, y, r] of [[-2, -2, 2.6], [8, -2, 2.6], [0, -8, 1.5], [6, -8, 1.5]]) O(c, '#ff3c5a', x, y, r, r, .9); L(c, '#8a1240', 2, 'M-1,6 Q4,9 9,6'); F(c, '#fff', 'M1,7 L2,11 L3.4,7.6Z M6,7.6 L7,11 L8,7Z', .7); F(c, '#ffd34d', 'M-14,-12 L-20,-30 L-8,-20 L2,-36 L10,-20 L22,-28 L15,-11 Q0,-20 -14,-12Z', 1.4); O(c, '#a6e05a', 2, -20, 3, 3.6, 1); c.restore(); c.restore();
  },
  guanyin(c, e, t) {
    const k = Math.sin(t * .04); c.save(); c.globalAlpha *= .4; O(c, '#fff3b8', 2, -84, 36, 36, 0); c.restore(); F(c, '#f3a9bd', 'M-34,-6 Q-24,-22 -12,-8 Q0,-26 12,-8 Q24,-22 34,-6 Q18,8 0,6 Q-18,8 -34,-6Z');
    F(c, '#fff', 'M-14,-92 Q2,-106 18,-92 Q24,-50 26,-8 Q0,2 -24,-8 Q-22,-52 -14,-92Z'); L(c, '#b9d3e0', 2, 'M-8,-60 L-14,-10 M12,-60 L16,-10 M2,-56 L2,-6'); c.save(); c.translate(2, -84 + k * .5); F(c, '#1b1626', 'M-11,-4 Q-10,-18 2,-18 Q14,-18 13,-4Z'); F(c, '#fbe0c8', 'M-9,-6 Q2,-12 12,-6 Q13,5 4,11 Q-7,6 -9,-6Z', 1.2); L(c, TINTA, 1.5, 'M-3,-1 Q0,1 2,-1 M6,-1 Q8,1 10.5,-1'); O(c, '#d8262c', 4, -6, 1.3, 1.5, 0); L(c, '#c1445a', 1.6, 'M2,5 Q4,6.5 6.5,5'); F(c, '#ffd34d', 'M-9,-12 L-6,-22 L0,-17 L3,-28 L7,-17 L13,-22 L13,-12 Q3,-16 -9,-12Z', 1.2); c.restore();
    F(c, '#7fc7c4', 'M16,-56 Q12,-50 16,-38 L26,-38 Q30,-50 25,-56 L24,-62 L18,-62Z'); L(c, '#3f9a5e', 2.4, 'M21,-62 Q22,-80 34,-84 M22,-72 L30,-74'); M(c, '#fff', 8, 12, -72, 22, -66, 20, -52);
  },
});
DIB.colgante = DIB.arana;
{ const azul = DIB.fuego; DIB.fuego = (c, e, t) => {
  if (LV.liquido !== NIVELES[2].liquido) return azul(c, e, t); const w = Math.sin(t * .2 + e.x) * 3; c.save(); c.globalAlpha *= .3; O(c, '#ffb42c', 0, -14, 30 + w, 30 + w, 0); c.restore();
  c.beginPath(); c.moveTo(-15, -10); c.quadraticCurveTo(-14, 5, 0, 5); c.quadraticCurveTo(15, 5, 15, -10); c.quadraticCurveTo(14, -22, 5 + w, -44); c.quadraticCurveTo(3, -30, -4, -28); c.quadraticCurveTo(-14, -24, -15, -10); c.fillStyle = '#f0581e'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.7; c.stroke();
  O(c, '#ffe27a', 0, -9, 9.5, 10.5, 0); O(c, TINTA, -2.5, -10, 2.3, 3, 0); O(c, TINTA, 5, -10, 2.3, 3, 0); L(c, TINTA, 1.6, 'M-2,-3 Q1,-6 5,-3'); }; }

Object.assign(DECO, {
  casa(c) { F(c, '#8a5a3a', 'M-58,4 L-58,-62 L58,-62 L58,4Z'); F(c, '#fbeec6', 'M-46,-50 L-16,-50 L-16,-16 L-46,-16Z M18,-50 L46,-50 L46,4 L18,4Z'); L(c, '#8a5a3a', 2.4, 'M-31,-50 L-31,-16 M-46,-33 L-16,-33 M32,-50 L32,4'); F(c, '#2c4c6a', 'M-80,-58 Q-50,-66 -40,-98 L40,-98 Q50,-66 80,-58Z'); F(c, '#f4fbff', 'M-76,-62 Q-50,-70 -42,-102 Q0,-112 42,-102 Q50,-70 76,-62 Q60,-60 52,-68 Q40,-58 28,-70 Q12,-58 0,-70 Q-14,-58 -28,-70 Q-42,-58 -54,-66Z'); F(c, '#d8262c', 'M-72,-54 L-60,-54 L-60,-38 L-72,-38Z', 1.3); },
  cristal(c) { F(c, '#6fc3e0', 'M-34,4 L-44,-34 L-32,-52 L-18,4Z'); F(c, '#a9e2f2', 'M-20,4 L-22,-70 L-4,-104 L12,-66 L10,4Z'); F(c, '#e6f8fd', 'M-20,-4 L-20,-68 L-4,-100 L-6,-4Z', 0); F(c, '#6fc3e0', 'M8,4 L20,-46 L36,-60 L44,-34 L34,4Z'); F(c, '#d3f1f9', 'M14,0 L23,-44 L34,-54 L26,0Z', 0); },
  barca(c) { c.save(); c.rotate(-.1); L(c, TINTA, 8, 'M4,-20 L10,-116'); L(c, '#7b5230', 5, 'M4,-20 L10,-116'); F(c, '#e6d3a4', 'M10,-112 Q52,-96 50,-40 L8,-36Z'); L(c, '#b08a50', 2, 'M11,-94 L40,-88 M10,-74 L48,-70 M9,-54 L50,-54'); F(c, '#8a5a3a', 'M-74,-34 Q0,-18 74,-36 Q64,4 40,8 L-44,8 Q-64,0 -74,-34Z'); L(c, '#5a3622', 2, 'M-66,-20 Q0,-6 66,-22'); c.restore(); F(c, '#e6f8fd', 'M-70,4 Q-50,-14 -30,-2 Q-6,-14 18,-2 Q44,-12 66,4Z'); },
  roca(c, t) { F(c, '#3a1c2a', 'M-46,4 Q-50,-30 -26,-44 Q-20,-78 4,-76 Q30,-70 30,-40 Q52,-26 46,4Z'); F(c, '#ffb42c', 'M-20,2 L-14,-22 L-22,-36 L-8,-26 L2,-54 L4,-28 L18,-18 L8,-14 L10,2 L2,-8 L-6,2Z', 0); F(c, '#5e2c34', 'M-22,-46 Q-16,-72 4,-72 Q18,-70 22,-56 Q4,-64 -8,-50Z', 0); },
  hojas(c, t) { const a = Math.sin(t * .02) * .05; for (const [r, s] of [[-1.15, .9], [-.6, 1.1], [-.1, 1.25], [.45, 1.05], [1, .85]]) { c.save(); c.rotate(r + a); c.scale(s, s); F(c, '#3f8a4e', 'M-3,4 L-3,-40 Q-26,-70 -14,-118 Q0,-140 14,-118 Q26,-70 3,-40 L3,4Z'); L(c, '#a9dc7a', 2, 'M0,-30 L0,-126 M0,-60 L-14,-74 M0,-60 L14,-74 M0,-84 L-15,-98 M0,-84 L15,-98'); c.restore(); } },
  seta(c, t) { c.save(); c.globalAlpha *= .22; O(c, '#a6e05a', 0, -44, 52 + Math.sin(t * .05) * 3, 44, 0); c.restore(); for (const [x, s] of [[-26, .6], [22, .75], [0, 1.1]]) { c.save(); c.translate(x, 4); c.scale(s, s); F(c, '#d9cfe8', 'M-6,0 Q-4,-22 -6,-40 L6,-40 Q4,-22 8,0Z'); F(c, '#4fc2a0', 'M-30,-36 Q-26,-66 0,-68 Q26,-66 30,-36 Q0,-46 -30,-36Z'); O(c, '#d8ffb0', -12, -52, 4, 3.4, 0); O(c, '#d8ffb0', 6, -58, 5, 4, 0); O(c, '#d8ffb0', 17, -46, 3, 3, 0); c.restore(); } },
  capullo(c, t) { const a = Math.sin(t * .02) * 3; L(c, '#d9d3e6', 2.4, 'M0,-700 L0,-190'); c.save(); c.translate(0, -196); c.rotate(a * .01); F(c, '#e6e0f0', 'M0,-4 Q24,14 22,54 Q18,92 0,104 Q-18,92 -22,54 Q-24,14 0,-4Z'); L(c, '#a99cc4', 1.8, 'M-18,24 Q0,34 20,20 M-22,44 Q0,56 22,42 M-20,66 Q0,76 21,62 M-14,84 Q0,92 15,82 M-12,10 Q6,44 18,76'); c.restore(); },
  tangpreso(c, t) { c.save(); c.translate(0, -204); c.rotate(Math.sin(t * .03) * .05); L(c, '#e6e0f0', 3, 'M0,-600 L0,-6'); c.save(); c.beginPath(); c.rect(-30, -70, 60, 82); c.clip(); c.translate(0, 124); DIB.tang(c, { vx: 0, traje: puesto.tang }, t); c.restore(); F(c, '#e6e0f0', 'M-20,8 Q0,2 20,8 Q30,50 16,92 Q0,106 -16,92 Q-30,50 -20,8Z'); L(c, '#a99cc4', 2, 'M-22,24 Q0,36 23,20 M-24,46 Q0,58 24,42 M-20,68 Q0,80 21,64'); c.restore(); },
});

function llamarada(c, x, y, h, w, t) { // columna de fuego
  for (const [col, k, d] of [['#d8301c', 1, 0], ['#ff8a1e', .72, 2], ['#ffe27a', .4, 4]]) {
    const H = h * (k * .5 + .5) + Math.sin(t * .3 + d + x) * 8, W = w * k, s = Math.sin(t * .22 + d + x) * W * .35; c.beginPath(); c.moveTo(x - W, y);
    c.bezierCurveTo(x - W * 1.3, y - H * .4, x - W * .3 + s, y - H * .6, x + s, y - H); c.bezierCurveTo(x + W * .4 + s, y - H * .6, x + W * 1.3, y - H * .4, x + W, y); c.closePath(); c.fillStyle = col; c.fill(); if (k === 1) { c.strokeStyle = TINTA; c.lineWidth = 1.7; c.stroke(); }
  }
}
function telarana(c, x, y, w, h) { // telaraña que cubre un rectángulo
  const X = x + w / 2, Y = y + h / 2; c.strokeStyle = '#e6e0f0'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * w * .62, Y + Math.sin(a) * h * .6); }
  for (const k of [.18, .34, .5]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, b = a + Math.PI / 4, m = a + Math.PI / 8; c.moveTo(X + Math.cos(a) * w * k, Y + Math.sin(a) * h * k); c.quadraticCurveTo(X + Math.cos(m) * w * k * .75, Y + Math.sin(m) * h * k * .75, X + Math.cos(b) * w * k, Y + Math.sin(b) * h * k); } c.stroke();
}
const PIEL = { // aspecto de cada proyectil
  agua(c) { O(c, '#8fdcf0', 0, 0, 13, 13, 2); O(c, '#fff', -4, -5, 4, 3, 0); }, bola(c, t) { O(c, '#e2401e', 0, 0, 15 + Math.sin(t * .5) * 2, 14, 2); O(c, '#ffb42c', 0, 0, 9, 9, 0); O(c, '#fff0a0', 0, 0, 4.5, 4.5, 0); },
  hoja(c) { F(c, '#3f9a5e', 'M-24,0 Q-6,-14 24,0 Q-6,14 -24,0Z'); L(c, '#9fdc8a', 1.8, 'M-20,0 L20,0'); }, veneno(c) { O(c, '#7fbf2e', 0, 0, 13, 12, 2); O(c, '#dcff9a', -4, -4, 4, 3, 0); O(c, '#4c7a1a', 5, 4, 2.4, 2.4, 0); },
  red(c) { telarana(c, -26, -26, 52, 52); O(c, '#f4f0fa', 0, 0, 8, 8, 1.6); }, hielo(c) { F(c, '#a9e2f2', 'M-28,-8 L14,-9 L32,0 L14,9 L-28,8Z'); F(c, '#fff', 'M-24,-5 L14,-6 L26,0Z', 0); },
  ola(c, t) { F(c, '#fff8e0', 'M-26,24 Q-22,-8 2,-30 Q-4,-6 26,24Z', 2); },
};

// Paletas de paisaje: 3 río helado, 4 llamas, 5 cueva
CIELO.push(['#7fb6d8', '#e9f6fb'], ['#5a1020', '#f2702a'], ['#150c26', '#3c2560']);
MONTE.push([['#a9cde2', '#cfe6f0', '#f1fafd', '#ffffff'], ['#5f9cc4', '#a5d0e2', '#e6f5fa', '#ffffff'], ['#2f6f9c', '#7fb9d2', '#d3ecf4', '#ffffff']], [['#a8303a', '#d9502e', '#f58a3a', '#ffb45c'], ['#6a1a30', '#a82e2c', '#ec6a2a', '#ff9a3c'], ['#330f24', '#6c1c28', '#c8441f', '#ffb42c']], [['#3a2660', '#4b3278', '#5a3d8a', '#7f62b4'], ['#291a48', '#3b2766', '#4d3480', '#8a6cc0'], ['#170e2c', '#2a1b4a', '#3a2766', '#63c2a4']]);
ROCA.push(['#f4fbff', '#5aa9cc', '#2c6a94', '#c9ecf7'], ['#c8441f', '#4a1c2c', '#240c1c', '#ff9a3c'], ['#3f8f7c', '#35235a', '#170e2a', '#8a6cc0']);
