import { CATEGORIES, type Category, TAG_IDS, type Recipe, type TagId } from "../content/types";

export function filterRecipes(
  recipes: readonly Recipe[],
  selected: ReadonlySet<TagId>
): Recipe[] {
  if (selected.size === 0) return [...recipes];
  return recipes.filter((recipe) => recipe.tags.some((tag) => selected.has(tag)));
}

/** Tariflerde geçen etiketler, TAG_IDS sırasıyla. */
export function tagsOf(recipes: readonly Recipe[]): TagId[] {
  return TAG_IDS.filter((tag) => recipes.some((recipe) => recipe.tags.includes(tag)));
}

/** Tarifi olan kategoriler, CATEGORIES sırasıyla (Keşfet sekmeleri yalnızca ikisi de doluysa görünür). */
export function shownCategories(recipes: readonly Recipe[]): Category[] {
  return CATEGORIES.filter((category) => recipes.some((recipe) => recipe.category === category));
}
