// Trajes de los cuatro viajeros. Cada uno cambia colores (X) y puede añadir piezas dibujadas:
// capa(c, t, v): detrás del cuerpo · torso(c, t): sobre el pecho y la falda · hombro(c): encima del brazo · gorro(c, t): en la cabeza.
// El primero de cada lista es el de siempre. En la portada se dibuja siempre ese.
const puesto = {}; // traje elegido de cada uno; lo rellena juego.js
const ESC = '#8a5a12';
const halo = (c, x, y, r, col) => { c.save(); c.globalAlpha *= .85; O(c, col, x, y, r, r, 1.6); c.globalAlpha *= .6; O(c, '#fff8dc', x, y, r * .72, r * .72, 0); c.restore(); };
const manto = (c, col, x, y, ancho, alto, t, v) => { const k = Math.sin(t * .09) * 3; c.beginPath(); c.moveTo(x + 6, y); c.quadraticCurveTo(x - ancho * .6, y + 6, x - ancho - v * 18, y + alto - v * 14 + k); c.quadraticCurveTo(x - ancho * .5 - v * 10, y + alto + 5 - v * 6 - k, x + 4, y + alto - 3); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.7; c.stroke(); };
const paja = (c, x, y, e) => { c.save(); c.translate(x, y); c.scale(e, e); F(c, '#e3bb62', 'M-29,3 Q-14,-10 1,-23 Q16,-10 31,3 Q1,13 -29,3Z'); L(c, '#a8782c', 1.3, 'M1,-21 L-17,4 M1,-21 L-6,7 M1,-21 L7,7 M1,-21 L19,4 M-20,-3 Q1,4 22,-3'); c.restore(); };
const birrete = (c, ala, y = 0) => { c.save(); c.translate(0, y); F(c, '#241d33', `M12,-10 L${ala},-13 Q${ala + 5},-9 ${ala},-7 L12,-6Z M-12,-9 L${-ala},-11 Q${-ala - 5},-7 ${-ala},-5 L-12,-5Z`, 1.3); F(c, '#2d2540', 'M-15,-4 L-13,-17 Q0,-22 13,-17 L15,-5 Q0,-12 -15,-4Z'); F(c, '#3a3052', 'M-10,-17 Q-8,-28 2,-28 Q11,-27 10,-17 Q0,-21 -10,-17Z'); O(c, '#5fc79a', 4, -12, 2.6, 3, 1.1); c.restore(); };
const escamas = (c, x0, x1, y0, y1, col) => { let s = ''; for (let y = y0, f = 0; y < y1; y += 5, f++) for (let x = x0 + (f % 2) * 3; x < x1; x += 6) s += `M${x},${y} q3,5 6,0 `; L(c, col, 1.2, s); };
const cuentas = (c, x, y, rx, ry, col, n = 9) => { for (let i = 0; i < n; i++) { const a = .15 + i * (2.85 / (n - 1)); O(c, col, x + Math.cos(a) * rx, y + Math.sin(a) * ry, 2.7, 2.7, 1); } };
const llamita = (c, x, y, h, t) => { const k = Math.sin(t * .22 + x) * 3; F2(c, '#ff5a1f', x, y, h, 7, k); F2(c, '#ffd34d', x + .5, y, h * .58, 4, k * .6); };
const F2 = (c, col, x, y, h, w, k) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w - 1, y - h * .5, x - 3 + k, y - h); c.quadraticCurveTo(x + w + 1, y - h * .5, x + w, y); c.closePath(); c.fillStyle = col; c.fill(); if (w > 5) { c.strokeStyle = TINTA; c.lineWidth = 1.4; c.stroke(); } };

