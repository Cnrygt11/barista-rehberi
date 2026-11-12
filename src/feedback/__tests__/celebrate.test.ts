import * as Haptics from "expo-haptics";

import { BADGES } from "@/content/badges";
import type { Gains } from "@/domain/gains";
import { levelFor } from "@/domain/progression";

import { celebrate } from "../celebrate";

const notification = Haptics.notificationAsync as jest.Mock;
const base: Gains = { xp: 60, bonus: false, fromXp: 0, toXp: 60, levelUp: null, newBadges: [] };

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(() => jest.useRealTimers());

test("yalnızca XP: tek başarı titreşimi", async () => {
  await celebrate(base);
  jest.advanceTimersByTime(2000);
  expect(notification).toHaveBeenCalledTimes(1);
  expect(notification).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Success);
});

test("level atlamada 700 ms sonra ikinci titreşim", async () => {
  const done = celebrate({ ...base, levelUp: levelFor(100) });
  await jest.advanceTimersByTimeAsync(699);
  expect(notification).toHaveBeenCalledTimes(1);
  await jest.advanceTimersByTimeAsync(1);
  await done;
  expect(notification).toHaveBeenCalledTimes(2);
});

test("yeni rozette ikinci titreşim", async () => {
  const done = celebrate({ ...base, newBadges: [BADGES[0]] });
  await jest.advanceTimersByTimeAsync(700);
  await done;
  expect(notification).toHaveBeenCalledTimes(2);
});

test("titreşim reddetse de reject olmaz", async () => {
  notification.mockRejectedValue(new Error("yok"));
  const done = celebrate({ ...base, levelUp: levelFor(100) });
  await jest.advanceTimersByTimeAsync(700);
  await expect(done).resolves.toBeUndefined();
  notification.mockReset();
});
