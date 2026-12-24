// Niveles 2, 3 y 4, y el cargador de niveles.
// Repisas: [x, y, ancho, tipo]; tipo 'q' es una placa de hielo que se quiebra al pisarla.
// llamas: [x, desfase] columnas de fuego que suben y bajan. muros: x de una pared de fuego que solo apaga el abanico.
// telas: [x, y, ancho, alto] telarañas que frenan; se rompen a golpes.
// Encuentros: "gente" son caminantes (1 = demonio disfrazado), "oleadas" son grupos de enemigos y "jefe" es el jefe.

const NIVELES = [
  { nombre: 'La Colina del Tigre Blanco', cara: 'dama', pal: [0, 1, 2], suelo: SUELO_1, repisas: REPISAS_1, frutas: MELOCOTONES_1, enemigos: ENEMIGOS_1, zonas: ZONAS_1, decor: DECOR_1, intro: INTRO_1, encuentros: ENCUENTROS_1, finales: FINALES_1, charlas: CHARLAS_1, pistas: PISTAS_1, final: 'La colina queda en silencio' },

  { nombre: 'El Río que Llega al Cielo', cara: 'pez', pal: [3], zonas: [], hielo: true, agua: true, liquido: ['#1d6f9c', '#8fdcf0'], ambiente: 'nieve', final: 'El río vuelve a correr',
    suelo: [[-600, 1000, 440], [1160, 1700, 440], [1900, 2300, 400], [2300, 3500, 440], [4300, 4900, 440], [5150, 5500, 395], [5900, 7500, 440]],
    repisas: [[640, 320, 120], [1745, 425, 110, 'q'], [2010, 285, 120], [3570, 420, 120, 'q'], [3760, 395, 120, 'q'], [3950, 375, 120, 'q'], [4135, 405, 110, 'q'], [4560, 320, 130], [4970, 410, 110, 'q'], [5555, 395, 110, 'q'], [5735, 385, 110, 'q']],
    frutas: [[700, 285], [2070, 250], [4010, 250], [4625, 285], [5320, 130]],
    enemigos: [['gamba', 760], ['gamba', 1330], ['cangrejo', 1560], ['pezvol', 1080], ['pezvol', 1800], ['gamba', 2120], ['pezvol', 3720], ['pezvol', 4090], ['cangrejo', 4620], ['gamba', 4760], ['pezvol', 5030], ['gamba', 5360], ['pezvol', 5690], ['cangrejo', 5430]],
    decor: [['pino', 60, 1.1], ['casa', 330, 1], ['casa', 860, .85], ['cristal', 1240, 1], ['pino', 1500, 1.2], ['cristal', 1960, .8], ['barca', 2480, 1], ['pino', 2800, 1.3], ['cristal', 3180, 1.2], ['cristal', 3440, .8], ['pino', 4400, 1.1], ['barca', 4720, .9], ['cristal', 5230, 1], ['cristal', 5990, 1.2], ['barca', 6480, 1.1], ['cristal', 6900, 1.4], ['pino', 7250, 1.2]],
    intro: [
      ['anciano', 'No crucéis, monjes. En el río vive el Rey Pez Dorado. Cada año nos pide dos niños, y hoy es el día.'],
      ['wukong', '¿Dos niños? Bajie, tú y yo iremos en su lugar. Yo sé transformarme, y tú… tú encoge la barriga.'],
      ['bajie', '¡Siempre me toca a mí ser el almuerzo!'],
      ['tang', 'Nieva en pleno otoño y el río se ha helado de una noche a otra. Esto no es obra del cielo.'],
    ],
    encuentros: [
      { x0: 2400, x1: 3400, nivel: 1, gente: [['anciano', 2820, 0], ['anciana', 3000, 0], ['anciano', 3180, 1]], titulo: 'Emboscada en el hielo', oleadas: [['gamba', 'gamba'], ['gamba', 'cangrejo', 'gamba']],
        antes: [['anciano', 'Cruzad, cruzad sin miedo. Nosotros vamos a comerciar a la otra orilla y el hielo aguanta.'], ['tang', '¿Veis? Si ellos cruzan, nosotros también podemos.'], ['wukong', 'Mercaderes sin mercancía. Dejadme mirar bien.']],
        descubierta: [['wukong', '¡Este mercader huele a pescado! ¡Era una trampa para que pisáramos el hielo!']],
        despues: [['sha', 'El hielo se está abriendo. No os paréis encima de las placas sueltas.'], ['bajie', 'Con lo bien que olían esas gambas…']] },
      { x0: 6200, x1: 7300, nivel: 2, vida: 95, jefe: 'pez', gente: [],
        antes: [['pez', '¿Quién rompe el techo de mi palacio? ¡Quería dos niños y me traen un mono y un cerdo!'], ['wukong', 'Es lo que había en el menú, pececito.'], ['pez', '¡Congelaré el río contigo dentro!']],
        despues: [['pez', '¡Agua… agua! ¡Señora, piedad!'], ['guanyin', 'Este pez vivía en mi estanque de lotos y se escapó con la marea. Lo devolveré a su cesta de bambú.'], ['wukong', 'Bodhisattva, la próxima vez ponle tapa al estanque.']] },
    ],
    finales: { 3: [['anciano', 'Los niños están a salvo. Ninguna familia volverá a llorar por este río.'], ['tang', 'Has mirado antes de golpear, Wukong. Así se protege a la gente.']], 0: [['anciano', 'Los niños están a salvo. Os llevaremos a la otra orilla en barca.'], ['tang', 'Has salvado a los niños, Wukong. Recuerda también a quienes golpeaste sin mirar.']] },
    charlas: [[1200, 'bajie', 'El suelo resbala. Y yo no tengo buenos frenos.'], [4350, 'sha', 'En el agua peleo mejor que nadie. Llámame cuando quieras.'], [5950, 'tang', 'Ahí abajo hay luz. Es un palacio.']],
    pistas: [[-50, 'El hielo resbala: frena antes del borde.'], [1080, 'Las placas de hielo se quiebran al pisarlas. No te detengas.']] },

  { nombre: 'La Montaña de las Llamas', cara: 'toro', pal: [4], zonas: [], liquido: ['#d63a12', '#ffc53a'], ambiente: 'ascuas', final: 'Llueve sobre la montaña',
    suelo: [[-600, 800, 440], [960, 1500, 410], [1640, 2100, 440], [2100, 2500, 380], [2700, 3900, 440], [4080, 4700, 440], [4860, 5300, 400], [5300, 5900, 440], [6050, 7600, 440]],
    repisas: [[420, 320, 120], [1240, 290, 130], [1540, 380, 70], [2250, 260, 130], [2560, 370, 90], [4350, 320, 130], [4740, 380, 80], [5400, 315, 130], [5940, 400, 80]],
    frutas: [[1305, 255], [2315, 225], [4415, 285], [5465, 280], [4960, 110]],
    enemigos: [['diablillo', 700], ['buey', 1120], ['fuego', 1400, 270], ['buey', 1760], ['diablillo', 2020], ['fuego', 2350, 230], ['buey', 2420], ['buey', 4390], ['diablillo', 4620], ['buey', 5010], ['fuego', 5250, 250], ['buey', 5500], ['diablillo', 5680]],
    llamas: [[560, 0], [1210, 40], [1360, 110], [1880, 0], [2200, 80], [4520, 30], [4920, 0], [5380, 60], [5610, 130], [6120, 20]],
    muros: [4230, 5150, 5800],
    decor: [['roca', 80, 1], ['seco', 330, 1], ['roca', 760, .8], ['farol', 1010, 1], ['roca', 1700, 1.1], ['seco', 1960, 1.1], ['hojas', 2830, 1.1], ['farol', 3060, 1], ['hojas', 3330, 1.3], ['hojas', 3720, 1], ['seco', 4140, 1], ['roca', 4660, 1], ['farol', 5270, 1], ['roca', 5560, 1.2], ['seco', 6180, 1.2], ['roca', 6560, 1.3], ['farol', 6850, 1], ['roca', 7200, 1.2]],
    intro: [
      ['tang', 'El aire quema. ¿Cómo puede haber montañas ardiendo hasta el horizonte?'],
      ['sha', 'Dicen que solo un abanico puede apagarlas: el de la Princesa Abanico de Hierro.'],
      ['wukong', 'La mujer del Rey Toro, mi antiguo hermano jurado. Seguro que se alegra de verme.'],
      ['bajie', 'Con la cara que has puesto, hermano, yo diría que no.'],
    ],
    encuentros: [
      { x0: 2780, x1: 3780, nivel: 2, vida: 52, jefe: 'princesa', ops: ['viento', 'huesos', 'garra', 'viento'], gente: [],
        antes: [['princesa', '¡Sun Wukong! Por tu culpa mi hijo ya no vive conmigo. ¿Y vienes a pedirme un favor?'], ['wukong', 'Tu hijo sirve a Guanyin y come mejor que nosotros, cuñada. Préstame el abanico y me voy.'], ['princesa', '¡Te lo presto en la cara! ¡Vuela, mono!']],
        despues: [['princesa', 'Basta… Llévate el abanico. Pero mi marido vendrá a buscarlo.'], ['wukong', '¡Gracias, cuñada! Ahora sí que va a refrescar.']] },
      { x0: 6250, x1: 7350, nivel: 3, vida: 125, jefe: 'toro', gente: [['bajie', 6720, 1], ['bajie', 6980, 0]], sinBajie: true,
        antes: [['bajie', '¡Hermano! El maestro me manda a por el abanico. Dámelo, que ya lo llevo yo.'], ['bajie', '¡No le hagas caso! ¡Bajie soy yo! ¿Quién iba a querer parecerse a mí?'], ['wukong', 'Dos cerdos y un solo abanico. A ver qué dicen mis ojos.']],
        inocente: '¡Te lo dije! ¡Yo soy el guapo!',
        descubierta: [['toro', '¡Maldito mono! Un minuto más y el abanico era mío.'], ['wukong', 'Bajie nunca se ofrece a llevar nada, hermano Toro. Ahí te equivocaste.']],
        despues: [['toro', 'Me rindo… Éramos hermanos, Wukong. ¿Cuándo dejamos de serlo?'], ['wukong', 'Cuando dejamos de reírnos juntos. Ven a comer melocotones algún día.']] },
    ],
    finales: { 3: [['tang', 'Cuarenta y nueve golpes de abanico, y la lluvia. La gente podrá sembrar aquí otra vez.'], ['bajie', 'Y que quede claro que el Bajie de verdad era yo.']], 0: [['tang', 'La lluvia ha llegado. Que también apague la prisa de tus puños, Wukong.'], ['bajie', '¡Me has pegado a mí! ¡A tu hermano! Quiero doble ración.']] },
    charlas: [[1000, 'bajie', 'Me estoy asando. Y lo peor es que huelo bien.'], [2720, 'sha', 'Hojas de platanero. Aquí vive la princesa.'], [5350, 'tang', 'Wukong, no te separes demasiado de nosotros.']],
    pistas: [[300, 'Las llamas suben y bajan. Espera a que se apaguen, o cruza hecho de piedra con [piedra].'], [3900, 'Las paredes de fuego se apagan con el abanico: [abanico].']] },

  { nombre: 'La Cueva de la Seda', cara: 'reina', pal: [5], zonas: [], ambiente: 'esporas', sinTang: true, liquido: ['#3c1f5e', '#a6e05a'], final: 'Se rompe el último hilo',
    suelo: [[-600, 700, 440], [860, 1300, 400], [1300, 1900, 440], [2080, 2500, 380], [2500, 3700, 440], [3860, 4300, 410], [4480, 4800, 360], [4960, 5500, 440], [5700, 6100, 400], [6100, 7700, 440]],
    repisas: [[500, 320, 120], [1500, 320, 120], [1690, 220, 120], [1950, 400, 80], [2230, 255, 130], [4100, 290, 130], [4380, 380, 70], [4600, 230, 120], [5180, 320, 130], [5560, 400, 90], [5850, 280, 130]],
    frutas: [[1750, 185], [2295, 220], [4660, 195], [5915, 245], [5600, 90]],
    enemigos: [['arana', 620], ['colgante', 1080], ['arana', 1450], ['colgante', 1620], ['arana', 1800], ['colgante', 2180], ['arana', 2420], ['fuego', 3780, 280], ['arana', 4000], ['colgante', 4200], ['colgante', 4640], ['arana', 5080], ['colgante', 5260], ['arana', 5400], ['fuego', 5650, 250], ['colgante', 5960]],
    telas: [[1140, 270, 110, 130], [1580, 300, 120, 140], [2380, 250, 110, 130], [4030, 280, 110, 130], [5090, 300, 120, 140], [5400, 290, 90, 150]],
    decor: [['seta', 120, 1], ['capullo', 360, 1], ['seta', 560, 1.3], ['seta', 930, .8], ['capullo', 1240, .9], ['seta', 1420, 1.2], ['capullo', 1860, 1.1], ['seta', 2140, 1], ['seta', 2640, 1.4], ['capullo', 2960, 1.2], ['seta', 3300, 1], ['capullo', 3560, 1], ['seta', 3940, 1.2], ['seta', 4540, .9], ['capullo', 5010, 1.1], ['seta', 5320, 1.3], ['seta', 5760, 1], ['capullo', 6180, 1.1], ['seta', 6420, 1.5], ['capullo', 6700, 1.2], ['tangpreso', 7120, 1.2], ['seta', 7380, 1.2]],
    intro: [
      ['sha', 'El maestro quiso ir él mismo a pedir comida a esa casa. De eso hace ya medio día.'],
      ['bajie', 'Solo se veían muchachas bordando. ¿Qué podía salir mal?'],
      ['wukong', 'Mira la puerta, tonto. No es una casa, es una cueva. Y eso no es seda de gusano.'],
    ],
    encuentros: [
      { x0: 2600, x1: 3600, nivel: 1, gente: [['chica', 2920, 0], ['chica', 3080, 0], ['chica', 3240, 0], ['chica', 3400, 1]], titulo: 'Las hijas de la araña', oleadas: [['arana', 'arana', 'arana'], ['colgante', 'arana', 'colgante', 'arana'], ['arana', 'arana', 'colgante', 'colgante', 'arana']],
        antes: [['chica', '¿Un monje? No hemos visto a ningún monje. Quédate a cenar, señor mono.'], ['sha', 'Tres de ellas tiemblan, hermano. Creo que también están presas.'], ['wukong', 'Entonces busco a la que no tiembla.']],
        descubierta: [['wukong', '¡Ocho patas bajo la falda! ¿Dónde está mi maestro?'], ['chica', 'En la despensa. ¡A cenar, hermanas!']],
        despues: [['bajie', '¡Puaj! Tengo tela hasta en las orejas.'], ['sha', 'Más adentro se oye rezar. ¡Es el maestro!']] },
      { x0: 6350, x1: 7450, nivel: 3, vida: 115, jefe: 'reina', gente: [],
        antes: [['tang', '¡Wukong! ¡Aquí! Estoy bien, aunque un poco… envuelto.'], ['reina', 'Mil años tejiendo y nunca cayó en mi red un bocado tan santo. No me lo quitarás.'], ['wukong', 'He roto el cielo, señora. Una tela de araña no me va a parar.']],
        despues: [['reina', 'Mi seda… mi preciosa seda…'], ['wukong', 'Maestro, la próxima vez que tenga hambre, mande a Bajie.'], ['tang', 'Prometido. ¿Alguien me desata, por favor?']] },
    ],
    finales: { 3: [['tang', 'Tres veces dudé de ti en la colina. Hoy, colgado de un hilo, no dudé ni un momento.'], ['wukong', 'Maestro, va a hacer llorar a Bajie.'], ['bajie', '¡Es el polvo de la cueva!'], ['sha', 'Mirad, ya sale el sol. El Oeste está un poco más cerca.']], 0: [['tang', 'Me has salvado, Wukong. Ahora aprende a salvar también a quien no conoces.'], ['wukong', 'Lo intentaré, maestro. Un paso cada día.'], ['sha', 'Mirad, ya sale el sol. El Oeste está un poco más cerca.']] },
    charlas: [[900, 'bajie', 'Si esto es la entrada, no quiero ver el comedor.'], [3900, 'sha', 'Mira al techo, hermano mayor. Bajan sin hacer ruido.'], [6120, 'bajie', '¡Oigo al maestro! ¡Sigue recitando, eso es que está bien!']],
    pistas: [[250, 'Las arañas del techo caen cuando pasas por debajo.'], [980, 'Las telarañas te frenan. Rómpelas con [golpe].']] },
];

let LV, SUELO, REPISAS, MELOCOTONES, ENEMIGOS, ZONAS, DECOR, INTRO, ENCUENTROS, FINALES, CHARLAS, PISTAS, FIN;
function cargaNivel(n) {
  LV = NIVELES[n]; SUELO = LV.suelo; MELOCOTONES = LV.frutas; ENEMIGOS = LV.enemigos; ZONAS = LV.zonas; DECOR = LV.decor; INTRO = LV.intro; ENCUENTROS = LV.encuentros; FINALES = LV.finales; CHARLAS = LV.charlas; PISTAS = LV.pistas;
  REPISAS = LV.repisas.map(([x, y, w, q]) => [x, y, w, q || '', 0]); FIN = SUELO[SUELO.length - 1][1] - 80;
}
