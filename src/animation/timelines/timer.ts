import { clamp01, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type TimerSpec = Extract<AnimationSpec, { type: "timer" }>;

const LEVEL = 0.55;

/**
 * `progress` zamanlayıcının geçen oranıdır; kendi başına oynamaz. `timerSec` yoksa sayaçsız,
 * durağan bekleme sahnesidir (süzülme, saatlik demleme): halka ve sayaç yok. Boş `base` boş kap çizer.
 */
export const timerPart: Part<TimerSpec> = {
  durationMs: 2000,
  timeline(spec, progress, ctx) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base ?? (["brewedCoffee"] as const);
    const state: ReturnType<Part<TimerSpec>["timeline"]> = {
      vessel: spec.vessel,
      layers: stack([...base], base.map(() => LEVEL / base.length)),
    };
    if (ctx.timerSec !== undefined) {
      state.ring = p;
      // 1e-9: 240 * (1 - 0.1) gibi kayan nokta artıkları bir üste yuvarlanmasın
      state.counter = { value: Math.max(0, Math.ceil(ctx.timerSec * (1 - p) - 1e-9)), unit: "s" };
    }
    return state;
  },
  idle() {
    "worklet";
    return {}; // halka yalnızca zamanlayıcıyı izler
  },
};
