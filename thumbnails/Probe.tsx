import React from "react";
import { Shot, type Cam } from "./Shot";
import { InsertShot } from "./Insert";
export const Probe: React.FC<{ frame: number; cam?: Cam; insert?: string; t?: number }> = ({ frame, cam, insert, t = 0.7 }) =>
  insert ? <InsertShot id={insert} t={t} /> : <Shot frame={frame} cam={cam} />;
