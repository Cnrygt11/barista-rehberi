import { clamp01, counterAt, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type FrothSpec = Extract<AnimationSpec, { type: "froth" }>;

const MILK_HEIGHT = 0.4;
const FOAM_HEIGHT = 0.25;

export const frothPart: Part<FrothSpec> = {
  durationMs: 3200,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const foam = FOAM_HEIGHT * easeInOut(segment(p, 0.05, 0.9));
    // kabarcıklar köpük oluşurken yoğunlaşır, sonda yatışır
    const bubbles = easeInOut(segment(p, 0, 0.4)) * (1 - 0.65 * easeInOut(segment(p, 0.85, 1)));
    return {
      vessel: spec.vessel,
      layers: stack(["milk"], [MILK_HEIGHT], { liquid: "foam", height: foam }),
      bubbles,
      steam: 0.2 * easeInOut(segment(p, 0.85, 1)),
      counter: counterAt(spec, p),
    };
  },
  idle(_spec, t) {
    "worklet";
    return { bubbles: 0.35 + 0.1 * Math.sin(t * 1.7), steam: 0.2 + 0.07 * Math.sin(t * 1.1) };
  },
};
