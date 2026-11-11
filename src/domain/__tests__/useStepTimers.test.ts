import { act, renderHook } from "@testing-library/react-native";
import { AppState } from "react-native";

import type { Step } from "@/content/types";
import { start } from "@/domain/timer";
import { useStepTimers } from "@/domain/useStepTimers";
import { alertTimerDone } from "@/feedback/alert";

jest.mock("@/feedback/alert", () => ({ alertTimerDone: jest.fn(() => Promise.resolve()) }));

const alertMock = alertTimerDone as jest.Mock;

const ANIMATION = { type: "steam", vessel: "cup", params: {} } as Step["animation"];
const step = (timerSec?: number): Step => ({
  text: { tr: "t", en: "t" },
  animation: ANIMATION,
  timerSec,
});

const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => {
  jest.useFakeTimers();
  (AppState as unknown as { currentState: string }).currentState = "active";
  alertMock.mockClear();
});

afterEach(() => jest.useRealTimers());

test("aynı tikte biten iki zamanlayıcı tek uyarı", async () => {
  const { result } = await renderHook(() => useStepTimers([step(30), step(30)], 2));
  await act(async () => {
    result.current.update(0, start);
    result.current.update(1, start);
  });
  await advance(31000);
  expect(alertMock).toHaveBeenCalledTimes(1);
  expect(result.current.clock.timers[0].status).toBe("done");
  expect(result.current.clock.timers[1].status).toBe("done");
  expect(result.current.clock.doneAt[0]).toBeDefined();
  expect(result.current.clock.doneAt[1]).toBeDefined();
});

test("farklı tiklerde bitenler ayrı uyarı", async () => {
  const { result } = await renderHook(() => useStepTimers([step(30), step(60)], 2));
  await act(async () => {
    result.current.update(0, start);
    result.current.update(1, start);
  });
  await advance(31000);
  expect(alertMock).toHaveBeenCalledTimes(1);
  await advance(30000);
  expect(alertMock).toHaveBeenCalledTimes(2);
});

test("stopAll saati durdurur", async () => {
  const { result } = await renderHook(() => useStepTimers([step(30)], 1));
  await act(async () => result.current.update(0, start));
  await act(async () => result.current.stopAll());
  expect(result.current.clock.timers).toEqual({});
  await advance(60000);
  expect(alertMock).not.toHaveBeenCalled();
});
