// Partituras. Cada tema tiene su modo, su tónica, su pulso, sus frases y su orquestación.
// Frase: [melodía, bajos]. En la melodía cada signo es un paso: cifra = grado de la escala (a = 10, b = 11…), "-" alarga, "." calla. Bajos: un grado por compás.
// forma: "frase solistas capas…". Capas: bajo, cuerdas, tremolo, coro, metal, arpa (guzheng), ost (cuerda corta), campana, adorno, canon, gliss, b1-b3 (percusión).
// c = pasos por compás (8, o 6 en los temas ternarios). Los cinco modos son los de la música tradicional china.
const ESCALAS = { yu: [0, 3, 5, 7, 10], shang: [0, 2, 5, 7, 10], zhi: [0, 2, 5, 7, 9], jiao: [0, 3, 5, 8, 10], gong: [0, 2, 4, 7, 9], mayor: [0, 2, 4, 7, 9] };
// Percusión, de menos a más. D tambor grande, d con la mano, p suave, l y t tambores medios, s aro, k baqueta, w madera, o tronco hueco, C y c platillos, n campanillas
const BATERIA = {
  viaje: [['p.......p.....d.'], ['D..d..d.D..d.dd.', '..s...s...s...s.'], ['D..D..d.D..D.dd.', '..l.l..t..l.l.tt', 'k.k.k.k.k.k.k.k.']],
  guerra: [['D...d...D...d.d.'], ['D..d..d.D..d.dd.', '..l...l...l..l.l'], ['D..DD.d.D.DD.ddd', '..l..l.l..l.l.tt', 'k.kkk.kkk.kkk.kk', '....c.......c...']],
  ritual: [['p...............', '..........d.....', 'n...............'], ['D.....d.....d...', '....s.......s...'], ['D...d.d.D...d.dd', '..l...l...l...l.']],
  cueva: [['w..o..w.w..o.ow.', 'p...............'], ['D..o..d.D..o.dd.', 'w.w.ww.ww.w.ww.w'], ['D..Dd.d.D..D.ddd', 'w.w.ww.ww.w.ww.w', '....c.......c...']],
  danza: [['p..w.w', '....d.'], ['D..d.d', 'w.ww.w'], ['D.dD.d', 'l.tl.t', 'w.ww.w']],
  aguijon: [['D..d..'], ['D..d.dD.dd.d', 'w.ww.ww.ww.w'], ['D..D.dD.DD.d', 'k.kk.kk.kk.k', '...c.....c..', '..l..l..l.tt']],
};
const TEMAS = {
  titulo: { esc: 'yu', ton: 50, p: .27, bat: 'viaje', arp: '02353532', os: '0.00.0.0',
    A: ['5-78a--- 9-8-7--- 8-7-5-4- 5------- 5-78a--- c-b-a--- 9-a-8-7- 8-------', '04200213'], B: ['d--cb-a- b--a9--- a--98-7- 8------- d--cb-a- b-c-d--- c-b-a-9- a-------', '01230140'],
    forma: ['A xiao bajo coro arpa', 'A erhu bajo cuerdas arpa b1 adorno gliss', 'B dizi+violin bajo cuerdas ost metal b2 adorno', 'A trompa+erhu bajo coro ost b2 gliss', 'B suona+violin bajo coro cuerdas ost metal b3', 'A guzheng bajo'] },
  // ---- Un tema por nivel ----
  n0: { esc: 'yu', ton: 52, p: .29, bat: 'viaje', arp: '0.2.3.2.', os: '0..0..0.', // La Colina del Tigre Blanco: niebla y camino
    A: ['5--78--- 9-8-7--- 5--75-4- 5------- 5--78--- 9-a-b--- a-9-8-7- 8-------', '04200123'], B: ['c-b-a--- a-9-8--- 9-8-7-5- 7------- c-b-a-c- d---c-b- a---9-8- a-------', '20422030'],
    forma: ['A guzheng bajo', 'A xiao bajo arpa coro', 'B erhu bajo cuerdas arpa b1 adorno', 'A dizi+erhu bajo cuerdas ost b2 gliss', 'B violin+trompa bajo cuerdas coro ost metal b2', 'A guzheng bajo coro'] },
  n1: { esc: 'shang', ton: 50, p: .3, c: 6, bat: 'danza', arp: '035353', os: '0.0.0.', // El Río que Llega al Cielo: nieve y hielo
    A: ['8---7- 8-9-a- b----- a----- 9---8- 7-6-7- 8----- ------', '04304233'], B: ['d---c- b-a-b- c----- a----- b---a- 9-8-7- 8---7- 5-----', '03423420'],
    forma: ['A xiao bajo coro arpa', 'B xiao bajo coro arpa campana', 'A erhu bajo cuerdas arpa adorno', 'B erhu+dizi bajo cuerdas arpa b1 gliss', 'A guzheng bajo tremolo', 'B violin bajo coro cuerdas arpa b1'] },
  n2: { esc: 'jiao', ton: 50, p: .2, bat: 'guerra', arp: '0..0.3.2', os: '0.000.00', // La Montaña de las Llamas: marcha sobre brasas
    A: ['5.5-6-7- 8---7-6- 7.7-6-5- 6-5-4--- 5.5-6-7- 8---9-a- 9-8-7-6- 5-------', '03210340'], B: ['a-a-b-a- 9---8--- 9-9-a-9- 8---7--- a-a-b-c- d---c-b- a-9-8-9- a-------', '03420340'],
    forma: ['A guzheng bajo b1', 'A suona bajo cuerdas ost b2', 'B erhu bajo cuerdas ost b2 adorno', 'A suona+trompa bajo metal ost b3 gliss', 'B violin+dizi bajo coro ost b3', 'A chelo bajo tremolo b1'] },
  n3: { esc: 'jiao', ton: 48, p: .33, bat: 'cueva', arp: '0.3.5.3.', os: '0...0...', // La Cueva de la Seda: algo se mueve en la oscuridad
    A: ['5---6--- 5---4--- 5---7-6- 5------- 8---7--- 6---7-5- 4---6--- 5-------', '04203140'], B: ['..9-8-7- 8------- ..8-7-6- 7------- ..a-9-8- 9---8--- 7-6-5-4- 5-------', '33123420'],
    forma: ['A guzheng tremolo', 'A xiao tremolo bajo arpa', 'B erhu tremolo bajo b1 adorno', 'A chelo tremolo bajo coro arpa b1', 'B erhu+xiao cuerdas bajo arpa b1 gliss'] },
  n4: { esc: 'shang', ton: 52, p: .235, c: 6, bat: 'danza', arp: '023532', os: '0.00.0', // El Reino de las Mujeres: danza de corte, con nostalgia
    A: ['8-a-b- a---8- 7-8-a- 8----- 6-7-8- 7---6- 5-6-8- 7-----', '03234202'], B: ['c---b- a-b-c- d----- b----- c-b-a- 9---8- 7-8-9- a-----', '42342420'],
    forma: ['A dizi bajo arpa', 'B dizi bajo arpa cuerdas b1', 'A erhu bajo arpa cuerdas b1 adorno', 'B guzheng bajo arpa coro', 'A xiao+guzheng bajo arpa b1', 'B erhu+dizi bajo arpa cuerdas b2 gliss'] },
  n5: { esc: 'yu', ton: 53, p: .22, bat: 'cueva', arp: '0.3.2.3.', os: '0..0..0.', // La Cueva del Loto: de puntillas entre tesoros robados
    A: ['5.7.8.7. 5-..4.5. 7.8.9.8. 7-....5. 8.9.a.9. 8-..7.8. 9-8-7-5- 7-5-....', '00223340'], B: ['a---9-8- 9---8--- 7.7.8.9. 8------- a---b-a- c---b--- a.9.8.7. 5-------', '04231240'],
    forma: ['A guzheng bajo b1', 'A guzheng+xiao bajo arpa b1', 'B erhu bajo cuerdas b1 adorno', 'A dizi bajo ost b2', 'B suona bajo cuerdas ost b2 gliss', 'A chelo+guzheng bajo tremolo b1'] },
  n6: { esc: 'yu', ton: 48, p: .34, bat: 'ritual', arp: '0235.532', os: '0...0...', filtro: 3200, // El Río de Aguas Negras: el fondo del río
    A: ['5------- 8---7--- 9-----8- 7------- 5---7--- 8---a--- 9---8-7- 8-------', '03422043'], B: ['a---c-b- a------- 9---a-9- 8------- c---b-a- 9---7--- 8-9-8-7- 5-------', '20402430'],
    forma: ['A xiao coro bajo', 'A erhu coro bajo arpa', 'B xiao+chelo coro bajo arpa campana', 'A violin coro bajo arpa b1', 'B trompa coro cuerdas bajo arpa b1 adorno'] },
  n7: { esc: 'yu', ton: 52, p: .19, bat: 'guerra', arp: '0.2.3.5.', os: '0.00.000', // Tumulto en el Cielo: Wukong contra todo el ejército celeste
    A: ['5--55-78 a---8--- 9--98-7- 8------- 5--55-78 a---b-a- c--ba-9- a-------', '00430120'], B: ['d---c-b- c---a--- b---a-9- a---8--- d---c-b- c---d-e- d-c-b-a- a-------', '02101230'],
    forma: ['A trompa bajo ost b1', 'A suona bajo ost cuerdas b2 metal gliss', 'B violin bajo coro cuerdas ost b3 metal', 'A dizi+guzheng bajo ost b2', 'B suona+violin bajo coro ost metal b3 gliss', 'A trompa+chelo bajo tremolo b1'] },
  n8: { esc: 'zhi', ton: 50, p: .32, bat: 'ritual', arp: '02357532', os: '0...0...', // El Monte del Espíritu: el final del camino
    A: ['5---7--- 8---9-8- a------- 8------- 9---a--- b---a-9- 8---7-6- 7-------', '23202132'], B: ['c---b-a- b---a--- 9-a-b--- a------- c---d--- b---a-9- 8-9-a-8- 7-------', '21102102'],
    forma: ['A xiao coro bajo campana', 'A guzheng coro bajo arpa', 'B erhu cuerdas bajo arpa coro adorno', 'A violin+trompa cuerdas coro bajo b1', 'B violin+dizi cuerdas coro bajo arpa metal b2 gliss', 'A xiao coro bajo campana'] },
  // ---- Prólogo: cómo se forma el grupo ----
  n9: { esc: 'zhi', ton: 52, p: .21, bat: 'viaje', arp: '0.2.3.5.', os: '0..0.0..', // La Montaña de las Flores y las Frutas: monos, cascadas y orgullo
    A: ['5-7-8--- a-8-7-5- 7-8-9-8- 7------- a-b-a--- 8-7-8-a- 9-8-7-6- 5-------', '02320210'], B: ['c---b-a- b-a-8--- a-8-7-8- a------- c-d-c--- b---a-8- 7-8-9-7- 5-------', '20302010'],
    forma: ['A guzheng bajo b1', 'A dizi bajo arpa b1', 'B dizi+erhu bajo cuerdas arpa b2 adorno', 'A guzheng+xiao bajo ost b1', 'B violin+trompa bajo cuerdas ost b2 gliss', 'A dizi+guzheng bajo arpa ost b2'] },
  n10: { esc: 'shang', ton: 48, p: .27, bat: 'ritual', arp: '0.3.5.3.', os: '0...0.0.', // La Montaña de los Cinco Elementos: quinientos años de peso
    A: ['5-----7- 8------- 7---6-5- 6------- 8-----a- b---a--- 9---8-7- 8-------', '03213423'], B: ['d---c-b- a---b--- c---b-a- 9------- a---b-a- 8---7--- 6-7-8-7- 5-------', '31240310'],
    forma: ['A chelo bajo tremolo', 'A trompa+chelo bajo coro b1', 'B erhu bajo cuerdas arpa b1 adorno', 'A suona+trompa bajo coro ost metal b2 gliss', 'B violin+erhu bajo cuerdas coro ost b2', 'A guzheng bajo coro'] },
  n11: { esc: 'jiao', ton: 52, p: .3, bat: 'ritual', arp: '0353.353', os: '0...0...', // El Arroyo del Águila: agua helada y algo debajo
    A: ['a---9-8- 7------- 8---7-5- 6------- 8---a--- b---a-9- 8-7-6-7- 5-------', '02314320'], B: ['c---d--- c---b-a- 9---a-b- a------- 9-8-7--- 8---a--- 9---8-7- 8-------', '03402143'],
    forma: ['A xiao bajo arpa', 'A xiao+erhu bajo arpa coro', 'B dizi bajo cuerdas arpa b1 adorno', 'A violin bajo tremolo arpa b1', 'B erhu+trompa bajo coro cuerdas ost b2 gliss', 'A guzheng coro bajo campana'] },
  n12: { esc: 'gong', ton: 50, p: .2, c: 6, bat: 'danza', arp: '024242', os: '0.0.00', // La Aldea de Gao: una boda que huele a chamusquina
    A: ['7.7-8- 9-8-7- 5.5-7- 8----- a.a-9- 8-7-8- 9-7-5- 7-----', '02031042'], B: ['c-b-a- b-a-9- a-9-8- 9----- c.c-d- c-b-a- 9-8-7- 5-----', '20314020'],
    forma: ['A guzheng bajo b1', 'A suona bajo ost b1', 'B dizi+guzheng bajo arpa b2', 'A chelo+xiao bajo tremolo b1', 'B suona+erhu bajo cuerdas ost b2 adorno gliss', 'A dizi bajo arpa b1'] },
  n13: { esc: 'yu', ton: 50, p: .31, bat: 'cueva', arp: '0..3.5..', os: '0..0....', // El Río de Arenas Movedizas: calor, viento y huesos
    A: ['5---8--- 7-8-7-5- 4---5--- -------- 8---a--- 9-a-9-7- 8---7-5- 5-------', '03430240'], B: ['d-----c- a---b--- a-9-7--- 8------- c---a-9- 7---8--- 7-5-4--- 5-------', '20413240'],
    forma: ['A xiao bajo', 'A erhu bajo arpa b1', 'B suona bajo coro b1', 'A chelo+guzheng bajo tremolo b1', 'B erhu+violin bajo cuerdas coro arpa b2 adorno', 'A guzheng+xiao bajo coro b1'] },
  // ---- Encuentros y combates ----
  sospecha: { esc: 'jiao', ton: 48, p: .3, bat: 'ritual', arp: '0...3...', os: '0.......',
    A: ['5------- 6---5--- 4---5--- -------- 7------- 8---7--- 6---4--- 5-------', '00403340'], forma: ['A chelo tremolo bajo b1', 'A xiao tremolo coro bajo b1', 'A erhu tremolo bajo arpa b1'] },
  oleadas: { esc: 'yu', ton: 50, p: .15, bat: 'guerra', arp: '0.0.3.2.', os: '0.000.00',
    A: ['5-5578-- 8-875--- 5-5578-a 9-8-7--- 5-5578-- a-a98--- 7-785-4- 5-------', '02140320'], B: ['a---c-a- 9-a-8--- 7-8-9-87 8------- a---c-d- c-b-a--- b-a-9-8- a-------', '21430140'],
    forma: ['A guzheng bajo ost b2', 'A suona bajo ost b3 metal', 'B erhu bajo cuerdas ost b3 adorno', 'A dizi+guzheng bajo ost b2', 'B violin+trompa bajo coro ost metal b3 gliss'] },
  sombra: { esc: 'jiao', ton: 48, p: .165, bat: 'guerra', arp: '0532.532', os: '0.00.0.0',
    A: ['a---9-8- 7---8--- 6-7-8-7- 5------- a---9-8- 9---b-a- 9-8-7-6- 5-------', '32103120'], B: ['5-6-7-8- 9---8-7- 8---7-6- 7------- 5-6-7-8- a---b--- c-b-a-9- a-------', '04320320'],
    forma: ['A erhu tremolo bajo ost b2', 'B xiao+violin cuerdas bajo ost b2', 'A suona coro bajo ost b3 metal', 'B erhu+trompa coro bajo ost b3 gliss'] },
  bestia: { esc: 'yu', ton: 50, p: .165, bat: 'guerra', arp: '0..0..3.', os: '0.0.000.',
    A: ['5-5-.5-7 8-7-5--- 5-5-.5-8 9-8-7--- a-a-.a-9 8-7-5--- 7-7-8-7- 5-------', '02040220'], B: ['a---b-a- 9---8--- 9---a-9- 8---7--- a---b-c- d---c--- b-a-9-8- a-------', '04420340'],
    forma: ['A trompa+chelo bajo ost b2', 'A suona bajo metal ost b3', 'B violin bajo coro ost b3', 'A trompa+guzheng bajo ost b2', 'B suona+erhu bajo coro metal ost b3 gliss'] },
  veneno: { esc: 'yu', ton: 52, p: .145, c: 6, bat: 'aguijon', arp: '032323', os: '0.00.0',
    A: ['5-5788 7-5--- 5-578a 9-8--- a-a98- 7-8--- 9-878- 5-----', '02040240'], B: ['c-ba-- b-a9-- a-989- 8----- c-bc-d b--a-- 9-a98- a-----', '21432140'],
    forma: ['A guzheng bajo ost b2', 'A dizi+guzheng bajo ost b2', 'B erhu bajo cuerdas ost b3 adorno', 'A suona bajo ost metal b3', 'B violin+dizi bajo coro ost b3 gliss'] },
  cuernos: { esc: 'shang', ton: 48, p: .17, bat: 'guerra', arp: '0.3.5.3.', os: '0..00.0.',
    A: ['5---8--- 7-8-9-8- 7---6-7- 5------- 8---a--- 9-a-b-a- 9---8-7- 8-------', '04200423'], B: ['c---b-a- b---a-9- a---9-8- 9-8-7--- c---b-a- d---c--- b-a-9-8- a-------', '24042340'],
    forma: ['A trompa bajo ost b2', 'A suona+trompa bajo metal ost b3', 'B violin bajo cuerdas coro ost b3', 'A erhu+guzheng bajo ost b2 adorno', 'B suona+violin coro bajo metal ost b3 gliss'] },
  dragon: { esc: 'jiao', ton: 50, p: .17, bat: 'guerra', arp: '0235.532', os: '0.000.0.', filtro: 5200,
    A: ['5---6-7- 8---a--- 9-8-7-6- 7------- 5---6-7- a---9-8- 9---8-7- 8-------', '03420343'], B: ['a---b-c- b---a--- 9-a-9-8- 9------- a---b-c- d---c-b- c-b-a-9- a-------', '01342320'],
    forma: ['A chelo+xiao coro bajo ost b2', 'A suona coro bajo metal ost b3', 'B violin coro bajo ost b3', 'A trompa bajo ost tremolo b2', 'B erhu+trompa coro bajo metal ost b3 gliss'] },
  cielo: { esc: 'yu', ton: 50, p: .155, bat: 'guerra', arp: '0.235.32', os: '0.00.000',
    A: ['5--78-a- 8---7-5- 7--8a-c- a------- d--cb-a- c---a--- 9--a8-7- 8-------', '02201243'], B: ['d---d-c- b---a--- c---c-b- a---9--- b---b-a- 9---8-9- a-b-c-b- a-------', '01241420'],
    forma: ['A suona bajo ost b3 metal', 'A dizi+guzheng bajo ost b2', 'B violin+trompa bajo coro ost b3 metal', 'A erhu bajo cuerdas ost b2 adorno', 'B suona+violin coro bajo metal ost b3 gliss'] },
  espejo: { esc: 'yu', ton: 48, p: .155, bat: 'guerra', arp: '03520352', os: '0.000.00', // la melodía del título contra su propio reflejo
    A: ['5-78a--- 9-8-7--- 8-7-5-4- 5------- 5-78a--- c-b-a--- 9-a-8-7- 8-------', '04200213'], B: ['d--cb-a- b--a9--- a--98-7- 8------- d--cb-a- b-c-d--- c-b-a-9- a-------', '01230140'],
    forma: ['A erhu bajo ost canon b2', 'B suona bajo ost metal b3', 'A violin+trompa bajo coro ost canon b3', 'B erhu+dizi bajo cuerdas ost b3 adorno gliss', 'A suona bajo metal ost canon b3'] },
  // ---- Finales: suenan una vez ----
  victoria: { esc: 'zhi', ton: 50, p: .2, bat: 'guerra', arp: '02350235', os: '0.000.00', sigue: 'titulo', A: ['a--ab-a- c---b-a- 9-a-b--- a------- --------', '22100'], forma: ['A suona+violin+trompa coro bajo metal ost b3'] },
  derrota: { esc: 'yu', ton: 48, p: .34, bat: 'ritual', arp: '0...3...', os: '0.......', sigue: 'sospecha', A: ['a---9-8- 7---8--- 6---5-4- 5------- --------', '02400'], forma: ['A erhu coro bajo'] },
  // La canción original del título, con sus instrumentos sintéticos. Suena en la tienda y al elegir nivel.
  clasica: { vieja: true, esc: 'mayor', ton: 50, p: .22, bat: ['b.....b.', '....t...'], bajo: 'lento', arp: '02350532', forma: 'Ag Ad* Be* Ad* Cx Bd* Ae*',
    A: ['7-8-a-b- a-987--- 8-7-6-5- 6-----..', '0413'], B: ['a-b-c-b- a-8-9--- 7-8-a-9- 8-----..', '0403'], C: ['5-6-7--6 5-4-5--- 7-8-9--8 a-----..', '0143'] },
};
