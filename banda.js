// La banda: grabaciones de instrumentos reales (sonidos/*.mp3) y cómo toca cada uno.
// Cada mp3 lleva todas las notas de un instrumento seguidas; BANCO dice [inicio, duración, nota MIDI o tipo de golpe].
const BANCO = {
  erhuc: [[0.1,0.7,61.83],[0.86,0.7,65.05],[1.62,0.7,68.16],[2.3799,0.7,71.09],[3.1399,0.7,74.0],[3.8999,0.7,77.14],[4.6599,0.695,81.39]],
  erhu: [[0.1,3.3,61.83],[3.46,2.872,65.11],[6.3922,2.734,68.09],[9.1858,2.504,71.04],[11.75,2.549,74.11],[14.3591,2.113,77.12],[16.5323,2.506,79.04]],
  guzheng: [[0.1,3.0,38],[3.16,2.976,43],[6.196,3.0,45],[9.256,3.0,50],[12.316,3.0,53.09],[15.376,3.0,57.0],[18.436,3.0,61.98],[21.496,3.0,66.98],[24.556,3.0,74.08],[27.616,3.0,78.7],[30.676,3.0,86]],
  gliss: [[0.1,3.5,0],[3.66,3.5,0],[7.22,3.5,0]],
  trem: [[0.1,2.6,51.02],[2.76,2.6,56.12],[5.42,2.6,58.94],[8.08,2.6,63.2],[10.74,2.6,67.84],[13.4,2.6,70.93],[16.06,2.6,77.9],[18.72,2.6,82.9]],
  xiao: [[0.1,3.3,53.11],[3.46,3.3,55.0],[6.82,3.3,60.05],[10.18,3.3,64.05],[13.54,3.3,69.04],[16.9,3.3,72.0],[20.26,3.3,76.01],[23.62,3.3,81.04],[26.98,3.3,83.97]],
  dizi: [[0.1,3.2,64.01],[3.36,3.2,69.01],[6.62,3.2,72.01],[9.88,3.2,76.01],[13.14,3.2,81.01],[16.4,3.2,83.97],[19.66,3.2,88.01]],
  suona: [[0.1,3.0,62.02],[3.16,3.0,65.01],[6.22,3.0,70],[9.28,3.0,74.01],[12.34,3.0,77.0],[15.4,3.0,81.97],[18.46,3.0,85.9],[21.52,3.0,88.96]],
  spic: [[0.1,0.6,36.06],[0.76,0.6,39.97],[1.42,0.6,42.99],[2.08,0.6,47.1],[2.74,0.6,50.01],[3.4,0.6,53.02],[4.06,0.6,57.05],[4.72,0.6,60.14]],
  chelo: [[0.1,3.5,36.0],[3.66,3.5,39.96],[7.22,3.5,42.99],[10.78,3.5,47.0],[14.34,3.5,50.0],[17.9,3.5,53.02],[21.46,3.5,56.98],[25.02,3.5,59.97],[28.58,3.5,64.0],[32.14,3.5,66.99]],
  violin: [[0.1,3.5,55.0],[3.66,3.5,58.99],[7.22,3.5,62.0],[10.78,3.5,66.0],[14.34,3.5,69.0],[17.9,3.5,72.01],[21.46,3.5,76.01],[25.02,3.5,78.99],[28.58,3.5,83.01]],
  tremolo: [[0.1,3.4,54.96],[3.56,3.4,59.07],[7.02,3.4,61.98],[10.48,3.4,69.0],[13.94,3.4,72.03],[17.4,3.4,76.01],[20.86,3.4,78.99]],
  bajo: [[0.1,3.5,30.96],[3.66,3.5,34.01],[7.22,3.5,36.01],[10.78,3.5,40.0],[14.34,3.5,41.99],[17.9,3.5,49.02]],
  trompa: [[0.1,3.3,35.94],[3.46,3.3,39.02],[6.82,3.3,42.94],[10.18,3.3,45.98],[13.54,3.3,49.98],[16.9,3.3,52.94],[20.26,3.3,56.97],[23.62,3.3,59.97]],
  trombon: [[0.1,2.6,39.0],[2.76,2.6,41.0],[5.42,2.6,46.0],[8.08,2.6,50.0],[10.74,2.6,53.0],[13.4,2.6,60.0]],
  timbal: [[0.1,2.0,29.75],[2.16,2.0,34.48],[4.22,2.0,37.34],[6.28,2.0,39.81],[8.34,2.0,41.98]],
  campana: [[0.1,4.0,60],[4.16,4.0,63.86],[8.22,4.0,67.78],[12.28,4.0,72]],
  coro: [[0.1,3.126,49.6],[3.2864,3.126,54.67],[6.4722,3.122,59.85],[9.6542,3.125,64.89],[12.8396,3.123,69.09],[16.0223,3.125,73.73]],
  golpes: [[0.1,1.478,"D"],[1.6377,1.541,"D"],[3.2384,1.03,"d"],[4.3289,0.861,"d"],[5.2499,1.224,"d"],[6.5334,1.388,"p"],[7.9813,1.0,"l"],[9.0413,1.0,"l"],[10.1013,0.8,"t"],[10.9613,0.8,"t"],[11.8213,0.8,"t"],[12.6813,0.5,"s"],[13.2413,0.5,"s"],[13.8013,1.0,"k"],[14.8613,0.3,"w"],[15.2213,0.3,"w"],[15.5813,0.6,"o"],[16.2413,0.6,"o"],[16.9013,2.8,"C"],[19.7613,0.9,"c"],[20.7213,0.9,"c"],[21.6813,5.5,"G"],[27.2413,4.0,"g"],[31.3013,3.2,"R"],[34.5613,2.998,"n"],[37.6196,1.269,"n"],[38.9483,3.0,"b"]],
};

