export type TimerState =
  | { status: "idle"; totalMs: number }
  | { status: "running"; totalMs: number; endsAt: number }
  | { status: "paused"; totalMs: number; remainingMs: number }
  | { status: "done"; totalMs: number };

/** Biten zamanlayıcının hapta "Bitti" olarak kaldığı süre. */
export const DONE_CHIP_MS = 3000;

export function createTimer(totalSec: number): TimerState {
  return { status: "idle", totalMs: totalSec * 1000 };
}

export function remainingMs(s: TimerState, now: number): number {
  switch (s.status) {
    case "idle":
      return s.totalMs;
    case "running":
      return Math.max(0, s.endsAt - now);
    case "paused":
      return s.remainingMs;
    case "done":
      return 0;
  }
}

export function start(s: TimerState, now: number): TimerState {
  return s.status === "idle" ? { status: "running", totalMs: s.totalMs, endsAt: now + s.totalMs } : s;
}

export function pause(s: TimerState, now: number): TimerState {
  return s.status === "running"
    ? { status: "paused", totalMs: s.totalMs, remainingMs: remainingMs(s, now) }
    : s;
}

export function resume(s: TimerState, now: number): TimerState {
  return s.status === "paused"
    ? { status: "running", totalMs: s.totalMs, endsAt: now + s.remainingMs }
    : s;
}

export function reset(s: TimerState): TimerState {
  return { status: "idle", totalMs: s.totalMs };
}

/** Süre dolduysa durumu done yapar; justFinished yalnızca geçişte true'dur. */
export function tick(s: TimerState, now: number): { state: TimerState; justFinished: boolean } {
  if (s.status === "running" && now >= s.endsAt) {
    return { state: { status: "done", totalMs: s.totalMs }, justFinished: true };
  }
  return { state: s, justFinished: false };
}

/** m:ss, yukarı yuvarlar (0,4 sn kalınca 0:01). */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${m}:${sec < 10 ? "0" : ""}${sec}`;
}

/**
 * Hapta gösterilecek, görünen sayfa dışındaki zamanlayıcı.
 * Yeni biten (3 sn içinde; birden çoksa en son biten) önce gelir; yoksa çalışanlardan bitişi en yakın olan.
 */
export function earliestOtherTimer(
  timers: Record<number, TimerState>,
  visibleIndex: number,
  now: number,
  doneAt: Record<number, number>,
): { index: number; remainingMs: number; done: boolean } | null {
  let finished: { index: number; remainingMs: number; done: boolean } | null = null;
  let finishedAt = -Infinity;
  let running: { index: number; remainingMs: number; done: boolean } | null = null;
  for (const key of Object.keys(timers)) {
    const index = Number(key);
    if (index === visibleIndex) continue;
    const s = timers[index];
    if (s.status === "done") {
      const at = doneAt[index];
      if (at !== undefined && now - at <= DONE_CHIP_MS && at > finishedAt) {
        finished = { index, remainingMs: 0, done: true };
        finishedAt = at;
      }
    } else if (s.status === "running") {
      const rem = remainingMs(s, now);
      if (!running || rem < running.remainingMs) running = { index, remainingMs: rem, done: false };
    }
  }
  return finished ?? running;
}
