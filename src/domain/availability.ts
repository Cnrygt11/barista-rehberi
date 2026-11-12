import { isBasic } from "../content/items";
import type { Method, Recipe } from "../content/types";
import type { Inventory } from "./userState";

/** Öğe mutfakta var mı: temel öğeler hep var; çekirdek + değirmen öğütülmüş kahve yerine geçer. */
export function has(inv: Inventory, itemId: string): boolean {
  if (isBasic(itemId) || inv.ids.includes(itemId)) return true;
  return (
    itemId === "filtre-kahve" &&
    inv.ids.includes("kahve-cekirdegi") &&
    inv.ids.includes("kahve-degirmeni")
  );
}

/**
 * Mutfakta olmayan bir öğe için alınması gereken öğe. Çekirdeği olup değirmeni olmayan
 * kullanıcıda öğütülmüş kahvenin asıl eksiği değirmendir; diğer öğeler kendisidir.
 */
export function neededFor(inv: Inventory, itemId: string): string {
  return itemId === "filtre-kahve" && inv.ids.includes("kahve-cekirdegi") ? "kahve-degirmeni" : itemId;
}

/** Zorunlu ekipman ve malzemelerden eksik olanlar (alınması gereken öğe); tarifteki sırayla, önce ekipman. */
export function missingFor(method: Method, inv: Inventory): string[] {
  const missing = [...method.equipment, ...method.ingredients]
    .filter((entry) => !entry.optional && !has(inv, entry.itemId))
    .map((entry) => neededFor(inv, entry.itemId));
  return [...new Set(missing)];
}

/** En az eksiği olan yöntem; eşitlikte tarifteki ilk yöntem. */
export function bestMethod(recipe: Recipe, inv: Inventory): Method {
  let best = recipe.methods[0];
  let bestCount = missingFor(best, inv).length;
  for (const method of recipe.methods.slice(1)) {
    const count = missingFor(method, inv).length;
    if (count < bestCount) {
      best = method;
      bestCount = count;
    }
  }
  return best;
}

export function isMakeable(recipe: Recipe, inv: Inventory): boolean {
  return recipe.methods.some((method) => missingFor(method, inv).length === 0);
}

/** Yapılamayan ve en iyi yönteminde tam 1 eksiği olan tarif için o yöntem ve eksik öğe. */
export function oneMissing(
  recipe: Recipe,
  inv: Inventory,
): { methodId: string; itemId: string } | null {
  const method = bestMethod(recipe, inv);
  const missing = missingFor(method, inv);
  return missing.length === 1 ? { methodId: method.id, itemId: missing[0] } : null;
}
