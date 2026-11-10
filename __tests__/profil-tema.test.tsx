import { fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { StyleSheet } from "react-native";

import { getStoredTheme, setDeviceLanguage } from "@/test-utils/i18nMocks";
import { PALETTES } from "@/theme/palette";

beforeEach(() => setDeviceLanguage("tr"));

const checkedOf = (name: string) =>
  screen.getByRole("radio", { name }).props.accessibilityState?.checked;

test("Koyu seçilince uygulama koyuya geçer ve kaydedilir", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getAllByText("Profil")[0]);
  await fireEvent.press(screen.getByRole("radio", { name: "Koyu" }));
  expect(checkedOf("Koyu")).toBe(true);
  expect(getStoredTheme()).toBe("dark");

  await fireEvent.press(screen.getAllByText("Keşfet")[0]);
  const list = screen.getByTestId("kesfet-liste");
  expect(StyleSheet.flatten(list.props.style).backgroundColor).toBe(PALETTES.dark.bg);
});

test("görünüm seçenekleri radio rolünde", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getAllByText("Profil")[0]);
  // Kapsayıcı `accessible` değil (radyolar ayrı odaklanabilsin); rol prop'tan okunur.
  expect(screen.getByLabelText("Görünüm").props.accessibilityRole).toBe("radiogroup");
  expect(checkedOf("Sistem")).toBe(true);
  expect(checkedOf("Açık")).toBe(false);
  expect(checkedOf("Koyu")).toBe(false);
});

test("dil değişimi temayı, tema değişimi dili sıfırlamaz", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getAllByText("Profil")[0]);
  await fireEvent.press(screen.getByRole("radio", { name: "Koyu" }));
  await fireEvent.press(screen.getByRole("radio", { name: "English" }));
  expect(checkedOf("Dark")).toBe(true);
  expect(checkedOf("English")).toBe(true);
  expect(screen.getAllByText("Profile").length).toBeGreaterThan(0);
});
