import { clamp01, counterAt, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type PourSpec = Extract<AnimationSpec, { type: "pour" }>;

const BASE_TOTAL = 0.25;
const TARGET_HEIGHT = 0.55;
const STREAM_END = 0.85;

/** Sıcak döküm buhar çizer. Toz, buz, `cold` ve buzun üstüne dökülen sıvı sıcak değildir. */
function isHot(params: PourSpec["params"]): boolean {
  "worklet";
  if (params.cold === true || params.liquid === "grounds" || params.liquid === "ice") return false;
  const base = params.base ?? [];
  for (let i = 0; i < base.length; i++) if (base[i] === "ice") return false;
  return true;
}

export const pourPart: Part<PourSpec> = {
  durationMs: 3000,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params.base ?? [];
    const baseHeights = base.map(() => BASE_TOTAL / base.length);
    const rise = easeInOut(segment(p, 0, STREAM_END));
    const top = { liquid: spec.params.liquid, height: TARGET_HEIGHT * rise };
    // `under`: sıvı son taban katmanının (köpüğün) altına girer, köpük üstte yükselir.
    const under = spec.params.under === true && base.length > 0;
    const layers = under
      ? stack(base.slice(0, -1).concat([spec.params.liquid, base[base.length - 1]]), [
          ...baseHeights.slice(0, -1),
          top.height,
          baseHeights[baseHeights.length - 1],
        ])
      : stack(base, baseHeights, top);
    const state: ReturnType<Part<PourSpec>["timeline"]> = { vessel: spec.vessel, layers, counter: counterAt(spec, p) };
    if (p < STREAM_END) {
      // ince başlar, ağır ağır kalınlaşır, bitmeden önce incelir
      const width = 0.06 * Math.min(1, p / 0.06, (STREAM_END - p) / 0.08);
      state.stream = {
        liquid: spec.params.liquid,
        width,
        fromY: 1.15,
        toY: layers.length > 0 ? layers[layers.length - 1].to : 0,
        x: 0.5,
      };
    }
    // sıcak sıvılardan hafif, yavaş buhar: akış bitince belirir, döngüye aynı yoğunlukla geçer
    if (isHot(spec.params)) state.steam = 0.2 * easeInOut(segment(p, STREAM_END, 1));
    return state;
  },
  idle(spec, t) {
    "worklet";
    return isHot(spec.params) ? { steam: 0.2 + 0.08 * Math.sin(t * 1.3) } : {};
  },
};
