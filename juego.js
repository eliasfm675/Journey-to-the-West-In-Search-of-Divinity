// Lógica del juego. Avanza a 60 pasos por segundo; dibujar y calcular van por separado.
{
'use strict';
const $ = i => document.getElementById(i), lienzo = $('lienzo'), c = lienzo.getContext('2d'), marco = $('marco');
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), al = (a, b) => a + Math.random() * (b - a);
const zona = x => LV.pal[ZONAS.filter(b => x >= b).length];
const GRAV = .62; let VMAX = 6;

// ---------- Entrada ----------
// Teclas de fábrica por esquema: uno (un jugador) y, con dos jugadores, dos1 y dos2, que comparten teclado.
// Cada acción guarda varias teclas; la primera es la que se enseña. Lo que cambia quien juega se guarda en meta.tec.
const FABRICA = {
  uno: { izq: ['ArrowLeft', 'KeyA'], der: ['ArrowRight', 'KeyD'], salto: ['Space', 'ArrowUp', 'KeyW'], golpe: ['KeyJ', 'KeyZ'], baston: ['KeyK', 'KeyX'], mirada: ['KeyL', 'KeyC'], bajie: ['KeyU', 'Digit1'], sha: ['KeyI', 'Digit2'], cambia: ['KeyQ'], piedra: ['KeyS', 'ArrowDown'], clones: ['KeyO'], halcon: ['KeyH'], gigante: ['KeyG'], abanico: ['KeyF'], insecto: ['KeyE'], disfraz: ['KeyR'], pausa: ['KeyP'], sonido: ['KeyM'] },
  dos1: { izq: ['KeyA'], der: ['KeyD'], salto: ['KeyW', 'Space'], golpe: ['KeyF'], baston: ['KeyG'], mirada: ['KeyR'], sha: ['KeyQ'], piedra: ['KeyS'], clones: ['KeyT'], halcon: ['Digit1'], gigante: ['Digit2'], abanico: ['KeyE'], insecto: ['Digit3'], disfraz: ['Digit4'], pausa: ['KeyP'], sonido: ['KeyM'] },
  dos2: { izq: ['ArrowLeft'], der: ['ArrowRight'], salto: ['ArrowUp'], golpe: ['KeyK'], baston: ['KeyL'], piedra: ['ArrowDown'] },
};
let mapas = {}; // esquema -> tecla -> acción
const esquema = q => (meta.tec && meta.tec[q]) || FABRICA[q];
function leeTeclas() { mapas = {}; for (const q in FABRICA) { mapas[q] = {}; for (const a in FABRICA[q]) for (const k of (esquema(q)[a] || [])) if (k) mapas[q][k] = a; } }
const FLECHAS = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Enter: '⏎', NumpadEnter: '⏎', ShiftLeft: '⇧', ShiftRight: '⇧', Backspace: '⌫' }; let teclado = null; // teclado: qué letra hay en cada tecla, si el navegador lo dice
if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { teclado = m; antes.cp = null; }).catch(() => { });
const rotula = k => !k ? '' : k === 'Space' ? T('Espacio') : FLECHAS[k] || (teclado && teclado.get(k) || meta.ley && meta.ley[k] || k.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')).toUpperCase();
const primera = (q, a) => rotula((esquema(q)[a] || []).find(k => k));
const M1 = { man: {}, pul: {} }, M2 = { man: {}, pul: {} };
let { man, pul } = M1;
const pulsa = (a, q = M1) => { if (!q.man[a]) q.pul[a] = 8; q.man[a] = true; }, suelta = (a, q = M1) => { q.man[a] = false; };
const sueltaTodo = () => { for (const q of [M1, M2]) { for (const k in q.man) q.man[k] = false; for (const k in q.pul) q.pul[k] = 0; } };
const usa = a => pul[a] > 0 ? (pul[a] = 0, true) : false;

// ---------- Estado ----------
let jugador1 = null, P2 = null, rejas = [], monedas = [], jades = [], ondas = [], muros = [], llamas = [], telas = [], clon = [], avisoN = 0, modo = 'titulo', t = 0, parado = 0, temblor = 0, J, comp, ene, gente, tiros, part, frut, enc, G, cam = 0, dlg = null, avisoT = 0, vistos;
// Lo que se conserva entre partidas: monedas, mejoras, jades, marcas y dificultad
const VACIO = () => ({ monedas: 0, mej: {}, jades: [], rec: {}, tru: {} }); let meta = { ...VACIO(), dif: 1 };
try { meta = { ...meta, ...JSON.parse(localStorage.getItem('wukong-meta-v1') || '{}') }; } catch (e) { }
for (const q in TRAJES) puesto[q] = TRAJES[q].some(x => meta.trajes && x.id === meta.trajes[q]) ? meta.trajes[q] : TRAJES[q][0].id;
leeTeclas();
const salvaMeta = () => { try { localStorage.setItem('wukong-meta-v1', JSON.stringify(meta)); } catch (e) { } }, tru = k => !!(meta.tru && meta.tru[k]), mej = k => tru('cien') ? MEJORAS[k].precio.length : meta.mej[k] || 0, dif = () => DIFICULTAD[G.dif] || DIFICULTAD[1];
const NUEVA = (nivel = ORDEN[0]) => ({ nivel, modo: 'historia', dos: false, dif: meta.dif, mon: 0, cp: 0, conf: 3, seg: 0, fallos: 0, caidas: 0, frutas: 0 });
let guarda = null; try { guarda = JSON.parse(localStorage.getItem('wukong-v1')); } catch (e) { }
if (guarda) { guarda.nivel = guarda.nivel || 0; const N = NIVELES[guarda.nivel]; if (!N || !(guarda.cp + sitioDe(guarda.nivel) > 0) || !(guarda.cp < N.encuentros.length)) guarda = null; }
const salva = () => { salvaMeta(); if (G.modo !== 'historia') return; guarda = G.cp + sitioDe(G.nivel) > 0 ? { ...G } : null; try { guarda ? localStorage.setItem('wukong-v1', JSON.stringify(guarda)) : localStorage.removeItem('wukong-v1'); } catch (e) { } };

// Quién acompaña a Wukong: en el prólogo (LV.grupo) cada compañero llega en un encuentro; en los demás niveles están todos
const esta = q => !LV.solo && !(LV.sinTang && q === 'tang') && (!LV.grupo || LV.grupo[q] <= G.cp);
function suma(tipo, x) { const d = [-75, -135, -215][comp.length] || -260, k = { tipo, d, x: x == null ? J.x + d : x, y: 440, vx: 0, vy: 0, dir: 1, fase: 0, aire: false }; if (tipo === 'tang' && LV.montura) k.monta = LV.montura[G.cp]; comp.push(k); return k; }
function monta() { // coloca el mundo desde el último punto de control
  cargaNivel(G.nivel); for (const k in mosaicos) if (k.slice(0, -1) !== '0' && !LV.pal.includes(+k.slice(0, -1))) delete mosaicos[k];
  const x = G.cp ? ENCUENTROS[G.cp].x0 - 60 : 60;
  muros = (LV.muros || []).map(x => ({ x, vive: true })); llamas = (LV.llamas || []).map(([x, d]) => ({ x, d, apag: 0, y: tope(x) })); telas = (LV.telas || []).map(([x, y, w, h]) => ({ x, y, w, h }));
  const quien = J && !LV.solo && !G.dos && G.cp && (J.quien === 'wukong' || esta(J.quien)) ? J.quien : 'wukong'; VMAX = 6 + mej('vida') + dif().extra;
  J = jugador1 = creaJ(x, quien); P2 = G.dos ? creaJ(x - 60, 'bajie') : null; clon = []; ondas = [];
  comp = []; for (const k of ['wukong', 'bajie', 'sha', 'tang']) if (k !== J.quien && !(P2 && k === P2.quien) && !(LV.solo) && (k === 'wukong' || esta(k))) suma(k);
  const T0 = ENCUENTROS[G.cp].testigo; if (T0 && !esta(T0)) { const k = suma(T0, ENCUENTROS[G.cp].x0 + 205); k.quieto = true; k.dir = -1; }
  rejas = (LV.rejas || []).map(x => ({ x, k: G.cp && x < J.x ? 1 : 0, abierta: G.cp && x < J.x })); monedas = []; jades = [];
  if (G.modo === 'historia') { // monedas sobre las repisas y los barrancos
    const pon = (X, Y) => X > x + 60 && monedas.push({ x: X, y: Y }); for (const [a, b, w] of REPISAS) for (const k of [.2, .5, .8]) pon(a + w * k, b - 22);
    for (let i = 1; i < SUELO.length; i++) { const a = SUELO[i - 1], b = SUELO[i]; if (b[0] - a[1] > 40) for (let k = 0; k < 5; k++) pon(a[1] + (b[0] - a[1]) * (k + .5) / 5, Math.min(a[2], b[2]) - 95 - Math.sin((k + .5) / 5 * Math.PI) * 45); }
    jades = JADES[G.nivel].map(([x, y], i) => ({ x, y, id: G.nivel + '-' + i })).filter(q => !meta.jades.includes(q.id));
  }
  ene = ENEMIGOS.filter(e => e[1] > x + 200).map(([tipo, x, y]) => crea(tipo, x, y));
  gente = []; tiros = []; part = []; vistos = new Set();
  PISTAS.forEach((p, i) => p[0] < x - 100 && vistos.add('p' + i)); CHARLAS.forEach((p, i) => p[0] < x && vistos.add('c' + i));
  frut = MELOCOTONES.filter(m => m[0] > x).map(([x, y]) => ({ x, y }));
  enc = { i: G.cp, est: 'espera', dama: null }; cam = x - VW * .4; temblor = 0; parado = 0; avisoT = 0;
  $('aviso').classList.remove('si'); $('jefe').hidden = true; sueltaTodo();
}
const creaJ = (x, quien) => ({ quien, x, y: 440, vx: 0, vy: 0, dir: 1, fase: 0, vida: VMAX, qi: 60, inv: 0, aire: false, saltos: 0, plan: 0, atkT: 0, atkN: 0, extT: 0, miraT: 0, cdMira: 0, cdB: 0, cdS: 0, esc: 0, aturd: 0, seguro: [x, 440], coyote: 0, golpeados: new Set(), hunde: 0, forma: null, formaT: 0, piedra: 0, pica: 0, bloq: 0, red: 0, cdA: 0, abT: 0, emb: 0, caido: 0 });
// Ejecuta algo como si el jugador fuera "q": así los dos jugadores comparten todas las reglas
function con(q, f) { if (q === J) return f(); const a = J, b = man, d = pul; J = q; ({ man, pul } = M2); try { return f(); } finally { J = a; man = b; pul = d; } }
const vivos = () => [jugador1, P2].filter(q => q && !q.caido), sigilo = q => q.forma === 'insecto' || q.forma === 'disfraz';
function objetivo(e) { let o = null, d = 1e9; for (const q of vivos()) if (e.jefe || !sigilo(q)) { const k = Math.abs(q.x - e.x); if (k < d) { d = k; o = q; } } return o; }
const VIDAS = { guardia: 5, escorpion: 3, lobo: 4, medusa: 3, celeste: 5, arcelado: 3, monito: 3, ladron: 3, fuego: 2, arquero: 3, gamba: 4, cangrejo: 3, pezvol: 1, diablillo: 3, buey: 6, arana: 2, colgante: 2 }, TIRA = { arquero: null, cangrejo: 'agua', diablillo: 'bola', arcelado: 'flecha' }, SALTA = { arana: [5.5, 8.5], colgante: [5.5, 8.5], escorpion: [4.5, 6.5], lobo: [8.5, 7], monito: [6, 10] }, ALC = { ladron: 74, guardia: 100, celeste: 100, gamba: 98, buey: 80 };
// Cuánto quita cada enemigo, en melocotones; los jefes, medio más cuando embisten. PEGA_TIRO, lo mismo para lo que lanzan
const PEGA = { arana: .5, colgante: .5, gamba: .5, medusa: .5, pezvol: .5, fuego: .5, monito: .5, diablillo: .5, hueso: 1, escorpion: 1, lobo: 1, ladron: 1, guardia: 1, celeste: 1.5, cangrejo: 1.5, buey: 2, toro: 1.5, oro: 1.5, macaco: 1.5 };
const PEGA_TIRO = { hueso: .5, agua: .5, hoja: .5, pluma: .5, bola: .5, roca: 1.5, hielo: 1, flecha: 1, veneno: 1, aro: 1, ola: 1 };
const pega = e => (PEGA[e.tipo] || 1) + (e.jefe && (e.est === 'carga' || e.est === 'embiste') ? .5 : 0);
const crea = (tipo, x, y = tipo === 'colgante' ? tope(x) - 250 : tipo === 'pezvol' ? 600 : tipo === 'medusa' ? al(210, 350) : 440) => ({ tipo, x, y, y0: y, vx: 0, vy: 0, dir: -1, fase: al(0, 6), vida: (VIDAS[tipo] || 4) * dif().vida, est: 'anda', n: Math.floor(al(20, 90)), dano: 0 });

// ---------- Física ----------
function tope(x) { let y = 9999; for (const s of SUELO) if (x >= s[0] && x <= s[1]) y = Math.min(y, s[2]); return y; }
function mueve(e, atraviesa) {
  const nx = e.x + e.vx, ty = tope(nx); e.choca = false;
  if (!atraviesa && ty < 9000 && e.y > ty + 26) { e.choca = true; e.vx = 0; } else e.x = nx;
  e.base = null; const py = e.y; e.vy = Math.min(e.vy + GRAV, 14); e.y += e.vy; e.aire = true;
  const g = tope(e.x);
  if (e.vy >= 0) {
    if (e.y >= g && py <= g + 27) { e.y = g; e.vy = 0; e.aire = false; }
    else for (const q of REPISAS) { const [x, y, w] = q; if (q[4] >= 0 && e.x > x - 6 && e.x < x + w + 6 && py <= y + 1 && e.y >= y) { e.y = y; e.vy = 0; e.aire = false; e.base = q; break; } }
  }
  if (Math.abs(e.vx) > .2) e.fase += Math.abs(e.vx) * .075;
}

// ---------- Partículas ----------
function chispa(x, y, n, cols, v = 4, r = 4) { for (let i = 0; i < n && part.length < 220; i++) { const a = al(0, 6.28), s = al(.3, 1) * v; part.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, n: 0, dur: al(16, 34), c: cols[i % cols.length], r: al(.5, 1) * r, g: .16 }); } }
const humo = (x, y, n = 7) => { for (let i = 0; i < n; i++) part.push({ x: x + al(-18, 18), y: y + al(-34, 4), vx: al(-1, 1), vy: al(-1.4, -.2), n: 0, dur: al(20, 36), nube: al(.25, .5), g: 0 }); };
const HUESO = ['#f3ecd6', '#d8cfb6', '#fff'], ORO = ['#ffd34d', '#fff3b8', '#ef8f2c'];

