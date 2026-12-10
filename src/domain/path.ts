import { PATHS } from "../content/path";
import { getRecipe } from "../content/recipes";
import type { PathId } from "../content/types";
import type { Completion } from "./userState";

/** Yol'un katalogda bulunan kahveleri (rozetler aynı listeyi kullanır). */
export const knownPath = (path: readonly string[]) => path.filter((id) => getRecipe(id) !== undefined);

const chaptersOf = (pathId: PathId) => PATHS.find((p) => p.id === pathId)?.chapters ?? [];

/** Tarifin durak olduğu yol: bir tarif en fazla bir yolda duraktır (doğrulayıcı denetler). */
export function pathIdOf(recipeId: string): PathId | undefined {
  return PATHS.find((p) => p.chapters.some((ch) => ch.stops.some((s) => s.recipeId === recipeId)))?.id;
}

/** Yolun katalogda bulunan durakları, sırayla. */
export const pathStops = (pathId: PathId): string[] =>
  knownPath(chaptersOf(pathId).flatMap((ch) => ch.stops.map((s) => s.recipeId)));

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

function compute(pathId: PathId, completions: readonly Completion[], skipped: readonly string[]): PathState {
  // Durağı yalnızca sırası gelince yapılan kahve tamamlar (kayıt anında dondurulan `stop`). Kaydın
  // yolu tarifinden çıkar: tarif tek yolda duraktır (v7 kayıtları böylece Kahve Yolu'na düşer).
  const done = new Set(completions.filter((c) => c.stop === true).map((c) => c.recipeId));
  const skip = new Set(skipped);
  let next: string | null = null;
  const stops: PathState["stops"] = [];
  const chapters: PathState["chapters"] = [];
  for (const chapter of chaptersOf(pathId)) {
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

// Depodaki diziler değişmez (her değişiklik yeni dizi): aynı yol ve dizi çifti için hesap bir kez yapılır.
const cache = new WeakMap<readonly Completion[], WeakMap<readonly string[], Map<PathId, PathState>>>();

/** Bir yolun durumu, kayıtlardan ve atlamalardan; aynı yol ve dizi çifti için aynı nesne. Mutfak etkilemez. */
export function pathOf(pathId: PathId, completions: readonly Completion[], skipped: readonly string[]): PathState {
  let bySkipped = cache.get(completions);
  if (!bySkipped) {
    bySkipped = new WeakMap();
    cache.set(completions, bySkipped);
  }
  let byPath = bySkipped.get(skipped);
  if (!byPath) {
    byPath = new Map();
    bySkipped.set(skipped, byPath);
  }
  const hit = byPath.get(pathId);
  if (hit) return hit;
  const state = compute(pathId, completions, skipped);
  byPath.set(pathId, state);
  return state;
}
