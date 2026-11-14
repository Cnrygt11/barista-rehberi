import { act, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { gains } from "@/domain/gains";
import type { Completion } from "@/domain/userState";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { played } from "@/test-utils/played";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { XpBar } from "../XpBar";
import { XpGain } from "../XpGain";

jest.mock("../XpBar", () => ({ XpBar: jest.fn(() => null) }));

const Providers = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </LanguageProvider>
);
const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
const barMock = XpBar as unknown as jest.Mock;
/** XpBar'a son verilen değer ve level. */
const lastBar = () => {
  const props = barMock.mock.calls[barMock.mock.calls.length - 1][0];
  return { xp: props.xp, level: props.level.level };
};

beforeEach(() => {
  setDeviceLanguage("tr");
  barMock.mockClear();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

test("tam eşiğe level atlama: önce eski level dolu, sonra yeni level", async () => {
  // Dondurulmuş adım sayılarıyla: ilk latte 7 adım = 70 XP; tekrar 10 adım × 3 = 30 → tam 100 (level 2 eşiği)
  const before = [{ ...c("latte", 1), steps: 7 }];
  const g = gains(before, [...before, { ...c("latte", 2), steps: 10 }]);
  expect(g).toMatchObject({ fromXp: 70, toXp: 100 });
  await render(<XpGain gains={g} reduceMotion={false} />, { wrapper: Providers });
  expect(lastBar()).toEqual({ xp: 100, level: 1 });
  await act(async () => {
    jest.advanceTimersByTime(600);
  });
  expect(lastBar()).toEqual({ xp: 100, level: 2 });
  expect(screen.getByText("LV 2")).toBeTruthy();
});

test("eşiği aşan level atlama da iki aşamalı", async () => {
  const before = played([c("french-press", 1)]); // Yol bonusu kayıtta (75 XP)
  const g = gains(before, [...before, c("latte", 2)]);
  await render(<XpGain gains={g} reduceMotion={false} />, { wrapper: Providers });
  expect(lastBar()).toEqual({ xp: 100, level: 1 });
  await act(async () => {
    jest.advanceTimersByTime(600);
  });
  expect(lastBar()).toEqual({ xp: 105, level: 2 });
});

test("animasyonlar kapalıyken ilk çizimden itibaren yeni level", async () => {
  const before = played([c("french-press", 1)]); // Yol bonusu kayıtta (75 XP)
  const g = gains(before, [...before, c("latte", 2)]);
  await render(<XpGain gains={g} reduceMotion />, { wrapper: Providers });
  const levels = barMock.mock.calls.map(([props]) => props.level.level);
  expect(levels).not.toContain(1);
  expect(lastBar()).toEqual({ xp: 105, level: 2 });
});

test("sayaç sıfırdan sayar", async () => {
  const g = gains([], [c("latte", 1)]);
  await render(<XpGain gains={g} reduceMotion={false} />, { wrapper: Providers });
  expect(screen.getByText("+0 XP")).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText("+30 XP")).toBeTruthy();
});
