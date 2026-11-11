import { clamp01, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type PressSpec = Extract<AnimationSpec, { type: "press" }>;

const LEVEL = 0.55;

export const pressPart: Part<PressSpec> = {
  durationMs: 2600,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base && spec.params.base.length > 0 ? spec.params.base : (["brewedCoffee"] as const);
    return {
      vessel: spec.vessel,
      layers: stack([...base], base.map(() => LEVEL / base.length)),
      // yavaş, kararlı bastırma: başta ve sonda yumuşak
      piston: easeInOut(segment(p, 0.1, 0.9)),
    };
  },
  idle() {
    "worklet";
    return { piston: 1 }; // piston aşağıda kalır
  },
};
