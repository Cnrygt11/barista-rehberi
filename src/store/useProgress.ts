import type { PathId } from "@/content/types";
import { type PathState, pathOf } from "@/domain/path";
import { type Progress, progressOf } from "@/domain/progress";

import { useUserStore } from "./userStore";

export type { PathState, Progress };

/** Kayıtlardan türetilen ilerleme; kayıt dizisi değişmedikçe aynı nesne (ekranlar arasında ortak). */
export function useProgress(): Progress {
  return progressOf(useUserStore((s) => s.completions));
}

/** Bir yolun durumu: kayıtlar ve atlamalar değişmedikçe aynı nesne. */
export function usePath(pathId: PathId): PathState {
  const completions = useUserStore((s) => s.completions);
  const skipped = useUserStore((s) => s.skipped.ids);
  return pathOf(pathId, completions, skipped);
}
