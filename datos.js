// Nivel 1 y poderes. Los demás niveles están en niveles.js. Todo lo fácil de cambiar está en estos dos archivos.
// Unidades: píxeles de mundo. y=440 es el suelo normal; más pequeño es más alto.

const SUELO_1 = [            // [x inicial, x final, altura]
  [-600, 900, 440], [900, 1240, 395], [1380, 3000, 440],
  [3180, 3500, 410], [3760, 4150, 440], [4150, 4450, 385], [4450, 5900, 440],
  [6100, 6400, 400], [6900, 8200, 440], [8200, 8500, 400], [8640, 10300, 440],
];
const REPISAS_1 = [          // [x, y, ancho] plataformas a las que se sube desde abajo
  [1000, 285, 130], [1560, 335, 130], [1730, 245, 120], [3270, 300, 120], [3580, 375, 100],
  [4230, 275, 140], [4620, 330, 120], [5950, 390, 90], [6470, 345, 100], [6640, 300, 100],
  [6800, 350, 80], [8290, 290, 120],
];
const MELOCOTONES_1 = [[1065, 250], [1790, 210], [3330, 265], [4300, 240], [6690, 260], [8350, 255], [3850, 90], [6250, 80]];
const ENEMIGOS_1 = [         // [tipo, x, y]
  ['hueso', 780], ['hueso', 1110], ['hueso', 1560], ['fuego', 1720, 300],
  ['hueso', 3380], ['fuego', 3630, 280], ['hueso', 3900], ['hueso', 4060], ['arquero', 4340], ['hueso', 4600], ['fuego', 4640, 260],
  ['arquero', 6300], ['fuego', 6540, 250], ['fuego', 6750, 230], ['hueso', 6990],
  ['arquero', 8380], ['fuego', 8480, 280], ['hueso', 8760], ['hueso', 8830],
];
const ZONAS_1 = [3090, 6000]; // dónde cambia el paisaje: día, ocaso, noche
const DECOR_1 = [            // [dibujo, x, escala]
  ['pino', 120, 1.2], ['bambu', 390, 1], ['bambu', 440, .8], ['farol', 620, 1], ['pino', 1450, 1], ['bambu', 1850, 1.1], ['pino', 2060, 1.35], ['farol', 2500, 1], ['bambu', 2860, 1],
  ['pino', 3230, .9], ['farol', 3800, 1], ['pino', 4520, 1.2], ['seco', 4760, 1], ['pino', 5200, 1.4], ['farol', 5500, 1], ['seco', 5780, 1.1],
  ['seco', 6160, 1], ['huesos', 6950, 1], ['seco', 7160, 1.3], ['farol', 7600, 1], ['seco', 8020, 1], ['huesos', 8240, .8], ['seco', 8700, 1.1], ['arco', 9000, 1], ['huesos', 9350, 1.2], ['seco', 9640, 1.3], ['arco', 9900, 1.1],
];

const NOMBRES = { wukong: 'Sun Wukong', tang: 'Tang Sanzang', bajie: 'Zhu Bajie', sha: 'Sha Wujing', chica: 'Muchacha', anciana: 'Anciana', anciano: 'Anciano', dama: 'Dama de los Huesos Blancos', pez: 'Rey Pez Dorado', guanyin: 'Guanyin', princesa: 'Princesa Abanico de Hierro', toro: 'Rey Toro', reina: 'Reina Araña' };

const INTRO_1 = [
  ['tang', 'La Colina del Tigre Blanco… Ni una aldea, ni un templo. Discípulos, vamos con cuidado.'],
  ['bajie', 'Con cuidado y con hambre, maestro. Llevo desde el desayuno sin comer. Desde el segundo desayuno.'],
  ['sha', 'El camino al Oeste es largo. Yo llevo el equipaje; el hermano mayor abre paso.'],
  ['wukong', '¡Ja! El Gran Sabio Igual al Cielo va delante. Si hay demonios, que hagan cola.'],
];

