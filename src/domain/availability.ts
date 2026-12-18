import { isBasic } from "../content/items";
import type { Method, Recipe } from "../content/types";
import { aromaMakeable, defaultAroma, resolveMethod } from "./aroma";
import type { Inventory } from "./userState";

/**
 * İkameler: öğe yoksa `from` + `via` onun yerine geçer (çekirdek + değirmen = öğütülmüş kahve).
 * `has` ve `neededFor` aynı tablodan okur.
 */
const SUBSTITUTES: Readonly<Record<string, { from: string; via: string }>> = {
  "filtre-kahve": { from: "kahve-cekirdegi", via: "kahve-degirmeni" },
};

/** Öğe mutfakta var mı: temel öğeler hep var; ikamesi tamsa da var sayılır. */
export function has(inv: Inventory, itemId: string): boolean {
  if (isBasic(itemId) || inv.ids.includes(itemId)) return true;
  const sub = SUBSTITUTES[itemId];
  return sub !== undefined && inv.ids.includes(sub.from) && inv.ids.includes(sub.via);
}

/**
 * Mutfakta olmayan bir öğe için alınması gereken öğe. İkamenin bir parçası varsa eksik olan
 * diğer parçadır (çekirdeği olup değirmeni olmayanda değirmen); yoksa öğenin kendisi.
 */
export function neededFor(inv: Inventory, itemId: string): string {
  const sub = SUBSTITUTES[itemId];
  return sub !== undefined && inv.ids.includes(sub.from) ? sub.via : itemId;
}

/**
 * Eksik bir öğeyi karşılayan, alışveriş listesindeki öğe: alınması gereken öğe ya da öğenin
 * kendisi (öğütülmüş kahve listedeyse değirmen gerekmez). Listede yoksa undefined.
 */
export function listedFor(inv: Inventory, itemId: string, listedIds: readonly string[]): string | undefined {
  return [neededFor(inv, itemId), itemId].find((id) => listedIds.includes(id));
}

/** Zorunlu ekipman ve malzemelerden eksik olanlar; tarifteki sırayla, önce ekipman. */
export function missingEntries(method: Method, inv: Inventory): string[] {
  return [...method.equipment, ...method.ingredients]
    .filter((entry) => !entry.optional && !has(inv, entry.itemId))
    .map((entry) => entry.itemId);
}

/** Eksikler için alınması gereken öğeler (tekrarsız), tarifteki sırayla. */
export function missingFor(method: Method, inv: Inventory): string[] {
  return [...new Set(missingEntries(method, inv).map((id) => neededFor(inv, id)))];
}

/**
 * Aromayla çözümlenmiş, en az eksiği olan yöntem; eşitlikte tarifteki ilk yöntem. Aroma verilmezse
 * Detay'ın açılış aroması (`defaultAroma`).
 */
export function bestMethod(recipe: Recipe, inv: Inventory, aromaId: string | undefined = defaultAroma(recipe, inv)): Method {
  const methods = recipe.methods.map((m) => resolveMethod(recipe, m.id, aromaId) ?? m);
  let best = methods[0];
  let bestCount = missingFor(best, inv).length;
  for (const method of methods.slice(1)) {
    const count = missingFor(method, inv).length;
    if (count < bestCount) {
      best = method;
      bestCount = count;
    }
  }
  return best;
}

/** Herhangi bir (yöntem, aroma) ikilisi eksiksiz yapılabiliyorsa. */
export function isMakeable(recipe: Recipe, inv: Inventory): boolean {
  if (recipe.aromas) return recipe.aromas.some((a) => aromaMakeable(recipe, a.id, inv));
  return recipe.methods.some((method) => missingFor(method, inv).length === 0);
}

/**
 * Yapılamayan ve bir aromasında (aroma sırasıyla; aromasız tarifte tarifin kendisinde) en iyi
 * yönteminde tam 1 eksiği olan tarif için o aroma, yöntem ve eksik öğe.
 */
export function oneMissing(
  recipe: Recipe,
  inv: Inventory,
): { methodId: string; aromaId?: string; itemId: string } | null {
  if (isMakeable(recipe, inv)) return null;
  for (const aromaId of recipe.aromas?.map((a) => a.id) ?? [undefined]) {
    const method = bestMethod(recipe, inv, aromaId);
    const missing = missingFor(method, inv);
    if (missing.length === 1) return { methodId: method.id, aromaId, itemId: missing[0] };
  }
  return null;
}
