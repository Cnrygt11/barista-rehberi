import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import type { Completion } from "@/domain/userState";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { played } from "@/test-utils/played";

const c = (recipeId: string, methodId: string, at: number): Completion => ({
  id: `${recipeId}-${at}`,
  recipeId,
  methodId,
  at,
});

beforeEach(() => setDeviceLanguage("tr"));

const open = () => renderRouter("./app", { initialUrl: "/profil" });

test("boş durum: LV 1, çağrı Yol'a götürür", async () => {
  const app = await open();
  expect(screen.getByText("LV 1")).toBeTruthy();
  expect(screen.getByText("Çırak")).toBeTruthy();
  expect(screen.getByText("0 / 100 XP")).toBeTruthy();
  expect(screen.getByText("İlk kahveni yap, XP kazanmaya başla.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Rozetler 0 / 15" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Barista Yolu'na git" }));
  expect(screen).toHavePathname("/yol");
  expect(screen.getByText("SIRADAKİ")).toBeTruthy();
  // Sekme değişir, kök yığına ikinci bir sekme yapısı eklenmez.
  expect(app.getRouterState()!.routes[0].state!.routes.map((r) => r.name)).toEqual(["(tabs)"]);
});

test("kayıtlardan level, XP ve rozetler", async () => {
  useUserStore.setState({ completions: played([c("french-press", "press", 1), c("latte", "makine", 2)]) });
  await open();
  expect(screen.getByText("LV 2")).toBeTruthy();
  expect(screen.getByText("105 / 300 XP")).toBeTruthy();
  expect(screen.getByText("Toplam 2 kahve")).toBeTruthy();
  expect(screen.queryByText("İlk kahveni yap, XP kazanmaya başla.")).toBeNull();
  // Rozetler Profil'de listelenmez; düğme sayıyı gösterir. Latte sırası gelmeden yapıldı: Yolun Yarısı yok.
  expect(screen.queryByLabelText("İlk Fincan, kazanıldı")).toBeNull();
  expect(screen.getByRole("button", { name: "Rozetler 4 / 15" })).toBeTruthy();
});

test("Rozetler düğmesi Rozetler ekranını açar", async () => {
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Rozetler 0 / 15" }));
  expect(screen).toHavePathname("/rozetler");
});

test("tam 100 XP: level 2 başında", async () => {
  useUserStore.setState({
    // Dondurulmuş 10 adımlık ilk yapış: 10 × 10 = tam 100 XP.
    completions: [{ ...c("latte", "makine", 1), steps: 10 }],
  });
  await open();
  expect(screen.getByText("LV 2")).toBeTruthy();
  expect(screen.getByText("100 / 300 XP")).toBeTruthy();
  expect(screen.getByRole("progressbar").props.accessibilityValue).toEqual({ min: 100, max: 300, now: 100 });
});

test("İngilizce tekil", async () => {
  setDeviceLanguage("en");
  useUserStore.setState({ completions: [c("latte", "makine", 1)] });
  await open();
  expect(screen.getByText("1 coffee in total")).toBeTruthy();
  expect(screen.getByText("Apprentice")).toBeTruthy();
});

test("İngilizce çoğul", async () => {
  setDeviceLanguage("en");
  useUserStore.setState({ completions: [c("latte", "makine", 1), c("latte", "makine", 2)] });
  await open();
  expect(screen.getByText("2 coffees in total")).toBeTruthy();
});

test("dil ve tema ayarları hâlâ var", async () => {
  await open();
  expect(screen.getByLabelText("Dil")).toBeTruthy();
  expect(screen.getByLabelText("Görünüm")).toBeTruthy();
});
