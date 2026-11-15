import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Test kataloğu: espresso bölümü (2. bölüm) = espresso (durak 2), latte (durak 3).
beforeEach(() => setDeviceLanguage("tr"));

const open = (id: string) => renderRouter("./app", { initialUrl: `/yol/${id}` });

test("ders kartı: bölüm, durak, beceri ve üç bölüm", async () => {
  await open("latte");
  expect(screen.getByText("2. bölüm · Espresso")).toBeTruthy();
  expect(screen.getByText("Durak 3")).toBeTruthy();
  expect(screen.getByRole("header", { name: "Mikroköpük" })).toBeTruthy();
  expect(screen.getByText("Neden")).toBeTruthy();
  expect(screen.getByText("Mikroköpük neden önemli.")).toBeTruthy();
  expect(screen.getByText("Nasıl")).toBeTruthy();
  expect(screen.getByText("Mikroköpük: ilk adım.")).toBeTruthy();
  expect(screen.getByText("Mikroköpük: ikinci adım.")).toBeTruthy();
  expect(screen.getByText("Kaçın")).toBeTruthy();
  expect(screen.getByText("Mikroköpük: yaygın hata.")).toBeTruthy();
});

test("uygula düğmesi tarifin Detay ekranını açar", async () => {
  await open("latte");
  await fireEvent.press(screen.getByRole("button", { name: "Latte yaparak uygula" }));
  expect(screen).toHavePathname("/kahve/latte");
});

test("durağı atlamak kaydeder ve Yol'a döner", async () => {
  await open("latte");
  expect(screen.getByText("Ekipmanın yoksa atlayabilirsin. Atlanan duraktan XP ve rozet gelmez.")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Bu durağı atla" }));
  expect(useUserStore.getState().skipped.ids).toEqual(["latte"]);
  expect(screen).toHavePathname("/yol");
});

test("atlanmış durakta geri alma", async () => {
  useUserStore.setState({ skipped: { ids: ["latte"], updatedAt: 1 } });
  await open("latte");
  expect(screen.getByText("Atladın")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Bu durağı atla" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Atlamayı geri al" }));
  expect(useUserStore.getState().skipped.ids).toEqual([]);
  expect(screen.getByRole("button", { name: "Bu durağı atla" })).toBeTruthy();
});

test("tamamlanmış durakta işaret var, atlama yok", async () => {
  useUserStore.setState({ completions: [{ id: "a", recipeId: "latte", methodId: "makine", at: 1 }] });
  await open("latte");
  expect(screen.getByText("Bu durağı tamamladın")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Bu durağı atla" })).toBeNull();
  expect(screen.getByRole("button", { name: "Latte yaparak uygula" })).toBeTruthy();
});

test("İngilizce", async () => {
  setDeviceLanguage("en");
  await open("espresso");
  expect(screen.getByText("Chapter 2 · Espresso")).toBeTruthy();
  expect(screen.getByRole("header", { name: "Dialing in a shot" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Practise by making Espresso" })).toBeTruthy();
});

test("bilinmeyen durak çökmez", async () => {
  await open("yok");
  expect(screen.getByText("Kahve bulunamadı")).toBeTruthy();
});