// ---------- Jugador ----------
function hiere(d, x, e) {
  if (e) d = pega(e);
  if (J.pica > 0 || J.emb > 0 || J.forma === 'insecto' || J.caido) return;
  if (J.piedra > 0 || J.forma === 'gigante') { // el golpe rebota; de piedra, además aturde a quien pega
    if (J.bloq <= 0) { J.bloq = 24; chispa(J.x + (x < J.x ? -20 : 20), J.y - 40, 9, ['#c9d0d9', '#fff', '#ffd34d'], 5); Sonido.fx('piedra'); }
    if (e && J.piedra > 0) { if (e.jefe) { e.est = 'cansa'; e.n = 95; } else { e.est = 'golpeado'; e.n = 45; e.vx = (e.x < J.x ? -1 : 1) * 7; } }
    return;
  }
  if (J.inv > 0 || J.vida <= 0) return;
  if (J.esc > 0) { J.esc = Math.max(0, J.esc - 90); J.inv = 40; chispa(J.x, J.y - 40, 12, ['#8fe0f0', '#fff']); Sonido.fx('nube'); return; }
  if (J.quien === 'bajie' && (J.grasa = !J.grasa)) { J.inv = 60; chispa(J.x, J.y - 40, 8, ['#f0b7a6', '#fff']); Sonido.fx('golpe'); return; } // Bajie aguanta el doble
  if (!tru('vida')) J.vida -= d; part.push({ x: J.x, y: J.y - 96, vx: 0, vy: -1.5, n: 0, dur: 52, g: .02, txt: '−' + (d < 1 ? '' : Math.floor(d)) + (d % 1 ? '½' : ''), r: 20 + d * 9 }); J.inv = 85; J.vy = -6; J.vx = (J.x < x ? -1 : 1) * 6; J.atkT = J.extT = 0; J.forma && finForma(); temblor = 5 + d * 6; parado = Math.round(3 + d * 3); J.duele = 30; chispa(J.x, J.y - 40, 10, ['#e8453a', '#ffd34d']); Sonido.fx('dano');
  if (J.vida <= 0) { G.caidas++; if (vivos().length > 1) { J.caido = 480; humo(J.x, J.y - 20, 14); avisa(T('{0} ha caído. Volverá en 8 segundos.', N(J.quien)), 200); } else acaba('muerte'); }
}
// ---------- Poderes ----------
// Cada poder se gana en un punto de la aventura (HITOS, en datos.js). Solo jefes, contrarreloj y el truco del 100 % los dan todos.
const hito = p => { const h = HITOS.find(h => h[1] === p); return h ? h[0] : 0; }, todo = () => tru('cien') || G.modo !== 'historia';
const falta = p => p === 'cambia' ? !esta('bajie') && !esta('sha') : (p === 'bajie' || p === 'sha') && !esta(p); // aún no está en el grupo
const tiene = p => !(LV.solo && p === 'abanico') && !falta(p) && (todo() || sitioDe(G.nivel) * 10 + G.cp >= hito(p));
const gana = () => { const h = !todo() && HITOS.find(h => h[0] === sitioDe(G.nivel) * 10 + G.cp && !(G.dos && ['cambia', 'bajie'].includes(h[1]))); if (h) avisa(T(h[2]), 460); return !!h; };
const llama = p => { if (J.quien !== 'wukong' || tiene(p)) return true; avisa(LV.solo ? T('En este recuerdo Wukong está solo.') : falta(p) ? T('Todavía no has conocido a quien puede ayudarte con eso.') : T('Todavía no has ganado este poder. Sigue avanzando.'), 120); return false; };
function gasta(p) {
  if (!llama(p)) return false;
  if (J.qi < PODERES[p].gasto) { avisa(p === 'gigante' ? T('Para hacerte gigante necesitas la barra dorada llena.') : T('Falta energía: golpea para llenar la barra dorada.'), 110); return false; }
  J.qi -= PODERES[p].gasto; J.atkT = J.extT = J.miraT = 0; return true;
}
function finForma() { if (J.forma === 'gigante') J.qi = 0; J.forma = null; J.formaT = J.pica = 0; J.saltos = 1; humo(J.x, J.y - 20, 10); }
function abanica() { // ráfaga: apaga fuego, tumba proyectiles y empuja
  J.cdA = 50; J.abT = 22; J.atkT = 0; Sonido.fx('nube'); Sonido.fx('aire'); const ve = (x, y) => { const d = (x - J.x) * J.dir; return d > -30 && d < 340 && Math.abs(y - J.y) < 170; };
  for (let i = 0; i < 9; i++) part.push({ x: J.x + J.dir * al(30, 90), y: J.y - al(5, 100), vx: J.dir * al(8, 14), vy: al(-.6, .6), n: 0, dur: 24, nube: al(.2, .45), g: 0 });
  for (const m of muros) if (m.vive && ve(m.x, J.y)) { m.vive = false; for (let i = 0; i < 5; i++) humo(m.x, J.y - i * 60, 4); Sonido.fx('nube'); }
  for (const f of llamas) if (ve(f.x, f.y)) { f.apag = 260; humo(f.x, f.y - 20, 4); }
  for (const s of tiros) if (!s.fija && ve(s.x, s.y)) s.no = true;
  for (const e of ene) if (e.vida > 0 && !e.jefe && e.tipo !== 'copia' && ve(e.x, e.y)) { dana(e, 1, J.dir); e.vx = J.dir * 12; e.n = 34; }
}
function poderes(m) { // devuelve true si el poder controla el movimiento en este paso
  if (J.bloq > 0) J.bloq--; if (J.cdA > 0) J.cdA--; if (J.abT > 0) J.abT--;
  if (J.quien !== 'wukong') {
    for (const p of ['clones', 'halcon', 'gigante', 'insecto', 'disfraz', 'abanico', 'mirada']) if (usa(p)) avisa(G.dos ? T('Solo Wukong puede usar ese poder.') : T('Solo Wukong puede usar ese poder. Pulsa [cambia] para cambiar.'), 120);
    return false;
  }
  if (J.cdA <= 0 && !J.piedra && J.forma !== 'halcon' && usa('abanico') && llama('abanico')) abanica();
  if (!J.forma && !J.piedra) {
    for (const p of ['insecto', 'disfraz']) if (usa(p) && gasta(p)) { J.forma = p; J.formaT = PODERES[p].dura; J.nube = false; if (p === 'insecto') J.vy = -5; humo(J.x, J.y - 20, 9); Sonido.fx('nube'); return p === 'insecto'; }
    if (usa('piedra') && gasta('piedra')) { J.piedra = PODERES.piedra.dura; J.pesa = J.aire; J.nube = false; if (J.aire) J.vy = 9; Sonido.fx('piedra'); humo(J.x, J.y - 20, 5); }
    else if (usa('halcon') && gasta('halcon')) { J.forma = 'halcon'; J.formaT = PODERES.halcon.dura; J.vy = -9; J.nube = false; humo(J.x, J.y - 20, 9); Sonido.fx('halcon'); }
    else if (usa('gigante') && gasta('gigante')) { J.forma = 'gigante'; J.formaT = PODERES.gigante.dura; J.vy = -5; temblor = 14; humo(J.x, J.y - 30, 16); Sonido.fx('crece'); }
  } else if (J.forma && usa(J.forma)) { finForma(); return false; }
  if (usa('clones') && gasta('clones')) {
    clon.forEach(k => humo(k.x, k.y, 4));
    clon = [-1, 0, 1, 2, -2].slice(0, 3 + mej('clones')).map(i => ({ tipo: 'wukong', x: J.x + i * 34, y: J.y - 6, vx: 0, vy: -7 - Math.abs(i), dir: J.dir, fase: i, n: PODERES.clones.dura + 120 * mej('clones'), cd: 20 + i * 14, atkT: 0, i })); clon.forEach(k => humo(k.x, k.y, 5));
    chispa(J.x, J.y - 60, 16, ['#b06a2a', '#ffd34d'], 5, 3); Sonido.fx('nube');
  }
  if (J.piedra > 0) {
    J.piedra--; J.vx *= .8; J.vy += J.aire ? 1.2 : 0;
    if (J.pesa && !J.aire) { J.pesa = false; J.golpeados.clear(); golpea(J.x - 135, J.x + 135, J.y - 75, J.y + 12, 3); temblor = 14; humo(J.x - 50, J.y, 6); humo(J.x + 50, J.y, 6); Sonido.fx('piedra'); Sonido.fx('gong'); }
    if (!man.piedra && !J.aire && J.piedra < PODERES.piedra.dura - 24) J.piedra = 0;
    if (J.piedra === 0) { if (J.pesa) J.piedra = 1; else { chispa(J.x, J.y - 40, 14, ['#8d95a3', '#b3bbc7'], 5, 5); J.inv = Math.max(J.inv, 18); } }
    return J.piedra > 0;
  }
  if (J.forma && --J.formaT <= 0) finForma();
  if (J.forma === 'gigante') {
    J.qi = J.formaT / PODERES.gigante.dura * 100; usa('baston');
    if (J.formaT % 12 === 0) for (const e of ene) if (e.vida > 0 && !e.jefe && e.tipo !== 'copia' && Math.abs(e.x - J.x) < 46 && Math.abs(e.y - J.y) < 170) dana(e, 2, Math.sign(e.x - J.x) || 1);
    if (!J.aire && Math.abs(J.vx) > 2 && t % 22 === 0) { temblor = 5; humo(J.x, J.y, 2); Sonido.fx('piedra'); }
  }
  if (J.forma === 'insecto') {
    if (m) J.dir = m; J.vx += (m * 4.4 - J.vx) * .16; J.vy += ((man.salto ? -4 : man.piedra ? 4 : .5) - GRAV - J.vy) * .18; if (J.y < 90) J.vy = Math.max(J.vy, .2);
    if (usa('golpe')) { J.golpeados.clear(); golpea(J.x - 60, J.x + 60, J.y - 95, J.y + 20, 4); finForma(); }
    pul.salto = 0; return true;
  }
  if (J.forma === 'halcon') {
    if (J.pica > 0) { J.pica--; J.vx = J.dir * 10; J.vy = 6; golpea(J.x - 44, J.x + 44, J.y - 74, J.y + 12, 2); if (J.pica === 0) J.vy = -7; }
    else {
      if (m) J.dir = m; J.vx += (m * 6.2 - J.vx) * .14; J.vy += ((man.salto ? -5 : .9) - GRAV - J.vy) * .16; if (J.y < 130) J.vy = Math.max(J.vy, .2);
      if (usa('golpe')) { J.pica = 20; J.golpeados.clear(); Sonido.fx('halcon'); }
    }
    pul.salto = 0; return true;
  }
  return false;
}
const OFICIO = { // velocidad, salto, segundo salto, duración, alcance y daño de los tres golpes
  wukong: { v: 4.5, s: 12, s2: 10.8, dur: [18, 18, 28], al: 1, d: [1, 1, 2] }, bajie: { v: 3.7, s: 11.6, s2: 9, dur: [24, 24, 34], al: 1.15, d: [2, 2, 4] }, sha: { v: 4.3, s: 12, s2: 10, dur: [20, 20, 28], al: 1.28, d: [1.3, 1.3, 2.5] },
};
function cambia_() { // pasa de un personaje a otro; el que deja el mando sigue como compañero
  if (G.dos) return; if (LV.solo) return avisa(T('En este recuerdo Wukong está solo.'), 120); if (enc.est === 'busca') return avisa(T('Ahora hace falta la mirada de Wukong.'), 120);
  const o = ['wukong', 'bajie', 'sha'].filter(q => q === J.quien || comp.some(k => k.tipo === q)), n = o[(o.indexOf(J.quien) + 1) % o.length]; if (n === J.quien) return; ponte(n);
  avisa('<b>' + N(n) + ':</b> ' + T({ wukong: 'rápido y con todos sus poderes.', bajie: 'lento, pega el doble y aguanta más. [baston] embiste.', sha: 'largo alcance y nada en el agua. [baston] lanza una ola.' }[n]), 220);
}
function ponte(n) { const k = comp.find(q => q.tipo === n); if (!k) return; if (J.forma) finForma(); J.piedra = J.atkT = J.extT = J.miraT = 0; k.tipo = J.quien; J.quien = n; humo(J.x, J.y - 20, 9); Sonido.fx('nube'); }
const oculto = () => { const E = ENCUENTROS[enc.i]; return enc.est === 'busca' && E ? E.oculta || (E.sinBajie ? 'bajie' : null) : null; };
function pideAtaque() {
  const b = comp.find(q => q.tipo === 'bajie' && oculto() !== 'bajie') || comp.find(q => q.tipo === 'wukong'); if (!b) return avisa(P2 ? T('Bajie ya pelea a tu lado.') : T('Ahora no hay nadie que pueda ayudarte.'), 110);
  J.cdB = J.cdBm = 480 * (1 - .2 * mej('ayuda')); humo(b.x, b.y); Object.assign(b, { x: J.x - J.dir * 30, y: J.y, vy: 0, dir: J.dir, emb: 42, golpeados: new Set() }); humo(b.x, b.y); Sonido.fx('gong');
  dice(b.tipo, b.tipo === 'wukong' ? '¡Abrid paso al Gran Sabio!' : al(0, 1) < .5 ? '¡Paso al Mariscal Celestial!' : '¡Por la cena!');
}
function pideCura() {
  const s = comp.find(q => q.tipo === 'sha'); if (!s && J.quien !== 'sha') return avisa(T('Ahora no hay nadie que pueda ayudarte.'), 110);
  J.cdS = J.cdSm = 960 * (1 - .2 * mej('ayuda')); if (s) { humo(s.x, s.y); Object.assign(s, { x: J.x - J.dir * 44, y: J.y, vy: 0, dir: J.dir }); humo(s.x, s.y); }
  for (const q of vivos()) { q.esc = 420; q.vida = Math.min(VMAX, q.vida + 2); chispa(q.x, q.y - 40, 20, ['#8fe0f0', '#fff', '#35b4dc'], 5); } Sonido.fx('cura'); dice('sha', '¡Agua del Río de Arena, protégenos!');
}
function lasOndas() { // olas que lanza Wujing
  for (const w of ondas) { w.x += w.vx; w.n--; for (const e of ene) if (e.vida > 0 && !w.g.has(e) && e.tipo !== 'copia' && toca(caja(e), w.x - 24, w.x + 24, w.y - 78, w.y + 8)) { w.g.add(e); dana(e, 3 * (1 + .25 * mej('baston')), Math.sign(w.vx)); } for (const q of tiros) if (!q.fija && Math.abs(q.x - w.x) < 26 && Math.abs(q.y - w.y + 35) < 48) q.no = true; }
  ondas = ondas.filter(w => w.n > 0);
}
function lasMonedas() {
  for (const m of monedas) { if (m.suelta) { m.vy += .4; m.x += m.vx; m.y += m.vy; const g = tope(m.x) - 12; if (m.y > g) { m.y = g; m.vy *= -.4; m.vx *= .7; } if (++m.n > 1100 || m.y > 700) m.no = true; } for (const q of vivos()) { const dx = q.x - m.x, dy = q.y - 40 - m.y, d = Math.hypot(dx, dy); if (d < 95 && !(m.suelta && m.n < 20)) { m.x += dx / d * 7; m.y += dy / d * 7; } if (d < 40 && !m.no && !(m.suelta && m.n < 12)) { m.no = true; meta.monedas++; G.mon++; Sonido.fx('moneda'); } } }
  monedas = monedas.filter(m => !m.no);
  for (const q of vivos()) for (const g of jades) if (!g.no && Math.hypot(g.x - q.x, g.y - q.y + 40) < 52) { g.no = true; meta.jades.push(g.id); meta.monedas += 15; G.mon += 15; chispa(g.x, g.y, 24, ['#8fe0b4', '#fff', '#ffd34d'], 6); Sonido.fx('cura'); salvaMeta(); avisa(T('Has encontrado un jade escondido: 15 monedas. Te quedan {0} en este nivel.', jades.filter(o => !o.no).length), 200); }
  jades = jades.filter(g => !g.no);
}
const suelta_ = (x, y, n) => { if (G.modo === 'historia') for (let i = 0; i < n; i++) monedas.push({ x, y, vx: al(-3, 3), vy: al(-7, -3), suelta: true, n: 0 }); };
function clones() { // monos de pelo: atacan solos al enemigo más cercano
  for (const k of clon) {
    k.n--; if (k.cd > 0) k.cd--; if (k.atkT > 0) k.atkT--;
    let o = null, d = 620; for (const e of ene) { const q = Math.abs(e.x - k.x); if (e.vida > 0 && e.tipo !== 'copia' && !['copias', 'espera', 'buceo'].includes(e.est) && e.tipo !== 'pezvol' && q < d) { d = q; o = e; } }
    const meta = o ? o.x - Math.sign(o.x - k.x) * 38 : J.x - J.dir * 50 + k.i * 34, dx = meta - k.x;
    k.vx += ((Math.abs(dx) > 10 ? Math.sign(dx) * 5 : 0) - k.vx) * .2; if (o) k.dir = Math.sign(o.x - k.x) || 1; else if (Math.abs(k.vx) > .5) k.dir = Math.sign(k.vx);
    if (!k.aire && (k.choca || tope(k.x + Math.sign(k.vx) * 34) > 9000 && Math.abs(k.vx) > .5 || o && o.y < k.y - 60 && d < 90)) k.vy = -13;
    if (o && d < 62 && k.cd <= 0 && Math.abs(o.y - k.y) < 110) { k.cd = 60; k.atkT = 18; dana(o, 1, k.dir); }
    mueve(k); if (k.y > 660) k.n = 0;
    for (const s of tiros) if (!s.no && !(s.esp > 0) && Math.abs(s.x - k.x) < 18 && Math.abs(s.y - k.y + 25) < 28) { s.no = true; k.n = 0; }
    if (k.n <= 0) { humo(k.x, k.y - 10, 5); chispa(k.x, k.y - 25, 5, ['#b06a2a', '#ffd34d'], 2, 2); }
  }
  clon = clon.filter(k => k.n > 0);
}
function jugador() {
  for (const k in pul) if (pul[k] > 0) pul[k]--;
  for (const k of ['inv', 'duele', 'cdMira', 'cdB', 'cdS', 'esc', 'miraT', 'extT']) if (J[k] > 0) J[k]--;
  if (tru('energia')) J.qi = 100; if (meta.tru && Object.values(meta.tru).some(v => v)) G.tru = true; // con trucos no se guardan marcas
  J.qi = Math.min(100, J.qi + .06 * (1 + .35 * mej('energia')));
  if (J.caido > 0) { if (--J.caido === 0) { const o = vivos().find(q => q !== J) || J; J.x = o.x - 40; J.y = o.y - 60; J.vx = J.vy = 0; J.vida = Math.ceil(VMAX / 2); J.inv = 150; J.seguro = [...o.seguro]; humo(J.x, J.y, 12); Sonido.fx('nube'); } return; }
  const yo = OFICIO[J.quien]; J.dur = yo.dur; if (usa('cambia') && llama('cambia')) cambia_();
  if (J.emb > 0) { J.emb--; J.vx = J.dir * 10; golpea(J.x - 58, J.x + 58, J.y - 100, J.y + 6, 4); if (t % 4 === 0) humo(J.x - J.dir * 20, J.y, 1); if (J.emb === 0) J.inv = Math.max(J.inv, 20); remata(); return; }
  if (J.aturd > 0) { if (J.forma) finForma(); J.piedra = 0; J.aturd--; J.vx *= .8; mueve(J); return; }
  const m = (man.der ? 1 : 0) - (man.izq ? 1 : 0), ocupado = J.extT > 6 || J.miraT > 14;
  if (poderes(m)) { remata(); return; }
  const gig = J.forma === 'gigante' ? 2.2 : 1;
  if (J.red > 0) { J.red--; if (pul.salto > 0) { usa('salto'); J.red -= 18; chispa(J.x, J.y - 40, 4, ['#e6e0f0'], 3, 2); } }
  const enTela = telas.some(w => J.x > w.x - 8 && J.x < w.x + w.w + 8 && J.y > w.y && J.y - 70 < w.y + w.h), arena = !J.aire && J.quien !== 'sha' && enArena(J.x), lento = J.red > 0 || enTela ? .35 : arena ? .6 : 1;
  J.hunde = arena ? J.hunde + 1 : Math.max(0, J.hunde - 8); if (J.hunde > 130) { J.hunde = 40; J.vy = -9; hiere(.5, J.x + 1); }
  if (enTela) { J.vy = Math.min(J.vy, 2.5); if (J.vy < -5) J.vy = -5; }
  if (J.inv < 70) J.vx += ((ocupado && !J.aire ? 0 : m * (LV.buceo ? { wukong: 3.5, bajie: 4, sha: 5.6 }[J.quien] : yo.v) * lento) - J.vx) * (J.aire ? .12 : LV.hielo ? (m ? .09 : .035) : .28);
  if (m && !ocupado && J.atkT < 6) J.dir = m;
  if (!J.aire) { J.saltos = 0; J.plan = 55; J.coyote = 7; } else if (J.coyote > 0) J.coyote--;
  const flota = !LV.buceo && LV.agua && J.quien === 'sha' && J.y > 492 && tope(J.x) > 9000, agua = LV.buceo || flota;
  if (LV.buceo) { // nadar: cada pulsación da un impulso
    J.saltos = 0; J.vy = J.vy * .95 - GRAV * .8; if (J.quien === 'sha' && man.piedra) J.vy += .5; if (usa('salto')) { J.vy = J.quien === 'sha' ? -6.4 : -5.4; for (let i = 0; i < 4; i++) part.push({ x: J.x + al(-14, 14), y: J.y - al(0, 40), vx: 0, vy: -1.5, n: 0, dur: 30, c: '#c9f0ee', r: 4, g: 0 }); Sonido.fx('salto'); } if (J.y < 95) J.vy = Math.max(J.vy, .3);
  } else if (flota) { J.saltos = 1; J.vy = J.vy < -6 ? J.vy : (512 + Math.sin(t * .08) * 4 - J.y) * .14 - GRAV; if (t % 9 === 0) chispa(J.x, 505, 2, LV.liquido, 3, 3); if (usa('salto')) { J.vy = -12.5; Sonido.fx('salto'); } }
  else if (pul.salto > 0 && !ocupado) {
    if (J.coyote > 0) { usa('salto'); J.vy = -yo.s * (1 - Math.min(.3, J.hunde / 400)); J.coyote = 0; J.saltos = 1; Sonido.fx('salto'); }
    else if (J.saltos < 2) { usa('salto'); J.vy = -yo.s2; J.saltos = 2; J.plan = 55; Sonido.fx('nube'); humo(J.x, J.y + 6, 4); }
  }
  J.nube = !agua && J.aire && J.saltos === 2; J.flota = flota;
  if (!agua && J.vy < -4 && !man.salto && J.inv < 70) J.vy += .5;                      // salto corto si se suelta
  if (J.nube && man.salto && J.vy > 1 && J.plan > 0) { J.vy = .4; J.plan--; } // planear sobre la nube
  if (J.atkT > 0) {
    J.atkT--; const n = J.atkN, p = yo.dur[n] - J.atkT;
    if (p >= 3 && p <= yo.dur[n] - 6) { const f = J.x + J.dir * 48 * gig * yo.al, a = 56 * gig * yo.al, b = 88 * gig * yo.al; golpea(n === 2 ? J.x - b : f - a, n === 2 ? J.x + b : f + a, J.y - 122 * gig, J.y + 12, yo.d[n] * (gig > 1 ? 2 : 1)); }
    if (J.atkT === 0) { J.enlace = 16; J.embosc = false; }
  } else {
    if (J.enlace > 0) J.enlace--; 
    if (!ocupado && usa('golpe')) { J.atkN = J.enlace > 0 ? (J.atkN + 1) % 3 : 0; J.atkT = yo.dur[J.atkN]; J.golpeados.clear(); if (J.forma === 'disfraz') { finForma(); J.embosc = true; } J.vx += J.dir * 1.6; Sonido.fx('aire'); }
    else if (!ocupado && pul.baston > 0) {
      usa('baston');
      if (J.quien !== 'wukong') {
        if (J.qi < 20) avisa(T('Falta energía: golpea para llenar la barra dorada.'), 110);
        else { J.qi -= 20; if (J.quien === 'bajie') { J.emb = 34; J.golpeados.clear(); Sonido.fx('gong'); } else { ondas.push({ x: J.x + J.dir * 30, y: J.y, vx: J.dir * 8.5, n: 60, g: new Set() }); J.atkT = yo.dur[0]; J.atkN = 0; J.golpeados.clear(); Sonido.fx('nube'); } }
      } else if (!llama('baston')) { /* aún no lo ha ganado */ } else if (J.qi >= 25) { if (J.forma === 'disfraz') finForma(); J.qi -= 25; J.extT = 26; J.golpeados.clear(); temblor = 5; Sonido.fx('baston'); } else avisa(T('Falta energía: golpea para llenar la barra dorada.'), 110);
    }
  }
  if (J.extT > 0) { const l = 56 + 290 * Math.sin(Math.min(1, (1 - J.extT / 26) * 1.15) * Math.PI); golpea(Math.min(J.x, J.x + J.dir * (l + 24)), Math.max(J.x, J.x + J.dir * (l + 24)), J.y - 72, J.y - 12, 3); if (J.aire) J.vy = Math.min(J.vy, 0); }
  if (!ocupado && J.cdMira <= 0 && usa('mirada')) { J.miraT = 46; J.cdMira = 100; J.atkT = 0; Sonido.fx('mirada'); }
  if (J.miraT > 0) mira();
  if (J.cdB <= 0 && usa('bajie') && llama('bajie')) pideAtaque();
  if (J.cdS <= 0 && usa('sha') && llama('sha')) pideCura();
  remata();
}
// Postura al nadar: nado va de 0 (de pie) a 1, incl es cuánto se tumba el cuerpo y braz mueve brazos y piernas
const ESTILO = { wukong: 'perro', bajie: 'rana', sha: 'pez' }, RITMO = { wukong: [.09, .17], bajie: [.06, .1], sha: [.08, .15] };
function nadando(q, en) {
  const v = Math.min(1, Math.abs(q.vx) / 3.4), n = q.quien || q.tipo, si = en && (q.aire || q.flota || v > .15) && !(q.piedra > 0), [r0, r1] = RITMO[n] || RITMO.wukong; q.estilo = ESTILO[n];
  q.nado = (q.nado || 0) + ((si ? 1 : 0) - (q.nado || 0)) * .16; const quiere = si ? lim(.16 + v * 1.12 + lim(q.vy, -5, 4) * .07, .05, 1.5) : 0; q.incl = (q.incl || 0) + (quiere - (q.incl || 0)) * .13;
  q.braz = (q.braz || 0) + (r0 + r1 * v + (q.vy < -2.5 ? .16 : 0)) * (floja(q) ? .6 : 1);
  if (si && LV.buceo && t % (floja(q) ? 24 : 46) === (n.length * 7) % 24) part.push({ x: q.x + q.dir * (16 + 34 * q.incl), y: q.y - 78 + 40 * q.incl, vx: al(-.3, .3), vy: -1.3, n: 0, dur: 50, c: '#c9f0ee', r: al(2.5, 5), g: 0 });
}
const floja = q => q.vida > 0 && q.vida <= VMAX * .25 && !!q.quien; // un cuarto de la vida o menos
function jadea() { // resuello con poca vida: vaho y respiración suave
  if (!floja(J) || LV.buceo || J.forma || J.piedra > 0 || t % 48) return; const x = J.x + J.dir * 26; for (let i = 0; i < 2; i++) part.push({ x: x + i * 5 * J.dir, y: J.y - 62 - i * 3, vx: J.dir * .7, vy: -.35, n: 0, dur: 26, c: '#ffffffb0', r: 4 + i * 1.5, g: 0 }); Sonido.fx('jadeo');
}
function remata() { // mover, límites, caídas y melocotones
  mueve(J); nadando(J, LV.buceo || J.flota); jadea();
  const E = bloqueado(); if (E) J.x = lim(J.x, E.x0 + 24, E.x1 - 24);
  J.x = lim(J.x, -40, FIN); if (LV.buceo) J.y = Math.max(J.y, 80);
  for (const q of rejas) if (!q.abierta && Math.abs(J.x - q.x) < 26) { if (J.forma === 'insecto') { if (Math.abs(J.x - q.x) < 12) { q.abierta = true; temblor = 8; Sonido.fx('piedra'); avisa(T('La reja se abre para los demás.'), 130); } } else { J.x = q.x + (J.x < q.x ? -26 : 26); J.vx = 0; if (avisoT <= 0) avisa(T('Solo algo diminuto cabe entre los barrotes. Pulsa [insecto] para volverte insecto.'), 160); } }
  if (P2 && J === P2) { const o = con(J1(), () => J); if (!o.caido && (J.x < cam - 30 || J.x > cam + VW + 30 || Math.abs(J.x - o.x) > VW * .95)) { humo(J.x, J.y, 6); J.x = o.x - 30; J.y = o.y - 50; J.vx = J.vy = 0; J.seguro = [...o.seguro]; humo(J.x, J.y, 6); } }
  if (!J.aire) for (const s of SUELO) if (J.x > s[0] + 45 && J.x < s[1] - 45 && J.y === s[2]) J.seguro = [J.x, J.y];
  for (const m of muros) if (m.vive && Math.abs(J.x - m.x) < 36) { const s = Math.sign(J.x - m.x) || -1; J.x = m.x + s * 36; J.vx = s * 5; hiere(1, m.x); }
  for (const f of llamas) if (arde(f) && Math.abs(J.x - f.x) < 24 && J.y > f.y - 140 && J.y < f.y + 5) hiere(1, f.x);
  if (J.y > (LV.liquido ? 555 : 720)) { if (LV.liquido) { chispa(J.x, 510, 22, LV.liquido, 8, 6); if (J.piedra || J.forma === 'gigante') J.vida = Math.max(1, J.vida); } if (J.forma) finForma(); J.piedra = 0; [J.x, J.y] = J.seguro; J.vx = J.vy = 0; J.inv = 0; J.esc = 0; hiere(1, J.x + 1); J.vx = 0; humo(J.x, J.y, 9); }
  for (const f of frut) if (!f.no && Math.hypot(f.x - J.x, f.y - J.y + 40) < 48) { f.no = true; G.frutas++; J.vida = Math.min(VMAX, J.vida + 1); J.qi = 100; chispa(f.x, f.y, 14, ['#f7a7a0', '#fff', '#2f9c82']); Sonido.fx('cura'); }
}
const J1 = () => jugador1;
const arde = f => f.apag <= 0 && (t + f.d) % 190 > 95;
const bloqueado = () => enc.est === 'busca' || enc.est === 'lucha' ? ENCUENTROS[enc.i] : null;

