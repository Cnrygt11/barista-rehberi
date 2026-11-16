import { useReducedMotion } from "react-native-reanimated";

/** Telefonun "Animasyonları kaldır" ayarı (Reanimated `useReducedMotion`; uygulama açılışında okunur). */
export function useReduceMotion(): boolean {
  return useReducedMotion();
}
