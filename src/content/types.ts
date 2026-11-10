import type { AnimationSpec } from "../animation/types";

export const TAG_IDS = ["sert", "sutlu", "tatli", "soguk", "demleme"] as const;
export type TagId = (typeof TAG_IDS)[number];

export type Level = 0 | 1 | 2 | 3;

export interface Step {
  text: string;
  animation: AnimationSpec;
  timerSec?: number;
  tip?: string;
}

export interface Method {
  id: string;
  label: string;
  equipment: string[];
  ingredients: { itemId: string; amount: string; optional?: boolean }[];
  steps: Step[];
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  photo: number;
  tags: TagId[];
  profile: { strength: Level; sweetness: Level; milkiness: Level };
  difficulty: 1 | 2 | 3;
  servingMl: number;
  methods: Method[];
}

export interface Item {
  id: string;
  name: string;
  kind: "ingredient" | "equipment";
  category: string;
}
