import { act, renderHook } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import {
  getStoredTheme,
  setKvReadThrows,
  setKvWriteThrows,
  setStoredTheme,
} from "@/test-utils/i18nMocks";
import { setSystemScheme } from "@/test-utils/themeMocks";
import { PALETTES } from "../palette";
import { makeStyles, ThemeProvider, useTheme } from "../ThemeProvider";
import { TYPE } from "../typography";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe("ThemeProvider", () => {
  test("kayıt yoksa sistem temasını izler", async () => {
    setSystemScheme("dark");
    const { result } = await renderHook(() => useTheme(), { wrapper });
    expect(result.current.mode).toBe("system");
    expect(result.current.scheme).toBe("dark");
  });

  test("kayıtlı mod sistemin önüne geçer", async () => {
    setStoredTheme("light");
    setSystemScheme("dark");
    const { result } = await renderHook(() => useTheme(), { wrapper });
    expect(result.current.mode).toBe("light");
    expect(result.current.scheme).toBe("light");
  });

  test("geçersiz kayıt sistem'e düşer", async () => {
    setStoredTheme("fr");
    const { result } = await renderHook(() => useTheme(), { wrapper });
    expect(result.current.mode).toBe("system");
  });

  test("kv okuma hatası çökmez", async () => {
    setKvReadThrows(true);
    const { result } = await renderHook(() => useTheme(), { wrapper });
    expect(result.current.mode).toBe("system");
  });

  test("sistem teması okunamazsa light", async () => {
    setSystemScheme(null);
    const { result } = await renderHook(() => useTheme(), { wrapper });
    expect(result.current.scheme).toBe("light");
  });

  test("setMode kv'ye yazar ve paleti değiştirir", async () => {
    const { result } = await renderHook(() => useTheme(), { wrapper });
    await act(async () => result.current.setMode("dark"));
    expect(getStoredTheme()).toBe("dark");
    expect(result.current.mode).toBe("dark");
    expect(result.current.c).toBe(PALETTES.dark);
    expect(result.current.type).toBe(TYPE);
  });

  test("kv yazma hatası çökmez", async () => {
    setKvWriteThrows(true);
    const { result } = await renderHook(() => useTheme(), { wrapper });
    await act(async () => result.current.setMode("dark"));
    expect(result.current.scheme).toBe("dark");
  });

  test("sistem değişince güncellenir", async () => {
    const { result } = await renderHook(() => useTheme(), { wrapper });
    expect(result.current.scheme).toBe("light");
    await act(async () => setSystemScheme("dark"));
    expect(result.current.scheme).toBe("dark");
  });

  test("sabit modda sistem değişimi yok sayılır", async () => {
    setStoredTheme("light");
    const { result } = await renderHook(() => useTheme(), { wrapper });
    await act(async () => setSystemScheme("dark"));
    expect(result.current.scheme).toBe("light");
  });

  test("sağlayıcı dışında hata", async () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    await expect(renderHook(() => useTheme())).rejects.toThrow(
      "useTheme must be used inside <ThemeProvider>",
    );
    spy.mockRestore();
  });
});

describe("makeStyles", () => {
  const useStyles = makeStyles(({ c, type }) =>
    StyleSheet.create({
      box: { backgroundColor: c.bg, ...type.body },
    }),
  );

  test("palet ve yazı ölçeğiyle stil üretir, scheme değişince yeniden hesaplar", async () => {
    const { result } = await renderHook(
      () => ({ styles: useStyles(), theme: useTheme() }),
      { wrapper },
    );
    expect(result.current.styles.box).toMatchObject({
      backgroundColor: PALETTES.light.bg,
      fontSize: TYPE.body.fontSize,
    });
    await act(async () => result.current.theme.setMode("dark"));
    expect(result.current.styles.box).toMatchObject({
      backgroundColor: PALETTES.dark.bg,
    });
  });

  // B6: stil fabrikası tema başına bir kez çalışır; bileşen örnekleri aynı nesneyi paylaşır.
  test("aynı temada fabrika bir kez çalışır, örnekler aynı nesneyi paylaşır", async () => {
    const factory = jest.fn(({ c }: { c: typeof PALETTES.light }) => StyleSheet.create({ box: { backgroundColor: c.bg } }));
    const useShared = makeStyles(factory);
    const { result } = await renderHook(
      () => ({ a: useShared(), b: useShared(), theme: useTheme() }),
      { wrapper },
    );
    expect(result.current.a).toBe(result.current.b);
    expect(factory).toHaveBeenCalledTimes(1);

    await act(async () => result.current.theme.setMode("dark"));
    expect(result.current.a.box).toMatchObject({ backgroundColor: PALETTES.dark.bg });
    expect(result.current.a).toBe(result.current.b);
    expect(factory).toHaveBeenCalledTimes(2);

    await act(async () => result.current.theme.setMode("light"));
    expect(result.current.a.box).toMatchObject({ backgroundColor: PALETTES.light.bg });
    expect(factory).toHaveBeenCalledTimes(2); // açık tema önbellekte
  });

  test("scheme değişmedikçe aynı nesneyi döner", async () => {
    const { result, rerender } = await renderHook(() => useStyles(), { wrapper });
    const first = result.current;
    await rerender({});
    expect(result.current).toBe(first);
  });
});
