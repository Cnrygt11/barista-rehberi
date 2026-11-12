import { clamp01, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type IceSpec = Extract<AnimationSpec, { type: "ice" }>;

const LIQUID_START = 0.4;
const LIQUID_END = 0.5; // küpler sıvıyı yukarı iter
const CUBE_R = 0.09;
const DROP_FROM = 1.25;
// kabın içinde, üst üste yığılan dinlenme konumları
const REST = [
  { x: 0.32, y: 0.2 },
  { x: 0.62, y: 0.22 },
  { x: 0.46, y: 0.42 },
  { x: 0.7, y: 0.44 },
];
const FALL = 0.3;

/** İçecekte duran buz küpleri (buz katmanı sahnede küp olarak çizilir; `sceneAt`). */
export const RESTING_CUBES: readonly { x: number; y: number; r: number }[] = REST.map((rest) => ({ ...rest, r: CUBE_R }));

export const icePart: Part<IceSpec> = {
  durationMs: 2800,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base && spec.params.base.length > 0 ? spec.params.base : (["water"] as const);
    const level = LIQUID_START + (LIQUID_END - LIQUID_START) * easeInOut(segment(p, 0.2, 0.95));
    const heights = base.map(() => level / base.length);
    const cubes = REST.map((rest, i) => {
      const start = 0.05 + 0.17 * i;
      const t = segment(p, start, start + FALL);
      // yerçekimi gibi: yavaş başlar, hızlanarak iner
      return { x: rest.x, y: DROP_FROM + (rest.y - DROP_FROM) * t * t, r: CUBE_R };
    });
    return { vessel: spec.vessel, layers: stack([...base], heights), cubes };
  },
  idle() {
    "worklet";
    return {};
  },
};
