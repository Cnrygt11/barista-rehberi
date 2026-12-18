import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";

/**
 * Hızlı çift dokunmada ekranı iki kez açmayan açıcı: ilk açmadan sonra ekran yeniden odak alana
 * (geri dönülene) kadar sonraki çağrılar yok sayılır. Dönen fonksiyon sabittir (memo'lu kartlar için).
 */
export function useOpenOnce<Args extends unknown[]>(open: (...args: Args) => void): (...args: Args) => void {
  const busy = useRef(false);
  useFocusEffect(
    useCallback(() => {
      busy.current = false;
    }, []),
  );
  return useCallback(
    (...args: Args) => {
      if (busy.current) return;
      busy.current = true;
      open(...args);
    },
    [open],
  );
}
