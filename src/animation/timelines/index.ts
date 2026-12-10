import { VESSEL_IDS } from "../types";
import type { AnimationSpec, AnimationType, SceneState } from "../types";
import { clamp01 } from "./helpers";
import type { Part, SceneContext } from "./helpers";
import { bloomPart } from "./bloom";
import { extractPart } from "./extract";
import { frothPart } from "./froth";
import { icePart, RESTING_CUBES } from "./ice";
import { pourPart } from "./pour";
import { steamPart } from "./steam";
import { stirPart } from "./stir";
import { drizzlePart } from "./drizzle";
import { pressPart } from "./press";
import { grindPart } from "./grind";
import { timerPart } from "./timer";
import { blendPart } from "./blend";
import { shakePart } from "./shake";
import { squeezePart } from "./squeeze";
import { whiskPart } from "./whisk";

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
  blend: blendPart,
  shake: shakePart,
  whisk: whiskPart,
  squeeze: squeezePart,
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

/**
 * Katmandaki buz sıvı bandı gibi çizilmez: bant çıkar, üstündeki katmanlar dibe iner, buz
 * içecekte duran küpler olur (küp yoksa). Akış yeni yüzeye iner.
 */
function iceAsCubes(scene: SceneState): SceneState {
  "worklet";
  let hasIce = false;
  for (let i = 0; i < scene.layers.length; i++) if (scene.layers[i].liquid === "ice") hasIce = true;
  if (!hasIce) return scene;
  const layers: SceneState["layers"] = [];
  let cursor = 0;
  for (let i = 0; i < scene.layers.length; i++) {
    const layer = scene.layers[i];
    if (layer.liquid === "ice") continue;
    const to = cursor + (layer.to - layer.from);
    layers.push({ liquid: layer.liquid, from: cursor, to });
    cursor = to;
  }
  // Dinlenen küpler salt okunur: her karede yeni dizi kurulmaz.
  const result: SceneState = { ...scene, layers, cubes: scene.cubes ?? (RESTING_CUBES as SceneState["cubes"]) };
  if (scene.stream) result.stream = { ...scene.stream, toY: cursor };
  return result;
}

/** Bir spec'in `progress` anındaki sahnesi. Bilinmeyen tip: boş kap. */
export function sceneAt(spec: AnimationSpec, progress: number, ctx: SceneContext = {}): SceneState {
  "worklet";
  const vessel = safeVessel(spec.vessel);
  const part = getPart(spec.type);
  if (!part) return { vessel, layers: [] };
  return iceAsCubes({ ...part.timeline({ ...spec, vessel } as AnimationSpec, clamp01(progress), ctx), vessel });
}

/**
 * Sahne oynatmanın herhangi bir anında buz küpü çiziyor mu. Son karede buz olmayabilir
 * (blender buzu karıştırıp tek katman bırakır); küpler yine de çizilmeli.
 */
export function hasCubes(spec: AnimationSpec, ctx: SceneContext = {}): boolean {
  return [0, 0.25, 0.5, 0.75, 1].some((p) => sceneAt(spec, p, ctx).cubes !== undefined);
}

/** `idle`'ın 0. saniyeyle karşılaştırıldığı anlar (sn): birkaç an, tek bir tesadüfi eşitlik döngüyü durdurmasın. */
const IDLE_PROBES = [0.9, 2.3, 3.7];

/**
 * Oynatma bittikten sonra sahne değişiyor mu: `idle` zamanla değişiyorsa ya da son karede buhar
 * varsa (buhar kıvrımları da döngü saatiyle döner). Değişmiyorsa kare saati hiç çalışmaz.
 */
export function idleLoops(spec: AnimationSpec): boolean {
  const part = getPart(spec.type);
  if (!part) return false;
  const a: Record<string, unknown> = part.idle(spec, 0);
  for (const t of IDLE_PROBES) {
    const b: Record<string, unknown> = part.idle(spec, t);
    if (Object.keys({ ...a, ...b }).some((key) => a[key] !== b[key])) return true;
  }
  const steam = typeof a.steam === "number" ? a.steam : (sceneAt(spec, 1).steam ?? 0);
  return steam > 0;
}
