import { clamp01, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type StirSpec = Extract<AnimationSpec, { type: "stir" }>;

const LEVEL = 0.55;
const SWING = 0.55; // radyan
const TURNS = 1.5; // yarım salınım sayısı

export const stirPart: Part<StirSpec> = {
  durationMs: 2600,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base && spec.params.base.length > 0 ? spec.params.base : (["espresso", "milk"] as const);
    // sinüs zarfı: kaşık yavaşça hızlanır, sonda sıfıra yatışır
    const spoon = SWING * Math.sin(Math.PI * TURNS * 2 * p) * Math.sin(Math.PI * p);
    // katman sınırları kaşıkla birlikte yumuşar ve karışık kalır
    const blend = easeInOut(segment(p, 0.1, 0.9));
    return { vessel: spec.vessel, layers: stack([...base], base.map(() => LEVEL / base.length)), spoon, blend };
  },
  idle(_spec, t) {
    "worklet";
    return { spoon: 0.08 * Math.sin(t * 1.4), blend: 1 };
  },
};
