import React from "react";
import { Composition } from "remotion";
import { Film } from "../film/Film";
import { buildFilm, FPS, H, W } from "../film/build";

export const RemotionRoot: React.FC = () => {
  const { total } = buildFilm();
  return <Composition id="Amagolpo" component={Film} durationInFrames={total} fps={FPS} width={W} height={H} defaultProps={{ audio: true }} />;
};
