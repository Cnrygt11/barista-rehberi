import type { Recipe } from "../types";
import { espresso } from "./espresso";
import { frenchPress } from "./french-press";
import { latte } from "./latte";

export const RECIPES: readonly Recipe[] = [espresso, latte, frenchPress];

export function getRecipe(id: string): Recipe | undefined {
  return RECIPES.find((recipe) => recipe.id === id);
}
