import {
  createTimer,
  earliestOtherTimer,
  formatClock,
  pause,
  remainingMs,
  reset,
  resume,
  start,
  tick,
  type TimerState,
} from "../timer";

describe("zamanlayıcı mantığı", () => {
  const t0 = createTimer(240);

  test("başlat, duraklat, devam, bitir, sıfırla", () => {
    expect(t0).toEqual({ status: "idle", totalMs: 240000 });
    let s = start(t0, 1000);
    expect(s).toEqual({ status: "running", totalMs: 240000, endsAt: 241000 });
    expect(remainingMs(s, 61000)).toBe(180000);
    s = pause(s, 61000);
    expect(s).toEqual({ status: "paused", totalMs: 240000, remainingMs: 180000 });
    expect(remainingMs(s, 999999)).toBe(180000);
    s = resume(s, 70000);
    expect(remainingMs(s, 70000)).toBe(180000);
    let r = tick(s, 250000);
    expect(r.justFinished).toBe(true);
    expect(r.state.status).toBe("done");
    r = tick(r.state, 260000);
    expect(r.justFinished).toBe(false);
    expect(reset(r.state)).toEqual(createTimer(240));
  });

  test("idle ve done durumunda kalan süre", () => {
    expect(remainingMs(t0, 5)).toBe(240000);
    expect(remainingMs({ status: "done", totalMs: 240000 }, 5)).toBe(0);
  });

  test("running dışında start/pause/resume durumu değiştirmez", () => {
    expect(pause(t0, 5)).toBe(t0);
    expect(resume(t0, 5)).toBe(t0);
    const running = start(t0, 0);
    expect(start(running, 9)).toBe(running);
  });

  test("tick süre dolmadan bildirmez", () => {
    const s = start(t0, 0);
    const r = tick(s, 1000);
    expect(r.justFinished).toBe(false);
    expect(r.state).toBe(s);
  });

  test("formatClock yukarı yuvarlar", () => {
    expect(formatClock(400)).toBe("0:01");
    expect(formatClock(240000)).toBe("4:00");
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(61000)).toBe("1:01");
    expect(formatClock(-5)).toBe("0:00");
  });

  test("arka planda uzun süre geçse de bitiş bildirilir", () => {
    expect(tick(start(t0, 0), 10_000_000).justFinished).toBe(true);
  });
});

describe("earliestOtherTimer", () => {
  const running = (endsAt: number): TimerState => ({ status: "running", totalMs: 100000, endsAt });
  const timers = { 0: running(90_000), 2: running(50_000) };

  test("görünen sayfa atlanır, bitişi en yakın olan seçilir", () => {
    expect(earliestOtherTimer(timers, 2, 0, {})).toEqual({ index: 0, remainingMs: 90_000, done: false });
    expect(earliestOtherTimer(timers, 1, 0, {})).toEqual({ index: 2, remainingMs: 50_000, done: false });
  });

  test("3 sn içinde birden fazla biten varsa hap en son biteni gösterir", () => {
    const done: TimerState = { status: "done", totalMs: 1000 };
    expect(earliestOtherTimer({ 1: done, 4: done }, 6, 10_000, { 1: 8_000, 4: 9_500 })).toEqual({
      index: 4,
      remainingMs: 0,
      done: true,
    });
  });

  test("yalnızca görünenin zamanlayıcısı varsa null", () => {
    expect(earliestOtherTimer({ 2: running(5) }, 2, 0, {})).toBeNull();
    expect(earliestOtherTimer({}, 0, 0, {})).toBeNull();
  });

  test("duraklamış ve boşta olanlar sayılmaz", () => {
    const others: Record<number, TimerState> = {
      0: { status: "paused", totalMs: 1, remainingMs: 1 },
      1: createTimer(10),
    };
    expect(earliestOtherTimer(others, 2, 0, {})).toBeNull();
  });

  test("biten zamanlayıcı 3 sn boyunca done olarak döner", () => {
    const done: Record<number, TimerState> = { 1: { status: "done", totalMs: 1000 } };
    expect(earliestOtherTimer(done, 0, 12_000, { 1: 10_000 })).toEqual({ index: 1, remainingMs: 0, done: true });
    expect(earliestOtherTimer(done, 0, 13_000, { 1: 10_000 })).toEqual({ index: 1, remainingMs: 0, done: true });
    expect(earliestOtherTimer(done, 0, 13_001, { 1: 10_000 })).toBeNull();
  });

  test("biten, çalışandan önce gösterilir", () => {
    const mixed: Record<number, TimerState> = { 1: { status: "done", totalMs: 1000 }, 3: running(50_000) };
    expect(earliestOtherTimer(mixed, 0, 12_000, { 1: 10_000 })?.index).toBe(1);
  });
});
