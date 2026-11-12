import { useMemo } from "react";

import { type BadgeStatus, earnedBadges } from "@/domain/badges";
import { nextOnPath, pathProgress } from "@/domain/path";
import { levelFor, type LevelInfo, replay } from "@/domain/progression";

import { useUserStore } from "./userStore";

export type Progress = {
  totalXp: number;
  level: LevelInfo;
  count: number;
  badges: BadgeStatus[];
  path: { done: number; total: number };
  next: string | null;
  doneIds: ReadonlySet<string>;
};

/** Kayıtlardan türetilen ilerleme; kayıt dizisi değişmedikçe aynı nesne. */
export function useProgress(): Progress {
  const completions = useUserStore((s) => s.completions);
  return useMemo(() => {
    const { totalXp } = replay(completions);
    return {
      totalXp,
      level: levelFor(totalXp),
      count: completions.length,
      badges: earnedBadges(completions),
      path: pathProgress(completions),
      next: nextOnPath(completions),
      doneIds: new Set(completions.map((c) => c.recipeId)),
    };
  }, [completions]);
}
