import { clamp01, counterAt, easeInOut, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type GrindSpec = Extract<AnimationSpec, { type: "grind" }>;

const GROUNDS_HEIGHT = 0.6;
const TURNS = 3;

export const grindPart: Part<GrindSpec> = {
  durationMs: 3200,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const e = easeInOut(p);
    return {
      vessel: spec.vessel,
      layers: stack(["grounds"], [GROUNDS_HEIGHT * e]),
      spin: 2 * Math.PI * TURNS * e,
      counter: counterAt(spec, p),
    };
  },
  idle() {
    "worklet";
    return { spin: 2 * Math.PI * TURNS }; // kol son açısında durur
  },
};
