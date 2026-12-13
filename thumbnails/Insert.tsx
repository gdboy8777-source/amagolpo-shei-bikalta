import React from "react";
import { BagInsert, CollapseInsert, DirtDrawingInsert, EndCardInsert, NotebookInsert, PhotoInsert, PolesInsert, RiverTakesInsert } from "../src/film/inserts";

export const INSERT_COMPS: Record<string, React.FC<{ t: number; f: number }>> = {
  poles: PolesInsert,
  collapse: CollapseInsert,
  photo: PhotoInsert,
  notebook: NotebookInsert,
  dirt: DirtDrawingInsert,
  bag: BagInsert,
  rivertakes: RiverTakesInsert,
  endcard: EndCardInsert,
};

export const InsertShot: React.FC<{ id: string; t: number; f?: number; style?: React.CSSProperties }> = ({ id, t, f = 40, style }) => {
  const C = INSERT_COMPS[id];
  return (
    <div style={{ position: "absolute", inset: 0, ...style }}>
      <C t={t} f={f} />
    </div>
  );
};
