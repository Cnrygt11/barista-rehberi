import { clamp01, counterAt, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type BloomSpec = Extract<AnimationSpec, { type: "bloom" }>;

const GROUNDS_START = 0.2;
const GROUNDS_END = 0.3; // toz suyu çekip kabarır
const WATER_HEIGHT = 0.1;
const STREAM_END = 0.85;

export const bloomPart: Part<BloomSpec> = {
  durationMs: 3000,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const pouring = easeInOut(segment(p, 0, STREAM_END));
    const swell = easeInOut(segment(p, 0.3, 0.95));
    const grounds = GROUNDS_START + (GROUNDS_END - GROUNDS_START) * swell;
    const layers = stack(["grounds"], [grounds], { liquid: "water", height: WATER_HEIGHT * pouring });
    const state: ReturnType<Part<BloomSpec>["timeline"]> = {
      vessel: spec.vessel,
      layers,
      // kabarcıklar tepe yapıp döngünün başlangıç yoğunluğuna (0.45) yatışır
      bubbles: easeInOut(segment(p, 0.3, 0.9)) * (1 - 0.55 * easeInOut(segment(p, 0.9, 1))),
      counter: counterAt(spec, p),
    };
    if (p < STREAM_END) {
      state.stream = {
        liquid: "water",
        width: 0.04 * Math.min(1, p / 0.06, (STREAM_END - p) / 0.08),
        fromY: 1.15,
        toY: layers[layers.length - 1].to,
        x: 0.5,
      };
    }
    return state;
  },
  idle(_spec, t) {
    "worklet";
    return { bubbles: 0.45 + 0.15 * Math.sin(t * 1.5) };
  },
};