// Encuentros: la demonia se esconde entre caminantes. Hay que descubrirla con la mirada antes de golpear.
const ENCUENTROS_1 = [
  { x0: 1950, x1: 2950, nivel: 1, vida: 24, gente: [['chica', 2560, 1]],
    antes: [
      ['chica', 'Buenos monjes, traigo arroz y fideos para los viajeros. Acercaos, por favor.'],
      ['bajie', '¡Comida! Maestro, el cielo nos escucha.'],
      ['wukong', 'Una muchacha sola, sin aldea en diez leguas… Mis ojos de fuego dirán quién es.'],
      ['tang', '¡Wukong! No levantes el bastón contra una inocente. Si lo haces, recitaré el sutra de la diadema.'],
    ],
    descubierta: [['wukong', '¡Huesos! Esa cara es prestada. ¡Sal de ahí, demonia!'], ['dama', 'Ojos molestos, mono. La carne de tu maestro da la vida eterna, y será mía.']],
    despues: [['bajie', 'Hermano… los fideos eran gusanos. Y casi me los como.'], ['tang', 'Solo he visto caer a una muchacha. Wukong, quiero creerte.'], ['wukong', 'Ha dejado la piel y ha huido. Volverá, maestro. Estad atentos.']] },
  { x0: 4800, x1: 5800, nivel: 2, vida: 34, gente: [['anciana', 5180, 0], ['anciana', 5420, 1], ['chica', 5620, 0]],
    antes: [
      ['anciana', '¡Hija mía! ¿Alguien ha visto a mi hija? Salió con la comida y no ha vuelto.'],
      ['sha', 'Son tres, hermano mayor. Aquí hay gente de verdad.'],
      ['wukong', 'Y una que no lo es. Miraré a cada una antes de golpear.'],
    ],
    descubierta: [['wukong', 'Ochenta años y ni una sombra propia. ¡Te tengo!'], ['dama', '¡Levantaos, huesos de la colina!']],
    despues: [['tang', 'Dos veces, Wukong. Dos cuerpos en el camino. Mi corazón duda.'], ['bajie', 'Yo no digo nada, pero la abuela tenía mal genio.'], ['wukong', 'Que dude, maestro. Mientras llegue vivo al Oeste…']] },
  { x0: 7100, x1: 8100, nivel: 3, vida: 46, gente: [['anciano', 7420, 0], ['anciana', 7580, 0], ['anciano', 7760, 1], ['chica', 7920, 0]],
    antes: [
      ['anciano', 'Busco a mi mujer y a mi hija. Rezo por ellas en cada piedra de esta colina.'],
      ['tang', 'Pobre hombre… Wukong, es la última vez que te lo pido: no hagas daño a un inocente.'],
      ['wukong', 'Tercera cara, el mismo hueso. Esta noche se acaban los disfraces.'],
    ],
    descubierta: [['wukong', '¡Reza por ti misma, Dama de los Huesos!'], ['dama', 'Ven a mi trono, mono, y añadiré tu calavera a la colina.']],
    despues: [['sha', 'Huye hacia la cima. Allí hay un trono hecho de huesos.'], ['wukong', 'Bajie, Wujing, no os separéis del maestro. Voy a terminar esto.']] },
  { x0: 8950, x1: 10050, nivel: 4, vida: 88, gente: [],
    antes: [
      ['dama', 'Mil años enterrada en esta colina. Mil años soñando con un cuerpo que no se pudra.'],
      ['wukong', 'Yo pasé quinientos bajo una montaña. Se sale con mejor humor, te lo aseguro.'],
      ['dama', '¡Entonces te enterraré otra vez!'],
    ],
    despues: [['dama', 'Solo… quería… ser alguien…'], ['wukong', 'En el hueso lleva escrito su nombre. Mirad, maestro: Dama de los Huesos Blancos.']] },
];

