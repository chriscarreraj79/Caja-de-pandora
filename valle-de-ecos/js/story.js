// Textos y reglas de cada encuentro. Aquí se cambia la historia sin tocar el motor.
// Cada turno el eco muestra una conducta; la respuesta que ayuda depende de lo que necesita:
//   embiste → limite · esconde → espacio · confunde → nombrar · asoma → acercar
export const ANSWER = { embiste: 'limite', esconde: 'espacio', confunde: 'nombrar', asoma: 'acercar' };
export const ACTIONS = [
  ['espacio', 'Dar espacio', 'Respiras y esperas'],
  ['nombrar', 'Nombrar', 'Pones palabras a lo que ocurre'],
  ['limite', 'Poner límite', 'Te plantas sin atacar'],
  ['acercar', 'Acercarte', 'Tiendes la mano']
];
export const ECHOES = {
  tiri: {
    name: 'Tiri', feeling: 'Eco del miedo', color: 0xffc65c, at: [22, 40], hit: 11, bond: 26, seq: ['esconde', 'asoma', 'confunde', 'esconde'],
    intro: 'Unas orejas largas tiemblan entre la hierba. Tiri te vio mucho antes de que lo vieras.',
    cue: {
      esconde: ['Se aplasta contra el suelo y retrocede en cuanto das un paso.', 'Se tapa los ojos con las orejas. Contiene la respiración.'],
      asoma: ['Levanta una oreja. Te mira y no se aparta.', 'Da un saltito hacia ti y olfatea el aire.'],
      confunde: ['Mira a todas partes, como si el peligro no tuviera forma.', 'Tiembla y gira sobre sí mismo. No sabe de qué huye.'],
      embiste: ['Chilla y salta contra tus piernas, todo uñas.', 'Se eriza y lanza un zarpazo a ciegas.']
    },
    gift: ['Tiri deja de temblar. No porque el valle sea seguro, sino porque ya no lo mira solo.', '«Yo vigilaba para que nada te doliera», parece decir. «Nunca me avisaron que podía descansar.»', 'Pregunta del valle: ¿de qué te sigue protegiendo tu miedo, aunque ya haya pasado?']
  },
  lua: {
    name: 'Lúa', feeling: 'Eco de la tristeza', color: 0x7db4ff, at: [-24, 14], hit: 13, bond: 22, seq: ['confunde', 'esconde', 'asoma', 'esconde'],
    intro: 'Lúa mira el lago sin beber. El agua a sus pies está quieta, como si también esperara.',
    cue: {
      esconde: ['Vuelve la cabeza hacia el agua. Quiere silencio, no consuelo.', 'Baja el cuello despacio y cierra los ojos.'],
      asoma: ['Gira el cuello y apoya la mirada en ti.', 'Deja un hueco a su lado, en la orilla.'],
      confunde: ['Sacude la cabeza. Algo le pesa y no logra saber qué.', 'Llama a alguien que no está. Se detiene, desorientada.'],
      embiste: ['Golpea el agua con las patas para alejarte.', 'Carga de pronto: que nadie la vea llorar.']
    },
    gift: ['Lúa bebe por fin. El lago se mueve con ella.', 'La tristeza no pedía que la arreglaras. Pedía orilla.', 'Pregunta del valle: ¿qué despedida quedó sin decir?']
  },
  brugo: {
    name: 'Brugo', feeling: 'Eco del enojo', color: 0xff7a3c, at: [52, -12], hit: 19, bond: 21, seq: ['embiste', 'confunde', 'embiste', 'asoma'],
    intro: 'La tierra vibra. Brugo ha marcado cada árbol del claro: hasta aquí, y nadie más.',
    cue: {
      esconde: ['Te da la espalda, resoplando. Necesita bajar solo.', 'Se aparta al borde del claro y mira al suelo.'],
      asoma: ['Baja los cuernos y suelta el aire. Te deja ver su costado herido.', 'Se sienta con un golpe sordo. Te espera.'],
      confunde: ['Ruge a un árbol, a una piedra, al cielo. Ninguno es el culpable.', 'Sacude la cabeza: hay algo debajo de la rabia.'],
      embiste: ['Rasca la tierra, baja los cuernos y arranca hacia ti.', 'Avanza a empujones. Quiere saber si cedes el paso.']
    },
    gift: ['Brugo apoya la frente en tu mano. Pesa como una montaña cansada.', 'Alguien cruzó su límite hace mucho, y desde entonces grita por si acaso.', 'Pregunta del valle: ¿qué defiende tu enojo que merece ser defendido?']
  },
  ovo: {
    name: 'Ovo', feeling: 'Eco de la vergüenza', color: 0xc08cff, at: [-38, -56], hit: 15, bond: 20, seq: ['esconde', 'confunde', 'esconde', 'asoma', 'embiste'],
    intro: 'Entre las ruinas hay una bola de escamas que se hace la piedra. Lo hace bastante bien.',
    cue: {
      esconde: ['Se cierra sobre sí mismo. Cada mirada le quema.', 'Se arrastra detrás de una piedra: «no me mires».'],
      asoma: ['Asoma la nariz. Comprueba si sigues ahí.', 'Abre una escama, luego otra. Te enseña algo que guardaba.'],
      confunde: ['Murmura insultos contra sí mismo, con una voz que no es la suya.', 'Se compara con las estatuas rotas y pierde siempre.'],
      embiste: ['Se defiende antes de que digas nada y te lanza la cola.', 'Rueda contra ti: mejor echarte que ser visto.']
    },
    gift: ['Ovo se despliega entero. Bajo las escamas hay dibujos que nadie había visto.', 'Creía que esconderse era su forma de ser. Era solo su forma de esperar.', 'Pregunta del valle: ¿quién te enseñó que eso tuyo no debía verse?']
  },
  sombra: {
    name: 'La Sombra', feeling: 'Lo que dejaste atrás', color: 0xb58cff, at: [0, -83], hit: 17, bond: 13, seq: ['embiste', 'esconde', 'confunde', 'asoma', 'embiste', 'confunde', 'esconde', 'asoma'],
    intro: 'Lleva tu capa. Tiene tu altura. Llegó hasta aquí por el mismo camino, cargando lo que tú soltaste.',
    cue: {
      esconde: ['Se deshace en humo y calla. No es una trampa: es cansancio.', 'Te da la espalda. Hay que saber quedarse.'],
      asoma: ['Se baja un poco la capucha. Quiere que la reconozcas.', 'Imita tu gesto, medio segundo tarde. Tiende la mano.'],
      confunde: ['Habla con la voz de todos los que te juzgaron, a la vez.', 'Cambia de rostro. Necesita que alguien le diga quién es.'],
      embiste: ['Crece hasta tapar el arco y se te viene encima.', 'Repite tu peor frase y avanza. Pregunta dónde terminas tú.']
    },
    gift: ['La Sombra se quita la capucha. Es tu cara, un poco más cansada.', '«No vine a detenerte», dice. «Vine a que no te fueras sin mí.»', 'La capa vacía cae sobre tus hombros. Pesa menos de lo que esperabas.', 'El valle queda despejado. Ningún eco se ha ido: ahora caminan contigo.']
  }
};
export const TALK = {
  aya: [
    ['Aya', 'Ya despertaste. Bien. La bruma bajó otra vez del templo, y los ecos del valle se han quedado solos con lo que sienten.'],
    ['Aya', 'Son cuatro: Tiri en la pradera, Lúa junto al lago, Brugo en el bosque y Ovo en las ruinas. No los venzas. No sirve.'],
    ['Aya', 'Observa qué hace cada uno. Si se cierra, dale espacio. Si embiste, pon un límite. Si está perdido, nombra lo que ves. Y si se asoma, acércate.'],
    ['Aya', 'Nima irá contigo. Lee los estados de ánimo mejor que yo. Acaríciala de vez en cuando; también ella tiene los suyos.']
  ],
  ayaMas: [['Aya', 'Mira el cuerpo antes que las palabras. El cuerpo del eco siempre avisa. Y recoge las luces que flotan: son recuerdos buenos, y dan calma.']],
  ayaFin: [['Aya', 'Te fuiste con una capa y vuelves con dos. Así se reconoce a quien de verdad llegó al templo.']],
  vera: [
    ['Vera', 'Así que tú también vas al templo. Yo salí tres días antes y voy a llegar primero.'],
    ['Vera', 'A los ecos hay que espantarlos. Yo espanté a cuatro. Volvieron los cuatro, más grandes.'],
    ['Vera', '...No se lo cuentes a Aya. Sigue tú. Quiero ver cómo lo haces.']
  ],
  veraFin: [['Vera', 'Te vi con ellos. No ganaste ni una sola vez, y míralos: te siguen. Creo que voy a volver a buscar a los míos.']]
};
