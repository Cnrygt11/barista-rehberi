import { clamp01, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type WhiskSpec = Extract<AnimationSpec, { type: "whisk" }>;

const LEVEL = 0.5;
/** Telin bütün oynatmadaki dönüşü (radyan). */
const TURNS = 22;
const FOAM = 0.18;

/**
 * Çırpma (mikser ya da çırpma teli): tel döner, katmanlar karışır; `foam` verilirse üstte köpük
 * kabarır (matcha, sıcak çikolata). Boşta durağan.
 */
export const whiskPart: Part<WhiskSpec> = {
  durationMs: 2800,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base && spec.params.base.length > 0 ? spec.params.base : (["milk"] as const);
    const foam = spec.params?.foam === true ? FOAM * easeInOut(segment(p, 0.3, 0.95)) : 0;
    return {
      vessel: spec.vessel,
      layers: stack([...base], base.map(() => LEVEL / base.length), { liquid: "foam", height: foam }),
      blend: easeInOut(segment(p, 0.1, 0.8)),
      spin: TURNS * p,
    };
  },
  idle() {
    "worklet";
    return { spin: TURNS, blend: 1 }; // tel durur
  },
};
