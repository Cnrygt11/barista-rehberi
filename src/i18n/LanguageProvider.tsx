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
function readInitialLang(): Lang {
  return (
    parseStoredLang(kv.getItemSync(KEY)) ??
    pickInitialLang(getLocales()[0]?.languageCode)
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    kv.setItemSync(KEY, l);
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
