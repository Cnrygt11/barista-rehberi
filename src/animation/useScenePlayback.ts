import { useCallback, useEffect, useMemo } from "react";
import {
  cancelAnimation,
  Easing,
  useFrameCallback,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

import { useReduceMotion } from "./reducedMotion";
import { getPart, idleLoops, sceneAt } from "./timelines";
import type { SceneContext } from "./timelines";
import type { AnimationSpec, SceneState } from "./types";

/** Zamanlayıcı ilerlemesinin yumuşak geçiş süresi (animasyonlar açıkken). */
const FOLLOW_MS = 300;

/**
 * Bir karedeki sahne. Oynarken zaman çizelgesidir; oynatma bitince
 * (`progress` 1) ve döngü açıkken son kareye `idle` eklenir. `timeline(1)`
 * ile `idle(0)` eşit olduğundan geçişte sıçrama olmaz. `idle` katman vermez.
 */
export function composeScene(
  spec: AnimationSpec,
  progress: number,
  idleT: number,
  ctx: SceneContext,
  looping: boolean,
): SceneState {
  "worklet";
  const scene = sceneAt(spec, progress, ctx);
  if (!looping || progress < 1) return scene;
  const part = getPart(spec.type);
  if (!part) return scene;
  return { ...scene, ...part.idle(spec, idleT), layers: scene.layers, vessel: scene.vessel };
}

export interface ScenePlayback {
  /** 0..1 zaman çizelgesi ilerlemesi. */
  progress: SharedValue<number>;
  /** Oynatma bittikten sonra geçen süre (sn); döngüyü sürer. */
  idleT: SharedValue<number>;
  replay(): void;
  /** Animasyonlar azaltılmış: son kare, döngü yok. */
  isStatic: boolean;
  /** Kare saati çalışıyor: sayfa görünür ve boştaki sahne zamanla değişiyor (`idleLoops`). */
  looping: boolean;
}

/**
 * Sahnenin oynatılması. `active` false iken ilerleme 0'da bekler, true olunca
 * 0'dan oynar ve döngüye geçer. `externalProgress` (zamanlayıcı) verilirse
 * ilerleme onu izler. Animasyonlar azaltılmışsa ilerleme 1'dir ya da dış
 * ilerlemeyi geçişsiz izler.
 */
export function useScenePlayback(
  spec: AnimationSpec,
  opts: { active: boolean; externalProgress?: number },
): ScenePlayback {
  const { active, externalProgress } = opts;
  const external = externalProgress !== undefined;
  // Durağan sahne (sayaçsız timer: süzülme, bekleme, buzlu kapanış) hiç değişmez: animasyonlar
  // azaltılmış gibi son karede durur, kare saati çalışmaz.
  const still = !external && spec.type === "timer" && spec.params?.still === true;
  const reduce = useReduceMotion() || still;
  const progress = useSharedValue(external ? externalProgress : reduce ? 1 : 0);
  const idleT = useSharedValue(0);
  const durationMs = getPart(spec.type)?.durationMs ?? 0;
  // Boşta hiçbir şey değişmeyen sahnede (buz, soğuk döküm, piston...) kare saati açılmaz:
  // sahne her karede yeniden hesaplanıp çizilmez.
  const moves = useMemo(
    () => !reduce && !external && spec.type !== "stir" && spec.type !== "bloom" && idleLoops(spec),
    [spec, reduce, external],
  );
  const looping = active && moves;

  const clock = useFrameCallback((frame) => {
    "worklet";
    if (progress.get() >= 1) idleT.set(idleT.get() + (frame.timeSincePreviousFrame ?? 0) / 1000);
  }, false);

  const play = useCallback(() => {
    cancelAnimation(progress);
    idleT.set(0);
    progress.set(0);
    progress.set(withTiming(1, { duration: durationMs, easing: Easing.linear }));
  }, [progress, idleT, durationMs]);

  useEffect(() => {
    if (external) {
      progress.set(reduce ? externalProgress : withTiming(externalProgress, { duration: FOLLOW_MS, easing: Easing.linear }));
      return;
    }
    cancelAnimation(progress);
    idleT.set(0);
    if (reduce) progress.set(1);
    else if (!active) progress.set(0);
    else play();
  }, [external, externalProgress, reduce, active, play, progress, idleT]);

  const { setActive } = clock;
  useEffect(() => {
    setActive(looping);
    return () => setActive(false);
  }, [looping, setActive]);

  const replay = useCallback(() => {
    if (reduce || external) return;
    play();
  }, [reduce, external, play]);

  return { progress, idleT, replay, isStatic: reduce, looping };
}
