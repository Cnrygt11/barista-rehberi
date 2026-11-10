import type { Recipe, TagId } from "../content/types";

export function filterRecipes(
  recipes: readonly Recipe[],
  selected: ReadonlySet<TagId>
): Recipe[] {
  if (selected.size === 0) return [...recipes];
  return recipes.filter((recipe) => recipe.tags.some((tag) => selected.has(tag)));
}
