// Tarifin bütün yöntemleri, her aromasıyla çözümlenmiş (gerçek katalog sahne testleri hepsini tarar).
import type { Method, Recipe } from "../content/types";
import { resolveMethod } from "../domain/aroma";

export function methodVariants(recipe: Recipe): { where: string; method: Method }[] {
  const aromaIds = recipe.aromas?.map((a) => a.id) ?? [undefined];
  return recipe.methods.flatMap((m) =>
    aromaIds.map((aromaId) => ({
      where: aromaId === undefined ? `${recipe.id}/${m.id}` : `${recipe.id}/${m.id}/${aromaId}`,
      method: resolveMethod(recipe, m.id, aromaId)!,
    })),
  );
}
