import type { Badge } from "../content/badges";
import { BARISTA_PATH } from "../content/path";
import { earnedBadges } from "./badges";
import { levelFor, type LevelInfo, replay } from "./progression";
import type { Completion } from "./userState";

export type Gains = {
  xp: number;
  bonus: boolean;
  fromXp: number;
  toXp: number;
  levelUp: LevelInfo | null;
  newBadges: Badge[];
};

const earnedList = (completions: readonly Completion[], path: readonly string[]) =>
  earnedBadges(completions, path).filter((s) => s.earnedAt !== null).map((s) => s.badge);

/** Bir kayıt eklenmeden önceki ve sonraki durum arasındaki kazanımlar (kapanış ekranı). */
export function gains(
  before: readonly Completion[],
  after: readonly Completion[],
  path: readonly string[] = BARISTA_PATH,
): Gains {
  const from = replay(before, path);
  const to = replay(after, path);
  const toLevel = levelFor(to.totalXp);
  const had = new Set(earnedList(before, path).map((b) => b.id));
  return {
    xp: to.totalXp - from.totalXp,
    bonus: to.entries[to.entries.length - 1]?.bonus ?? false,
    fromXp: from.totalXp,
    toXp: to.totalXp,
    levelUp: toLevel.level > levelFor(from.totalXp).level ? toLevel : null,
    newBadges: earnedList(after, path).filter((b) => !had.has(b.id)),
  };
}