const CAJA = { caos: [32, 118], tigre: [58, 80], ladron: [18, 74], bandido: [22, 90], blanco: [58, 84], cerdo: [28, 88], ogro: [24, 98], fuego: [17, 42], dama: [24, 110], copia: [24, 110], princesa: [24, 110], pez: [34, 118], toro: [38, 122], reina: [44, 118], arana: [26, 44], colgante: [26, 44], pezvol: [26, 32], escorpion: [26, 40], lobo: [32, 56], monito: [16, 58], medusa: [24, 58], escorpiona: [26, 106], plata: [30, 118], oro: [30, 122], tuolong: [58, 84], nezha: [22, 96], erlang: [28, 114], macaco: [20, 86], cangrejo: [28, 66], buey: [24, 92] };
const caja = e => { if (e.est === 'buceo') return [1e9, 1e9, 0, 0]; const k = e.esc || 1, [a, h] = CAJA[e.tipo] || [18, 82]; return [e.x - a * k, e.x + a * k, e.y - h * k, e.y + 5]; };
const toca = (b, x0, x1, y0, y1) => b[0] < x1 && b[1] > x0 && b[2] < y1 && b[3] > y0;
function golpea(x0, x1, y0, y1, d) {
  const base = d; d *= (1 + .25 * mej('baston')) * (J.embosc ? 3 : 1) * (tru('golpe') ? 10 : 1); // golpe de Wukong: enemigos, huesos volando y también caminantes
  for (const e of ene) if (e.vida > 0 && !J.golpeados.has(e) && toca(caja(e), x0, x1, y0, y1)) { J.golpeados.add(e); dana(e, d, J.dir); J.qi = Math.min(100, J.qi + (base === 3 ? 3 : 9) * (1 + .35 * mej('energia'))); }
  telas = telas.filter(w => { const n = !(w.x < x1 && w.x + w.w > x0 && w.y < y1 && w.y + w.h > y0); if (!n) { chispa(w.x + w.w / 2, w.y + w.h / 2, 16, ['#e6e0f0', '#fff'], 5, 3); Sonido.fx('aire'); } return n; });
  for (const s of tiros) if (!s.no && !s.fija && s.x > x0 && s.x < x1 && s.y > y0 && s.y < y1) { s.no = true; chispa(s.x, s.y, 5, HUESO); Sonido.fx('hueso'); }
  for (const g of gente) if (!g.huye && !(g.inm > 0) && !J.golpeados.has(g) && toca([g.x - 14, g.x + 14, g.y - 76, g.y], x0, x1, y0, y1)) {
    J.golpeados.add(g); gente.forEach(q => q.inm = 150); G.conf--; G.fallos++; J.atkT = J.extT = 0; J.aturd = 110; temblor = 8; Sonido.fx('sutra'); chispa(g.x, g.y - 40, 6, ['#fff', '#ef8fa8']);
    if (G.conf <= 0) { acaba('destierro'); return; }
    if (!esta('tang')) dice('sha', '¡No, hermano! El maestro jamás te lo perdonaría. Mira primero.'); else dice('tang', '¡Wukong, no! ¡Namo Amituofo…! Mira primero, golpea después.');
  }
}
function dana(e, d, dir) {
  if (e.tipo === 'copia') { e.vida = 0; humo(e.x, e.y - 20); for (let i = 0; i < 5; i++) tiro(e.x, e.y - 50, Math.cos(-.3 - i * .63) * 4, Math.sin(-.3 - i * .63) * 4); Sonido.fx('dano'); return; }
  if (e.tipo === 'dama' && e.est === 'copias') { finCopias(e, true); d *= 2; }
  if (e.est === 'espera') return; e.vida -= d; e.dano = 9; e.suelta = true; parado = d > 1 ? 5 : 3; chispa(e.x, e.y - 45, d > 1 ? 14 : 8, e.tipo === 'fuego' ? ['#6fe3ff', '#fff'] : HUESO, 5); Sonido.fx(e.tipo === 'fuego' ? 'golpe' : 'hueso');
  if (!e.jefe) { e.vx = dir * (d > 1 ? 7 : 4); e.est = 'golpeado'; e.n = 14; }
  if (e.vida <= 0) { chispa(e.x, e.y - 40, 22, e.tipo === 'fuego' ? ['#6fe3ff', '#fff'] : HUESO, 7, 6); temblor = e.jefe ? 16 : 5; suelta_(e.x, e.y - 40, e.jefe ? 25 : 2); }
}
function mira() { // cono de luz: descubre a quien alcanza
  const r = 290 * Math.min(1, (46 - J.miraT) / 14), ve = o => { const dx = (o.x - J.x) * J.dir; return dx > -20 && dx < r && Math.abs(o.y - J.y) < 130; };
  for (const g of gente) if (!g.visto && ve(g)) {
    g.visto = true;
    if (g.mala) { enc.sale = g; enc.sn = 34; J.inv = Math.max(J.inv, 60); }
    else { g.huye = true; chispa(g.x, g.y - 90, 6, ORO, 2); dice(g.tipo, ENCUENTROS[enc.i].inocente ? ENCUENTROS[enc.i].inocente : g.tipo === 'chica' ? '¡No soy yo! ¡Me voy a casa!' : '¡Piedad, señor mono! Solo pasaba por aquí.'); }
  }
  for (const e of ene) if ((e.tipo === 'copia' || e.est === 'copias') && ve(e)) e.visto = true;
}

// ---------- Compañeros ----------
function companeros() {
  const E = bloqueado() || (enc.est === 'fin' ? ENCUENTROS[enc.i] : null);
  comp.forEach((k, i) => {
    if (k.quieto) { if (enc.est === 'espera') return; k.quieto = false; }
    if (LV.buceo && k.aire && k.vy > 2) k.vy = 2;
    if (k.emb > 0) {
      k.emb--; k.vx = k.dir * 9.5; if (LV.buceo) k.vy -= .5; k.embiste = true; mueve(k);
      for (const e of ene) if (e.vida > 0 && !k.golpeados.has(e) && !(e.tipo === 'copia' || e.est === 'copias') && toca(caja(e), k.x - 60, k.x + 60, k.y - 100, k.y + 5)) { k.golpeados.add(e); dana(e, 4, k.dir); }
      if (t % 4 === 0) humo(k.x - k.dir * 20, k.y, 1); return;
    }
    k.embiste = false; nadando(k, LV.buceo);
    let meta = E ? E.x0 + [205, 150, 80][i] : J.x + k.d * (J.dir > 0 ? 1 : .7);
    if (enc.i === ENCUENTROS.length - 1 && enc.est === 'lucha') meta = E.x0 + [160, 110, 50][i];
    const dx = meta - k.x, corre = Math.abs(dx) > 14;
    k.vx += ((corre ? Math.sign(dx) * Math.min(4.6, 1 + Math.abs(dx) * .05) : 0) - k.vx) * .25;
    if (Math.abs(k.vx) > .4) k.dir = Math.sign(k.vx); else if (E) k.dir = Math.sign(J.x - k.x) || 1;
    const lejos = dir => [90, 150, 210, 270, 320].some(q => tope(k.x + dir * q) < 9000), hueco = !k.aire && tope(k.x + Math.sign(k.vx) * 34) > 9000 && Math.abs(k.vx) > .5;
    if (hueco && !lejos(Math.sign(k.vx))) k.vx = 0; else if (!k.aire && (hueco || k.choca)) k.vy = -13;
    if (k.aire && corre) k.vx = Math.sign(dx) * 5.4;
    mueve(k);
    if (k.y > 640 || Math.abs(dx) > 620) { const x = lim(meta, -500, FIN), g = tope(x), sx = g < 9000 ? x : J.seguro[0] - 20 - i * 12; if (Math.abs(sx - k.x) > 60 || k.y > 640) { k.x = sx; k.y = tope(sx) < 9000 ? tope(sx) : 440; k.vy = 0; humo(k.x, k.y, 5); } }
  });
}

