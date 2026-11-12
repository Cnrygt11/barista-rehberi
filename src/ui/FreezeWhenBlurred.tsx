import { useIsFocused } from "expo-router";
import { createContext, type ReactElement, useRef, useState } from "react";

import { type LangContextValue, LangContexts } from "@/i18n/LanguageProvider";
import { type ThemeContextValue, ThemeContexts } from "@/theme/ThemeProvider";

/**
 * Sekme ekranı sarmalayıcısı. Dil ya da tema değişince yalnızca görünen sekme çizilir
 * (bütün sekmelerin aynı anda çizilmesi geçişi yavaşlatıyordu); görünmeyen sekme açılınca
 * yeni değerlerle bir kez çizilir.
 *
 * Sekme, kökteki dil ve tema bağlamlarına değil, bu sarmalayıcıya özel, sabit bağlam
 * nesnelerine bağlanır (src/ui/freezable.ts). Sarmalayıcı onların değerini yalnızca sekme
 * odaktayken günceller; odakta değilken son değeri ve aynı ekran öğesini verir.
 * Depo güncellemeleri (envanter, kayıtlar) bundan etkilenmez.
 */
export function FreezeWhenBlurred({ children }: { children: ReactElement }) {
  const focused = useIsFocused();
  const lang = LangContexts.useRoot();
  const theme = ThemeContexts.useRoot();
  const [own] = useState(() => ({
    Lang: createContext<LangContextValue | null>(null),
    Theme: createContext<ThemeContextValue | null>(null),
  }));
  const shown = useRef({ children, lang, theme });
  if (focused) shown.current = { children, lang, theme };
  return (
    <LangContexts.Source.Provider value={own.Lang}>
      <ThemeContexts.Source.Provider value={own.Theme}>
        <own.Lang.Provider value={shown.current.lang}>
          <own.Theme.Provider value={shown.current.theme}>{shown.current.children}</own.Theme.Provider>
        </own.Lang.Provider>
      </ThemeContexts.Source.Provider>
    </LangContexts.Source.Provider>
  );
}
