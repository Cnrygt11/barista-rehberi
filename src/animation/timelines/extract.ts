import { clamp01, counterAt, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type ExtractSpec = Extract<AnimationSpec, { type: "extract" }>;

const ESPRESSO_HEIGHT = 0.3;
const CREMA_HEIGHT = 0.05;
const STREAM_END = 0.85;

export const extractPart: Part<ExtractSpec> = {
  durationMs: 3500,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const rise = easeInOut(segment(p, 0, STREAM_END));
    // crema sona doğru, espresso dolarken üstte oluşur
    const crema = CREMA_HEIGHT * easeInOut(segment(p, 0.5, 0.95));
    const layers = stack(["espresso"], [ESPRESSO_HEIGHT * rise], { liquid: "crema", height: crema });
    const state: ReturnType<Part<ExtractSpec>["timeline"]> = { vessel: spec.vessel, layers, counter: counterAt(spec, p),
      // buhar sonda belirir ve döngünün başlangıç yoğunluğuna (0.25) ulaşır
      steam: 0.25 * easeInOut(segment(p, 0.85, 1)),
    };
    if (p < STREAM_END) {
      const surface = layers.length > 0 ? layers[layers.length - 1].to : 0;
      state.stream = {
        liquid: "espresso",
        width: 0.02 * Math.min(1, p / 0.06, (STREAM_END - p) / 0.08),
        fromY: 1.15,
        toY: surface,
        x: 0.5,
      };
    }
    return state;
  },
  idle(_spec, t) {
    "worklet";
    return { steam: 0.25 + 0.08 * Math.sin(t * 1.1) };
  },
};
