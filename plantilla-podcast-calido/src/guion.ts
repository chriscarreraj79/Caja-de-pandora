// ─────────────────────────────────────────────────────────────
//  GUION DEL VIDEO — el único archivo que editas en cada reel
// ─────────────────────────────────────────────────────────────

export type Plano = 'medio' | 'cerrado';

export type Subtitulo = {
  desde: number; // segundos
  hasta: number; // segundos
  texto: string;
  // true = frase clave o clímax: el plano se cierra mientras dura
  clave?: boolean;
};

export type Corte = {seg: number; plano: Plano};

export const guion = {
  // Tu grabación, en la carpeta public/ (idealmente en 4K, ver GUIA.md)
  video: 'mi-video.mp4',
  // Música de piano o ambiental sin percusión, en public/. '' = sin música
  musica: 'piano.mp3',
  // Volumen de la música bajo la voz, en dB (fórmula: -22 a -25)
  musicaDb: -23,
  // Segundos de desvanecido de la música al final
  fundidoFinal: 3,

  // Duración total del reel en segundos (la de tu video ya cortado)
  duracionSeg: 30,

  // Dónde está tu cara en el encuadre (0 a 1). El plano cerrado hace zoom aquí.
  focoX: 0.5,
  focoY: 0.35,
  // Cuánto se acerca el plano cerrado (1.35 ≈ de plano medio a primer plano)
  zoomCerrado: 1.35,

  // Cortes de plano. Si lo dejas vacío, se alterna solo cada `cadaSeg`.
  cortes: [] as Corte[],
  cadaSeg: 4.5,
  // A partir de este segundo el plano vuelve a medio para la conclusión
  conclusionDesde: 26,

  // Subtítulos frase por frase. Puedes generarlos desde un .srt:
  //   npm run srt -- mis-subtitulos.srt   (crea src/subtitulos.json)
  subtitulos: [
    {desde: 0, hasta: 2, texto: 'Aléjate de quien se enoja cada vez que dices “no”.'},
    {desde: 2.2, hasta: 5.5, texto: 'Porque esa persona no quiere una relación contigo.'},
    {desde: 5.7, hasta: 8.6, texto: 'Quiere a alguien que nunca le ponga límites.'},
    {desde: 9, hasta: 12.8, texto: 'Un límite no es un muro: es la forma de decir “aquí empiezo yo”.'},
    {desde: 13, hasta: 16.5, texto: 'Y quien te ama de verdad puede escuchar un “no” sin castigarte.'},
    {desde: 16.8, hasta: 20.5, texto: 'Si cada límite tuyo se paga con culpa, silencio o enojo…', clave: true},
    {desde: 21, hasta: 25.5, texto: 'eso no es amor: es una deuda que nunca terminas de pagar.'},
    {desde: 26.5, hasta: 29.5, texto: 'Donde no hay límites, no hay paz. Hay miedo.'},
  ] as Subtitulo[],
};
