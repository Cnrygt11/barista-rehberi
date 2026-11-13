import { type Progress, progressOf } from "@/domain/progress";

import { useUserStore } from "./userStore";

export type { Progress };

/** Kayıtlardan türetilen ilerleme; kayıt dizisi değişmedikçe aynı nesne (ekranlar arasında ortak). */
export function useProgress(): Progress {
  return progressOf(useUserStore((s) => s.completions));
}
