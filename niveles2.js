// Niveles 5 a 9, mejoras de la tienda, dificultad y jades escondidos.
// Campos nuevos: buceo = todo el nivel bajo el agua; rejas = barrotes que solo cruza el insecto;
// solo = sin compañeros (un recuerdo); oculta = compañero que se esconde mientras alguien se hace pasar por él.

Object.assign(NOMBRES, { soberana: 'Reina de las Mujeres', escorpiona: 'Demonio Escorpión', plata: 'Rey Cuerno de Plata', oro: 'Rey Cuerno de Oro', tuolong: 'Dragón Tuo', nezha: 'Nezha', erlang: 'Erlang Shen', macaco: 'Macaco de Seis Orejas', buda: 'Buda' });

NIVELES.push(
  { nombre: 'El Reino de las Mujeres', cara: 'escorpiona', pal: [6], zonas: [], ambiente: 'petalos', agua: true, liquido: ['#3f8fb0', '#c9f0ee'], final: 'El reino despierta',
    suelo: [[-600, 900, 440], [1060, 1500, 400], [1500, 1950, 440], [2150, 2450, 390], [2600, 3750, 440], [3930, 4350, 410], [4520, 4850, 370], [5010, 5700, 440], [5900, 7300, 440]],
    repisas: [[520, 320, 130], [1220, 270, 130], [1700, 320, 120], [1990, 390, 110], [2240, 250, 120], [4080, 285, 130], [4370, 390, 110], [4640, 240, 130], [5200, 320, 120], [5420, 230, 130], [5745, 400, 110]],
    frutas: [[1285, 235], [2300, 215], [4705, 205], [5485, 195]],
    enemigos: [['guardia', 760], ['escorpion', 1280], ['guardia', 1640], ['escorpion', 1840], ['guardia', 2330], ['guardia', 4120], ['escorpion', 4270], ['fuego', 4450, 250], ['escorpion', 4720], ['guardia', 5180], ['guardia', 5380], ['escorpion', 5600]],
    decor: [['cerezo', 90, 1.2], ['farolillo', 330, 1], ['pabellon', 640, 1], ['cerezo', 1150, 1], ['bambu', 1400, 1], ['cerezo', 1600, 1.3], ['farolillo', 1880, 1], ['cerezo', 2220, .9], ['pabellon', 2900, 1.2], ['cerezo', 3180, 1.3], ['farolillo', 3420, 1], ['cerezo', 3640, 1], ['cerezo', 4010, 1.1], ['farolillo', 4250, 1], ['cerezo', 4600, .9], ['pabellon', 5120, 1], ['cerezo', 5500, 1.3], ['farolillo', 5980, 1], ['cerezo', 6240, 1.2], ['pabellon', 6620, 1.3], ['cerezo', 6960, 1.3]],
    intro: [['sha', 'En este reino no hay ni un solo hombre. Nos miran como si fuéramos dragones.'], ['bajie', '¡Por fin un país que sabe apreciarme!'], ['tang', 'La reina quiere casarse conmigo y darme su trono. Wukong, ayúdame a irme sin ofender a nadie.'], ['wukong', 'Tranquilo, maestro. Sonría, coma y no firme nada.']],
    encuentros: [
      { x0: 2650, x1: 3650, nivel: 1, gente: [['chica', 2960, 0], ['soberana', 3150, 0], ['chica', 3330, 1], ['chica', 3500, 0]], titulo: 'Guardia envenenada', oleadas: [['guardia', 'guardia'], ['escorpion', 'escorpion', 'escorpion'], ['guardia', 'escorpion', 'guardia']],
        antes: [['soberana', 'Venerable monje, mi reino es rico y mi corazón sincero. Quedaos.'], ['tang', 'Majestad, mi camino termina en el Oeste. No puedo.'], ['wukong', 'Un momento. Una de sus damas huele a veneno.']], inocente: '¿Yo, un demonio? ¡Qué falta de modales!',
        descubierta: [['wukong', '¡Esa cola no es del vestido!'], ['escorpiona', 'El monje se casará, sí. ¡Pero conmigo! ¡A ellos!']],
        despues: [['soberana', '¡Se ha llevado al monje al otro lado del río! Salvadlo, os lo ruego.'], ['bajie', 'Todo el mundo quiere casarse con el maestro. ¿Y conmigo qué pasa?']] },
      { x0: 6050, x1: 7150, nivel: 2, vida: 115, jefe: 'escorpiona', gente: [],
        antes: [['escorpiona', 'Hasta Buda probó mi aguijón y le dolió. ¿Qué crees que harás tú, mono?'], ['wukong', 'Quejarme menos que Buda.']],
        despues: [['escorpiona', 'Mi aguijón… nadie había aguantado mi aguijón…'], ['wukong', 'Me duele la cabeza hasta en los pelos. Pero ya está.']] },
    ],
    finales: { 3: [['soberana', 'Id en paz. Si algún día os cansáis de caminar, aquí tenéis un trono.'], ['tang', 'Gracias, majestad. En otra vida, quizá.'], ['bajie', '¿Y si me canso yo?']], 0: [['soberana', 'Id en paz, aunque vuestro discípulo debería cuidar más a mis damas.'], ['tang', 'Tenéis razón, majestad. Hablaré con él.']] },
    charlas: [[1080, 'bajie', 'Huele a flor de melocotón. Y a almuerzo.'], [3950, 'sha', 'Este río no me da miedo. Si caigo, nado.'], [5950, 'bajie', 'Se oye un laúd. Mala señal.']],
    pistas: [] },

  { nombre: 'La Cueva del Loto', cara: 'oro', pal: [7], zonas: [], ambiente: 'polvo', liquido: ['#2f6f5a', '#ffd34d'], rejas: [1180, 4260, 5660], final: 'La calabaza queda vacía',
    suelo: [[-600, 1500, 440], [1660, 2000, 400], [2160, 2560, 440], [2560, 3700, 440], [3860, 4550, 420], [4720, 5080, 370], [5240, 5900, 440], [6060, 7500, 440]],
    repisas: [[430, 320, 130], [800, 330, 110], [940, 230, 120], [1530, 380, 100], [1780, 265, 130], [2300, 320, 130], [4020, 290, 120], [4590, 390, 90], [4850, 240, 130], [5380, 320, 130], [5925, 400, 100]],
    frutas: [[1000, 195], [1845, 230], [4915, 205], [5445, 285]],
    enemigos: [['diablillo', 720], ['buey', 1000], ['lobo', 1380], ['diablillo', 1840], ['lobo', 2300], ['buey', 2480], ['fuego', 3780, 270], ['lobo', 4060], ['buey', 4430], ['diablillo', 4940], ['lobo', 5380], ['buey', 5530], ['lobo', 5800]],
    decor: [['loto', 150, 1], ['farolillo', 380, 1], ['loto', 700, 1.2], ['seto', 1000, 1], ['loto', 1400, 1], ['loto', 1760, .9], ['farolillo', 2250, 1], ['loto', 2700, 1.4], ['farolillo', 2950, 1], ['vasija', 3150, 1.2], ['loto', 3450, 1.3], ['farolillo', 3940, 1], ['loto', 4150, 1], ['vasija', 4800, 1], ['loto', 5300, 1.2], ['farolillo', 5780, 1], ['loto', 6250, 1.3], ['vasija', 6560, 1.4], ['loto', 6900, 1.5], ['farolillo', 7200, 1]],
    intro: [['tang', 'Un leñador nos avisa: aquí mandan dos hermanos con cinco tesoros mágicos.'], ['bajie', 'Fui a explorar, maestro, y no vi nada. Con los ojos cerrados no se ve gran cosa.'], ['wukong', 'Tienen una calabaza que se traga a quien responda a su nombre. Que nadie conteste a nada.']],
    encuentros: [
      { x0: 2620, x1: 3620, nivel: 2, vida: 75, jefe: 'plata', gente: [],
        antes: [['plata', '¡Eh! ¿Tú eres Sun Wukong?'], ['wukong', '¿Yo? No, no. Yo soy… Kongwu Sun.'], ['plata', 'A la calabaza le da igual cómo te llames.']],
        despues: [['plata', 'Hermano… me ha engañado un mono…'], ['sha', 'Queda el otro. Y tiene la calabaza grande.']] },
      { x0: 6200, x1: 7300, nivel: 3, vida: 130, jefe: 'oro', gente: [],
        antes: [['oro', '¡Has vencido a mi hermano! ¡Sun Wukong, responde!'], ['wukong', '¿Qué? …Ay.'], ['oro', '¡Has contestado! ¡Adentro contigo!']],
        despues: [['oro', 'Éramos guardianes del horno de oro y plata, en el cielo. Solo queríamos jugar a ser reyes.'], ['wukong', 'Devolved los tesoros a Laozi. Y decidle que su horno me dejó unos ojos estupendos.']] },
    ],
    finales: { 3: [['tang', 'Con ingenio y sin crueldad. Buen trabajo, Wukong.'], ['bajie', 'Yo también ayudé. Vigilé la siesta.']], 0: [['tang', 'Los hemos vencido. Sigamos.'], ['bajie', 'Yo también ayudé. Vigilé la siesta.']] },
    charlas: [[1600, 'bajie', '¿Alguien me ha llamado? No contesto, por si acaso.'], [3900, 'sha', 'Flores de loto en una cueva. Bonito, para ser una trampa.'], [6080, 'tang', 'Recitaré un sutra por todos vosotros.']],
    pistas: [[700, 'Entre los barrotes solo cabe algo diminuto. Pulsa [insecto] para volverte insecto; al pasar, la reja se abre.']] },

  { nombre: 'El Río de Aguas Negras', cara: 'tuolong', pal: [8], zonas: [], ambiente: 'burbujas', buceo: true, agua: true, final: 'Las aguas se aclaran',
    suelo: [[-600, 1000, 440], [1000, 1400, 370], [1700, 2100, 440], [2100, 2450, 340], [2650, 3800, 440], [4100, 4500, 400], [4850, 5200, 330], [5450, 6000, 440], [6000, 7500, 440]],
    repisas: [[560, 300, 130], [760, 190, 120], [1490, 250, 120], [1880, 240, 130], [2500, 210, 120], [3900, 260, 120], [4300, 220, 130], [4620, 190, 130], [5300, 200, 120], [5650, 290, 130]],
    frutas: [[820, 150], [1555, 210], [4685, 150], [5025, 170]],
    enemigos: [['gamba', 720], ['medusa', 1180, 230], ['medusa', 1560, 330], ['cangrejo', 1900], ['medusa', 2350, 200], ['medusa', 2560, 300], ['medusa', 3950, 330], ['gamba', 4350], ['medusa', 4700, 280], ['medusa', 4780, 380], ['cangrejo', 5080], ['medusa', 5330, 300], ['gamba', 5600], ['cangrejo', 5820]],
    decor: [['coral', 140, 1.1], ['alga', 330, 1], ['alga', 480, 1.3], ['coral', 850, 1], ['ruina', 1200, 1], ['alga', 1780, 1.2], ['coral', 2000, .9], ['alga', 2240, 1], ['coral', 2720, 1.3], ['ruina', 3000, 1.2], ['alga', 3260, 1.4], ['coral', 3560, 1.2], ['alga', 3740, 1], ['alga', 4180, 1.2], ['coral', 4420, 1], ['alga', 4960, 1], ['coral', 5500, 1.2], ['alga', 5760, 1.4], ['ruina', 6200, 1.3], ['coral', 6480, 1.3], ['alga', 6760, 1.4], ['ruina', 7040, 1.4], ['coral', 7320, 1.2]],
    intro: [['bajie', 'El barquero ha volcado con el maestro a bordo. ¡Y no era barquero, era un dragón!'], ['wukong', 'Bajo el agua peleo con una mano atada, recitando el conjuro contra el agua.'], ['sha', 'Yo viví siglos en el Río de Arena. Aquí mando yo, hermano mayor. Déjame ir delante.']], sinTang: true,
    encuentros: [
      { x0: 2700, x1: 3700, nivel: 1, gente: [], titulo: 'Patrulla del río', oleadas: [['gamba', 'medusa', 'gamba'], ['cangrejo', 'medusa', 'medusa', 'cangrejo'], ['gamba', 'gamba', 'medusa', 'cangrejo']],
        antes: [['sha', 'Una patrulla. Nadan bien, pero yo nado mejor.']],
        despues: [['sha', 'El palacio está más abajo. El agua se vuelve más negra.']] },
      { x0: 6250, x1: 7400, nivel: 3, vida: 130, jefe: 'tuolong', gente: [],
        antes: [['tuolong', 'He invitado a mi tío, el Rey Dragón, a cenar monje al vapor. ¿Venís vosotros de guarnición?'], ['sha', 'Tu tío es un dragón honrado. Se avergonzará de ti.'], ['tuolong', '¡Pues que se avergüence con el estómago lleno!']],
        despues: [['tuolong', 'No se lo digáis a mi tío…'], ['wukong', 'Demasiado tarde, sobrino. Ya viene de camino.'], ['tang', '¡Discípulos! Estoy empapado, pero entero.']] },
    ],
    finales: { 3: [['tang', 'Wujing, hoy has sido mi puente sobre el río.'], ['sha', 'Es lo más bonito que me han dicho nunca, maestro.']], 0: [['tang', 'Wujing, hoy has sido mi puente sobre el río.'], ['sha', 'Es lo más bonito que me han dicho nunca, maestro.']] },
    charlas: [[1100, 'bajie', 'Fui mariscal de la flota celestial. Que conste.'], [4150, 'sha', 'Las medusas no te siguen, solo flotan. Rodéalas.']],
    pistas: [[-50, 'Pulsa [salto] varias veces para nadar. Con [cambia] cambias de personaje: Wujing es el más rápido en el agua.']] },

  { nombre: 'Rebelión en el Palacio Celestial', cara: 'erlang', pal: [9], zonas: [], ambiente: 'polvo', solo: true, rejas: [5560], final: 'Quinientos años bajo la montaña',
    suelo: [[-600, 700, 440], [880, 1300, 400], [1480, 1850, 350], [2030, 2480, 440], [2640, 3800, 440], [4000, 4350, 390], [4540, 4850, 330], [5040, 5900, 440], [6080, 7600, 440]],
    repisas: [[420, 320, 130], [730, 400, 110], [1060, 270, 130], [1330, 360, 110], [1620, 215, 130], [2240, 310, 130], [3850, 380, 100], [4140, 260, 130], [4390, 330, 110], [4640, 195, 130], [4890, 370, 110], [5240, 310, 130], [5935, 400, 110]],
    frutas: [[1125, 235], [1685, 180], [4205, 225], [4705, 160], [5305, 275]],
    enemigos: [['celeste', 600], ['celeste', 1050], ['arcelado', 1240], ['fuego', 1400, 230], ['celeste', 1640], ['arcelado', 1790], ['celeste', 2240], ['celeste', 2400], ['arcelado', 4260], ['celeste', 4160], ['celeste', 4700], ['fuego', 4940, 230], ['celeste', 5260], ['arcelado', 5420], ['celeste', 5760]],
    decor: [['columna', 100, 1], ['columna', 300, 1], ['nubedeco', 560, 1], ['columna', 950, 1], ['columna', 1240, 1], ['melocotonero', 1660, 1], ['columna', 2090, 1], ['melocotonero', 2330, 1.1], ['columna', 2720, 1.2], ['melocotonero', 3000, 1.2], ['columna', 3280, 1.2], ['melocotonero', 3520, 1.2], ['columna', 3740, 1.2], ['columna', 4060, 1], ['melocotonero', 4680, .9], ['columna', 5100, 1], ['melocotonero', 5380, 1.1], ['columna', 5700, 1], ['columna', 6200, 1.3], ['columna', 6520, 1.3], ['columna', 6840, 1.3], ['columna', 7160, 1.3], ['columna', 7480, 1.3]],
    intro: [['bajie', 'Hermano, cuéntalo otra vez. ¿De verdad le declaraste la guerra al cielo?'], ['wukong', 'Me nombraron mozo de cuadra. Luego me comí los melocotones de la inmortalidad, el vino y las píldoras de Laozi. Y se enfadaron.'], ['wukong', 'Hace quinientos años de aquello. Yo iba solo, y me creía más alto que el cielo…']],
    encuentros: [
      { x0: 2700, x1: 3700, nivel: 2, vida: 85, jefe: 'nezha', ops: ['garra', 'huesos', 'lluvia', 'garra'], gente: [],
        antes: [['nezha', '¡Mono! Soy Nezha, el Tercer Príncipe. Tres cabezas, seis brazos y muy poca paciencia.'], ['wukong', '¿Tres cabezas? Así te podré despeinar tres veces.']],
        despues: [['nezha', '¡Mis ruedas de fuego! Llamad a Erlang. Esto va en serio.']] },
      { x0: 6250, x1: 7450, nivel: 3, vida: 105, jefe: 'erlang', gente: [],
        antes: [['erlang', 'Tú conoces setenta y dos transformaciones. Yo conozco setenta y tres.'], ['wukong', '¿Y la última en qué consiste, en presumir?'], ['erlang', 'En adivinar siempre en qué te has convertido.']],
        despues: [['erlang', 'Peleas bien. En otra vida habríamos sido amigos.'], ['buda', 'Pequeño mono, si saltas fuera de la palma de mi mano, el cielo es tuyo.'], ['wukong', '¡Hecho! Eso está tirado…']] },
    ],
    finales: { 3: [['wukong', '…y no salí de su mano. Cinco dedos, una montaña, quinientos años.'], ['bajie', '¿Y te arrepientes?'], ['wukong', 'De los melocotones, no.'], ['tang', 'Si no hubieras caído, no nos habríamos encontrado.']], 0: [['wukong', '…y no salí de su mano. Cinco dedos, una montaña, quinientos años.'], ['bajie', '¿Y te arrepientes?'], ['wukong', 'De los melocotones, no.'], ['tang', 'Si no hubieras caído, no nos habríamos encontrado.']] },
    charlas: [[900, 'wukong', '¡Gran Sabio Igual al Cielo! Suena bien, ¿verdad?'], [2100, 'wukong', 'El huerto de los melocotones. Solo uno. Bueno, dos.'], [5100, 'wukong', 'Cuantos más mandan, más me divierto.']], pistas: [] },

  { nombre: 'El Monte del Espíritu', cara: 'macaco', pal: [10], zonas: [], ambiente: 'polvo', liquido: ['#c98a3a', '#fff3c0'], rejas: [4700], final: 'El viaje se cumple',
    suelo: [[-600, 800, 440], [980, 1350, 390], [1530, 1900, 340], [2080, 2500, 400], [2660, 3820, 440], [4000, 4900, 410], [5080, 5400, 360], [5570, 6000, 440], [6180, 7700, 440]],
    repisas: [[480, 320, 130], [840, 395, 100], [1110, 260, 130], [1390, 350, 100], [1660, 205, 130], [1950, 350, 90], [2240, 270, 130], [3870, 385, 90], [4300, 280, 130], [4950, 380, 90], [5180, 225, 130], [5450, 390, 80], [5720, 310, 130], [6040, 395, 100]],
    frutas: [[1175, 225], [1725, 170], [4365, 245], [5245, 190], [5785, 275]],
    enemigos: [['monito', 640], ['celeste', 1120], ['monito', 1280], ['colgante', 1700], ['buey', 1820], ['monito', 2200], ['arquero', 2420], ['fuego', 2580, 250], ['monito', 4120], ['monito', 4260], ['buey', 4560], ['diablillo', 4840], ['lobo', 5260], ['fuego', 5500, 250], ['guardia', 5780], ['monito', 5900]],
    llamas: [[1240, 0], [4420, 60], [5700, 20]], muros: [2300, 5880],
    decor: [['estupa', 140, 1], ['pino', 420, 1.1], ['farol', 700, 1], ['estupa', 1100, .8], ['pino', 1650, 1], ['farol', 2140, 1], ['estupa', 2820, 1.2], ['pino', 3120, 1.3], ['farol', 3380, 1], ['estupa', 3680, 1.1], ['farol', 4060, 1], ['pino', 4560, 1.2], ['estupa', 5160, .8], ['farol', 5620, 1], ['estupa', 6330, 1.3], ['pino', 6600, 1.4], ['farol', 6850, 1], ['estupa', 7150, 1.4], ['pino', 7450, 1.2]],
    intro: [['tang', 'Catorce años de camino… y ahí está. El Monte del Espíritu.'], ['bajie', '¿Y si dentro no hay comida?'], ['sha', 'Hermano mayor, qué raro. Me ha parecido verte allí delante. Y estabas aquí.'], ['wukong', 'Entonces hay alguien que lleva mi cara. Y no se la he prestado.']],
    encuentros: [
      { x0: 2700, x1: 3750, nivel: 2, oculta: 'tang', gente: [['tang', 3080, 1], ['tang', 3420, 0]], titulo: 'Los monos del impostor', oleadas: [['monito', 'monito', 'monito'], ['monito', 'celeste', 'monito', 'lobo'], ['buey', 'monito', 'monito', 'guardia']],
        antes: [['tang', 'Wukong, me has golpeado y me has robado el equipaje. Vete, no quiero verte más.'], ['tang', '¡Wukong! ¡Ese no soy yo! ¡Y el que me golpeó no eras tú!'], ['wukong', 'Dos maestros. Con uno ya tenía bastantes sermones.']], inocente: 'Amituofo. Sabía que me reconocerías.',
        descubierta: [['wukong', '¡Un macaco con túnica de monje! ¿Dónde está tu jefe?'], ['macaco', '¿Mi jefe? Mírame bien. Soy tú, pero mejor.']],
        despues: [['tang', 'Perdóname. Por un momento creí que habías sido tú.'], ['wukong', 'Yo también lo habría creído, maestro. Lleva mi cara muy bien puesta.']] },
      { x0: 6300, x1: 7500, nivel: 3, vida: 175, jefe: 'macaco', gente: [],
        antes: [['macaco', 'Ni el cielo ni el infierno saben distinguirnos. Seré yo quien recoja las escrituras.'], ['wukong', 'Tienes mi bastón, mi nube y mi mal genio.'], ['macaco', '¿Y qué me falta?'], ['wukong', 'Un cerdo, un río, un caballo y un monje. Me faltaban a mí también.']],
        despues: [['macaco', 'Yo solo quería que alguien… caminara conmigo.'], ['buda', 'Seis orejas para oírlo todo, y nadie que te escuchara. Descansa.']] },
    ],
    finales: { 3: [['buda', 'Habéis pasado ochenta y una pruebas. Aquí están las escrituras.'], ['tang', 'Están en blanco…'], ['buda', 'El camino ya lo habéis escrito vosotros. Pero tomad también las otras, las que tienen letras.'], ['buda', 'Sun Wukong, desde hoy eres el Buda Victorioso en la Lucha.'], ['wukong', '¿Y la diadema? ¡Maestro, ya no está!'], ['tang', 'Hace mucho que no la necesitabas.'], ['bajie', 'Muy emotivo. ¿Comemos?']], 0: [['buda', 'Habéis llegado. Aquí están las escrituras.'], ['buda', 'Sun Wukong, golpeaste a inocentes por el camino. ¿Qué has aprendido?'], ['wukong', 'Que mirar cuesta menos que pedir perdón.'], ['buda', 'Entonces ya puedes quitarte la diadema.'], ['bajie', 'Muy emotivo. ¿Comemos?']] },
    charlas: [[1000, 'bajie', 'Tantos escalones y ni un puesto de fideos.'], [4050, 'sha', 'El equipaje pesa menos que nunca.'], [6200, 'tang', 'Pase lo que pase ahí arriba, gracias a los tres.']], pistas: [] },
);

