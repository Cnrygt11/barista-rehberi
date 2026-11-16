import { BADGES, type Badge, type BadgeRule } from "../content/badges";
import { PATHS } from "../content/path";
import { getRecipe, RECIPES } from "../content/recipes";
import { knownPath, pathStops } from "./path";
import { byTime } from "./progression";
import type { Completion } from "./userState";

export type BadgeStatus = { badge: Badge; earnedAt: number | null };

/** Rozetler ekranının grupları, bu sırayla (spec 2026-11-16 §9). */
export const BADGE_GROUPS = ["kahve", "diger", "yol-kahve", "yol-tezgah"] as const;
export type BadgeGroup = (typeof BADGE_GROUPS)[number];

/** Rozetin grubu: yol ve bölüm rozetleri yollarına, diğerleri kategorilerine göre. */
export function badgeGroup(badge: Badge): BadgeGroup {
  const { rule } = badge;
  if (rule.kind === "path") return `yol-${rule.pathId}`;
  if (rule.kind === "chapter") {
    const path = PATHS.find((p) => p.chapters.some((c) => c.id === rule.chapterId));
    return `yol-${path?.id ?? "kahve"}`;
  }
  return rule.category;
}

/** Kazanılmış rozetler, rozet sırasıyla. */
export const earnedOf = (statuses: readonly BadgeStatus[]): Badge[] =>
  statuses.filter((s) => s.earnedAt !== null).map((s) => s.badge);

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

function ruleAt(rule: BadgeRule, sorted: readonly Completion[]): number | null {
  // Kategori kuralları yalnızca o kategorinin tariflerini ve kayıtlarını sayar.
  const inCategory = "category" in rule ? RECIPES.filter((r) => r.category === rule.category) : RECIPES;
  const all = inCategory.map((r) => r.id);
  const ids = new Set(all);
  const own = sorted.filter((c) => ids.has(c.recipeId));
  // Yol ve bölüm rozetleri Yol'u izler: yalnızca durağı tamamlayan (sırası gelince yapılan) kayıtlar sayılır.
  const onPath = sorted.filter((c) => c.stop === true);
  switch (rule.kind) {
    case "first":
      return own[0]?.at ?? null;
    case "distinct":
      return countDoneAt(sorted, ids, rule.count);
    case "all":
      return allDoneAt(sorted, all);
    case "tag":
      return allDoneAt(sorted, inCategory.filter((r) => r.tags.includes(rule.tag)).map((r) => r.id));
    case "same":
      return sameDoneAt(own, rule.count);
    case "path": {
      const stops = pathStops(rule.pathId);
      return countDoneAt(onPath, new Set(stops), Math.ceil(stops.length * rule.fraction));
    }
    case "chapter": {
      // Yalnızca gerçekten yapılan kahveler: atlanan durak bölüm rozetine sayılmaz.
      const chapter = PATHS.flatMap((p) => p.chapters).find((c) => c.id === rule.chapterId);
      return chapter ? allDoneAt(onPath, knownPath(chapter.stops.map((s) => s.recipeId))) : null;
    }
  }
}

/** Kayıtlara dondurulmuş rozetlerin en erken kazanılma zamanı (rozet id → at). */
function frozenAt(sorted: readonly Completion[]): Map<string, number> {
  const at = new Map<string, number>();
  for (const c of sorted) for (const id of c.badges ?? []) if (!at.has(id)) at.set(id, c.at);
  return at;
}

const earliest = (a: number | null, b: number | undefined) =>
  b === undefined ? a : a === null ? b : Math.min(a, b);

/**
 * Her rozet için kazanılma zamanı ya da null. Zaman, koşulu bugünkü katalogla ilk sağlayan
 * kaydın ya da rozeti dondurulmuş olarak taşıyan ilk kaydın `at`'idir (hangisi erkense).
 * Dondurulmuş rozet katalog büyüse de kazanılmış kalır; kaydın tarifi katalogda olmasa da sayılır.
 */
export function earnedBadges(completions: readonly Completion[], badges: readonly Badge[] = BADGES): BadgeStatus[] {
  const all = byTime(completions);
  const frozen = frozenAt(all);
  const sorted = all.filter((c) => getRecipe(c.recipeId) !== undefined);
  return badges.map((badge) => ({
    badge,
    earnedAt: earliest(ruleAt(badge.rule, sorted), frozen.get(badge.id)),
  }));
}
