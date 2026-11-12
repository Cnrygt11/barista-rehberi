import * as Haptics from "expo-haptics";

import type { Gains } from "@/domain/gains";

// İkinci titreşim, level şeridi ve rozetler belirirken gelir.
const SECOND_AFTER_MS = 700;

const success = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {}
};

/** Kazanım titreşimi; level atlama ya da yeni rozet varsa bir kez daha. Hata fırlatmaz. */
export async function celebrate(gains: Gains): Promise<void> {
  await success();
  if (gains.levelUp === null && gains.newBadges.length === 0) return;
  await new Promise((resolve) => setTimeout(resolve, SECOND_AFTER_MS));
  await success();
}
