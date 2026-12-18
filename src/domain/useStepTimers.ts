import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import type { Step } from "@/content/types";
import {
  createTimer,
  DONE_CHIP_MS,
  earliestOtherTimer,
  tick,
  type TimerState,
} from "@/domain/timer";
import { alertTimerDone } from "@/feedback/alert";

/** Çalışan zamanlayıcı varken saatin ilerleme aralığı. */
export const TICK_MS = 250;

type Timers = Record<number, TimerState>;
export interface Clock {
  timers: Timers;
  /** Zamanlayıcının bittiği an (hapta 3 sn "Bitti" için). */
  doneAt: Record<number, number>;
  now: number;
}

function initialTimers(steps: readonly Step[]): Timers {
  const timers: Timers = {};
  steps.forEach((step, i) => {
    if (step.timerSec !== undefined) timers[i] = createTimer(step.timerSec);
  });
  return timers;
}

/**
 * Adımların zamanlayıcıları. Saat yalnızca çalışan zamanlayıcı ya da "Bitti"
 * hapı varken ilerler. Uyarı yalnızca bitiş ön planda görüldüğünde verilir;
 * ön plana dönüşteki ilk tik uyarısızdır (süre arka planda dolmuştur).
 */
export function useStepTimers(steps: readonly Step[], visibleIndex: number) {
  const [clock, setClock] = useState<Clock>(() => ({
    timers: initialTimers(steps),
    doneAt: {},
    now: Date.now(),
  }));
  // Aynı karede gelen iki tik bitişi iki kez görmesin: son durum ref'te.
  const clockRef = useRef(clock);
  const commit = useCallback((next: Clock) => {
    clockRef.current = next;
    setClock(next);
  }, []);

  const advance = useCallback(
    (canAlert: boolean) => {
      const now = Date.now();
      const prev = clockRef.current;
      const timers = { ...prev.timers };
      const doneAt = { ...prev.doneAt };
      let finished = 0;
      for (const key of Object.keys(timers)) {
        const i = Number(key);
        const timer = timers[i];
        if (timer.status !== "running") continue;
        const result = tick(timer, now);
        if (result.justFinished) {
          timers[i] = result.state;
          doneAt[i] = timer.endsAt;
          finished++;
        }
      }
      commit({ timers, doneAt, now });
      // Aynı tikte birden fazla zamanlayıcı bitse de uyarı bir kez verilir.
      if (finished > 0 && canAlert && AppState.currentState === "active") {
        void alertTimerDone();
      }
    },
    [commit],
  );

  const update = useCallback(
    (index: number, change: (s: TimerState, now: number) => TimerState) => {
      const now = Date.now();
      const prev = clockRef.current;
      const current = prev.timers[index];
      if (!current) return;
      commit({ ...prev, timers: { ...prev.timers, [index]: change(current, now) }, now });
    },
    [commit],
  );

  // Adım Modu'ndan çıkış (kapanış): zamanlayıcılar kapanır, saat durur.
  const stopAll = useCallback(() => {
    commit({ timers: {}, doneAt: {}, now: Date.now() });
  }, [commit]);

  const chip = earliestOtherTimer(clock.timers, visibleIndex, clock.now, clock.doneAt);
  const running = Object.values(clock.timers).some((s) => s.status === "running");
  // Görünen sayfada bitse de 3 sn dolana kadar saat ilerler, eski hap sayfa değişiminde geri gelmez.
  const ticking = running || Object.values(clock.doneAt).some((at) => clock.now - at <= DONE_CHIP_MS);

  useEffect(() => {
    if (!ticking) return;
    const handle = setInterval(() => advance(true), TICK_MS);
    return () => clearInterval(handle);
  }, [ticking, advance]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") advance(false);
    });
    return () => sub.remove();
  }, [advance]);

  return { clock, chip, update, stopAll };
}
