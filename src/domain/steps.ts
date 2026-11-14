import type { Recipe } from "../content/types";
import { bestMethod } from "./availability";
import type { Inventory } from "./userState";

/** Yöntemin adım sayısı (Adım Modu sayfa sayısı); yöntem katalogda yoksa tarifin ilk yönteminin. */
export function methodSteps(recipe: Recipe, methodId: string): number {
  const method = recipe.methods.find((m) => m.id === methodId) ?? recipe.methods[0];
  return method.steps.length;
}

/** Kart ve Yol'un gösterdiği sayı: Detay'ın açılışta seçeceği yöntemin (bestMethod) adım sayısı. */
export const defaultSteps = (recipe: Recipe, inventory: Inventory) => bestMethod(recipe, inventory).steps.length;