// volumen, posición (izquierda-derecha), reverberación y ecualización [tipo, frecuencia, dB]
const MEZCLA = {
  erhu: [.8, -.12, .4, 'peaking', 3200, -3], erhuc: [.6, -.12, .3], dizi: [.72, .22, .5, 'highshelf', 3500, 4], xiao: [.95, .12, .6], suona: [.56, .1, .4, 'highshelf', 5000, -4],
  guzheng: [.85, -.3, .35], trem: [.5, -.3, .4], gliss: [.4, -.25, .5], chelo: [.5, .3, .35], spic: [.75, .25, .22], violin: [.4, -.35, .45, 'highshelf', 6000, -3], tremolo: [.3, -.2, .5],
  bajo: [.6, .08, .15], trompa: [.5, -.22, .55], trombon: [.36, .32, .4], coro: [.42, 0, .7], timbal: [.6, .1, .35], campana: [.3, .35, .7], golpes: [.8, 0, .28],
};
const Banda = (() => {
  let ac, eco, pistas = {}, salida = null, vez = 0;
  const bytes = {}, bufs = {}, desf = {};
  let cargada = false;
  const az = (a, b) => a + Math.random() * (b - a), hz2 = s => 2 ** (s / 12);
  function baja() { for (const k in BANCO) bytes[k] = bytes[k] || fetch('sonidos/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete bytes[k]; throw e; }); return Promise.all(Object.values(bytes)); }
  async function prepara() { // descodifica una sola vez, a 32 kHz para gastar poca memoria
    await Promise.all(Object.keys(BANCO).map(async k => {
      if (bufs[k]) return; const b = await new OfflineAudioContext(1, 1, 32000).decodeAudioData((await bytes[k]).slice(0)), d = b.getChannelData(0); let i = 0; while (i < 9600 && Math.abs(d[i]) < .3) i++; // un chasquido al principio marca el cero exacto
      desf[k] = i < 9600 ? i / b.sampleRate : 0; bufs[k] = b;
    })); cargada = true;
  }
  function pista(k) { // canal de mezcla de cada instrumento
    if (pistas[k]) return pistas[k]; const [v, pan, e, tipo, f, db] = MEZCLA[k], g = ac.createGain(), s = ac.createGain(); let u = g; g.gain.value = v; s.gain.value = e;
    if (tipo) { const q = ac.createBiquadFilter(); q.type = tipo; q.frequency.value = f; q.gain.value = db; u.connect(q); u = q; } if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; u.connect(p); u = p; }
    u.connect(salida.seco); u.connect(s).connect(salida.eco); return pistas[k] = g;
  }
  // Toca la grabación más cercana a la nota. des: desde cuántos semitonos se desliza; at/rel: ataque y caída; punteo: suena libre
  function toca(k, n, t, d, v, { at = .03, rel = .15, des = 0, punteo = false, vib = 0, ini = 0 } = {}) {
    let m = null, mejor = 99; for (const s of BANCO[k]) { const x = Math.abs(s[2] - n); if (x < mejor) { mejor = x; m = s; } }
    const r = hz2(n - m[2]), largo = m[1] / r - ini, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[k];
    if (!punteo && d > largo - .3) { toca(k, n, t, largo - .5, v, { at, rel: .45, des, ini }); return toca(k, n, t + largo - .6, d - largo + .6, v, { at: .4, rel, ini: .5 }); } // nota más larga que la grabación: se enlazan dos
    const fin = punteo ? Math.min(largo, d + .9) : Math.min(largo, d + rel); s.playbackRate.setValueAtTime(r * hz2(-des), t); if (des) s.playbackRate.exponentialRampToValueAtTime(r, t + .09);
    if (vib && d > .5) for (let i = 1; i < 9; i++) s.playbackRate.linearRampToValueAtTime(r * hz2(i % 2 ? vib : 0), t + .22 + i * .085); // el dedo que aprieta la cuerda del guzheng
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (punteo ? .004 : Math.min(at, d * .5))); g.gain.setValueAtTime(v, t + Math.max(fin - (punteo ? .5 : rel), punteo ? .01 : Math.min(at, d * .5))); g.gain.linearRampToValueAtTime(0, t + fin);
    s.connect(g).connect(pista(k)); s.start(t, desf[k] + m[0] + ini * r, fin * r + .02); s.stop(t + fin + .03);
  }
  function golpe(k, t, v) { const o = BANCO.golpes.filter(s => s[2] === k); if (!o.length) return; const m = o[vez++ % o.length], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs.golpes; s.playbackRate.value = az(.98, 1.02); g.gain.value = v * NIVEL[k]; s.connect(g).connect(pista('golpes')); s.start(t, desf.golpes + m[0], m[1]); }
  const NIVEL = { D: 1, d: .7, p: .8, l: .55, t: .42, s: .32, k: .3, w: .3, o: .5, C: .4, c: .26, G: .5, g: .4, R: .4, n: .3, b: .25 };
  // Solistas: cada uno con sus adornos. a = nota anterior si va ligada, b = grado vecino de la escala por debajo
  const SOLO = {
    erhu: (n, t, d, v, a, b) => d < .24 ? toca('erhuc', n, t, d, v) : toca('erhu', n, t, d, v, { at: a ? .05 : .09, rel: .16, des: a && Math.abs(n - a) < 6 ? n - a : d > .6 ? n - b : 0 }),
    dizi: (n, t, d, v, a, b, s) => { if (d > .5) { toca('dizi', s + 12, t, .06, v * .7, { at: .01, rel: .03 }); t += .065; d -= .065; } toca('dizi', n + 12, t, d, v, { at: .025, rel: .1, ini: .03 }); },
    xiao: (n, t, d, v, a, b) => toca('xiao', n, t, d, v, { at: .1, rel: .25, des: d > .8 ? (n - b) * .5 : 0 }),
    suona: (n, t, d, v, a, b) => { if (d > .4) { toca('suona', b, t, .07, v * .8, { at: .01, rel: .03 }); t += .07; d -= .07; } toca('suona', n, t, d * .96, v, { at: .02, rel: .08 }); },
    guzheng: (n, t, d, v, a, b, s, fuerte) => { if (d > 1.1) toca('trem', n, t, d * .9, v * .9, { at: .06, rel: .3 }); toca('guzheng', n, t, d + .6, v * .85, { punteo: true, vib: d > .5 ? .45 : 0 }); if (fuerte) toca('guzheng', n - 12, t + .012, d + .8, v * .7, { punteo: true }); },
    violin: (n, t, d, v) => { toca('violin', n, t, d, v * 1.4, { at: .07, rel: .2 }); toca('violin', n + 12, t, d, v * .7, { at: .08, rel: .2 }); },
    trompa: (n, t, d, v) => toca('trompa', n - 12, t, d, v * 1.25, { at: .05, rel: .2 }), chelo: (n, t, d, v, a) => toca('chelo', n - 12, t, d, v * 1.7, { at: .07, rel: .2, des: a && Math.abs(n - a) < 4 ? n - a : 0 }),
  };
  const dobla = (n, lo) => { while (n < lo) n += 12; while (n >= lo + 12) n -= 12; return n; };
  // Escribe un compás del tema T en el instante t. S = sección ya leída, b = compás dentro de ella
  function compas(T, S, b, t, furia, sigue) {
    const E = ESCALAS[T.esc], c = T.c || 8, p = T.p * (furia ? .92 : 1), gr = n => T.ton + 12 * Math.floor(n / 5) + E[(n % 5 + 5) % 5], m = S.mel, N = m.length, L = S.capas, fin = b === N / c - 1, r = +S.bajos[b], R = gr(r), dur = c * p;
    const en = x => E.includes(((x - T.ton) % 12 + 12) % 12), quinta = en(R + 7) ? 7 : en(R + 8) ? 8 : 5, tercera = en(R + 3) ? 3 : en(R + 4) ? 4 : 12, nv = L.has('b3') ? 3 : L.has('b2') ? furia ? 3 : 2 : L.has('b1') ? furia ? 2 : 1 : 0, fuerza = [.68, .8, .95, 1.1][nv], arco = fuerza * (.8 + .2 * Math.sin(Math.PI * (b + .5) / (N / c))), canto = 1.3 + nv * .12, nota = i => m[i] === undefined || m[i] === '.' || m[i] === '-' ? -1 : parseInt(m[i], 16);
    const largo = i => { let l = 1; while (m[i + l] === '-') l++; return l; };
    for (let i = b * c; i < (b + 1) * c; i++) {
      const g = nota(i); if (g < 0) continue; const l = largo(i), n = gr(g), j = i % c, ti = t + j * p + az(0, .012), v = canto * arco * (j === 0 ? 1 : j % (c === 6 ? 3 : 4) === 0 ? .93 : .84) * az(.95, 1.03); let q = i - 1; while (q >= 0 && m[q] === '-') q--; const ant = nota(q);
      S.solo.forEach((s, k) => SOLO[s](n, ti + k * .008, l * p * .98, v * (k ? .72 : 1), ant >= 0 ? gr(ant) : 0, gr(g - 1), gr(g + 1), j === 0));
      if (L.has('canon')) SOLO.xiao(n, ti + c / 2 * p, l * p * .9, v * .6, 0, gr(g - 1));
      if (L.has('adorno') && l >= 4) { const sg = nota(i + l), h = sg < 0 ? g : sg, baja_ = h < g ? 1 : -1; [3, 2, 1].forEach((x, k) => toca('guzheng', gr(h + baja_ * x), t + (j + l - 1.5 + k * .5) * p, .3, .42 + k * .06, { punteo: true })); } // carrerilla del guzheng hacia la nota siguiente
    }
    if (L.has('bajo')) { toca('bajo', dobla(R, 31), t, dur, .9 * arco, { at: .1, rel: .3 }); toca('chelo', dobla(R, 38), t, dur, .62 * arco, { at: .14, rel: .35 }); }
    if (L.has('cuerdas')) { toca('chelo', dobla(R + quinta, 50), t, dur, .55 * arco, { at: .25, rel: .4 }); toca('violin', dobla(R + tercera, 58), t, dur, .6 * arco, { at: .25, rel: .4 }); toca('violin', dobla(R + quinta, 62), t, dur, .5 * arco, { at: .3, rel: .4 }); }
    if (L.has('tremolo')) { toca('tremolo', dobla(R, 60), t, dur, .7 * arco, { at: .3, rel: .4 }); toca('tremolo', dobla(R + tercera, 67), t, dur, .5 * arco, { at: .3, rel: .4 }); }
    if (L.has('coro')) { toca('coro', dobla(R, 50), t, dur, .8 * arco, { at: .35, rel: .5 }); toca('coro', dobla(R + quinta, 57), t, dur, .7 * arco, { at: .35, rel: .5 }); toca('coro', dobla(R + tercera, 62), t, dur, .5 * arco, { at: .4, rel: .5 }); }
    if (L.has('metal')) { toca('trompa', dobla(R, 43), t, dur * .8, .8 * arco, { at: .05, rel: .3 }); toca('trompa', dobla(R + quinta, 50), t, dur * .8, .65 * arco, { at: .05, rel: .3 }); toca('trombon', dobla(R, 38), t, dur * .4, .8 * arco, { at: .03, rel: .2 }); if (furia) toca('trombon', dobla(R, 38), t + dur * .5, dur * .3, .8, { at: .03, rel: .15 }); }
    if (L.has('campana') && b % 2 === 0) toca('campana', dobla(R, 60), t, 3, .8, { punteo: true });
    if (L.has('gliss') && fin) { const s = ac.createBufferSource(), x = BANCO.gliss[1], g = ac.createGain(); s.buffer = bufs.gliss; let k = (T.ton + { yu: 3, shang: 10, zhi: 5, gong: 0, jiao: 8 }[T.esc] - 11) % 12; if (k > 6) k -= 12; if (k < -6) k += 12; s.playbackRate.value = hz2(k); g.gain.value = .9; s.connect(g).connect(pista('gliss')); s.start(t + dur * .45, desf.gliss + x[0], x[1]); }
    for (let j = 0; j < c; j++) {
      const u = t + j * p, f = j === 0 ? 1 : j % 2 ? .66 : .84;
      if (L.has('arpa')) { const a = parseInt(T.arp[j], 16); if (a >= 0) toca('guzheng', gr(r + a), u + az(0, .015), .5, .5 * fuerza * f * az(.9, 1.08), { punteo: true }); }
      if (L.has('ost')) { const a = parseInt(T.os[j], 16); if (a >= 0) toca('spic', dobla(gr(r), 38) + gr(r + a) - gr(r), u + az(0, .008), .4, .72 * fuerza * f * az(.92, 1.06), { punteo: true }); }
    }
    if (nv) for (const f of BATERIA[T.bat][nv - 1]) for (let j = 0; j < c; j++) { const x = f[(b * c + j) % f.length]; if (x !== '.') golpe(x, t + j * p + az(0, .008), fuerza * (j === 0 ? 1 : j % 2 ? .72 : .86) * az(.93, 1.05)); }
    if (b === 0 && nv > 1) golpe(nv === 3 ? 'C' : 'g', t, .9); if (b === 0 && nv === 3) toca('timbal', dobla(R, 30), t, 2, 1, { punteo: true });
    if (fin && nv > 1) for (let k = 0; k < 6; k++) golpe(k < 3 ? 'l' : 't', t + (c - 3 + k * .5) * p, .6 + k * .09); // redoble al cerrar la frase
    if (fin && sigue && sigue.capas.has('b3')) golpe('R', t + Math.max(0, dur - 1.9), .9);
    return dur;
  }
  const lee = (T, s) => { const [f, solo, ...c] = s.split(' '); return { mel: T[f][0].replaceAll(' ', ''), bajos: T[f][1], solo: solo.split('+'), capas: new Set(c) }; };
  return {
    baja, prepara, compas, lee, get lista() { return cargada; }, conecta(a, e) { ac = a; eco = e; pistas = {}; salida = null; },
    canal(general, filtro) { const seco = ac.createGain(); const ec = ac.createGain(); let u = seco, w = ec; if (filtro) { const a = ac.createBiquadFilter(), b = ac.createBiquadFilter(); a.type = b.type = 'lowpass'; a.frequency.value = b.frequency.value = filtro; seco.connect(a); ec.connect(b); u = a; w = b; } u.connect(general); w.connect(eco); salida = { seco, eco: ec, ganancias: [seco, ec] }; pistas = {}; return salida; },
    prueba: { toca: (...a) => toca(...a), SOLO, pista },
  };
})();
