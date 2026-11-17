import { clamp01, counterAt, easeInOut, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type SqueezeSpec = Extract<AnimationSpec, { type: "squeeze" }>;

const BASE_LEVEL = 0.35;
const TOP = 0.3;
/** İniş sayısı (tam sayı: sonda sıkacak yukarıda). */
const PRESSES = 3;

/**
 * Sıkma ya da ezme (limon sıkacağı, nane ezici): alet kabın üstünde iner kalkar;
 * `liquid` katmanı oynatma boyunca yükselir. Boşta durağan.
 */
export const squeezePart: Part<SqueezeSpec> = {
  durationMs: 2800,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base ?? [];
    return {
      vessel: spec.vessel,
      layers: stack([...base], base.map(() => BASE_LEVEL / Math.max(1, base.length)), {
        liquid: spec.params?.liquid ?? "water",
        height: TOP * easeInOut(p),
      }),
      piston: Math.abs(Math.sin(Math.PI * PRESSES * p)),
      counter: counterAt(spec, p),
    };
  },
  idle() {
    "worklet";
    return { piston: 0 }; // alet yukarıda kalır
  },
};
