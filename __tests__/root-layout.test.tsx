import { act } from "react";
import { useFonts } from "expo-font";
import { renderRouter, screen } from "expo-router/testing-library";
import { StyleSheet } from "react-native";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setSystemScheme } from "@/test-utils/themeMocks";
import { PALETTES } from "@/theme/palette";
import { FONTS } from "@/theme/typography";

beforeEach(() => setDeviceLanguage("tr"));

// Etiketin ya da en yakın atasının style dizisinden bir değer okur.
function flatStyle(node: { props: { style?: unknown } }): Record<string, unknown> {
  return (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, unknown>;
}

// Sekme çubuğunun kabuğu: role="tablist" görünümünün hemen üstündeki stilli View.
function findTabBar(): { props: { style?: unknown } } {
  type Json = { props?: { role?: string; style?: unknown }; children?: unknown[] };
  const walk = (n: unknown, parent: Json | null): Json | null => {
    if (!n || typeof n !== "object") return null;
    const node = n as Json;
    if (node.props?.role === "tablist") return parent;
    for (const c of node.children ?? []) {
      const hit = walk(c, node);
      if (hit) return hit;
    }
    return null;
  };
  const bar = walk(screen.toJSON(), null);
  if (!bar) throw new Error("sekme çubuğu bulunamadı");
  return bar as { props: { style?: unknown } };
}

test("koyu sistem temasında sekme çubuğu koyu yüzey rengini kullanır", async () => {
  await renderRouter("./app");
  act(() => setSystemScheme("dark"));
  const bar = flatStyle(findTabBar());
  expect(bar.backgroundColor).toBe(PALETTES.dark.surface);
  expect(bar.borderTopWidth).toBe(0);
  expect(bar.elevation).toBe(0);
});

test("yazı tipi yüklenemezse uygulama yine açılır", async () => {
  jest.mocked(useFonts).mockReturnValueOnce([false, new Error("x")]);
  await renderRouter("./app");
  expect(useFonts).toHaveBeenCalled();
  expect(screen.getAllByText("Keşfet").length).toBeGreaterThan(0);
});

test("yazı tipleri yüklenirken içerik gösterilmez", async () => {
  jest.mocked(useFonts).mockReturnValueOnce([false, null]);
  await renderRouter("./app");
  expect(screen.queryByText("Keşfet")).toBeNull();
});

test("aktif sekme etiketi yazı tipi semibold", async () => {
  await renderRouter("./app");
  const labels = screen.getAllByText("Keşfet");
  expect(flatStyle(labels[0]).fontFamily).toBe(FONTS.semibold);
});
