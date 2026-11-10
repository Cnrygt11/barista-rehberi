import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import {
  getStoredLang,
  setDeviceLanguage,
  setStoredLang,
} from "@/test-utils/i18nMocks";

test("telefon İngilizceyse sekmeler İngilizce", async () => {
  setDeviceLanguage("en");
  await renderRouter("./app");
  expect(screen.getAllByText("Discover").length).toBeGreaterThan(0);
  expect(screen.getAllByText("My Kitchen").length).toBeGreaterThan(0);
});

test("telefon Almancaysa İngilizce", async () => {
  setDeviceLanguage("de");
  await renderRouter("./app");
  expect(screen.getAllByText("Discover").length).toBeGreaterThan(0);
});

test("telefon Türkçeyse Türkçe", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  expect(screen.getAllByText("Keşfet").length).toBeGreaterThan(0);
});

test("Profil'den dil değişimi anında yansır", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  expect(screen.getByText("Bugün ne içelim?")).toBeTruthy();

  await fireEvent.press(screen.getAllByText("Profil")[0]);
  const english = screen.getByRole("radio", { name: "English" });
  expect(english.props.accessibilityState).toMatchObject({ checked: false });
  await fireEvent.press(english);
  expect(screen.getByRole("radio", { name: "English" }).props.accessibilityState).toMatchObject({
    checked: true,
  });
  expect(screen.getAllByText("Profile").length).toBeGreaterThan(0);

  await fireEvent.press(screen.getAllByText("Discover")[0]);
  expect(screen.getByText("What shall we drink today?")).toBeTruthy();
  expect(getStoredLang()).toBe("en");
});

test("kayıtlı dil telefon dilinden önce gelir", async () => {
  setStoredLang("en");
  setDeviceLanguage("tr");
  await renderRouter("./app");
  expect(screen.getAllByText("Discover").length).toBeGreaterThan(0);
});

test("Detay İngilizce", async () => {
  setDeviceLanguage("en");
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByRole("button", { name: "With a moka pot" })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "With a moka pot" }));
  expect(screen.getByText("Milk")).toBeTruthy();
  expect(screen.getByText("200 ml")).toBeTruthy();
});
