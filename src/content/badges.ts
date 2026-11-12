import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

import type { LocalizedText } from "../i18n/lang";
import type { TagId } from "./types";

export type BadgeRule =
  | { kind: "first" }
  | { kind: "distinct"; count: number }
  | { kind: "all" }
  | { kind: "tag"; tag: TagId }
  | { kind: "same"; count: number }
  | { kind: "path"; fraction: number };

export interface Badge {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  icon: ComponentProps<typeof Ionicons>["name"];
  rule: BadgeRule;
}

/** Rozetler (Aşama 4 spec §6). Kurallar katalogdan hesaplanır. */
export const BADGES: readonly Badge[] = [
  {
    id: "ilk-fincan",
    name: { tr: "İlk Fincan", en: "First Cup" },
    description: { tr: "İlk kahveni yap", en: "Make your first coffee" },
    icon: "cafe-outline",
    rule: { kind: "first" },
  },
  {
    id: "kasif",
    name: { tr: "Kâşif", en: "Explorer" },
    description: { tr: "5 farklı kahve yap", en: "Make 5 different coffees" },
    icon: "compass-outline",
    rule: { kind: "distinct", count: 5 },
  },
  {
    id: "gezgin",
    name: { tr: "Gezgin", en: "Globetrotter" },
    description: { tr: "15 farklı kahve yap", en: "Make 15 different coffees" },
    icon: "earth-outline",
    rule: { kind: "distinct", count: 15 },
  },
  {
    id: "koleksiyoncu",
    name: { tr: "Koleksiyoncu", en: "Collector" },
    description: { tr: "Tüm kahveleri yap", en: "Make every coffee" },
    icon: "albums-outline",
    rule: { kind: "all" },
  },
  {
    id: "soguk-ustasi",
    name: { tr: "Soğuk Kahve Ustası", en: "Cold Coffee Master" },
    description: { tr: "Tüm soğuk kahveleri yap", en: "Make every cold coffee" },
    icon: "snow-outline",
    rule: { kind: "tag", tag: "soguk" },
  },
  {
    id: "demleme-kasifi",
    name: { tr: "Demleme Kâşifi", en: "Brewing Explorer" },
    description: { tr: "Tüm demleme kahveleri yap", en: "Make every brewed coffee" },
    icon: "flask-outline",
    rule: { kind: "tag", tag: "demleme" },
  },
  {
    id: "sutlu-severler",
    name: { tr: "Sütlü Severler", en: "Milk Lover" },
    description: { tr: "Tüm sütlü kahveleri yap", en: "Make every milky coffee" },
    icon: "water-outline",
    rule: { kind: "tag", tag: "sutlu" },
  },
  {
    id: "sabah-rutini",
    name: { tr: "Sabah Rutini", en: "Morning Routine" },
    description: { tr: "Aynı kahveyi 5 kez yap", en: "Make the same coffee 5 times" },
    icon: "sunny-outline",
    rule: { kind: "same", count: 5 },
  },
  {
    id: "yolun-yarisi",
    name: { tr: "Yolun Yarısı", en: "Halfway There" },
    description: { tr: "Barista Yolu'nun yarısını tamamla", en: "Finish half of the Barista Path" },
    icon: "flag-outline",
    rule: { kind: "path", fraction: 0.5 },
  },
  {
    id: "yol-tamam",
    name: { tr: "Barista Yolu Tamam", en: "Barista Path Complete" },
    description: { tr: "Barista Yolu'nu tamamla", en: "Finish the Barista Path" },
    icon: "trophy-outline",
    rule: { kind: "path", fraction: 1 },
  },
];
