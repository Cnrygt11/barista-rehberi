import { StyleSheet } from "react-native";
import { renderRouter, screen } from "expo-router/testing-library";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

beforeEach(() => setDeviceLanguage("tr"));

const TOP = 40;

jest.mock("react-native-safe-area-context", () => ({
  ...jest.requireActual("react-native-safe-area-context"),
  useSafeAreaInsets: () => ({ top: 40, bottom: 0, left: 0, right: 0 }),
}));

test("Keşfet üst boşluğu durum çubuğu yüksekliğini içerir", async () => {
  await renderRouter("./app");
  const style = StyleSheet.flatten(screen.getByTestId("kesfet-liste").props.contentContainerStyle);
  expect(style.paddingTop).toBeGreaterThanOrEqual(TOP);
});

test("Detay fotoğrafı ekranın üstünden başlar, geri butonu durum çubuğunun altında", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  const content = StyleSheet.flatten(
    screen.getByTestId("detay-kaydirma").props.contentContainerStyle,
  );
  expect(content.paddingTop ?? 0).toBe(0);
  const back = StyleSheet.flatten(screen.getByLabelText("Geri dön").props.style);
  expect(back.top).toBeGreaterThanOrEqual(TOP);
});

test("Kahve bulunamadı ekranı durum çubuğunun altında kalır", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/yok" });
  const style = StyleSheet.flatten(screen.getByTestId("detay-bulunamadi").props.style);
  expect(style.paddingTop).toBeGreaterThanOrEqual(TOP);
});
