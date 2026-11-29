import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/CormorantGaramond';
import {guion, Plano, Subtitulo} from './guion';
import {estilo} from './estilo';
import desdeSrt from './subtitulos.json';

const {fontFamily} = loadFont('normal', {weights: ['600', '700']});

// Si src/subtitulos.json (generado desde un .srt) tiene frases, tiene prioridad
const subtitulos: Subtitulo[] = (desdeSrt as Subtitulo[]).length
  ? (desdeSrt as Subtitulo[])
  : guion.subtitulos;

const planoEn = (seg: number): Plano => {
  if (seg >= guion.conclusionDesde) return 'medio';
  if (subtitulos.some((s) => s.clave && seg >= s.desde && seg < s.hasta)) {
    return 'cerrado';
  }
  if (guion.cortes.length) {
    const previos = guion.cortes.filter((c) => c.seg <= seg);
    return previos.length ? previos[previos.length - 1].plano : 'medio';
  }
  return Math.floor(seg / guion.cadaSeg) % 2 === 0 ? 'medio' : 'cerrado';
};

const Camara: React.FC<{seg: number}> = ({seg}) => {
  // Corte seco, sin animar el zoom: así se siente como dos cámaras
  const escala = planoEn(seg) === 'cerrado' ? guion.zoomCerrado : 1;
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${escala})`,
        transformOrigin: `${guion.focoX * 100}% ${guion.focoY * 100}%`,
        filter: `contrast(${estilo.contraste}) saturate(${estilo.saturacion}) sepia(${estilo.calidez})`,
      }}
    >
      <OffthreadVideo
        src={staticFile(guion.video)}
        style={{width: '100%', height: '100%', objectFit: 'cover'}}
      />
    </AbsoluteFill>
  );
};

const Gradacion: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        backgroundColor: estilo.ambar,
        opacity: estilo.fuerzaAmbar,
        mixBlendMode: 'soft-light',
      }}
    />
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 40%, transparent 45%, rgba(0,0,0,${estilo.viñeta}) 100%)`,
      }}
    />
  </>
);

const Subtitulos: React.FC<{seg: number; frame: number; fps: number}> = ({
  seg,
  frame,
  fps,
}) => {
  const actual = subtitulos.find((s) => seg >= s.desde && seg < s.hasta);
  if (!actual) return null;

  const entrada = actual.desde * fps;
  const salida = actual.hasta * fps;
  const f = estilo.fundidoSubtitulo;
  const opacidad = interpolate(
    frame,
    [entrada, entrada + f, salida - f, salida],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: estilo.margenInferior,
        paddingLeft: 90,
        paddingRight: 90,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: estilo.tamañoLetra,
          lineHeight: 1.2,
          color: estilo.dorado,
          textAlign: 'center',
          textShadow: `0 3px 14px ${estilo.sombraTexto}, 0 1px 3px ${estilo.sombraTexto}`,
          opacity: opacidad,
        }}
      >
        {actual.texto}
      </div>
    </AbsoluteFill>
  );
};

export const PodcastCalido: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const seg = frame / fps;

  const volumenBase = Math.pow(10, guion.musicaDb / 20);
  const volumenMusica = (f: number) =>
    volumenBase *
    interpolate(
      f,
      [0, fps, durationInFrames - guion.fundidoFinal * fps, durationInFrames],
      [0, 1, 1, 0],
      {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
    );

  return (
    <AbsoluteFill style={{backgroundColor: '#140c06', overflow: 'hidden'}}>
      <Camara seg={seg} />
      <Gradacion />
      <Subtitulos seg={seg} frame={frame} fps={fps} />
      {guion.musica ? (
        <Audio src={staticFile(guion.musica)} volume={volumenMusica} loop />
      ) : null}
    </AbsoluteFill>
  );
};
