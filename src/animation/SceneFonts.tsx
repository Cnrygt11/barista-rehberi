import { BigShouldersDisplay_700Bold, BigShouldersDisplay_900Black } from "@expo-google-fonts/big-shoulders-display";
import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans";
import { matchFont, useFont, type SkFont } from "@shopify/react-native-skia";
import { createContext, useContext, useMemo, type ReactNode } from "react";

import { TYPE } from "@/theme/typography";

export type SceneFonts = { number: SkFont; unit: SkFont; label: SkFont };

const SceneFontsContext = createContext<SceneFonts | null>(null);

/**
 * Font yüklenemezse (ya da yüklenene kadar) sistem yazı tipi. Kaynak null ise (sağlayıcı zaten
 * yükledi) ne yükleme ne yedek arama yapılır: null döner.
 */
function useSceneFont(source: number | null, size: number, weight: "bold" | "500"): SkFont | null {
  const loaded = useFont(source, size);
  const fallback = useMemo(
    () => (source === null ? null : matchFont({ fontSize: size, fontWeight: weight })),
    [source, size, weight],
  );
  return loaded ?? fallback;
}

/** `enabled` false iken kaynak null: font yüklenmez, yedek aranmaz (sağlayıcı zaten yükledi); null döner. */
function useLoadedSceneFonts(enabled: boolean): SceneFonts | null {
  const number = useSceneFont(enabled ? BigShouldersDisplay_900Black : null, TYPE.hero.fontSize, "bold");
  const unit = useSceneFont(enabled ? BigShouldersDisplay_700Bold : null, TYPE.unit.fontSize, "bold");
  const label = useSceneFont(enabled ? InstrumentSans_500Medium : null, TYPE.caption.fontSize, "500");
  return useMemo(
    () => (number && unit && label ? { number, unit, label } : null),
    [number, unit, label],
  );
}

/** Üç sahne fontunu (sayı, birim, etiket) bir kez yükler; altındaki tüm sahneler paylaşır. */
export function SceneFontsProvider({ children }: { children: ReactNode }) {
  const fonts = useLoadedSceneFonts(true);
  return <SceneFontsContext.Provider value={fonts}>{children}</SceneFontsContext.Provider>;
}

/** Sağlayıcı yoksa fontları kendi içinde bir kez yükler (SceneCanvas tek başına çalışır). */
export function useSceneFonts(): SceneFonts {
  const shared = useContext(SceneFontsContext);
  const own = useLoadedSceneFonts(shared === null);
  // Biri her zaman dolu: sağlayıcı yoksa kendi yüklenir (yedek font hemen hazır).
  return (shared ?? own)!;
}
