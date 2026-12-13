import React from "react";
import { EpisodeFrame } from "../src/engine/Episode";
import { FACE_OVERRIDE } from "../src/engine/perform";
import type { Emotion } from "../src/engine/types";
import { buildFilm } from "../src/film/build";

export type Cam = { cx: number; cy: number; z: number };

/** camera that puts world point (wx,wy) at screen point (sx,sy) with zoom z */
export const camTo = (wx: number, wy: number, z: number, sx = 960, sy = 540): Cam => ({ cx: wx - (sx - 960) / z, cy: wy - (sy - 540) / z, z });

/** the real film, rendered at an arbitrary film frame with an explicit camera and forced expressions */
export const Shot: React.FC<{
  frame: number;
  cam?: Cam;
  faces?: Record<string, Emotion>;
  boil?: boolean;
  grain?: boolean;
  style?: React.CSSProperties;
}> = ({ frame, cam, faces = {}, boil = true, grain = false, style }) => {
  const { chapters } = buildFilm();
  const c = chapters.find((x) => frame >= x.start && frame < x.start + x.len) ?? chapters[0];
  for (const k of Object.keys(FACE_OVERRIDE)) delete FACE_OVERRIDE[k];
  Object.assign(FACE_OVERRIDE, faces);
  return (
    <div style={{ position: "absolute", inset: 0, ...style }}>
      <EpisodeFrame tl={c.tl} f={frame - c.start} handheld={0} bubbles={false} boil={boil} grain={grain} debug={false} fade={false} cam={cam} />
    </div>
  );
};
