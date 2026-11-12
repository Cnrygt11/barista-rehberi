import { renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

beforeEach(() => {
  useUserStore.setState({ completions: [{ id: "a", recipeId: "latte", methodId: "makine", at: 1 }] });
});

test("yapılmış kahvenin kartı işaretli", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  // Yapılmış kart da ayrıntıları okur; "yapıldı" sona eklenir.
  expect(
    screen.getByRole("button", { name: "Latte, Orta, 250 ml, Sertlik: 1/3, Tatlılık: 1/3, Sütlülük: 3/3, yapıldı" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Espresso, Orta, 36 ml, Sertlik: 3/3, Tatlılık: 0/3, Sütlülük: 0/3" }),
  ).toBeTruthy();
  expect(screen.getAllByTestId("kart-yapildi")).toHaveLength(1);
});

test("İngilizce", async () => {
  setDeviceLanguage("en");
  await renderRouter("./app");
  expect(screen.getByRole("button", { name: /^Latte, Medium, 250 ml, .*, made$/ })).toBeTruthy();
});
