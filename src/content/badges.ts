import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

import type { LocalizedText } from "../i18n/lang";
import type { Category, PathId, TagId } from "./types";

/** `category`: kural yalnızca o kategorideki tariflerin kayıtlarını sayar (kahve rozetleri kahveleri). */
export type BadgeRule =
  | { kind: "first"; category: Category }
  | { kind: "distinct"; category: Category; count: number }
  | { kind: "all"; category: Category }
  | { kind: "tag"; category: Category; tag: TagId }
  | { kind: "same"; category: Category; count: number }
  /** Yolun duraklarının `fraction` kadarı sırası gelince yapıldı (atlanan durak sayılmaz). */
  | { kind: "path"; pathId: PathId; fraction: number }
  /** Barista Yolu bölümünün bütün durakları yapıldı (atlanan durak sayılmaz). */
  | { kind: "chapter"; chapterId: string };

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
    rule: { kind: "first", category: "kahve" },
  },
  {
    id: "kasif",
    name: { tr: "Kâşif", en: "Explorer" },
    description: { tr: "5 farklı kahve yap", en: "Make 5 different coffees" },
    icon: "compass-outline",
    rule: { kind: "distinct", category: "kahve", count: 5 },
  },
  {
    id: "gezgin",
    name: { tr: "Gezgin", en: "Globetrotter" },
    description: { tr: "15 farklı kahve yap", en: "Make 15 different coffees" },
    icon: "earth-outline",
    rule: { kind: "distinct", category: "kahve", count: 15 },
  },
  {
    id: "koleksiyoncu",
    name: { tr: "Koleksiyoncu", en: "Collector" },
    description: { tr: "Tüm kahveleri yap", en: "Make every coffee" },
    icon: "albums-outline",
    rule: { kind: "all", category: "kahve" },
  },
  {
    id: "soguk-ustasi",
    name: { tr: "Soğuk Kahve Ustası", en: "Cold Coffee Master" },
    description: { tr: "Tüm soğuk kahveleri yap", en: "Make every cold coffee" },
    icon: "snow-outline",
    rule: { kind: "tag", category: "kahve", tag: "soguk" },
  },
  {
    id: "demleme-kasifi",
    name: { tr: "Demleme Kâşifi", en: "Brewing Explorer" },
    description: { tr: "Tüm demleme kahveleri yap", en: "Make every brewed coffee" },
    icon: "flask-outline",
    rule: { kind: "tag", category: "kahve", tag: "demleme" },
  },
  {
    id: "sutlu-severler",
    name: { tr: "Sütlü Severler", en: "Milk Lover" },
    description: { tr: "Tüm sütlü kahveleri yap", en: "Make every milky coffee" },
    icon: "water-outline",
    rule: { kind: "tag", category: "kahve", tag: "sutlu" },
  },
  {
    id: "sabah-rutini",
    name: { tr: "Sabah Rutini", en: "Morning Routine" },
    description: { tr: "Aynı kahveyi 5 kez yap", en: "Make the same coffee 5 times" },
    icon: "sunny-outline",
    rule: { kind: "same", category: "kahve", count: 5 },
  },
  {
    id: "bolum-demleme",
    name: { tr: "Demleme Temeli", en: "Brewing Basics" },
    description: { tr: "Demlemenin temeli bölümünün bütün kahvelerini yap", en: "Make every coffee in Brewing basics" },
    icon: "flame-outline",
    rule: { kind: "chapter", chapterId: "demleme" },
  },
  {
    id: "bolum-elle",
    name: { tr: "Elle Demleme", en: "Hand Brewer" },
    description: { tr: "Elle demleme bölümünün bütün kahvelerini yap", en: "Make every coffee in Hand brewing" },
    icon: "water-outline",
    rule: { kind: "chapter", chapterId: "elle" },
  },
  {
    id: "bolum-espresso",
    name: { tr: "Espresso Ustası", en: "Espresso Hand" },
    description: { tr: "Espresso bölümünün bütün kahvelerini yap", en: "Make every coffee in Espresso" },
    icon: "cafe-outline",
    rule: { kind: "chapter", chapterId: "espresso" },
  },
  {
    id: "bolum-sut",
    name: { tr: "Süt Ustası", en: "Milk Master" },
    description: { tr: "Süt dokusu bölümünün bütün kahvelerini yap", en: "Make every coffee in Milk texture" },
    icon: "color-fill-outline",
    rule: { kind: "chapter", chapterId: "sut" },
  },
  {
    id: "bolum-birlestirme",
    name: { tr: "Birleştirme Ustası", en: "Drink Builder" },
    description: { tr: "Birleştirme bölümünün bütün kahvelerini yap", en: "Make every coffee in Building drinks" },
    icon: "layers-outline",
    rule: { kind: "chapter", chapterId: "birlestirme" },
  },
  {
    id: "yolun-yarisi",
    name: { tr: "Yolun Yarısı", en: "Halfway There" },
    description: { tr: "Kahve Yolu'nun yarısını tamamla", en: "Finish half of the Coffee Path" },
    icon: "flag-outline",
    rule: { kind: "path", pathId: "kahve", fraction: 0.5 },
  },
  {
    id: "yol-tamam",
    name: { tr: "Kahve Yolu Tamam", en: "Coffee Path Complete" },
    description: { tr: "Kahve Yolu'nu tamamla", en: "Finish the Coffee Path" },
    icon: "trophy-outline",
    rule: { kind: "path", pathId: "kahve", fraction: 1 },
  },
];