// ---------- Enemigos ----------
const tiro = (x, y, vx, vy, g = 0, extra) => tiros.push({ x, y, vx, vy, g, n: 0, ...extra });
function turno(e) {
     
    const dx = J.x - e.x, ad = Math.abs(dx); e.n--;
    if (e.tipo === 'fuego') {
      if (ad > 620) return;
      if (e.est === 'golpeado') { e.x += e.vx; e.vx *= .85; if (e.n <= 0) { e.est = 'anda'; e.n = 70; } }
      else if (e.est === 'cae') { e.x += e.vx; e.y += e.vy; if (e.n <= 0) { e.est = 'anda'; e.n = 100; } }
      else { e.x += Math.sign(dx) * .7; e.y += (e.y0 + Math.sin(t * .05 + e.fase) * 18 - e.y) * .06; e.dir = Math.sign(dx) || 1; if (e.n <= 0 && ad < 280) { e.est = 'cae'; e.n = 46; const d = Math.hypot(dx, J.y - 30 - e.y) || 1; e.vx = dx / d * 4.4; e.vy = (J.y - 30 - e.y) / d * 4.4; } }
      if (toca(caja(e), J.x - 14, J.x + 14, J.y - 70, J.y)) hiere(1, e.x, e); return;
    }
    if (e.est === 'espera') { e.n = 60; return; }
    if (e.jefe) { (e.tipo === 'reina' ? reina : e.tipo === 'erlang' ? erlang : e.tipo === 'tuolong' || e.tipo === 'blanco' ? dragon : COL[e.tipo] ? coloso : dama)(e, dx, ad); return; }
    if (e.tipo === 'pezvol') { if (e.n <= 0) { if (e.y >= 600) { if (ad < 700) { e.vy = -17; if (ad < 480) Sonido.fx('nube'); } else e.n = 30; } if (e.n <= 0) { e.vy += .45; e.y += e.vy; if (e.vy > 0 && e.y >= 600) { e.y = 600; e.n = 70; } } } if (toca(caja(e), J.x - 14, J.x + 14, J.y - 70, J.y)) hiere(1, e.x, e); return; }
    if (e.tipo === 'medusa') {
      if (e.est === 'golpeado') { e.x += e.vx; e.vx *= .88; if (e.n <= 0) e.est = 'anda'; } else if (ad < 620) { e.x += Math.sign(dx) * (bloqueado() ? 1 : .45); if (bloqueado()) e.y0 += Math.sign(J.y - 10 - e.y0) * .7; e.y += (e.y0 + Math.sin(t * .04 + e.fase) * 26 - e.y) * .06; }
      if (toca(caja(e), J.x - 13, J.x + 13, J.y - 70, J.y)) hiere(1, e.x, e); return;
    }
    if (e.tipo in SALTA) { aranita(e, dx, ad); return; }
    if (e.tipo === 'copia') { e.dir = Math.sign(dx) || 1; return; }
    const pelea = !!bloqueado(); if (ad > 640 && !e.aire && !pelea) { e.vx = 0; return; }
    e.gol = false;
    if (e.est === 'golpeado') { e.vx *= .85; e.prep = 0; if (e.n <= 0) { e.est = 'anda'; e.n = 24; } }
    else if (e.est === 'prep') { e.vx = 0; e.prep = 1; if (e.n <= 0) { e.prep = 0; e.est = 'gol'; e.n = 14; if (e.tipo in TIRA) { tiro(e.x + e.dir * 20, e.y - 60, dx / 52, (J.y - 40 - e.y + 60) / 52 - .13 * 26, .13, { piel: TIRA[e.tipo] }); Sonido.fx('aire'); } else e.vx = e.dir * 4; } }
    else if (e.est === 'gol') { e.gol = true; e.vx *= .85; if (!(e.tipo in TIRA) && e.n > 4 && toca([J.x - 14, J.x + 14, J.y - 70, J.y], e.x + Math.min(0, e.dir * (ALC[e.tipo] || 66)), e.x + Math.max(0, e.dir * (ALC[e.tipo] || 66)), e.y - 80, e.y)) hiere(1, e.x, e); if (e.n <= 0) { e.est = 'anda'; e.n = e.tipo in TIRA ? 85 : 42; } }
    else {
      e.dir = Math.sign(dx) || 1; const arq = e.tipo in TIRA, R = ALC[e.tipo] || 66, cerca = arq ? ad < 480 : ad < R - 4 && Math.abs(J.y - e.y) < 70;
      let v = ad > 460 && !pelea ? 0 : arq ? (ad < 170 ? -1.2 : 0) : ad > R - 18 ? 1.5 : 0;
      if (tope(e.x + e.dir * v * 14) !== tope(e.x)) v = 0;
      e.vx = e.dir * v; if (cerca && e.n <= 0) { e.est = 'prep'; e.n = Math.round((arq ? 34 : 26) * dif().prisa); }
    }
    if (!e.aire && tope(e.x + Math.sign(e.vx) * 20) > 9000) e.vx = 0;
    mueve(e); if (e.y > 700) e.vida = 0;
}
const NADIE = { x: 1e6, y: 440, inv: 1, vida: 1 };
function sinVer(e) { // nadie a la vista (insecto, disfraz): siguen a lo suyo sin atacar
  if (e.tipo === 'pezvol' || e.tipo in SALTA) { con(NADIE, () => turno(e)); return; } // los que van por el aire acaban el salto
  e.n--; e.prep = 0; e.gol = false; if (e.est === 'golpeado') { e.vx *= .85; if (e.n <= 0) e.est = 'anda'; } else { e.est = 'anda'; e.vx *= .8; }
  if (e.tipo === 'fuego' || e.tipo === 'medusa') { e.x += e.vx; e.y += (e.y0 + Math.sin(t * .045 + e.fase) * 22 - e.y) * .06; } else if (e.tipo !== 'copia') mueve(e);
  if (e.est === 'anda') e.n = Math.max(e.n, 24);
}
function enemigos() {
  for (const e of ene) {
    if (e.dano > 0) e.dano--; if (e.vida <= 0) continue; const o = objetivo(e);
    if (o) con(o, () => turno(e)); else sinVer(e);
    if (modo !== 'juego') return;
  }
  ene = ene.filter(e => e.vida > 0 || e.jefe);
  for (const s of tiros) {
    s.n++; if (s.esp > 0) { s.esp--; continue; }
    s.vy += s.g; s.x += s.vx; s.y += s.vy;
    if (s.y > tope(s.x) || s.n > (s.dur || 240)) { s.no = true; chispa(s.x, s.y, 4, s.piel ? ['#fff'] : HUESO, 2); }
    else for (const q of vivos()) con(q, () => { if (!s.no && Math.abs(s.x - J.x) < 21 && s.y > J.y - 76 && s.y < J.y + 6) { if (!s.fija) s.no = true; if (s.piel === 'red') { if (J.inv <= 0 && J.esc <= 0 && !J.piedra && J.forma !== 'gigante') { J.red = 95; Sonido.fx('aire'); } } else hiere(PEGA_TIRO[s.piel || 'hueso'] || 1, s.x); } });
  }
  tiros = tiros.filter(s => !s.no);
}
function aranita(e, dx, ad) {
  const pelea = !!bloqueado();
  if (e.tipo === 'colgante' && !e.suelta) { e.dir = Math.sign(dx) || 1; e.y = e.y0 + Math.sin(t * .04 + e.fase) * 8; if (ad < 95 || (pelea && e.n < -60)) { e.suelta = true; e.est = 'gol'; e.n = 40; e.vy = 3; e.vx = 0; } return; }
  if (e.est === 'golpeado') { e.prep = 0; e.vx *= .85; if (e.n <= 0) { e.est = 'anda'; e.n = 22; } }
  else if (e.est === 'prep') { e.prep = 1; e.vx = 0; if (e.n <= 0) { e.prep = 0; e.est = 'gol'; e.n = 45; const v = SALTA[e.tipo]; e.vy = -v[1]; e.vx = e.dir * v[0]; } }
  else if (e.est === 'gol') { if (toca(caja(e), J.x - 12, J.x + 12, J.y - 70, J.y)) hiere(1, e.x, e); if ((!e.aire && e.n < 40) || e.n <= 0) { e.est = 'anda'; e.n = Math.floor(al(40, 75)); e.vx = 0; } }
  else { e.dir = Math.sign(dx) || 1; e.vx = ad > 520 && !pelea ? 0 : ad > 100 ? e.dir * 2.1 : 0; if (ad < (e.tipo === 'lobo' ? 230 : 150) && e.n <= 0 && !e.aire) { e.est = 'prep'; e.n = Math.round((e.tipo === 'lobo' ? 26 : 18) * dif().prisa); } if (!e.aire && tope(e.x + e.dir * 28) > 9000) e.vx = 0; }
  mueve(e); if (e.y > 700) e.vida = 0;
}
const olas = e => { for (const s of [-1, 1]) tiro(e.x + s * 40, 418, s * 6.5, 0, 0, { piel: 'ola', fija: true, dur: 62 }); temblor = 14; humo(e.x - 40, 440, 5); humo(e.x + 40, 440, 5); Sonido.fx('piedra'); Sonido.fx('gong'); };
const lluvia = (E, piel, n = 3) => { for (let i = -n; i <= n; i++) tiro(lim(J.x + i * 96 + al(-14, 14), E.x0, E.x1), 20, 0, 3, .16, { esp: 34 + Math.abs(i) * 9, marca: true, piel }); };
function elige(e, op) { let s; do s = op[Math.floor(al(0, op.length))]; while (s === e.ult && al(0, 1) < .8); return e.ult = e.prox = s; }
const COL = { caos: { ops: ['carga', 'salto', 'bolas', 'monos'], piel: 'bola', esc: 1.2, furia: 'El Demonio del Caos ruge. ¡Ahora va en serio!', cae: null, cria: 'diablillo' }, tigre: { ops: ['carga', 'salto', 'carga'], piel: 'bola', esc: 1.1, furia: 'El tigre está furioso.', cae: null },
  bandido: { ops: ['carga', 'bolas', 'salto', 'monos'], piel: 'flecha', esc: 1.05, furia: 'El jefe de los ladrones llama a sus hermanos.', cae: null, cria: 'ladron' }, cerdo: { ops: ['carga', 'salto', 'bolas', 'carga'], piel: 'roca', esc: 1.3, furia: 'El cerdo resopla y escarba el suelo.', cae: null, choca: 'roca' }, ogro: { ops: ['salto', 'buceo', 'bolas', 'carga'], piel: 'agua', esc: 1.22, furia: 'El río se levanta con él.', cae: 'agua' }, // ataques de cada jefe terrestre
  toro: { ops: ['carga', 'salto', 'bolas', 'carga'], piel: 'bola', esc: 1.4, furia: 'El Rey Toro toma su forma verdadera: el Gran Toro Blanco.', cae: null, choca: 'bola' }, pez: { ops: ['salto', 'buceo', 'bolas'], piel: 'agua', esc: 1.15, furia: 'El Rey Pez está furioso. Cuidado con el hielo que cae.', cae: 'hielo' },
  escorpiona: { ops: ['carga', 'salto', 'bolas', 'estira', 'estira'], piel: 'veneno', esc: 1.12, furia: 'La cola del escorpión gotea veneno.', cae: 'veneno', largo: 190 }, plata: { ops: ['salto', 'bolas', 'calabaza'], piel: 'bola', esc: 1.05, furia: 'Cuerno de Plata agita la calabaza.', cae: null }, oro: { ops: ['calabaza', 'carga', 'salto', 'bolas'], piel: 'bola', esc: 1.2, furia: 'Cuerno de Oro arde de rabia.', cae: 'bola' },
  erlang: { ops: ['rayo', 'salto', 'carga'], piel: 'pluma', esc: 1, furia: 'Erlang abre del todo su tercer ojo.', cae: null }, macaco: { ops: ['salto', 'estira', 'monos', 'carga', 'estira'], piel: 'bola', esc: 1.9, furia: '¡El impostor también sabe hacerse gigante!', cae: null, largo: 340 },
};
function erlang(e, dx, ad) { // cambia de forma cada tres ataques: guerrero, águila y tigre
  if (e.est === 'anda' && e.n === 1) { e.cuenta = (e.cuenta || 0) + 1; if (e.cuenta % 3 === 0) { const f = [undefined, 'aguila', 'tigre']; e.disf = f[(f.indexOf(e.disf) + 1) % 3]; humo(e.x, e.y - 40, 14); Sonido.fx('nube'); e.n = 40; e.vy = 0; } }
  if (e.disf === 'aguila') { e.gol = false; reina(e, dx, ad); } else { if (['cae', 'pausa'].includes(e.est)) e.est = 'cansa'; coloso(e, dx, ad); }
}
function dragon(e, dx, ad) { // Dragón Tuo: nada por la pantalla, embiste, escupe y hace caer rocas
  const E = ENCUENTROS[enc.i], fur = e.vida / e.max < .5; if (fur && !e.fur) { e.fur = true; temblor = 18; Sonido.fx('crece'); avisa(e.tipo === 'blanco' ? T('El Dragón Blanco hace hervir el arroyo.') : T('El Dragón Tuo agita el fondo del río.'), 160); }
  const toque = () => { if (toca(caja(e), J.x - 12, J.x + 12, J.y - 70, J.y)) hiere(1, e.x, e); }; e.prep = e.gol = false;
  if (e.est === 'anda') { e.dir = Math.sign(dx) || 1; const mx = J.x - e.dir * 260; e.x += lim((mx - e.x) * .03, -3.6, 3.6); e.y += (250 + Math.sin(t * .03) * 70 - e.y) * .03; if (e.n <= 0) { elige(e, ['embiste', 'burbujas', 'embiste', 'rocas']); e.est = 'prep'; e.n = Math.round((fur ? 28 : 38) * dif().prisa); } }
  else if (e.est === 'prep') { e.prep = true; e.dir = Math.sign(dx) || 1; if (e.prox === 'embiste') e.y += (J.y + 10 - e.y) * .09;
    if (e.n <= 0) { if (e.prox === 'embiste') { e.est = 'embiste'; e.n = 58; e.vx = e.dir * (fur ? 12 : 10); Sonido.fx('crece'); } else { if (e.prox === 'burbujas') { const n = fur ? 7 : 5, a0 = Math.atan2(J.y - 40 - (e.y - 50), dx); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .25; tiro(e.x + e.dir * 50, e.y - 50, Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0, { piel: 'agua' }); } Sonido.fx('nube'); } else { lluvia(E, e.tipo === 'blanco' ? 'hielo' : 'roca', fur ? 4 : 3); temblor = 10; Sonido.fx('piedra'); } e.est = 'cansa'; e.n = 46; } } }
  else if (e.est === 'embiste') { e.gol = true; e.x += e.vx; toque(); if (e.x < E.x0 + 70 || e.x > E.x1 - 70 || e.n <= 0) { e.est = 'cansa'; e.n = fur ? 60 : 85; } }
  else { e.y += (Math.min(420, e.y + 20) - e.y) * .06; if (e.n <= 0) { e.est = 'anda'; e.n = Math.floor(fur ? al(25, 50) : al(45, 80)); } }
  e.x = lim(e.x, E.x0 + 70, E.x1 - 70); e.y = lim(e.y, 130, 440);
}
function coloso(e, dx, ad) { // jefes de tierra: andan, saltan, embisten y usan su truco propio
  const E = ENCUENTROS[enc.i], K = COL[e.tipo], f = e.vida / e.max;
  if (f < .5 && !e.fur) { e.fur = true; e.est = 'cansa'; e.n = 60; e.esc = K.esc; temblor = 18; humo(e.x, e.y - 40, 16); Sonido.fx('crece'); avisa(T(K.furia), 200); }
  const fur = e.fur, daño = () => { if (toca(caja(e), J.x - 12, J.x + 12, J.y - 70, J.y)) hiere(1, e.x, e); }; e.prep = false; e.gol = false;
  if (e.est === 'anda') {
    e.dir = Math.sign(dx) || 1; e.vx = ad > 120 ? e.dir * (fur ? 2.5 : 1.8) : 0;
    if (e.n <= 0) { elige(e, e.disf === 'tigre' ? ['carga', 'salto', 'carga'] : K.ops); e.est = 'prep'; e.n = Math.round((fur ? 28 : 38) * dif().prisa); }
  } else if (e.est === 'prep') {
    e.prep = true; e.vx = 0; e.dir = Math.sign(dx) || 1;
    if (e.n <= 0) {
      if (e.prox === 'carga') { e.est = 'carga'; e.n = 140; e.rep = fur ? 1 : 0; Sonido.fx('crece'); }
      if (e.prox === 'salto') { e.est = 'salto'; e.vy = -15.5; e.vx = lim(dx / 50, -9, 9); e.n = 200; e.sube = 4; Sonido.fx('salto'); }
      if (e.prox === 'bolas') { for (let i = 0; i < (fur ? 6 : 4); i++) tiro(e.x + e.dir * 30, e.y - 80, e.dir * (2.2 + i * 1.7), -7, .22, { piel: K.piel }); Sonido.fx('nube'); e.est = 'cansa'; e.n = 46; }
      if (e.prox === 'estira') { e.est = 'estira'; e.n = 44; Sonido.fx('baston'); }
      if (e.prox === 'rayo') { e.est = 'rayo'; e.n = 66; Sonido.fx('mirada'); }
      if (e.prox === 'calabaza') { e.est = 'calabaza'; e.n = 110; Sonido.fx('nube'); }
      if (e.prox === 'monos') { for (const s of [-1, 1]) if (ene.length < 7) { const x = lim(e.x + s * 70, E.x0 + 40, E.x1 - 40), h = crea(K.cria || 'monito', x); h.vida = 2; ene.push(h); humo(x, 440, 8); } Sonido.fx('nube'); e.est = 'cansa'; e.n = 50; }
      if (e.prox === 'buceo') { e.est = 'buceo'; e.n = fur ? 70 : 95; chispa(e.x, 435, 26, ['#8fdcf0', '#fff', '#5aa9cc'], 8, 6); Sonido.fx('nube'); }
    }
  } else if (e.est === 'carga') {
    e.gol = true; e.vx = e.dir * (fur ? 10 : 8); daño(); if (t % 5 === 0) humo(e.x - e.dir * 30, 440, 1);
    if (e.x + e.vx < E.x0 + 60 || e.x + e.vx > E.x1 - 60 || e.n <= 0) { temblor = 14; Sonido.fx('piedra'); if (e.rep-- > 0) { e.dir = Math.sign(dx) || 1; e.n = 140; } else { e.est = 'cansa'; e.n = 85; e.vx = -e.dir * 3; if (fur && K.choca) lluvia(E, K.choca, 2); } }
  } else if (e.est === 'estira') { // golpe largo en línea recta
    e.gol = true; e.vx = 0; const l = K.largo * (e.esc || 1) * Math.sin(Math.min(1, (1 - e.n / 44) * 1.1) * Math.PI), y = e.y - 44 * (e.esc || 1); if (l > 40 && toca([J.x - 12, J.x + 12, J.y - 70, J.y], Math.min(e.x, e.x + e.dir * l), Math.max(e.x, e.x + e.dir * l), y - 10, y + 10)) hiere(1, e.x, e); if (e.n <= 0) { e.est = 'cansa'; e.n = 55; }
  } else if (e.est === 'rayo') { e.vx = 0; if (e.n < 38 && e.n > 6 && (J.x - e.x) * e.dir > 0 && J.y > e.y - 62 && J.y - 70 < e.y - 40) hiere(1, e.x); if (e.n <= 0) { e.est = 'cansa'; e.n = 50; }
  } else if (e.est === 'calabaza') { // aspira; quien la toca queda atrapado un momento
    e.vx = 0; e.dir = Math.sign(dx) || 1; if (!J.piedra && J.forma !== 'gigante' && !J.red) J.vx -= Math.sign(dx) * (J.aire ? .55 : 1.05); if (t % 3 === 0) part.push({ x: e.x + e.dir * al(120, 320), y: e.y - al(10, 130), vx: -e.dir * al(6, 10), vy: 0, n: 0, dur: 24, nube: al(.15, .3), g: 0 });
    if (ad < 62 && !J.red && J.inv <= 0 && !J.piedra) { hiere(1, e.x, e); J.red = 110; J.vx = 0; J.inv = Math.max(J.inv, 85); e.est = 'cansa'; e.n = 70; avisa(T('¡Dentro de la calabaza! Pulsa [salto] varias veces para salir.'), 130); } if (e.n <= 0) { e.est = 'cansa'; e.n = 65; }
  } else if (e.est === 'salto') { daño(); if (e.sube > 0) e.sube--; else if (!e.aire) { olas(e); e.vx = 0; e.est = 'cansa'; e.n = fur ? 48 : 64; if (fur && K.cae) lluvia(E, K.cae); } }
  else if (e.est === 'buceo') { e.vx = 0; if (e.n > 22) e.x += lim(dx, -5.5, 5.5); if (e.n <= 0) { e.est = 'salto'; e.vy = -13; e.sube = 4; chispa(e.x, 435, 30, ['#8fdcf0', '#fff', '#5aa9cc'], 9, 7); temblor = 10; Sonido.fx('hueso'); } }
  else { e.vx *= .85; if (e.n <= 0) { e.est = 'anda'; e.n = Math.floor(fur ? al(25, 50) : al(50, 85)); } }
  mueve(e); e.x = lim(e.x, E.x0 + 50, E.x1 - 50);
}
function reina(e, dx, ad) { // cuelga del techo, se deja caer y teje redes
  const E = ENCUENTROS[enc.i], fur = e.vida / e.max < .5; if (fur && !e.fur) { e.fur = true; temblor = 16; Sonido.fx('crece'); avisa(e.tipo === 'reina' ? T('La Reina Araña está furiosa.') : T(COL.erlang.furia), 160); }
  e.prep = false; e.dir = Math.sign(dx) || 1;
  if (e.est === 'anda') {
    e.x += lim(dx * .04, fur ? -4.4 : -3.2, fur ? 4.4 : 3.2); e.y += (235 + Math.sin(t * .05) * 10 - e.y) * .08;
    if (e.n <= 0) { const op = e.tipo === 'erlang' ? ['cae', 'veneno', 'cae'] : ['cae', 'redes', 'veneno', 'cae']; if (e.tipo === 'reina' && ene.filter(o => !o.jefe && Math.abs(o.x - J.x) < 900).length < 2) op.push('crias'); elige(e, op); e.est = 'prep'; e.n = e.prox === 'cae' ? 30 : 36; }
  } else if (e.est === 'prep') {
    e.prep = true; if (e.prox === 'cae' && e.n > 12) e.x += lim(dx, -5, 5);
    if (e.n <= 0) {
      const a0 = Math.atan2(J.y - 40 - (e.y - 60), dx); e.est = 'pausa'; e.n = 34;
      if (e.prox === 'cae') { e.est = 'cae'; Sonido.fx('aire'); }
      if (e.prox === 'redes') { for (const i of [-1, 0, 1]) tiro(e.x, e.y - 50, Math.cos(a0 + i * .28) * 5, Math.sin(a0 + i * .28) * 5, 0, { piel: 'red' }); Sonido.fx('aire'); }
      if (e.prox === 'veneno') { const n = fur ? 7 : 5; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .26; tiro(e.x, e.y - 50, Math.cos(a) * 4.6, Math.sin(a) * 4.6, 0, { piel: e.tipo === 'erlang' ? 'pluma' : 'veneno' }); } Sonido.fx('nube'); }
      if (e.prox === 'crias') { for (const s of [-1, 1]) { const x = lim(J.x + s * 240, E.x0 + 40, E.x1 - 40); ene.push(crea('arana', x)); humo(x, 440, 6); } Sonido.fx('gong'); }
    }
  } else if (e.est === 'cae') { e.y += 14; if (toca(caja(e), J.x - 12, J.x + 12, J.y - 70, J.y)) hiere(1, e.x, e); if (e.y >= 440) { e.y = 440; olas(e); if (fur) lluvia(E, e.tipo === 'erlang' ? 'pluma' : 'veneno', 2); e.est = 'cansa'; e.n = fur ? 85 : 110; } }
  else if (e.est === 'cansa') { e.y += (440 - e.y) * .2; if (e.n <= 0) { e.est = 'pausa'; e.n = 40; } }
  else { e.y += (235 - e.y) * .08; if (e.n <= 0) { e.est = 'anda'; e.n = Math.floor(fur ? al(20, 45) : al(45, 80)); } }
  e.x = lim(e.x, E.x0 + 60, E.x1 - 60);
}
const enArena = x => (LV.arenas || []).some(([a, b]) => x > a && x < b), racha = () => LV.viento && enc.est === 'espera' ? Math.max(0, Math.min(1, (t % 460 - 300) / 30, (460 - t % 460) / 30)) : 0;
function peligros() { // placas de hielo, llamas, rocas que caen y viento
  const D = LV.derrumbe; if (D && enc.est === 'espera' && J.x > D[0] && J.x < D[1] && t % 52 === 0) { tiro(J.x + J.dir * al(-30, 260), 20, 0, 3, .16, { esp: 40, marca: true, piel: 'roca' }); temblor = Math.max(temblor, 5); if (t % 104 === 0) Sonido.fx('piedra'); }
  const w = racha(); if (w) { for (const q of vivos()) if (!q.piedra && q.forma !== 'gigante') q.vx -= (q.aire ? .3 : .42) * w; if (t % 2) part.push({ x: cam + VW + al(0, 60), y: al(60, 440), vx: -al(15, 24), vy: 0, n: 0, dur: 60, viento: al(30, 80), g: 0 }); if (t % 40 === 0) Sonido.fx('viento'); }
  for (const q of REPISAS) if (q[3] === 'q') { if (q[4] > 0 && ++q[4] > 48) { q[4] = -210; chispa(q[0] + q[2] / 2, q[1], 18, ['#e6f8fd', '#6fc3e0'], 6, 6); Sonido.fx('hueso'); } else if (q[4] < 0) q[4]++; }
  for (const o of vivos()) if (o.base && o.base[3] === 'q' && !o.base[4]) { o.base[4] = 1; Sonido.fx('letra'); }
  for (const q of rejas) if (q.abierta && q.k < 1) q.k = Math.min(1, q.k + .04);
  for (const f of llamas) if (f.apag > 0) f.apag--;
}
function dama(e, dx, ad) {
  const E = ENCUENTROS[enc.i], nv = E.nivel, suelo = 440, f = e.vida / e.max;
  if (e.est === 'copias') { e.dir = Math.sign(dx) || 1; if (e.n % 80 === 0) for (const q of [e, ...ene.filter(o => o.tipo === 'copia')]) { const d = Math.hypot(J.x - q.x, J.y - 40 - q.y + 50) || 1; tiro(q.x, q.y - 50, (J.x - q.x) / d * 3.4, (J.y + 10 - q.y) / d * 3.4); } if (e.n <= 0) finCopias(e, false); return; }
  e.prep = e.garra = false; if (e.est !== 'garra') e.dir = Math.sign(dx) || 1;
  if (e.est === 'anda') {
    const meta = lim(J.x - Math.sign(dx || 1) * 210, E.x0 + 60, E.x1 - 60); e.x += lim((meta - e.x) * .03, -3, 3); e.y += (suelo - 24 + Math.sin(t * .06) * 12 - e.y) * .08;
    if (nv === 4 && ((f < .66 && !e.c1) || (f < .33 && !e.c2))) { if (e.c1) e.c2 = true; e.c1 = true; copias(e, E); return; }
    if (e.n <= 0) {
      const op = E.ops ? [...E.ops] : ['garra', 'huesos', 'garra']; if (!E.ops && nv > 1 && ene.filter(o => o.tipo === 'hueso' && Math.abs(o.x - e.x) < 1100).length < 2) op.push('invoca'); if (!E.ops && nv > 2) op.push('lluvia');
      let s; do s = op[Math.floor(al(0, op.length))]; while (s === e.ult && s !== 'garra' && op.length > 3); e.ult = s; e.prox = s; e.est = 'prep'; e.n = s === 'garra' ? 34 : 38;
    }
  } else if (e.est === 'prep') {
    e.prep = true; e.y += (suelo - (e.prox === 'garra' ? 4 : 34) - e.y) * .15;
    if (e.n <= 0) {
      if (e.prox === 'garra') { e.est = 'garra'; e.n = 30; e.vx = e.dir * (8.5 + nv * .5); Sonido.fx('aire'); }
      else {
        const a0 = Math.atan2(J.y - 40 - (e.y - 60), dx), piel = { princesa: 'hoja', nezha: 'aro' }[e.tipo] || null; if (e.prox === 'viento') { e.est = 'viento'; e.n = 90; Sonido.fx('nube'); return; }
        if (e.prox === 'huesos') { const n = nv < 2 ? 3 : 5; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .24; tiro(e.x + e.dir * 16, e.y - 60, Math.cos(a) * 5, Math.sin(a) * 5, 0, { piel }); } Sonido.fx('hueso'); }
        if (e.prox === 'invoca') { for (const s of [-1, 1]) { const x = lim(J.x + s * 230, E.x0 + 40, E.x1 - 40), h = crea('hueso', x); h.vida = 2; ene.push(h); humo(x, 440, 9); } Sonido.fx('gong'); }
        if (e.prox === 'lluvia') { for (let i = -3; i <= 3; i++) tiro(lim(J.x + i * 92 + al(-14, 14), E.x0, E.x1), 40, 0, 3, .16, { esp: 34 + Math.abs(i) * 9, marca: true, piel }); temblor = 6; Sonido.fx('gong'); }
        e.est = 'cansa'; e.n = 62 - nv * 6;
      }
    }
  } else if (e.est === 'viento') { // el abanico te arrastra, salvo si eres de piedra o gigante
    if (!J.piedra && J.forma !== 'gigante') J.vx += e.dir * (J.aire ? .7 : 1.25); if (e.n % 26 === 0) tiro(e.x + e.dir * 40, e.y - al(20, 80), e.dir * 6.5, 0, 0, { piel: 'hoja' });
    if (t % 3 === 0) part.push({ x: e.x + e.dir * 40, y: e.y - al(0, 120), vx: e.dir * al(9, 14), vy: 0, n: 0, dur: 34, nube: al(.15, .35), g: 0 }); if (e.n <= 0) { e.est = 'cansa'; e.n = 60; }
  } else if (e.est === 'garra') {
    e.garra = true; e.x = lim(e.x + e.vx, E.x0 + 30, E.x1 - 30); if (e.n < 10) e.vx *= .85;
    if (toca([J.x - 14, J.x + 14, J.y - 70, J.y], e.x - 38, e.x + 38, e.y - 95, e.y + 4)) hiere(1, e.x, e); if (e.n <= 0) { e.est = 'cansa'; e.n = 68 - nv * 6; }
  } else { e.y += (suelo - 2 - e.y) * .1; if (e.n <= 0) { e.est = 'anda'; e.n = 80 - nv * 10; } }
}
function copias(e, E) {
  const xs = [.28, .55, .82].map(p => E.x0 + (E.x1 - E.x0) * p).sort(() => Math.random() - .5);
  humo(e.x, e.y - 20, 10); e.est = 'copias'; e.n = 640; e.x = xs[0]; e.y = 424; e.visto = false;
  for (const x of xs.slice(1)) ene.push({ tipo: 'copia', x, y: 424, vida: 1, dir: -1, dano: 0, est: 'copia', n: 0 }); xs.forEach(x => humo(x, 420, 8));
  Sonido.fx('gong'); avisa(T('Solo una es real. Usa la mirada, [mirada], para encontrarla.'), 260);
}
function finCopias(e, acierto) { for (const q of ene) if (q.tipo === 'copia') { q.vida = 0; humo(q.x, q.y - 20); } e.est = acierto ? 'cansa' : 'anda'; e.n = acierto ? 120 : 20; e.visto = false; }

