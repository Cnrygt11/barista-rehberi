import { PATH_CHAPTERS } from "../content/path";
import { getRecipe } from "../content/recipes";
import type { Completion } from "./userState";

/** Yol'un katalogda bulunan kahveleri (rozetler aynı listeyi kullanır). */
export const knownPath = (path: readonly string[]) => path.filter((id) => getRecipe(id) !== undefined);

export type StopStatus = "done" | "skipped" | "next" | "open";

export type PathState = {
  /** Yol sırasıyla; `number` 1'den başlar. Katalogda olmayan durak yer almaz. */
  stops: { recipeId: string; chapterId: string; number: number; status: StopStatus }[];
  chapters: { id: string; passed: number; total: number; isPassed: boolean }[];
  /** Geçilen durak: tamamlandı + atlandı. */
  passed: number;
  total: number;
  next: string | null;
};

function compute(completions: readonly Completion[], skipped: readonly string[]): PathState {
  // Durağı yalnızca sırası gelince yapılan kahve tamamlar (kayıt anında dondurulan `stop`).
  const done = new Set(completions.filter((c) => c.stop === true).map((c) => c.recipeId));
  const skip = new Set(skipped);
  let next: string | null = null;
  const stops: PathState["stops"] = [];
  const chapters: PathState["chapters"] = [];
  for (const chapter of PATH_CHAPTERS) {
    let passed = 0;
    const ids = knownPath(chapter.stops.map((s) => s.recipeId));
    for (const recipeId of ids) {
      // Tamamlanan durak atlanmış olsa da tamamlandı sayılır.
      let status: StopStatus = done.has(recipeId) ? "done" : skip.has(recipeId) ? "skipped" : "open";
      if (status === "open" && next === null) {
        next = recipeId;
        status = "next";
      }
      if (status === "done" || status === "skipped") passed += 1;
      stops.push({ recipeId, chapterId: chapter.id, number: stops.length + 1, status });
    }
    chapters.push({ id: chapter.id, passed, total: ids.length, isPassed: ids.length > 0 && passed === ids.length });
  }
  const passed = chapters.reduce((n, ch) => n + ch.passed, 0);
  return { stops, chapters, passed, total: stops.length, next };
}

// Depodaki diziler değişmez (her değişiklik yeni dizi): aynı çift için hesap bir kez yapılır.
const cache = new WeakMap<readonly Completion[], WeakMap<readonly string[], PathState>>();

/** Kayıtlardan ve atlamalardan Yol durumu; aynı dizi çifti için aynı nesne. Mutfak etkilemez. */
export function pathOf(completions: readonly Completion[], skipped: readonly string[]): PathState {
  let bySkipped = cache.get(completions);
  if (!bySkipped) {
    bySkipped = new WeakMap();
    cache.set(completions, bySkipped);
  }
  const hit = bySkipped.get(skipped);
  if (hit) return hit;
  const state = compute(completions, skipped);
  bySkipped.set(skipped, state);
  return state;
}
