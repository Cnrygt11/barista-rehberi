import type { Recipe } from "../content/types";

/** Yöntemin adım sayısı (Adım Modu sayfa sayısı); yöntem katalogda yoksa tarifin ilk yönteminin. */
export function methodSteps(recipe: Recipe, methodId: string): number {
  const method = recipe.methods.find((m) => m.id === methodId) ?? recipe.methods[0];
  return method.steps.length;
}