// ---------- Encuentros ----------
function encuentros() {
  const E = ENCUENTROS[enc.i]; if (!E) return;
  if (enc.est === 'espera' && J.x > E.x0 + 260) { if (J.forma === 'halcon' || J.forma === 'insecto' || J.forma === 'disfraz') finForma(); J.x = Math.min(J.x, E.x0 + 290); }
  if (enc.est === 'espera' && J.x > E.x0 + 260 && (!J.aire || LV.buceo) && !J.piedra) {
    if (E.gente.length && J.quien !== 'wukong') ponte('wukong'); G.cp = enc.i; salva(); enc.est = 'busca'; J.vx = 0; ene = ene.filter(e => e.x < E.x0 - 50 || e.x > E.x1 + 50);
    if (!E.gente.length) { enc.dama = nace(E, E.x1 - 220); enc.dama.est = 'espera'; if (E.jefe === 'reina') enc.dama.y = 235; if (E.jefe === 'tuolong' || E.jefe === 'blanco') enc.dama.y = 330; if (E.oleadas) { ene.pop(); } }
    gente = E.gente.map(([tipo, x, mala]) => ({ tipo, x, x0: x, y: 440, vx: 0, vy: 0, dir: -1, fase: 0, mala: !!mala, n: Math.floor(al(30, 120)) }));
    if (G.nivel !== 0 || enc.i > 1) { const d = gente.map(g => g.mala).sort(() => Math.random() - .5); gente.forEach((g, i) => g.mala = d[i]); }
    habla(E.antes, () => { if (!E.gente.length) empieza(E); else avisa(T('Acércate y usa la mirada de fuego, [mirada], para descubrir al demonio. No golpees a nadie antes.'), 420); });
  } else if (enc.est === 'busca') {
    for (const g of gente) {
      if (g.inm > 0) g.inm--;
      if (g.huye) g.vx = 3.4; else if (--g.n <= 0) { g.n = Math.floor(al(60, 150)); g.vx = g.vx ? 0 : Math.sign(g.x0 - g.x + al(-60, 60)) * .7; }
      if (g.vx) g.dir = Math.sign(g.vx); g.x += g.vx; if (Math.abs(g.vx) > 0) g.fase += Math.abs(g.vx) * .09;
    }
    gente = gente.filter(g => !(g.huye && g.x > E.x1 + 40));
    if (enc.sale && --enc.sn <= 0) {
      const g = enc.sale; enc.sale = null; gente.forEach(q => q.huye = q !== g || q.huye);
      habla(E.descubierta, () => { humo(g.x, g.y - 20, 14); gente = gente.filter(q => q !== g); if (!E.oleadas) { enc.dama = nace(E, g.x); enc.dama.n = 24; } empieza(E); });
    }
  } else if (enc.est === 'lucha') {
    for (const g of gente) { g.x += 3.4; g.fase += .3; g.dir = 1; } gente = gente.filter(g => g.x < E.x1 + 60);
    const d = enc.dama;
    if (E.oleadas) {
      let v = ene.filter(e => e.x > E.x0 - 60 && e.x < E.x1 + 60).length; if (!v && ++enc.ol < E.oleadas.length) { oleada(E); v = E.oleadas[enc.ol].length; }
      d.vida = v + E.oleadas.slice(enc.ol + 1).reduce((a, o) => a + o.length, 0); d.x = J.x + 60; d.y = J.y;
    }
    if (d.vida <= 0) {
      enc.est = 'fin'; ene = ene.filter(e => e.x < E.x0 - 50 || e.x > E.x1 + 50); tiros = []; humo(d.x, d.y - 20, 16); Sonido.fx('gong'); $('jefe').hidden = true; enc.sn = 60; J.inv = 100; if (E.une) llega(E.une, d.x);
    }
  } else if (enc.est === 'fin' && --enc.sn === 0) {
    J.vida = Math.min(VMAX, J.vida + 2);
    const ultimo = enc.i === ENCUENTROS.length - 1; habla(ultimo ? [...E.despues, ...(FINALES[G.conf] || FINALES[0])] : E.despues, () => { if (ultimo) { acaba('victoria'); return; } G.cp++; for (const q of ['tang']) if (LV.grupo && esta(q) && !comp.some(k => k.tipo === q)) suma(q); salva(); enc = { i: enc.i + 1, est: 'espera', dama: null }; J.vida = Math.max(J.vida, 1); if (!gana()) avisa(T('Camino abierto. Sigue hacia el oeste  →'), 200); });
  }
}
function llega(q, x) { // el vencido se suma al grupo; el dragón, convertido en caballo
  if (q === 'caballo') { const k = comp.find(k => k.tipo === 'tang'); if (k) { k.monta = null; humo(k.x, k.y - 30, 18); chispa(k.x, k.y - 60, 24, ['#eaf8fc', '#fff', '#ffd34d'], 6); } } else suma(q, x); Sonido.fx('cura');
}
function nace(E, x) { const d = { tipo: E.jefe || 'dama', jefe: true, x, y: 430, vx: 0, vy: 0, dir: -1, vida: E.vida * dif().vida, max: E.vida * dif().vida, est: 'anda', n: 60, dano: 0 }; ene.push(d); return d; }
function oleada(E) { Sonido.fx('gong'); E.oleadas[enc.ol].forEach((q, i, o) => { const x = lim(E.x0 + 330 + i * (E.x1 - E.x0 - 400) / Math.max(1, o.length - 1) + al(-20, 20), E.x0 + 60, E.x1 - 40), e = crea(q, Math.abs(x - J.x) < 110 ? lim(x + 170, E.x0, E.x1 - 40) : x); ene.push(e); humo(e.x, e.y, 8); }); }
function empieza(E) { enc.est = 'lucha'; if (E.monta) { const k = comp.find(k => k.tipo === 'tang'); if (k) { k.monta = E.monta; humo(k.x, k.y - 30, 16); Sonido.fx('piedra'); } } if (E.oleadas) { enc.ol = 0; enc.tot = E.oleadas.flat().length; enc.dama = { vida: enc.tot, x: J.x, y: J.y }; oleada(E); } enc.dama.est = 'anda'; Sonido.fx('gong'); $('jefe').hidden = false; $('jefe').firstElementChild.textContent = E.titulo ? T(E.titulo) : N(E.jefe || 'dama'); $('aviso').classList.remove('si'); avisoT = 0; }

// ---------- Textos ----------
let tac = matchMedia('(pointer:coarse)').matches;
const N = q => T(NOMBRES[q]);
// En los textos, [accion] se cambia por la tecla o por el nombre del botón táctil
const tecla = a => tac ? T(a === 'baston' && J && { bajie: 'Embestida', sha: 'Ola' }[J.quien] || NOM[a]) : primera(G && G.dos ? 'dos1' : 'uno', a);
const teclas = s => s.replace(/\[(\w+)\]/g, (m, a) => '<b>' + tecla(a) + '</b>');
function avisa(html, n = 330) { $('aviso').innerHTML = teclas(html); $('aviso').classList.add('si'); avisoT = n; avisoN = 0; }
const dice = (q, s) => avisa('<b>' + N(q) + ':</b> ' + T(s), 210);
const aj = k => !!(meta.aj && meta.aj[k]), aprendido = new Set(); // ajustes de la partida y lecciones ya dadas
function guion() {
  if (avisoT > 0 && --avisoT === 0) $('aviso').classList.remove('si');
  if (G.modo !== 'historia') return;
  if (enc.est !== 'espera' || (avisoT > 0 && ++avisoN < 200)) return; // cada aviso se deja leer antes de pasar al siguiente
  for (let i = 0; !G.dos && !aj('sinConsejos') && i < PISTAS.length; i++) { const p = PISTAS[i]; if (J.x > p[0] && !vistos.has('p' + i)) { vistos.add('p' + i); if (PISTAS_1.some(q => q[1] === p[1])) { if (aprendido.has(p[1])) continue; aprendido.add(p[1]); } return avisa(T(p[1]), 440); } }
  for (let i = 0; i < CHARLAS.length; i++) { const p = CHARLAS[i]; if (J.x > p[0] && !vistos.has('c' + i)) { vistos.add('c' + i); if (J.x < p[0] + 700) return dice(p[1], p[2]); } }
}
const CABEZA = { mono: [1, -42, 3], caos: [4, -98, 1.7], tigre: [52, -74, 1.9], bandido: [3, -72, 2.4], blanco: [18, -62, 1.5], cerdo: [8, -70, 2.5], ogro: [2, -78, 2.5], diablillo: [1, -60, 2.5], wukong: [2, -68, 2.6], bajie: [8, -70, 2.5], sha: [2, -78, 2.5], tang: [2, -104, 2.7], chica: [1, -68, 2.9], anciana: [8, -58, 2.9], anciano: [4, -62, 2.6], dama: [2, -88, 2.2], pez: [6, -86, 1.6], toro: [12, -104, 1.7], princesa: [2, -84, 2.3], reina: [14, -94, 2], guanyin: [3, -84, 2.5], soberana: [2, -80, 2.4], escorpiona: [4, -92, 1.7], plata: [8, -98, 1.7], oro: [8, -98, 1.7], tuolong: [18, -62, 1.5], nezha: [1, -80, 2.2], erlang: [3, -100, 2.1], macaco: [2, -68, 2.6], buda: [2, -82, 1.9] };
function retrato(cv, q, traje = puesto[q]) {
  const k = cv.getContext('2d'), [x, y, s] = CABEZA[q], w = cv.width, z = s * w / 232; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, w, w);
  k.lineJoin = k.lineCap = 'round'; k.setTransform(z, 0, 0, z, w / 2 - x * z, w / 2 - y * z); DIB[q](k, { x: 0, vx: 0, traje, monta: q === 'tang' && modo === 'dialogo' && comp ? (comp.find(k => k.tipo === 'tang') || {}).monta : null }, 20);
}
function habla(lineas, fin) { if (G.modo !== 'historia') { fin && fin(); return; } dlg = { lineas, i: 0, fin }; modo = 'dialogo'; sueltaTodo(); $('aviso').classList.remove('si'); avisoT = 0; $('dialogo').hidden = false; dlg.t0 = performance.now(); linea(); }
function linea() {
  const [q, s] = dlg.lineas[dlg.i]; retrato($('cara'), q); $('cara').style.background = { mono: '#4fb878', caos: '#c99a50', tigre: '#4f6b52', bandido: '#7fb0b4', blanco: '#33608c', cerdo: '#54306a', ogro: '#e2c588', diablillo: '#54306a', dama: '#5b3f94', wukong: '#259079', tang: '#174f8c', bajie: '#e2b765', sha: '#ef8f5a', pez: '#1f6f8a', toro: '#6c1c28', princesa: '#e2b765', reina: '#2a1b4a', guanyin: '#5f9cc4', soberana: '#2f8f8a', escorpiona: '#f3a9bd', plata: '#35557a', oro: '#1f5748', tuolong: '#0c2c48', nezha: '#e8a86a', erlang: '#f3b98a', macaco: '#3a2860', buda: '#c8788a' }[q] || '#7fb0b4';
  $('quien').textContent = N(q); $('frase').textContent = T(s); $('sigue').textContent = (tac ? T('Toca para seguir') : T('Espacio para seguir')) + ' · ' + (dlg.i + 1) + '/' + dlg.lineas.length; Sonido.fx('letra');
}
function sigue() { if (!dlg) return; if (++dlg.i < dlg.lineas.length) return linea(); const f = dlg.fin; dlg = null; $('dialogo').hidden = true; modo = 'juego'; sueltaTodo(); f && f(); }
const listo = () => dlg && performance.now() - dlg.t0 > 350; // evita saltarse la primera frase si se venía pulsando
const reloj = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function marca(k, seg) { if (G.tru) return false; const v = meta.rec[k]; if (v == null || seg < v) { meta.rec[k] = seg; salvaMeta(); return true; } return false; }
function acaba(como) {
  const v = como === 'victoria', sig = ORDEN[sitioDe(G.nivel) + 1], hay = sig != null, H = G.modo === 'historia', foto = { ...G }, frutas = MELOCOTONES.length;
  if (v && G.modo === 'jefes' && hay) { G = { ...G, nivel: sig, cp: NIVELES[sig].encuentros.length - 1, conf: 3 }; setTimeout(() => modo === 'juego' && G.nivel === sig && entra(), 0); modo = 'juego'; enc.est = 'pausa'; return; }
  modo = 'fin'; desenlace = v ? 'victoria' : 'derrota'; sueltaTodo(); let filas = [], mejor = false;
  if (v) {
    if (H) { const premio = 20 + G.conf * 5; meta.monedas += premio; foto.mon += premio; filas = [[T('Tiempo'), reloj(foto.seg)], [T('Confianza'), foto.conf + '/3'], [T('Melocotones'), Math.min(foto.frutas, frutas) + '/' + frutas], [T('Jades del nivel'), JADES[G.nivel].filter((_, i) => meta.jades.includes(G.nivel + '-' + i)).length + '/3'], [T('Monedas ganadas'), foto.mon + ' (' + T('tienes {0}', meta.monedas) + ')']]; }
    else { const k = (G.modo === 'jefes' ? 'jefes14' : 'n' + G.nivel) + '-' + G.dif + (G.dos ? '-2' : ''), antes = meta.rec[k]; mejor = marca(k, G.seg); filas = [[T('Tu tiempo'), reloj(G.seg)], [T('Mejor marca'), meta.rec[k] == null ? '–' : reloj(meta.rec[k])], [T('Dificultad'), T(dif().nombre)], [T('Caídas'), G.caidas], ...(G.tru ? [[T('Trucos'), T('con trucos no se guardan marcas')]] : [])]; }
  }
  $('fint').textContent = v ? (mejor ? T('¡Nueva marca!') : H ? T(LV.final) : G.modo === 'jefes' ? T('Has vencido a los catorce jefes') : T('Nivel completado')) : como === 'muerte' ? (G.dos ? T('Los dos habéis caído') : T('{0} ha caído', N(J.quien))) : T('El maestro te ha desterrado');
  $('finp').textContent = v ? (!H ? '' : hay ? T('Siguiente parada: {0}.', T(NIVELES[sig].nombre)) : T('Has llegado al final del viaje. Prueba ahora en difícil, contra todos los jefes seguidos o con otra persona.')) : como === 'muerte' ? T('Pero su nombre está borrado del libro de los muertos, así que puede volver a intentarlo.') : T('Has golpeado a tres personas sin mirarlas antes. Tang Sanzang te envía de vuelta a la Montaña de las Flores y las Frutas.');
  $('find').innerHTML = filas.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('bfin').textContent = !v ? T('Volver al último punto') : !H ? T('Repetir') : hay ? T('Siguiente nivel') : T('Volver al título'); $('bfin3').hidden = !(v && H);
  if (v && H) { G = { ...NUEVA(hay ? sig : ORDEN[0]), dos: foto.dos, dif: foto.dif }; salva(); }
  const otra = () => {
    if (modo !== 'fin') return; $('fin').hidden = true; if (v && H && !hay) return titulo(); if (v && !H) return empiezaModo(foto.modo, foto.nivel, foto.dos); if (v) return entra();
    if (como === 'destierro') G.conf = 3; monta(); modo = 'juego';
  };
  $('bfin').onclick = otra; $('jefe').hidden = true; setTimeout(() => { if (modo === 'fin') { $('fin').hidden = false; $('bfin').focus({ preventScroll: true }); } }, v ? 300 : 900);
}

// ---------- Un paso ----------
function paso() {
  t++; if (temblor > 0) temblor--;
  if (modo === 'fin' || modo === 'juego') { for (const p of part) { p.n++; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .97; } part = part.filter(p => p.n < p.dur); }
  if (modo !== 'juego') return;
  if (parado > 0) { parado--; return; }
  G.seg += 1 / 60; jugador(); if (modo !== 'juego') return; if (P2) con(P2, jugador); if (modo !== 'juego') return; lasOndas(); lasMonedas(); peligros(); companeros(); clones(); enemigos(); if (modo !== 'juego') return; const lider = J.caido && P2 ? P2 : J; con(lider, encuentros); if (modo === 'juego') con(lider, guion);
  const E = bloqueado(); const v = vivos(), cx = v.reduce((a, q) => a + q.x, 0) / (v.length || 1); let m = v.length > 1 ? cx - VW * .5 : (v[0] || J).x - VW * .42 + (v[0] || J).dir * 40; if (E) m = E.x1 - E.x0 > VW ? lim(m, E.x0, E.x1 - VW) : (E.x0 + E.x1 - VW) / 2; cam += (m - cam) * .09;
}

