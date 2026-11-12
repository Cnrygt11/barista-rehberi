import { stampCompletion } from "@/domain/progress";
import { byTime } from "@/domain/progression";
import type { Completion } from "@/domain/userState";

/**
 * Kayıtları uygulamadaki gibi üretir: zaman sırasıyla, her biri o ana kadarki kayıtlarla
 * damgalanır (Yol bonusu ve yeni rozetler kayda dondurulur; depodaki `complete` gibi).
 */
export function played(drafts: readonly Completion[]): Completion[] {
  // Depodaki gibi her adımda yeni dizi: ilerleme önbelleği (progressOf) dizi kimliğine bağlı.
  let out: Completion[] = [];
  for (const draft of byTime(drafts)) out = [...out, stampCompletion(out, draft)];
  return out;
}

/** `before`'a, o anki duruma göre damgalanmış yeni kaydı ekler ("Yaptım!"). */
export const playOne = (before: readonly Completion[], draft: Completion): Completion[] => [
  ...before,
  stampCompletion(before, draft),
];
