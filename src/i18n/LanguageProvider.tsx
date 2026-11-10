import { getLocales } from "expo-localization";
import kv from "expo-sqlite/kv-store";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { STRINGS, type Strings } from "@/strings";
import {
  loc as pickText,
  parseStoredLang,
  pickInitialLang,
  type Lang,
  type LocalizedText,
} from "./lang";

const KEY = "lang";

type LangContextValue = {
  lang: Lang;
  setLang(l: Lang): void;
  t: Strings;
  loc(text: LocalizedText): string;
};

const LangContext = createContext<LangContextValue | null>(null);

// kv-store senkron okunur: ilk karede doğru dil görünür.
// Okuma hataları uygulamayı çökertmez: kv hatasında cihaz diline, getLocales
// hatasında "en"e düşülür.
function readInitialLang(): Lang {
  try {
    const stored = parseStoredLang(kv.getItemSync(KEY));
    if (stored) return stored;
  } catch {
    // okunamayan kayıt yok sayılır
  }
  try {
    return pickInitialLang(getLocales()[0]?.languageCode);
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      kv.setItemSync(KEY, l);
    } catch {
      // yazılamazsa dil bu oturumda yine de değişir
    }
  }, []);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      t: STRINGS[lang],
      loc: (text) => pickText(text, lang),
    }),
    [lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside <LanguageProvider>");
  return ctx;
}
