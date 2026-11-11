import { createAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";

// Ses ~0,6 sn sürer; çalıcı bu süreden sonra serbest bırakılır.
const RELEASE_AFTER_MS = 2000;

/**
 * Süre bitince titreşim ve ses. Hiçbir adım hata fırlatmaz;
 * ses başarısız olsa da titreşim verilmiş olur.
 */
export async function alertTimerDone(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {}
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {}
  try {
    const player = createAudioPlayer(require("../../assets/sounds/timer-done.wav"));
    player.play();
    setTimeout(() => {
      try {
        player.remove();
      } catch {}
    }, RELEASE_AFTER_MS);
  } catch {}
}
