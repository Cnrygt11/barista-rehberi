import { VESSEL_IDS } from "../types";
import type { AnimationSpec, AnimationType, SceneState } from "../types";
import { clamp01 } from "./helpers";
import type { Part, SceneContext } from "./helpers";
import { bloomPart } from "./bloom";
import { extractPart } from "./extract";
import { frothPart } from "./froth";
import { icePart } from "./ice";
import { pourPart } from "./pour";
import { steamPart } from "./steam";
import { stirPart } from "./stir";
import { drizzlePart } from "./drizzle";
import { pressPart } from "./press";
import { grindPart } from "./grind";
import { timerPart } from "./timer";

export type { Part, SceneContext } from "./helpers";
export * from "./helpers";

/** Her tipin parçası kendi spec tipine bağlıdır. */
export const PARTS: { [K in AnimationType]: Part<Extract<AnimationSpec, { type: K }>> } = {
  pour: pourPart,
  extract: extractPart,
  froth: frothPart,
  bloom: bloomPart,
  ice: icePart,
  steam: steamPart,
  stir: stirPart,
  drizzle: drizzlePart,
  press: pressPart,
  grind: grindPart,
  timer: timerPart,
};

export function getPart(type: string): Part<AnimationSpec> | null {
  "worklet";
  if (!Object.prototype.hasOwnProperty.call(PARTS, type)) return null;
  // Tek dar dönüşüm: çağıranlar tipi çalışma anında `spec.type` ile eşler.
  return PARTS[type as AnimationType] as Part<AnimationSpec>;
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
