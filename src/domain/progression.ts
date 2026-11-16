import { getRecipe } from "../content/recipes";
import { TITLES } from "../content/titles";
import type { LocalizedText } from "../i18n/lang";
import { methodSteps } from "./steps";
import { type Completion, compareCompletions } from "./userState";

export type XpEntry = { id: string; xp: number; bonus: boolean };
export type Replay = { totalXp: number; entries: XpEntry[]; counts: Record<string, number> };
export type LevelInfo = { level: number; floor: number; ceil: number; title: LocalizedText };

// Adım başına XP: kazanç, yapılan yöntemin adım sayısıyla orantılı.
const FIRST_XP = 10;
const REPEAT_XP = 3;
const MAX_REPEATS = 5;
const PATH_BONUS = 1.5;

/** Kayıtları `at`, eşitse `id` sırasıyla dizer; girdi sırası sonucu etkilemez. */
export const byTime = (completions: readonly Completion[]) => [...completions].sort(compareCompletions);

/**
 * Kayıtları zaman sırasıyla yeniden oynatarak XP hesaplar (ana spec §7.1): ilk yapış adım × 10,
 * tekrar adım × 3. Adım sayısı kayda dondurulmuş `steps`'ten okunur; alan yoksa (eski kayıt)
 * katalogdaki yöntemden hesaplanır. Yol bonusu Yol'dan
 * değil, kayıt anında dondurulan `bonus` alanından okunur: damgalı kayda, tarif başına bir kez
 * verilir (ilk yapışın XP'sinin yarısı). Damgalı kayıt durağı tamamlayan yapıştır: çoğunlukla
 * tarifin ilk yapışı (×1,5), kahve önceden Keşfet'ten yapıldıysa bir tekrar. Saat geri alınıp
 * önüne yeni bir kayıt girse de bonus kaybolmaz.
 */
export function replay(completions: readonly Completion[]): Replay {
  const counts: Record<string, number> = {};
  const bonusGiven = new Set<string>();
  const entries: XpEntry[] = [];
  let totalXp = 0;
  for (const completion of byTime(completions)) {
    const recipe = getRecipe(completion.recipeId);
    const count = counts[completion.recipeId] ?? 0;
    let xp = 0;
    let bonus = false;
    if (recipe) {
      const steps = completion.steps ?? methodSteps(recipe, completion.methodId);
      if (count === 0) xp = steps * FIRST_XP;
      else if (count <= MAX_REPEATS) xp = steps * REPEAT_XP;
      if (completion.bonus === true && !bonusGiven.has(recipe.id)) {
        bonus = true;
        bonusGiven.add(recipe.id);
        xp += steps * FIRST_XP * (PATH_BONUS - 1);
      }
    }
    counts[completion.recipeId] = count + 1;
    entries.push({ id: completion.id, xp, bonus });
    totalXp += xp;
  }
  return { totalXp, entries, counts };
}

/** Level n'in eşiği: 50 × n × (n − 1). */
const threshold = (level: number) => 50 * level * (level - 1);

export function levelFor(xp: number): LevelInfo {
  let level = 1;
  while (threshold(level + 1) <= xp) level += 1;
  const title = [...TITLES].reverse().find((t) => t.minLevel <= level) ?? TITLES[0];
  return { level, floor: threshold(level), ceil: threshold(level + 1), title: title.name };
}