// Tres jades escondidos por nivel: valen 15 monedas la primera vez
const JADES = [
  [[1185, 120], [4350, 90], [8240, 60]], [[720, 130], [3900, 120], [5320, 90]], [[1560, 130], [2590, 110], [5500, 100]], [[1010, 100], [4400, 110], [5830, 90]],
  [[1860, 110], [4430, 100], [5760, 120]], [[870, 80], [2060, 110], [5150, 90]], [[1550, 90], [4000, 110], [5380, 480]], [[1400, 90], [4460, 90], [5960, 130]], [[1440, 110], [4980, 90], [6080, 110]],
];

const MEJORAS = {
  vida: { nombre: 'Melocotón de la longevidad', texto: 'Un melocotón más de vida', precio: [40, 80, 140] },
  baston: { nombre: 'Bastón más pesado', texto: 'Tus golpes hacen un 25 % más de daño', precio: [50, 100, 160] },
  energia: { nombre: 'Aliento inmortal', texto: 'La barra dorada se llena un 35 % más rápido', precio: [30, 70, 120] },
  clones: { nombre: 'Pelo mágico', texto: 'Un clon más, y duran 2 segundos más', precio: [40, 90] },
  ayuda: { nombre: 'Lazos de hermandad', texto: 'Tus compañeros vuelven a ayudarte un 20 % antes', precio: [40, 90] },
};
const DIFICULTAD = [
  { nombre: 'Fácil', texto: 'Tres melocotones más y enemigos más débiles', vida: .7, extra: 3, prisa: 1.25 },
  { nombre: 'Normal', texto: 'La aventura tal como está pensada', vida: 1, extra: 0, prisa: 1 },
  { nombre: 'Difícil', texto: 'Enemigos más fuertes, rápidos y con menos avisos', vida: 1.4, extra: -1, prisa: .7 },
];
