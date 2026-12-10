import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Telefon notu (2026-12-10): Detay'dan açılan alışveriş listesi kendi ekranı; Mutfağım'daki listeyle aynı.
beforeEach(() => setDeviceLanguage("tr"));

test("liste ekranı başlık ve listedeki öğeler", async () => {
  useUserStore.getState().addMissing(["sut"]);
  await renderRouter("./app", { initialUrl: "/alisveris" });
  expect(screen.getByRole("header", { name: "Alışveriş listesi" })).toBeTruthy();
  expect(screen.getByRole("checkbox", { name: "Süt" })).toBeTruthy();
});

test("boş liste", async () => {
  await renderRouter("./app", { initialUrl: "/alisveris" });
  expect(screen.getByText("Listen boş")).toBeTruthy();
});

test("seçilenleri mutfağa göndermek burada da çalışır", async () => {
  useUserStore.getState().addMissing(["sut", "buz"]);
  await renderRouter("./app", { initialUrl: "/alisveris" });
  await fireEvent.press(screen.getByRole("checkbox", { name: "Süt" }));
  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri mutfağa gönder" }));
  await fireEvent.press(screen.getByRole("button", { name: "Gönder" }));
  expect(useUserStore.getState().inventory.ids).toContain("sut");
});

test("derin linkle açıldıysa geri Mutfağım'a gider", async () => {
  await renderRouter("./app", { initialUrl: "/alisveris" });
  await fireEvent.press(screen.getByRole("button", { name: "Geri dön" }));
  await waitFor(() => expect(screen).toHavePathname("/mutfagim"));
});

test("İngilizce başlık", async () => {
  setDeviceLanguage("en");
  await renderRouter("./app", { initialUrl: "/alisveris" });
  expect(screen.getByRole("header", { name: "Shopping list" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Go back" })).toBeTruthy();
});
