import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";

import type { Completion } from "@/domain/userState";
import { celebrate } from "@/feedback/celebrate";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setReducedMotion } from "@/test-utils/motionMocks";
import { played } from "@/test-utils/played";

jest.mock("@/feedback/celebrate", () => ({ celebrate: jest.fn(() => Promise.resolve()) }));
jest.mock("@/feedback/alert", () => ({ alertTimerDone: jest.fn(() => Promise.resolve()) }));

const celebrateMock = celebrate as jest.Mock;
const c = (recipeId: string, methodId: string, at: number): Completion => ({
  id: `${recipeId}-${at}`,
  recipeId,
  methodId,
  at,
});

beforeEach(() => {
  setDeviceLanguage("tr");
  setReducedMotion(true);
  celebrateMock.mockClear();
});
afterEach(() => jest.useRealTimers());

const next = () => fireEvent.press(screen.getByRole("button", { name: "İleri" }));

/** Latte'yi açıp son adıma gider. */
async function toLastStep() {
  await renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine" });
  await next();
  await next();
}

const done = () => fireEvent.press(screen.getByRole("button", { name: "Yaptım!" }));

test("Yaptım kayıt ekler ve kazanımı gösterir", async () => {
  await toLastStep();
  await done();
  const { completions } = useUserStore.getState();
  expect(completions).toHaveLength(1);
  expect(completions[0]).toMatchObject({ recipeId: "latte", methodId: "makine" });
  expect(screen.getByText("+60 XP")).toBeTruthy();
  expect(screen.getByText("İlk Fincan")).toBeTruthy();
  expect(screen.queryByText("Yol bonusu")).toBeNull();
  expect(celebrateMock).toHaveBeenCalledTimes(1);
});

test("level atlama ve yeni rozetler", async () => {
  useUserStore.setState({ completions: played([c("french-press", "press", 1)]) }); // Yol bonusu kayıtta
  await toLastStep();
  await done();
  expect(screen.getByText("+60 XP")).toBeTruthy();
  expect(screen.getByText("LEVEL 2 · Çırak")).toBeTruthy();
  expect(screen.getByText("Yolun Yarısı")).toBeTruthy();
  expect(screen.getByText("Sütlü Severler")).toBeTruthy();
  expect(screen.queryByText("İlk Fincan")).toBeNull();
  expect(
    screen.getByLabelText("60 XP kazandın. Yeni level: 2, Çırak. Yeni rozetler: Sütlü Severler, Yolun Yarısı."),
  ).toBeTruthy();
  expect(screen.getByText("Yeni rozetler")).toBeTruthy();
});

test("tek rozette tekil başlık", async () => {
  // 5. latte yalnızca Sabah Rutini'ni verir.
  useUserStore.setState({ completions: [1, 2, 3, 4].map((at) => c("latte", "makine", at)) });
  await toLastStep();
  await done();
  expect(screen.getByText("Yeni rozet")).toBeTruthy();
  expect(screen.getByText("Sabah Rutini")).toBeTruthy();
  expect(screen.getByLabelText(/Yeni rozet: Sabah Rutini\.$/)).toBeTruthy();
});

test("kapanışta iç öğeler ekran okuyucuda ayrıca odaklanmaz", async () => {
  useUserStore.setState({ completions: [c("french-press", "press", 1)] });
  await toLastStep();
  await done();
  expect(screen.queryByRole("progressbar")).toBeNull();
  expect(screen.queryByLabelText("Sütlü Severler, kazanıldı")).toBeNull();
});

test("İngilizce çoğul rozet", async () => {
  setDeviceLanguage("en");
  useUserStore.setState({ completions: [c("french-press", "press", 1)] });
  await renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine" });
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await fireEvent.press(screen.getByRole("button", { name: "I made it!" }));
  expect(screen.getByText("New badges")).toBeTruthy();
  expect(screen.getByLabelText(/New badges: Milk Lover, Halfway There\.$/)).toBeTruthy();
});

test("Yol bonusu", async () => {
  useUserStore.setState({ completions: [c("french-press", "press", 1), c("espresso", "makine", 2)] });
  await toLastStep();
  await done();
  expect(screen.getByText("+90 XP")).toBeTruthy();
  expect(screen.getByText("Yol bonusu")).toBeTruthy();
});

test("animasyonlu sayaç sonunda toplam XP", async () => {
  setReducedMotion(false);
  jest.useFakeTimers();
  await toLastStep();
  await done();
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText("+60 XP")).toBeTruthy();
});

test("Kapat ile çıkınca kayıt yok", async () => {
  await toLastStep();
  await fireEvent.press(screen.getByRole("button", { name: "Kapat" }));
  expect(useUserStore.getState().completions).toHaveLength(0);
});
