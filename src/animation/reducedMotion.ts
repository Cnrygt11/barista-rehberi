import { useReducedMotion } from "react-native-reanimated";

/**
 * Telefonun "Animasyonları kaldır" ayarı (Reanimated `useReducedMotion`).
 * Ayar okunamazsa animasyonlar açık kabul edilir.
 */
export function useReduceMotion(): boolean {
  try {
    return useReducedMotion() === true;
  } catch {
    return false;
  }
}
