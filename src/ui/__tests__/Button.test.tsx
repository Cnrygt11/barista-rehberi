import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { PALETTES } from "@/theme/palette";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { setSystemScheme } from "@/test-utils/themeMocks";
import { Button } from "../Button";

const Providers = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </LanguageProvider>
);

const pressableStyle = () => StyleSheet.flatten(screen.getByRole("button").props.style);
const textStyle = () => StyleSheet.flatten(screen.getByText("Etiket").props.style);

describe("Button", () => {
  test("primary seçili renkleri kullanır", async () => {
    await render(<Button label="Etiket" onPress={() => {}} />, { wrapper: Providers });
    expect(pressableStyle().backgroundColor).toBe(PALETTES.light.selected);
    expect(textStyle().color).toBe(PALETTES.light.onSelected);
  });

  test("secondary bg üstünde surface, surface üstünde track", async () => {
    const view = await render(<Button label="Etiket" onPress={() => {}} variant="secondary" />, {
      wrapper: Providers,
    });
    expect(pressableStyle().backgroundColor).toBe(PALETTES.light.surface);
    expect(textStyle().color).toBe(PALETTES.light.text);
    await view.rerender(<Button label="Etiket" onPress={() => {}} variant="secondary" on="surface" />);
    expect(pressableStyle().backgroundColor).toBe(PALETTES.light.track);
  });

  test("basınca onPress çağrılır, rol button", async () => {
    const onPress = jest.fn();
    await render(<Button label="Etiket" onPress={onPress} accessibilityLabel="Açıklama" />, {
      wrapper: Providers,
    });
    expect(screen.getByRole("button", { name: "Açıklama" })).toBeTruthy();
    await fireEvent.press(screen.getByRole("button"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test("koyu temada primary koyu paleti kullanır", async () => {
    setSystemScheme("dark");
    await render(<Button label="Etiket" onPress={() => {}} />, { wrapper: Providers });
    expect(pressableStyle().backgroundColor).toBe(PALETTES.dark.selected);
    expect(textStyle().color).toBe(PALETTES.dark.onSelected);
  });

  test("tema değişince renkler güncellenir", async () => {
    await render(<Button label="Etiket" onPress={() => {}} />, { wrapper: Providers });
    await act(async () => setSystemScheme("dark"));
    expect(pressableStyle().backgroundColor).toBe(PALETTES.dark.selected);
  });
});