const TRAJES = {
  wukong: [
    { id: 'peregrino', nombre: 'Peregrino', texto: 'La piel de tigre y la diadema del viaje al Oeste.' },
    { id: 'sabio', nombre: 'Gran Sabio Igual al Cielo', texto: 'La armadura dorada con la que desafió al Emperador de Jade.', X: { ro: '#b3202a', to: '#eab02f', pa: '#e2392c', pi: '#a81c28', liso: true, pt: '#7a1a2a', cu: '#7a1a2a', bo: '#c98a1e', ci: '#5b2f8a',
      capa(c, t, v) { manto(c, '#c8242b', -5, -52, 24, 46, t, v); },
      torso(c) { escamas(c, -9, 7, -44, -36, ESC); F(c, '#eab02f', 'M-14,-31 L-4,-31 L-6,-17 L-16,-18Z M4,-31 L14,-31 L16,-18 L7,-17Z', 1.3); L(c, ESC, 1.2, 'M-14,-26 L-6,-26 M-15,-22 L-7,-22 M5,-26 L14,-26 M6,-22 L15,-22'); O(c, '#ffd34d', 0, -33, 4.4, 4, 1.3); O(c, '#c8242b', 0, -33, 1.7, 1.7, 0); },
      hombro(c) { F(c, '#eab02f', 'M-1,-49 Q3,-58 12,-55 Q18,-51 16,-43 Q8,-41 -1,-49Z', 1.5); L(c, ESC, 1.2, 'M3,-49 Q9,-52 14,-46'); },
      gorro(c) { F(c, '#ffd34d', 'M-14,-9 Q-30,-14 -32,-30 Q-22,-25 -12,-17Z M15,-9 Q30,-13 34,-29 Q23,-25 13,-17Z', 1.4); F(c, '#7a3fa8', 'M-15,-6 Q-14,-20 -4,-22 L2,-33 L8,-22 Q16,-20 17,-7 Q1,-15 -15,-6Z', 1.5); F(c, '#ffd34d', 'M-15,-5 Q1,-15 17,-6 L17,-10 Q1,-20 -15,-10Z', 1.3); O(c, '#e2392c', 2, -20, 2.6, 3.2, 1.1); } } },
    { id: 'caballos', nombre: 'Guardián de los Caballos', texto: 'Su primer cargo en el cielo. No le duró mucho.', X: { ro: '#2f8580', to: '#2f8580', pa: '#c8242b', pi: '#26706c', liso: true, pt: '#4a3a5c', cu: '#fbeec6', ci: '#c8242b', bo: '#241d33', pluma: false,
      torso(c) { F(c, '#ffd98a', 'M-6,-49 L7,-49 L7,-37 L-6,-37Z', 1.2); L(c, '#7a4a22', 1.6, 'M-4,-40 Q-3,-46 2,-46 L4,-44 L2,-43 Q4,-41 3,-39'); L(c, '#ffd34d', 1.5, 'M-16,-17 L-11,-20 L-6,-14 L0,-20 L6,-14 L11,-20 L16,-17'); },
      gorro(c) { birrete(c, 27); } } },
    { id: 'opera', nombre: 'Ópera de Pekín', texto: 'Cara pintada, borlas y cuatro banderas a la espalda.', X: { ro: '#fbf3e4', to: '#f6d9e2', pa: '#e2357a', pi: '#3f8fd0', liso: true, pt: '#e2357a', cu: '#3f8fd0', ci: '#ffd34d', bo: '#241d33', c: '#fffaf2', ma: '#e2357a',
      capa(c, t, v) { [['#3f8fd0', -2.45], ['#ffd34d', -2.05], ['#e2357a', -1.12], ['#46b592', -.72]].forEach(([col, a], i) => { c.save(); c.translate(-3, -48); c.rotate(a + Math.sin(t * .07 + i) * .04 - v * .12); L(c, TINTA, 3.4, 'M0,0 L52,0'); L(c, '#ffd34d', 1.6, 'M0,0 L52,0'); F(c, col, 'M24,-1 L51,-1 L46,-20 Q34,-16 24,-1Z', 1.4); O(c, '#fff', 42, -8, 2.4, 2.4, 0); c.restore(); }); },
      torso(c) { L(c, '#e2357a', 1.6, 'M-9,-44 Q-5,-49 -2,-44 Q1,-39 5,-44 Q8,-48 10,-43'); L(c, '#ffd34d', 2, 'M-17,-16 L-11,-20 L-6,-13 L0,-19 L6,-13 L11,-20 L17,-16'); },
      gorro(c, t) { F(c, '#ffd34d', 'M-15,-6 Q1,-16 17,-7 L15,-18 Q1,-26 -13,-17Z', 1.4); const k = Math.sin(t * .15) * 1.2; [[-13, -20, '#e2357a'], [-5, -25, '#fff'], [4, -26, '#e2392c'], [13, -21, '#3f8fd0']].forEach(([x, y, q], i) => O(c, q, x, y + (i % 2 ? k : -k), 4.2, 4.2, 1.2)); } } },
    { id: 'melocotones', nombre: 'Ladrón de melocotones', texto: 'Sombrero de paja y un saco sospechosamente lleno.', X: { ro: '#7f9f5a', to: '#7f9f5a', pa: '#e8a86a', pi: '#8a6238', liso: true, pt: '#6a5638', cu: '#fbeec6', ci: '#5a3f22', bo: '#a8782c', pluma: false,
      capa(c) { F(c, '#c9a873', 'M-9,-50 Q-31,-52 -32,-33 Q-31,-19 -17,-20 Q-7,-24 -8,-38Z'); for (const [x, y] of [[-24, -51], [-15, -54]]) { O(c, '#f79a8a', x, y, 5.4, 5.4, 1.4); F(c, '#5fae5a', `M${x},${y - 5} q5,-6 9,-2 q-3,5 -9,2Z`, 1); } },
      torso(c) { L(c, '#5a3f22', 3, 'M-10,-51 L11,-30'); F(c, '#c8f09a', 'M4,-29 L12,-29 L13,-20 L5,-21Z', 1.1); },
      gorro(c) { paja(c, 1, -13, .94); } } },
    { id: 'nieve', nombre: 'Viajero de la nieve', texto: 'Abrigo de piel blanca para cruzar los ríos helados.', X: { ro: '#4f86c4', to: '#4f86c4', pa: '#8fe0e8', pi: '#3a6aa8', liso: true, pt: '#2f4a78', cu: '#fff', ci: '#fff', bo: '#e9f3f8', pluma: false, vara: ['#4aa8d8', '#a8e6f5', '#f4fbff'],
      torso(c) { L(c, '#fff', 6, 'M0,-52 L0,-28'); L(c, '#fff', 6.5, 'M-16,-15 L-8,-15 L-2,-17 L4,-16 L11,-15 L16,-15'); O(c, '#ffd34d', 0, -44, 1.6, 1.6, .8); O(c, '#ffd34d', 0, -37, 1.6, 1.6, .8); },
      gorro(c) { c.save(); c.lineJoin = 'round'; F(c, '#4f86c4', 'M-17,8 Q-24,-22 0,-25 Q23,-23 19,-5 Q8,-15 -4,-12 Q-13,-8 -11,9Z'); L(c, TINTA, 8, 'M-12,9 Q-16,-13 1,-14 Q15,-14 17,-3'); L(c, '#fff', 5.4, 'M-12,9 Q-16,-13 1,-14 Q15,-14 17,-3'); O(c, '#fff', -2, -26, 4.6, 4.6, 1.4); c.restore(); } } },
    { id: 'horno', nombre: 'Fuego del horno', texto: 'Cuarenta y nueve días en el horno de Laozi, y salió así.', X: { ro: '#3a2a38', to: '#3a2a38', pa: '#ff7a2c', pe: '#54404a', pi: '#c8302a', c: '#f7b27a', ma: '#8a1420', pt: '#2a1f2e', cu: '#ff9a2c', ci: '#ffd34d', bo: '#c8302a', ojo: '#fff3a0', pluma: false, vara: ['#e2551c', '#ffb42c', '#fff0a8'],
      capa(c, t) { for (const [x, h] of [[-13, 15], [-5, 21]]) llamita(c, x, -49, h, t); },
      torso(c, t) { c.save(); c.globalAlpha *= .75 + .25 * Math.sin(t * .15); L(c, '#ff9a2c', 1.8, 'M-7,-48 L-3,-43 L-6,-38 M7,-50 L4,-44 L8,-39 M-1,-41 L1,-37'); c.restore(); },
      gorro(c, t) { for (const [x, y, h] of [[-11, -11, 20], [12, -12, 19], [-4, -14, 29], [5, -14, 33]]) llamita(c, x, y, h, t); F(c, '#ffd34d', 'M-15,-6 Q1,-16 16,-7 L16,-11 Q1,-21 -15,-11Z', 1.4); } } },
    { id: 'jade', nombre: 'Mono de jade', texto: 'Tallado en la misma piedra de la que nació.', X: { ro: '#2f9c82', to: '#2f9c82', pa: '#c4f2d6', pe: '#5fbf9a', oreja: '#c4f2d6', pi: '#1f6f5c', c: '#e6f8ea', ma: '#2a8a70', pt: '#267a64', cu: '#c4f2d6', ci: '#ffd34d', bo: '#174f44', vara: ['#1f7a62', '#5fc79a', '#e6f8ea'],
      torso(c) { L(c, '#c4f2d6', 1.6, 'M-8,-42 Q-4,-47 -1,-43 Q0,-39 -4,-39 M9,-40 Q5,-37 3,-40'); O(c, '#e6f8ea', 0, -33, 3.6, 3.6, 1.2); O(c, '#2f9c82', 0, -33, 1.3, 1.3, 0); } } },
    { id: 'buda', nombre: 'Buda Victorioso en la Lucha', texto: 'El título que le espera al final del camino.', X: { ro: '#ffb52c', to: '#ffb52c', pa: '#ffe08a', pi: '#e2551c', liso: true, pt: '#c9701c', cu: '#fff0c0', ci: '#a3161d', bo: '#8a4a1c', pluma: false,
      atras(c, t) { halo(c, 3, -70, 27 + Math.sin(t * .05), '#ffe27a'); },
      torso(c) { F(c, '#c8242b', 'M4,-55 L11,-53 L13,-26 L18,-15 L6,-12 L-13,-31 L-13,-36Z', 1.4); L(c, '#ffd34d', 1.4, 'M9,-54 L-8,-33 M12,-44 L0,-26 M13,-33 L6,-18 M2,-47 L12,-38 M-5,-38 L9,-25'); cuentas(c, 1, -53, 10, 12, '#7a4a22', 8); },
      gorro(c) { F(c, '#ffd34d', 'M-15,-5 L-17,-19 L-9,-13 L-7,-25 L0,-15 L3,-30 L7,-15 L14,-24 L13,-13 L20,-18 L17,-6 Q1,-15 -15,-5Z', 1.4); for (const [x, y] of [[-6, -14], [3, -18], [11, -14]]) O(c, '#e2392c', x, y, 1.9, 2.2, .8); } } },
  ],
  bajie: [
    { id: 'peregrino', nombre: 'Peregrino', texto: 'Su chaqueta azul, siempre abierta para que quepa la cena.' },
    { id: 'mariscal', nombre: 'Mariscal Celestial', texto: 'Cuando mandaba ochenta mil marineros del Río de Plata.', X: { ro: '#6f8fb0', ma: '#3a4f7a', pa: '#c9d8e2', pt: '#2f3f66', fa: '#ffd34d', gorro0: false, ombligo: false,
      capa(c, t, v) { manto(c, '#27406f', -9, -56, 28, 48, t, v); },
      torso(c) { escamas(c, -4, 14, -50, -30, '#6f8fb0'); O(c, '#ffd34d', 0, -20, 5, 4.6, 1.4); O(c, '#3a9ad0', 0, -20, 2, 2, 0); },
      hombro(c) { F(c, '#c9d8e2', 'M4,-54 Q9,-64 20,-60 Q27,-55 24,-46 Q14,-45 4,-54Z', 1.5); L(c, '#6f8fb0', 1.4, 'M9,-54 Q16,-58 21,-50'); },
      gorro(c, t) { onda(c, '#3a9ad0', 5, 1, -26, -24, 4, t * .12, 5); F(c, '#c9d8e2', 'M-16,-4 Q-17,-25 1,-27 Q17,-24 17,-7 Q1,-16 -16,-4Z'); F(c, '#ffd34d', 'M-3,-14 L1,-31 L5,-14Z', 1.2); L(c, '#6f8fb0', 1.6, 'M-10,-12 Q-9,-19 -5,-22 M11,-13 Q10,-19 7,-22'); } } },
    { id: 'novio', nombre: 'Novio de Gao', texto: 'La boda no salió bien, pero el traje sí.', X: { ro: '#c8242b', ma: '#9a1622', pa: '#d8353a', pt: '#7a1420', fa: '#ffd34d', gorro0: false, ombligo: false,
      torso(c) { L(c, '#ffd34d', 4, 'M-15,-55 L20,-26'); for (let i = 0; i < 6; i++) { const a = i * 1.047; O(c, '#ff6a5c', 4 + Math.cos(a) * 5.6, -41 + Math.sin(a) * 5.6, 4.4, 4.4, 1.2); } O(c, '#ffd34d', 4, -41, 3.4, 3.4, 1.1); },
      gorro(c) { birrete(c, 24, -2); O(c, '#e2392c', 3, -29, 4, 3.4, 1.2); } } },
    { id: 'cocinero', nombre: 'Cocinero del templo', texto: 'Se ofreció voluntario. Nadie sabe cuánto llega a la mesa.', X: { ro: '#f6efe0', ma: '#d9ceb6', pa: '#f0b7a6', pt: '#5a6a7a', fa: '#46b592', gorro0: false, ombligo: false,
      torso(c) { F(c, '#e2553c', 'M-7,-54 L16,-54 L20,-30 Q21,-20 14,-13 L-9,-13 Q-13,-26 -9,-40Z', 1.4); F(c, '#fbeec6', 'M-3,-31 L14,-31 L13,-20 L-2,-20Z', 1.1); L(c, '#8c4a44', 1.6, 'M2,-26 Q6,-30 9,-26 M1,-24 L10,-24'); },
      gorro(c) { F(c, '#fff', 'M-14,-10 Q-22,-22 -12,-27 Q-7,-36 3,-32 Q15,-34 16,-23 Q20,-14 13,-10Z'); F(c, '#fff', 'M-15,-4 Q1,-13 15,-6 L14,-13 Q0,-19 -14,-11Z', 1.4); L(c, '#c9d0d9', 1.5, 'M-7,-17 L-8,-25 M2,-19 L3,-27 M9,-17 L11,-24'); } } },
  ],
  sha: [
    { id: 'peregrino', nombre: 'Peregrino', texto: 'Hábito morado y su collar de cuentas.' },
    { id: 'general', nombre: 'General de la Cortina', texto: 'La armadura de cuando guardaba el carro del Emperador.', X: { ro: '#2f4a8f', ma: '#24346a', pt: '#24284a', fa: '#ffd34d', diad: false,
      capa(c, t, v) { manto(c, '#7a2f9a', -7, -64, 24, 54, t, v); },
      torso(c) { F(c, '#eab02f', 'M-13,-62 Q0,-67 13,-62 L14,-43 Q0,-39 -14,-43Z', 1.4); escamas(c, -10, 8, -57, -45, ESC); L(c, '#ffd34d', 2, 'M-18,-20 Q0,-12 18,-20'); },
      hombro(c) { F(c, '#eab02f', 'M2,-60 Q7,-69 16,-65 Q23,-60 20,-52 Q11,-51 2,-60Z', 1.5); },
      gorro(c, t) { onda(c, '#e2392c', 5, 1, -25, -22, 2, t * .12, 5); F(c, '#eab02f', 'M-15,-3 Q-16,-22 1,-25 Q17,-22 17,-5 L12,-9 Q1,-14 -11,-8Z'); F(c, '#ffe08a', 'M-3,-12 L1,-31 L5,-12Z', 1.2); O(c, '#3a9ad0', 1, -14, 2.2, 2.6, 1); } } },
    { id: 'pescador', nombre: 'Pescador del río', texto: 'Capa de paja, sombrero y la cena del día.', X: { ro: '#5f8a7a', ma: '#48705f', pt: '#5a4a34', fa: '#8a6238', diad: false,
      capa(c) { F(c, '#d0a552', 'M8,-66 Q-20,-66 -28,-34 L-23,-37 L-24,-27 L-18,-32 L-17,-23 L-10,-29 L4,-30Z'); L(c, '#8a6224', 1.3, 'M-4,-60 L-20,-38 M-1,-57 L-12,-33'); },
      torso(c) { F(c, '#d0a552', 'M-15,-65 Q0,-72 15,-65 L17,-50 L12,-54 L8,-47 L3,-53 L-3,-47 L-7,-53 L-12,-47 L-17,-51Z', 1.4); F(c, '#8fc3d6', 'M9,-33 Q15,-27 11,-18 L15,-13 L6,-14 Q3,-25 9,-33Z', 1.3); O(c, TINTA, 9.5, -29, .9, .9, 0); },
      gorro(c) { paja(c, 0, -11, .95); } } },
    { id: 'desierto', nombre: 'Viento del desierto', texto: 'Turbante y ropa clara contra las tormentas de arena.', X: { ro: '#efdcae', ma: '#d3b476', pt: '#a8824a', fa: '#2f86a8', bo: '#7a4a22', diad: false,
      capa(c, t, v) { onda(c, '#2f86a8', 6, -5, -64, -32 - v * 14, 8 - v * 8, t * .14, 6); },
      torso(c) { L(c, '#b58d4a', 1.8, 'M0,-62 L-4,-42 M-11,-30 L-13,-18 M12,-30 L14,-18'); },
      gorro(c) { F(c, '#3f9ac0', 'M-16,0 Q-22,-16 -9,-22 Q4,-29 14,-20 Q20,-12 15,-5 Q0,-12 -16,0Z'); L(c, '#1f6480', 1.8, 'M-15,-9 Q0,-20 15,-11 M-10,-19 Q2,-19 14,-7'); O(c, '#ffd34d', 6, -15, 2.8, 3.2, 1.2); } } },
  ],
  tang: [
    { id: 'peregrino', nombre: 'Peregrino', texto: 'La túnica roja y la corona que le regaló Guanyin.' },
    { id: 'humilde', nombre: 'Monje caminante', texto: 'Hábito gris, sombrero de paja y ningún lujo.', X: { ro: '#8f958c', li: '#6b7068', ba: '#d9d4c2', si: '#7a5a3a', sl: '#c9a873',
      torso(c) { cuentas(c, -1, -90, 9, 13, '#7a4a22', 8); }, gorro(c) { paja(c, 0, -6, .84); } } },
    { id: 'enviado', nombre: 'Enviado del Emperador', texto: 'Con el sello del gran Tang para abrir todas las puertas.', X: { ro: '#5b2f8a', li: '#ffd34d', ba: '#ffd34d', si: '#3a2468', sl: '#ffd34d',
      torso(c) { F(c, '#ffd98a', 'M-3,-86 L9,-86 L10,-73 L-3,-73Z', 1.2); L(c, '#5b2f8a', 1.6, 'M0,-76 Q0,-83 4,-82 Q8,-80 5,-77'); }, gorro(c) { c.save(); c.scale(.8, .8); birrete(c, 34, -1); c.restore(); } } },
    { id: 'loto', nombre: 'Loto blanco', texto: 'Seda blanca y una corona de pétalos.', X: { ro: '#fdf8f4', li: '#f2a0b8', ba: '#f7bccd', si: '#e88aa8', sl: '#fff',
      atras(c, t) { halo(c, 1, -106, 22 + Math.sin(t * .05), '#fbd6e2'); },
      gorro(c) { F(c, '#f7a8c0', 'M-13,-4 Q-23,-13 -17,-19 Q-9,-15 -7,-7Z M13,-4 Q23,-13 17,-19 Q9,-15 7,-7Z', 1.3); F(c, '#fbc9d8', 'M-11,-5 Q-15,-21 -7,-24 Q0,-16 -1,-6Z M11,-5 Q15,-21 7,-24 Q0,-16 1,-6Z', 1.3); F(c, '#fff0f4', 'M-6,-6 Q-8,-22 0,-28 Q8,-22 6,-6 Q0,-9 -6,-6Z', 1.3); } } },
  ],
};
const BASE = {
  wukong: { ro: '#f2bd2f', pa: '#d8262c', pe: '#b06a2a', oreja: '#f3b98f', pi: '#ee8f2c', c: '#fbdcb8', ma: '#e0453a', pt: '#c9502a', bo: '#2a2238', cu: '#c8242b', ci: '#2a7f8f', ojo: '#ffd84a', pluma: true },
  bajie: { ro: '#2d4f86', ma: '#27406f', pa: '#f0b7a6', pt: '#3d3357', bo: '#1d1a2b', fa: '#c8242b', gorro0: true, ombligo: true },
  sha: { ro: '#7a3b5e', ma: '#5b2e52', pt: '#3a2b4a', bo: '#1d1a2b', fa: '#d9892f', diad: true },
  tang: { ro: '#d92f30', li: '#ffd34d', ba: '#f6e9cf', si: '#c8242b', sl: '#ffd34d' },
};
const ropa = {}; // color y piezas ya mezclados, por personaje y traje
const viste = (q, id) => ropa[q + id] || (ropa[q + id] = { ...BASE[q], ...((TRAJES[q].find(x => x.id === id) || {}).X) });
