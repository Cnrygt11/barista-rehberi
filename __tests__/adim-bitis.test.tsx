import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { AppState } from "react-native";

import * as closing from "@/animation/closing";
import * as badges from "@/domain/badges";
import type { Completion } from "@/domain/userState";
import { celebrate } from "@/feedback/celebrate";
import { useUserStore } from "@/store/userStore";
import { serializeUserState } from "@/domain/userState";
import { hydrateUserStore } from "@/store/userStore";
import { setDeviceLanguage, setKvReadThrows, setStoredValue } from "@/test-utils/i18nMocks";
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

// İnceleme R2/R3: açılışta kayıt okunamadıysa "Yaptım!" önce kaydı okur; yeni kayıt gerçek
// geçmişe göre damgalanır ve kapanış yalnızca bu kaydın kazancını gösterir.
test("okuma hatasından sonraki Yaptım! gerçek geçmişe göre kazanç gösterir", async () => {
  setStoredValue(
    "user-state",
    serializeUserState({
      favorites: { ids: [], updatedAt: 0 },
      skipped: { ids: [], updatedAt: 0 },
      inventory: { ids: [], updatedAt: 0 },
      shoppingList: { items: [], updatedAt: 0 },
      completions: [c("latte", "makine", 1), c("french-press", "press", 2)], // eski biçim: bonus yok
    }),
  );
  setKvReadThrows(true);
  hydrateUserStore();
  setKvReadThrows(false);
  await toLastStep();
  await done();
  // Latte tekrarı (3 adım × 3): 9 XP; yeni rozet yok, geçmiş "yeni kazanılmış" sayılmaz.
  expect(screen.getByText("+9 XP")).toBeTruthy();
  expect(screen.queryByText("İlk Fincan")).toBeNull();
  const { completions } = useUserStore.getState();
  expect(completions).toHaveLength(3);
  expect(completions.find((x) => x.at > 2)!.bonus).toBeUndefined();
});

// Aşama sonu incelemesi 7: "Yaptım!"da kazanım hesabı ortak önbellekten gelir; önceki durum
// yeniden hesaplanmaz. Rozet kuralları: önceki durum (1), damga için yeni kayıtla (2),
// sonraki durum (3). Önceki durum ikinci kez hesaplanmamalı.
test("Yaptım!'da rozet hesabı önceki durum için tekrarlanmaz", async () => {
  const spy = jest.spyOn(badges, "earnedBadges");
  await toLastStep();
  spy.mockClear();
  await done();
  expect(spy).toHaveBeenCalledTimes(3);
  spy.mockRestore();
});

// Kapanış sahnesi sabit bir latte değil, yapılan kahvenin kendi yönteminden üretilir.
test("kapanış sahnesi yapılan kahvenin yönteminden gelir", async () => {
  const spy = jest.spyOn(closing, "closingScene");
  await renderRouter("./app", { initialUrl: "/kahve/french-press/adim" });
  for (let i = 0; i < 4; i++) await next();
  await done();
  expect(spy).toHaveBeenCalledWith(expect.objectContaining({ id: "press" }));
  expect(spy.mock.results[0].value).toMatchObject({ type: "steam", vessel: "cup", params: { base: ["brewedCoffee"] } });
  spy.mockRestore();
});

// Temizlik turu: kapanış sahnesi bir kez kurulur; ekran yeniden çizilince (ör. ön plana dönüş)
// yeni spec üretilmez, memo'lu SceneCanvas yeniden hesaplanmaz.
test("kapanış sahnesi yeniden çizimde tekrar kurulmaz", async () => {
  const spy = jest.spyOn(closing, "closingScene");
  await toLastStep();
  await done();
  expect(spy).toHaveBeenCalledTimes(1);
  const calls = (AppState.addEventListener as jest.Mock).mock.calls.filter(([type]) => type === "change");
  await act(async () => calls.forEach(([, handler]) => handler("active")));
  expect(spy).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});

test("Yaptım kayıt ekler ve kazanımı gösterir", async () => {
  await toLastStep();
  await done();
  const { completions } = useUserStore.getState();
  expect(completions).toHaveLength(1);
  expect(completions[0]).toMatchObject({ recipeId: "latte", methodId: "makine" });
  expect(screen.getByText("+30 XP")).toBeTruthy();
  expect(screen.getByText("İlk Fincan")).toBeTruthy();
  expect(screen.queryByText("Yol bonusu")).toBeNull();
  expect(celebrateMock).toHaveBeenCalledTimes(1);
});

test("level atlama ve yeni rozetler", async () => {
  // French press yapıldı, espresso atlandı: latte sıradaki durak (Yol bonusuyla 45 XP).
  useUserStore.setState({
    completions: played([c("french-press", "press", 1)]),
    skipped: { ids: ["espresso"], updatedAt: 1 },
  });
  await toLastStep();
  await done();
  expect(screen.getByText("+45 XP")).toBeTruthy();
  expect(screen.getByText("LEVEL 2 · Çırak")).toBeTruthy();
  expect(screen.getByText("Yolun Yarısı")).toBeTruthy();
  expect(screen.getByText("Sütlü Severler")).toBeTruthy();
  expect(screen.queryByText("İlk Fincan")).toBeNull();
  expect(
    screen.getByLabelText(/^45 XP kazandın\..*Yeni level: 2, Çırak\. Yeni rozetler: Sütlü Severler, Yolun Yarısı\.$/),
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
  useUserStore.setState({
    completions: [{ ...c("french-press", "press", 1), stop: true }],
    skipped: { ids: ["espresso"], updatedAt: 1 },
  });
  await renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine" });
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await fireEvent.press(screen.getByRole("button", { name: "I made it!" }));
  expect(screen.getByText("New badges")).toBeTruthy();
  expect(screen.getByLabelText(/New badges: Milk Lover, Halfway There\.$/)).toBeTruthy();
});

test("Yol bonusu", async () => {
  useUserStore.setState({
    completions: [{ ...c("french-press", "press", 1), stop: true }, { ...c("espresso", "makine", 2), stop: true }],
  });
  await toLastStep();
  await done();
  expect(screen.getByText("+45 XP")).toBeTruthy();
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
  expect(screen.getByText("+30 XP")).toBeTruthy();
});

test("Kapat ile çıkınca kayıt yok", async () => {
  await toLastStep();
  await fireEvent.press(screen.getByRole("button", { name: "Kapat" }));
  expect(useUserStore.getState().completions).toHaveLength(0);
});
