import { act, fireEvent, renderRouter, screen, within } from "expo-router/testing-library";
import { router } from "expo-router";

import type { Completion } from "@/domain/userState";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

const c = (recipeId: string, methodId: string, at: number): Completion => ({
  id: `${recipeId}-${at}`,
  recipeId,
  methodId,
  at,
});

beforeEach(() => setDeviceLanguage("tr"));

const open = () => renderRouter("./app", { initialUrl: "/yol" });
const stops = () => screen.getAllByTestId(/^yol-durak-/).map((el) => el.props.testID);

test("boş durumda ilk durak sıradaki", async () => {
  await open();
  expect(screen.getByRole("header", { name: "Barista Yolu" })).toBeTruthy();
  expect(screen.getByText("0 / 3")).toBeTruthy();
  expect(stops()).toEqual(["yol-durak-french-press", "yol-durak-espresso", "yol-durak-latte"]);
  const nextStop = screen.getByTestId("yol-durak-french-press");
  expect(within(nextStop).getByText("SIRADAKİ")).toBeTruthy();
  expect(within(nextStop).getByText("İlk yapışta +%50 XP")).toBeTruthy();
  expect(screen.getByRole("button", { name: "1. French Press, 5 adımlı, sıradaki, İlk yapışta +%50 XP" })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "0 / 3 kahve yapıldı" })).toBeTruthy();
});

test("yapılan durak işaretli, sıradaki ilerler", async () => {
  useUserStore.setState({ completions: [c("french-press", "press", 1)] });
  await open();
  expect(screen.getByText("1 / 3")).toBeTruthy();
  expect(screen.getByRole("button", { name: "1. French Press, 5 adımlı, yapıldı" })).toBeTruthy();
  expect(within(screen.getByTestId("yol-durak-espresso")).getByText("SIRADAKİ")).toBeTruthy();
  expect(screen.getAllByText("SIRADAKİ")).toHaveLength(1);
});

test("hepsi yapılınca tamam, sıradaki yok", async () => {
  useUserStore.setState({
    completions: [c("french-press", "press", 1), c("espresso", "makine", 2), c("latte", "makine", 3)],
  });
  await open();
  expect(screen.getByText("Barista Yolu tamam")).toBeTruthy();
  expect(screen.queryByText("SIRADAKİ")).toBeNull();
  expect(screen.queryByText("İlk yapışta +%50 XP")).toBeNull();
});

test("durağa dokununca Detay açılır, geri Yol'a döner, yığın büyümez", async () => {
  const app = await open();
  const rootNames = () => app.getRouterState()!.routes[0].state!.routes.map((r) => r.name);
  for (let i = 0; i < 2; i++) {
    await fireEvent.press(screen.getByRole("button", { name: "3. Latte, 3 adımlı" }));
    expect(screen).toHavePathname("/kahve/latte");
    expect(screen.getByRole("button", { name: "Yapmaya başla" })).toBeTruthy();
    expect(rootNames()).toEqual(["(tabs)", "kahve/[id]/index"]);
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
  expect(screen.getByRole("button", { name: "1. French Press, 5 steps, up next, +50% XP on first make" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "2. Espresso, 3 steps" })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "0 of 3 coffees made" })).toBeTruthy();
});
