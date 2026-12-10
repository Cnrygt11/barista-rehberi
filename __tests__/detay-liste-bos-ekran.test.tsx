import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Telefonda (2026-11-15): Mutfağım hiç açılmamışken Keşfet → Detay → "Alışveriş listesini aç"
// bomboş bir ekran açıyor ve hiç dolmuyor. Liste görünür olmalı. (2026-12-10: liste artık
// Detay'ın üstünde kendi ekranında açılır.)
test("Mutfağım hiç açılmamışken Detay'dan alışveriş listesi açılır ve görünür", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  await fireEvent.press(screen.getAllByText("Latte")[0]);
  await waitFor(() => expect(screen).toHavePathname("/kahve/latte"));
  await fireEvent.press(screen.getByRole("button", { name: "Eksikleri listeye ekle" }));
  await fireEvent.press(screen.getByRole("button", { name: "Alışveriş listesini aç" }));
  await waitFor(() => expect(screen).toHavePathname("/alisveris"));
  expect(screen.getByRole("header", { name: "Alışveriş listesi" })).toBeTruthy();
  expect(screen.getByRole("checkbox", { name: "Süt" })).toBeTruthy();
});
