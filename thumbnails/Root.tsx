import React from "react";
import { Composition } from "remotion";
import { Probe } from "./Probe";
import { DESIGNS } from "./designs";

export const ThumbRoot: React.FC = () => (
  <>
    {Object.entries(DESIGNS).map(([id, C]) => (
      <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={1920} height={1080} />
    ))}
    <Composition id="Probe" component={Probe} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ frame: 0 } as any} />
  </>
);