// ---------- Dibujo ----------
let sube = 0, VW = 960, VH = 540, S = 1, mosaicos = {}, W = 0, H = 0;
function talla() {
  const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width || (r.width === W && r.height === H)) return; W = r.width; H = r.height;
  S = H / 540; if (W / S < 620) S = W / 620; if (W / S > 1250) S = W / 1250; VW = W / S; VH = H / S; lienzo.width = Math.round(W * d); lienzo.height = Math.round(H * d); S *= d;
}
const monte = (z, k) => mosaicos[z + '' + k] || (mosaicos[z + '' + k] = montes(z, k, [.8, 1, 1.2][k]));
function fondo(x, fijo) {
  // mezcla suave entre paisajes al cruzar cada barranco
  let z = 0, m = 0; const pal = fijo != null ? [fijo] : LV.pal; (fijo != null ? [] : ZONAS).forEach((b, i) => { const p = lim((x - b + 260) / 520, 0, 1); if (p >= 1) z = i + 1; else if (p > 0) { z = i; m = p; } });
  for (const [iz, a] of m ? [[z, 1], [z + 1, m]] : [[z, 1]]) {
    const q = pal[iz]; c.globalAlpha = a; const g = c.createLinearGradient(0, 0, 0, VH * .85); g.addColorStop(0, CIELO[q][0]); g.addColorStop(1, CIELO[q][1]); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
    const sx = VW * .72, sy = VH * (VH > 700 ? .36 : .24);
    if (q === 2) { for (let i = 0; i < 40; i++) { c.fillStyle = '#dcecff'; c.globalAlpha = a * (.4 + .4 * Math.sin(t * .02 + i * 3)); c.fillRect((i * 197) % VW, (i * 83) % (VH * .5), 2, 2); } c.globalAlpha = a * .14; c.fillStyle = '#cfe6ff'; c.beginPath(); c.arc(sx, sy, 108, 0, 7); c.fill(); c.globalAlpha = a; }
    if (SOL[q]) { c.fillStyle = SOL[q][0]; c.beginPath(); c.arc(sx, sy, SOL[q][1], 0, 7); c.fill(); }
    if (q === 2) { c.fillStyle = '#d9d6c4'; for (const [i, j, r] of [[-20, -14, 13], [18, 16, 18], [22, -28, 8]]) { c.beginPath(); c.arc(sx + i, sy + j, r, 0, 7); c.fill(); } }
    if (q === 5 || q === 7) techo(a, q === 7 ? ['#1f5748', '#123c3a'] : ['#2a1b4a', '#170e2c'], q === 5);
    else if (q === 8) { c.save(); for (let i = 0; i < 5; i++) { const X = ((i * 260 - cam * .08) % (VW + 300) + VW + 300) % (VW + 300) - 100; c.globalAlpha = a * (.07 + .04 * Math.sin(t * .02 + i)); c.fillStyle = '#c9f0ee'; c.beginPath(); c.moveTo(X, -5); c.lineTo(X + 70, -5); c.lineTo(X - 60, VH); c.lineTo(X - 220, VH); c.fill(); } c.restore(); }
    else if (NUB[q]) for (let i = 0; i < 4; i++) { const w = VW + 260, X = ((i * 390 + 100 - cam * .05 + t * .12) % w + w) % w - 130, Y = VH * .1 + (i * 67) % 150; c.save(); c.globalAlpha = a * NUB[q][0]; c.translate(X, Y); c.scale(1.1 + i % 2 * .5, .9 + i % 2 * .3); F(c, NUB[q][1], 'M-60,9 Q-76,8 -72,0 Q-58,-6 -46,-4 Q-44,-18 -24,-15 Q-10,-28 10,-16 Q28,-20 34,-7 Q50,-10 58,0 Q88,1 92,7 Q70,11 -60,9Z', 0); L(c, NUB[q][2], 1.8, 'M-40,3 Q-36,-8 -26,-4 Q-22,3 -30,3 M-14,-2 Q-6,-16 6,-7 Q10,3 0,3 M20,3 Q26,-6 34,0'); c.restore(); }
    for (let k = 0; k < 3; k++) { const px = -(((cam + 4000) * [.1, .24, .45][k]) % 1600); for (let X = px; X < VW; X += 1600) c.drawImage(monte(q, k), X, VH - 540 + [-60, -40, -20][k], 1600, 540); if (k < 2 || true) { c.fillStyle = MONTE[q][k][2]; c.fillRect(0, VH + [-60, -40, -20][k] - 1, VW, 80); } }
  }
  c.globalAlpha = 1;
}
function techo(a, cols, tela) { // estalactitas y telas de la cueva
  for (const [k, col, h] of [[.12, cols[0], 150], [.3, cols[1], 100]]) { const o = cam * k, n0 = Math.floor(o / 95) - 1; c.fillStyle = col; c.beginPath(); c.moveTo(-100, -5); for (let i = n0; i * 95 - o < VW + 100; i++) { const X = i * 95 - o, H = h * (.45 + ((i * 37 % 50 + 50) % 50) / 60); c.lineTo(X, 26); c.quadraticCurveTo(X + 34, 34, X + 46, H); c.quadraticCurveTo(X + 58, 34, X + 95, 26); } c.lineTo(VW + 100, -5); c.fill(); }
  if (!tela) return; c.save(); c.globalAlpha = a * .35; for (let i = 0; i < 3; i++) { const w = VW + 400, X = ((i * 460 - cam * .2) % w + w) % w - 200; telarana(c, X, 40 + i * 34, 190, 150); } c.restore();
}
function ambiente() { // nieve, ascuas o esporas
  const m = LV.ambiente; if (!m || calma) return;
  if (m === 'petalos') { for (let i = 0; i < 26; i++) { const w = VW + 60, h1 = i * i * 37 + i * 113, h2 = i * i * 71 + i * 59, v = .6 + (i % 5) * .2, X = ((h1 - t * v - cam * v * .7) % w + w) % w - 30, Y = (h2 + t * v * .9) % VH; c.save(); c.translate(X, Y); c.rotate(t * .02 * v + i); F(c, i % 3 ? '#ffc9d6' : '#f08aa8', 'M-6,0 Q0,-6 6,0 Q0,5 -6,0Z', 0); c.restore(); } return; } const n = m === 'nieve' ? 70 : 36, w = VW + 40;
  for (let i = 0; i < n; i++) { const v = .6 + (i % 7) * .16, h1 = i * i * 37 + i * 113, h2 = i * i * 71 + i * 59, X = ((h1 + (m === 'nieve' ? -t * v * 1.1 : Math.sin(t * .02 + i) * 26) - cam * (.4 + v * .5)) % w + w) % w - 20, Y = m === 'nieve' ? (h2 + t * v * 1.6) % VH : VH - (h2 + t * v * (m === 'ascuas' ? 1.7 : .5)) % VH; c.globalAlpha = m === 'nieve' ? .9 : .35 + .5 * Math.abs(Math.sin(t * .04 + i)); c.fillStyle = m === 'nieve' ? '#fff' : m === 'ascuas' ? (i % 3 ? '#ffb42c' : '#ff6a2c') : m === 'burbujas' ? '#c9f0ee' : m === 'polvo' ? '#ffe9a8' : '#c9f58a'; c.beginPath(); c.arc(X, Y, m === 'nieve' ? 1.6 + v * 1.5 : 1.4 + v, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}
function liquido(x0, x1) {
  const [a, b] = LV.liquido, g = c.createLinearGradient(0, 495, 0, 560); g.addColorStop(0, b); g.addColorStop(.25, a); g.addColorStop(1, a); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 900); c.lineTo(x0, 500); for (let x = Math.floor(x0 / 24) * 24; x <= x1 + 24; x += 24) c.lineTo(x, 500 + Math.sin(x * .05 + t * .06) * 4); c.lineTo(x1 + 24, 900); c.fill(); c.strokeStyle = b; c.lineWidth = 3; c.stroke();
}
function suelo(x0, x1) {
  for (const [a, b, y] of SUELO) {
    if (b < x0 - 20 || a > x1 + 20) continue; const z = zona((a + b) / 2), p = ROCA[z], A = Math.max(a, x0 - 60), B = Math.min(b, x1 + 60);
    const g = c.createLinearGradient(0, y, 0, y + 150); g.addColorStop(0, p[1]); g.addColorStop(1, p[2]); c.fillStyle = g; c.fillRect(A, y, B - A, 700 - y);
    c.strokeStyle = p[3]; c.lineWidth = 1.6; c.globalAlpha = .5; // vetas de la roca
    for (let i = Math.floor(A / 88); i <= B / 88; i++) { const X = i * 88, h = (i * 37 % 40 + 40) % 40; if (X < a + 8 || X + 84 > b) continue; c.beginPath(); c.moveTo(X, y + 116); c.quadraticCurveTo(X + 6, y + 34 + h, X + 38, y + 36 + h * .6); c.quadraticCurveTo(X + 74, y + 40 + h * .5, X + 82, y + 112); c.moveTo(X + 18, y + 116); c.quadraticCurveTo(X + 22, y + 58 + h, X + 40, y + 58 + h * .7); c.quadraticCurveTo(X + 60, y + 62 + h * .5, X + 64, y + 112); c.stroke(); }
    c.globalAlpha = 1; c.beginPath(); c.moveTo(A, y - 1); c.lineTo(B, y - 1); c.lineTo(B, y + 14); // hierba que cuelga
    const n0 = Math.ceil(A / 22), n1 = Math.floor(B / 22); for (let i = n1; i >= n0; i--) c.quadraticCurveTo(i * 22 + 11, y + 20 + (i * 53 % 14 + 14) % 14, i * 22, y + 11); c.lineTo(A, y + 14); c.closePath(); c.fillStyle = p[0]; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.7; c.stroke();
    c.fillStyle = p[3]; c.fillRect(A, y - 1, B - A, 3); c.strokeStyle = TINTA; c.lineWidth = 2; for (const X of [a, b]) { c.beginPath(); c.moveTo(X, y); c.lineTo(X, 700); c.stroke(); }
  }
  for (const q of REPISAS) {
    const [x, y, w] = q; if (x > x1 || x + w < x0 || q[4] < 0) continue;
    if (q[3]) { const s = q[4] > 0 ? Math.sin(t * 1.6) * 2.5 : 0; c.save(); c.translate(x + s, y); c.beginPath(); c.moveTo(-6, 0); c.lineTo(w + 6, 0); c.lineTo(w - 8, 20); c.lineTo(w * .55, 30); c.lineTo(12, 22); c.closePath(); c.fillStyle = '#7fcbe3'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.8; c.stroke(); c.fillStyle = '#f4fbff'; c.fillRect(-5, 0, w + 10, 6); c.strokeStyle = '#2c6a94'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(w * .3, 6); c.lineTo(w * .36, 14); c.lineTo(w * .3, 22); if (q[4] > 0) { c.moveTo(w * .6, 4); c.lineTo(w * .52, 13); c.lineTo(w * .62, 24); c.moveTo(w * .8, 4); c.lineTo(w * .76, 16); } c.stroke(); c.restore(); continue; } const p = ROCA[zona(x)]; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w + 6, y); c.quadraticCurveTo(x + w, y + 24, x + w * .7, y + 26); c.quadraticCurveTo(x + w * .55, y + 52, x + w * .4, y + 30); c.quadraticCurveTo(x + 2, y + 28, x - 6, y); c.fillStyle = p[1]; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = p[0]; c.beginPath(); c.moveTo(x - 8, y - 2); c.lineTo(x + w + 8, y - 2); c.quadraticCurveTo(x + w * .8, y + 14, x + w * .6, y + 8); c.quadraticCurveTo(x + w * .4, y + 16, x + w * .25, y + 8); c.quadraticCurveTo(x, y + 12, x - 8, y - 2); c.fill(); c.stroke();
    c.save(); c.globalAlpha = .85; nube(c, x + w * .5, y + 46, w / 120, ...REPN[zona(x)]); c.restore();
  }
}
const alt = e => ((CAJA[e.tipo] || [0, 82])[1] + 25) * (e.esc || 1);
function pon(e, extra) { // dibuja un personaje con sombra
  if (puesto[e.tipo]) e.traje = puesto[e.tipo];
  const g = tope(e.x); if (g < 9000 && e.y <= g + 4 && !(extra && extra.sin)) { c.fillStyle = '#1b163050'; c.beginPath(); c.ellipse(e.x, g + 3, lim(((e.tipo === 'tang' && e.monta !== 'pie') || ['toro', 'tuolong', 'blanco', 'tigre', 'caos'].includes(e.tipo) || e.tipo === 'reina' ? 44 : 25) - (g - e.y) * .05, 8, 50), 5, 0, 0, 7); c.fill(); }
  c.save(); c.translate(e.x, e.y); const z = 1.06 * (extra && extra.esc || 1); c.scale((e.dir || 1) * z, z); if (e.dano > 5) c.filter = 'none'; if (e.nado > .02 && !e.atk && e.estilo) { c.translate(0, -34 + (e.flota ? 22 : 0)); c.rotate(e.incl * (e.ext == null ? 1 : .2)); c.translate(0, 34); } (DIB[(extra && extra.t) || e.tipo])(c, e, t); c.restore();
}
function escena() {
  const k = S; c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = c.lineCap = 'round';
  if (modo === 'titulo') return portada();
  sube += ((modo === 'dialogo' ? Math.max(0, 150 / (H / VH) - 90) : 0) - sube) * .15; fondo(cam + VW * .5);
  const sac = calma || aj('sinTemblor') ? 0 : temblor * .7, ox = -cam + Math.sin(t * 2.1) * sac, oy = VH - 540 - sube + Math.cos(t * 1.7) * sac * .6; c.translate(ox, oy); const x0 = cam - 30, x1 = cam + VW + 30;
  for (const [d, x, s] of DECOR) if (x > x0 - 130 && x < x1 + 130) { c.save(); c.translate(x, tope(x) + 1); c.scale(s, s); DECO[d](c, t, d === 'pino' && (zona(x) === 3 || zona(x) === 15) ? 3 : zona(x) < 6 ? zona(x) % 3 : zona(x) === 10 ? 1 : 0); c.restore(); }
  if (LV.liquido) liquido(x0, x1);
  suelo(x0, x1);
  for (const [a, b] of LV.arenas || []) if (b > x0 && a < x1) { const y = tope((a + b) / 2), m = (a + b) / 2, R = (b - a) / 2; c.save(); c.fillStyle = '#8a5c2a'; c.strokeStyle = TINTA; c.lineWidth = 1.8; c.beginPath(); c.ellipse(m, y + 3, R, 13, 0, 0, 7); c.fill(); c.stroke(); c.clip(); c.lineWidth = 2; c.strokeStyle = '#f3d58a'; for (let i = 0; i < 4; i++) { const k = 1 - (t * .004 + i / 4) % 1; c.globalAlpha = Math.min(1, (1 - k) * 3) * .8; c.beginPath(); c.ellipse(m, y + 3, R * k, 12 * k, 0, 0, 7); c.stroke(); } c.restore(); }
  for (const w of telas) telarana(c, w.x, w.y, w.w, w.h);
  for (const f of llamas) if (f.x > x0 && f.x < x1) { const p = (t + f.d) % 190; F(c, '#3a1c2a', 'M0,0Z', 0); O(c, '#2a1018', f.x, f.y + 1, 24, 6, 1.6); if (arde(f)) llamarada(c, f.x, f.y, 150 * Math.min(1, (p - 95) / 10, (190 - p) / 10), 22, t); else if (f.apag <= 0 && p > 45) llamarada(c, f.x, f.y, 24, 9, t); }
  for (const q of rejas) if (q.x > x0 - 60 && q.x < x1 + 60) reja(c, q.x, tope(q.x), q.k);
  for (const m of muros) if (m.vive && m.x > x0 - 60 && m.x < x1 + 60) for (const [d, h] of [[-14, 380], [14, 420], [0, 330]]) llamarada(c, m.x + d, tope(m.x), h, 24, t + d);
  const E = bloqueado(); if (E) for (const [x, s] of [[E.x0, 1], [E.x1, -1]]) { const g = c.createLinearGradient(x - 45, 0, x + 45, 0); g.addColorStop(0, '#5b3f9400'); g.addColorStop(.5, '#5b3f94b0'); g.addColorStop(1, '#5b3f9400'); c.fillStyle = g; c.fillRect(x - 45, -900, 90, 1340); }
  for (const m of monedas) if (m.x > x0 && m.x < x1) { c.save(); c.translate(m.x, m.y); moneda(c, t, m.x); c.restore(); }
  for (const g of jades) if (g.x > x0 && g.x < x1) { c.save(); c.translate(g.x, g.y + Math.sin(t * .05) * 5); jade(c, t); c.restore(); }
  for (const f of frut) if (!f.no && f.x > x0 && f.x < x1) { c.save(); c.translate(f.x, f.y + Math.sin(t * .06 + f.x) * 4); c.globalAlpha = .28; O(c, '#fff3b8', 0, 0, 27, 27, 0); c.globalAlpha = 1; DIB.melocoton(c); c.restore(); }
  for (const q of [...comp].reverse()) if (q.tipo !== oculto()) pon(q);
  for (const g of gente) { if (g.visto && g.mala) { c.save(); c.globalAlpha = .35; pon(g); c.restore(); pon({ ...g, tipo: E && (E.jefe || E.oleadas && E.oleadas[0][0]) || 'hueso', prep: 1 }, { sin: 1 }); } else pon(g); }
  for (const e of ene) if (e.x > x0 - 60 && e.x < x1 + 60 && (e.vida > 0)) {
    const falsa = e.tipo === 'copia' && e.visto, real = e.est === 'copias' && e.visto; c.save(); if (falsa) c.globalAlpha = .28;
    if (real) { c.save(); c.globalAlpha = .4; O(c, '#ffd34d', e.x, e.y - 52, 52, 72, 0); c.restore(); }
    if (e.est === 'buceo') { c.fillStyle = '#17506f'; c.globalAlpha = .55; c.beginPath(); c.ellipse(e.x, 446, 58, 9, 0, 0, 7); c.fill(); c.globalAlpha = 1; if (e.n < 24) { c.strokeStyle = '#ff5a3c'; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, 440, 46, 9, 0, 0, 7); c.stroke(); } c.restore(); continue; }
    if ((e.tipo === 'colgante' && !e.suelta) || (e.tipo === 'reina' && e.y < 430)) { c.strokeStyle = '#e6e0f0'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(e.x, e.y - 40); c.lineTo(e.x, -400); c.stroke(); }
    pon(e, { esc: e.esc, t: e.tipo === 'copia' ? 'dama' : e.tipo === 'arquero' ? 'hueso' : null }); c.restore();
    if (e.est === 'rayo') { const on = e.n < 38 && e.n > 6; c.save(); c.globalAlpha = on ? .85 : .35; c.fillStyle = on ? '#fff3a0' : '#ff5a3c'; const h = on ? 13 + Math.sin(t) * 3 : 2; c.fillRect(e.dir > 0 ? e.x + 12 : e.x - 1200, e.y - 52 - h, 1188, h * 2); if (on) { c.fillStyle = '#fff'; c.fillRect(e.dir > 0 ? e.x + 12 : e.x - 1200, e.y - 56, 1188, 8); } c.restore(); }
    if (e.dano > 4) { c.save(); c.globalAlpha = .6; c.fillStyle = '#fff'; c.beginPath(); c.arc(e.x, e.y - 44, 14 + (9 - e.dano) * 6, 0, 7); c.fill(); c.restore(); }
    if (e.prep && (!e.jefe || ['garra', 'carga', 'cae', 'salto', 'estira', 'rayo', 'embiste'].includes(e.prox))) { const k = .7 + pega(e) * .4; c.save(); c.translate(e.x, e.y - alt(e)); c.scale(k, k); c.fillStyle = '#ff5a3c'; c.beginPath(); c.moveTo(-5, -25); c.lineTo(5, -25); c.lineTo(2, -7); c.lineTo(-2, -7); c.fill(); c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); c.restore(); }
  }
  for (const s of tiros) { if (s.marca && tope(s.x) < 9000) { c.save(); c.globalAlpha = .5 + .3 * Math.sin(t * .4); c.strokeStyle = '#ff5a3c'; c.lineWidth = 3; c.beginPath(); c.ellipse(s.x, tope(s.x), 20, 6, 0, 0, 7); c.stroke(); c.restore(); } if (s.esp > 0) continue; c.save(); c.translate(s.x, s.y); const giro = ['hoja', 'hielo', 'pluma', 'flecha'].includes(s.piel); c.rotate(s.marca ? 1.57 : giro ? Math.atan2(s.vy, s.vx) : s.piel ? 0 : s.n * .25); if (s.piel) PIEL[s.piel](c, t); else { c.scale(.72, .72); DIB.femur(c); } c.restore(); }
  for (const w of ondas) { c.save(); c.translate(w.x, w.y); c.scale(Math.sign(w.vx), 1); c.globalAlpha = Math.min(1, w.n / 14); F(c, '#35b4dc', 'M-30,4 Q-26,-60 10,-82 Q36,-74 26,-54 Q14,-62 8,-46 Q8,-14 30,4Z', 2); F(c, '#dff6fa', 'M-14,2 Q-12,-46 12,-72 Q22,-68 18,-62 Q0,-52 4,2Z', 0); c.restore(); }
  for (const k of clon) { c.save(); if (k.n < 60 && t % 8 < 3) c.globalAlpha = .4; pon({ ...k, atk: k.atkT > 0 ? 1 - k.atkT / 18 : null, golpe: 0 }, { esc: .6 }); c.restore(); }
  for (const q of [P2, J]) if (q && !q.caido) { if (q.hunde > 4) { c.save(); c.beginPath(); c.rect(q.x - 200, q.y - 400, 400, 406); c.clip(); const y = q.y; q.y += q.hunde * .24; con(q, pintaJ); q.y = y; c.restore(); } else con(q, pintaJ); }
  for (const p of part) { const v = 1 - p.n / p.dur; if (p.viento) { c.globalAlpha = .5 * Math.min(1, v * 2); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + p.viento, p.y + 2); c.stroke(); c.globalAlpha = 1; } else if (p.nube) { c.save(); c.globalAlpha = v * .9; nube(c, p.x, p.y, p.nube * (1.4 - v * .4)); c.restore(); } else if (p.txt) { c.save(); c.globalAlpha = Math.min(1, v * 2.4); c.font = `${p.r}px 'Reggae One','Alegreya Sans',sans-serif`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = TINTA; c.strokeText(p.txt, p.x, p.y); c.fillStyle = '#ff8a80'; c.fillText(p.txt, p.x, p.y); c.restore(); } else { c.fillStyle = p.c; c.globalAlpha = v; c.beginPath(); c.arc(p.x, p.y, p.r * (.4 + v * .6), 0, 7); c.fill(); c.globalAlpha = 1; } }
  c.setTransform(k, 0, 0, k, 0, 0); ambiente();
}
function pintaJ() {
  if (J.miraT > 0) { // mirada de fuego
    const r = 290 * Math.min(1, (46 - J.miraT) / 14), a = Math.min(1, J.miraT / 14); c.save(); c.translate(J.x + J.dir * 8, J.y - 72); c.scale(J.dir, 1); const g = c.createLinearGradient(0, 0, 300, 0); g.addColorStop(0, '#fff3a0ee'); g.addColorStop(1, '#ffb42c22'); c.globalAlpha = a * .75; c.fillStyle = g; c.beginPath(); c.moveTo(0, -3); c.lineTo(r, -58); c.quadraticCurveTo(r + 24, 10, r, 76); c.lineTo(0, 3); c.fill(); c.restore();
  }
  const gg = J.forma === 'gigante', cr = gg ? 1 + 1.25 * Math.min(1, (PODERES.gigante.dura - J.formaT) / 18, J.formaT / 14) : 1;
  if (gg) { c.save(); c.globalAlpha = .16; O(c, '#fff3b8', J.x, J.y - 95, 120 + Math.sin(t * .15) * 5, 140, 0); c.globalAlpha = .22; O(c, '#ffd34d', J.x, J.y - 95, 88, 112, 0); c.restore(); }
  if (J.piedra > 0) pon({ ...J, tipo: 'piedra' }); else if (J.forma === 'halcon') { if (J.formaT > 70 || t % 10 < 6) pon({ ...J, tipo: 'halcon' }); }
  else if (J.forma === 'insecto') { if (J.formaT > 70 || t % 10 < 6) { c.save(); c.globalAlpha = .3; O(c, '#fff3b8', J.x, J.y - 34, 26, 24, 0); c.restore(); pon({ ...J, tipo: 'insecto' }); } }
  else if (J.forma === 'disfraz') { const d = (LV.enemigos.find(e => !['fuego', 'pezvol', 'colgante', 'medusa', 'cangrejo'].includes(e[0])) || ['hueso'])[0]; if (J.formaT > 70 || t % 10 < 6) pon({ ...J, tipo: d === 'arquero' ? 'hueso' : d, prep: 0 }); O(c, '#ffd34d', J.x, J.y - 108, 4, 4, 1.2); }
  else if (!(J.inv > 0 && J.inv < 80 && t % 8 < 3 && J.esc <= 0 && !gg)) pon(Object.assign({}, J, { tipo: J.quien, embiste: J.emb > 0, aire: J.aire, nube: J.quien !== 'wukong' && J.nube ? (nube(c, J.x, J.y + 8, .9), false) : J.nube, atk: J.atkT > 0 ? 1 - J.atkT / J.dur[J.atkN] : null, golpe: J.atkN, ext: J.extT > 0 ? 1 - J.extT / 26 : null, mira: J.miraT > 0, aturd: J.aturd > 0, cansa: floja(J), duele: J.duele > 0 }), { esc: cr }); if (J.flota && !J.forma) { let a = J.x, b = J.x; while (a > J.x - 90 && tope(a - 4) > 9000) a -= 4; while (b < J.x + 90 && tope(b + 4) > 9000) b += 4; c.save(); c.beginPath(); c.rect(a, 480, b - a, 200); c.clip(); c.globalAlpha = .62; liquido(J.x - 200, J.x + 200); c.restore(); }
  if (J.quien !== 'wukong' && J.atkT > 0) { const p = 1 - J.atkT / J.dur[J.atkN]; if (p < .8) { const R = 92 * OFICIO[J.quien].al; c.save(); c.translate(J.x, J.y - 44); c.scale(J.dir, 1); c.globalAlpha = .6 * (1 - p); c.beginPath(); c.arc(0, 0, R, -1.6, -1.6 + p * 3.2); c.arc(0, 0, R * .6, -1.6 + p * 3.2, -1.6, true); c.fillStyle = J.quien === 'bajie' ? '#ffb0a0' : '#9fe6f6'; c.fill(); c.restore(); } }
  if (J.abT > 0) { const p = 1 - J.abT / 22; c.save(); c.translate(J.x + J.dir * 16, J.y - 46); c.scale(J.dir * 1.25, 1.25); c.rotate(-1.7 + p * 2.3); palo(c, 6, 16, '#8a5a30', 4); F(c, '#3f9a5e', 'M12,0 Q24,-28 60,-24 Q84,-14 88,0 Q84,14 60,24 Q24,28 12,0Z'); L(c, '#9fdc8a', 2, 'M14,0 L84,0 M30,0 L42,-18 M46,0 L60,-19 M62,0 L74,-13 M30,0 L42,18 M46,0 L60,19 M62,0 L74,13'); c.restore(); }
  if (J.red > 0) { c.save(); c.globalAlpha = .9; telarana(c, J.x - 38, J.y - 84, 76, 88); c.restore(); }
  if (J.aturd > 0) for (let i = 0; i < 3; i++) { const r = ((t * .02 + i / 3) % 1); c.strokeStyle = '#ffd34d'; c.globalAlpha = r; c.lineWidth = 3; c.beginPath(); c.ellipse(J.x + J.dir * 2, J.y - 80, 18 + 46 * (1 - r), 6 + 14 * (1 - r), 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
  if (J.esc > 0) { c.save(); c.globalAlpha = J.esc < 90 && t % 10 < 4 ? .15 : .4; O(c, '#7fd8ee', J.x, J.y - 44, 52, 60, 0); c.globalAlpha = .9; c.strokeStyle = '#e6fbff'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(J.x, J.y - 44, 52, 60, 0, t * .05 + i * 2.1, t * .05 + i * 2.1 + 1.1); c.stroke(); } c.restore(); }
  if (P2 && J.quien !== 'wukong' || P2) { c.fillStyle = J === P2 ? '#ff8aa0' : '#ffd34d'; c.beginPath(); c.moveTo(J.x - 8, J.y - 118); c.lineTo(J.x + 8, J.y - 118); c.lineTo(J.x, J.y - 106); c.fill(); }
}
function portada() {
  if (!$('trajes').hidden) lona(deQuien, puesto[deQuien], $('espejo'), calma ? 20 : t, calma ? 0 : 1.6);
  cam = -1080; fondo(0, 0); const alto = VH > 700, x = VW * (alto ? .68 : .74), suelo = alto ? Math.max(120, ($('vista').clientHeight - ($('bini').getBoundingClientRect().top || 1e4)) * VH / $('vista').clientHeight - 14) : 0, y = VH * .72, s = alto ? 2.5 : Math.min(3, VW / 330), b = Math.sin(t * .03) * 6;
  if (alto) { c.fillStyle = '#fff'; c.fillRect(0, VH - suelo, VW, suelo); c.save(); c.translate(0, -suelo); }
  c.save(); c.globalAlpha = .95; nube(c, VW * .08, VH - 6, 3.4); nube(c, VW * .5, VH + 6, 4); nube(c, VW * .93, VH - 2, 3.6); c.restore();
  c.save(); c.translate(x, (alto ? VH - 150 : y) + b); c.scale(s, s); nube(c, 0, 9, 1.15); DIB.wukong(c, { x: 0, vx: 1.1, fase: 1.2 }, t); c.restore();
  ['tang', 'sha', 'bajie'].forEach((q, i) => { c.save(); c.translate(VW * (alto ? .13 : .55) + i * (alto ? 62 : 74) - (alto ? 0 : 20), VH - 26 + Math.sin(t * .04 + i) * 2); c.scale(.92, .92); DIB[q](c, { x: 0, vx: 1.5, fase: t * .09 + i }, t); c.restore(); });
  c.save(); nube(c, VW * .3, VH + 4, 2.4); nube(c, VW * .74, VH + 6, 2.6); c.restore();
  if (alto) { c.restore(); c.fillStyle = '#fff'; c.fillRect(0, VH - suelo - 12, VW, suelo + 16); }
}

// ---------- Marcador ----------
const DUR_SVG = '<svg viewBox="-17 -23 34 39"><path d="M0-12Q-15-14-14 1-11 13 0 14 12 13 14 1 15-14 0-12Z" fill="#f47c80" stroke="#1b1630" stroke-width="2"/><path d="M0-12Q-4-22-14-19-11-10 0-12ZM0-12Q4-23 14-20 10-11 0-12Z" fill="#46b592" stroke="#1b1630" stroke-width="1.5"/></svg>';

const ICO = { ojo: '<svg viewBox="0 0 32 32"><path d="M2 16Q16 1 30 16 16 31 2 16Z" fill="#fff3b8" stroke="#ef8f2c" stroke-width="2.5"/><circle cx="16" cy="16" r="6" fill="#c8242b"/><circle cx="16" cy="16" r="2.4" fill="#ffd34d"/></svg>', palo: '<svg viewBox="0 0 32 32"><path d="M4 28 28 4" stroke="#c8242b" stroke-width="5"/><path d="M4 28l5-5M23 9l5-5" stroke="#ffd34d" stroke-width="6"/></svg>', flecha: g => `<svg viewBox="0 0 28 28" fill="currentColor" style="rotate:${g}deg"><path d="M8 4 22 14 8 24Z"/></svg>`, golpe: '<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M5 25C5 12 14 5 27 6M11 27c0-8 6-13 14-13M17 28c0-4 3-7 8-7"/></svg>' };
Object.assign(ICO, { piedra: '<svg viewBox="-40 -80 80 84"><path d="M-31 0Q-38-22-27-44-22-70 2-74 26-72 29-46 38-20 31 0Z" fill="#8d95a3" stroke="#fbeec6" stroke-width="3"/><path d="M-16-42l12 4M10-38l12-4M-6-22Q3-17 12-23" stroke="#1b1630" stroke-width="5" fill="none"/></svg>', clones: '<canvas width="116" height="116" data-q="clones"></canvas>', halcon: '<canvas width="116" height="116" data-q="halcon"></canvas>', gigante: '<canvas width="116" height="116" data-q="gigante"></canvas>' });
const NOM = { baston: 'Bastón', mirada: 'Mirada', bajie: 'Bajie', sha: 'Wujing', piedra: 'Piedra', clones: 'Clones', halcon: 'Halcón', gigante: 'Gigante', abanico: 'Abanico' }; ICO.abanico = '<svg viewBox="-4 -30 96 60"><path d="M0 0H16" stroke="#c98a3a" stroke-width="7"/><path d="M12 0Q24-28 60-24 84-14 88 0 84 14 60 24 24 28 12 0Z" fill="#3f9a5e" stroke="#fbeec6" stroke-width="3"/><path d="M14 0H84M34 0l14-18M34 0l14 18M56 0l12-17M56 0l12 17" stroke="#b8ec9a" stroke-width="3"/></svg>';
const SON = m => `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 7h4l5-4v14l-5-4H2z"/>${m ? '<path d="M13 7l5 6M18 7l-5 6" stroke="currentColor" stroke-width="2"/>' : '<path d="M13.5 6.5q3 3.5 0 7M16 4q5 6 0 12" fill="none" stroke="currentColor" stroke-width="1.8"/>'}</svg>`;
Object.assign(ICO, { insecto: '<canvas width="116" height="116" data-q="insecto"></canvas>', disfraz: '<canvas width="116" height="116" data-q="disfraz"></canvas>', cambia: '<svg viewBox="0 0 32 32" fill="none" stroke="#ffd34d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13a11 11 0 0 1 20-2M26 4v7h-7M26 19a11 11 0 0 1-20 2M6 28v-7h7"/></svg>' });
Object.assign(NOM, { insecto: 'Insecto', disfraz: 'Disfraz', cambia: 'Cambiar' });
Object.assign(NOM, { salto: 'Salto', golpe: 'Golpe', izq: 'Izquierda', der: 'Derecha' });
const RAST = '<svg viewBox="0 0 32 32" fill="none" stroke-linecap="round"><path d="M4 29 21 12" stroke="#c98a3a" stroke-width="4"/><path d="M13 5 28 20M13 5l5-2M17 9l5-3M21 13l5-3M25 17l5-3" stroke="#fbeec6" stroke-width="3"/></svg>', OLA = '<svg viewBox="0 0 32 32"><path d="M2 27C3 13 11 4 21 5c6 1 8 7 4 10-3-4-8-2-8 3 0 5 5 8 13 9Z" fill="#35b4dc" stroke="#dff6fa" stroke-width="2"/></svg>';
// Qué botones se ven: los del personaje que llevas y solo los poderes ya ganados
function visible(p) {
  if (p === 'cambia') return tiene('cambia') && !G.dos; if (p === 'bajie') return tiene('bajie') && !P2; if (p === 'sha') return tiene('sha');
  return J.quien === 'wukong' ? p === 'mirada' || tiene(p) : p === 'baston';
}
const FIJOS_TAC = ['izq', 'der', 'salto', 'golpe']; // el mando básico: igual para todos los personajes, nunca se esconde
function habilidades() {
  if (!J) return; const w = J.quien; letras();
  document.querySelectorAll('.hab[data-h]').forEach(h => {
    const p = h.dataset.h; if (!(p in FABRICA.uno) || FIJOS_TAC.includes(p)) return; h.classList.toggle('sin', !visible(p));
    const cara = p === 'baston' ? { wukong: ICO.palo, bajie: RAST, sha: OLA }[w] : null, tapa = h.firstElementChild; if (cara && h.dataset.w !== w) { h.dataset.w = w; tapa.outerHTML = cara; }
    if (p === 'bajie') retrato(tapa, w === 'bajie' ? 'wukong' : 'bajie');
    const n = T(p === 'baston' && w !== 'wukong' ? { bajie: 'Embestida', sha: 'Ola' }[w] : p === 'bajie' && w === 'bajie' ? 'Wukong' : p === 'sha' && w === 'sha' ? 'Cura' : NOM[p]);
    if (h.dataset.a) { h.setAttribute('aria-label', n); h.lastElementChild.textContent = n; }
  });
}
const letras = () => document.querySelectorAll('#habs .hab').forEach(h => { const l = primera(G && G.dos ? 'dos1' : 'uno', h.dataset.h); h.lastElementChild.textContent = l; h.classList.toggle('fuera', !l); });
$('habs').innerHTML = [['cambia', ICO.cambia, 'Q'], ['insecto', ICO.insecto, 'E'], ['disfraz', ICO.disfraz, 'R'], ['abanico', ICO.abanico, 'F'], ['piedra', ICO.piedra, 'S'], ['clones', ICO.clones, 'O'], ['halcon', ICO.halcon, 'H'], ['gigante', ICO.gigante, 'G'], ['baston', ICO.palo, 'K'], ['mirada', ICO.ojo, 'L'], ['bajie', '<canvas width="116" height="116" data-q="bajie"></canvas>', 'U'], ['sha', '<canvas width="116" height="116" data-q="sha"></canvas>', 'I']].map(([a, d, k]) => `<div class="hab" data-h="${a}">${d}<i></i><kbd>${k}</kbd></div>`).join('');
$('tactil').innerHTML = [['izq', 'izq', ICO.flecha(180), 'Izquierda'], ['der', 'der', ICO.flecha(0), 'Derecha'], ['tj', 'salto', ICO.flecha(-90), 'Salto'], ['ta', 'golpe', ICO.golpe, 'Golpe'], ['tk', 'baston', ICO.palo, 'Bastón'], ['tl', 'mirada', ICO.ojo, 'Mirada'], ['t1', 'bajie', '<canvas width="116" height="116" data-q="bajie"></canvas>', 'Llamar a Bajie'], ['t2', 'sha', '<canvas width="116" height="116" data-q="sha"></canvas>', 'Llamar a Wujing'], ['t3', 'piedra', ICO.piedra, 'Volverse de piedra'], ['t4', 'clones', ICO.clones, 'Clones de pelo'], ['t5', 'halcon', ICO.halcon, 'Transformarse en halcón'], ['t6', 'gigante', ICO.gigante, 'Hacerse gigante'], ['t7', 'abanico', ICO.abanico, 'Agitar el abanico'], ['t8', 'insecto', ICO.insecto, 'Transformarse en insecto'], ['t9', 'disfraz', ICO.disfraz, 'Disfrazarse de demonio'], ['t10', 'cambia', ICO.cambia, 'Cambiar de personaje']].map(([id, a, d, n]) => `<button id="${id}" class="hab" data-a="${a}" data-h="${a}" aria-label="${n}">${d}<i></i>${a in FABRICA.uno && !FIJOS_TAC.includes(a) ? '<kbd></kbd>' : ''}</button>`).join('');
function iconos() {
  document.querySelectorAll('canvas[data-q]').forEach(k => {
    const q = k.dataset.q; if (DIB[q] && q !== 'halcon' && q !== 'insecto') return retrato(k, q); const g = k.getContext('2d'); g.lineJoin = g.lineCap = 'round';
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, k.width, k.height); const pinta = (d, x, y, s) => { g.setTransform(s, 0, 0, s, x, y); DIB[d](g, { x: 0, vx: 0, traje: puesto[d] }, 5); };
    if (q === 'insecto') pinta('insecto', 52, 142, 2.4); else if (q === 'disfraz') { pinta('hueso', 50, 186, 1.9); } else if (q === 'halcon') pinta('halcon', 62, 108, 1.15); else if (q === 'gigante') pinta('wukong', 48, 186, 2); else { pinta('wukong', 30, 92, .72); pinta('wukong', 84, 92, .72); pinta('wukong', 56, 106, .85); }
  });
}
iconos();
const velos = [...document.querySelectorAll('.hab[data-h]')].map(h => [h.dataset.h, h.querySelector('i'), 0]), antes = {};
const cambia = (k, v, f) => { if (antes[k] !== v) { antes[k] = v; f(v); } };
// Qué tema toca ahora: título, final, encuentro, jefe o nivel
const TEMA_JEFE = { dama: 'sombra', caos: 'cuernos', tigre: 'bestia', bandido: 'oleadas', blanco: 'dragon', cerdo: 'bestia', ogro: 'veneno', reina: 'sombra', pez: 'bestia', toro: 'bestia', escorpiona: 'veneno', plata: 'cuernos', oro: 'cuernos', tuolong: 'dragon', nezha: 'cielo', erlang: 'cielo', macaco: 'espejo' };
let desenlace = 'victoria';
function banda() {
  const E = G && ENCUENTROS[enc.i], l = G && enc.est === 'lucha' && E;
  Sonido.musica(modo === 'titulo' ? (!$('tienda').hidden || !$('niveles').hidden ? 'clasica' : 'titulo') : modo === 'fin' ? desenlace : l ? (E.oleadas ? 'oleadas' : TEMA_JEFE[E.jefe || 'dama']) : enc.est === 'busca' ? 'sospecha' : 'n' + G.nivel, !!(l && enc.dama && enc.dama.fur), modo === 'dialogo');
  Sonido.ambiente(modo === 'titulo' ? 'campo' : LV.buceo ? 'hondo' : SUENA[zona(J ? J.x : 0)] || 'campo');
}
const SUENA = ['campo', 'viento', 'noche', 'viento', 'fuego', 'cueva', 'campo', 'cueva', 'hondo', 'viento', 'campo', 'rio', 'viento', 'noche', 'viento', 'rio']; // sonido de fondo de cada paisaje
const frutos = (caja, v) => [...caja.children].forEach((s, i) => { const n = i >= v, m = !n && i + .5 >= v; if (s.classList.contains('no') !== n || s.classList.contains('medio') !== m) { s.classList.toggle('no', n); s.classList.toggle('medio', m); s.classList.remove('toca'); void s.offsetWidth; s.classList.add('toca'); } });
function marcador() {
  if (!J) return;
  cambia('vm', VMAX, v => { $('vida').innerHTML = $('vida2').innerHTML = DUR_SVG.repeat(v); $('vida').classList.toggle('muchos', v > 7); antes.v = antes.v2 = null; });
  cambia('mon', meta.monedas, v => $('mon').lastElementChild.textContent = v); cambia('p2', !!P2, v => { $('placa2').hidden = !v; });
  if (P2) cambia('v2', P2.vida, v => frutos($('vida2'), v)); cambia('tie', G.modo === 'historia' ? '' : Math.floor(G.seg), v => { $('tiempo').hidden = v === ''; $('tiempo').textContent = v === '' ? '' : Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); });
  cambia('pel', floja(J), v => $('hud').classList.toggle('peligro', v)); cambia('v', J.vida, v => { frutos($('vida'), v); $('vida').setAttribute('aria-label', T('Vida') + ': ' + Math.max(0, v) + '/' + VMAX); });
  cambia('q', Math.round(J.qi), v => { $('qi').style.setProperty('--q', v / 100); $('qi').classList.toggle('lleno', v >= 100); });
  cambia('tg', LV.sinTang || esta('tang'), v => { $('conf').hidden = !v; }); cambia('c', G.conf, v => { document.querySelectorAll('#conf b').forEach((b, i) => b.classList.toggle('no', i >= v)); const a = $('animo'); animo(a, lim(v, 0, 3)); a.classList.remove('cambia'); void a.offsetWidth; a.classList.add('cambia'); });
  const f = { baston: J.qi < 25 ? 1 - J.qi / 25 : 0, mirada: J.cdMira / 100, bajie: J.cdB / (J.cdBm || 480), sha: J.cdS / (J.cdSm || 960) }; for (const p in PODERES) f[p] = J.qi < PODERES[p].gasto && J.forma !== p ? 1 - J.qi / PODERES[p].gasto : 0; f.abanico = J.cdA / 50;
  cambia('cp', [G.nivel, G.cp, G.modo, J.quien, !!P2, tru('cien'), idioma].join(), habilidades);
  for (const v of velos) { const n = Math.round((f[v[0]] || 0) * 50) / 50; if (n !== v[2]) { v[2] = n; v[1].style.transform = `scaleY(${n})`; } }
  if (enc.est === 'lucha') cambia('j', Math.max(0, enc.dama.vida / (enc.dama.max || enc.tot)), v => $('jefe').querySelector('i').style.transform = `scaleX(${v})`);
}

