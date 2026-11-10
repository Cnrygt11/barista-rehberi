import { ANIMATION_TYPES, VESSEL_IDS } from "../animation/types";
import type { Item, Recipe } from "./types";

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateCatalog(input: {
  recipes: readonly Recipe[];
  items: readonly Item[];
  path: readonly string[];
}): string[] {
  const { recipes, items, path } = input;
  const errors: string[] = [];

  const itemsById = new Map<string, Item>();
  for (const item of items) {
    if (!ID_PATTERN.test(item.id)) errors.push(`invalid id "${item.id}"`);
    if (itemsById.has(item.id)) errors.push(`duplicate item id "${item.id}"`);
    else itemsById.set(item.id, item);
  }

  const recipeIds = new Set<string>();
  for (const recipe of recipes) {
    if (!ID_PATTERN.test(recipe.id)) errors.push(`invalid id "${recipe.id}"`);
    if (recipeIds.has(recipe.id)) errors.push(`duplicate recipe id "${recipe.id}"`);
    recipeIds.add(recipe.id);

    const r = `recipe ${recipe.id}`;
    if (typeof recipe.photo !== "number") errors.push(`${r}: missing photo`);
    if (recipe.tags.length === 0) errors.push(`${r}: no tags`);
    if (recipe.methods.length === 0) errors.push(`${r}: no methods`);
    for (const key of ["strength", "sweetness", "milkiness"] as const) {
      if (![0, 1, 2, 3].includes(recipe.profile[key])) errors.push(`${r}: ${key} out of range`);
    }
    if (![1, 2, 3].includes(recipe.difficulty)) errors.push(`${r}: difficulty out of range`);

    for (const method of recipe.methods) {
      const m = `${r}/${method.id}`;
      for (const id of method.equipment) {
        const item = itemsById.get(id);
        if (!item) errors.push(`${m}: unknown item "${id}"`);
        else if (item.kind !== "equipment") errors.push(`${m}: "${id}" is not equipment`);
      }
      for (const { itemId } of method.ingredients) {
        const item = itemsById.get(itemId);
        if (!item) errors.push(`${m}: unknown item "${itemId}"`);
        else if (item.kind !== "ingredient") errors.push(`${m}: "${itemId}" is not an ingredient`);
      }
      if (method.steps.length === 0) errors.push(`${m}: no steps`);
      method.steps.forEach((step, i) => {
        const s = `${m} step ${i + 1}`;
        if (!(ANIMATION_TYPES as readonly string[]).includes(step.animation.type)) {
          errors.push(`${s}: unknown animation "${step.animation.type}"`);
        }
        if (!(VESSEL_IDS as readonly string[]).includes(step.animation.vessel)) {
          errors.push(`${s}: unknown vessel "${step.animation.vessel}"`);
        }
      });
    }
  }

  const seen = new Set<string>();
  for (const id of path) {
    if (!recipeIds.has(id)) errors.push(`path: unknown recipe "${id}"`);
    if (seen.has(id)) errors.push(`path: duplicate "${id}"`);
    seen.add(id);
  }

  return errors;
}