const FINALES_1 = {
  3: [['tang', 'Ni un inocente herido. Dudé de ti, Wukong, y tú no dudaste de mí. Perdóname.'], ['wukong', '¿Perdonar? Maestro, invite a melocotones y lo hablamos.'], ['bajie', '¿Alguien ha dicho comida?'], ['sha', 'El Oeste sigue lejos. Pero hoy el equipaje pesa menos.']],
  0: [['tang', 'Era un demonio, sí. Pero también golpeaste sin mirar. La fuerza sin compasión es otro disfraz.'], ['wukong', '…Tiene razón, maestro. La próxima vez miraré antes.'], ['bajie', 'Uf, qué serios. ¿Comemos?'], ['sha', 'El Oeste sigue lejos. Caminemos juntos.']],
};

const CHARLAS_1 = [          // [x, quién, texto] frases sueltas mientras se camina
  [1290, 'bajie', '¿Saltar eso? Yo os sigo… con los ojos cerrados.'],
  [1650, 'sha', 'Fuegos fatuos. Donde hay fuego azul, hay tumbas.'],
  [3230, 'tang', 'El sol cae. No me gusta esta luz.'],
  [6150, 'bajie', 'Si me llamas, cargo con el rastrillo. Pero luego descanso, ¿eh?'],
  [8250, 'sha', 'Pídeme ayuda y te cubriré con el agua del Río de Arena.'],
  [6900, 'tang', 'Tantos huesos… Amituofo.'],
];
// Poderes que gastan la barra dorada. "dura": en pasos (60 por segundo).
const PODERES = {
  piedra: { gasto: 12, dura: 150 }, clones: { gasto: 45, dura: 480 }, halcon: { gasto: 35, dura: 360 }, gigante: { gasto: 100, dura: 360 },
  abanico: { gasto: 0, dura: 0 }, insecto: { gasto: 30, dura: 420 }, disfraz: { gasto: 30, dura: 600 },
};
const PISTAS_1 = [           // [x, texto]; [accion] se cambia por su tecla o su botón
  [-50, 'Muévete con las flechas. [salto] salta; otra vez en el aire subes a la nube, y si mantienes, planeas.'],
  [560, '[golpe] golpea con el bastón. Encadena tres golpes.'],
];
// Cuándo se gana cada poder: puesto en la historia (ORDEN, en niveles0.js) × 10 + encuentros superados
const HITOS = [
  [1, 'baston', '<b>Nuevo poder: bastón creciente.</b> [baston] lo alarga y atraviesa a todos. Gasta la barra dorada, que se llena golpeando.'],
  [11, 'piedra', '<b>Nuevo poder: piedra.</b> Con [piedra] nada te hiere. En el aire, caes como una roca y aplastas todo.'],
  [21, 'halcon', '<b>Nuevo poder: halcón.</b> [halcon] te hace volar: [salto] sube y [golpe] cae en picado.'],
  [40, 'bajie', '<b>Nueva ayuda: Bajie.</b> [bajie] lo llama y embiste a quien tengas delante.'],
  [41, 'cambia', '<b>Ya puedes cambiar de personaje.</b> Con [cambia] pasas de Wukong a los compañeros que ya has conocido.'],
  [50, 'sha', '<b>Nueva ayuda: Wujing.</b> [sha] lo llama: te cura y te protege.'],
  [60, 'clones', '<b>Nuevo poder: clones.</b> [clones] sopla tus pelos mágicos y varios monos pelean contigo.'],
  [71, 'abanico', '<b>Tienes el abanico.</b> [abanico] apaga el fuego y empuja a los enemigos.'],
  [90, 'insecto', '<b>Nuevo poder: insecto.</b> Con [insecto] vuelas y nadie te ve. [golpe] pica y termina la transformación.'],
  [91, 'disfraz', '<b>Nuevo poder: disfraz de demonio.</b> Con [disfraz] no te atacan, y tu primer golpe pega el triple.'],
  [101, 'gigante', '<b>Nuevo poder: forma gigante.</b> Con la barra dorada llena, pulsa [gigante].'],
];
