import { getRecipe } from "../content/recipes";
import { type BadgeStatus, earnedBadges, earnedOf } from "./badges";
import { mostMade } from "./favorites";
import { pathIdOf, pathOf } from "./path";
import { levelFor, type LevelInfo, replay, type XpEntry } from "./progression";
import type { Completion } from "./userState";

export type Progress = {
  totalXp: number;
  /** Kayıt başına XP (kapanış ekranındaki "Yol bonusu" bilgisi için). */
  entries: XpEntry[];
  level: LevelInfo;
  count: number;
  badges: BadgeStatus[];
  doneIds: ReadonlySet<string>;
  /** En sık yapılan 5 kahve (Keşfet şeridi). */
  mostMade: { recipeId: string; count: number }[];
};

// Depodaki kayıt dizisi değişmez (her değişiklik yeni dizi): aynı dizi için hesap bir kez yapılır,
// Keşfet, Yol, Profil ve kapanış ekranı aynı sonucu paylaşır.
const cache = new WeakMap<readonly Completion[], Progress>();

/** Kayıtlardan türetilen ilerleme; aynı dizi için aynı nesne. Verilen dizi sonradan değiştirilmemeli. */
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
    doneIds: new Set(completions.map((c) => c.recipeId)),
    mostMade: mostMade(completions),
  };
  cache.set(completions, progress);
  return progress;
}

/**
 * Yeni kaydı, kayıt anındaki katalog ve Yol'la kazanımlarını dondurarak döner:
 * - `stop`: kahve Yol'da sıradaki durak (atlanan durak sıradaki olamaz); durağı bu kayıt tamamlar,
 * - `bonus`: durağı tamamlayan yapış (kahve önceden Keşfet'ten yapılmış olsa da),
 * - `badges`: bu kayıtla ilk kez kazanılan rozetler.
 * Alanlar yalnızca doluysa yazılır. Önceki durum ortak hesaptan (ekranlar zaten hesapladı) gelir.
 */
export function stampCompletion(
  before: readonly Completion[],
  draft: Completion,
  skipped: readonly string[],
): Completion {
  if (getRecipe(draft.recipeId) === undefined) return draft;
  const prior = progressOf(before);
  // Durak, tarifin kendi yolunda sıradaki ise tamamlanır (yollar birbirinden bağımsız).
  const pathId = pathIdOf(draft.recipeId);
  const stop = pathId !== undefined && pathOf(pathId, before, skipped).next === draft.recipeId;
  const record: Completion = { ...draft, ...(stop ? { stop: true as const } : {}) };
  const had = new Set(earnedOf(prior.badges).map((b) => b.id));
  const fresh = earnedOf(earnedBadges([...before, record]))
    .map((b) => b.id)
    .filter((id) => !had.has(id));
  return {
    ...record,
    ...(stop ? { bonus: true as const } : {}),
    ...(fresh.length > 0 ? { badges: fresh } : {}),
  };
}
