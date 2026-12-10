import type { Level, Method, Recipe } from "../content/types";
import { missingFor } from "./availability";
import type { Inventory } from "./userState";

// Çözümlenmiş yöntemler tabana bağlı önbellekte: aynı (yöntem, aroma) için aynı nesne
// (Adım Modu ve memo'lu bileşenler yöntemi bağımlılık olarak kullanır).
const cache = new WeakMap<Method, Map<string, Method>>();

/**
 * Tarifin yöntemi, seçilen aromayla. Aromalı tarifte aroma verilmezse ilk aroma. Yöntem ya da aroma
 * bilinmiyorsa, ya da aromasız tarifte aroma istenirse undefined. Aroma yöntemde ekipman, malzeme
 * ve/veya adım listesinin tamamını değiştirir; id ve etiket tabandan gelir.
 */
export function resolveMethod(recipe: Recipe, methodId: string, aromaId?: string): Method | undefined {
  const base = recipe.methods.find((m) => m.id === methodId);
  if (!base) return undefined;
  if (!recipe.aromas) return aromaId === undefined ? base : undefined;
  const aroma = aromaId === undefined ? recipe.aromas[0] : recipe.aromas.find((a) => a.id === aromaId);
  if (!aroma) return undefined;
  const override = aroma.methods?.[methodId];
  if (!override) return base;
  let byAroma = cache.get(base);
  if (!byAroma) {
    byAroma = new Map();
    cache.set(base, byAroma);
  }
  let method = byAroma.get(aroma.id);
  if (!method) {
    method = {
      ...base,
      equipment: override.equipment ?? base.equipment,
      ingredients: override.ingredients ?? base.ingredients,
      steps: override.steps ?? base.steps,
    };
    byAroma.set(aroma.id, method);
  }
  return method;
}

/** Aroma, tarifin herhangi bir yönteminde eksiksiz yapılabiliyor mu. */
export function aromaMakeable(recipe: Recipe, aromaId: string, inv: Inventory): boolean {
  return recipe.methods.some((m) => {
    const method = resolveMethod(recipe, m.id, aromaId);
    return method !== undefined && missingFor(method, inv).length === 0;
  });
}

/** Detay'ın açılış aroması: listedeki ilk yapılabilen, yoksa ilk aroma; aromasız tarifte undefined. */
export function defaultAroma(recipe: Recipe, inv: Inventory): string | undefined {
  const aromas = recipe.aromas;
  if (!aromas) return undefined;
  return (aromas.find((a) => aromaMakeable(recipe, a.id, inv)) ?? aromas[0]).id;
}

/** Seçili aromanın tatlılığı; aroma belirtmiyorsa tarifin. */
export function sweetnessOf(recipe: Recipe, aromaId?: string): Level {
  return recipe.aromas?.find((a) => a.id === aromaId)?.sweetness ?? recipe.profile.sweetness;
}
