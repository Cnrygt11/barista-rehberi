import { CATEGORIES, type Category, TAG_IDS, type Recipe, type TagId } from "../content/types";

/**
 * Seçili etiketlerden en az birini taşıyan tarifler (VEYA). Listede hiç geçmeyen seçili etiket yok
 * sayılır: sekme değişirken gizlenen bir çip listeyi boşaltamaz (Keşfet'te boş durum yok).
 */
export function filterRecipes(
  recipes: readonly Recipe[],
  selected: ReadonlySet<TagId>
): Recipe[] {
  const active = tagsOf(recipes).filter((tag) => selected.has(tag));
  if (active.length === 0) return [...recipes];
  return recipes.filter((recipe) => recipe.tags.some((tag) => active.includes(tag)));
}

/** Tariflerde geçen etiketler, TAG_IDS sırasıyla. */
export function tagsOf(recipes: readonly Recipe[]): TagId[] {
  return TAG_IDS.filter((tag) => recipes.some((recipe) => recipe.tags.includes(tag)));
}

/** Tarifi olan kategoriler, CATEGORIES sırasıyla (Keşfet sekmeleri yalnızca ikisi de doluysa görünür). */
export function shownCategories(recipes: readonly Recipe[]): Category[] {
  return CATEGORIES.filter((category) => recipes.some((recipe) => recipe.category === category));
}
