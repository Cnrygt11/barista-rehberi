import type { Recipe } from "../types";
import { americano } from "./americano";
import { doppio } from "./doppio";
import { espresso } from "./espresso";
import { frenchPress } from "./french-press";
import { latte } from "./latte";
import { lungo } from "./lungo";
import { ristretto } from "./ristretto";
import { turkKahvesi } from "./turk-kahvesi";

export const RECIPES: readonly Recipe[] = [
  espresso,
  latte,
  frenchPress,
  // Sert & Yoğun
  ristretto,
  doppio,
  lungo,
  americano,
  turkKahvesi,
];

export function getRecipe(id: string): Recipe | undefined {
  return RECIPES.find((recipe) => recipe.id === id);
}
