import { act, fireEvent, renderRouter, screen, within } from "expo-router/testing-library";
import { router } from "expo-router";

import type { Completion } from "@/domain/userState";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { PALETTES } from "@/theme/palette";

// Test kataloğu: 1. bölüm Demlemenin temeli [french-press], 2. bölüm Espresso [espresso, latte].
const c = (recipeId: string, methodId: string, at: number): Completion => ({
  id: `${recipeId}-${at}`,
  recipeId,
  methodId,
  at,
  // Sırası gelince yapıldı: durağı tamamlar.
  stop: true,
});

beforeEach(() => setDeviceLanguage("tr"));

const open = () => renderRouter("./app", { initialUrl: "/yol" });
const stops = () => screen.getAllByTestId(/^yol-durak-/).map((el) => el.props.testID);

test("duraklar yukarıdan aşağıya, bölüm başlıklarıyla", async () => {
  await open();
  expect(screen.getByRole("header", { name: "Barista Yolu" })).toBeTruthy();
  // En üstteki önce: 1. durak en üstte, 3. en altta.
  expect(stops()).toEqual(["yol-durak-french-press", "yol-durak-espresso", "yol-durak-latte"]);
  expect(screen.getByRole("header", { name: "2. bölüm, Espresso, 0 / 2" })).toBeTruthy();
  expect(screen.getByRole("header", { name: "1. bölüm, Demlemenin temeli, 0 / 1" })).toBeTruthy();
});

test("boş durumda ilk durak sıradaki", async () => {
  await open();
  expect(screen.getByText("0 / 3")).toBeTruthy();
  const nextStop = screen.getByTestId("yol-durak-french-press");
  expect(within(nextStop).getByText("SIRADAKİ")).toHaveStyle({ color: PALETTES.light.text });
  expect(within(nextStop).getByText("Bu durakta +%50 XP")).toBeTruthy();
  expect(screen.getByRole("button", { name: "1. French Press, Oran ve süre, sıradaki, Bu durakta +%50 XP" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "2. Espresso, Shot'ı ayarlamak" })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "0 / 3 durak geçildi" })).toBeTruthy();
});

test("yapılan ve atlanan durak geçilmiş sayılır, sıradaki ilerler", async () => {
  useUserStore.setState({ completions: [c("french-press", "press", 1)], skipped: { ids: ["espresso"], updatedAt: 1 } });
  await open();
  expect(screen.getByText("2 / 3")).toBeTruthy();
  expect(screen.getByRole("button", { name: "1. French Press, Oran ve süre, yapıldı" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "2. Espresso, Shot'ı ayarlamak, atlandı" })).toBeTruthy();
  expect(within(screen.getByTestId("yol-durak-latte")).getByText("SIRADAKİ")).toBeTruthy();
  expect(screen.getAllByText("SIRADAKİ")).toHaveLength(1);
  expect(screen.getByRole("header", { name: "2. bölüm, Espresso, 1 / 2" })).toBeTruthy();
});

test("hepsi atlanınca Yol tamam ama rozet yok", async () => {
  useUserStore.setState({ skipped: { ids: ["french-press", "espresso", "latte"], updatedAt: 1 } });
  await open();
  expect(screen.getByText("Kahve Yolu tamam")).toBeTruthy();
  expect(screen.queryByText("SIRADAKİ")).toBeNull();
  expect(screen.getByRole("header", { name: "2. bölüm, Espresso, 2 / 2, geçildi" })).toBeTruthy();
  expect(screen.queryByLabelText(/rozet kazanıldı/)).toBeNull();
});

test("bölümün bütün kahveleri yapılınca rozet kazanıldı", async () => {
  useUserStore.setState({ completions: [c("espresso", "makine", 1), c("latte", "makine", 2)] });
  await open();
  expect(screen.getByRole("header", { name: "2. bölüm, Espresso, 2 / 2, geçildi, rozet kazanıldı" })).toBeTruthy();
  expect(screen.getByRole("header", { name: "1. bölüm, Demlemenin temeli, 0 / 1" })).toBeTruthy();
});

test("durağa dokununca ders kartı açılır, geri Yol'a döner, yığın büyümez", async () => {
  const app = await open();
  const rootNames = () => app.getRouterState()!.routes[0].state!.routes.map((r) => r.name);
  for (let i = 0; i < 2; i++) {
    await fireEvent.press(screen.getByRole("button", { name: "3. Latte, Mikroköpük" }));
    expect(screen).toHavePathname("/yol/latte");
    expect(rootNames()).toEqual(["(tabs)", "yol/[id]"]);
    await act(async () => router.back());
    expect(screen).toHavePathname("/yol");
    expect(rootNames()).toEqual(["(tabs)"]);
  }
});

test("İngilizce", async () => {
  setDeviceLanguage("en");
  await open();
  expect(screen.getByRole("header", { name: "Barista Path" })).toBeTruthy();
  expect(screen.getByText("UP NEXT")).toBeTruthy();
  expect(screen.getByRole("button", { name: "1. French Press, Ratio and time, up next, +50% XP at this stop" })).toBeTruthy();
  expect(screen.getByRole("header", { name: "Chapter 2, Espresso, 0 of 2" })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "0 of 3 stops passed" })).toBeTruthy();
});

// Telefonda: durak adı "1-French Press" biçiminde (numara ile ad arasında tire).
test("durak adı numarayla tireli", async () => {
  await open();
  expect(within(screen.getByTestId("yol-durak-french-press")).getByText("1-French Press")).toBeTruthy();
});
