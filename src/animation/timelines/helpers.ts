import { COUNTER_UNIT } from "../types";
import type { AnimationSpec, CounterUnit, LiquidId, SceneState } from "../types";

/** Adımın zamanlayıcı süresi gibi, sahne dışından gelen bağlam. */
export interface SceneContext {
  timerSec?: number;
}

/**
 * Bir animasyon parçası. `timeline` oynatma sırasında (progress 0..1),
 * `idle` oynatma bittikten sonra (t: saniye) hafif hareket üretir.
 * Sahne uzayı: katman, akış ve küp y değerleri kabın iç yüksekliğine göredir
 * (0 dip, 1 ağız); akışın `fromY` değeri ağzın üstünde başlar.
 */
export interface Part<S extends AnimationSpec = AnimationSpec> {
  durationMs: number;
  timeline(spec: S, progress: number, ctx: SceneContext): SceneState;
  idle(spec: S, t: number): Partial<SceneState>;
}

/** Bundan ince katman çizilmez (from < to değişmezi). */
const MIN_THICKNESS = 1e-4;

export function clamp01(x: number): number {
  "worklet";
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

/** Sakin, simetrik sinüs yumuşatması. */
export function easeInOut(x: number): number {
  "worklet";
  return 0.5 - 0.5 * Math.cos(Math.PI * clamp01(x));
}

/** `progress`ın [start, end] aralığındaki yerini 0..1'e eşler. */
export function segment(progress: number, start: number, end: number): number {
  "worklet";
  return clamp01((progress - start) / (end - start));
}

/**
 * `base` katmanlarını (kalınlıkları `baseHeights`) alttan üste dizer, varsa
 * üstüne `top` ekler. Çok ince katmanları atar, toplamı 1'e kırpar.
 */
export function stack(
  base: LiquidId[],
  baseHeights: number[],
  top?: { liquid: LiquidId; height: number },
): SceneState["layers"] {
  "worklet";
  const items: { liquid: LiquidId; height: number }[] = [];
  for (let i = 0; i < base.length; i++) items.push({ liquid: base[i], height: baseHeights[i] });
  if (top) items.push(top);
  const layers: SceneState["layers"] = [];
  let cursor = 0;
  for (let i = 0; i < items.length; i++) {
    const to = Math.min(1, cursor + Math.max(0, items[i].height));
    if (to - cursor > MIN_THICKNESS) layers.push({ liquid: items[i].liquid, from: cursor, to });
    cursor = to;
  }
  return layers;
}

/**
 * Sahnenin sayaç birimi: tipin birimi. Öğütülmüş kahve ve espresso tartılır (g): espresso
 * dökümü çekim adımıyla ("36 g espresso") aynı birimi gösterir. V60 ve Chemex'te su da terazide
 * tartılır ("30 g suyla", "toplam 250 g").
 */
export function counterUnit(spec: AnimationSpec): CounterUnit | undefined {
  "worklet";
  if (spec.type === "pour" && (spec.params.liquid === "grounds" || spec.params.liquid === "espresso")) return "g";
  if ((spec.type === "pour" || spec.type === "bloom") && (spec.vessel === "v60" || spec.vessel === "chemex")) return "g";
  return COUNTER_UNIT[spec.type];
}

/** Sahnenin birimi varsa ve `amount` verilmişse yuvarlanmış sayaç, yoksa undefined. */
export function counterAt(spec: AnimationSpec, progress: number): SceneState["counter"] {
  "worklet";
  const unit = counterUnit(spec);
  const params = spec.params as { amount?: number } | undefined;
  const amount = params?.amount;
  if (unit === undefined || amount === undefined) return undefined;
  return { value: Math.round(amount * easeInOut(progress)), unit };
}
