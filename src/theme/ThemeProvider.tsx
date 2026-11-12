import kv from "expo-sqlite/kv-store";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { ImageStyle, TextStyle, ViewStyle } from "react-native";

import { createFreezableContext } from "@/ui/freezable";
import { PALETTES, type Palette } from "./palette";
import { useSystemScheme } from "./systemScheme";
import {
  parseStoredThemeMode,
  resolveScheme,
  type Scheme,
  type ThemeMode,
} from "./themeMode";
import { TYPE, type Typography } from "./typography";

const KEY = "theme";

export type ThemeContextValue = {
  mode: ThemeMode;
  setMode(m: ThemeMode): void;
  scheme: Scheme;
  c: Palette;
  type: Typography;
};

// Sekme sekme dondurulabilir (src/ui/freezable.ts, FreezeWhenBlurred).
export const ThemeContexts = createFreezableContext<ThemeContextValue>();

// kv-store senkron okunur: ilk karede doğru tema görünür.
// Okuma hatası ya da geçersiz kayıt "system"e düşer.
function readInitialMode(): ThemeMode {
  try {
    return parseStoredThemeMode(kv.getItemSync(KEY)) ?? "system";
  } catch {
    return "system";
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readInitialMode);
  const system = useSystemScheme();

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m);
    try {
      kv.setItemSync(KEY, m);
    } catch {
      // yazılamazsa tema bu oturumda yine de değişir
    }
  }, []);

  const scheme = resolveScheme(mode, system);

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, setMode, scheme, c: PALETTES[scheme], type: TYPE }),
    [mode, setMode, scheme],
  );

  return <ThemeContexts.Root.Provider value={value}>{children}</ThemeContexts.Root.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = ThemeContexts.use();
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

/** Bileşen dışında tanımlanan, scheme değişince yeniden hesaplanan stil kancası. */
// (RN 0.88 türlerinde StyleSheet.NamedStyles yok; eşdeğer kısıt burada yazılır.)
export function makeStyles<
  T extends Record<string, ViewStyle | TextStyle | ImageStyle>,
>(
  factory: (t: { c: Palette; type: Typography }) => T,
): () => T {
  // Fabrika başına, palet nesnesine göre önbellek: aynı temada bütün bileşen örnekleri aynı stil
  // nesnesini paylaşır, tema değişince yeni palet yeni stil üretir. `type` sabittir.
  const cache = new WeakMap<Palette, T>();
  return function useStyles() {
    const { c, type } = useTheme();
    let styles = cache.get(c);
    if (!styles) {
      styles = factory({ c, type });
      cache.set(c, styles);
    }
    return styles;
  };
}
