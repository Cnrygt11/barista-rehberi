import { renderRouter, screen, within } from "expo-router/testing-library";

import type { Completion } from "@/domain/userState";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "makine", at });
// Şerit kartının ekran okuyucu etiketi yalnızca ad (ve not); liste kartı ayrıntıları da okur.
const stripCard = (label: string) => screen.getByRole("button", { name: label });

test("favori ve kayıt yokken iki şerit de yok", async () => {
  await renderRouter("./app");
  expect(screen.queryByText("Your favorites")).toBeNull();
  expect(screen.queryByText("Your most made")).toBeNull();
});

test("favoriler şeridi, son eklenen önce; katalogda olmayan görünmez", async () => {
  useUserStore.setState({ favorites: { ids: ["espresso", "yok", "latte"], updatedAt: 1 } });
  await renderRouter("./app");
  expect(screen.getByText("Your favorites")).toBeTruthy();
  const names = screen
    .getAllByRole("button")
    .map((b) => b.props.accessibilityLabel)
    .filter((l: string) => l === "Latte" || l === "Espresso");
  expect(names).toEqual(["Latte", "Espresso"]);
});

test("en sık yapılanlar şeridi ×N ve ekran okuyucu metni", async () => {
  useUserStore.setState({ completions: [c("latte", 1), c("espresso", 2), c("latte", 3), c("latte", 4)] });
  await renderRouter("./app");
  expect(screen.getByText("Your most made")).toBeTruthy();
  const latte = stripCard("Latte, made 3 times");
  expect(within(latte).getByText("×3")).toBeTruthy();
  expect(stripCard("Espresso, made once")).toBeTruthy();
});

test("mutfak boşken de şeritler tanıtımla birlikte görünür (Türkçe)", async () => {
  setDeviceLanguage("tr");
  useUserStore.setState({ favorites: { ids: ["latte"], updatedAt: 1 }, completions: [c("espresso", 1)] });
  await renderRouter("./app");
  expect(screen.getByText("Mutfağında ne var?")).toBeTruthy();
  expect(screen.getByText("Favorilerin")).toBeTruthy();
  expect(screen.getByText("En sık yaptıkların")).toBeTruthy();
  expect(stripCard("Espresso, 1 kez yapıldı")).toBeTruthy();
  // Sıra: favoriler, en sık yapılanlar, sonra mutfak tanıtımı.
  const order = ["Favorilerin", "En sık yaptıkların", "Mutfağında ne var?"];
  const texts = screen.getAllByText(/^(Favorilerin|En sık yaptıkların|Mutfağında ne var\?)$/).map((n) => n.props.children);
  expect(texts).toEqual(order);
});

// Kullanıcı isteği: "En sık yaptıkların" başlığının önünde sayı yok; diğer şeritler sayısını gösterir.
test("en sık yapılanlar başlığında sayı yok", async () => {
  useUserStore.setState({ favorites: { ids: ["latte"], updatedAt: 1 }, completions: [c("espresso", 1), c("latte", 2)] });
  await renderRouter("./app");
  expect(screen.getByText("Your most made")).toBeTruthy();
  expect(screen.getAllByTestId("serit-sayi").map((n) => n.props.children)).toEqual([1]);
});
