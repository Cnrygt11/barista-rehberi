import { VESSEL_IDS } from "../types";
import type { AnimationSpec, AnimationType, SceneState } from "../types";
import { clamp01 } from "./helpers";
import type { Part, SceneContext } from "./helpers";
import { bloomPart } from "./bloom";
import { extractPart } from "./extract";
import { frothPart } from "./froth";
import { icePart } from "./ice";
import { pourPart } from "./pour";

export type { Part, SceneContext } from "./helpers";
export * from "./helpers";

/** Task 4 parçaları kayda eklenene kadar null. */
const PARTS: Record<AnimationType, Part<any> | null> = {
  pour: pourPart,
  extract: extractPart,
  froth: frothPart,
  bloom: bloomPart,
  ice: icePart,
  steam: null,
  stir: null,
  drizzle: null,
  press: null,
  grind: null,
  timer: null,
};

export function getPart(type: string): Part<AnimationSpec> | null {
  "worklet";
  return Object.prototype.hasOwnProperty.call(PARTS, type) ? PARTS[type as AnimationType] : null;
}

/** Bilinmeyen kap `cup`a düşer. */
function safeVessel(vessel: string): SceneState["vessel"] {
  "worklet";
  return (VESSEL_IDS as readonly string[]).includes(vessel) ? (vessel as SceneState["vessel"]) : "cup";
}

/** Bir spec'in `progress` anındaki sahnesi. Bilinmeyen tip: boş kap. */
export function sceneAt(spec: AnimationSpec, progress: number, ctx: SceneContext = {}): SceneState {
  "worklet";
  const vessel = safeVessel(spec.vessel);
  const part = getPart(spec.type);
  if (!part) return { vessel, layers: [] };
  return { ...part.timeline({ ...spec, vessel } as AnimationSpec, clamp01(progress), ctx), vessel };
}
