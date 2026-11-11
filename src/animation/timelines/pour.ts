import { clamp01, counterAt, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type PourSpec = Extract<AnimationSpec, { type: "pour" }>;

const BASE_TOTAL = 0.25;
const TARGET_HEIGHT = 0.55;
const STREAM_END = 0.85;

function isHot(liquid: string): boolean {
  "worklet";
  return liquid !== "grounds" && liquid !== "ice";
}

export const pourPart: Part<PourSpec> = {
  durationMs: 3000,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params.base ?? [];
    const baseHeights = base.map(() => BASE_TOTAL / base.length);
    const rise = easeInOut(segment(p, 0, STREAM_END));
    const layers = stack(base, baseHeights, { liquid: spec.params.liquid, height: TARGET_HEIGHT * rise });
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
    if (isHot(spec.params.liquid)) state.steam = 0.2 * easeInOut(segment(p, STREAM_END, 1));
    return state;
  },
  idle(spec, t) {
    "worklet";
    const hot = isHot(spec.params.liquid);
    return hot ? { steam: 0.2 + 0.08 * Math.sin(t * 1.3) } : {};
  },
};
