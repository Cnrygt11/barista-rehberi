import type { AnimationSpec } from "../animation/types";
import type { LocalizedText } from "../i18n/lang";

export const TAG_IDS = ["sert", "sutlu", "tatli", "soguk", "demleme"] as const;
export type TagId = (typeof TAG_IDS)[number];

export type Level = 0 | 1 | 2 | 3;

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

export interface Recipe {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  photo: number;
  tags: TagId[];
  profile: { strength: Level; sweetness: Level; milkiness: Level };
  difficulty: 1 | 2 | 3;
  servingMl: number;
  methods: Method[];
}

export interface Item {
  id: string;
  name: LocalizedText;
  kind: "ingredient" | "equipment";
  category: LocalizedText;
  /** Hep var sayılır: envanterde gösterilmez, hiçbir zaman eksik sayılmaz. */
  basic?: true;
}
