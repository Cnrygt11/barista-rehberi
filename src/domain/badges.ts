import { BADGES, type Badge, type BadgeRule } from "../content/badges";
import { BARISTA_PATH } from "../content/path";
import { getRecipe, RECIPES } from "../content/recipes";
import { knownPath } from "./path";
import { byTime } from "./progression";
import type { Completion } from "./userState";

export type BadgeStatus = { badge: Badge; earnedAt: number | null };

/** Kümedeki her kahvenin yapıldığı an; boş kümede null (boş küme "hepsi yapıldı" sayılmaz). */
function allDoneAt(sorted: readonly Completion[], ids: readonly string[]): number | null {
  return countDoneAt(sorted, new Set(ids), ids.length);
}

/** Kümeden `count` farklı kahvenin yapıldığı an. */
function countDoneAt(sorted: readonly Completion[], ids: ReadonlySet<string>, count: number): number | null {
  if (count <= 0) return null;
  const done = new Set<string>();
  for (const c of sorted) {
    if (ids.has(c.recipeId)) done.add(c.recipeId);
    if (done.size >= count) return c.at;
  }
  return null;
}

function sameDoneAt(sorted: readonly Completion[], count: number): number | null {
  const counts = new Map<string, number>();
  for (const c of sorted) {
    const n = (counts.get(c.recipeId) ?? 0) + 1;
    counts.set(c.recipeId, n);
    if (n >= count) return c.at;
  }
  return null;
}

function ruleAt(rule: BadgeRule, sorted: readonly Completion[], path: readonly string[]): number | null {
  const all = RECIPES.map((r) => r.id);
  switch (rule.kind) {
    case "first":
      return sorted[0]?.at ?? null;
    case "distinct":
      return countDoneAt(sorted, new Set(all), rule.count);
    case "all":
      return allDoneAt(sorted, all);
    case "tag":
      return allDoneAt(sorted, RECIPES.filter((r) => r.tags.includes(rule.tag)).map((r) => r.id));
    case "same":
      return sameDoneAt(sorted, rule.count);
    case "path": {
      const ids = knownPath(path);
      return countDoneAt(sorted, new Set(ids), Math.ceil(ids.length * rule.fraction));
    }
  }
}

/** Her rozet için kazanılma zamanı (koşulu ilk sağlayan kaydın `at`'i) ya da null. */
export function earnedBadges(
  completions: readonly Completion[],
  path: readonly string[] = BARISTA_PATH,
  badges: readonly Badge[] = BADGES,
): BadgeStatus[] {
  const sorted = byTime(completions).filter((c) => getRecipe(c.recipeId) !== undefined);
  return badges.map((badge) => ({ badge, earnedAt: ruleAt(badge.rule, sorted, path) }));
}
