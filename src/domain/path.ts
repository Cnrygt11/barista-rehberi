import { BARISTA_PATH } from "../content/path";
import { getRecipe } from "../content/recipes";
import type { Completion } from "./userState";

/** Yol'un katalogda bulunan kahveleri (ilerleme ve Yol rozetleri aynı listeyi kullanır). */
export const knownPath = (path: readonly string[]) => path.filter((id) => getRecipe(id) !== undefined);

/** Henüz yapılmamış ilk Yol kahvesi; hepsi yapıldıysa null. */
export function nextOnPath(completions: readonly Completion[], path: readonly string[] = BARISTA_PATH): string | null {
  const done = new Set(completions.map((c) => c.recipeId));
  return knownPath(path).find((id) => !done.has(id)) ?? null;
}

export function pathProgress(
  completions: readonly Completion[],
  path: readonly string[] = BARISTA_PATH,
): { done: number; total: number } {
  const done = new Set(completions.map((c) => c.recipeId));
  const ids = knownPath(path);
  return { done: ids.filter((id) => done.has(id)).length, total: ids.length };
}
