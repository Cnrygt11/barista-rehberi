import type { AnimationSpec } from "../animation/types";
import type { LocalizedText } from "../i18n/lang";

export const TAG_IDS = ["sert", "sutlu", "tatli", "soguk", "demleme", "meyveli"] as const;
export type TagId = (typeof TAG_IDS)[number];

export type Level = 0 | 1 | 2 | 3;

/** Tarifin türü: içinde kahve olan "kahve", diğerleri (matcha, chai, limonata…) "diger". */
export const CATEGORIES = ["kahve", "diger"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Barista Yolu'nun yolları ve her yolun durak olabilen tarif kategorisi (spec 2026-11-16 §7). */
export type PathId = "kahve" | "tezgah";
export const PATH_CATEGORY: Readonly<Record<PathId, Category>> = { kahve: "kahve", tezgah: "diger" };

export interface Step {
  text: LocalizedText;
  animation: AnimationSpec;
  timerSec?: number;
  tip?: LocalizedText;
}

export interface Method {
  id: string;
  label: LocalizedText;
  equipment: { itemId: string; optional?: boolean }[];
  ingredients: { itemId: string; amount: LocalizedText; optional?: boolean }[];
  steps: Step[];
}

/** Aromanın bir yöntemdeki hâli: verilen liste tabandakinin tamamının yerine geçer (ekipman dahil: damla sakızına havan). */
export interface AromaOverride {
  equipment?: Method["equipment"];
  ingredients?: Method["ingredients"];
  steps?: Step[];
}

/**
 * Aynı yapım şekline yalnızca tat katan seçenek (spec §6). Her yöntemde geçerlidir; `methods`'ta
 * olmayan yöntem tabanı kullanır. İçerikte "Sade" varsa listenin başına yazılır.
 */
export interface Aroma {
  id: string;
  label: LocalizedText;
  /** Verilirse tarifin tatlılığının yerine geçer. */
  sweetness?: Level;
  methods?: Record<string, AromaOverride>;
}

export interface Recipe {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  photo: number;
  category: Category;
  tags: TagId[];
  profile: { strength: Level; sweetness: Level; milkiness: Level };
  servingMl: number;
  methods: Method[];
  aromas?: Aroma[];
}

export interface Item {
  id: string;
  name: LocalizedText;
  kind: "ingredient" | "equipment";
  category: LocalizedText;
  /** Hep var sayılır: envanterde gösterilmez, hiçbir zaman eksik sayılmaz. */
  basic?: true;
}