// ---------- Menús y teclado ----------
// ---------- Modos, niveles y tienda ----------
const juntas = q => ['izq', 'der', 'salto', 'piedra'].map(a => primera(q, a)).join(' ');
const dosTxt = () => T('Jugador 1, Wukong: {0}; golpea con {1} y alarga el bastón con {2}. Jugador 2, Bajie: {3}; golpea con {4} y embiste con {5}.', juntas('dos1'), primera('dos1', 'golpe'), primera('dos1', 'baston'), juntas('dos2'), primera('dos2', 'golpe'), primera('dos2', 'baston'));
let elegido = 'historia', deDos = false, vuelve = null;
function empiezaModo(m, nivel, dos) { const cp = m === 'jefes' ? NIVELES[nivel = ORDEN[0]].encuentros.length - 1 : 0; juega({ ...NUEVA(nivel), modo: m, dos: !!dos, cp }); }
const pantalla = id => { for (const i of ['titulo', 'niveles', 'modos', 'tienda', 'trajes', 'fin']) $(i).hidden = i !== id; };
const COLN = ['#5b3f94', '#7fb9d2', '#d9502e', '#3b2766', '#7cc49a', '#1f5748', '#1c566c', '#f3b98a', '#8a5aa0', '#c99a50', '#d0814a', '#33608c', '#54306a', '#e2c588'];
function verNiveles() {
  $('nivt').textContent = elegido === 'reloj' ? T('Contrarreloj') : deDos ? T('Dos jugadores') : T('Elige un nivel'); $('nivp').textContent = elegido === 'reloj' ? T('Llega al final lo antes posible, sin diálogos. Tu mejor marca se guarda por dificultad.') : deDos ? dosTxt() : T('Están todos abiertos. Empiezas cada uno con los poderes que ya habrías ganado.');
  const los = ORDEN.filter(i => !(deDos && NIVELES[i].grupo)); $('lista').innerHTML = los.map(i => { const n = NIVELES[i], r = meta.rec['n' + i + '-' + meta.dif]; return `<button data-n="${i}"><canvas width="232" height="232"></canvas><span>${sitioDe(i) + 1}. ${T(n.nombre)}</span><small>${elegido === 'reloj' ? (r ? reloj(r) : T('Sin marca')) : T('Jades') + ': ' + JADES[i].filter((_, k) => meta.jades.includes(i + '-' + k)).length + '/3'}</small></button>`; }).join('');
  $('lista').querySelectorAll('button').forEach(b => { const i = +b.dataset.n, k = b.firstElementChild; k.style.background = COLN[i]; retrato(k, NIVELES[i].cara, null); b.onclick = () => empiezaModo(elegido, i, deDos); });
  pantalla('niveles');
}
function verModos() {
  $('difs').innerHTML = DIFICULTAD.map((d, i) => `<button role="radio" aria-checked="${meta.dif === i}" data-d="${i}">${T(d.nombre)}</button>`).join(''); $('difp').textContent = T(DIFICULTAD[meta.dif].texto); const r = meta.rec['jefes14-' + meta.dif]; $('recj').textContent = r ? T('Mejor marca') + ': ' + reloj(r) : T('Los catorce jefes seguidos, contra el reloj');
  $('difs').querySelectorAll('button').forEach(b => b.onclick = () => { meta.dif = +b.dataset.d; if (guarda) guarda.dif = meta.dif; salvaMeta(); verModos(); $('difs').children[meta.dif].focus(); }); pantalla('modos');
}
function verTienda(de) {
  if (de) vuelve = de; $('bolsa').textContent = T('{0} monedas', meta.monedas);
  $('estantes').innerHTML = Object.entries(MEJORAS).map(([k, m]) => { const n = mej(k), pr = m.precio[n]; return `<div><b>${T(m.nombre)}</b><span>${T(m.texto)}</span><i>${m.precio.map((_, i) => `<u class="${i < n ? 'si' : ''}"></u>`).join('')}</i><button data-k="${k}" ${pr == null || pr > meta.monedas ? 'disabled' : ''}>${pr == null ? T('Al máximo') : T('{0} monedas', pr)}</button></div>`; }).join('');
  $('estantes').querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.k, pr = MEJORAS[k].precio[mej(k)]; if (pr == null || pr > meta.monedas) return; meta.monedas -= pr; meta.mej[k] = mej(k) + 1; salvaMeta(); Sonido.inicia(); Sonido.fx('cura'); verTienda(); }); pantalla('tienda');
}
$('bmod').onclick = verModos; $('btie').onclick = () => verTienda('titulo'); $('bfin3').onclick = () => verTienda('fin'); $('btv').onclick = () => vuelve === 'fin' && modo === 'fin' ? pantalla('fin') : titulo(); $('bmv').onclick = () => titulo();
// ---------- Trajes ----------
let deQuien = 'wukong';
const lona = (q, id, cv, t0 = 20, vx = 0) => { const k = cv.getContext('2d'), w = cv.width, h = cv.height, z = h / (q === 'tang' ? 158 : 138); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, w, h); k.lineJoin = k.lineCap = 'round'; k.setTransform(z, 0, 0, z, w / 2 - (q === 'tang' ? 12 : 4) * z, h - 13 * z); k.fillStyle = '#1b163040'; k.beginPath(); k.ellipse(0, 2, q === 'tang' ? 44 : 27, 5, 0, 0, 7); k.fill(); DIB[q](k, { x: 0, vx, fase: t0 * .13, traje: id }, t0); };
function verTrajes() {
  const q = deQuien, L = TRAJES[q], v = L.find(x => x.id === puesto[q]);
  $('quienes').innerHTML = Object.keys(TRAJES).map(k => `<button role="radio" aria-checked="${k === q}" data-k="${k}">${N(k)}</button>`).join('');
  $('quienes').querySelectorAll('button').forEach(b => b.onclick = () => { deQuien = b.dataset.k; verTrajes(); $('quienes').querySelector('[aria-checked=true]').focus(); });
  $('trajen').textContent = T(v.nombre); $('trajet').textContent = T(v.texto);
  $('percha').innerHTML = L.map(x => `<button role="radio" aria-checked="${x === v}" data-k="${x.id}"><canvas width="200" height="200"></canvas><span>${T(x.nombre)}</span></button>`).join('');
  $('percha').querySelectorAll('button').forEach(b => { lona(q, b.dataset.k, b.firstElementChild); b.onclick = () => { puesto[q] = b.dataset.k; meta.trajes = { ...puesto }; salvaMeta(); Sonido.inicia(); Sonido.fx('cura'); iconos(); verTrajes(); $('percha').querySelector('[aria-checked=true]').focus({ preventScroll: true }); }; });
  pantalla('trajes');
}
$('btra').onclick = verTrajes; $('btrv').onclick = () => { titulo(); $('btra').focus({ preventScroll: true }); };
$('mjef').onclick = () => empiezaModo('jefes', 0, false); $('mrel').onclick = () => { elegido = 'reloj'; deDos = false; verNiveles(); }; $('mdos').onclick = () => { if (tac) { $('difp').textContent = T('Para dos jugadores hace falta un teclado.'); return; } elegido = 'historia'; deDos = true; verNiveles(); };
function juega(g) { Sonido.inicia(); G = g ? { ...NUEVA(), ...g } : NUEVA(); marco.classList.remove('menu'); for (const i of ['titulo', 'niveles', 'modos', 'tienda', 'trajes', 'ajustes', 'borrar', 'fin']) $(i).hidden = true; J = null; talla(); entra(); }
function entra() { monta(); modo = 'juego'; dlg = null; $('dialogo').hidden = true; if (G.cp + sitioDe(G.nivel) > 0) salva(); const k = $('cartel'); k.firstElementChild.textContent = G.modo === 'jefes' ? T('Jefe {0} de {1}', sitioDe(G.nivel) + 1, NIVELES.length) : T('Nivel {0}', sitioDe(G.nivel) + 1); k.lastElementChild.textContent = G.modo === 'jefes' ? N(ENCUENTROS[G.cp].jefe || 'dama') : T(LV.nombre); k.hidden = true; void k.offsetWidth; k.hidden = false; if (!G.cp) habla(INTRO, () => { const g = gana(); if (G.dos) setTimeout(() => modo === 'juego' && avisa(dosTxt(), 480), g ? 8000 : 2800); }); letras(); }
$('bniv').onclick = () => { elegido = 'historia'; deDos = false; verNiveles(); }; $('bvol').onclick = () => elegido === 'reloj' || deDos ? verModos() : titulo();
function titulo() { modo = 'titulo'; Sonido.pausa(false); for (const i of ['pausa', 'fin', 'dialogo', 'jefe', 'niveles', 'modos', 'tienda', 'trajes', 'ajustes', 'borrar', 'cartel', 'tiempo']) $(i).hidden = true; antes.tie = null; salvaMeta(); $('aviso').classList.remove('si'); dlg = null; marco.classList.add('menu'); $('titulo').hidden = false; $('bcon').hidden = !guarda; }
function pausa(p) { if (p && modo === 'juego') { modo = 'pausa'; sueltaTodo(); $('pausa').hidden = false; $('bseg').focus({ preventScroll: true }); Sonido.pausa(true); } else if (!p && modo === 'pausa') { modo = 'juego'; $('pausa').hidden = true; sueltaTodo(); Sonido.pausa(false); } }
// ---------- Ajustes: idioma y trucos ----------
const TRUCOS = [['cien', 'Personaje al 100 %', 'Todos los poderes y mejoras, y vida y energía llenas'], ['vida', 'Vida infinita', 'Los golpes no te quitan melocotones'], ['energia', 'Energía infinita', 'La barra dorada nunca baja'], ['golpe', 'Golpes demoledores', 'Haces diez veces más daño']];
const VOLES = [['total', 'General'], ['musica', 'Música'], ['efectos', 'Golpes y poderes'], ['avisos', 'Monedas y avisos'], ['ambiente', 'Ambiente: viento, agua, pájaros']], VOL0 = 70, vol = k => meta.vol && meta.vol[k] != null ? meta.vol[k] : VOL0;
const OPCIONES = [['sinTemblor', 'Temblor de la cámara', 'La pantalla se sacude con los golpes fuertes'], ['sinConsejos', 'Consejos', 'Avisos que explican los controles y los peligros'], ['grande', 'Letra grande', 'Diálogos y avisos con la letra más grande']]; // las que empiezan por "sin" se guardan al revés
function aplicaAjustes() { for (const [k] of VOLES) Sonido.volumen(k, vol(k)); marco.classList.toggle('grande', aj('grande')); }
function verVolumenes() {
  $('voles').innerHTML = VOLES.map(([k, n]) => `<label><span>${T(n)}</span><button data-k="${k}" data-s="-10" aria-label="${T('Bajar')}: ${T(n)}">−</button><input type="range" min="0" max="100" step="5" value="${vol(k)}" data-k="${k}" aria-label="${T(n)}"><button data-k="${k}" data-s="10" aria-label="${T('Subir')}: ${T(n)}">+</button><output>${vol(k)}</output></label>`).join('');
  const pon = (k, v) => { v = lim(v, 0, 100); meta.vol = { ...meta.vol, [k]: v }; salvaMeta(); Sonido.volumen(k, v); const i = $('voles').querySelector(`input[data-k=${k}]`); i.value = v; i.style.setProperty('--v', v + '%'); i.closest('label').lastElementChild.textContent = v; };
  const oye = k => { Sonido.inicia(); Sonido.prueba(k); };
  $('voles').querySelectorAll('input').forEach(i => { i.style.setProperty('--v', i.value + '%'); i.oninput = () => pon(i.dataset.k, +i.value); i.onchange = () => oye(i.dataset.k); });
  $('voles').querySelectorAll('button').forEach(b => b.onclick = e => { e.preventDefault(); pon(b.dataset.k, vol(b.dataset.k) + +b.dataset.s); oye(b.dataset.k); });
}
const SECCIONES = [['controles', 'Controles'], ['volumen', 'Volumen'], ['partida', 'Partida'], ['idioma', 'Idioma'], ['trucos', 'Trucos'], ['creditos', 'Créditos']]; let seccion = 'controles';
function verSeccion(foco) {
  escucha = null; $('secciones').innerHTML = SECCIONES.map(([k, n]) => `<button role="tab" id="p-${k}" aria-controls="s-${k}" aria-selected="${k === seccion}" data-k="${k}">${T(n)}</button>`).join('');
  $('secciones').querySelectorAll('button').forEach(b => b.onclick = () => { seccion = b.dataset.k; verSeccion(true); $('ajustes').scrollTop = 0; }); if (foco) $('p-' + seccion).focus({ preventScroll: true });
  for (const [k] of SECCIONES) $('s-' + k).hidden = k !== seccion; if (seccion === 'controles') verTeclas();
}
// ---------- Controles ----------
const ACCION = { izq: ['Izquierda'], der: ['Derecha'], salto: ['Salto', 'Saltar, y dos veces para la nube'], golpe: ['Golpe', 'Golpear; encadena tres'], baston: ['Bastón', 'Alargar el bastón'], mirada: ['Mirada', 'Mirada de fuego: descubre disfraces'], bajie: ['Bajie', 'Llamar a Bajie, que embiste'], sha: ['Wujing', 'Llamar a Wujing: cura y escudo'], cambia: ['Cambiar', 'Cambiar de personaje'], piedra: ['Piedra', 'Piedra: nada te hiere; en el aire, aplasta'], clones: ['Clones', 'Clones de pelo que pelean contigo'], halcon: ['Halcón', 'Halcón: [salto] sube, [golpe] cae en picado'], gigante: ['Gigante', 'Gigante, con la barra llena'], abanico: ['Abanico', 'Abanico: apaga el fuego y empuja'], insecto: ['Insecto', 'Insecto: vuelas y nadie te ve'], disfraz: ['Disfraz', 'Disfraz de demonio: no te atacan'], pausa: ['Pausa'], sonido: ['Sonido', 'Quitar o poner el sonido'] };
let grupo = 'uno', escucha = null; // escucha: la casilla que espera una tecla
const RIVAL = { uno: ['uno'], dos1: ['dos1', 'dos2'], dos2: ['dos2', 'dos1'] }; // esquemas que comparten teclado
const huecos = (q, a) => Math.max(2, FABRICA[q][a].length), nombreAc = (q, a) => T(q === 'dos2' && a === 'baston' ? 'Embestida' : ACCION[a][0]);
function verTeclas(dicho = '') {
  const q = tac ? 'uno' : grupo, L = Object.keys(FABRICA[q]).filter(a => !(tac && (a === 'pausa' || a === 'sonido')));
  $('grupos').hidden = $('bfab').parentNode.hidden = tac; $('grupos').innerHTML = [['uno', 'Un jugador'], ['dos1', 'Jugador 1'], ['dos2', 'Jugador 2']].map(([k, n]) => `<button role="radio" aria-checked="${k === q}" data-k="${k}">${T(n)}</button>`).join('');
  $('grupos').querySelectorAll('button').forEach(b => b.onclick = () => { grupo = b.dataset.k; escucha = null; verTeclas(); $('grupos').querySelector('[aria-checked=true]').focus({ preventScroll: true }); });
  $('teclap').textContent = tac ? T('Con un teclado también podrás cambiar cada tecla aquí.') : dicho || (q === 'uno' ? T('Pulsa una casilla y después la tecla que quieras. Esc siempre pausa.') : T('Se usan al jugar dos en el mismo teclado. Pulsa una casilla y después la tecla que quieras.'));
  const tecladoDe = s => s.replace(/\[(\w+)\]/g, (m, a) => tac ? T(NOM[a]) : primera('uno', a));
  $('teclas').innerHTML = L.map(a => `<div><span><b>${nombreAc(q, a)}</b>${q !== 'dos2' && ACCION[a][1] ? tecladoDe(T(ACCION[a][1])) : ''}</span>${tac ? '' : '<i>' + Array.from({ length: huecos(q, a) }, (_, n) => { const k = (esquema(q)[a] || [])[n], oye = escucha && escucha.a === a && escucha.n === n; return `<button data-a="${a}" data-n="${n}" class="${oye ? 'oye' : k ? '' : 'nada'}" aria-label="${nombreAc(q, a)}: ${oye ? T('Pulsa una tecla') : rotula(k) || T('sin tecla')}">${oye ? '…' : rotula(k) || '+'}</button>`; }).join('') + '</i>'}</div>`).join('');
  $('teclas').querySelectorAll('button').forEach(b => b.onclick = () => { escucha = { q, a: b.dataset.a, n: +b.dataset.n }; verTeclas(T('Pulsa la tecla para «{0}». Esc cancela y Supr la deja vacía.', nombreAc(q, b.dataset.a))); casilla(escucha).focus({ preventScroll: true }); });
}
const casilla = e => $('teclas').querySelector(`[data-a=${e.a}][data-n="${e.n}"]`);
function asigna(e) { // la tecla pulsada pasa a la casilla que escucha; si era de otra acción, se intercambian
  const { q, a, n } = escucha, k = e.code, fin = dicho => { const s = { a, n }; escucha = null; verTeclas(dicho); casilla(s).focus({ preventScroll: true }); };
  if (k === 'Escape') return fin(); if (/^(F\d+|Tab|Control.*|Alt.*|Meta.*|ContextMenu|CapsLock|)$/.test(k) || e.ctrlKey || e.metaKey || e.altKey) { $('teclap').textContent = T('Esa tecla la usa el navegador. Prueba con otra.'); return; }
  const tec = { ...(meta.tec || {}) }, copia = z => tec[z] = Object.fromEntries(Object.entries({ ...FABRICA[z], ...tec[z] }).map(([b, v]) => [b, [...v]])); copia(q); const mia = tec[q][a], vieja = mia[n] || null; let dicho = '';
  if (k === 'Delete') { if (mia.filter(x => x).length < 2 && vieja) return fin(T('Cada acción necesita al menos una tecla.')); mia[n] = null; }
  else {
    if (e.key && e.key.length === 1 && e.key !== ' ') meta.ley = { ...meta.ley, [k]: e.key };
    if (vieja !== k) for (const z of RIVAL[q]) { if (z !== q) copia(z); for (const b in tec[z]) { const i = tec[z][b].indexOf(k); if (i < 0) continue; const sola = tec[z][b].filter(x => x).length < 2; if (sola && !vieja) return fin(T('{0} ya es la única tecla de «{1}». Cambia antes esa.', rotula(k), nombreAc(z, b))); tec[z][b][i] = z === q && b === a ? null : vieja; if (!(z === q && b === a)) dicho = vieja ? T('«{0}» pasa a la tecla {1}.', nombreAc(z, b), rotula(vieja)) : T('«{0}» ya no usa la tecla {1}.', nombreAc(z, b), rotula(k)); } }
    mia[n] = k;
  }
  meta.tec = tec; salvaMeta(); leeTeclas(); antes.cp = null; if (J) letras(); fin(dicho);
}
$('bfab').onclick = () => { const tec = { ...(meta.tec || {}) }; for (const z of RIVAL[grupo]) delete tec[z]; meta.tec = tec; escucha = null; salvaMeta(); leeTeclas(); antes.cp = null; if (J) letras(); verTeclas(T('Controles de fábrica recuperados.')); };
// ---------- Borrar el progreso ----------
$('bborra').onclick = () => { $('ajustes').hidden = true; $('borrar').hidden = false; $('bno').focus({ preventScroll: true }); };
const dejaBorrar = () => { $('borrar').hidden = true; $('ajustes').hidden = false; $('bborra').focus({ preventScroll: true }); };
$('bno').onclick = dejaBorrar;
$('bsi').onclick = () => { meta = { ...meta, ...VACIO() }; guarda = null; try { localStorage.removeItem('wukong-v1'); } catch (e) { } aprendido.clear(); titulo(); $('hecho').hidden = false; clearTimeout(hechoT); hechoT = setTimeout(() => $('hecho').hidden = true, 5000); $('bini').focus({ preventScroll: true }); }; let hechoT = 0;
function verAjustes() {
  verSeccion(); verVolumenes(); const puesta = k => k.startsWith('sin') ? !aj(k) : aj(k);
  $('opciones').innerHTML = OPCIONES.map(([k, n, d]) => `<button role="switch" aria-checked="${puesta(k)}" data-k="${k}"><span><b>${T(n)}</b>${T(d)}</span><i></i></button>`).join('');
  $('opciones').querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.k; meta.aj = { ...meta.aj, [k]: !aj(k) }; salvaMeta(); aplicaAjustes(); b.setAttribute('aria-checked', puesta(k)); });
  $('idiomas').innerHTML = Object.entries(LENGUAS).map(([k, n]) => `<button role="radio" lang="${k}" aria-checked="${k === idioma}" data-l="${k}">${n}</button>`).join('');
  $('trucos').innerHTML = TRUCOS.map(([k, n, d]) => `<button role="switch" aria-checked="${tru(k)}" data-k="${k}"><span><b>${T(n)}</b>${T(d)}</span><i></i></button>`).join('') + `<button data-k="monedas"><span><b>${T('{0} monedas', '+500')}</b>${T('Tienes {0}', meta.monedas)}</span></button>`;
  $('idiomas').querySelectorAll('button').forEach(b => b.onclick = () => { ponIdioma(b.dataset.l); meta.idioma = idioma; salvaMeta(); verAjustes(); $('idiomas').querySelector('[aria-checked=true]').focus(); });
  $('trucos').querySelectorAll('button').forEach(b => b.onclick = () => { const k = b.dataset.k; truco(k); verAjustes(); $('trucos').querySelector(`[data-k=${k}]`).focus(); });
  for (const i of ['titulo', 'pausa']) $(i).hidden = true; $('ajustes').hidden = false; if (modo === 'pausa') Sonido.pausa(false); // en la pausa también se oye lo que se ajusta
}
function truco(k) {
  if (k === 'monedas') meta.monedas += 500; else { meta.tru = { ...meta.tru, [k]: !tru(k) }; if (k === 'cien' && J && modo !== 'titulo') { VMAX = 6 + mej('vida') + dif().extra; for (const q of [jugador1, P2]) if (q) { q.vida = tru(k) ? VMAX : Math.min(q.vida, VMAX); if (tru(k)) { q.qi = 100; q.cdB = q.cdS = q.cdMira = q.cdA = 0; } } if (!tiene('cambia') && !G.dos && J.quien !== 'wukong') ponte('wukong'); } }
  salvaMeta(); if (J) marcador();
}
function cierraAjustes() { escucha = null; $('ajustes').hidden = true; if (modo === 'pausa') { Sonido.pausa(true); $('pausa').hidden = false; $('bseg').focus({ preventScroll: true }); } else { $('titulo').hidden = false; $('baju').focus({ preventScroll: true }); } }
// Textos fijos de la página: se guarda el original en español y se vuelve a traducir al cambiar de idioma
const fijos = [...document.querySelectorAll('[data-t]')].map(e => [e, e.textContent]), rotulos = [...document.querySelectorAll('[data-ta]')].map(e => [e, e.getAttribute('aria-label')]);
function ponIdioma(k) { idioma = k in LENGUAS ? k : 'es'; document.documentElement.lang = idioma === 'zh' ? 'zh-Hans' : idioma; const fz = { ja: 'Kaisei+Opti', zh: 'Ma+Shan+Zheng&family=ZCOOL+XiaoWei' }[idioma]; if (fz && !$('fz-' + idioma)) { const l = document.createElement('link'); l.id = 'fz-' + idioma; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + fz + '&display=swap'; document.head.append(l); } for (const [e, x] of fijos) e.textContent = T(x); for (const [e, x] of rotulos) e.setAttribute('aria-label', T(x)); for (const p of ['izq', 'der', 'tj', 'ta']) $(p).setAttribute('aria-label', T(NOM[$(p).dataset.a])); antes.cp = antes.v = null; }
$('baju').onclick = $('baju2').onclick = verAjustes; $('bav').onclick = cierraAjustes;
ponIdioma(meta.idioma || (navigator.languages || []).map(l => l.slice(0, 3).replace('-', '')).find(l => l in LENGUAS) || 'es');
const sonido = () => { $('bson').innerHTML = SON(Sonido.mudo(!Sonido.mudo())); };
$('bson').innerHTML = SON(false); $('bson').onclick = e => { sonido(); e.currentTarget.blur(); }; $('bpau').onclick = e => { e.currentTarget.blur(); pausa(true); };
$('bini').onclick = () => juega({ ...NUEVA() }); $('bcon').onclick = () => juega({ ...NUEVA(), ...guarda }); $('bseg').onclick = () => pausa(false); $('bsal').onclick = titulo; $('bfin2').onclick = titulo; $('dialogo').onclick = e => { if (e.detail && listo()) sigue(); };
addEventListener('keydown', e => {
  if (escucha && !$('ajustes').hidden) { e.preventDefault(); if (!e.repeat) asigna(e); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; const dos = G && G.dos && modo !== 'titulo', a = mapas[dos ? 'dos1' : 'uno'][e.code], a2 = dos && mapas.dos2[e.code];
  if (tac && a) { tac = false; marco.classList.remove('tac'); if (!$('ajustes').hidden) verSeccion(); }
  if (modo === 'dialogo') { if (['Space', 'Enter'].includes(e.code) || a === 'golpe') { e.preventDefault(); if (!e.repeat && listo()) sigue(); } return; }
  if (e.target.type === 'range' && e.code !== 'Escape') return; if (e.code === 'Escape' && !$('borrar').hidden) return dejaBorrar();
  if (a === 'sonido' && !e.repeat) return sonido();
  if ((e.code === 'Escape' || a === 'pausa') && !e.repeat) return !$('borrar').hidden ? null : $('ajustes').hidden ? (e.code === 'Escape' && !$('trajes').hidden ? $('btrv').click() : pausa(modo === 'juego')) : cierraAjustes();
  if (modo === 'juego' && a2) { e.preventDefault(); if (!e.repeat) pulsa(a2, M2); return; }
  if (modo === 'juego' && a) { e.preventDefault(); if (!e.repeat) pulsa(a); }
});
addEventListener('keyup', e => { for (const q of ['uno', 'dos1']) if (mapas[q][e.code]) suelta(mapas[q][e.code]); if (mapas.dos2[e.code]) suelta(mapas.dos2[e.code], M2); if (modo === 'dialogo' && e.code === 'Space') e.preventDefault(); });
addEventListener('blur', () => { sueltaTodo(); pausa(true); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(true); if (modo !== 'pausa') Sonido.pausa(document.hidden); });
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => modo === 'titulo' && Sonido.inicia(), { capture: true }); // el navegador solo deja sonar tras un gesto
// Táctil: se sigue cada dedo para poder deslizar de una flecha a la otra
const dedos = new Map(), boton = e => { const b = document.elementFromPoint(e.clientX, e.clientY); return b && b.closest('#tactil button'); };
function dedo(id, b) { const v = dedos.get(id); if (v === b) return; if (v) { v.classList.remove('on'); suelta(v.dataset.a); } if (b) { b.classList.add('on'); pulsa(b.dataset.a); dedos.set(id, b); } else dedos.delete(id); }
$('tactil').addEventListener('pointerdown', e => { e.preventDefault(); const b = boton(e); if (b) { try { b.releasePointerCapture(e.pointerId); } catch (x) { } dedo(e.pointerId, b); } });
addEventListener('pointermove', e => { const v = dedos.get(e.pointerId); if (v && (v.id === 'izq' || v.id === 'der')) { const b = boton(e); if (b && (b.id === 'izq' || b.id === 'der')) dedo(e.pointerId, b); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => dedo(e.pointerId, null));
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !tac) { tac = true; marco.classList.add('tac'); } }, true); addEventListener('contextmenu', e => e.preventDefault());
marco.classList.toggle('tac', tac);

