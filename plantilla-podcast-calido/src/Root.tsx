import React from 'react';
import {Composition} from 'remotion';
import {PodcastCalido} from './PodcastCalido';
import {guion} from './guion';

const FPS = 30;

export const Root: React.FC = () => (
  <Composition
    id="PodcastCalido"
    component={PodcastCalido}
    durationInFrames={Math.round(guion.duracionSeg * FPS)}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
