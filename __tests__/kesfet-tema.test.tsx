import { render } from "@testing-library/react-native";
import { fireEvent, renderRouter, screen, within } from "expo-router/testing-library";
import { StyleSheet } from "react-native";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setSystemScheme } from "@/test-utils/themeMocks";
import { PALETTES } from "@/theme/palette";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { ProfileMeter } from "@/ui/ProfileMeter";

beforeEach(() => setDeviceLanguage("tr"));

const bgOf = (el: { props: { style?: unknown } }) =>
  StyleSheet.flatten(el.props.style as never)?.backgroundColor;

test("kart porsiyonu iri rakamla gösterir", async () => {
  await renderRouter("./app");
  const latte = screen.getByRole("button", { name: /Latte/ });
  const number = within(latte).getByText("250");
  expect(within(latte).getByText("ml")).toBeTruthy();
  expect(StyleSheet.flatten(number.props.style).color).toBe(PALETTES.light.number);
});

test("koyu temada liste zemini koyu", async () => {
  setSystemScheme("dark");
  await renderRouter("./app");
  expect(bgOf(screen.getByTestId("kesfet-liste"))).toBe(PALETTES.dark.bg);
});

// Açık paletin surface/selected değerleri eski sabit renklerle aynı; koyu tema
// testin gerçekten temayı ölçmesini sağlar.
test("seçili çip seçili renkleri kullanır", async () => {
  setSystemScheme("dark");
  await renderRouter("./app");
  expect(bgOf(screen.getByRole("button", { name: "Demleme" }))).toBe(PALETTES.dark.surface);
  await fireEvent.press(screen.getByText("Demleme"));
  expect(bgOf(screen.getByRole("button", { name: "Demleme" }))).toBe(PALETTES.dark.selected);
});

test("gösterge dolu bölmeleri meterFill, boşları track renginde", async () => {
  setSystemScheme("dark");
  await render(
    <ThemeProvider>
      <ProfileMeter label="Sertlik" value={2} />
    </ThemeProvider>,
  );
  const meter = screen.getByLabelText("Sertlik: 2/3");
  const segments = within(meter).getAllByTestId("meter-segment");
  expect(segments.map(bgOf)).toEqual([
    PALETTES.dark.meterFill,
    PALETTES.dark.meterFill,
    PALETTES.dark.track,
  ]);
});