// ---------- Bucle ----------
let ult = 0, acum = 0;
function cuadro(ms) { requestAnimationFrame(cuadro); acum = Math.min(acum + ms - ult, 100); ult = ms; let n = 0; while (acum >= 16.6) { acum -= 16.667; paso(); n++; } cambia('modo', modo, m => marco.classList.toggle('dlg', m !== 'juego')); if (n && modo !== 'pausa') { escena(); marcador(); banda(); } }
new ResizeObserver(() => { talla(); escena(); }).observe(lienzo);
const hot = window.claude && window.claude.hot; // conserva el avance si se publica una versión nueva
if (hot) { hot.snapshot(() => ({ guarda, meta })); if (hot.ready) hot.ready(d => { if (d && d.meta && d.meta.monedas > meta.monedas) meta = d.meta; if (d && d.guarda && !guarda) { guarda = d.guarda; if (modo === 'titulo') $('bcon').hidden = false; } }); }
window.juego = { get J() { return J; }, get G() { return G; }, get enc() { return enc; }, get ene() { return ene; }, get gente() { return gente; }, get clon() { return clon; }, get muros() { return muros; }, get rejas() { return rejas; }, get P2() { return P2; }, get comp() { return comp; }, get meta() { return meta; }, get monedas() { return monedas; }, get tiros() { return tiros; }, M2, empiezaModo, verTienda, NUEVA, ponIdioma, truco, get LV() { return LV; }, get t() { return t; }, get modo() { return modo; }, paso, escena, marcador, pulsa, suelta, sigue, juega, tope };
for (const a of ['azul', 'cielo', 'gris', 'lisa', 'noche', 'oro', 'roja']) new Image().src = 'adornos/placa-' + a + '.svg'; for (const a of ['marco', 'hoja', 'nubes', 'remate', 'anillo', 'perla', 'dragon']) new Image().src = 'adornos/' + a + '.svg'; // para que los menús no aparezcan a medias
cargaNivel(0); aplicaAjustes(); talla(); titulo(); requestAnimationFrame(m => { ult = m; cuadro(m); });
}
