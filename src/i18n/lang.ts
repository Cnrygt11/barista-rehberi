export type Lang = "tr" | "en";
export type LocalizedText = { tr: string; en: string };

export function pickInitialLang(
  deviceLanguageCode: string | null | undefined,
): Lang {
  return deviceLanguageCode === "tr" ? "tr" : "en";
}

export function parseStoredLang(value: string | null | undefined): Lang | null {
  return value === "tr" || value === "en" ? value : null;
}

export function loc(text: LocalizedText, lang: Lang): string {
  return text[lang];
}
