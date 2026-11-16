import { clamp01, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type ShakeSpec = Extract<AnimationSpec, { type: "shake" }>;

const LEVEL = 0.55;
const SWING = 0.28; // radyan
const TURNS = 3; // tam salınım sayısı
const FOAM = 0.08;

/**
 * Çalkalama (shaker ya da kapaklı kavanoz): kap iki yana salınır, katmanlar karışır, sonda üstte
 * ince köpük kalır. Boşta durağan.
 */
export const shakePart: Part<ShakeSpec> = {
  durationMs: 2800,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base && spec.params.base.length > 0 ? spec.params.base : (["espresso", "milk"] as const);
    // sinüs zarfı: salınım yavaşça büyür, sonda dik durur
    const tilt = SWING * Math.sin(2 * Math.PI * TURNS * p) * Math.sin(Math.PI * p);
    return {
      vessel: spec.vessel,
      layers: stack([...base], base.map(() => LEVEL / base.length), { liquid: "foam", height: FOAM * easeInOut(segment(p, 0.6, 1)) }),
      blend: easeInOut(segment(p, 0.1, 0.8)),
      tilt,
    };
  },
  idle() {
    "worklet";
    return { tilt: 0, blend: 1 };
  },
};
