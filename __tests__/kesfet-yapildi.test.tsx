import { renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

beforeEach(() => {
  useUserStore.setState({ completions: [{ id: "a", recipeId: "latte", methodId: "makine", at: 1 }] });
});

test("yapılmış kahvenin kartı işaretli", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  expect(screen.getByRole("button", { name: "Latte, yapıldı" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Espresso, yapıldı" })).toBeNull();
  expect(screen.getAllByTestId("kart-yapildi")).toHaveLength(1);
});

test("İngilizce", async () => {
  setDeviceLanguage("en");
  await renderRouter("./app");
  expect(screen.getByRole("button", { name: "Latte, made" })).toBeTruthy();
});
