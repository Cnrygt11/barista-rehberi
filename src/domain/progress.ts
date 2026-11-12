import { BARISTA_PATH } from "../content/path";
import { getRecipe } from "../content/recipes";
import { type BadgeStatus, earnedBadges } from "./badges";
import { nextOnPath, pathProgress } from "./path";
import { levelFor, type LevelInfo, replay, type XpEntry } from "./progression";
import type { Completion } from "./userState";

export type Progress = {
  totalXp: number;
  /** Kayıt başına XP (kapanış ekranındaki "Yol bonusu" bilgisi için). */
  entries: XpEntry[];
  level: LevelInfo;
  count: number;
  badges: BadgeStatus[];
  path: { done: number; total: number };
  next: string | null;
  doneIds: ReadonlySet<string>;
};

// Depodaki kayıt dizisi değişmez (her değişiklik yeni dizi): aynı dizi için hesap bir kez yapılır,
// Keşfet, Yol, Profil ve kapanış ekranı aynı sonucu paylaşır.
const cache = new WeakMap<readonly Completion[], Progress>();

/** Kayıtlardan türetilen ilerleme; aynı dizi için aynı nesne. */
export function progressOf(completions: readonly Completion[]): Progress {
  const hit = cache.get(completions);
  if (hit) return hit;
  const { totalXp, entries } = replay(completions);
  const progress: Progress = {
    totalXp,
    entries,
    level: levelFor(totalXp),
    // Katalogda olmayan kayıtlar saklanır ama sayılmaz (XP ve rozetler de onları yok sayar).
    count: completions.filter((c) => getRecipe(c.recipeId) !== undefined).length,
    badges: earnedBadges(completions),
    path: pathProgress(completions),
    next: nextOnPath(completions),
    doneIds: new Set(completions.map((c) => c.recipeId)),
  };
  cache.set(completions, progress);
  return progress;
}

const earnedIds = (statuses: readonly BadgeStatus[]) =>
  new Set(statuses.filter((s) => s.earnedAt !== null).map((s) => s.badge.id));

/**
 * Yeni kaydı, kayıt anındaki katalog ve Yol'la kazanımlarını dondurarak döner:
 * - `bonus`: tarifin ilk yapışı ve Yol'da sıradaki kahve,
 * - `badges`: bu kayıtla ilk kez kazanılan rozetler.
 * Alanlar yalnızca doluysa yazılır.
 */
export function stampCompletion(
  before: readonly Completion[],
  draft: Completion,
  path: readonly string[] = BARISTA_PATH,
): Completion {
  if (getRecipe(draft.recipeId) === undefined) return draft;
  const first = !before.some((c) => c.recipeId === draft.recipeId);
  const bonus = first && nextOnPath(before, path) === draft.recipeId;
  const had = earnedIds(earnedBadges(before, path));
  const fresh = [...earnedIds(earnedBadges([...before, draft], path))].filter((id) => !had.has(id));
  return {
    ...draft,
    ...(bonus ? { bonus: true as const } : {}),
    ...(fresh.length > 0 ? { badges: fresh } : {}),
  };
}
