import { clamp01, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec } from "../types";

type SteamSpec = Extract<AnimationSpec, { type: "steam" }>;

const LEVEL = 0.55;
const STEAM_MAX = 0.6;

export const steamPart: Part<SteamSpec> = {
  durationMs: 2400,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base = spec.params?.base && spec.params.base.length > 0 ? spec.params.base : (["brewedCoffee"] as const);
    // buhar kendini yavaşça toplar; sönmez, döngüye aynı yoğunlukla devredilir
    const steam = STEAM_MAX * easeInOut(segment(p, 0, 0.85));
    return { vessel: spec.vessel, layers: stack([...base], base.map(() => LEVEL / base.length)), steam };
  },
  idle(_spec, t) {
    "worklet";
    return { steam: STEAM_MAX + 0.1 * Math.sin(t * 1.1) };
  },
};
