import { clamp01, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type DrizzleSpec = Extract<AnimationSpec, { type: "drizzle" }>;

const LEVEL = 0.6;

export const drizzlePart: Part<DrizzleSpec> = {
  durationMs: 2800,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params.base && spec.params.base.length > 0 ? spec.params.base : (["milk"] as const);
    return {
      vessel: spec.vessel,
      layers: stack([...base], base.map(() => LEVEL / base.length)),
      drizzle: easeInOut(segment(p, 0.1, 0.95)),
    };
  },
  idle() {
    "worklet";
    return { drizzle: 1 }; // çizgi tam kalır
  },
};
