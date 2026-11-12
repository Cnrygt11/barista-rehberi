import type { Badge } from "../content/badges";
import { levelFor, type LevelInfo } from "./progression";
import { type Progress, progressOf } from "./progress";
import type { Completion } from "./userState";

export type Gains = {
  xp: number;
  bonus: boolean;
  fromXp: number;
  toXp: number;
  levelUp: LevelInfo | null;
  newBadges: Badge[];
};

const earnedList = (progress: Progress) =>
  progress.badges.filter((s) => s.earnedAt !== null).map((s) => s.badge);

/**
 * Bir kayıt eklenmeden önceki ve sonraki durum arasındaki kazanımlar (kapanış ekranı).
 * İki durum da ortak hesaptan (`progressOf`) gelir: sekmeler aynı diziyi yeniden hesaplamaz.
 */
export function gains(before: readonly Completion[], after: readonly Completion[]): Gains {
  const from = progressOf(before);
  const to = progressOf(after);
  const had = new Set(earnedList(from).map((b) => b.id));
  // Yeni kayıt id ile bulunur: zaman sırasında en sonda olmayabilir (saat geri alınmış olabilir).
  const oldIds = new Set(before.map((c) => c.id));
  return {
    xp: to.totalXp - from.totalXp,
    bonus: to.entries.some((e) => !oldIds.has(e.id) && e.bonus),
    fromXp: from.totalXp,
    toXp: to.totalXp,
    levelUp: to.level.level > from.level.level ? to.level : null,
    newBadges: earnedList(to).filter((b) => !had.has(b.id)),
  };
}
