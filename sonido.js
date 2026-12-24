// Sonido: efectos sintetizados y control de la música. Las partituras están en musica.js y los instrumentos grabados, en banda.js.
// Los instrumentos sintéticos de aquí solo tocan la canción original (TEMAS.clasica).
const Sonido = (() => {
  let ac, sal, mus, eco, general, gMus, gFx, gAvi, gAmb, destino, mudo = false, reloj;
  let tema = null, nombre = '', furia = false, bajito = false, lista = [], pos = 0, paso = 0, sig = 0, ultima = 0, pedido = '';
  const bufs = {};
  const hz = n => 440 * 2 ** ((n - 69) / 12); // de nota MIDI a frecuencia
  function cuerda(f) { // Karplus-Strong; guarda cada nota ya calculada
    if (bufs[f]) return bufs[f];
    const sr = ac.sampleRate, n = Math.floor(sr * 1.6), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.floor(sr / hz(f));
    for (let i = 0; i < N; i++) d[i] = (Math.random() * 2 - 1) * .8;
    for (let i = N; i < n; i++) d[i] = (d[i - N] * .5 + d[i - N + (i > N ? -1 : 0)] * .5) * .996;
    return bufs[f] = b;
  }
  function pulsa(f, t, v, dur = 1.5) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = cuerda(f); s.playbackRate.value = hz(f) * (Math.floor(ac.sampleRate / hz(f)) + .5) / ac.sampleRate; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(g).connect(mus); s.start(t); s.stop(t + dur); }
  // Volúmenes que elige quien juega: de 0 a 100, y 70 es el normal
  const voles = { total: 70, musica: 70, efectos: 70, avisos: 70, ambiente: 70 }, gana = k => (voles[k] / 70) ** 1.7;
  function tono(tipo, f0, f1, dur, v, t = ac.currentTime, a = destino) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a); o.start(t); o.stop(t + dur); }
  let ruidoB;
  function ruido(f, dur, v, t = ac.currentTime, a = destino) {
    if (!ruidoB) { ruidoB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruidoB; q.type = 'bandpass'; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(q).connect(g).connect(a); s.start(t); s.stop(t + dur);
  }
  // Nota sostenida con vibrato: flautas y erhu. "de" es la nota anterior, para ligar una con otra.
  function soplo(tipo, n, t, dur, v, { corte, ataque = .05, vib = 5, de, aire = 0 }) {
    const o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(), l = ac.createOscillator(), lg = ac.createGain(), f = hz(n), fin = t + dur;
    o.type = tipo; o.frequency.setValueAtTime(de ? hz(de) : f * .985, t); o.frequency.exponentialRampToValueAtTime(f, t + .06);
    l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(vib, t + Math.min(.45, dur)); l.connect(lg).connect(o.detune);
    q.type = 'lowpass'; q.frequency.value = corte; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(ataque, dur * .4)); g.gain.setValueAtTime(v, Math.max(t + ataque, fin - .06)); g.gain.linearRampToValueAtTime(0, fin + .05);
    o.connect(q).connect(g).connect(mus); o.start(t); l.start(t); o.stop(fin + .06); l.stop(fin + .06); if (aire) ruido(f * 2, .09, aire, t, mus);
  }
  const VOZ = {
    g: (n, t, d) => pulsa(n, t, .74), p: (n, t, d, p) => { const k = d > p * 2.5 ? 4 : 1; for (let i = 0; i < k; i++) pulsa(n, t + i * p / 2, i ? .38 : .66, .5 + (k - 1 === i ? .5 : 0)); }, // la pipa repite las notas largas
    d: (n, t, d, p, de) => soplo('triangle', n + 12, t, d * .95, .17, { corte: 5200, vib: 14, de: de && de + 12, aire: .05 }), x: (n, t, d) => soplo('sine', n, t, d * .97, .24, { corte: 3000, ataque: .11, vib: 11, aire: .035 }),
    e: (n, t, d, p, de) => soplo('sawtooth', n, t, d, .155, { corte: 2300, ataque: .07, vib: 24, de }), c: (n, t) => [[1, .26, 1.7], [2.76, .07, .8], [5.4, .025, .35]].forEach(([k, v, l]) => tono('sine', hz(n + 12) * k, hz(n + 12) * k, l, v, t, mus)),
  };
  const GOLPE = {
    T: t => { tono('sine', 125, 46, .3, .48, t, mus); ruido(300, .06, .25, t, mus); }, t: t => { tono('sine', 210, 95, .16, .3, t, mus); ruido(700, .05, .12, t, mus); },
    b: t => tono('triangle', 980, 760, .055, .16, t, mus), h: t => ruido(6500, .045, .13, t, mus), P: t => { ruido(5200, 1.1, .3, t, mus); tono('sine', 196, 186, 1.4, .16, t, mus); },
  };
  const BAJO = { lento: '0...4...' };
  const grado = (T, n) => T.ton + 12 * Math.floor(n / 5) + ESCALAS[T.esc][n % 5], valor = ch => ch === undefined || ch === '.' || ch === '-' ? -1 : parseInt(ch, 16);
  // Cada tema suena por su propio canal, para poder fundir uno con otro
  function canal(T) {
    if (T.vieja) { const g = ac.createGain(), e = ac.createGain(); e.gain.value = .3; g.connect(general); g.connect(e).connect(eco); mus = g; return [g]; }
    return Banda.canal(general, T.filtro).ganancias;
  }
  function sala() { // volumen general de la música y la reverberación de una sala grande
    general = ac.createGain(); general.gain.value = bajito ? .55 : 1.1; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 2; comp.attack.value = .012; gMus = ac.createGain(); gMus.gain.value = gana('musica'); general.connect(comp).connect(gMus).connect(sal);
    eco = ac.createConvolver(); const sr = ac.sampleRate, n = Math.floor(sr * 2.6), pre = Math.floor(sr * .022), b = ac.createBuffer(2, n, sr);
    for (const c of [0, 1]) { const d = b.getChannelData(c); let y = 0; for (let i = pre; i < n; i++) { const x = (i - pre) / (n - pre), k = .75 - .6 * x; y += k * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-5.2 * x) * (1 - x); } } // los agudos se apagan antes
    eco.buffer = b; const ge = ac.createGain(); ge.gain.value = .9; eco.connect(ge).connect(general); Banda.conecta(ac, eco);
  }
  const trae = n => Banda.baja().then(Banda.prepara).catch(() => { if (n) setTimeout(trae, 4000, n - 1); }); // si falla la red, lo intenta otra vez
  let vol = [], sitio = {}; // sitio: por dónde iba el tema de cada nivel, para seguir ahí tras un combate
  function pon() { // cambia al tema "nombre" fundiendo el anterior
    const T = TEMAS[nombre], ya = ac.currentTime; for (const g of vol) { g.gain.setValueAtTime(1, ya); g.gain.linearRampToValueAtTime(0, ya + 1.1); setTimeout(() => g.disconnect(), 4500); }
    if (tema && /^n\d+$/.test(tema.id)) sitio = { [tema.id]: pos };
    tema = T; T.id = nombre; vol = canal(T); lista = T.vieja ? T.forma.split(' ') : T.forma.map(s => Banda.lee(T, s)); pos = sitio[nombre] || 0; paso = ultima = 0; sig = ya + (T.sigue ? .05 : .3);
  }
  function avanza() { paso = 0; if (++pos >= lista.length) { pos = 0; if (tema.sigue) { nombre = tema.sigue; tema = null; } } }
  function nota() { // escribe el trozo siguiente de la partitura en el instante "sig"
    if (!tema.vieja) { const S = lista[pos]; sig += Banda.compas(tema, S, paso, sig, furia, lista[(pos + 1) % lista.length]); if (++paso === S.bajos.length) avanza(); return; }
    const T = tema, [fr, voz, arp] = lista[pos], [mel, bajos] = T[fr], m = mel.replaceAll(' ', ''), c = Math.floor(paso / 8), i = paso % 8, r = +bajos[c], p = T.p, t = sig, n = valor(m[paso]);
    if (n >= 0) { let l = 1; while (m[paso + l] === '-') l++; const x = grado(T, n); VOZ[voz](x, t, l * p, p, ultima); ultima = x; } else if (m[paso] === '.') ultima = 0;
    const b = BAJO[T.bajo][i], raiz = grado(T, r) - 12; if (b !== '.') { const q = b === '4' ? (ESCALAS[T.esc].includes((ESCALAS[T.esc][r % 5] + 7) % 12) ? 7 : 12) : 0; pulsa(raiz + q, t, .5, 1.2); tono('sine', hz(raiz + q), hz(raiz + q), p * 2.4, .2, t, mus); }
    if (arp) { const a = valor(T.arp[i]); if (a >= 0) pulsa(grado(T, r + a) + 12, t, .15, .9); }
    for (const f of T.bat) if (f[i] !== '.') GOLPE[f[i]](t); if (paso === 0 && pos) GOLPE.P(t);
    sig += p; if (++paso === m.length) avanza();
  }
  function compas() {
    if (!ac || ac.state !== 'running' || !nombre || !(Banda.lista || TEMAS[nombre].vieja)) return;
    if (!tema && sig > ac.currentTime + .1) return; if (!tema || tema !== TEMAS[nombre]) pon();
    if (sig < ac.currentTime) sig = ac.currentTime + .05;
    while (tema && sig < ac.currentTime + .3) nota();
  }
  // Ambiente: un ruido filtrado que respira y, encima, sonidos sueltos de cada paisaje
  const FONDO = { campo: ['bandpass', 500, .05], viento: ['bandpass', 420, .2], noche: ['lowpass', 260, .1], fuego: ['lowpass', 190, .5], cueva: ['lowpass', 130, .35], hondo: ['lowpass', 170, .6], rio: ['lowpass', 1100, .13] };
  let fondo = null, lugar = '';
  function ambienta() {
    if (!ac || ac.state !== 'running' || !lugar || !voles.ambiente) return; const ya = ac.currentTime, al = (a, b) => a + Math.random() * (b - a);
    if (!fondo) { const n = ac.sampleRate * 5, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y = y * .96 + (Math.random() * 2 - 1) * .3; d[i] = y * Math.min(1, i / 4000, (n - i) / 4000); } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(q).connect(g).connect(gAmb); s.start(); fondo = { q, g, l: '' }; }
    const [tipo, f, v] = FONDO[lugar]; if (fondo.l !== lugar) { fondo.l = lugar; fondo.q.type = tipo; fondo.q.Q.value = tipo === 'bandpass' ? 1.4 : .5; }
    const aire = .6 + .4 * Math.sin(ya * .5) * Math.sin(ya * .23 + 1); fondo.q.frequency.setTargetAtTime(f * (.8 + aire * .4), ya, .5); fondo.g.gain.setTargetAtTime(v * aire, ya, .6);
    const r = Math.random(), pío = (f0, f1, n, vol) => { for (let i = 0; i < n; i++) tono('sine', f0 * al(.97, 1.03), f1, .07, vol, ya + i * al(.1, .14), gAmb); };
    if ((lugar === 'campo' || lugar === 'rio') && r < .022) pío(al(2300, 3400), al(2600, 4200), 2 + Math.floor(al(0, 4)), .035); else if (lugar === 'noche' && r < .07) for (let i = 0; i < 4; i++) tono('sine', 4300, 4250, .03, .018, ya + i * .045, gAmb);
    else if (lugar === 'fuego' && r < .3) ruido(al(1500, 4200), .025, al(.1, .4), ya, gAmb); else if (lugar === 'cueva' && r < .025) { const f = al(900, 1700); tono('sine', f, f * 1.5, .09, .08, ya, gAmb); tono('sine', f, f * 1.5, .09, .03, ya + .28, gAmb); } else if (lugar === 'hondo' && r < .1) tono('sine', al(240, 420), al(600, 900), .1, .06, ya, gAmb);
  }
  const FX = { viento: () => ruido(620, .9, .16),
    moneda: () => { tono('sine', 1180, 1180, .07, .07); tono('sine', 1580, 1580, .16, .07, ac.currentTime + .06); },
    jadeo: () => { ruido(1100, .22, .045); ruido(700, .3, .035, ac.currentTime + .34); },
    piedra: () => { ruido(260, .25, .8); tono('sine', 140, 50, .3, .4); }, halcon: () => { tono('sawtooth', 1500, 900, .35, .07); ruido(1800, .3, .15); }, crece: () => { tono('sawtooth', 60, 240, .7, .2); tono('sine', 110, 440, .7, .2); },
    salto: () => tono('triangle', 260, 520, .13, .16), nube: () => { ruido(900, .3, .2); tono('sine', 420, 900, .25, .1); },
    aire: () => ruido(1500, .12, .2), golpe: () => { ruido(500, .12, .6); tono('square', 190, 70, .1, .16); },
    hueso: () => { ruido(1900, .1, .5); tono('triangle', 700, 180, .14, .2); }, baston: () => { tono('sawtooth', 180, 900, .22, .12); ruido(2600, .2, .25); },
    mirada: () => { tono('sine', 660, 1320, .5, .14); tono('sine', 990, 1980, .5, .08); }, dano: () => tono('sawtooth', 300, 80, .25, .2),
    cura: () => [523, 659, 784].forEach((f, i) => tono('sine', f, f, .25, .14, ac.currentTime + i * .08)), sutra: () => [880, 830, 784].forEach((f, i) => tono('sine', f, f * .98, .7, .16, ac.currentTime + i * .16)),
    gong: () => { tono('sine', 110, 100, 1.8, .4); tono('sine', 277, 262, 1.4, .16); tono('sine', 433, 420, .9, .08); }, letra: () => tono('triangle', 420, 400, .03, .04),
  };
  const AVISOS = new Set(['moneda', 'letra', 'cura', 'sutra']), nivel = () => mudo ? 0 : .6 * gana('total');
  return {
    inicia() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sal = ac.createGain(); sal.gain.value = nivel(); const tope = ac.createDynamicsCompressor(); tope.threshold.value = -4; tope.knee.value = 2; tope.ratio.value = 16; tope.attack.value = .002; tope.release.value = .12; sal.connect(tope).connect(ac.destination); gFx = ac.createGain(); gAvi = ac.createGain(); gAmb = ac.createGain(); for (const [g, k] of [[gFx, 'efectos'], [gAvi, 'avisos'], [gAmb, 'ambiente']]) { g.gain.value = gana(k); g.connect(sal); } destino = gFx; sala(); reloj = setInterval(() => { compas(); ambienta(); }, 100); trae(3); } ac.resume().catch(() => { }); } catch (e) { ac = null; } },
    fx(n) { if (ac && !mudo) try { destino = AVISOS.has(n) ? gAvi : gFx; FX[n](); } catch (e) { } },
    ambiente(l) { lugar = l; },
    volumen(k, v) { voles[k] = v; if (!ac) return; const g = { total: sal, musica: gMus, efectos: gFx, avisos: gAvi, ambiente: gAmb }[k]; g.gain.setTargetAtTime(k === 'total' ? nivel() : gana(k), ac.currentTime, .04); },
    prueba(k) { this.fx({ total: 'gong', efectos: 'hueso', avisos: 'moneda' }[k] || 'nada'); }, // un ejemplo al mover cada volumen
    // tema, si el jefe está furioso (más rápido y con más percusión) y si hay un diálogo (más bajo)
    musica(m, f = false, d = false) { furia = f; if (m !== pedido) { pedido = m; nombre = m; if (tema && ac) sig = Math.min(sig, ac.currentTime); if (!tema) sig = 0; } if (ac && d !== bajito) { bajito = d; general.gain.setTargetAtTime(d ? .55 : 1.1, ac.currentTime, .2); } },
    get suena() { return nombre; },
    pausa(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => { }); },
    async graba(m, seg, f = false) { // compone un tema fuera de línea, para comprobarlo
      await Banda.baja(); await Banda.prepara(); const v = [ac, sal, mus, eco, general, gMus, nombre, tema, furia, vol, sitio]; for (const k in bufs) delete bufs[k]; ac = new OfflineAudioContext(2, 44100 * seg, 44100); ruidoB = null; sal = ac.createGain(); sal.gain.value = .6; sal.connect(ac.destination); vol = []; sitio = {}; tema = null; sala(); nombre = m; furia = f; pon(); while (tema && sig < seg) nota();
      const r = ac.startRendering(); [ac, sal, mus, eco, general, gMus, nombre, tema, furia, vol, sitio] = v; ruidoB = null; for (const k in bufs) delete bufs[k]; return r;
    },
    mudo(v) { if (v != null) { mudo = v; if (ac) sal.gain.setTargetAtTime(nivel(), ac.currentTime, .02); } return mudo; },
  };
})();
