import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Telefonda (2026-11-15): Mutfağım hiç açılmamışken Keşfet → Detay → "Alışveriş listesini aç"
// bomboş bir ekran açıyor ve hiç dolmuyor. Liste görünür olmalı.
test("Mutfağım hiç açılmamışken Detay'dan alışveriş listesi açılır ve görünür", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  await fireEvent.press(screen.getAllByText("Latte")[0]);
  await waitFor(() => expect(screen).toHavePathname("/kahve/latte"));
  await fireEvent.press(screen.getByRole("button", { name: "Eksikleri listeye ekle" }));
  await fireEvent.press(screen.getByRole("button", { name: "Alışveriş listesini aç" }));
  await waitFor(() => expect(screen).toHavePathname("/mutfagim"));
  expect(screen.getByRole("header", { name: "Mutfağım" })).toBeTruthy();
  expect(screen.getByRole("checkbox", { name: "Süt" })).toBeTruthy();
  expect(screen.getByRole("radio", { name: /^Alışveriş/ }).props.accessibilityState).toMatchObject({ checked: true });
});
