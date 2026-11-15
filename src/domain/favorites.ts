import { getRecipe } from "../content/recipes";
import type { Completion, Favorites } from "./userState";

/** Favoride yoksa sona ekler, varsa çıkarır. */
export function toggleFavorite(fav: Favorites, recipeId: string, now: number): Favorites {
  const ids = fav.ids.includes(recipeId) ? fav.ids.filter((id) => id !== recipeId) : [...fav.ids, recipeId];
  return { ids, updatedAt: now };
}

/**
 * En sık yapılan kahveler: tüm "Yaptım!" kayıtları sayılır (XP'nin tekrar sınırı burada yok).
 * Sayı azalan; eşitse son yapılan önce, o da eşitse id. Katalogda olmayan tarif sayılmaz.
 */
export function mostMade(completions: readonly Completion[], limit = 5): { recipeId: string; count: number }[] {
  const stats = new Map<string, { count: number; last: number }>();
  for (const c of completions) {
    if (getRecipe(c.recipeId) === undefined) continue;
    const s = stats.get(c.recipeId);
    if (s) {
      s.count += 1;
      s.last = Math.max(s.last, c.at);
    } else stats.set(c.recipeId, { count: 1, last: c.at });
  }
  return [...stats.entries()]
    .sort(([a, x], [b, y]) => y.count - x.count || y.last - x.last || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, limit)
    .map(([recipeId, { count }]) => ({ recipeId, count }));
}
