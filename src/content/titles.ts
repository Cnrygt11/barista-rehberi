import type { LocalizedText } from "../i18n/lang";

/** Unvanlar, en düşük level'a göre artan sırada (ana spec §7.1). */
export const TITLES: readonly { minLevel: number; name: LocalizedText }[] = [
  { minLevel: 1, name: { tr: "Çırak", en: "Apprentice" } },
  { minLevel: 3, name: { tr: "Kahve Meraklısı", en: "Coffee Enthusiast" } },
  { minLevel: 5, name: { tr: "Ev Baristası", en: "Home Barista" } },
  { minLevel: 7, name: { tr: "Barista", en: "Barista" } },
  { minLevel: 9, name: { tr: "Usta Barista", en: "Master Barista" } },
  { minLevel: 11, name: { tr: "Kahve Gurusu", en: "Coffee Guru" } },
];
